import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Images, MessageSquare, Settings, Sparkles } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";

const SHORTCUTS = [
    {
        label: "Hero Section",
        description: "Headline, roles & CTAs",
        href: "/cms/hero",
        icon: Sparkles,
    },
    {
        label: "About Story",
        description: "Bio & featured photo",
        href: "/cms/about",
        icon: BookOpen,
    },
    {
        label: "Media Library",
        description: "Cloudinary assets",
        href: "/cms/media",
        icon: Images,
    },
    {
        label: "Resume Templates",
        description: "Builder styles & layouts",
        href: "/cms/templates",
        icon: FileText,
    },
    {
        label: "Contact & Footer",
        description: "Form copy & byline",
        href: "/cms/contact",
        icon: MessageSquare,
    },
    {
        label: "Site Settings",
        description: "Theme, SEO & visibility",
        href: "/cms/settings",
        icon: Settings,
    },
];

export default function QuickAccess() {
    return (
        <CMSCard title="Quick Access" description="Quick shortcuts to edit sections and settings." noPadding>
            <div className="divide-y divide-border-custom/60">
                {SHORTCUTS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-foreground/[0.03] transition-colors no-underline group"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-foreground/[0.05] border border-border-custom/70 flex items-center justify-center text-text-muted group-hover:text-accent group-hover:border-accent/30 transition-colors shrink-0">
                                    <Icon size={15} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-foreground group-hover:text-accent transition-colors truncate">{item.label}</p>
                                    <p className="text-[11px] text-text-muted truncate">{item.description}</p>
                                </div>
                            </div>
                            <ArrowRight size={13} className="text-text-muted/50 group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                    );
                })}
            </div>
        </CMSCard>
    );
}
