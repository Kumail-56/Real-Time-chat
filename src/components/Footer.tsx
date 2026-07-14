import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    if (error) {
      if (error.code === '23505') {
        toast('You are already subscribed!', 'info');
      } else {
        toast('Failed to subscribe. Try again.', 'error');
      }
    } else {
      toast('Subscribed successfully!', 'success');
      setEmail('');
    }
  };

  const sections = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', path: '/shop' },
        { label: 'Categories', path: '/categories' },
        { label: 'Wishlist', path: '/wishlist' },
        { label: 'Cart', path: '/cart' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'My Profile', path: '/profile' },
        { label: 'My Orders', path: '/orders' },
        { label: 'Sign In', path: '/login' },
        { label: 'Sign Up', path: '/signup' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', path: '/about' },
        { label: 'Contact', path: '/contact' },
        { label: 'FAQ', path: '/faq' },
        { label: 'Admin', path: '/admin' },
      ],
    },
    {
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', path: '/privacy' },
        { label: 'Terms of Service', path: '/terms' },
      ],
    },
  ];

  return (
    <footer className="mt-20 border-t border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-950">
      {/* Newsletter */}
      <div className="container-page py-12">
        <div className="card p-8 text-center bg-gradient-to-br from-primary-600 to-primary-800 border-0">
          <h2 className="font-display text-2xl font-bold text-white">Stay in the loop</h2>
          <p className="mt-2 text-primary-100">Subscribe to get exclusive offers, new arrivals, and updates.</p>
          <form onSubmit={handleSubscribe} className="mt-6 flex max-w-md mx-auto gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="flex-1 rounded-lg border-0 bg-white/95 px-4 py-2.5 text-sm text-neutral-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <button type="submit" className="btn bg-white text-primary-700 hover:bg-primary-50">
              <Send className="h-4 w-4" /> Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Links */}
      <div className="container-page pb-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold text-lg">
                L
              </div>
              <span className="font-display text-xl font-bold">LUXE</span>
            </Link>
            <p className="text-sm text-gray-500 dark:text-neutral-400 max-w-xs">
              Your premium destination for electronics, fashion, home goods, and more. Quality you can trust.
            </p>
            <div className="mt-4 space-y-2 text-sm text-gray-500 dark:text-neutral-400">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@luxe.com</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> +1 (800) 555-0199</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4" /> 123 Market St, San Francisco, CA</p>
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-3">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="text-sm text-gray-500 dark:text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 transition">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Social */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-gray-200 dark:border-neutral-800">
          <p className="text-sm text-gray-500 dark:text-neutral-400">
            &copy; {new Date().getFullYear()} LUXE. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 dark:border-neutral-800 text-gray-500 dark:text-neutral-400 hover:bg-primary-600 hover:text-white hover:border-primary-600 transition"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
