"use client";

import CMSPageLayout from "@/components/cms/CMSPageLayout";
import AnalyticsSection from "@/components/cms/settings/AnalyticsSection";
import AppearanceSection from "@/components/cms/settings/AppearanceSection";
import NavigationSection from "@/components/cms/settings/NavigationSection";
import SeoSection from "@/components/cms/settings/SeoSection";
import SocialLinksSection from "@/components/cms/settings/SocialLinksSection";
import TypographySection from "@/components/cms/settings/TypographySection";
import { useSettingsForm } from "@/components/cms/settings/useSettingsForm";
import VisibilitySection from "@/components/cms/settings/VisibilitySection";
import type { UnifiedPortfolioData } from "@/types/portfolio";
import { saveSettings } from "../actions";

export default function Settings({ initialData }: { initialData: UnifiedPortfolioData }) {
  const form = useSettingsForm(initialData);

  return (
    <CMSPageLayout
      title="Settings"
      description="Appearance, visibility, navigation, SEO and analytics."
      onAction={async () => {
        await saveSettings(form.toPayload());
      }}
    >
      <AppearanceSection form={form} />
      <TypographySection form={form} />
      <VisibilitySection form={form} />
      <NavigationSection form={form} />
      <SocialLinksSection form={form} />
      <SeoSection form={form} />
      <AnalyticsSection form={form} />
    </CMSPageLayout>
  );
}
