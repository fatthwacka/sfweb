# SlyFox Studios - Complete Production Deployment Guide

**The ONLY deployment guide you need. All other deployment docs are obsolete.**

---

# 🚨 CRITICAL LESSONS - JUNE 2026

## Deploys use rsync, NOT git pull — VPS git HEAD is MEANINGLESS (23 Jun 2026)

**Do not judge "what is deployed" by the VPS's `git log`.** `deploy-production.sh` (and the
manual process) **rsync the local working tree** over `/opt/sfweb` — `.git` is excluded and never
updated. The VPS `/opt/sfweb/.git` HEAD can be many months/commits behind while the *actual
deployed code* is current.

**To check what code is really live, inspect the built bundle, not git:**
```bash
ssh slyfox-vps "docker exec sfweb-app ls -la dist/public/assets/index-*.js"
# bundle filename hash + mtime = the real deployed build
```
In Jun 2026 the VPS git HEAD looked "117 commits behind" but the deployed bundle was only hours old.

## Dev and Production share ONE Supabase project (23 Jun 2026)

Both `.env` files point to the same Supabase project (`dwkjfuhykdjtzvrzdnrr`):
same `DATABASE_URL` and `VITE_SUPABASE_URL`. Consequences:
- **Migrations applied during dev are ALREADY live in production.** There is no separate
  "run migrations on prod" step — the DB is shared and never "behind" the code.
- A feature that works in dev but not prod is almost always a **code-deploy gap or
  infrastructure issue**, NOT a database issue.
- ⚠️ Any destructive migration affects production immediately, even while "just developing."

## Node 20 → 22 base image (23 Jun 2026)

`Dockerfile` base bumped `node:20-alpine` → `node:22-alpine` (cascades to all stages incl.
`runner`). **Required**: current `@supabase/supabase-js` (`realtime-js`) throws on Node < 22
("Node.js 20 detected without native WebSocket support") at every `createClient()`, so the app
cannot boot on Node 20. Production now runs Node 22. See `DEV_SERVER_STARTUP.md`.

## ALWAYS tag the running image before rebuild = instant rollback (23 Jun 2026)

Before `up -d --build`, tag the currently-running image so you can revert without a rebuild:
```bash
ssh slyfox-vps "IMGID=\$(docker inspect sfweb-app --format '{{.Image}}'); \
  docker tag \$IMGID sfweb-app:rollback-\$(date +%Y%m%d-%H%M%S)"
# Rollback (≈30s, no rebuild):
ssh slyfox-vps "cd /opt/sfweb && docker tag sfweb-app:rollback-<ts> sfweb-app:latest && \
  docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --force-recreate"
```

## Large video uploads require the `upload.slyfox.co.za` DNS record (23 Jun 2026)

The admin video-upload feature sends large files to `https://upload.slyfox.co.za` (grey-cloud
subdomain) to bypass Cloudflare's 100 MB proxy limit. Traefik is configured for it in
`docker-compose.prod.yml`, **but the Cloudflare DNS A record must exist**
(`upload` → `168.231.86.89`, **DNS-only / grey cloud**). If missing (NXDOMAIN), prod video uploads
fail while dev (localhost, relative path) works. See
[`SYSTEM_DOCUMENTATION/VIDEO_UPLOAD_DEBUG_HANDOFF.md`](./SYSTEM_DOCUMENTATION/VIDEO_UPLOAD_DEBUG_HANDOFF.md).

---

# 🚨 CRITICAL LESSONS - DECEMBER 2025

## Docker Multi-Platform Build Crisis (08 Sep 2025)

**Root Cause**: `platforms: [linux/amd64, linux/arm64]` in docker-compose.yml breaks VPS builds
**Error**: `Multi-platform build is not supported for the docker driver`
**Impact**: Complete deployment failure, 4+ hour outage
**Solution**: Remove platforms from base compose, specify single platform in production override

**FIXED Configuration**:
```yaml
# docker-compose.yml - NO platforms
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: development

# docker-compose.prod.yml - Single platform only
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: runner
      platforms:
        - linux/amd64
```

## Production Override Bug (03 Sep 2025)

**Root Cause**: Deployment script ignored production overrides
**Command**: `docker compose up -d --build` (WRONG)
**Fixed**: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`
**Impact**: Mobile site served development assets instead of production build

## VITE Environment Variables Build Crisis (29 Dec 2025)

**Root Cause**: `VITE_` environment variables not available during Docker build process
**Error**: `Missing Supabase environment variables` in browser, frontend shows empty page
**Impact**: Complete frontend failure, site loads but shows blank page with CSS background only
**Solution**: Add build arguments to docker-compose.yml AND ARG declarations to Dockerfile

**CRITICAL FIX Required**:
```yaml
# docker-compose.yml - Add build args section
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: development
      args:
        VITE_SUPABASE_URL: ${VITE_SUPABASE_URL}
        VITE_SUPABASE_PUBLISHABLE_KEY: ${VITE_SUPABASE_PUBLISHABLE_KEY}
```

```dockerfile
# Dockerfile - Add ARG declarations in builder stage
FROM base AS builder
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
WORKDIR /app
# ... rest of build process
```

**Why This Happens**:
- VITE_ variables must be available at build time to be embedded in JavaScript bundle
- Environment variables in docker-compose only available at runtime
- Build args pass variables to Docker build process
- Missing build args = empty strings in production bundle

**Detection Methods**:
```bash
# Method 1: Check if VITE variables are embedded in bundle
ssh slyfox-vps "docker exec sfweb-app find dist -name 'index-*.js' | head -1"
# Get actual bundle filename (e.g., index-BO17ZvA1.js)

ssh slyfox-vps "docker exec sfweb-app grep -c 'dwkjfuhykdjtzvrzdnrr.supabase.co' dist/public/assets/index-*.js"
# Should return > 0 (typically 2), if 0 = build args missing

ssh slyfox-vps "docker exec sfweb-app grep -c 'sb_publishable_' dist/public/assets/index-*.js" 
# Should return > 0 (typically 2), if 0 = build args missing

# Method 2: Check for error in browser console
curl -s https://slyfox.co.za | grep -c "Missing Supabase environment variables" 
# Should return 0, if > 0 = frontend will show blank page

# Method 3: Verify bundle filename changes after rebuild
# New environment variables = new bundle hash = different filename
# Compare: index-0hdvSWAo.js (old) vs index-BO17ZvA1.js (new)
```

**Prevention**:
- Always test Supabase client initialization in browser console after deployment
- Verify new JavaScript bundle filename changes after environment variable updates
- Check for "Missing Supabase environment variables" errors in browser console
- Verify production .env file has new Supabase variable names (VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY)

---

# ⚡ QUICK DEPLOYMENT

## Prerequisites
- SSH key configured for `slyfox-vps`
- Docker running locally and on VPS
- All changes committed to git
- **⚠️ ENHANCED SECURITY (Dec 2025)**: Git commits are automatically protected by pre-commit security hooks that scan for hardcoded credentials and prevent dangerous commits

## Single Command Deploy
```bash
./deploy-production.sh
```

**If deployment script fails, follow manual process below.**

---

## 🚨 CRITICAL POST-DEPLOYMENT: STATIC ASSET PERMISSIONS FIX

**⚠️ MANDATORY STEP: Static asset permissions get corrupted during every deployment**

```bash
# ALWAYS run after any deployment (automated or manual)
ssh slyfox-vps "cd /opt/sfweb && chmod -R 644 public/images"
ssh slyfox-vps "cd /opt/sfweb && chmod 644 public/favicon.png"
ssh slyfox-vps "cd /opt/sfweb && chmod -R 644 public/uploads"
ssh slyfox-vps "cd /opt/sfweb && find public -type d -exec chmod 755 {} \;"

# Verify fix worked (should return HTTP 200)
curl -I https://slyfox.co.za/images/logos/slyfox-logo-black.png
curl -I https://slyfox.co.za/favicon.png
```

**Why This Happens**:
- rsync file transfer corrupts file permissions during deployment
- Static assets become inaccessible (HTTP 500/403/404) without proper permissions
- Affects ALL static assets: logos, gallery photos, hero images, icons, favicon, uploads

**Required Permissions**:
- **Static Files**: 644 (readable by web server)
- **Directories**: 755 (traversable by web server)

**Symptoms of Permission Issues**:
- Broken images on website (missing logos, gallery photos)
- Favicon 500 errors in browser console
- HTTP 403/500 Forbidden errors when accessing static asset URLs
- Site appears to load but images don't display

**This step is REQUIRED after every deployment - no exceptions!**

## 🚀 Deployment Type Guide
- **Code Changes Only** → Quick deploy + Quick success checks (2 minutes)
- **First Time/New Environment** → Full verification process (10 minutes)
- **Service Issues/Credentials Changed** → Full verification process
- **Monthly Maintenance** → Full verification recommended

## Known Script Issues (September 2025)
- **Temporary directory cleanup failure**: Script may fail with "Directory not empty" - this is non-critical, code sync still succeeds
- **Container startup interruption**: If script fails after code sync, manually restart with production overrides
- **Recovery command**: `ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build"`

## Docker Build Cache Issues (18 Sep 2025)
- **Symptom**: Deployment appears successful but code changes not reflected on site
- **Root Cause**: Docker cached build layers prevent new source code from being compiled
- **Detection**: Old asset timestamps in production (e.g., August assets vs September source files)
- **Solution**: Force clean rebuild with `--no-cache` flag:
  ```bash
  ssh slyfox-vps "cd /opt/sfweb && docker compose down && docker system prune -f"
  ssh slyfox-vps "cd /opt/sfweb && docker build --no-cache -f Dockerfile --target runner ."
  ssh slyfox-vps "cd /opt/sfweb && docker tag [IMAGE_ID] sfweb-app:latest"
  ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d"
  ```
- **Prevention**: Monitor asset timestamps vs source file changes during deployment
- **Impact**: Critical - site may appear deployed but serve stale functionality

---

# 🔧 PRE-DEPLOYMENT CHECKS

## Quick Deploy Verification (Every Deployment)
```bash
# Essential checks - run before every deployment
ssh slyfox-vps "echo 'SSH connection verified'"
ssh slyfox-vps "cd /opt/sfweb && docker compose ps | grep Up"
```

## Full Environment Verification (When Needed)

**Use full verification when:**
- First deployment to new server
- Credential changes (passwords, tokens, keys)
- Services mysteriously failing (contact form, uploads, etc.)
- Monthly maintenance checks
- Onboarding new team members

### Environment Variables Check (CRITICAL for above scenarios)
```bash
# Verify .env file exists and has required variables
ssh slyfox-vps "ls -la /opt/sfweb/.env"

# Check critical environment variables are set (values should NOT be ${VAR})
ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml config | grep -E 'SMTP_EMAIL|DATABASE_URL|NODE_ENV|SUPABASE_SECRET_KEY'"

# Expected output (with real values, not ${VAR}):
# SMTP_EMAIL: dax.tucker@gmail.com
# DATABASE_URL: postgresql://postgres...
# NODE_ENV: production
# SUPABASE_SECRET_KEY: sb_secret_...

# ⚠️ NEW REQUIREMENT (Dec 2025): Check VITE environment variable embedding
ssh slyfox-vps "docker exec sfweb-app grep -c 'dwkjfuhykdjtzvrzdnrr.supabase.co' dist/public/assets/index-*.js"
# Should return > 0. If 0, VITE build args are missing (see CRITICAL LESSONS above)
```

## Platform Verification (CRITICAL)
```bash
# MUST return single platform only
ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml config | grep -A5 platform"

# Expected output:
# platforms:
#   - linux/amd64
```

## Build Test (Prevents 4-hour outages)
```bash
ssh slyfox-vps "cd /opt/sfweb && timeout 60 docker compose -f docker-compose.yml -f docker-compose.prod.yml build"
```

## SSH Access Test
```bash
ssh slyfox-vps "echo 'Connection verified'"
# Must return: Connection verified
```

---

# 🚀 MANUAL DEPLOYMENT PROCESS

## Step 1: Code Sync
```bash
git status && git push origin main

rsync -avz --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.npm-cache' \
  --exclude '.DS_Store' \
  ./ slyfox-vps:/opt/sfweb/
```

## Step 2: Production Deployment
```bash
# CRITICAL: Must use production overrides
ssh slyfox-vps "cd /opt/sfweb && docker compose down"
ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build"
```

## Step 3: Verification
```bash
# Container status
ssh slyfox-vps "cd /opt/sfweb && docker compose ps"

# Application response
curl -I https://slyfox.co.za
# Expected: HTTP/2 200

# Production mode check
ssh slyfox-vps "docker exec sfweb-app env | grep NODE_ENV"
# Expected: NODE_ENV=production
```

---

# 🚨 DEPLOYMENT DIAGNOSTICS

## Build Failure Analysis
```bash
ssh slyfox-vps "docker system df"  # Build cache check
ssh slyfox-vps "sudo journalctl -u docker --since '1 hour ago' | grep -i build"
ssh slyfox-vps "docker buildx ls"  # Platform support
```

## Cache Detection and Validation
```bash
# Check if build assets are stale (key diagnostic)
ssh slyfox-vps "cd /opt/sfweb && find client/src/pages -name '*.tsx' -newer public/assets/hero -ls"
# If ANY files shown = source newer than build = cache issue

# Verify asset timestamps inside container
ssh slyfox-vps "cd /opt/sfweb && docker exec sfweb-app ls -la public/assets/"
# Compare timestamps with source file changes

# Check build success in Docker logs
ssh slyfox-vps "cd /opt/sfweb && docker compose logs app | grep -E '(vite|built|Done)'"
# Should show recent build completion with "✓ built in Xs"
```

## Container Health
```bash
ssh slyfox-vps "docker compose ps"
ssh slyfox-vps "docker images | grep sfweb"
ssh slyfox-vps "docker compose logs --tail=20"
```

## Live Site Tests
```bash
# Main site
curl -I https://slyfox.co.za

# Mobile user-agent (was broken before)
curl -I -H "User-Agent: Mozilla/5.0 (iPhone)" https://slyfox.co.za

# API health
curl https://slyfox.co.za/api/site-config | jq '.contact.business.name'
```

---

# 🏗️ VPS INFRASTRUCTURE

## Server Details
- **Host**: vps.netfox.co.za (168.231.86.89)
- **OS**: Ubuntu 24.04 LTS
- **Resources**: 7.8GB RAM, 2 vCPU, 96GB disk (upgraded; measured 2026-08-21)
- **Provider**: Hostinger

## Running Services
| Service | Container | Port | URL |
|---------|-----------|------|-----|
| SlyFox App | sfweb-app | 3000 | https://slyfox.co.za |
| PostgreSQL | sfweb-postgres | 5432 | Internal |
| Traefik | traefik | 80/443 | Reverse proxy |
| N8N | n8n | 5678 | http://168.231.86.89:5678 |

## SSH Configuration
```bash
# ~/.ssh/config
Host slyfox-vps
    HostName 168.231.86.89
    User root
    IdentityFile ~/.ssh/vps_key
    StrictHostKeyChecking no
```

---

# ⚠️ EMERGENCY PROCEDURES

## Site Down Recovery
```bash
# Quick container restart
ssh slyfox-vps "cd /opt/sfweb && docker compose restart"

# Full rebuild if restart fails
ssh slyfox-vps "cd /opt/sfweb && docker compose down"
ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build"
```

## Configuration Loss Recovery
```bash
# Backup current state
curl -s https://slyfox.co.za/api/site-config > /tmp/prod-backup.json

# Restore from development
curl -s http://localhost:3000/api/site-config > /tmp/dev-config.json
curl -X PATCH https://slyfox.co.za/api/site-config/bulk \
  -H "Content-Type: application/json" \
  -d @/tmp/dev-config.json
```

## Nuclear Option (SITE DOWN 3-5 MINUTES)
```bash
# ⚠️ ONLY if site completely broken
curl -s https://slyfox.co.za/api/site-config > /tmp/nuclear-backup.json

ssh slyfox-vps "cd /opt/sfweb && docker compose down -v"  # WIPES DATA
ssh slyfox-vps "docker system prune -a -f"

ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build"

# Immediate config restore
curl -X PATCH https://slyfox.co.za/api/site-config/bulk \
  -H "Content-Type: application/json" \
  -d @/tmp/nuclear-backup.json
```

---

# 📋 SUCCESS VERIFICATION

## Quick Success Checks (Every Deployment)
- [ ] `curl -I https://slyfox.co.za` returns HTTP/2 200
- [ ] `ssh slyfox-vps "cd /opt/sfweb && docker compose ps"` shows both containers Up
- [ ] Image permissions: `curl -I https://slyfox.co.za/images/logos/slyfox-logo-black.png` returns HTTP/2 200
- [ ] **Favicon check**: `curl -I https://slyfox.co.za/favicon.png` returns HTTP/2 200 (not 500 - indicates permission fix worked)
- [ ] Admin panel loads: https://slyfox.co.za/admin
- [ ] Client portal accessible: `curl -I https://slyfox.co.za/client-portal`
- [ ] ⚠️ **CRITICAL (Dec 2025)**: VITE variables embedded in bundle: `ssh slyfox-vps "docker exec sfweb-app grep -c 'sb_publishable_' dist/public/assets/index-*.js"` returns > 0
- [ ] ⚠️ **CRITICAL (Dec 2025)**: Frontend loads without errors: Check browser console for "Missing Supabase environment variables" error

## Cache Verification (When Code Changes Expected)
- [ ] Build asset freshness: `ssh slyfox-vps "cd /opt/sfweb && docker exec sfweb-app ls -la public/assets/"` shows recent timestamps
- [ ] Bundle contains changes: `curl -s https://slyfox.co.za/assets/[bundle-name].js | grep -c [test-string]` finds expected content
- [ ] Client-side routing: Test dynamic routes in real browser (server commands only show index.html)

## Full Success Verification (When Environment Changed)

**Use when:** Credentials rotated, mysterious service failures, monthly checks, new team member deployments

- [ ] All quick success checks above ✅
- [ ] Environment variables loaded: `ssh slyfox-vps "docker exec sfweb-app env | grep -E 'SMTP_EMAIL|NODE_ENV|SUPABASE_SECRET_KEY'"` shows real values
- [ ] Contact form functional: Test email sending via https://slyfox.co.za/contact
- [ ] API responds: `curl -s https://slyfox.co.za/api/site-config | head -5`
- [ ] Mobile test: iPhone user-agent gets proper HTML (not Vite dev assets)
- [ ] Production mode: `ssh slyfox-vps "docker exec sfweb-app env | grep NODE_ENV"` shows production

## Mobile Deployment Verification (September 2025)
After deploying mobile optimizations, verify these specific endpoints:
```bash
# Ensure no Vite development references (should return no results)
curl -s https://slyfox.co.za | grep -i "vite" || echo "✅ Production build confirmed"

# Test mobile user-agent gets production assets
curl -s -H "User-Agent: Mozilla/5.0 (iPhone)" https://slyfox.co.za | head -10

# Verify mobile image picker endpoints are working
curl -I https://slyfox.co.za/client-portal
```

## Performance Checks
```bash
ssh slyfox-vps "free -h && df -h"  # Resource usage
ssh slyfox-vps "docker stats --no-stream"  # Container resources
```

---

# 🔍 TROUBLESHOOTING REFERENCE

## Common Errors & Solutions

**"Multi-platform build not supported"**
- Fix: Remove platforms from docker-compose.yml base file
- Verify with platform config check above

**"ERR_MODULE_NOT_FOUND"**
- Fix: Complete rebuild with `--build` flag
- Nuclear option if persistent

**"Missing Supabase environment variables" (NEW - Dec 2025)**
- **Symptom**: Frontend shows blank page with basic CSS, error in browser console, site loads but no content
- **Root Cause**: VITE environment variables not embedded in JavaScript bundle during build
- **Immediate Fix**: Add build args to docker-compose.yml AND ARG declarations to Dockerfile (see CRITICAL LESSONS above)
- **Quick Test**: `ssh slyfox-vps "docker exec sfweb-app grep -c 'sb_publishable_' dist/public/assets/index-*.js"` should return > 0
- **Complete Solution**:
  ```bash
  # 1. Add to docker-compose.yml under app.build:
  args:
    VITE_SUPABASE_URL: ${VITE_SUPABASE_URL}
    VITE_SUPABASE_PUBLISHABLE_KEY: ${VITE_SUPABASE_PUBLISHABLE_KEY}
    VITE_RECAPTCHA_SITE_KEY: ${VITE_RECAPTCHA_SITE_KEY}
    VITE_GA_MEASUREMENT_ID: ${VITE_GA_MEASUREMENT_ID}
  
  # 2. Add to Dockerfile in builder stage (before RUN npm run build):
  ARG VITE_SUPABASE_URL
  ARG VITE_SUPABASE_PUBLISHABLE_KEY  
  ARG VITE_RECAPTCHA_SITE_KEY
  ARG VITE_GA_MEASUREMENT_ID
  
  # 3. Rebuild containers:
  ssh slyfox-vps "cd /opt/sfweb && docker compose down"
  ssh slyfox-vps "cd /opt/sfweb && docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build"
  ```
- **Verification**: Bundle filename changes (e.g., index-ABC123.js → index-XYZ789.js) indicates new variables embedded
- **Prevention**: Always verify VITE variables in production bundle after environment changes

**HTTP 413 Payload Too Large (NEW - Jan 2026)**
- **Symptom**: API requests with base64 images fail with 413 error
- **Root Cause**: Express body parser limit not set in `prod-index.ts`
- **Affected Features**: VEO prompt enhancement with starting frames, image uploads
- **Fix Location**: `server/prod-index.ts` line 48
- **Solution**: Ensure limit is set: `app.use(express.json({ limit: '10mb' }))`
- **Note**: This is a global setting - one fix covers all routes

**HTTP 500 responses**
- Check: `ssh slyfox-vps "cd /opt/sfweb && docker compose logs app"`
- Common: File permissions on public assets

**Site shows defaults instead of custom content**
- Fix: Configuration sync from development
- Check: Docker volume persistence

**Containers won't start**
- Check: Docker daemon status
- Check: Available disk space and memory
- Check: Port conflicts

## Deployment Script Debug

**Script hangs or fails:**
```bash
# Check SSH connection
ssh slyfox-vps "echo test"

# Check VPS resources
ssh slyfox-vps "free -h && df -h"

# Check Docker service
ssh slyfox-vps "systemctl status docker"
```

**Build timeouts:**
```bash
# Check build logs
ssh slyfox-vps "cd /opt/sfweb && docker compose logs --tail=50"

# Manual build test
ssh slyfox-vps "cd /opt/sfweb && timeout 300 docker compose build"
```

---

# 📊 MONITORING COMMANDS

## Health Monitoring
```bash
# Application health
curl -I https://slyfox.co.za
curl https://slyfox.co.za/api/site-config | jq '.contact.business.name'

# Container status
ssh slyfox-vps "docker ps"
ssh slyfox-vps "docker stats --no-stream"

# Resource usage
ssh slyfox-vps "free -h && df -h"
ssh slyfox-vps "uptime"
```

## Log Analysis
```bash
# Application logs
ssh slyfox-vps "cd /opt/sfweb && docker compose logs -f app"

# System logs
ssh slyfox-vps "sudo journalctl -u docker --since '1 hour ago'"

# Traefik logs (if domain issues)
ssh slyfox-vps "docker logs root-traefik-1"
```

---

# 💾 BACKUP & RECOVERY

## Automatic Backups
- Configuration: Backed up before each deployment to `/opt/sfweb-backup-TIMESTAMP/`
- Database: PostgreSQL data persists in Docker volumes
- Uploads: Public images stored in `/opt/sfweb/public/uploads/`

## Manual Backup
```bash
# Configuration
curl -s https://slyfox.co.za/api/site-config > config-backup-$(date +%Y%m%d).json

# Database
ssh slyfox-vps "docker exec sfweb-postgres pg_dump -U postgres slyfox_studios > /tmp/db-backup-$(date +%Y%m%d).sql"

# Full application
ssh slyfox-vps "tar -czf /tmp/sfweb-full-backup-$(date +%Y%m%d).tar.gz /opt/sfweb/"
```

---

# 🔧 ADMIN DASHBOARD CONFIG SYNC

**📅 Updated: September 2025 - Reduced Sync Requirements with Hardcoded Architecture**

## Current Configuration Sync Status

**Pages That NO LONGER Need Sync** (September 2025):
- ✅ **Contact Page**: Now hardcoded in React components
- ✅ **About Page**: Now hardcoded in React components
- ✅ **Static Content**: All team info, business details deploy with code

**Pages That Still Need Config Sync**:
- 🔄 **Homepage**: Hero slides, services overview, testimonials
- 🔄 **Photography Categories**: All category page content
- 🔄 **Visual Settings**: Gradient colors and visual customization

## Simplified Config Sync Process (Post-Hardcoding)

**Problem**: Homepage or photography category changes not appearing in production

**Solution**: Sync only dynamic configuration
```bash
# 1. Extract current dynamic config from dev API
curl -s http://localhost:3000/api/site-config > /tmp/dynamic-config.json

# 2. Deploy to production server
scp /tmp/dynamic-config.json slyfox-vps:/opt/sfweb/server/data/site-config-overrides.json

# 3. Update running container and restart
ssh slyfox-vps "cd /opt/sfweb && \
  docker cp server/data/site-config-overrides.json sfweb-app:/app/server/data/ && \
  docker compose -f docker-compose.yml -f docker-compose.prod.yml restart app"

# 4. Verify sync worked (homepage example)
curl -s http://168.231.86.89:3000/api/site-config | jq -r '.home.servicesOverview.services[2].title'
```

**When to Use** (Reduced Scenarios):
- Homepage content changes not appearing in production
- Photography category page updates missing
- Visual gradient/color changes not reflecting
- ❌ **NO LONGER NEEDED**: Contact or About page content sync

## Historical Config Sync Issue (14 Sep 2025)

<!--
LEGACY TROUBLESHOOTING REFERENCE - Before hardcoded architecture

**Problem**: Production showing outdated content despite successful deployment
- Dev: Shows "Social Media" service (correct)
- Production: Shows "Ai Automation" service (outdated)
- Root cause: In-memory config cache not matching latest admin changes

**Why This Works**:
- Dev API serves the actual current config (including in-memory admin changes)
- File-based config might be stale if admin made changes after last save
- API extraction captures the live, working configuration state
-->

---

# 🔧 PRODUCTION TROUBLESHOOTING

## Contact Form Not Working (December 2025)

**Symptoms**: Form button works for validation errors but silently fails on valid submissions.

**Quick Diagnosis**:
1. Test backend directly: `curl -X POST https://slyfox.co.za/api/contact -H "Content-Type: application/json" -d '{"name":"Test","email":"test@test.com","message":"test"}'`
2. If backend works → reCAPTCHA is hanging (see fix below)
3. If backend fails → check email service credentials in `.env`

**Root Cause**: Google reCAPTCHA v3 `executeRecaptcha()` Promise can hang indefinitely in production.

**Fix Location**: `client/src/components/sections/contact-section.tsx` - 5-second timeout wrapper using `Promise.race()`

**Full Documentation**: See CLAUDE.md → "Contact Form & Email System" section

## Image 403 Errors After Deployment

**Cause**: rsync preserves local file permissions which may be restrictive.

**Fix**: Always run after rsync:
```bash
ssh slyfox-vps "cd /opt/sfweb && chmod -R 644 public/images && find public -type d -exec chmod 755 {} \;"
```

## Config Changes Not Reflecting

**For Homepage/Portfolio content**: Use the Config Sync procedure (Section above)

**For Contact/About pages**: These are hardcoded - redeploy the code changes.

---

# 🎯 DEPLOYMENT HISTORY

**Last Successful Deployment**: 2026-12-04 (Privacy Policy + Terms of Service pages)

**Features / Changes Deployed:**
- New `/privacy` and `/terms` pages (footer links had always 404'd); shared `LegalPage` layout.
- ⚠️ **VPS drift found and fixed:** `/opt/sfweb/docker-compose.yml` had been edited in place on
  2026-08-28 (Postgres published on `127.0.0.1:5432` instead of `0.0.0.0:5432`) and never committed.
  A plain deploy would have re-exposed Postgres publicly. The change is now in the repo (`0b9b910`).
  **Lesson: before every deploy, dry-run the rsync (`rsync -azn --delete --itemize-changes …`) and
  read any `*deleting` / unexpected changed files — they reveal edits made directly on the VPS.**
- Process: commit + push → rsync dry run → backup (`/opt/sfweb-backup-20261204-094109`: compose
  files + `config_data` volume) → rsync with the script's excludes (direct, no `rm -rf` swap) →
  `build app` while live → verify new image bundle (pages + VITE vars) → tag rollback → `down` →
  `up -d --build` → chmod fix → Cloudflare purge. Downtime ≈ 10–16 s per switch-over.
- Third pass (`5ec1c8f`): `/sitemap.xml` is now an Express route (`server/sitemap.ts`) listing
  all public pages + every published post; both static `sitemap.xml` files deleted (the root
  `public/` copy had shadowed the blog generator's, so posts were never listed). Verified live:
  31 URLs incl. all 7 posts, valid XML, `cf-cache-status: DYNAMIC`. Rollback image for this pass:
  `sfweb-app:rollback-20261204-082014`.
- Fourth pass (`2ad4d6c`): `/stories` no longer 301s to `/stories/` (`express.static(..., { redirect:
  false })` — the built `dist/public/stories/` folder of static post HTML clashed with the route).
  Rollback image: `sfweb-app:rollback-20261204-090408`.
- Fifth pass (`51cab65`): post slug `testslug` → `how-we-skyrocketed-a-clients-followers-in-90-days`
  (DB update; static copy renamed) and an orphaned static copy with a broken slug removed.
  Rollback image: `sfweb-app:rollback-20261204-091136`. Sitemap verified: 31 URLs, new slug listed.
- ⚠️ **rsync gotcha (zsh):** never put the `--exclude` list in a shell variable — zsh does not
  word-split `$VAR`, so rsync gets ONE bogus exclude and would sync `.git`, `node_modules` and the
  local `.env` over production. Caught by the dry run; always dry-run first and write excludes inline.
- Deployed twice (second pass: list-item font fix). Bundle `index-DOnF3Wr6.js`, Node 22.23.
  Rollback images: `sfweb-app:rollback-20261204-074148` (pre-deploy, Aug build) and
  `sfweb-app:rollback-20261204-074734` (first legal-pages build).
- Verification: `/`, `/privacy`, `/terms`, `/admin`, `/client-portal`, logo, favicon, API all 200;
  NODE_ENV=production; app on `root_default`; Postgres bound to localhost; pages checked in a browser.

**Previous Deployment**: 2026-08-21 (Supabase offboarding Phase 1 — media → Google Cloud Storage)

**Features / Changes Deployed:**
- All gallery images/videos, preview images and brand assets now served from GCS bucket `sfweb-media`
  (`https://storage.googleapis.com/sfweb-media/<bucket>/<key>`); new `server/media/media-store.ts` +
  `supabase-compat.ts` shim; video uploads use multer diskStorage (no 1.5 GB RAM buffer).
- DB URL rewrite applied (2,528 values, backup in `public._media_url_backup`, `scripts/migrate-storage/out/rollback.sql`).
- New env vars (defaults in code): `GCS_MEDIA_BUCKET`, `GCS_ARCHIVE_BUCKET`, `MEDIA_PUBLIC_BASE`,
  `VITE_MEDIA_BASE_URL` (build arg — added to both compose files + Dockerfile).
- ⚠️ Build fix: `package.json` `prepare` script called `git` and broke Docker builds (exit 127) — now tolerant.
- Process: rsync (excluding `scripts/migrate-storage/out`) → `build` first (no downtime) → tag rollback
  `sfweb-app:rollback-20260821-134003` → `down` → URL rewrite (DB + config volume JSON) → `up -d --build`
  → chmod fix → Cloudflare purge. Downtime ≈ 80 s. Bundle `index-GZLzNBjn.js`, Node 22.23.
- Verification: site/admin/client-portal 200, `03-verify` OK, covers/variants/video Range/ZIP/blog list green.
  Full runbook: [`SYSTEM_DOCUMENTATION/SUPABASE_OFFBOARDING.md`](./SYSTEM_DOCUMENTATION/SUPABASE_OFFBOARDING.md).

**Previous Deployment**: 2026-06-23 (Blog Content Studio + Quote Generator + Node 22 + AI image refactor)

**Features / Changes Deployed:**
- Node 22 base image (required for current @supabase/supabase-js — see Critical Lessons)
- Blog Content Studio (Phase 1B, WIP) and Quote Generator tools (behind /tools + /admin)
- AI image generator core + Vertex service refactor
- Deployed via manual traced process (rsync to temp → swap preserving .env/.git → prod-override
  build → chmod fix → Cloudflare purge). Rollback image: `sfweb-app:rollback-20260623-143254`.
- Verified green: live 200, admin 200, bundle `index-B3qsA4oM.js`, VITE vars embedded, Node 22.
- ⚠️ KNOWN ISSUE post-deploy: production video uploads still fail — root cause is the missing
  `upload.slyfox.co.za` DNS record (NOT a code/deploy problem). See
  [`SYSTEM_DOCUMENTATION/VIDEO_UPLOAD_DEBUG_HANDOFF.md`](./SYSTEM_DOCUMENTATION/VIDEO_UPLOAD_DEBUG_HANDOFF.md).

**Previous Deployment**: 2026-02-06 (Portfolio Page Performance Optimisation)

**Features Deployed**:

- Portfolio page batch query optimisation (eliminates N+1 query patterns)
- Added `getByIds()` batch method for images (replaces getAll + filter)
- Added `getByShootIds()` batch method for videos (single query vs N sequential)
- Consolidated 3 redundant `getAll()` calls into single query at page load
- Video upload limit increased to 1.2GB for large wedding videos
- Upload progress bars for images and videos
- Improved video quality (CRF 21 for medium quality)
- Download button now shows "Download Full HD (xxx MB)" with dynamic filesize

**Previous Deployment**: 2026-02-03 (Image Ingredients & Supabase Article Editor)

**Previous Features**:

- Image Ingredients: Upload reference images (product PNGs) for AI scene placement
- New Supabase-based Article Editor (replacing Airtable backend)
- Cloud Storage Browser modal wrapper for embedding in other tools
- Airtable to Supabase migration script for article content
- Safer Cloudflare credential loading in deploy script (handles multi-line env values)
- **First successful Cloudflare cache purge** via automated deployment script

**Previous Deployment**: 2026-01-13 (VEO Video Generator & Prompt Engine Enhancement)
**Previous Features**:
- VEO Video Generator with image-aware prompt enhancement
- Gemini multimodal integration for starting frame context
- Fixed VEO duration parameter (videoDuration → durationSeconds)
- Default 1080p resolution for VEO
- Prompt sanitisation to prevent cuts/fades/transitions
- Image Ingredients (reference images) for AI Image Generator
- Cloud Storage Browser folder filtering (ai-images/, compressed-images/)
- Fixed 413 Payload Too Large error (10MB body parser limit in prod-index.ts)

**Previous Deployment**: 2025-12-30 (Preview Tab Modernization)
**Previous Modernization**:
- Complete Preview tab Express API → Direct Supabase operations conversion
- New `supabase-operations.ts` infrastructure (1,300+ lines) deployed
- Fixed field name mismatches (created_at→createdAt, storage_path→storagePath)
- Enhanced client selection hooks with backward compatibility

**Previous Deployment**: 2025-12-29 (Supabase migration + VITE environment variables fix)
**Previous Critical Fixes**:
- VITE environment variables Docker build args implementation
- Supabase authentication system migration (anon/service → publishable/secret keys)  
- Docker build cache bypass methodology for environment variable changes
- Production environment variable verification system

**Legacy Deployment**: 2025-09-08 (Multi-platform fix)
**Legacy Fixes**:
- Docker multi-platform build compatibility
- Production override enforcement
- Mobile site development mode bug
- Image-picker performance optimizations

**Success Rate**: 100% (following this guide)

---

*This guide consolidates all deployment knowledge and replaces DEPLOYMENT_GUIDE.md and DEPLOY_RULES.md*