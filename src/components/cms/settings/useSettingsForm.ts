"use client";

import { useState } from "react";
import type { SiteSectionsVisibility, SocialLink, UnifiedPortfolioData } from "@/types/portfolio";

type DefaultTheme = UnifiedPortfolioData["config"]["appearance"]["defaultTheme"];

/** All editable site settings, plus the payload `saveSettings` expects. */
export function useSettingsForm(initial: UnifiedPortfolioData) {
  const { config } = initial;

  const [navCtaLabel, setNavCtaLabel] = useState(config.navCtaLabel);
  const [socials, setSocials] = useState<SocialLink[]>(initial.socials);
  const [seoTitle, setSeoTitle] = useState(config.seoTitle);
  const [seoDescription, setSeoDescription] = useState(config.seoDescription);
  const [showResumeButton, setShowResumeButton] = useState(config.showResumeButton);
  const [sections, setSections] = useState<SiteSectionsVisibility>({ ...config.sections });

  const [accentColor, setAccentColor] = useState(config.appearance.accentColor);
  const [accentColorLight, setAccentColorLight] = useState(config.appearance.accentColorLight);
  const [defaultTheme, setDefaultTheme] = useState<DefaultTheme>(config.appearance.defaultTheme);
  const [fontBody, setFontBody] = useState(config.appearance.fontBody);
  const [fontMono, setFontMono] = useState(config.appearance.fontMono);

  const [ga4MeasurementId, setGa4MeasurementId] = useState(config.analytics.ga4MeasurementId);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(config.analytics.analyticsEnabled);

  const toPayload = () => ({
    socials,
    navCtaLabel,
    seoTitle,
    seoDescription,
    showResumeButton,
    sections,
    appearance: { accentColor, accentColorLight, fontBody, fontMono, defaultTheme },
    analytics: { ga4MeasurementId, analyticsEnabled },
  });

  return {
    navCtaLabel,
    setNavCtaLabel,
    socials,
    setSocials,
    seoTitle,
    setSeoTitle,
    seoDescription,
    setSeoDescription,
    showResumeButton,
    setShowResumeButton,
    sections,
    setSections,
    accentColor,
    setAccentColor,
    accentColorLight,
    setAccentColorLight,
    defaultTheme,
    setDefaultTheme,
    fontBody,
    setFontBody,
    fontMono,
    setFontMono,
    ga4MeasurementId,
    setGa4MeasurementId,
    analyticsEnabled,
    setAnalyticsEnabled,
    toPayload,
  };
}

export type SettingsForm = ReturnType<typeof useSettingsForm>;
