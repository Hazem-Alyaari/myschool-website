import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { withBasePath } from "@/lib/utils";

export type AppPlatformId = "android" | "mac" | "windows";

export type AppDownload = {
  id: AppPlatformId;
  /** Public URL (site path with basePath, or absolute remote URL). */
  href: string;
  /** Suggested filename for the browser download attribute. */
  fileName: string;
};

/** Source packages live in `/downloads` (never `/app` — reserved by Next.js). */
const DOWNLOADS_ROOT = join(process.cwd(), "downloads");

/**
 * Host large installers on GitHub Releases (files over ~100MB cannot live in git).
 * `latest` always points at the newest published desktop release asset.
 */
const REMOTE_APP_DOWNLOADS: Partial<
  Record<AppPlatformId, Omit<AppDownload, "id">>
> = {
  windows: {
    href: "https://github.com/Hazem-Alyaari/myschool-website/releases/latest/download/BinaaSchool-Setup.exe",
    fileName: "BinaaSchool-Setup.exe",
  },
};

const PLATFORM_DIRS: Record<
  AppPlatformId,
  { dir: string; extensions: readonly string[]; fileName: string }
> = {
  android: {
    dir: "android",
    extensions: [".apk", ".aab"],
    fileName: "BinaaSchool.apk",
  },
  mac: {
    dir: "mac",
    extensions: [".dmg", ".pkg", ".zip"],
    fileName: "BinaaSchool-mac.zip",
  },
  windows: {
    dir: "windows",
    extensions: [".exe", ".msi"],
    fileName: "BinaaSchool-Setup.exe",
  },
};

function findPackageFile(
  dirName: string,
  extensions: readonly string[],
): string | null {
  const dir = join(DOWNLOADS_ROOT, dirName);
  if (!existsSync(dir)) {
    return null;
  }

  const matches = readdirSync(dir).filter((name) =>
    extensions.some((ext) => name.toLowerCase().endsWith(ext)),
  );

  if (matches.length === 0) {
    return null;
  }

  // Prefer production builds (BinaaSchool.*) over debug/dev APKs when both exist.
  const ranked = [...matches].sort((a, b) => {
    const score = (name: string) => {
      const lower = name.toLowerCase();
      if (lower.startsWith("binaaschool.")) return 0;
      if (lower.includes("debug")) return 2;
      return 1;
    };
    return score(a) - score(b) || a.localeCompare(b);
  });

  return ranked[0] ?? null;
}

/**
 * Discovers downloadable packages under `/downloads/<platform>/`,
 * and uses GitHub Release URLs for platforms hosted remotely.
 */
export function getAvailableAppDownloads(): AppDownload[] {
  const downloads: AppDownload[] = [];

  for (const id of Object.keys(PLATFORM_DIRS) as AppPlatformId[]) {
    const remote = REMOTE_APP_DOWNLOADS[id];
    if (remote) {
      downloads.push({
        id,
        href: remote.href,
        fileName: remote.fileName,
      });
      continue;
    }

    const platform = PLATFORM_DIRS[id];
    const file = findPackageFile(platform.dir, platform.extensions);
    if (!file) {
      continue;
    }

    downloads.push({
      id,
      href: withBasePath(`/downloads/${platform.dir}/${file}`),
      fileName: platform.fileName,
    });
  }

  return downloads;
}

export function hasAppDownloads(): boolean {
  return getAvailableAppDownloads().length > 0;
}

/** Android APK entry when present — used by the phone-only install prompt. */
export function getAndroidAppDownload(): AppDownload | null {
  return getAvailableAppDownloads().find((item) => item.id === "android") ?? null;
}

/** Windows installer when present — used by the desktop install prompt. */
export function getWindowsAppDownload(): AppDownload | null {
  return getAvailableAppDownloads().find((item) => item.id === "windows") ?? null;
}
