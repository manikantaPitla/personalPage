"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, MapPin, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import SectionHeader from "@/components/ui/SectionHeader";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const SOCIAL_ICONS: Record<string, React.ElementType> = {
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
  Instagram: InstagramIcon,
};

export default function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const { email, location, socials, contact } = PORTFOLIO_DATA;

  const contactItems = [
    {
      icon: Mail,
      label: "Email",
      display: null, // icon only, no text
      href: `mailto:${email}`,
    },
    {
      icon: MapPin,
      label: "Location",
      display: location,
      href: null,
    },
  ];

  return (
    <section id="contact" className="py-24 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-3xl mx-auto px-6">

        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <SectionHeader
            eyebrow="Contact"
            title={contact.headline}
            centered
            className="mb-0"
          />
        </motion.div>

        {/* Contact cards row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="grid sm:grid-cols-2 gap-4 mb-6"
        >
          {/* Email — icon only */}
          <a
            href={`mailto:${email}`}
            aria-label="Send email"
            className="group flex items-center gap-4 bg-surface border border-border-custom rounded-2xl px-6 py-5 hover:border-accent/40 hover:bg-accent/[0.02] transition-all duration-300 no-underline"
          >
            <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent flex-shrink-0">
              <Mail size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-text-muted font-semibold uppercase tracking-widest mb-0.5">Email</p>
              <p className="text-sm font-semibold text-foreground truncate">{email}</p>
            </div>
            <ArrowUpRight size={15} className="text-text-muted/50 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0" />
          </a>

          {/* Location */}
          <div className="flex items-center gap-4 bg-surface border border-border-custom rounded-2xl px-6 py-5">
            <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent flex-shrink-0">
              <MapPin size={18} />
            </div>
            <div>
              <p className="text-[10px] text-text-muted font-semibold uppercase tracking-widest mb-0.5">Location</p>
              <p className="text-sm font-semibold text-foreground">{location}</p>
            </div>
          </div>
        </motion.div>

        {/* Socials row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          {socials.map((link, i) => {
            const Icon = SOCIAL_ICONS[link.label] ?? GithubIcon;
            return (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex-1 flex items-center justify-between gap-3 bg-surface border border-border-custom rounded-2xl px-5 py-4 hover:border-accent/40 hover:bg-accent/[0.02] transition-all duration-300 no-underline"
              >
                <span className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center text-accent flex-shrink-0">
                    <Icon size={14} />
                  </span>
                  <span className="text-sm font-semibold text-foreground">{link.label}</span>
                </span>
                <ArrowUpRight size={14} className="text-text-muted/40 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </a>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
