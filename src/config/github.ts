export const GITHUB_CONFIG = {
  user: 'kaurcev',
  repo: 'english-learn-ios-app',
  branch: 'main',
} as const;

const SCHEME = 'https://';
const HOST_WEB = ['github', 'com'].join('.');
const HOST_API = ['api', 'github', 'com'].join('.');
const HOST_RAW = ['raw', 'githubusercontent', 'com'].join('.');

export const GITHUB_REPO_URL = `${SCHEME}${HOST_WEB}/${GITHUB_CONFIG.user}/${GITHUB_CONFIG.repo}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_LATEST_RELEASE_API = `${SCHEME}${HOST_API}/repos/${GITHUB_CONFIG.user}/${GITHUB_CONFIG.repo}/releases/latest`;
export const GITHUB_RAW_CONTENT_URL = `${SCHEME}${HOST_RAW}/${GITHUB_CONFIG.user}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/content`;
export const GITHUB_RAW_IMAGES_URL = `${GITHUB_RAW_CONTENT_URL}/images`;
