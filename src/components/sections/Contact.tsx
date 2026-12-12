"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { SOCIAL_ICON_MAP } from "@/components/ui/SocialIcons";
import type { UnifiedPortfolioData, SocialLink } from "@/types/portfolio";
import { trackEvent } from "@/lib/analytics";

const AnimatedCheck = () => (
    <motion.svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" className="w-12 h-12">
        <motion.circle
            cx="26"
            cy="26"
            r="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-green-500/20"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        />
        <motion.path
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-green-500"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14 27l7 7 16-16"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
        />
    </motion.svg>
);

const AnimatedCross = () => (
    <motion.svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" className="w-12 h-12">
        <motion.circle
            cx="26"
            cy="26"
            r="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-red-500/20"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
        />
        <motion.path
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            className="text-red-500"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 16 36 36 M36 16 16 36"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
        />
    </motion.svg>
);

interface ContactProps {
    data: UnifiedPortfolioData["contact"];
    socials: SocialLink[];
    githubUsername?: string;
}

export default function Contact({ data, socials }: ContactProps) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: "-80px" });

    const { eyebrow, heading, description, ctaLabel } = data;

    const socialLinks = socials.map((s) => ({
        label: s.label,
        href: s.url,
        Icon: SOCIAL_ICON_MAP[s.label] || ArrowUpRight,
    }));

    const [form, setForm] = useState({ name: "", email: "", message: "", botcheck: false });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<{ type: "success" | "error" | null; message: string }>({
        type: null,
        message: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus({ type: null, message: "" });

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    message: form.message,
                    botcheck: form.botcheck,
                }),
            });

            const result = await response.json();

            if (response.ok && result.ok) {
                trackEvent({ name: "contact_form_submit", params: { method: "web3forms" } });
                setStatus({
                    type: "success",
                    message: "Message sent successfully.\nI'll get back to you soon.",
                });
                setForm({ name: "", email: "", message: "", botcheck: false });
            } else {
                setStatus({
                    type: "error",
                    message: result.error || result.message || "Something went wrong.",
                });
            }
        } catch {
            setStatus({
                type: "error",
                message: "Something went wrong. Please try again later.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <section id="contact" className="py-24 bg-background text-foreground transition-colors duration-200">
                <div className="max-w-6xl mx-auto px-6">
                    <div ref={ref} className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
                        {/* ── Left: headline + socials ── */}
                        <motion.div initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
                            <div className="flex items-center gap-2 mb-4">
                                <span className="h-px w-6 bg-accent flex-shrink-0" />
                                <span className="font-mono text-accent text-xs font-semibold tracking-widest uppercase">{eyebrow}</span>
                            </div>

                            <h2 className="text-4xl md:text-5xl lg:text-[3.5rem] font-bold leading-[1.05] tracking-tight mb-4 whitespace-pre-line">
                                {heading}
                            </h2>

                            <p className="text-text-muted leading-relaxed text-base mb-8 max-w-sm">{description}</p>

                            {/* Social links inline */}
                            <div className="flex flex-wrap gap-x-6 gap-y-3">
                                {socialLinks.map(({ label, href, Icon }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() =>
                                            trackEvent({
                                                name: "social_click",
                                                params: { platform: label, url: href, location: "contact" },
                                            })
                                        }
                                        className="flex items-center gap-2 text-text-muted hover:text-foreground text-sm font-medium transition-colors duration-200 no-underline group"
                                    >
                                        <Icon size={14} className="text-text-muted group-hover:text-accent transition-colors" />
                                        {label}
                                    </a>
                                ))}
                            </div>
                        </motion.div>

                        {/* ── Right: contact form ── */}
                        <motion.div initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.15 }}>
                            <form id="contact-form" onSubmit={handleSubmit} className="flex flex-col gap-5 scroll-mt-24">
                                {/* Honeypot Spam Protection */}
                                <input
                                    type="checkbox"
                                    name="botcheck"
                                    className="hidden"
                                    style={{ display: "none" }}
                                    checked={form.botcheck}
                                    onChange={handleChange}
                                />

                                {/* Name */}
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="name" className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                                        Name
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Your name"
                                        required
                                        autoComplete="name"
                                        className="w-full bg-transparent border-b border-border-custom py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                                    />
                                </div>

                                {/* Email */}
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="email" className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="you@company.com"
                                        required
                                        autoComplete="email"
                                        className="w-full bg-transparent border-b border-border-custom py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm"
                                    />
                                </div>

                                {/* Message */}
                                <div className="flex flex-col gap-2">
                                    <label htmlFor="message" className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                                        What are you working on?
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        value={form.message}
                                        onChange={handleChange}
                                        placeholder="A few words about the project..."
                                        rows={3}
                                        required
                                        className="w-full bg-transparent border-b border-border-custom py-2 text-foreground placeholder:text-text-muted/50 focus:outline-none focus:border-accent transition-colors duration-200 text-sm resize-none"
                                    />
                                </div>

                                {/* Submit */}
                                <div>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:bg-accent/50 disabled:cursor-not-allowed text-text-inverse font-semibold text-sm px-6 py-3 transition-colors duration-200 cursor-pointer"
                                    >
                                        {isSubmitting ? "Sending..." : ctaLabel}
                                        {!isSubmitting && <ArrowUpRight size={15} />}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Animated Status Modal */}
            <AnimatePresence>
                {status.type && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setStatus({ type: null, message: "" })}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-background border border-black/5 dark:border-white/5 shadow-2xl rounded-[2rem] py-6 px-8 max-w-sm w-full text-center relative"
                        >
                            <div className="flex justify-center mb-4">
                                {status.type === "success" ? (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
                                        className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center"
                                    >
                                        <AnimatedCheck />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.1 }}
                                        className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center"
                                    >
                                        <AnimatedCross />
                                    </motion.div>
                                )}
                            </div>

                            <h3 className="text-xl font-bold text-foreground mb-1">{status.type === "success" ? "Thank You!" : "Oops!"}</h3>

                            <p className="text-text-muted text-sm whitespace-pre-line mb-5">{status.message}</p>

                            <button
                                type="button"
                                onClick={() => setStatus({ type: null, message: "" })}
                                className="text-accent hover:text-accent-hover underline underline-offset-4 font-medium text-sm transition-colors duration-200 cursor-pointer"
                            >
                                {status.type === "success" ? "Close" : "Try again"}
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
