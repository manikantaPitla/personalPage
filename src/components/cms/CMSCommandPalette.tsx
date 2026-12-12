"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
    Search,
    LayoutDashboard,
    User,
    Sparkles,
    BookOpen,
    MessageSquare,
    FolderKanban,
    Images,
    Briefcase,
    GraduationCap,
    Wrench,
    Settings,
    ExternalLink,
    Sun,
    Moon,
    LogOut,
    ArrowRight,
} from "lucide-react";
import { useTheme } from "@/components/ui/ThemeProvider";
import { Dialog, DialogContent } from "@/components/ui/Dialog";

const CMS_PAGES = [
    {
        label: "Dashboard",
        href: "/cms",
        description: "Overview, quick metrics & charts",
        icon: LayoutDashboard,
    },
    {
        label: "Profile",
        href: "/cms/profile",
        description: "Personal details, credentials, resume & avatar",
        icon: User,
    },
    {
        label: "Hero",
        href: "/cms/hero",
        description: "Headline, cycling roles, bio & metrics",
        icon: Sparkles,
    },
    {
        label: "About",
        href: "/cms/about",
        description: "Personal story, engineering mindset & photo",
        icon: BookOpen,
    },
    {
        label: "Experience",
        href: "/cms/experience",
        description: "Career timeline & employment history",
        icon: Briefcase,
    },
    {
        label: "Education",
        href: "/cms/education",
        description: "Academic history, degrees & courses",
        icon: GraduationCap,
    },
    {
        label: "Skills",
        href: "/cms/skills",
        description: "Tech stack, categories & proficiency",
        icon: Wrench,
    },
    {
        label: "Projects",
        href: "/cms/projects",
        description: "Portfolio showcase, repos & live links",
        icon: FolderKanban,
    },
    {
        label: "Media Library",
        href: "/cms/media",
        description: "Cloudinary assets, folders, resumes & photos",
        icon: Images,
    },
    {
        label: "Contact",
        href: "/cms/contact",
        description: "Inquiry messaging, form labels & footer",
        icon: MessageSquare,
    },
    {
        label: "Settings",
        href: "/cms/settings",
        description: "System options & appearance controls",
        icon: Settings,
    },
];

export function CMSCommandPalette() {
    const [open, setOpen] = React.useState(false);
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();

    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((prev) => !prev);
            }
        };

        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, []);

    const navigateTo = (href: string) => {
        setOpen(false);
        router.push(href);
    };

    const handleLogout = async () => {
        setOpen(false);
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/cms/login");
        router.refresh();
    };

    return (
        <>
            {/* Topbar Search Trigger */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-text-muted hover:text-foreground border border-border-custom bg-surface/70 hover:bg-surface rounded-lg transition-colors cursor-pointer"
                aria-label="Search CMS pages (⌘K)"
            >
                <Search size={13} />
                <span className="hidden sm:inline">Search CMS...</span>
                <kbd className="pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border border-border-custom bg-background px-1.5 font-mono text-[10px] font-medium text-text-muted">
                    <span className="text-xs">⌘</span>K
                </kbd>
            </button>

            {/* Spotlight Command Modal */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    className="p-0 overflow-hidden max-w-xl bg-surface border-border-custom shadow-2xl rounded-2xl [&>button:last-child]:hidden"
                    aria-describedby={undefined}
                >
                    <Command className="flex h-full w-full flex-col overflow-hidden bg-surface text-foreground font-sans">
                        {/* Search Input Bar (Borderless, Clean) */}
                        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border-custom bg-surface">
                            <Search className="h-4 w-4 shrink-0 text-text-muted" />
                            <Command.Input
                                placeholder="Search CMS sections or actions..."
                                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-text-muted/50 focus:outline-none focus:ring-0 outline-none border-none shadow-none"
                            />
                            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-text-muted border border-border-custom rounded bg-surface-elevated">
                                ESC
                            </kbd>
                        </div>

                        {/* Results List */}
                        <Command.List className="max-h-[340px] overflow-y-auto overflow-x-hidden p-2 text-xs">
                            <Command.Empty className="py-8 text-center text-sm text-text-muted">No matching section or action found.</Command.Empty>

                            {/* Navigation Sections */}
                            <Command.Group
                                heading="Navigation"
                                className="px-2 py-1 text-text-muted [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-text-muted"
                            >
                                {CMS_PAGES.map((page) => {
                                    const Icon = page.icon;
                                    return (
                                        <Command.Item
                                            key={page.href}
                                            value={`${page.label} ${page.description}`}
                                            onSelect={() => navigateTo(page.href)}
                                            className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm text-foreground data-[selected=true]:bg-accent/10 data-[selected=true]:text-accent hover:bg-accent/10 hover:text-accent cursor-pointer transition-colors duration-150 my-0.5"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="w-8 h-8 rounded-lg bg-surface border border-border-custom/80 group-data-[selected=true]:border-accent/40 group-data-[selected=true]:bg-accent/10 flex items-center justify-center text-text-muted group-data-[selected=true]:text-accent flex-shrink-0 transition-colors">
                                                    <Icon size={15} />
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-semibold text-xs sm:text-sm text-foreground group-data-[selected=true]:text-accent leading-tight truncate">
                                                        {page.label}
                                                    </span>
                                                    <span className="text-[11px] text-text-muted leading-tight truncate">{page.description}</span>
                                                </div>
                                            </div>
                                            <ArrowRight
                                                size={14}
                                                className="text-text-muted opacity-30 group-data-[selected=true]:opacity-100 group-data-[selected=true]:text-accent group-data-[selected=true]:translate-x-0.5 transition-all flex-shrink-0"
                                            />
                                        </Command.Item>
                                    );
                                })}
                            </Command.Group>

                            {/* Quick Actions */}
                            <Command.Group
                                heading="Quick Actions"
                                className="px-2 py-1 text-text-muted border-t border-border-custom/60 mt-1.5 pt-2 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-text-muted"
                            >
                                <Command.Item
                                    value="view public portfolio website live site"
                                    onSelect={() => {
                                        setOpen(false);
                                        window.open("/", "_blank");
                                    }}
                                    className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm text-foreground data-[selected=true]:bg-accent/10 data-[selected=true]:text-accent hover:bg-accent/10 hover:text-accent cursor-pointer transition-colors duration-150 my-0.5"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-lg bg-surface border border-border-custom/80 group-data-[selected=true]:border-accent/40 group-data-[selected=true]:bg-accent/10 flex items-center justify-center text-text-muted group-data-[selected=true]:text-accent flex-shrink-0 transition-colors">
                                            <ExternalLink size={15} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-semibold text-xs sm:text-sm text-foreground group-data-[selected=true]:text-accent leading-tight">
                                                View Public Site
                                            </span>
                                            <span className="text-[11px] text-text-muted leading-tight">Open portfolio home in a new browser tab</span>
                                        </div>
                                    </div>
                                    <ArrowRight
                                        size={14}
                                        className="text-text-muted opacity-30 group-data-[selected=true]:opacity-100 group-data-[selected=true]:text-accent transition-all flex-shrink-0"
                                    />
                                </Command.Item>

                                <Command.Item
                                    value="toggle theme switch dark light mode"
                                    onSelect={() => {
                                        setOpen(false);
                                        toggleTheme();
                                    }}
                                    className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm text-foreground data-[selected=true]:bg-accent/10 data-[selected=true]:text-accent hover:bg-accent/10 hover:text-accent cursor-pointer transition-colors duration-150 my-0.5"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-lg bg-surface border border-border-custom/80 group-data-[selected=true]:border-accent/40 group-data-[selected=true]:bg-accent/10 flex items-center justify-center text-text-muted group-data-[selected=true]:text-accent flex-shrink-0 transition-colors">
                                            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-semibold text-xs sm:text-sm text-foreground group-data-[selected=true]:text-accent leading-tight">
                                                Toggle Theme
                                            </span>
                                            <span className="text-[11px] text-text-muted leading-tight">
                                                Switch between dark and light appearance (currently {theme})
                                            </span>
                                        </div>
                                    </div>
                                    <ArrowRight
                                        size={14}
                                        className="text-text-muted opacity-30 group-data-[selected=true]:opacity-100 group-data-[selected=true]:text-accent transition-all flex-shrink-0"
                                    />
                                </Command.Item>

                                <Command.Item
                                    value="logout sign out exit admin session"
                                    onSelect={handleLogout}
                                    className="group flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm text-red-500 data-[selected=true]:bg-red-500/10 hover:bg-red-500/10 cursor-pointer transition-colors duration-150 my-0.5"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 flex-shrink-0">
                                            <LogOut size={15} />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-semibold text-xs sm:text-sm text-red-500 leading-tight">Log Out</span>
                                            <span className="text-[11px] text-red-500/70 leading-tight">End active CMS administrative session</span>
                                        </div>
                                    </div>
                                    <ArrowRight
                                        size={14}
                                        className="text-red-500 opacity-40 group-data-[selected=true]:opacity-100 transition-all flex-shrink-0"
                                    />
                                </Command.Item>
                            </Command.Group>
                        </Command.List>

                        {/* Footer with Keyboard Hints */}
                        <div className="flex items-center justify-between px-4 py-2.5 border-t border-border-custom bg-surface-elevated/40 text-[11px] text-text-muted font-mono">
                            <div className="flex items-center gap-2">
                                <span>
                                    <kbd className="px-1 py-0.5 rounded border border-border-custom bg-surface text-[10px]">↑</kbd>{" "}
                                    <kbd className="px-1 py-0.5 rounded border border-border-custom bg-surface text-[10px]">↓</kbd> Navigate
                                </span>
                                <span>•</span>
                                <span>
                                    <kbd className="px-1.5 py-0.5 rounded border border-border-custom bg-surface text-[10px]">↵</kbd> Select
                                </span>
                            </div>
                            <div>
                                <kbd className="px-1.5 py-0.5 rounded border border-border-custom bg-surface text-[10px]">esc</kbd> Close
                            </div>
                        </div>
                    </Command>
                </DialogContent>
            </Dialog>
        </>
    );
}
