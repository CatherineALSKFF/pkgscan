export interface ParsedPackage {
  name: string;
  version: string;
  type: "dependency" | "devDependency";
}

export interface ParseResult {
  packages: ParsedPackage[];
  errors: string[];
}

function cleanVersion(version: string): string {
  return version.replace(/^[\^~>=<]+/, "").trim();
}

function isValidPackageName(name: string): boolean {
  return /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/.test(
    name,
  );
}

export function parsePackages(input: string): ParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { packages: [], errors: [] };
  }

  // Try parsing as JSON (package.json format)
  try {
    const json = JSON.parse(trimmed);
    if (typeof json === "object" && json !== null) {
      return parsePackageJson(json);
    }
  } catch {
    // Not JSON, try comma-separated list
  }

  // Try as comma-separated or newline-separated list of package names
  return parsePackageList(trimmed);
}

function parsePackageJson(json: Record<string, unknown>): ParseResult {
  const packages: ParsedPackage[] = [];
  const errors: string[] = [];

  const deps =
    typeof json.dependencies === "object" && json.dependencies !== null
      ? (json.dependencies as Record<string, string>)
      : {};

  const devDeps =
    typeof json.devDependencies === "object" && json.devDependencies !== null
      ? (json.devDependencies as Record<string, string>)
      : {};

  for (const [name, version] of Object.entries(deps)) {
    if (isValidPackageName(name)) {
      packages.push({
        name,
        version: cleanVersion(String(version)),
        type: "dependency",
      });
    } else {
      errors.push(`Invalid package name: ${name}`);
    }
  }

  for (const [name, version] of Object.entries(devDeps)) {
    if (isValidPackageName(name)) {
      packages.push({
        name,
        version: cleanVersion(String(version)),
        type: "devDependency",
      });
    } else {
      errors.push(`Invalid package name: ${name}`);
    }
  }

  if (packages.length === 0 && errors.length === 0) {
    errors.push(
      "No dependencies or devDependencies found in the provided JSON.",
    );
  }

  return { packages, errors };
}

function parsePackageList(input: string): ParseResult {
  const packages: ParsedPackage[] = [];
  const errors: string[] = [];

  const separators = /[,\n]+/;
  const items = input.split(separators).map((s) => s.trim()).filter(Boolean);

  for (const item of items) {
    // Handle name@version format
    const atIndex = item.lastIndexOf("@");
    let name: string;
    let version: string;

    if (atIndex > 0) {
      name = item.substring(0, atIndex).trim();
      version = cleanVersion(item.substring(atIndex + 1).trim());
    } else {
      name = item.trim();
      version = "latest";
    }

    if (isValidPackageName(name)) {
      packages.push({ name, version, type: "dependency" });
    } else {
      errors.push(`Invalid package name: "${item}"`);
    }
  }

  return { packages, errors };
}
