const assert = require('node:assert/strict');
const { args } = require('yt-dlp-exec');
const YtDlpEngine = require('../src/ytdlp-engine');
const {
  isKnownMediaPage,
  isMediaManifest,
  looksLikeDirectFile,
  shouldUseMediaExtractor,
  shouldAttemptMediaExtractor,
} = require('../src/media-url');

assert.equal(isKnownMediaPage('https://www.linkedin.com/posts/example'), true);
assert.equal(isKnownMediaPage('https://media.linkedin.com/video/1'), true);
assert.equal(isKnownMediaPage('https://evil-youtube.com/video'), false);
assert.equal(isMediaManifest('https://cdn.example/stream?token=x', 'application/vnd.apple.mpegurl'), true);
assert.equal(isMediaManifest('https://cdn.example/manifest.mpd'), true);
assert.equal(looksLikeDirectFile('https://cdn.example/report.pdf?signature=x'), true);
assert.equal(shouldUseMediaExtractor('https://video.example/watch/1', { mimeType: 'text/html; charset=utf-8' }), true);
assert.equal(shouldUseMediaExtractor('https://cdn.example/report.pdf', { mimeType: 'application/pdf' }), false);
assert.equal(shouldAttemptMediaExtractor('https://video.example/watch/1'), true);
assert.equal(shouldAttemptMediaExtractor('https://cdn.example/report.zip'), false);

const page = new YtDlpEngine('https://www.linkedin.com/posts/example', '', {
  headers: { Cookie: 'session=secret', Authorization: 'Bearer secret', Referer: 'https://www.linkedin.com/feed', 'User-Agent': 'TurboDM test' },
});
const pageFlags = page._ytDlpHeaders();
assert.deepEqual(pageFlags.addHeader, ['Referer: https://www.linkedin.com/feed', 'User-Agent: TurboDM test']);
assert(!pageFlags.addHeader.some(header => /secret/.test(header)), 'Page extraction must not forward browser credentials to third-party hosts');

const direct = new YtDlpEngine('https://cdn.example/stream.m3u8', '', {
  headers: { Cookie: 'media-session=valid', Authorization: 'Bearer media-token', Referer: 'https://player.example/' },
});
const directFlags = direct._ytDlpHeaders();
assert.deepEqual(directFlags.addHeader, [
  'Cookie: media-session=valid',
  'Authorization: Bearer media-token',
  'Referer: https://player.example/',
]);
assert.deepEqual(args('https://cdn.example/stream.m3u8', directFlags), [
  'https://cdn.example/stream.m3u8',
  '--add-header', 'Cookie: media-session=valid',
  '--add-header', 'Authorization: Bearer media-token',
  '--add-header', 'Referer: https://player.example/',
]);

console.log('PASS: LinkedIn/subdomain and manifest routing, HTML fallback, direct-file exclusions, scoped yt-dlp credentials, repeated header flags');
