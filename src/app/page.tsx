"use client";

import { useCallback, useState } from "react";
import PackageInput from "@/components/package-input";
import PackageCard from "@/components/package-card";
import SummaryBar from "@/components/summary-bar";
import SortControls, { SortOption } from "@/components/sort-controls";
import SkeletonCard from "@/components/skeleton-card";
import { parsePackages } from "@/lib/parse-packages";
import { fetchPackageData, PackageData } from "@/lib/fetch-package";
import { calculateHealthScore, HealthBreakdown } from "@/lib/health-score";

interface AnalyzedPackage {
  data: PackageData;
  health: HealthBreakdown;
}

export default function Home() {
  const [packages, setPackages] = useState<AnalyzedPackage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [errors, setErrors] = useState<string[]>([]);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const handleSubmit = useCallback(async (input: string) => {
    setIsLoading(true);
    setErrors([]);
    setPackages([]);
    setHasAnalyzed(true);

    const result = parsePackages(input);
    if (result.errors.length > 0) {
      setErrors(result.errors);
    }

    if (result.packages.length === 0) {
      setIsLoading(false);
      if (result.errors.length === 0) {
        setErrors(["No packages found in the input. Please check the format."]);
      }
      return;
    }

    try {
      const fetchPromises = result.packages.map((pkg) =>
        fetchPackageData(pkg.name, pkg.version, pkg.type),
      );

      const results = await Promise.all(fetchPromises);
      const analyzed: AnalyzedPackage[] = results.map((data) => ({
        data,
        health: calculateHealthScore(data),
      }));

      setPackages(analyzed);
    } catch {
      setErrors(["An unexpected error occurred while fetching package data."]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sortedPackages = [...packages].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.data.name.localeCompare(b.data.name);
      case "downloads":
        return b.data.weeklyDownloads - a.data.weeklyDownloads;
      case "health":
        return b.health.score - a.health.score;
      case "size":
        return b.data.unpackedSize - a.data.unpackedSize;
      default:
        return 0;
    }
  });

  return (
    <main className="min-h-screen bg-zinc-900">
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-100">pkgscan</h1>
              <p className="text-xs text-zinc-500">npm package analyzer</p>
            </div>
          </div>
          <a
            href="https://github.com/CatherineALSKFF/pkgscan"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
              />
            </svg>
          </a>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left panel: Input */}
          <div className="w-full lg:w-1/3">
            <div className="bg-zinc-800 rounded-xl border border-zinc-700 p-5 lg:sticky lg:top-24">
              <PackageInput onSubmit={handleSubmit} isLoading={isLoading} />
            </div>
          </div>

          {/* Right panel: Results */}
          <div className="w-full lg:w-2/3">
            {errors.length > 0 && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                {errors.map((error, i) => (
                  <p key={i} className="text-sm text-red-400">
                    {error}
                  </p>
                ))}
              </div>
            )}

            {isLoading && (
              <div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-zinc-800 rounded-xl border border-zinc-700 p-4 animate-pulse"
                    >
                      <div className="h-3 w-16 bg-zinc-700 rounded mb-2" />
                      <div className="h-6 w-12 bg-zinc-700 rounded" />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              </div>
            )}

            {!isLoading && packages.length > 0 && (
              <>
                <SummaryBar
                  packages={packages.map((p) => p.data)}
                  healthScores={packages.map((p) => p.health)}
                />
                <SortControls
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  packageCount={packages.length}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sortedPackages.map((pkg) => (
                    <PackageCard
                      key={pkg.data.name}
                      pkg={pkg.data}
                      health={pkg.health}
                    />
                  ))}
                </div>
              </>
            )}

            {!isLoading && !hasAnalyzed && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mb-4 border border-zinc-700">
                  <svg
                    className="w-8 h-8 text-zinc-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-zinc-300 mb-2">
                  No packages analyzed yet
                </h2>
                <p className="text-sm text-zinc-500 max-w-md">
                  Paste your package.json or a list of npm package names in the
                  input panel to get started.
                </p>
              </div>
            )}

            {!isLoading && hasAnalyzed && packages.length === 0 && errors.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <h2 className="text-lg font-semibold text-zinc-300 mb-2">
                  No results
                </h2>
                <p className="text-sm text-zinc-500 max-w-md">
                  Could not find any packages to analyze. Check your input
                  format and try again.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
