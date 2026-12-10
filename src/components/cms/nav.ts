import type { ComponentType } from "react";
import {
  BookOpen,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Images,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";

export interface CMSNavIconProps {
  size?: number;
  className?: string;
}

export interface CMSNavItem {
  label: string;
  href: string;
  description: string;
  icon: ComponentType<CMSNavIconProps>;
}

export interface CMSNavGroup {
  /** Group heading. Omit for the top, unlabelled group. */
  label?: string;
  items: CMSNavItem[];
}

/** Single source of truth for CMS navigation: sidebar, breadcrumbs, command palette and dashboard. */
export const CMS_NAV_GROUPS: CMSNavGroup[] = [
  {
    items: [
      {
        label: "Dashboard",
        href: "/cms",
        description: "Overview and content health",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Content",
    items: [
      {
        label: "Profile",
        href: "/cms/profile",
        description: "Name, contact details, resume and avatar",
        icon: User,
      },
      {
        label: "Hero",
        href: "/cms/hero",
        description: "Headline, rotating roles, intro and metrics",
        icon: Sparkles,
      },
      {
        label: "About",
        href: "/cms/about",
        description: "Your story and featured photo",
        icon: BookOpen,
      },
      {
        label: "Experience",
        href: "/cms/experience",
        description: "Work history and achievements",
        icon: Briefcase,
      },
      {
        label: "Education",
        href: "/cms/education",
        description: "Degrees and training",
        icon: GraduationCap,
      },
      {
        label: "Skills",
        href: "/cms/skills",
        description: "Skill categories and technologies",
        icon: Wrench,
      },
      {
        label: "Projects",
        href: "/cms/projects",
        description: "Showcase projects and links",
        icon: FolderKanban,
      },
    ],
  },
  {
    label: "Library",
    items: [
      {
        label: "Media",
        href: "/cms/media",
        description: "Images and documents",
        icon: Images,
      },
    ],
  },
  {
    label: "Site",
    items: [
      {
        label: "Contact",
        href: "/cms/contact",
        description: "Contact section copy and form",
        icon: MessageSquare,
      },
      {
        label: "Settings",
        href: "/cms/settings",
        description: "Appearance, visibility, SEO and analytics",
        icon: Settings,
      },
    ],
  },
];

export const CMS_NAV_ITEMS: CMSNavItem[] = CMS_NAV_GROUPS.flatMap((group) => group.items);

export function isNavActive(href: string, pathname: string): boolean {
  if (href === "/cms") return pathname === "/cms";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getNavItem(pathname: string): CMSNavItem | undefined {
  return CMS_NAV_ITEMS.find((item) => isNavActive(item.href, pathname));
}

export function getNavGroupLabel(pathname: string): string | undefined {
  return CMS_NAV_GROUPS.find((group) => group.items.some((i) => isNavActive(i.href, pathname)))
    ?.label;
}
