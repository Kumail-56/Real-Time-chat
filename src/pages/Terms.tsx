import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Mail, ChevronRight, ScrollText } from 'lucide-react';

const sections = [
  { id: 'acceptance', title: 'Acceptance of Terms' },
  { id: 'use-of-service', title: 'Use of Service' },
  { id: 'account-registration', title: 'Account Registration' },
  { id: 'orders-payments', title: 'Orders and Payments' },
  { id: 'shipping', title: 'Shipping' },
  { id: 'returns-refunds', title: 'Returns and Refunds' },
  { id: 'intellectual-property', title: 'Intellectual Property' },
  { id: 'liability', title: 'Limitation of Liability' },
  { id: 'governing-law', title: 'Governing Law' },
  { id: 'changes-terms', title: 'Changes to Terms' },
  { id: 'contact', title: 'Contact' },
];

const lastUpdated = 'January 15, 2025';

export default function Terms() {
  const [activeSection, setActiveSection] = useState(sections[0].id);

  useEffect(() => {
    const handleScroll = () => {
      const offsets = sections.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return { id: s.id, top: Infinity };
        return { id: s.id, top: Math.abs(el.getBoundingClientRect().top - 120) };
      });
      const closest = offsets.reduce((a, b) => (a.top < b.top ? a : b));
      setActiveSection(closest.id);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-neutral-950 dark:from-primary-950 dark:via-primary-900 dark:to-neutral-950">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-primary-500 blur-3xl" />
          <div className="absolute bottom-10 right-20 h-96 w-96 rounded-full bg-accent-500 blur-3xl" />
        </div>
        <div className="container-page relative py-16 md:py-20">
          <div className="max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge bg-white/10 text-primary-200 backdrop-blur border border-white/10 mb-4">
                <ScrollText className="h-3 w-3" /> Legal
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight">
                Terms of Service
              </h1>
              <p className="mt-4 text-lg text-primary-100">
                Please read these terms carefully before using our services. By accessing our website, you agree to
                these terms.
              </p>
              <p className="mt-3 text-sm text-primary-200">Last updated: {lastUpdated}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container-page py-12">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Table of Contents */}
          <aside className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-neutral-400">
                    Contents
                  </h2>
                </div>
                <nav className="space-y-1">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => scrollTo(section.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                        activeSection === section.id
                          ? 'bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 font-medium'
                          : 'text-neutral-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800'
                      }`}
                    >
                      <span>{section.title}</span>
                      <ChevronRight
                        className={`h-3.5 w-3.5 shrink-0 ${
                          activeSection === section.id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'
                        }`}
                      />
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </aside>

          {/* Document */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="card p-6 md:p-10 space-y-10"
            >
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-sm text-gray-500 dark:text-neutral-400">
                  Welcome to LUXE. These Terms of Service ("Terms") govern your use of our website and services
                  provided by LUXE Inc. ("we," "us," or "our"). By accessing or using our services, you agree to be
                  bound by these Terms. If you do not agree with any part of these Terms, please do not use our
                  services.
                </p>
              </div>

              {/* 1 */}
              <section id="acceptance" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">1. Acceptance of Terms</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  By creating an account, browsing our website, or placing an order, you acknowledge that you have
                  read, understood, and agree to be bound by these Terms and our Privacy Policy. If you are using our
                  services on behalf of a business, you represent that you have the authority to bind that business
                  to these Terms.
                </p>
              </section>

              {/* 2 */}
              <section id="use-of-service" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">2. Use of Service</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  You agree to use our services only for lawful purposes and in a manner that does not infringe the
                  rights of others. You must not:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>Use our services for any illegal or fraudulent activity.</li>
                  <li>Attempt to gain unauthorized access to our systems, accounts, or data.</li>
                  <li>Interfere with or disrupt the service, servers, or networks connected to our website.</li>
                  <li>Use bots, scrapers, or automated tools to access or collect data from our website.</li>
                  <li>Post or transmit any content that is defamatory, obscene, or otherwise objectionable.</li>
                </ul>
              </section>

              {/* 3 */}
              <section id="account-registration" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">3. Account Registration</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  To access certain features, you must create an account. You agree to:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>Provide accurate, current, and complete information during registration.</li>
                  <li>Maintain the security and confidentiality of your account credentials.</li>
                  <li>Accept responsibility for all activities that occur under your account.</li>
                  <li>Notify us immediately of any unauthorized use of your account.</li>
                  <li>Be at least 16 years of age to create an account.</li>
                </ul>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mt-3">
                  We reserve the right to suspend or terminate accounts that violate these Terms.
                </p>
              </section>

              {/* 4 */}
              <section id="orders-payments" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">4. Orders and Payments</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  When you place an order through our website, the following terms apply:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>All orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order.</li>
                  <li>Prices and availability are subject to change without notice.</li>
                  <li>You authorize us to charge your selected payment method for the full order amount, including applicable taxes and shipping fees.</li>
                  <li>If a payment cannot be processed, we may cancel your order or contact you for an alternative payment method.</li>
                  <li>Promotional codes and discounts are subject to specific terms and may expire or be revoked at any time.</li>
                </ul>
              </section>

              {/* 5 */}
              <section id="shipping" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">5. Shipping</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  We make every effort to deliver your orders promptly. Shipping terms include:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>Estimated delivery times are provided at checkout and are not guaranteed.</li>
                  <li>Shipping costs are calculated based on destination, weight, and selected shipping method.</li>
                  <li>We are not responsible for delays caused by carriers, customs, or events beyond our control.</li>
                  <li>Risk of loss passes to you upon delivery to the carrier for shipment.</li>
                  <li>International orders may be subject to customs duties and taxes, which are the buyer's responsibility.</li>
                </ul>
              </section>

              {/* 6 */}
              <section id="returns-refunds" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">6. Returns and Refunds</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  We accept returns within 30 days of delivery, subject to the following conditions:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>Items must be unused, in original packaging, and accompanied by proof of purchase.</li>
                  <li>Certain items, including personal care products and final-sale merchandise, are non-returnable.</li>
                  <li>Refunds are issued to the original payment method within 3–5 business days of receiving the returned item.</li>
                  <li>Return shipping is free for defective or incorrect items. For other returns, a flat fee of $5.99 may apply.</li>
                  <li>Detailed return instructions are available on our FAQ page and in your account dashboard.</li>
                </ul>
              </section>

              {/* 7 */}
              <section id="intellectual-property" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">7. Intellectual Property</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  All content on our website — including text, graphics, logos, images, software, and design — is the
                  property of LUXE Inc. or its licensors and is protected by intellectual property laws. You may
                  not:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>Reproduce, distribute, or create derivative works from our content without written permission.</li>
                  <li>Use our trademarks, logos, or branding without prior authorization.</li>
                  <li>Frame, mirror, or otherwise misrepresent our website or content.</li>
                </ul>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mt-3">
                  Product images and descriptions are provided for informational purposes and may not perfectly
                  represent the actual product.
                </p>
              </section>

              {/* 8 */}
              <section id="liability" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">8. Limitation of Liability</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  To the fullest extent permitted by law, LUXE Inc. shall not be liable for:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>Indirect, incidental, special, or consequential damages.</li>
                  <li>Loss of profits, data, or business opportunities.</li>
                  <li>Damages arising from your inability to use our services.</li>
                  <li>Any actions or omissions of third-party service providers.</li>
                </ul>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mt-3">
                  Our total liability for any claim arising from these Terms or your use of our services shall not
                  exceed the amount you paid to us in the 12 months preceding the claim.
                </p>
              </section>

              {/* 9 */}
              <section id="governing-law" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">9. Governing Law</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  These Terms shall be governed by and construed in accordance with the laws of the State of
                  California, without regard to its conflict of law provisions. Any disputes arising under these
                  Terms shall be resolved exclusively in the state or federal courts located in San Francisco County,
                  California. You consent to the personal jurisdiction of these courts.
                </p>
              </section>

              {/* 10 */}
              <section id="changes-terms" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">10. Changes to Terms</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  We may revise these Terms at any time by posting an updated version on this page. The "Last
                  updated" date will reflect the most recent revision. Your continued use of our services after any
                  changes constitutes acceptance of the new Terms. We encourage you to review this page periodically
                  to stay informed of any updates.
                </p>
              </section>

              {/* 11 */}
              <section id="contact" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">11. Contact</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4">
                  If you have any questions or concerns about these Terms of Service, please contact us:
                </p>
                <div className="rounded-lg bg-gray-50 dark:bg-neutral-800/50 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                    <a href="mailto:legal@luxe.com" className="link">legal@luxe.com</a>
                  </div>
                  <p className="text-sm text-neutral-700 dark:text-neutral-300">
                    LUXE Inc.<br />
                    123 Commerce Street, Suite 500<br />
                    San Francisco, CA 94103
                  </p>
                </div>
              </section>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-16">
        <div className="card p-6 md:p-8 text-center">
          <p className="text-neutral-700 dark:text-neutral-300">
            Need clarification on any of these terms?{' '}
            <Link to="/contact" className="link">
              Contact our support team
            </Link>{' '}
            — we are here to help.
          </p>
        </div>
      </section>
    </div>
  );
}
