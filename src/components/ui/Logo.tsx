import { JetBrains_Mono } from "next/font/google";
import { cn } from "@/lib/utils";

const jetBrainsMono = JetBrains_Mono({
    subsets: ["latin"],
    weight: ["700"],
    display: "swap",
});

interface LogoProps {
    logoText?: string;
    name?: string;
    size?: "sm" | "md" | "lg";
    className?: string;
}

const sizeClasses = {
    sm: "text-lg leading-none",
    md: "text-2xl leading-none",
    lg: "text-3xl leading-none",
};

function extractInitials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

export default function Logo({ logoText, name, size = "md", className }: LogoProps) {
    // 1st preference: explicit logoText. Fallback: derive initials from name.
    const display = logoText?.trim() || (name ? extractInitials(name) : "");

    if (!display) {
        return null;
    }

    return (
        <span
            className={cn(jetBrainsMono.className, "inline-flex items-center font-bold tracking-tight select-none", sizeClasses[size], className)}
            aria-label={`${display} Logo`}
        >
            <span className="text-accent transition-colors duration-200">&lt;</span>
            <span className="text-foreground transition-colors duration-200">{display}</span>
            <span className="text-accent transition-colors duration-200">/&gt;</span>
        </span>
    );
}
