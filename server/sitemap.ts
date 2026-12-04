/**
 * sitemap.xml, built on request from the public pages below plus every
 * published blog post, so new posts are listed without any file being written.
 *
 * Served by the /sitemap.xml route in routes.ts, which is registered before the
 * static file middleware. The result is cached for an hour, and the blog
 * publisher calls invalidateSitemap() whenever a post is published or removed.
 */
import { supabaseAdmin } from './supabase-auth';

type ChangeFreq = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface SitemapEntry {
  path: string;
  changefreq: ChangeFreq;
  priority: string;
  lastmod?: string;
}

const PHOTOGRAPHY_CATEGORIES = ['weddings', 'portraits', 'corporate', 'events', 'products', 'graduation'];
const VIDEOGRAPHY_CATEGORIES = ['weddings', 'corporate', 'events', 'products', 'social', 'animation'];

// Public pages. Keep in step with the public routes in client/src/App.tsx.
const STATIC_PAGES: SitemapEntry[] = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/portfolio', changefreq: 'weekly', priority: '0.9' },
  { path: '/photography', changefreq: 'weekly', priority: '0.9' },
  ...PHOTOGRAPHY_CATEGORIES.map((slug): SitemapEntry => ({
    path: `/photography/${slug}`,
    changefreq: 'monthly',
    priority: '0.8',
  })),
  { path: '/videography', changefreq: 'monthly', priority: '0.8' },
  ...VIDEOGRAPHY_CATEGORIES.map((slug): SitemapEntry => ({
    path: `/videography/${slug}`,
    changefreq: 'monthly',
    priority: '0.7',
  })),
  { path: '/social-media', changefreq: 'monthly', priority: '0.8' },
  { path: '/web-apps', changefreq: 'monthly', priority: '0.8' },
  { path: '/pricing', changefreq: 'monthly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/stories', changefreq: 'weekly', priority: '0.8' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
];

const CACHE_TTL_MS = 60 * 60 * 1000;
let cache: { xml: string; builtAt: number } | null = null;

export function invalidateSitemap(): void {
  cache = null;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildXml(entries: SitemapEntry[]): string {
  const siteUrl = (process.env.SITE_URL || 'https://slyfox.co.za').replace(/\/$/, '');
  const urls = entries.map((entry) => {
    const lines = [
      '  <url>',
      `    <loc>${escapeXml(siteUrl + encodeURI(entry.path))}</loc>`,
    ];
    if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    lines.push('  </url>');
    return lines.join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export async function getSitemapXml(): Promise<string> {
  if (cache && Date.now() - cache.builtAt < CACHE_TTL_MS) {
    return cache.xml;
  }

  const { data: posts, error } = await supabaseAdmin
    .from('blog_posts')
    .select('slug, published_at, updated_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Sitemap: failed to load published posts:', error.message);
    // Serve the last good copy if there is one; otherwise the public pages
    // alone, uncached so the next request tries the database again.
    return cache ? cache.xml : buildXml(STATIC_PAGES);
  }

  const postEntries: SitemapEntry[] = (posts || [])
    .filter((post) => post.slug)
    .map((post) => ({
      path: `/stories/${post.slug}`,
      changefreq: 'monthly',
      priority: '0.7',
      lastmod: (post.updated_at || post.published_at || '').slice(0, 10) || undefined,
    }));

  const xml = buildXml([...STATIC_PAGES, ...postEntries]);
  cache = { xml, builtAt: Date.now() };
  return xml;
}
