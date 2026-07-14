import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  Twitter,
  Facebook,
  Instagram,
  Linkedin,
  Loader2,
  Navigation,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

const contactInfo = [
  {
    icon: Mail,
    label: 'Email',
    value: 'support@luxe.com',
    href: 'mailto:support@luxe.com',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+1 (800) 555-0199',
    href: 'tel:+18005550199',
  },
  {
    icon: MapPin,
    label: 'Address',
    value: '123 Commerce Street, Suite 500, San Francisco, CA 94103',
    href: 'https://maps.google.com/?q=123+Commerce+Street+San+Francisco',
  },
  {
    icon: Clock,
    label: 'Business Hours',
    value: 'Mon–Fri: 9am–6pm PST\nSat: 10am–4pm PST\nSun: Closed',
  },
];

const socials = [
  { icon: Twitter, label: 'Twitter', href: '#' },
  { icon: Facebook, label: 'Facebook', href: '#' },
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Linkedin, label: 'LinkedIn', href: '#' },
];

export default function Contact() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast('Please fill in all required fields', 'warning');
      return;
    }
    setSubmitting(true);
    // Simulate API request
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitting(false);
    toast('Message sent! We will get back to you within 24 hours.', 'success');
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-neutral-950 dark:from-primary-950 dark:via-primary-900 dark:to-neutral-950">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-primary-500 blur-3xl" />
          <div className="absolute bottom-10 right-20 h-96 w-96 rounded-full bg-accent-500 blur-3xl" />
        </div>
        <div className="container-page relative py-16 md:py-24">
          <div className="max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge bg-white/10 text-primary-200 backdrop-blur border border-white/10 mb-4">
                <MessageSquare className="h-3 w-3" /> We are Here to Help
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight text-balance">
                Get in Touch With Us
              </h1>
              <p className="mt-4 text-lg text-primary-100">
                Have a question, feedback, or just want to say hello? Our team is ready to assist you. Reach out and
                we will respond within 24 hours.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container-page py-16">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2"
          >
            <div className="card p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold mb-1">Send Us a Message</h2>
              <p className="text-sm text-gray-500 dark:text-neutral-400 mb-6">
                Fill out the form below and we will get back to you as soon as possible.
              </p>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="label">
                      Name <span className="text-error-500">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="label">
                      Email <span className="text-error-500">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="input"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="subject" className="label">
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="label">
                    Message <span className="text-error-500">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us more about your inquiry..."
                    rows={6}
                    className="input resize-none"
                    required
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      Send Message <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            <div className="card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Contact Information</h3>
              <div className="space-y-5">
                {contactInfo.map((info) => (
                  <div key={info.label} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-950/40">
                      <info.icon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{info.label}</p>
                      {info.href ? (
                        <a
                          href={info.href}
                          className="text-sm text-gray-500 dark:text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 transition whitespace-pre-line"
                        >
                          {info.value}
                        </a>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-neutral-400 whitespace-pre-line">
                          {info.value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="card overflow-hidden">
              <div className="relative h-48 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-neutral-800 dark:to-neutral-900 flex items-center justify-center">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                <div className="text-center">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg">
                    <Navigation className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">San Francisco, CA</p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">Headquarters</p>
                </div>
              </div>
            </div>

            {/* Socials */}
            <div className="card p-6">
              <h3 className="font-display text-lg font-bold mb-4">Follow Us</h3>
              <div className="flex gap-3">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-400 transition"
                  >
                    <social.icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
              <p className="mt-3 text-xs text-gray-500 dark:text-neutral-400">
                Stay connected for the latest deals, product launches, and updates.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
