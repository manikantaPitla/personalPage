"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import ToggleSwitch from "@/components/cms/ToggleSwitch";

interface SeoAnalyticsProps {
    seoTitle: string;
    onSeoTitleChange: (val: string) => void;
    seoDescription: string;
    onSeoDescriptionChange: (val: string) => void;
    analyticsEnabled: boolean;
    onAnalyticsEnabledChange: (val: boolean) => void;
    ga4MeasurementId: string;
    onGa4MeasurementIdChange: (val: string) => void;
}

export default function SeoAnalytics({
    seoTitle,
    onSeoTitleChange,
    seoDescription,
    onSeoDescriptionChange,
    analyticsEnabled,
    onAnalyticsEnabledChange,
    ga4MeasurementId,
    onGa4MeasurementIdChange,
}: SeoAnalyticsProps) {
    const [showMeasurementId, setShowMeasurementId] = useState(false);

    return (
        <div className="divide-y divide-border-custom/70 space-y-6 [&>*:not(:first-child)]:pt-6">
            <CMSCard variant="section" title="SEO" description="Browser title and meta description for search engines.">
                <div className="space-y-4">
                    <FormField label="Site Title" value={seoTitle} onChange={(e) => onSeoTitleChange(e.target.value)} />
                    <FormField
                        as="textarea"
                        label="Meta Description"
                        rows={3}
                        value={seoDescription}
                        onChange={(e) => onSeoDescriptionChange(e.target.value)}
                    />
                </div>
            </CMSCard>

            <CMSCard variant="section" title="Google Analytics" description="Visitor tracking and measurement configuration.">
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3.5 rounded-lg border border-border-custom bg-surface/50">
                        <div>
                            <span className="text-xs font-semibold text-foreground block">Enable GA4 Tracking</span>
                            <span className="text-[11px] text-text-muted">Injects gtag script on the public site.</span>
                        </div>
                        <ToggleSwitch size="sm" checked={analyticsEnabled} onChange={onAnalyticsEnabledChange} />
                    </div>

                    <div className="max-w-md">
                        <FormField
                            label="Measurement ID"
                            type={showMeasurementId ? "text" : "password"}
                            value={ga4MeasurementId}
                            placeholder="G-XXXXXXXXXX"
                            onChange={(e) => onGa4MeasurementIdChange(e.target.value)}
                            rightAction={
                                <button
                                    type="button"
                                    onClick={() => setShowMeasurementId(!showMeasurementId)}
                                    className="p-1 text-text-muted hover:text-foreground transition-colors cursor-pointer"
                                    title={showMeasurementId ? "Hide Measurement ID" : "Show Measurement ID"}
                                    aria-label={showMeasurementId ? "Hide Measurement ID" : "Show Measurement ID"}
                                >
                                    {showMeasurementId ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            }
                        />
                    </div>
                </div>
            </CMSCard>
        </div>
    );
}
