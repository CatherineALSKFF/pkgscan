export interface PackageData {
  name: string;
  requestedVersion: string;
  latestVersion: string;
  description: string;
  license: string;
  lastPublished: string;
  weeklyDownloads: number;
  unpackedSize: number;
  hasTypes: boolean;
  repositoryUrl: string | null;
  isOutdated: boolean;
  type: "dependency" | "devDependency";
  error?: string;
}

interface NpmRegistryResponse {
  name: string;
  "dist-tags": Record<string, string>;
  description?: string;
  license?: string;
  time: Record<string, string>;
  versions: Record<string, NpmVersionData>;
  repository?: {
    type?: string;
    url?: string;
  };
}

interface NpmVersionData {
  dist?: {
    unpackedSize?: number;
  };
  types?: string;
  typings?: string;
}

interface NpmDownloadsResponse {
  downloads: number;
}

const cache = new Map<string, PackageData>();

function extractGithubUrl(repoUrl: string | undefined): string | null {
  if (!repoUrl) return null;
  const cleaned = repoUrl
    .replace(/^git\+/, "")
    .replace(/\.git$/, "")
    .replace(/^git:\/\//, "https://")
    .replace(/^ssh:\/\/git@github\.com/, "https://github.com");
  if (cleaned.includes("github.com")) {
    return cleaned.startsWith("http") ? cleaned : `https://${cleaned}`;
  }
  return null;
}

function compareVersions(requested: string, latest: string): boolean {
  const reqParts = requested.split(".").map(Number);
  const latParts = latest.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const r = reqParts[i] || 0;
    const l = latParts[i] || 0;
    if (l > r) return true;
    if (l < r) return false;
  }
  return false;
}

export async function fetchPackageData(
  name: string,
  requestedVersion: string,
  type: "dependency" | "devDependency",
): Promise<PackageData> {
  const cacheKey = `${name}@${requestedVersion}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)!;
  }

  try {
    const [registryRes, downloadsRes] = await Promise.allSettled([
      fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`),
      fetch(
        `https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(name)}`,
      ),
    ]);

    if (
      registryRes.status === "rejected" ||
      !registryRes.value.ok
    ) {
      const errorData: PackageData = {
        name,
        requestedVersion,
        latestVersion: "unknown",
        description: "",
        license: "unknown",
        lastPublished: "",
        weeklyDownloads: 0,
        unpackedSize: 0,
        hasTypes: false,
        repositoryUrl: null,
        isOutdated: false,
        type,
        error: `Package "${name}" not found on npm registry.`,
      };
      cache.set(cacheKey, errorData);
      return errorData;
    }

    const registry: NpmRegistryResponse = await registryRes.value.json();
    const latestVersion = registry["dist-tags"]?.latest || "unknown";
    const latestVersionData = registry.versions?.[latestVersion];

    let weeklyDownloads = 0;
    if (
      downloadsRes.status === "fulfilled" &&
      downloadsRes.value.ok
    ) {
      const dlData: NpmDownloadsResponse = await downloadsRes.value.json();
      weeklyDownloads = dlData.downloads || 0;
    }

    const lastPublished =
      registry.time?.[latestVersion] || registry.time?.modified || "";
    const unpackedSize = latestVersionData?.dist?.unpackedSize || 0;
    const hasTypes = !!(
      latestVersionData?.types || latestVersionData?.typings
    );
    const repositoryUrl = extractGithubUrl(registry.repository?.url);
    const isOutdated =
      requestedVersion !== "latest" &&
      compareVersions(requestedVersion, latestVersion);

    const data: PackageData = {
      name,
      requestedVersion,
      latestVersion,
      description: registry.description || "",
      license: registry.license || "unknown",
      lastPublished,
      weeklyDownloads,
      unpackedSize,
      hasTypes,
      repositoryUrl,
      isOutdated,
      type,
    };

    cache.set(cacheKey, data);
    return data;
  } catch (err) {
    const errorData: PackageData = {
      name,
      requestedVersion,
      latestVersion: "unknown",
      description: "",
      license: "unknown",
      lastPublished: "",
      weeklyDownloads: 0,
      unpackedSize: 0,
      hasTypes: false,
      repositoryUrl: null,
      isOutdated: false,
      type,
      error: `Failed to fetch data for "${name}": ${err instanceof Error ? err.message : "Unknown error"}`,
    };
    cache.set(cacheKey, errorData);
    return errorData;
  }
}

export function clearCache(): void {
  cache.clear();
}
