import { Link } from "wouter";
import { LegalPage, LegalContactDetails, LEGAL_CONTACT } from "@/components/layout/legal-page";

const LAST_UPDATED = "4 December 2026";

export default function Privacy() {
  const email = <a href={`mailto:${LEGAL_CONTACT.email}`}>{LEGAL_CONTACT.email}</a>;

  return (
    <LegalPage
      title="Privacy Policy"
      documentTitle="Privacy Policy | SlyFox Studios"
      intro="How SlyFox Studios collects, uses and protects your personal information, in line with the Protection of Personal Information Act 4 of 2013 (POPIA)."
      lastUpdated={LAST_UPDATED}
    >
      <h2>1. Who we are</h2>
      <p>
        SlyFox Studios is a photography, videography, social media and web studio based in La Lucia,
        Umhlanga, Durban. Under POPIA we are the &ldquo;responsible party&rdquo; for the personal
        information described in this policy. You can reach our Information Officer at {email} or
        on {LEGAL_CONTACT.phone}.
      </p>

      <h2>2. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li>
          <strong>Enquiries.</strong> When you use our contact form we receive your name, email
          address, phone number (if you give it), the service you are interested in and your
          message. The form sends these details to us by email.
        </li>
        <li>
          <strong>Bookings and invoicing.</strong> If you book with us, we collect what we need to
          quote, invoice and deliver the work, such as your contact details, billing details and
          event information.
        </li>
        <li>
          <strong>Client portal.</strong> If we give you access to our client portal, we hold your
          name, email address and login details. Passwords are handled by our authentication
          provider and are never visible to us.
        </li>
        <li>
          <strong>Photos and footage.</strong> Images and video from your shoot are personal
          information about you and anyone else who appears in them. We store them so that we can
          edit and deliver your work.
        </li>
        <li>
          <strong>Messages.</strong> Anything you send us by email, WhatsApp, phone or social media.
        </li>
      </ul>

      <h3>Information collected automatically</h3>
      <ul>
        <li>
          <strong>Our own visitor statistics.</strong> We record the pages you view, the page that
          referred you, your browser&rsquo;s user-agent and your device type, linked to a random
          session identifier kept in your browser&rsquo;s session storage. The identifier is
          cleared when you close the tab. These statistics do not include your IP address and are
          not linked to your name.
        </li>
        <li>
          <strong>Server logs.</strong> Like most websites, our servers keep technical logs that
          can include your IP address, browser type and the pages requested. We use them to keep
          the site running and secure.
        </li>
        <li>
          <strong>Google Analytics.</strong> We use Google Analytics to understand how visitors use
          the site. It uses cookies to collect information such as the pages you visit, how long you
          stay, your approximate location and your device and browser.
        </li>
        <li>
          <strong>Metricool.</strong> We use Metricool to measure visits as part of our marketing
          analytics.
        </li>
        <li>
          <strong>Google reCAPTCHA.</strong> We use reCAPTCHA v3 to protect our contact form from
          spam and abuse. It collects hardware and software information, such as device and browser
          data, and sends it to Google for analysis. reCAPTCHA is subject to Google&rsquo;s{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
            Terms of Service
          </a>
          .
        </li>
        <li>
          <strong>Preferences.</strong> If you change the site&rsquo;s colour theme, your browser
          remembers the choice in its local storage.
        </li>
      </ul>

      <h2>3. How we use your information</h2>
      <ul>
        <li>To reply to your enquiries and prepare quotes.</li>
        <li>
          To provide the services you book, including editing, delivering your galleries and giving
          you access to the client portal.
        </li>
        <li>To invoice you and keep the financial records the law requires.</li>
        <li>To understand how our website is used and improve it.</li>
        <li>To protect our website and forms against spam, fraud and abuse.</li>
        <li>To meet our legal obligations.</li>
      </ul>
      <p>
        We process your information with your consent, to prepare or carry out a contract with you,
        to comply with the law, or where it is in our legitimate interests and does not override
        your rights, as section 11 of POPIA allows.
      </p>

      <h3>Images in our portfolio and marketing</h3>
      <p>
        We only use images or footage of you in our portfolio, on our website or on social media
        with your consent, or where your booking agreement allows it. You can ask us at any time to
        remove an image of you, and we will take it down from the channels we control.
      </p>

      <h3>Marketing messages</h3>
      <p>
        We only send you marketing messages if you have agreed to receive them, or if you are an
        existing client and the message is about services similar to those you used. Every marketing
        message tells you how to opt out.
      </p>

      <h2>4. Who we share it with</h2>
      <p>
        We do not sell your personal information. We share it only with service providers who help
        us run our business (&ldquo;operators&rdquo; under POPIA), and only as far as they need it:
      </p>
      <ul>
        <li>
          <strong>Google</strong>: email, website analytics (Google Analytics), spam protection
          (reCAPTCHA) and storage of photos and videos (Google Cloud Storage).
        </li>
        <li>
          <strong>Supabase</strong>: our database and client portal login.
        </li>
        <li>
          <strong>Metricool</strong>: marketing analytics.
        </li>
        <li>
          <strong>Our hosting provider</strong>: the server that runs this website.
        </li>
        <li>
          <strong>Accounting and payment providers</strong>: to invoice you and process payments.
        </li>
      </ul>
      <p>
        We may also share information with our professional advisers, or where the law requires it,
        for example in response to a lawful request from a court or regulator.
      </p>

      <h2>5. Information sent outside South Africa</h2>
      <p>
        Some of these providers store or process information on servers outside South Africa, for
        example in the European Union or the United States. As section 72 of POPIA requires, we use
        providers that are bound by data-protection laws or agreements giving a level of protection
        substantially similar to POPIA.
      </p>

      <h2>6. How long we keep it</h2>
      <ul>
        <li>Enquiries that do not lead to a booking: only as long as we need to deal with them.</li>
        <li>
          Client galleries: for the period set out in your booking agreement, or until you ask us to
          delete them, unless we need to keep them for a legal reason.
        </li>
        <li>Financial records: as long as South African tax law requires, generally five years.</li>
        <li>Website statistics: only as long as they are useful for understanding how the site is used.</li>
      </ul>
      <p>
        When we no longer need information, we delete it or anonymise it so that it can no longer
        identify you.
      </p>

      <h2>7. How we protect it</h2>
      <p>
        Our website uses encrypted (HTTPS) connections, access to client information is limited to
        the people who need it, and our providers protect the data they hold for us. No system is
        completely secure, so please keep your portal login details private and share gallery links
        only with people you trust. If we believe your personal information has been accessed
        without authorisation, we will tell you and the Information Regulator, as POPIA requires.
      </p>

      <h2>8. Cookies and similar technologies</h2>
      <p>
        Google Analytics and Google reCAPTCHA set cookies, and Metricool may use similar
        technologies, as described above. Our own visitor statistics use session storage rather than
        cookies. You can block or delete cookies in your browser settings, and Google offers a{" "}
        <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
          browser add-on
        </a>{" "}
        to opt out of Google Analytics. Blocking cookies does not stop you using the site.
      </p>

      <h2>9. Your rights</h2>
      <p>Under POPIA you have the right to:</p>
      <ul>
        <li>ask whether we hold personal information about you, and request a copy of it;</li>
        <li>
          ask us to correct or delete information that is inaccurate, out of date, excessive or
          unlawfully obtained;
        </li>
        <li>object to us processing your information, including for direct marketing;</li>
        <li>withdraw your consent at any time, where we rely on it;</li>
        <li>complain to the Information Regulator.</li>
      </ul>
      <p>
        To make a request, email us at {email}. We may need to confirm your identity before we act
        on it. You can contact the Information Regulator through its website,{" "}
        <a href="https://inforegulator.org.za" target="_blank" rel="noopener noreferrer">
          inforegulator.org.za
        </a>
        .
      </p>

      <h2>10. Children</h2>
      <p>
        Our website is not aimed at children. When we photograph or film children, for example at
        family sessions, events or graduations, we do so with the consent of a parent or guardian,
        and we only publish those images with that person&rsquo;s permission.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. We will post any changes on this page and
        update the date at the top. See also our <Link href="/terms">Terms of Service</Link>.
      </p>

      <h2>12. Contact us</h2>
      <LegalContactDetails />
    </LegalPage>
  );
}
