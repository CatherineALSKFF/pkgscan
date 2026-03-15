"use client";

import { PackageData } from "@/lib/fetch-package";
import { formatBytes } from "@/lib/format";
import { HealthBreakdown } from "@/lib/health-score";

interface SummaryBarProps {
  packages: PackageData[];
  healthScores: HealthBreakdown[];
}

function StatCard({
  label,
  value,
  subtext,
}: {
  label: string;
  value: string | number;
  subtext?: string;
}) {
  return (
    <div className="bg-zinc-800 rounded-xl border border-zinc-700 p-4">
      <p className="text-xs text-zinc-400 mb-1">{label}</p>
      <p className="text-xl font-bold text-zinc-100">{value}</p>
      {subtext && <p className="text-xs text-zinc-500 mt-0.5">{subtext}</p>}
    </div>
  );
}

export default function SummaryBar({
  packages,
  healthScores,
}: SummaryBarProps) {
  const validPackages = packages.filter((p) => !p.error);
  const totalPackages = validPackages.length;
  const outdatedCount = validPackages.filter((p) => p.isOutdated).length;
  const avgHealth =
    healthScores.length > 0
      ? Math.round(
          healthScores.reduce((sum, h) => sum + h.score, 0) /
            healthScores.length,
        )
      : 0;
  const totalSize = validPackages.reduce((sum, p) => sum + p.unpackedSize, 0);
  const depsCount = validPackages.filter((p) => p.type === "dependency").length;
  const devDepsCount = validPackages.filter(
    (p) => p.type === "devDependency",
  ).length;

  const healthColor =
    avgHealth >= 70
      ? "text-emerald-400"
      : avgHealth >= 40
        ? "text-yellow-400"
        : "text-red-400";

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
      <StatCard
        label="Total packages"
        value={totalPackages}
        subtext={`${depsCount} deps, ${devDepsCount} dev`}
      />
      <StatCard
        label="Outdated"
        value={outdatedCount}
        subtext={
          totalPackages > 0
            ? `${Math.round((outdatedCount / totalPackages) * 100)}% of total`
            : undefined
        }
      />
      <div className="bg-zinc-800 rounded-xl border border-zinc-700 p-4">
        <p className="text-xs text-zinc-400 mb-1">Avg. health</p>
        <p className={`text-xl font-bold ${healthColor}`}>{avgHealth}</p>
        <p className="text-xs text-zinc-500 mt-0.5">out of 100</p>
      </div>
      <StatCard
        label="Total size"
        value={formatBytes(totalSize)}
        subtext="unpacked"
      />
      <StatCard
        label="With types"
        value={validPackages.filter((p) => p.hasTypes).length}
        subtext={`of ${totalPackages} packages`}
      />
    </div>
  );
}
