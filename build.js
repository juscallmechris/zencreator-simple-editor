// Builds dist/zencreator-simple-editor.user.js (iPhone Safari "Userscripts" app) from the extension files.
const fs = require('fs');
const path = require('path');
const ext = path.join(__dirname, 'extension');
const manifest = JSON.parse(fs.readFileSync(path.join(ext, 'manifest.json'), 'utf8'));
const hook = fs.readFileSync(path.join(ext, 'hook.js'), 'utf8');
const app = fs.readFileSync(path.join(ext, 'app.js'), 'utf8');

// iPhone apps (Userscripts, Tampermonkey) check these links for a higher @version and update on their own.
const RAW = 'https://raw.githubusercontent.com/juscallmechris/zencreator-simple-editor/main/dist';

const header = `// ==UserScript==
// @name         ZenCreator Simple Editor
// @version      ${manifest.version}
// @description  ${manifest.description}
// @match        https://zencreator.pro/*
// @match        https://app.zencreator.pro/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// @updateURL    ${RAW}/zencreator-simple-editor.meta.js
// @downloadURL  ${RAW}/zencreator-simple-editor.user.js
// ==/UserScript==
`;

// Page code runs in the site's own context (needed to share its login session and origin).
const body = `
(function () {
  var HOOK = ${JSON.stringify(hook)};
  var APP = ${JSON.stringify(app)};
  function inject(code) {
    var s = document.createElement('script');
    s.textContent = code;
    (document.head || document.documentElement).appendChild(s);
    s.remove();
  }
  inject(HOOK);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { inject(APP); });
  else inject(APP);
})();
`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
const out = path.join(__dirname, 'dist', 'zencreator-simple-editor.user.js');
fs.writeFileSync(out, header + body);
// Header-only copy that the update check downloads (small, so checks are quick).
fs.writeFileSync(path.join(__dirname, 'dist', 'zencreator-simple-editor.meta.js'), header);
console.log('wrote', out, fs.statSync(out).size, 'bytes');
