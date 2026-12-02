import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Scott Leese Consulting, LLC (scottleese.com and scottleeseconsulting.com).',
  alternates: {
    canonical: '/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#faf9f5] text-[#141413] min-h-screen py-28 md:py-32">
      <div className="container mx-auto px-6 max-w-3xl">
        <div className="mb-12 pb-8 border-b border-[#141413]/[0.09]">
          <div className="text-sm text-[#6b665e] mb-3">
            Legal &amp; Compliance &middot; Scott Leese Consulting, LLC
          </div>
          <h1 className="text-4xl md:text-5xl font-serif tracking-tight text-[#141413] mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#3d3a34]">
            Effective for Scott Leese Consulting, LLC (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) across scottleese.com and scottleeseconsulting.com.
          </p>
        </div>

        <div className="space-y-8 text-sm md:text-base text-[#111111]/80 font-light leading-relaxed">
          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">1. Overview</h2>
            <p>
              This Privacy Policy describes how Scott Leese Consulting, LLC collects, uses, and discloses information when you visit our website, subscribe to <em>The Leese Effect</em> or <em>Friday Thoughts</em> newsletters, submit an advisory or recruiting inquiry, or otherwise interact with our services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">2. Personal Information We Collect</h2>
            <p className="mb-3">
              We collect information that you voluntarily provide to us when filling out forms on our website (such as advisory inquiries, recruiting candidate or hiring intake forms, speaking inquiries, or newsletter signups). This may include:
            </p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>First and last name</li>
              <li>Email address and phone number</li>
              <li>Company name, role/title, LinkedIn profile URL, and revenue/stage metrics</li>
              <li>Any message or inquiry details you choose to submit</li>
            </ul>
            <p className="mt-3">
              We also automatically collect basic technical and usage data (such as IP address, browser type, referring/exit pages, and operating system) via standard analytics and cookies to maintain and improve website performance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>To respond directly to your advisory, fractional CRO, speaking, or recruiting inquiries</li>
              <li>To deliver newsletters, articles, and updates you have subscribed to receive</li>
              <li>To match executive GTM candidates with hiring founders when submitted through our Recruiting portal</li>
              <li>To improve our website, content, and services</li>
              <li>To comply with applicable legal obligations and protect against fraudulent or unauthorized activity</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">4. Advertising Cookies, Meta Pixel &amp; Conversions API</h2>
            <p className="mb-3">
              We use first-party cookies, Meta Pixel, Meta Conversions API, and website analytics tools (such as Microsoft Clarity when enabled) to measure ad performance, prevent spam, attribute inquiries to marketing campaigns, and show relevant updates to visitors who have previously interacted with our site.
            </p>
            <p>
              When you submit an advisory or briefing form, certain contact fields (such as email address, name, and phone number) may be cryptographically hashed (SHA-256) before being transmitted via Meta Conversions API solely for conversion measurement and attribution. You can control or opt out of interest-based advertising at any time through your browser cookie settings,{' '}
              <a
                href="https://www.facebook.com/adpreferences"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#111111] underline underline-offset-4 hover:text-[#111111]"
              >
                Meta Ad Preferences
              </a>
              , or by emailing us directly.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">5. Information Sharing &amp; Third-Party Services</h2>
            <p>
              We do not sell your personal information to third parties. We may share information with trusted service providers (such as email delivery providers, scheduling tools, CRM systems, advertising measurement platforms, and hosting infrastructure) solely as necessary to operate our website and serve our clients, or when required by law. Our website contains links to external sites (including Surf &amp; Sales, Patreon, Amazon, and social networks) that are governed by their own respective privacy policies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">6. Your Privacy Rights (California, Virginia &amp; GDPR)</h2>
            <p>
              Depending on your jurisdiction, you may have the right to request access to, correction of, or deletion of the personal information we hold about you, as well as the right to opt out of marketing communications or targeted advertising measurement at any time by clicking &ldquo;unsubscribe&rdquo; in any email or contacting us directly.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-serif text-[#111111] mb-3">7. Contact Us</h2>
            <p>
              If you have any questions or requests regarding this Privacy Policy or your personal data, please contact Scott Leese Consulting, LLC at{' '}
              <a
                href="mailto:scott@scottleeseconsulting.com"
                className="text-[#111111] underline decoration-black/30 underline-offset-4 hover:text-[#111111] font-medium"
              >
                scott@scottleeseconsulting.com
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-16 pt-8 border-t border-[#141413]/[0.09]">
          <Link
            href="/"
            className="text-sm font-medium text-[#3d3a34] hover:text-[#141413] transition-colors"
          >
            &larr; Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
