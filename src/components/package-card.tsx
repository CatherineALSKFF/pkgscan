"use client";

import { PackageData } from "@/lib/fetch-package";
import { formatBytes, formatNumber, formatRelativeTime } from "@/lib/format";
import { HealthBreakdown } from "@/lib/health-score";

interface PackageCardProps {
  pkg: PackageData;
  health: HealthBreakdown;
}

function HealthBadge({ score, level }: { score: number; level: string }) {
  const colors = {
    healthy: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    warning: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    concerning: "bg-red-500/20 text-red-400 border-red-500/30",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full border ${colors[level as keyof typeof colors]}`}
    >
      {score}
    </span>
  );
}

function VersionBadge({ isOutdated }: { isOutdated: boolean }) {
  if (isOutdated) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
        outdated
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
      up to date
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${
        type === "devDependency"
          ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
          : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
      }`}
    >
      {type === "devDependency" ? "dev" : "dep"}
    </span>
  );
}

function HealthBar({ score }: { score: number }) {
  const getColor = (score: number) => {
    if (score >= 70) return "bg-emerald-500";
    if (score >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="w-full bg-zinc-700 rounded-full h-1.5">
      <div
        className={`h-1.5 rounded-full transition-all duration-500 ${getColor(score)}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

export default function PackageCard({ pkg, health }: PackageCardProps) {
  const borderColor = {
    healthy: "border-emerald-500/30 hover:border-emerald-500/50",
    warning: "border-yellow-500/30 hover:border-yellow-500/50",
    concerning: "border-red-500/30 hover:border-red-500/50",
  };

  if (pkg.error) {
    return (
      <div className="bg-zinc-800 rounded-xl border border-red-500/30 p-5">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-sm font-semibold text-zinc-100">{pkg.name}</h3>
          <TypeBadge type={pkg.type} />
        </div>
        <p className="text-xs text-red-400">{pkg.error}</p>
      </div>
    );
  }

  return (
    <div
      className={`bg-zinc-800 rounded-xl border ${borderColor[health.level]} p-5 transition-colors`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-zinc-100 truncate">
              {pkg.name}
            </h3>
            <TypeBadge type={pkg.type} />
            <VersionBadge isOutdated={pkg.isOutdated} />
          </div>
          {pkg.description && (
            <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
              {pkg.description}
            </p>
          )}
        </div>
        <HealthBadge score={health.score} level={health.level} />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-zinc-500">Version</p>
          <p className="text-sm text-zinc-200">
            {pkg.requestedVersion}
            {pkg.isOutdated && (
              <span className="text-zinc-500">
                {" "}
                &rarr; {pkg.latestVersion}
              </span>
            )}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Downloads / week</p>
          <p className="text-sm text-zinc-200">
            {formatNumber(pkg.weeklyDownloads)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Last published</p>
          <p className="text-sm text-zinc-200">
            {formatRelativeTime(pkg.lastPublished)}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Size (unpacked)</p>
          <p className="text-sm text-zinc-200">
            {pkg.unpackedSize > 0 ? formatBytes(pkg.unpackedSize) : "N/A"}
          </p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">License</p>
          <p className="text-sm text-zinc-200">{pkg.license}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">TypeScript</p>
          <p className="text-sm text-zinc-200">
            {pkg.hasTypes ? (
              <span className="text-emerald-400">Included</span>
            ) : (
              <span className="text-zinc-500">Not bundled</span>
            )}
          </p>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs text-zinc-500">Health score</p>
          <p className="text-xs text-zinc-400">{health.score}/100</p>
        </div>
        <HealthBar score={health.score} />
      </div>

      {pkg.repositoryUrl && (
        <a
          href={pkg.repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
            />
          </svg>
          Repository
        </a>
      )}
    </div>
  );
}
