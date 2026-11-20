// ZenCreator Simple Editor — hook.js (MAIN world, document_start)
// Remembers the site's own session headers for api.zencreator.pro/api/v1/* (read-only history calls).
// Values never leave the page and are never logged.
(() => {
  if (window.__zcse) return;
  const S = (window.__zcse = { h: {}, ready: false });
  const KEEP = /^(authorization|x-fingerprint|x-frontend-domain)$/i;

  const isSessionApi = (u) => {
    try {
      const x = new URL(u, location.href);
      return x.host === 'api.zencreator.pro' && x.pathname.startsWith('/api/v1/');
    } catch (e) { return false; }
  };
  const keep = (k, v) => {
    if (!KEEP.test(k) || v == null) return;
    S.h[k] = String(v);
    if (!S.ready && /^authorization$/i.test(k)) {
      S.ready = true;
      try { window.dispatchEvent(new Event('zcse:session')); } catch (e) {}
    }
  };

  const oOpen = XMLHttpRequest.prototype.open;
  const oSet = XMLHttpRequest.prototype.setRequestHeader;
  XMLHttpRequest.prototype.open = function (m, u) {
    this.__zcseU = u;
    return oOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.setRequestHeader = function (k, v) {
    try { if (isSessionApi(this.__zcseU)) keep(k, v); } catch (e) {}
    return oSet.apply(this, arguments);
  };

  const oFetch = window.fetch;
  if (oFetch) {
    window.fetch = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url);
        if (isSessionApi(url)) {
          const hs = (init && init.headers) || (input && input.headers);
          if (hs) {
            if (typeof hs.forEach === 'function' && !Array.isArray(hs)) hs.forEach((v, k) => keep(k, v));
            else if (Array.isArray(hs)) hs.forEach(([k, v]) => keep(k, v));
            else Object.keys(hs).forEach((k) => keep(k, hs[k]));
          }
        }
      } catch (e) {}
      return oFetch.apply(this, arguments);
    };
  }
})();
