import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Target,
  Eye,
  Gem,
  HeartHandshake,
  Lightbulb,
  Leaf,
  Linkedin,
  Twitter,
  Users,
  Globe,
  ShoppingBag,
  Award,
} from 'lucide-react';

const stats = [
  { icon: Award, value: '12+', label: 'Years in Business' },
  { icon: ShoppingBag, value: '10K+', label: 'Products' },
  { icon: Users, value: '500K+', label: 'Happy Customers' },
  { icon: Globe, value: '45+', label: 'Countries Served' },
];

const values = [
  {
    icon: Gem,
    title: 'Quality',
    description: 'We rigorously test and curate every product to ensure it meets our high standards before it reaches your door.',
    color: 'text-primary-500',
    bg: 'bg-primary-50 dark:bg-primary-950/40',
  },
  {
    icon: HeartHandshake,
    title: 'Customer First',
    description: 'Every decision starts with the customer. From support to shipping, your satisfaction is our top priority.',
    color: 'text-accent-500',
    bg: 'bg-accent-50 dark:bg-accent-950/40',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    description: 'We constantly explore new technologies and trends to bring you the best shopping experience possible.',
    color: 'text-primary-500',
    bg: 'bg-primary-50 dark:bg-primary-950/40',
  },
  {
    icon: Leaf,
    title: 'Sustainability',
    description: 'We are committed to eco-friendly packaging, ethical sourcing, and reducing our carbon footprint.',
    color: 'text-accent-500',
    bg: 'bg-accent-50 dark:bg-accent-950/40',
  },
];

const team = [
  {
    name: 'Alexandra Reed',
    role: 'Founder & CEO',
    bio: 'With 15+ years in retail, Alexandra founded LUXE to redefine online shopping with quality and care.',
    image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=400',
    social: { linkedin: '#', twitter: '#' },
  },
  {
    name: 'Marcus Thompson',
    role: 'Chief Technology Officer',
    bio: 'Marcus leads our engineering team, building the platform that powers seamless shopping for thousands.',
    image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400',
    social: { linkedin: '#', twitter: '#' },
  },
  {
    name: 'Priya Sharma',
    role: 'Head of Operations',
    bio: 'Priya ensures every order is fulfilled accurately and on time, overseeing logistics across 45+ countries.',
    image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400',
    social: { linkedin: '#', twitter: '#' },
  },
  {
    name: 'James Carter',
    role: 'Director of Customer Experience',
    bio: 'James is passionate about delivering exceptional service and building lasting relationships with customers.',
    image: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400',
    social: { linkedin: '#', twitter: '#' },
  },
];

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-neutral-950 dark:from-primary-950 dark:via-primary-900 dark:to-neutral-950">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-primary-500 blur-3xl" />
          <div className="absolute bottom-10 right-20 h-96 w-96 rounded-full bg-accent-500 blur-3xl" />
        </div>
        <div className="container-page relative py-20 md:py-32">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge bg-white/10 text-primary-200 backdrop-blur border border-white/10 mb-4">
                <Target className="h-3 w-3" /> Our Story
              </span>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight text-balance">
                We are on a mission to make <span className="clip-text bg-gradient-to-r from-primary-300 to-accent-300 bg-clip-text">premium shopping</span> accessible to everyone
              </h1>
              <p className="mt-6 text-lg text-primary-100 max-w-2xl">
                Founded in 2012, LUXE started as a small online store with a big vision: to bring high-quality products
                from around the world directly to your doorstep. Today, we serve over 500,000 customers across 45
                countries, and our commitment to quality has never been stronger.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="container-page py-16">
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="card p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-950/40 mb-4">
              <Target className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            </div>
            <h2 className="font-display text-2xl font-bold mb-3">Our Mission</h2>
            <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
              To empower people to discover and own products that enhance their everyday lives. We believe that
              quality should not be a luxury — it should be a standard. By partnering with trusted brands and
              makers, we make exceptional products accessible at honest prices.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="card p-8"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-50 dark:bg-accent-950/40 mb-4">
              <Eye className="h-6 w-6 text-accent-500" />
            </div>
            <h2 className="font-display text-2xl font-bold mb-3">Our Vision</h2>
            <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
              To become the most customer-centric shopping platform in the world — a place where people can find
              anything they need, trust every purchase they make, and feel valued at every step of their journey.
              We are building the future of commerce, one happy customer at a time.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="container-page py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card p-6 text-center"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-950/40">
                <stat.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <p className="font-display text-3xl font-bold">{stat.value}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="container-page py-16">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Our Core Values</h2>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">The principles that guide everything we do</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((value, i) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card p-6 hover:shadow-lg transition-shadow"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl mb-4 ${value.bg}`}>
                <value.icon className={`h-6 w-6 ${value.color}`} />
              </div>
              <h3 className="font-display text-lg font-bold mb-2">{value.title}</h3>
              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">{value.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="container-page py-16">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Meet the Team</h2>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">The people behind LUXE</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {team.map((member, i) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card overflow-hidden group"
            >
              <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-neutral-800">
                <img
                  src={member.image}
                  alt={member.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold">{member.name}</h3>
                <p className="text-sm text-primary-600 dark:text-primary-400 font-medium">{member.role}</p>
                <p className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">{member.bio}</p>
                <div className="mt-4 flex gap-2">
                  <a
                    href={member.social.linkedin}
                    aria-label={`${member.name} on LinkedIn`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-400 transition"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <a
                    href={member.social.twitter}
                    aria-label={`${member.name} on Twitter`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-950/40 dark:hover:text-primary-400 transition"
                  >
                    <Twitter className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 p-8 md:p-12">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-accent-500/20 blur-2xl" />
          <div className="relative text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Join the LUXE Family</h2>
            <p className="mt-3 text-primary-100">
              Discover thousands of premium products at unbeatable prices. Your next favorite thing is just a click
              away.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/shop" className="btn bg-white text-primary-700 hover:bg-primary-50 px-6 py-3 text-base">
                Start Shopping <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/contact"
                className="btn border border-white/20 text-white hover:bg-white/10 px-6 py-3 text-base backdrop-blur"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
