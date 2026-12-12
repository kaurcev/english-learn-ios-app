import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { GITHUB_LATEST_RELEASE_API, GITHUB_RELEASES_URL } from '../config/github';

export interface ReleaseInfo {
  readonly latestVersion: string;
  readonly currentVersion: string;
  readonly isUpdateAvailable: boolean;
  readonly releaseNotes: string;
  readonly downloadUrl: string;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  html_url?: string;
  body?: string;
  assets?: { browser_download_url?: string; name?: string }[];
}

function normalizeVersion(raw: string): number[] {
  return raw
    .replace(/^v/i, '')
    .split('.')
    .map((part) => Number.parseInt(part, 10) || 0);
}

function isNewerVersion(latest: string, current: string): boolean {
  const a = normalizeVersion(latest);
  const b = normalizeVersion(current);
  const maxLen = Math.max(a.length, b.length);

  for (let i = 0; i < maxLen; i += 1) {
    const numA = a[i] ?? 0;
    const numB = b[i] ?? 0;
    if (numA > numB) return true;
    if (numA < numB) return false;
  }
  return false;
}

export function getCurrentAppVersion(): string {
  return Constants.expoConfig?.version ?? '1.0.0';
}

export async function checkAppRelease(): Promise<ReleaseInfo | null> {
  const currentVersion = getCurrentAppVersion();

  try {
    const response = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return null;

    const data = (await response.json()) as GitHubReleaseResponse;
    const rawTag = data.tag_name ?? '';
    if (!rawTag) return null;

    const latestVersion = rawTag.replace(/^v/i, '');
    const ipaAsset = data.assets?.find((a) => a.name?.endsWith('.ipa'));
    const downloadUrl = ipaAsset?.browser_download_url ?? data.html_url ?? GITHUB_RELEASES_URL;

    return {
      latestVersion,
      currentVersion,
      isUpdateAvailable: isNewerVersion(latestVersion, currentVersion),
      releaseNotes: (data.body ?? '').trim(),
      downloadUrl,
    };
  } catch {
    return null;
  }
}

export async function openReleaseUrl(url: string): Promise<void> {
  await WebBrowser.openBrowserAsync(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  });
}
