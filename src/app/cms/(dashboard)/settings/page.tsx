"use client";

import { useState } from "react";
import CMSHeader from "@/components/cms/CMSHeader";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { Plus, Trash2, Shield, Share2, FileText, Mail, Key } from "lucide-react";

export default function SettingsPage() {
  const [socials, setSocials] = useState(PORTFOLIO_DATA.socials);
  const [resumeUrl, setResumeUrl] = useState(PORTFOLIO_DATA.resumeUrl);
  const [contactHeadline, setContactHeadline] = useState(PORTFOLIO_DATA.contact.headline);
  const [contactCta, setContactCta] = useState(PORTFOLIO_DATA.contact.ctaLabel);
  const [githubUser, setGithubUser] = useState(PORTFOLIO_DATA.githubUsername);

  const addSocial = () => {
    setSocials([...socials, { label: "New Platform", href: "https://" }]);
  };

  const removeSocial = (idx: number) => {
    setSocials(socials.filter((_, i) => i !== idx));
  };

  const handleSocialChange = (idx: number, field: "label" | "href", val: string) => {
    const copy = [...socials];
    copy[idx] = { ...copy[idx], [field]: val };
    setSocials(copy);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <CMSHeader
        eyebrow="Configuration"
        title="Site Settings"
        description="Global integrations, social channels, resume link, and contact form configuration."
      />

      {/* ── Social Profiles ── */}
      <CMSCard
        title="Social Profiles"
        description="Connected handles displayed in the Hero, Contact section, and Footer."
        action={
          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-soft text-accent border border-accent/20 text-xs font-semibold hover:bg-accent hover:text-text-inverse transition-colors cursor-pointer"
          >
            <Plus size={14} /> Add Social
          </button>
        }
      >
        <div className="space-y-3">
          {socials.map((s, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-full sm:w-1/3">
                <FormField
                  label="Network / Label"
                  value={s.label}
                  onChange={(e) => handleSocialChange(idx, "label", e.target.value)}
                />
              </div>
              <div className="w-full sm:flex-1">
                <FormField
                  label="Target Profile URL"
                  value={s.href}
                  onChange={(e) => handleSocialChange(idx, "href", e.target.value)}
                />
              </div>
              <div className="self-end sm:self-center pt-2 sm:pt-4">
                <button
                  type="button"
                  onClick={() => removeSocial(idx)}
                  className="p-2 text-text-muted hover:text-red-500 transition-colors"
                  title="Remove social link"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CMSCard>

      {/* ── Resume & Assets ── */}
      <CMSCard
        title="Resume & Downloads"
        description="Public PDF resume served when visitors click the hero download button."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <FormField
            label="Resume Download Path"
            value={resumeUrl}
            hint="Served directly from /public directory"
            icon={<FileText size={14} />}
            onChange={(e) => setResumeUrl(e.target.value)}
          />
          <FormField
            label="GitHub Integration Username"
            value={githubUser}
            hint="Used to fetch live commit history & repo metrics"
            onChange={(e) => setGithubUser(e.target.value)}
          />
        </div>
      </CMSCard>

      {/* ── Contact Form Settings ── */}
      <CMSCard
        title="Contact Form & Outreach"
        description="Configuration for the get-in-touch form and dispatch provider."
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormField
              label="Contact Section Headline"
              value={contactHeadline}
              onChange={(e) => setContactHeadline(e.target.value)}
            />
            <FormField
              label="Submit CTA Button Text"
              value={contactCta}
              onChange={(e) => setContactCta(e.target.value)}
            />
          </div>

          <div className="p-4 rounded-lg bg-background border border-border-custom flex items-start gap-3">
            <Mail size={18} className="text-accent mt-0.5 flex-shrink-0" />
            <div className="text-xs text-text-muted leading-relaxed">
              <span className="font-semibold text-foreground block mb-0.5">Email Delivery</span>
              Inquiries are routed to your configured inbox using the Web3Forms provider. The access key is managed via <code className="font-mono text-accent">.env</code> on Vercel.
            </div>
          </div>
        </div>
      </CMSCard>

      {/* ── Security & Credentials Note ── */}
      <CMSCard
        title="Security & Access"
        description="Current administrative authentication protocol."
      >
        <div className="flex items-start gap-3 text-xs text-text-muted">
          <Shield size={18} className="text-accent mt-0.5 flex-shrink-0" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Single-Administrator Session Guard</p>
            <p>
              Your current session is secured via temporary credentials. In future updates, this can be seamlessly upgraded to NextAuth.js or Supabase Auth.
            </p>
          </div>
        </div>
      </CMSCard>
    </div>
  );
}

