import { PackageData } from "./fetch-package";

export interface HealthBreakdown {
  score: number;
  recencyScore: number;
  popularityScore: number;
  typesScore: number;
  licenseScore: number;
  level: "healthy" | "warning" | "concerning";
}

export function calculateHealthScore(pkg: PackageData): HealthBreakdown {
  if (pkg.error) {
    return {
      score: 0,
      recencyScore: 0,
      popularityScore: 0,
      typesScore: 0,
      licenseScore: 0,
      level: "concerning",
    };
  }

  // Recency score (0-35 points)
  // Published within last 3 months = 35, last 6 months = 25, last year = 15, older = 5
  const recencyScore = calculateRecencyScore(pkg.lastPublished);

  // Popularity score (0-35 points)
  // Based on weekly downloads
  const popularityScore = calculatePopularityScore(pkg.weeklyDownloads);

  // Types score (0-15 points)
  const typesScore = pkg.hasTypes ? 15 : 0;

  // License score (0-15 points)
  const licenseScore =
    pkg.license && pkg.license !== "unknown" && pkg.license !== "UNLICENSED"
      ? 15
      : 0;

  const score = Math.min(
    100,
    recencyScore + popularityScore + typesScore + licenseScore,
  );

  let level: "healthy" | "warning" | "concerning";
  if (score >= 70) {
    level = "healthy";
  } else if (score >= 40) {
    level = "warning";
  } else {
    level = "concerning";
  }

  return {
    score,
    recencyScore,
    popularityScore,
    typesScore,
    licenseScore,
    level,
  };
}

function calculateRecencyScore(lastPublished: string): number {
  if (!lastPublished) return 0;

  const published = new Date(lastPublished);
  const now = new Date();
  const diffMs = now.getTime() - published.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffDays <= 90) return 35;
  if (diffDays <= 180) return 25;
  if (diffDays <= 365) return 15;
  if (diffDays <= 730) return 8;
  return 3;
}

function calculatePopularityScore(weeklyDownloads: number): number {
  if (weeklyDownloads >= 5_000_000) return 35;
  if (weeklyDownloads >= 1_000_000) return 30;
  if (weeklyDownloads >= 500_000) return 25;
  if (weeklyDownloads >= 100_000) return 20;
  if (weeklyDownloads >= 10_000) return 15;
  if (weeklyDownloads >= 1_000) return 10;
  if (weeklyDownloads >= 100) return 5;
  return 2;
}
