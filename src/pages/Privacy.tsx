import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, FileText, Mail, ChevronRight } from 'lucide-react';

const sections = [
  { id: 'information-we-collect', title: 'Information We Collect' },
  { id: 'how-we-use', title: 'How We Use Your Information' },
  { id: 'cookies', title: 'Cookies & Tracking Technologies' },
  { id: 'data-sharing', title: 'Data Sharing & Third Parties' },
  { id: 'data-security', title: 'Data Security' },
  { id: 'your-rights', title: 'Your Rights' },
  { id: 'childrens-privacy', title: "Children's Privacy" },
  { id: 'changes', title: 'Changes to This Policy' },
  { id: 'contact', title: 'Contact Us' },
];

const lastUpdated = 'January 15, 2025';

export default function Privacy() {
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
                <Shield className="h-3 w-3" /> Legal
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight">Privacy Policy</h1>
              <p className="mt-4 text-lg text-primary-100">
                Your privacy is important to us. This policy explains what data we collect and how we use it.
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
                  This Privacy Policy describes how LUXE ("we," "us," or "our") collects, uses, and protects your
                  information when you use our website and services. By using our services, you agree to the
                  practices described in this policy.
                </p>
              </div>

              {/* 1 */}
              <section id="information-we-collect" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">1. Information We Collect</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  We collect information to provide and improve our services. The types of information we collect
                  include:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>
                    <strong className="font-semibold">Personal Information:</strong> Name, email address, phone
                    number, shipping address, and payment information when you create an account or place an order.
                  </li>
                  <li>
                    <strong className="font-semibold">Usage Data:</strong> IP address, browser type, pages visited,
                    time spent on pages, and referring URLs.
                  </li>
                  <li>
                    <strong className="font-semibold">Device Information:</strong> Device type, operating system,
                    and unique device identifiers.
                  </li>
                  <li>
                    <strong className="font-semibold">Order History:</strong> Products purchased, order dates, and
                    transaction amounts.
                  </li>
                </ul>
              </section>

              {/* 2 */}
              <section id="how-we-use" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">2. How We Use Your Information</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  We use the information we collect for the following purposes:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>To process and fulfill your orders, including shipping and returns.</li>
                  <li>To communicate with you about your orders, account, and customer service inquiries.</li>
                  <li>To send promotional emails and newsletters (you can opt out at any time).</li>
                  <li>To improve our website, products, and services based on your feedback and usage patterns.</li>
                  <li>To detect, prevent, and address fraud, abuse, and security issues.</li>
                  <li>To comply with legal obligations and enforce our terms and policies.</li>
                </ul>
              </section>

              {/* 3 */}
              <section id="cookies" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">3. Cookies & Tracking Technologies</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  We use cookies and similar tracking technologies to track activity on our website and store certain
                  information. Cookies are small files that contain an anonymous unique identifier. We use the
                  following types of cookies:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>
                    <strong className="font-semibold">Essential Cookies:</strong> Required for the website to
                    function properly, such as maintaining your shopping cart and session.
                  </li>
                  <li>
                    <strong className="font-semibold">Analytics Cookies:</strong> Help us understand how visitors
                    interact with our website so we can improve it.
                  </li>
                  <li>
                    <strong className="font-semibold">Marketing Cookies:</strong> Used to deliver relevant
                    advertisements and track campaign performance.
                  </li>
                </ul>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mt-3">
                  You can control cookies through your browser settings. Disabling cookies may affect some
                  functionality of our website.
                </p>
              </section>

              {/* 4 */}
              <section id="data-sharing" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">4. Data Sharing & Third Parties</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  We do not sell your personal information. We may share your information with the following
                  categories of third parties:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li>
                    <strong className="font-semibold">Service Providers:</strong> Payment processors, shipping
                    carriers, and email service providers who help us operate our business.
                  </li>
                  <li>
                    <strong className="font-semibold">Analytics Partners:</strong> Platforms that help us understand
                    website usage and performance.
                  </li>
                  <li>
                    <strong className="font-semibold">Legal Authorities:</strong> When required by law, court
                    order, or to protect our rights and safety.
                  </li>
                  <li>
                    <strong className="font-semibold">Business Transfers:</strong> In the event of a merger,
                    acquisition, or asset sale, your information may be transferred as part of that transaction.
                  </li>
                </ul>
              </section>

              {/* 5 */}
              <section id="data-security" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">5. Data Security</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  We implement industry-standard security measures to protect your personal information, including
                  SSL encryption for data transmission, secure data storage, and restricted access controls. However,
                  no method of transmission over the internet or electronic storage is 100% secure. While we strive
                  to protect your information, we cannot guarantee absolute security.
                </p>
              </section>

              {/* 6 */}
              <section id="your-rights" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">6. Your Rights</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-3">
                  Depending on your location, you may have the following rights regarding your personal information:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-neutral-700 dark:text-neutral-300">
                  <li><strong className="font-semibold">Access:</strong> Request a copy of the personal data we hold about you.</li>
                  <li><strong className="font-semibold">Correction:</strong> Request that we correct inaccurate or incomplete data.</li>
                  <li><strong className="font-semibold">Deletion:</strong> Request that we delete your personal data (subject to legal exceptions).</li>
                  <li><strong className="font-semibold">Opt-Out:</strong> Unsubscribe from marketing communications at any time.</li>
                  <li><strong className="font-semibold">Data Portability:</strong> Receive your data in a structured, machine-readable format.</li>
                </ul>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mt-3">
                  To exercise any of these rights, please contact us using the information provided in the "Contact
                  Us" section below.
                </p>
              </section>

              {/* 7 */}
              <section id="childrens-privacy" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">7. Children's Privacy</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  Our services are not intended for individuals under the age of 16. We do not knowingly collect
                  personal information from children under 16. If you believe we have collected information from a
                  child under 16, please contact us immediately, and we will take steps to delete that information.
                </p>
              </section>

              {/* 8 */}
              <section id="changes" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">8. Changes to This Policy</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  We may update this Privacy Policy from time to time to reflect changes in our practices or legal
                  requirements. We will notify you of any material changes by posting the updated policy on this page
                  and updating the "Last updated" date. We encourage you to review this policy periodically to stay
                  informed about how we protect your information.
                </p>
              </section>

              {/* 9 */}
              <section id="contact" className="scroll-mt-24">
                <h2 className="font-display text-xl font-bold mb-3">9. Contact Us</h2>
                <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed mb-4">
                  If you have any questions or concerns about this Privacy Policy or our data practices, please
                  contact us:
                </p>
                <div className="rounded-lg bg-gray-50 dark:bg-neutral-800/50 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                    <a href="mailto:privacy@luxe.com" className="link">privacy@luxe.com</a>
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
            Have questions about your privacy?{' '}
            <Link to="/contact" className="link">
              Reach out to our team
            </Link>{' '}
            — we are happy to help.
          </p>
        </div>
      </section>
    </div>
  );
}
