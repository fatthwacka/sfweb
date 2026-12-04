import { Link } from "wouter";
import { LegalPage, LegalContactDetails, LEGAL_CONTACT } from "@/components/layout/legal-page";

const LAST_UPDATED = "4 December 2026";

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      documentTitle="Terms of Service | SlyFox Studios"
      intro="The terms that apply when you use the SlyFox Studios website and client portal."
      lastUpdated={LAST_UPDATED}
    >
      <h2>1. About these terms</h2>
      <p>
        These terms apply to your use of slyfox.co.za and our client portal (together, &ldquo;the
        website&rdquo;). By using the website you agree to them. If you do not agree, please do not
        use the website.
      </p>
      <p>
        When you book photography, videography, social media, web or other services with us, your
        quote or booking agreement sets out the terms of that work, including deposits,
        cancellations, delivery times and how you may use the images or footage. If anything in that
        agreement conflicts with these terms, the agreement applies.
      </p>

      <h2>2. Who we are</h2>
      <p>
        The website is run by SlyFox Studios, based in La Lucia, Umhlanga, Durban, South Africa. You
        can contact us at <a href={`mailto:${LEGAL_CONTACT.email}`}>{LEGAL_CONTACT.email}</a> or on{" "}
        {LEGAL_CONTACT.phone}.
      </p>

      <h2>3. Prices and bookings</h2>
      <p>
        Prices and package details on the website are a general guide and may change. A booking is
        only confirmed once we have agreed a written quote or booking confirmation with you, and the
        price in that quote applies to your booking.
      </p>

      <h2>4. Our content</h2>
      <p>
        The photographs, videos, text, graphics, logos and design of the website belong to SlyFox
        Studios, our clients, or others who have given us permission to use them, and are protected
        by the Copyright Act 98 of 1978 and other laws. You may view the website and share links to
        its pages. You may not copy, download, reproduce, edit or otherwise use its content,
        including to train AI models, without our written permission.
      </p>

      <h2>5. Client portal and galleries</h2>
      <ul>
        <li>
          We provide client portal accounts and gallery links to our clients. Please keep your login
          details private: you are responsible for activity under your account.
        </li>
        <li>
          Gallery links are for you and the people you choose to share them with. Anyone who has a
          link may be able to view the gallery.
        </li>
        <li>
          What you may do with the images and footage we deliver is set out in your booking
          agreement.
        </li>
        <li>
          Galleries stay available for the period set out in your booking agreement. Please download
          your files and keep your own backup.
        </li>
        <li>We may suspend an account that is being misused.</li>
      </ul>

      <h2>6. Acceptable use</h2>
      <p>When using the website you agree not to:</p>
      <ul>
        <li>break any law or infringe anyone&rsquo;s rights;</li>
        <li>
          try to gain unauthorised access to the website, its systems or other clients&rsquo;
          galleries;
        </li>
        <li>interfere with how the website works, or introduce viruses or other harmful code;</li>
        <li>scrape or harvest content or data by automated means;</li>
        <li>send spam, or false or misleading information, through our forms.</li>
      </ul>

      <h2>7. Links to other websites</h2>
      <p>
        The website links to other sites and services, such as our social media pages. We do not
        control them and are not responsible for their content or for how they handle your
        information.
      </p>

      <h2>8. Availability and accuracy</h2>
      <p>
        We work to keep the website accurate and available, but we cannot guarantee that it will
        always be error-free or uninterrupted. We may change, suspend or remove any part of it at
        any time.
      </p>

      <h2>9. Liability</h2>
      <p>
        To the extent the law allows, we are not liable for any loss or damage arising from your use
        of, or inability to use, the website. Our liability for services you book is governed by your
        booking agreement. Nothing in these terms limits any right you have under the Consumer
        Protection Act 68 of 2008 or any other law that cannot be excluded.
      </p>

      <h2>10. Privacy</h2>
      <p>
        Our <Link href="/privacy">Privacy Policy</Link> explains how we collect and use your
        personal information.
      </p>

      <h2>11. Governing law</h2>
      <p>
        These terms are governed by the laws of the Republic of South Africa, and the South African
        courts have jurisdiction over any dispute about them.
      </p>

      <h2>12. Changes to these terms</h2>
      <p>
        We may update these terms from time to time. The date at the top of this page shows when they
        last changed. If you keep using the website after a change, you accept the updated terms.
      </p>

      <h2>13. Contact us</h2>
      <LegalContactDetails />
    </LegalPage>
  );
}
