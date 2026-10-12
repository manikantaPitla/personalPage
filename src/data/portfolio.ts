import type { UnifiedPortfolioData } from "@/types/portfolio";
import { PORTFOLIO_DATA as fallbackData } from "./portfolio-fallback";
import generatedData from "./portfolio-generated.json";

export const PORTFOLIO_DATA: UnifiedPortfolioData =
  Object.keys(generatedData).length > 0
    ? (generatedData as unknown as UnifiedPortfolioData)
    : fallbackData;
