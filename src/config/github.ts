export const GITHUB_CONFIG = {
  user: 'kaurcev',
  repo: 'english-learn-ios-app',
  branch: 'main',
} as const;

export const GITHUB_REPO_URL = `https://github.com/${GITHUB_CONFIG.user}/${GITHUB_CONFIG.repo}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_LATEST_RELEASE_API = `https://github.com/${GITHUB_CONFIG.user}/${GITHUB_CONFIG.repo}/releases/latest`;
export const GITHUB_RAW_CONTENT_URL = `https://githubusercontent.com/${GITHUB_CONFIG.user}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/content`;
export const GITHUB_RAW_IMAGES_URL = `${GITHUB_RAW_CONTENT_URL}/images`;