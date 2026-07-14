import { Link } from 'react-router-dom';
import { Twitter, Github, Linkedin, Mail } from 'lucide-react';

export function Footer() {
  const links = {
    Product: [
      { to: '/explore', label: 'Explore' },
      { to: '/categories', label: 'Categories' },
      { to: '/create', label: 'Write' },
    ],
    Company: [
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
    ],
    Legal: [
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms & Conditions' },
    ],
  };

  return (
    <footer className="border-t border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-950 mt-20">
      <div className="container-content py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="h-9 w-9 rounded-lg gradient-brand flex items-center justify-center text-white font-bold text-lg">
                I
              </div>
              <span className="text-xl font-bold tracking-tight text-ink-900 dark:text-white">Inkwell</span>
            </Link>
            <p className="text-sm text-ink-500 dark:text-ink-400 max-w-xs leading-relaxed">
              A modern blogging platform for writers and readers. Discover, create, and share stories that matter.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[
                { Icon: Twitter, href: '#' },
                { Icon: Github, href: '#' },
                { Icon: Linkedin, href: '#' },
                { Icon: Mail, href: '#' },
              ].map(({ Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="p-2 rounded-lg bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400 hover:bg-brand-500 hover:text-white transition-all"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-ink-900 dark:text-white mb-3">{category}</h4>
              <ul className="space-y-2">
                {items.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-ink-500 dark:text-ink-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-ink-100 dark:border-ink-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-ink-400">© {new Date().getFullYear()} Inkwell. All rights reserved.</p>
          <p className="text-sm text-ink-400">Built with React, TypeScript & Firebase</p>
        </div>
      </div>
    </footer>
  );
}
