// Copies the webview into dist/ (cross-platform, no shell cp).
const fs = require('fs');
const path = require('path');
const dst = path.join(__dirname, '..', 'dist', 'webview');
fs.mkdirSync(dst, { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'src', 'webview', 'panel.html'), path.join(dst, 'panel.html'));
