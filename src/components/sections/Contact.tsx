"use client";

import { useRef, useState } from "react";
import type { FC } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const SOCIAL_LINKS = [
  { label: "Email", href: `mailto:${PORTFOLIO_DATA.email}`, Icon: Mail },
  { label: "GitHub", href: `https://github.com/${PORTFOLIO_DATA.githubUsername}`, Icon: GithubIcon },
  { label: "LinkedIn", href: PORTFOLIO_DATA.socials.find((s) => s.label === "LinkedIn")?.href || "#", Icon: LinkedinIcon },
  { label: "Instagram", href: PORTFOLIO_DATA.socials.find((s) => s.label === "Instagram")?.href || "#", Icon: InstagramIcon },
];

export default function Contact() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent("Let's Work Together");
    const body = encodeURIComponent(
      `Name: ${form.name}\n\nMessage:\n${form.message}`
    );
    window.open(`mailto:${PORTFOLIO_DATA.email}?subject=${subject}&body=${body}`, "_blank");
  };

  return (
    <section id="contact" className="py-24 bg-background text-foreground transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6">
        <div
          ref={ref}
          className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24"
        >
          {/* ── Left: headline + socials ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <p className="font-mono text-xs font-semibold tracking-widest uppercase text-text-muted mb-4">
              Let's Work Together
            </p>

            <h2 className="text-4xl md:text-5xl lg:text-[3.5rem] font-bold leading-[1.05] tracking-tight mb-4">
              Have a good<br />
              <em className="not-italic text-foreground/70">idea?</em>
            </h2>

            <p className="text-text-muted leading-relaxed text-base mb-8 max-w-sm">
              Tell me a little about what you're building. I'll get back to you within 24 hours.
            </p>

            {/* Social links inline */}
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={label !== "Email" ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-text-muted hover:text-foreground text-sm font-medium transition-colors duration-200 no-underline group"
                >
                  <Icon size={14} className="text-text-muted group-hover:text-accent transition-colors" />
                  {label}
                </a>
              ))}
            </div>
          </motion.div>

          {/* ── Right: contact form ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Name */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="w-full bg-transparent border-b border-border-custom py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  className="w-full bg-transparent border-b border-border-custom py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                />
              </div>

              {/* Message */}
              <div className="flex flex-col gap-2">
                <label className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                  What are you working on?
                </label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="A few words about the project..."
                  rows={3}
                  className="w-full bg-transparent border-b border-border-custom py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm resize-none"
                />
              </div>

              {/* Submit */}
              <div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-text-inverse font-semibold text-sm px-6 py-3 transition-colors duration-200"
                >
                  Send a message
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
