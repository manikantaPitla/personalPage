"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import type { WorldData } from "../types";

export default function ContactPanel({ data }: { data: WorldData }) {
  const [copied, setCopied] = useState(false);
  const { heading, description } = data.contact;

  const copyEmail = (): void => {
    navigator.clipboard
      .writeText(data.email)
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="font-bold text-lg leading-snug whitespace-pre-line">{heading}</p>
      <p className="text-text-muted text-sm leading-relaxed">{description}</p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="font-mono text-[13px] px-3 py-2 rounded-xl border border-border-custom break-all select-all">
          {data.email}
        </code>
        <button
          type="button"
          onClick={copyEmail}
          className="btn-ghost px-4 py-2 text-xs cursor-pointer"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.socials.map((s) => (
          <a
            key={s.label}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent({
                name: "social_click",
                params: { platform: s.label, url: s.url, location: "contact" },
              })
            }
            className="btn-ghost px-4 py-2 text-xs"
          >
            {s.label} <ArrowUpRight size={12} />
          </a>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Link href="/#contact-form" className="btn-primary px-5 py-2.5 text-sm">
          Open the contact form <ArrowUpRight size={14} />
        </Link>
        {data.showResumeButton && data.resumeUrl && (
          <a
            href={data.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent({ name: "resume_download", params: { location: "navbar" } })}
            className="btn-ghost px-5 py-2.5 text-sm"
          >
            <Download size={14} /> Resume
          </a>
        )}
      </div>
    </div>
  );
}
