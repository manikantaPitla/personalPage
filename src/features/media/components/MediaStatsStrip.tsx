"use client";

import { FileText, HardDrive, Image as ImageIcon, Layers } from "lucide-react";
import { formatBytes } from "../utils/media-formatters";

interface MediaStatsStripProps {
    totalCount: number;
    imageCount: number;
    docCount: number;
    totalStorage: number;
}

export default function MediaStatsStrip({ totalCount, imageCount, docCount, totalStorage }: MediaStatsStripProps) {
    const items = [
        { label: "Total Assets", value: totalCount, icon: <Layers size={14} className="text-accent" /> },
        { label: "Images", value: imageCount, icon: <ImageIcon size={14} className="text-blue-500" /> },
        { label: "Documents", value: docCount, icon: <FileText size={14} className="text-red-500" /> },
        { label: "Storage", value: formatBytes(totalStorage), icon: <HardDrive size={14} className="text-emerald-500" /> },
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {items.map((stat) => (
                <div key={stat.label} className="p-3.5 rounded-xl border border-border-custom bg-surface">
                    <div className="flex items-center justify-between text-text-muted mb-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider">{stat.label}</span>
                        {stat.icon}
                    </div>
                    <div className="text-xl font-bold font-mono text-foreground">{stat.value}</div>
                </div>
            ))}
        </div>
    );
}
