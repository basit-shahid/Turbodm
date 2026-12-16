const MEDIA_HOSTS = new Set([
  'youtube.com', 'youtu.be', 'twitter.com', 'x.com', 'twitch.tv', 'vimeo.com',
  'facebook.com', 'instagram.com', 'tiktok.com', 'linkedin.com',
]);

function getUrl(url) {
  try { return new URL(url); } catch { return null; }
}

function isKnownMediaPage(url) {
  const parsed = getUrl(url);
  if (!parsed || !['http:', 'https:'].includes(parsed.protocol)) return false;
  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
  return [...MEDIA_HOSTS].some(domain => hostname === domain || hostname.endsWith(`.${domain}`));
}

function isMediaManifest(url, mimeType = '') {
  const parsed = getUrl(url);
  const pathname = parsed?.pathname.toLowerCase() || '';
  const mime = String(mimeType).toLowerCase();
  return /\.(m3u8|mpd)(?:$)/i.test(pathname) || /mpegurl|dash\+xml/.test(mime);
}

function looksLikeDirectFile(url) {
  const parsed = getUrl(url);
  if (!parsed) return false;
  return /\.(?:7z|aac|apk|avi|bin|bz2|csv|deb|dmg|docx?|exe|flac|gif|gz|jpe?g|json|m4a|m4v|mkv|mov|mp[34]|msi|pdf|png|pptx?|rar|rpm|svg|tar|tiff?|txt|wav|webm|webp|xlsx?|zip)$/i.test(parsed.pathname);
}

function shouldUseMediaExtractor(url, info) {
  if (isKnownMediaPage(url) || isMediaManifest(url, info?.mimeType)) return true;
  if (looksLikeDirectFile(url)) return false;
  return /^text\/html\b/i.test(info?.mimeType || '');
}

function shouldAttemptMediaExtractor(url) {
  return isKnownMediaPage(url) || isMediaManifest(url) || !looksLikeDirectFile(url);
}

module.exports = { isKnownMediaPage, isMediaManifest, looksLikeDirectFile, shouldUseMediaExtractor, shouldAttemptMediaExtractor };
