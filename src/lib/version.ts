export const APP_VERSION = '2.2.3';

export const APP_DEFAULT_RELEASE_NOTES =
  'Adds a Facebook-style Sticker & GIF drawer with search, Pack Store, borderless floating stickers, and 10 looping animated GIF packs (25 GIFs per pack — Pack 1 free + 9 Admin-exclusive).';

export function normalizeVersion(version?: string): string {
  if (!version) return APP_VERSION;
  const cleaned = version.trim().replace(/^v/i, '');
  return cleaned || APP_VERSION;
}

export function compareSemver(a?: string, b?: string): number {
  const pa = normalizeVersion(a)
    .split('.')
    .map((part) => parseInt(part.replace(/\D/g, ''), 10) || 0);
  const pb = normalizeVersion(b)
    .split('.')
    .map((part) => parseInt(part.replace(/\D/g, ''), 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);

  for (let i = 0; i < len; i += 1) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

const ACK_VERSION_KEY = 'ee_acknowledged_app_version';
const BUILT_VERSION_KEY = 'ee_last_built_app_version';

export function getEffectiveCurrentVersion(): string {
  if (typeof window === 'undefined') return APP_VERSION;
  const lastBuilt = localStorage.getItem(BUILT_VERSION_KEY);
  if (lastBuilt !== APP_VERSION) {
    localStorage.setItem(BUILT_VERSION_KEY, APP_VERSION);
    localStorage.removeItem(ACK_VERSION_KEY);
    return APP_VERSION;
  }
  const ack = localStorage.getItem(ACK_VERSION_KEY);
  if (ack && compareSemver(ack, APP_VERSION) > 0) {
    return normalizeVersion(ack);
  }
  return APP_VERSION;
}

export function acknowledgeAppVersion(version: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(BUILT_VERSION_KEY, APP_VERSION);
  localStorage.setItem(ACK_VERSION_KEY, normalizeVersion(version));
}
