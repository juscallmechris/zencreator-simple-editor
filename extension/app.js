// ZenCreator Simple Editor — app.js (MAIN world, document_idle)
// One clean screen for the Image Editor: upload, describe, edit, compare, download, history.
(() => {
  if (window.__zcseApp) return;
  window.__zcseApp = true;

  const VERSION = '1.5.0';
  const API = 'https://api.zencreator.pro';
  const LS = {
    key: 'zcse.apiKey', settings: 'zcse.settings', pending: 'zcse.pending', autoOpen: 'zcse.autoOpen',
  };
  const S = window.__zcse || (window.__zcse = { h: {}, ready: false });

  // ---------- models (from ZenCreator public API docs) ----------
  const MODELS = [
    ['SEEDREAM_5_PRO', 'Seedream 5 Pro'],
    ['SEEDREAM_5_5', 'Seedream 5.5'],
    ['SEEDREAM_5', 'Seedream 5'],
    ['NANO_BANANA', 'Nano Banana'],
    ['NANO_BANANA_2_1', 'Nano Banana 2.1'],
    ['GPT_IMAGE_2_5_FLARE', 'GPT Image 2.5 Flare'],
    ['GPT_IMAGE_2_5_SUNBURST', 'GPT Image 2.5 Sunburst'],
    ['QWEN_IMAGE', 'Qwen Image'],
    ['QWEN_IMAGE_PRO', 'Qwen Image Pro'],
    ['WAN_2_7_IMAGE', 'Wan 2.7 Image'],
    ['WAN_2_7_IMAGE_PRO', 'Wan 2.7 Image Pro'],
    ['IDEOGRAM_4_5', 'Ideogram 4.5'],
    ['BACKGROUND_REMOVER', 'Background remover'],
  ];
  const TRUSTED_MODELS = [
    ['GENERAL_NSFW', 'General (trusted accounts)'],
    ['HY_IMAGE_3_5_NSFW', 'HY Image 3.5 (trusted accounts)'],
    ['FLUX_KLEIN_NSFW', 'Flux Klein (trusted accounts)'],
  ];
  const RATIOS = ['auto', '1:1', '4:5', '3:4', '2:3', '9:16', '16:9', '3:2', '4:3', '5:4', '21:9'];
  // ---------- Photo Editing Prompt Library ----------
  const UNIVERSAL = 'Treat the uploaded photograph as a fixed, authoritative source image. Perform only the specifically requested photographic corrections.\n\nPreserve the exact original composition, crop, aspect ratio, framing, camera angle, perspective, subject identity, facial structure, body proportions, pose, clothing, object positions, background geometry, and relative scale.\n\nDo not regenerate, reinterpret, reposition, enlarge, reduce, replace, or invent any visual element.\n\nMake the smallest possible pixel-level changes necessary to achieve the requested improvement. Retain authentic photographic texture, natural imperfections, and the image\'s original visual character.\n\nAll regions unrelated to the requested correction must remain visually unchanged. The final result should align with the original image when overlaid.';
  const STRICT = 'Technical preservation: Preserve unchanged image regions as closely as possible to the original pixels. Maintain identical subject and object coordinates throughout the image. Do not redraw entire faces, bodies, backgrounds, or materials to perform a minor correction. Apply corrections only to the designated region, feathering transitions naturally into surrounding unedited pixels. The edited and original photographs should align without resizing, rotating, or repositioning. Do not automatically remove natural wear, texture, marks, or other authentic visual details.';
  const QUICK_ENHANCE = 'Professionally enhance this existing photograph using subtle, non-destructive retouching. Improve clarity, exposure, color balance, fine detail, and noise only where necessary.\n\nPreserve the exact original composition, subject, geometry, crop, perspective, textures, and visual character.\n\nDo not add, remove, reshape, reposition, or regenerate anything. Keep changes minimal, natural, and faithful to the source image.';
  // Body & fitness: physique adjustments on the person's own photos. Uses its own preservation rules,
  // because the general ones forbid any change to body proportions.
  const BODY_UNIVERSAL = 'Treat the uploaded photograph as a fixed, authoritative source image of a real athlete. Perform only the requested physique adjustments and photographic corrections.\n\nPreserve the exact original composition, crop, aspect ratio, framing, camera angle, perspective, pose, limb positions, background, lighting direction, and object positions. Preserve the person\'s identity exactly: face, facial structure, hairline, facial hair, skin tone, tattoos, birthmarks, and other permanent identifying features.\n\nChange only the requested aspects of body composition and muscle definition, working with the person\'s existing anatomy and bone structure. Keep every result anatomically correct, realistic, and achievable for a natural athlete. Retain authentic skin texture, pores, body hair, and natural photographic character.\n\nAll regions unrelated to the requested adjustment must remain visually unchanged.';
  const bodyFinal = (freed) => {
    const keep = ['the face', 'identity', 'skin tone', 'tattoos', 'hair', 'clothing', 'pose', 'background', 'framing']
      .filter((k) => !freed.some((f) => f.startsWith(k.replace('the ', ''))));
    return 'FINAL CONSTRAINT:\nLeave ' + keep.join(', ') + ' unchanged' + (freed.length ? ' (except the requested ' + freed.join(', ') + ' changes)' : '') + '.\nDo not add muscles or features that are not present, change height or bone structure, or create an airbrushed, plastic, or CGI look. The result must look like an unedited photo of the same person.';
  };
  const BODY_STRICT = 'Technical preservation: Preserve unchanged image regions as closely as possible to the original pixels. Keep the subject\'s position, silhouette placement, and limb coordinates aligned with the original. Do not redraw the face, background, or clothing. Feather physique adjustments naturally into surrounding skin. The edited and original photographs should align without resizing, rotating, or repositioning.';
  const BODY_COMBOS = [
    ['Peak condition', ['F1', 'F2', 'F6'], 'Contest-ready look: sharper definition, leaner, healthy sheen'],
    ['Off-season', ['F4'], 'Softer, fuller, natural off-season look'],
  ];
  const PRESET_GROUPS = [
    ['Fitness', [
      ['F1', 'More definition', 'Increase the visible definition of the existing musculature (abdominals, obliques, chest, shoulders, arms, back and legs where visible) through realistic muscle separation, light and shadow along natural muscle contours. Do not add muscle groups or abdominal segments that are not already present.'],
      ['F2', 'Leaner', 'Slightly reduce visible subcutaneous body fat, especially around the waist, lower abdomen and obliques, for a tighter, leaner midsection consistent with an athlete in peak condition. Keep the natural waist shape, hip structure, and realistic skin folds where the pose creates them.'],
      ['F3', 'More muscle size', 'Slightly increase muscle fullness and size of the visible muscle groups (shoulders, chest, arms, back, quads) while keeping proportions balanced and realistic for a natural athlete. Do not change bone structure, height, joint size, or frame width.'],
      ['F4', 'Softer / off-season', 'Soften muscle definition and slightly increase overall body fullness for a natural, healthy off-season physique. Reduce harsh muscle separation and vascularity while keeping an athletic shape and realistic anatomy.'],
      ['F5', 'Pump & veins', 'Add a natural post-workout pump: slightly fuller, rounder muscle bellies in the arms, shoulders and chest, with subtle, anatomically correct vascularity on the forearms, biceps and shoulders. Avoid exaggerated or unrealistic veins.'],
      ['F6', 'Skin sheen', 'Add a subtle, healthy skin sheen with soft highlights on muscle contours, like a light glow of sweat or oil. Keep real skin texture and pores; no plastic, waxy or airbrushed look.'],
      ['F7', 'Sculpting light', 'Gently increase local contrast and shadow depth along existing muscle contours to emphasize shape, without changing the direction, color or position of the existing light sources.'],
      ['F8', 'Even skin & tan', 'Even out blotchy or uneven skin tone across the body caused by lighting, and add a slight, natural, even tan consistent with the person\'s existing complexion. Do not change the underlying skin tone or ethnicity.'],
    ]],
    ['Clothing & color', [
      ['K1', 'Clothing color', 'Change the clothing color as follows: {value}. Keep each garment\'s exact shape, fit, fabric texture, folds, seams, stitching, logos and print placement; only the color changes. Keep realistic shading, highlights and lighting on the fabric.', { ask: 'What and to which color, e.g. "shorts to black, socks to white"', frees: ['clothing color'] }],
      ['K2', 'Outfit swap', 'Replace the outfit with: {value}. Fit the new clothing naturally to the existing pose and body, with realistic fabric drape, folds, shadows and lighting that match the scene.', { ask: 'New outfit, e.g. "fitted black tank top and grey joggers"', frees: ['clothing'] }],
      ['K3', 'Better fit', 'Make the existing clothing fit more cleanly and flatteringly, as if well tailored: smoother lines and less bunching or sagging, while keeping the same garments, colors, fabric and style.', { frees: ['clothing fit'] }],
      ['K4', 'Hair color', 'Change the hair color to {value}, with natural root-to-tip variation, realistic highlights and the existing hairstyle, length and hairline unchanged.', { ask: 'Hair color, e.g. "jet black" or "dark brown with subtle highlights"', frees: ['hair color'] }],
      ['K5', 'Background color', 'Change the color of the background (walls / backdrop) to {value}, keeping every object, surface texture, shadow and the lighting on the subject unchanged.', { ask: 'Background color, e.g. "warm light grey"', frees: ['background color'] }],
      ['K6', 'Object color', 'Change the color of this object: {value}. Keep its exact shape, material, texture, reflections and position.', { ask: 'Object and color, e.g. "the towel to white"', frees: ['that object\'s color'] }],
    ]],
    ['Quality', [
      ['A1', 'Image quality', 'Improve overall image clarity, reduce visible compression artifacts and digital noise, and recover fine details where possible. Apply conservative sharpening without creating artificial textures, altered facial features, or an overprocessed appearance.'],
      ['A2', 'Sharpen', 'Apply mild, edge-aware sharpening to existing details. Improve definition without introducing halos, exaggerated skin pores, or invented detail. Preserve natural depth of field.'],
      ['A3', 'Reduce noise', 'Reduce unwanted digital grain and chromatic noise, particularly in shadow areas. Maintain genuine skin texture, fabric weave, hair strands, and background detail.'],
      ['A4', 'Fix exposure', 'Correct underexposed or overexposed areas using subtle tonal adjustments. Recover usable highlight and shadow detail without replacing the original lighting or changing the direction of illumination.'],
    ]],
    ['Color & light', [
      ['B1', 'White balance', 'Neutralize unwanted color casts while maintaining the photograph\'s original atmosphere. Preserve realistic skin tones, white surfaces, and the established lighting environment.'],
      ['B2', 'Natural color', 'Apply a restrained increase in vibrance and color separation. Avoid oversaturation, dramatic color grading, or changes to the inherent colors of objects.'],
      ['B3', 'Contrast', 'Gently refine black points, midtone contrast, and highlight separation. Preserve shadow details and avoid crushed blacks or blown highlights.'],
      ['B4', 'Shadows & highlights', 'Slightly lift dark areas and soften overly bright highlights while preserving existing light sources, shadow directions, and the natural dimensionality of the scene.'],
    ]],
    ['Portrait', [
      ['C1', 'Skin retouch', 'Remove only temporary minor blemishes and distracting isolated marks. Preserve natural pores, wrinkles, skin pigmentation, facial contours, body hair, and permanent identifying features. Avoid smoothing or beautification.'],
      ['C2', 'Even skin tone', 'Gently correct uneven color caused by lighting or camera processing without lightening or darkening the person\'s natural complexion. Keep authentic texture and local tonal variations.'],
      ['C3', 'Hair & beard', 'Improve visibility and definition of existing hair strands and beard texture without modifying the hairstyle, hairline, density, beard shape, or adding new hair.'],
      ['C4', 'Under-eyes', 'Slightly soften harsh under-eye shadows attributable to lighting. Preserve anatomical contours, authentic skin texture, and the person\'s recognizable appearance.'],
    ]],
    ['Cleanup', [
      ['D1', 'Remove distraction', 'Remove only the specifically identified small distracting mark or object. Reconstruct the immediately surrounding texture realistically without altering nearby subjects, edges, or background structures.'],
      ['D2', 'Dust & smudges', 'Clean visible dust, fingerprints, or minor smudges from the specified surface. Preserve natural material texture, lighting reflections, wear, and the object\'s existing shape.'],
      ['D3', 'Fabric wrinkles', 'Reduce only the most distracting minor wrinkles in the specified garment. Preserve authentic fabric folds, seams, fit, drape, color, and the original body silhouette.'],
      ['D4', 'Background cleanup', 'Remove minor distracting dust, isolated stains, and small marks in the background. Keep furniture, architecture, object arrangement, lighting, and background perspective exactly as photographed.'],
    ]],
    ['Finishing', [
      ['E1', 'Editorial finish', 'Apply restrained professional photographic finishing: balanced tonal contrast, clean highlight roll-off, refined color separation, and natural microcontrast. No cinematic relighting, subject redesign, or artificial perfection.'],
      ['E2', 'Texture recovery', 'Improve the visibility of existing surface textures in fabric, hair, skin, and materials through gentle local contrast. Do not generate new texture or exaggerate fine detail.'],
      ['E3', 'Low-light cleanup', 'Reduce high-ISO noise and color speckling while preserving the original nighttime atmosphere, illuminated objects, genuine shadows, and existing light sources.'],
      ['E4', 'Lens correction', 'Correct minor chromatic aberration and optical color fringing while retaining the existing crop, camera perspective, subject geometry, and original field of view.'],
    ]],
  ];
  const PRESETS = new Map(PRESET_GROUPS.flatMap(([, ps]) => ps.map((p) => [p[0], p])));
  const INTENSITY = {
    Minimal: 'Barely perceptible correction; retain original appearance.',
    Subtle: 'Gentle refinement, noticeable only on close inspection. Use the minimum correction necessary. Avoid exaggerated contrast, smoothing, sharpening, saturation, or changes to the scene\'s character.',
    Moderate: 'Clearly improved but still natural and photographic.',
    Strong: 'Significant correction without changing scene geometry.',
  };
  // Assembles the library's recommended prompt formula.
  const isBody = (presets) => presets.some((id) => /^F/.test(id));
  function composePrompt({ text, presets, region, intensity, preserve, strict, quick, params }) {
    // A reused full prompt is sent as-is (no double wrapping).
    if (text && !presets.length && !quick && /EDIT REQUEST:/.test(text)) return text;
    const req = [];
    if (quick) req.push(QUICK_ENHANCE);
    const freed = [];
    presets.forEach((id) => {
      const p = PRESETS.get(id); if (!p) return;
      const v = ((params && params[id]) || '').trim();
      req.push(p[2].replace('{value}', v || 'as described in the request below'));
      if (p[3] && p[3].frees) freed.push(...p[3].frees);
    });
    if (text) req.push(text);
    if (!preserve) {
      const parts = [req.join('\n\n')];
      if (region) parts.push('Target region: ' + region + '.');
      if (presets.length || quick) parts.push('Editing intensity: ' + intensity.toUpperCase() + '. ' + INTENSITY[intensity]);
      return parts.filter(Boolean).join('\n\n');
    }
    const body = isBody(presets);
    return [
      body ? BODY_UNIVERSAL : UNIVERSAL,
      freed.length ? 'ALLOWED CHANGES:\nAs an exception to the preservation rules above, these may change, but only as requested: ' + freed.join(', ') + '. Apply these requested changes fully and cleanly; the editing intensity below applies to the other adjustments.' : null,
      'EDIT REQUEST:\n' + req.join('\n\n'),
      'TARGET REGION:\n' + (region || 'Entire photo'),
      'EDITING INTENSITY:\n' + intensity.toUpperCase() + '. ' + INTENSITY[intensity],
      strict ? (body ? BODY_STRICT : STRICT) : null,
      body ? bodyFinal(freed) : 'FINAL CONSTRAINT:\nLeave all unrelated regions visually unchanged.\nDo not alter the original composition, crop, framing, perspective, subject geometry, or identifying features.',
    ].filter(Boolean).join('\n\n');
  }
  // Approximate credits per image, from the published price examples. null = unknown.
  function costPerImage(model, tier) {
    const t = tier;
    switch (model) {
      case 'GENERAL_NSFW': case 'QWEN_IMAGE': case 'SEEDREAM_5': case 'WAN_2_7_IMAGE':
        return t === '4K' ? null : 1;
      case 'SEEDREAM_5_5': return t === '1K' ? 2 : (t === '1.5K' || t === '2K') ? 3 : null;
      case 'SEEDREAM_5_PRO': return t === '1K' ? 2 : t === '2K' ? 3 : null;
      case 'QWEN_IMAGE_PRO': case 'WAN_2_7_IMAGE_PRO': return 2;
      case 'HY_IMAGE_3_5_NSFW': return t === '4K' ? null : 2;
      case 'NANO_BANANA': return t === '4K' ? null : 4;
      case 'BACKGROUND_REMOVER': return 1;
      default: return null;
    }
  }
  const tiersFor = (m) => (m === 'SEEDREAM_5_5' ? ['1K', '1.5K', '2K', '4K'] : ['1K', '2K', '4K']);

  // ---------- storage helpers ----------
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const getKey = () => lsGet(LS.key, '') || '';
  const DEFAULTS = { model: 'SEEDREAM_5_PRO', tier: '1K', count: 1, ratio: 'auto', batch: false, intensity: 'Subtle', preserve: true, strict: false, cat: 0, v: 2 };
  const stored = lsGet(LS.settings, {});
  // v2: new defaults (1K, one result at a time). Applied once over older saved settings.
  if ((stored.v || 1) < 2) Object.assign(stored, { tier: '1K', count: 1, batch: false, v: 2 });
  const settings = Object.assign({}, DEFAULTS, stored);
  const saveSettings = () => lsSet(LS.settings, settings);
  saveSettings();

  // ---------- network ----------
  class ApiError extends Error { constructor(msg, status, code) { super(msg); this.status = status; this.code = code; } }

  async function pub(path, opts = {}) {
    const key = getKey();
    if (!key) throw new ApiError('Add your ZenCreator API key in Settings first.', 0, 'no_key');
    const headers = Object.assign({ Authorization: 'Bearer ' + key, Accept: 'application/json' }, opts.headers || {});
    const r = await fetch(API + path, Object.assign({}, opts, { headers }));
    let body = null;
    try { body = await r.json(); } catch (e) {}
    if (!r.ok) {
      const code = body && body.error && body.error.code;
      const msg = (body && body.error && body.error.message) || (body && body.message) || ('HTTP ' + r.status);
      throw new ApiError(friendly(r.status, code, msg, r.headers.get('Retry-After')), r.status, code);
    }
    return body;
  }
  function friendly(status, code, msg, retry) {
    if (status === 401) return 'Your API key was not accepted. Check it in Settings.';
    if (status === 402) return 'Not enough credits for this edit.';
    if (status === 403) return 'This key is missing a permission (needs "read" and "generate"), or the model is not available for your account.';
    if (status === 413) return 'That image is too large (50 MB max).';
    if (status === 415) return 'That file type is not supported.';
    if (status === 429) return 'Too many requests. Try again' + (retry ? ' in ' + retry + 's.' : ' shortly.');
    if (status === 422) return 'ZenCreator rejected a setting: ' + msg;
    return msg;
  }

  function waitSession(ms = 8000) {
    if (S.ready) return Promise.resolve(true);
    return new Promise((res) => {
      const t = setTimeout(() => res(!!S.ready), ms);
      window.addEventListener('zcse:session', () => { clearTimeout(t); res(true); }, { once: true });
    });
  }
  async function priv(path) {
    await waitSession();
    if (!S.ready) throw new ApiError('Waiting for your ZenCreator login. Reload the page if this persists.', 0, 'no_session');
    const r = await fetch(API + path, { headers: Object.assign({ Accept: 'application/json' }, S.h) });
    if (!r.ok) throw new ApiError('History request failed (HTTP ' + r.status + ').', r.status);
    return r.json();
  }
  const assetCache = new Map();
  async function assetUrls(id) {
    if (assetCache.has(id)) return assetCache.get(id);
    const p = Promise.all([
      priv('/api/v1/assets/' + id + '/preview').then((j) => j.preview_url).catch(() => null),
      priv('/api/v1/assets/' + id + '/download').then((j) => j.download_url).catch(() => null),
    ]).then(([preview, full]) => ({ preview: preview || full, full: full || preview }));
    assetCache.set(id, p);
    p.catch(() => assetCache.delete(id));
    return p;
  }

  async function uploadAsset(file) {
    const tryType = async (mt) => {
      const fd = new FormData();
      fd.append('media_type', mt);
      fd.append('file', file, file.name || 'image.png');
      return pub('/api/public/v1/assets', { method: 'POST', body: fd });
    };
    let j;
    try { j = await tryType('image'); }
    catch (e) {
      if (e.status === 422 || e.status === 415) j = await tryType(file.type || 'image/png');
      else throw e;
    }
    const id = j && (j.asset_id || j.id || (j.asset && j.asset.id));
    if (!id) throw new ApiError('Upload finished but no asset id came back.', 0);
    return id;
  }

  // Pull image outputs out of a result payload: strings that are asset ids or URLs.
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function extractOutputs(res) {
    const out = [];
    const seen = new Set();
    const add = (o) => { const k = o.id || o.url; if (k && !seen.has(k)) { seen.add(k); out.push(o); } };
    const walk = (v, key, d) => {
      if (d > 6 || v == null) return;
      if (typeof v === 'string') {
        if (UUID.test(v) && /asset/i.test(key || '')) add({ id: v });
        else if (/^https?:\/\//.test(v) && /url/i.test(key || '') && !/preview/i.test(key || '')) add({ url: v });
        return;
      }
      if (Array.isArray(v)) { v.forEach((x) => walk(x, key, d + 1)); return; }
      if (typeof v === 'object') {
        const id = v.asset_id || v.id;
        const url = v.download_url || v.original_url || v.url;
        if ((id && UUID.test(id) && /asset/i.test(key || '')) || url) {
          add({ id: id && UUID.test(id) ? id : undefined, url: url || undefined, preview: v.preview_url });
          return;
        }
        Object.keys(v).forEach((k) => { if (!/^(input|inputs|request)$/i.test(k)) walk(v[k], k, d + 1); });
      }
    };
    walk(res, '', 0);
    return out;
  }
  // Prefer the asset's real download link (full-size original); fall back to any URL in the result.
  async function resolveOutput(o) {
    if (o.id) {
      const u = await assetUrls(o.id).catch(() => ({}));
      const full = (u.full && !/\/preview_/.test(u.full)) ? u.full : (o.url && !/\/preview_/.test(o.url) ? o.url : (u.full || o.url));
      return { id: o.id, preview: u.preview || o.preview || o.url, full };
    }
    return { preview: o.preview || o.url, full: o.url };
  }

  // ---------- download / share ----------
  async function fetchBlob(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('fetch ' + r.status);
    return r.blob();
  }
  // Builds one image: before on the left, after on the right, same height, labelled.
  async function sideBySide(beforeUrl, afterUrl) {
    const [b, a] = await Promise.all([fetchBlob(beforeUrl), fetchBlob(afterUrl)].map((p) => p.then((x) => createImageBitmap(x))));
    const H = Math.min(2048, Math.max(b.height, a.height));
    const bw = Math.round(b.width * H / b.height);
    const aw = Math.round(a.width * H / a.height);
    const gap = Math.round(H * 0.01);
    const c = document.createElement('canvas');
    c.width = bw + gap + aw; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(b, 0, 0, bw, H);
    g.drawImage(a, bw + gap, 0, aw, H);
    const fs = Math.max(16, Math.round(H * 0.03));
    g.font = '700 ' + fs + 'px -apple-system,Segoe UI,Roboto,sans-serif';
    const label = (t, x) => {
      const pad = fs * 0.45, w = g.measureText(t).width + pad * 2, hh = fs + pad * 1.4;
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x, fs * 0.6, w, hh);
      g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(t, x + pad, fs * 0.6 + hh / 2);
    };
    label('BEFORE', fs * 0.6);
    label('AFTER', bw + gap + fs * 0.6);
    return new Promise((res, rej) => c.toBlob((x) => (x ? res(x) : rej(new Error('Could not build image'))), 'image/jpeg', 0.92));
  }
  async function saveImage(url, name, prebuiltBlob) {
    try {
      const blob = prebuiltBlob || await fetchBlob(url);
      const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const fname = (name || 'zencreator-edit') + '.' + ext;
      const file = new File([blob], fname, { type: blob.type || 'image/png' });
      // Share sheet only on real phones/tablets (it's how iPhone saves to Photos). Touchscreen laptops just download.
      const ua = navigator.userAgent || '';
      const mobile = /iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      if (mobile && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    } catch (e) {
      if (url) window.open(url, '_blank', 'noopener');
    }
  }

  // ---------- DOM helpers ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }
  const fmtDate = (s) => { try { return new Date(s).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };

  // ---------- styles ----------
  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  .root{position:fixed;inset:0;z-index:2147483646;background:#0e0f13;color:#ececf1;font:15px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column;
    padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}
  header{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #22242c}
  header .title{font-weight:650;font-size:16px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .credits{font-size:13px;color:#b9a8ff;background:#1d1a2e;border-radius:999px;padding:4px 10px;white-space:nowrap}
  .tabs{display:flex;gap:4px;padding:8px 14px 0}
  .tab{flex:1;max-width:160px;background:none;border:0;color:#9a9caa;padding:10px;border-bottom:2px solid transparent;font:inherit;font-weight:600;cursor:pointer}
  .tab.on{color:#fff;border-color:#8b6cff}
  main{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 14px calc(24px + env(safe-area-inset-bottom))}
  .wrap{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
  button{font:inherit;cursor:pointer}
  .btn{background:#23252e;color:#ececf1;border:1px solid #30333e;border-radius:10px;padding:10px 14px;font-weight:600}
  .btn:hover{background:#2b2e39}
  .btn.primary{background:linear-gradient(90deg,#7c5cff,#b14cff);border:0;color:#fff;padding:14px;font-size:16px}
  .btn.primary:disabled{opacity:.45;cursor:default}
  .btn.ghost{background:none;border-color:transparent;color:#b5b7c4}
  .btn.sm{padding:7px 10px;font-size:13px}
  .drop{border:1.5px dashed #3a3d4a;border-radius:14px;padding:18px;text-align:center;color:#9a9caa;cursor:pointer;background:#14151b}
  .drop.over{border-color:#8b6cff;background:#1a1730}
  .thumbs{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
  .thumb{position:relative;width:84px;height:84px;border-radius:10px;overflow:hidden;background:#222}
  .thumb img{width:100%;height:100%;object-fit:cover;display:block}
  .thumb .x{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:14px;line-height:24px;padding:0}
  .thumb .badge{position:absolute;left:3px;bottom:3px;font-size:10px;background:rgba(0,0,0,.7);border-radius:6px;padding:1px 5px}
  textarea,input,select{font:inherit;font-size:16px;color:#ececf1;background:#14151b;border:1px solid #30333e;border-radius:10px;padding:10px 12px;width:100%}
  textarea{min-height:96px;resize:vertical}
  label.f{display:flex;flex-direction:column;gap:5px;font-size:12px;color:#9a9caa;font-weight:600;text-transform:uppercase;letter-spacing:.03em}
  .chips{display:flex;gap:6px;flex-wrap:wrap}
  .chip{background:#1b1d25;border:1px solid #2c2f3a;color:#cfd0da;border-radius:999px;padding:6px 11px;font-size:13px}
  .chip.on{background:#2a2150;border-color:#8b6cff;color:#fff}
  .plabel{font-size:12px;color:#9a9caa;font-weight:600;text-transform:uppercase;letter-spacing:.03em;margin-bottom:5px}
  .presets{background:#14151b;border:1px solid #262833;border-radius:12px;padding:8px 12px}
  .seg{display:flex;gap:4px;background:#0e0f13;border-radius:10px;padding:3px}
  .segb{flex:1;border:0;background:none;color:#b5b7c4;border-radius:8px;padding:8px 4px;font-size:13px;font-weight:600}
  .segb.on{background:#2a2150;color:#fff}
  .cats{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:2px;scrollbar-width:none}
  .cats::-webkit-scrollbar{display:none}
  .cat{flex:none;background:#0e0f13;border:1px solid #2c2f3a;color:#b5b7c4;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:650;white-space:nowrap}
  .cat.on{background:#7c5cff;border-color:#7c5cff;color:#fff}
  .cnt{display:inline-block;margin-left:6px;min-width:18px;padding:0 5px;border-radius:9px;background:#b14cff;color:#fff;font-size:11px;line-height:18px;text-align:center}
  .cat.on .cnt{background:#fff;color:#7c5cff}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .muted{color:#8d8f9c;font-size:13px}
  .err{background:#3a1620;border:1px solid #6b2333;color:#ffc9d3;border-radius:10px;padding:10px 12px;font-size:14px}
  .ok{background:#13281e;border:1px solid #1f5137;color:#bff0d3;border-radius:10px;padding:10px 12px;font-size:14px}
  details summary{cursor:pointer;color:#b5b7c4;font-weight:600;padding:4px 0}
  .job{background:#14151b;border:1px solid #262833;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px}
  .spin{display:inline-block;width:14px;height:14px;border:2px solid #555;border-top-color:#b14cff;border-radius:50%;animation:s 0.8s linear infinite;vertical-align:-2px;margin-right:6px}
  @keyframes s{to{transform:rotate(360deg)}}
  .ba{position:relative;width:100%;border-radius:12px;overflow:hidden;background:#000;user-select:none;touch-action:pan-y}
  .ba img{display:block;width:100%;height:auto;max-height:70vh;object-fit:contain}
  .ba .before{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;max-height:none}
  .ba .line{position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.6);pointer-events:none}
  .ba .lbl{position:absolute;top:8px;font-size:11px;font-weight:700;background:rgba(0,0,0,.6);padding:3px 7px;border-radius:6px;pointer-events:none}
  .zbtn{position:absolute;right:8px;bottom:8px;z-index:2;width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:18px;padding:0}
  .viewer{position:fixed;inset:0;z-index:10;background:#000;display:flex;flex-direction:column}
  .zstage{position:relative;flex:1;overflow:hidden;touch-action:none;display:flex;align-items:center;justify-content:center;cursor:grab}
  .zimg{max-width:100%;max-height:100%;object-fit:contain;user-select:none;-webkit-user-select:none;-webkit-user-drag:none;-webkit-touch-callout:none;will-change:transform;transform-origin:center center}
  .zbar{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:linear-gradient(rgba(0,0,0,.75),rgba(0,0,0,0))}
  .zbar .btn{background:rgba(35,37,46,.85)}
  .zbar .btn.on{background:#7c5cff;border-color:#7c5cff}
  .zpct{font-size:13px;color:#ddd;font-variant-numeric:tabular-nums}
  .zhint{position:absolute;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom));text-align:center;font-size:13px;color:#ccc;pointer-events:none;text-shadow:0 1px 3px #000}
  .ba input[type=range]{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:ew-resize;padding:0;border:0}
  .outs{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px}
  .outs img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid transparent}
  .outs img.on{border-color:#8b6cff}
  .hist{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
  .hist button{padding:0;border:0;background:#1a1b22;border-radius:12px;overflow:hidden;aspect-ratio:3/4}
  .hist img{width:100%;height:100%;object-fit:cover;display:block}
  .hist .ph{display:flex;align-items:center;justify-content:center;height:100%;color:#777;font-size:12px}
  .sheet{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:flex-end;justify-content:center;z-index:2}
  .sheet .card{background:#14151b;width:100%;max-width:760px;max-height:94vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
  @media(min-width:800px){.sheet{align-items:center}.sheet .card{border-radius:16px}}
  .prompt{white-space:pre-wrap;word-break:break-word;background:#0e0f13;border-radius:10px;padding:10px;font-size:14px;max-height:160px;overflow:auto}
  .fab{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483645;background:linear-gradient(90deg,#7c5cff,#b14cff);color:#fff;border:0;border-radius:999px;padding:11px 16px;font:600 14px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer}
  a{color:#b9a8ff}
  `;

  // ---------- mount ----------
  const host = h('div', { id: 'zcse-host' });
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.append(h('style', { text: CSS }));
  const fab = h('button', { class: 'fab', onclick: () => open(true), text: '✦ Simple editor' });
  const root = h('div', { class: 'root' });
  shadow.append(fab, root);

  let tab = 'edit';
  const title = h('div', { class: 'title', text: 'Image Editor' });
  const credits = h('span', { class: 'credits', hidden: true });
  const tabEdit = h('button', { class: 'tab on', text: 'Edit', onclick: () => setTab('edit') });
  const tabHist = h('button', { class: 'tab', text: 'History', onclick: () => setTab('history') });
  const btnSettings = h('button', { class: 'btn ghost sm', title: 'Settings', 'aria-label': 'Settings', text: '⚙︎', onclick: () => showSettings() });
  const btnSite = h('button', { class: 'btn sm', text: 'Full site', title: 'Back to the normal ZenCreator site', onclick: () => open(false) });
  root.append(
    h('header', null, title, credits, btnSettings, btnSite),
    h('div', { class: 'tabs' }, tabEdit, tabHist),
  );
  const main = h('main');
  root.append(main);
  const editView = h('div', { class: 'wrap' });
  const histView = h('div', { class: 'wrap', hidden: true });
  main.append(editView, histView);

  function setTab(t) {
    tab = t;
    tabEdit.classList.toggle('on', t === 'edit');
    tabHist.classList.toggle('on', t === 'history');
    editView.hidden = t !== 'edit';
    histView.hidden = t !== 'history';
    if (t === 'history' && !hist.loaded) loadHistory(true);
    main.scrollTop = 0;
  }

  function open(on) {
    root.hidden = !on;
    fab.hidden = on;
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on) refreshBalance();
  }

  // ---------- Edit view ----------
  // inputs: [{kind:'file', file, url} | {kind:'asset', id, url}]
  let inputs = [];
  let busy = false;
  const fileInput = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: (e) => { addFiles(e.target.files); e.target.value = ''; } });
  const thumbs = h('div', { class: 'thumbs' });
  const dropText = h('div', null, h('div', { style: 'font-size:28px' , text: '＋' }), h('div', { text: 'Tap to add photos' }), h('div', { class: 'muted', text: 'or drop / paste them here. First photo is the base.' }));
  const drop = h('div', { class: 'drop', onclick: (e) => { if (e.target.closest('.x')) return; fileInput.click(); } }, dropText, thumbs);
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  window.addEventListener('paste', (e) => {
    if (root.hidden || tab !== 'edit') return;
    const fs = [...(e.clipboardData && e.clipboardData.files || [])].filter((f) => f.type.startsWith('image/'));
    if (fs.length) { e.preventDefault(); addFiles(fs); }
  });

  function addFiles(list) {
    for (const f of [...list]) {
      if (!f.type.startsWith('image/')) continue;
      inputs.push({ kind: 'file', file: f, url: URL.createObjectURL(f) });
    }
    renderThumbs();
  }
  function addAsset(id, url) {
    inputs.push({ kind: 'asset', id, url });
    renderThumbs();
  }
  function renderThumbs() {
    thumbs.textContent = '';
    dropText.hidden = inputs.length > 0;
    inputs.forEach((it, i) => {
      thumbs.append(h('div', { class: 'thumb' },
        h('img', { src: it.url, alt: '' }),
        i === 0 && inputs.length > 1 ? h('span', { class: 'badge', text: 'base' }) : null,
        h('button', { class: 'x', 'aria-label': 'Remove', text: '✕', onclick: (e) => {
          e.stopPropagation();
          if (it.kind === 'file') URL.revokeObjectURL(it.url);
          inputs.splice(i, 1); renderThumbs();
        } })));
    });
    if (inputs.length) thumbs.append(h('div', { class: 'thumb', style: 'display:flex;align-items:center;justify-content:center;font-size:26px;color:#888', text: '＋' }));
    updateGo();
  }

  const prompt = h('textarea', { placeholder: 'Describe the edit… e.g. "Change the dress to red silk, keep everything else the same"', oninput: () => updateGo() });
  prompt.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); go(); } });
  // Presets panel
  const picked = new Set();
  let quickOn = false;
  const presetCount = h('span', { class: 'muted' });
  const quickChip = h('button', { class: 'chip', text: '✨ Quick enhance', title: 'Everyday subtle enhancement', onclick: () => { quickOn = !quickOn; quickChip.classList.toggle('on', quickOn); presetsChanged(); } });
  const chipById = new Map();
  const comboChips = BODY_COMBOS.map(([lbl, ids, tip]) => h('button', { class: 'chip', text: '💪 ' + lbl, title: tip, onclick: () => {
    const allOn = ids.every((id) => picked.has(id));
    ids.forEach((id) => { if (allOn) picked.delete(id); else picked.add(id); chipById.get(id).classList.toggle('on', picked.has(id)); });
    presetsChanged();
  } }));
  const params = {};
  const paramEls = new Map();
  const groupEls = PRESET_GROUPS.map(([name, ps]) => {
    const paramBox = h('div', { class: 'wrap', style: 'gap:8px' });
    const el = h('div', { class: 'pgroup' },
      h('div', { class: 'chips' },
        name === 'Fitness' ? comboChips : null,
        name === 'Quality' ? quickChip : null,
        ps.map(([id, lbl, txt, meta]) => {
          const b = h('button', { class: 'chip', text: lbl, title: txt.replace('{value}', '…'), onclick: () => {
            if (picked.has(id)) picked.delete(id); else picked.add(id);
            b.classList.toggle('on', picked.has(id));
            const pe = paramEls.get(id);
            if (pe) { pe.hidden = !picked.has(id); if (picked.has(id)) setTimeout(() => pe.querySelector('input').focus(), 0); }
            presetsChanged();
          } });
          chipById.set(id, b);
          if (meta && meta.ask) {
            const inp = h('input', { type: 'text', placeholder: meta.ask, oninput: () => { params[id] = inp.value; updatePreview(); } });
            const pe = h('label', { class: 'f', hidden: true }, lbl, inp);
            paramEls.set(id, pe); paramBox.append(pe);
          }
          return b;
        })),
      paramBox);
    return el;
  });
  const tabCounts = [];
  const catTabs = h('div', { class: 'cats' }, PRESET_GROUPS.map(([name], i) => {
    const cnt = h('span', { class: 'cnt', hidden: true });
    tabCounts.push(cnt);
    return h('button', { class: 'cat', 'data-i': i, onclick: () => showCat(i) }, name, cnt);
  }));
  function showCat(i) {
    settings.cat = i; saveSettings();
    groupEls.forEach((g, j) => { g.hidden = j !== i; });
    [...catTabs.children].forEach((b, j) => b.classList.toggle('on', j === i));
  }
  const region = h('input', { type: 'text', placeholder: 'Target area (optional) — e.g. "only the shirt", "the wall behind him"', oninput: () => updatePreview() });
  const intensityRow = h('div', { class: 'seg' }, Object.keys(INTENSITY).map((k) => h('button', { class: 'segb' + (settings.intensity === k ? ' on' : ''), 'data-k': k, text: k, onclick: () => {
    settings.intensity = k; saveSettings();
    [...intensityRow.children].forEach((x) => x.classList.toggle('on', x.dataset.k === k)); updatePreview();
  } })));
  const chkPreserve = h('input', { type: 'checkbox', style: 'width:auto', onchange: () => { settings.preserve = chkPreserve.checked; saveSettings(); updatePreview(); } });
  chkPreserve.checked = settings.preserve;
  const chkStrict = h('input', { type: 'checkbox', style: 'width:auto', onchange: () => { settings.strict = chkStrict.checked; saveSettings(); updatePreview(); } });
  chkStrict.checked = settings.strict;
  const previewBox = h('div', { class: 'prompt' });
  const preview = h('details', null, h('summary', { text: 'See the full prompt that will be sent' }), previewBox);
  const presetsPanel = h('details', { class: 'presets', open: true },
    h('summary', null, 'Presets ', presetCount),
    h('div', { class: 'wrap', style: 'gap:10px;margin-top:8px' },
      catTabs,
      groupEls,
      region,
      h('div', null, h('div', { class: 'plabel', text: 'Intensity' }), intensityRow),
      h('label', { class: 'row muted' }, chkPreserve, 'Keep everything else identical (preservation prompt)'),
      h('label', { class: 'row muted' }, chkStrict, 'Extra-strict: pixel-level preservation rules'),
      h('div', { class: 'muted', text: 'Pick from any tabs: your selections combine into one edit. Fitness presets switch to physique-safe rules automatically; for your own body edits in the prompt box, also tap a Fitness preset.' })));
  showCat(settings.cat >= 0 && settings.cat < PRESET_GROUPS.length ? settings.cat : 0);
  function currentPrompt() {
    return composePrompt({
      text: prompt.value.trim(), presets: [...picked], region: region.value.trim(),
      intensity: settings.intensity, preserve: settings.preserve, strict: settings.strict, quick: quickOn, params,
    });
  }
  function shortTitle() {
    const names = [quickOn ? 'Quick enhance' : null, ...[...picked].map((id) => PRESETS.get(id)[1])].filter(Boolean);
    const t = prompt.value.trim();
    return [names.join(' + '), t && !/EDIT REQUEST:/.test(t) ? t : (t ? 'Reused prompt' : '')].filter(Boolean).join(' · ');
  }
  const hasRequest = () => !!(prompt.value.trim() || picked.size || quickOn);
  function updatePreview() { previewBox.textContent = hasRequest() ? currentPrompt() : 'Pick a preset or type an edit.'; }
  function presetsChanged() {
    const n = picked.size + (quickOn ? 1 : 0);
    presetCount.textContent = n ? '· ' + n + ' selected' : '';
    comboChips.forEach((c, i) => c.classList.toggle('on', BODY_COMBOS[i][1].every((id) => picked.has(id))));
    PRESET_GROUPS.forEach(([name, ps], i) => {
      const k = ps.filter((p) => picked.has(p[0])).length + (name === 'Quality' && quickOn ? 1 : 0);
      tabCounts[i].textContent = k; tabCounts[i].hidden = !k;
    });
    updateGo();
  }
  function clearPresets() {
    picked.clear(); quickOn = false;
    paramEls.forEach((pe, id) => { pe.hidden = true; pe.querySelector('input').value = ''; delete params[id]; });
    presetsPanel.querySelectorAll('.chip.on').forEach((c) => c.classList.remove('on'));
    region.value = '';
    presetsChanged();
  }

  const selModel = h('select', { onchange: () => { settings.model = selModel.value; fillTiers(); saveSettings(); updateGo(); } },
    MODELS.map(([v, l]) => h('option', { value: v, text: l })),
    h('optgroup', { label: 'Trusted accounts only' }, TRUSTED_MODELS.map(([v, l]) => h('option', { value: v, text: l }))));
  selModel.value = settings.model;
  const selTier = h('select', { onchange: () => { settings.tier = selTier.value; saveSettings(); updateGo(); } });
  function fillTiers() {
    selTier.textContent = '';
    const ts = tiersFor(settings.model);
    ts.forEach((t) => selTier.append(h('option', { value: t, text: t })));
    if (!ts.includes(settings.tier)) settings.tier = '1K';
    selTier.value = settings.tier;
  }
  fillTiers();
  const selCount = h('select', { onchange: () => { settings.count = +selCount.value; saveSettings(); updateGo(); } }, [1, 2, 3, 4].map((n) => h('option', { value: n, text: n + (n === 1 ? ' result' : ' results') })));
  selCount.value = settings.count;
  const selRatio = h('select', { onchange: () => { settings.ratio = selRatio.value; saveSettings(); } }, RATIOS.map((r) => h('option', { value: r, text: r === 'auto' ? 'Same as photo' : r })));
  selRatio.value = settings.ratio;
  const chkBatch = h('input', { type: 'checkbox', style: 'width:auto', onchange: () => { settings.batch = chkBatch.checked; saveSettings(); updateGo(); } });
  chkBatch.checked = settings.batch;

  const opts = h('details', null, h('summary', { text: 'Options' }),
    h('div', { class: 'grid2', style: 'margin-top:8px' },
      h('label', { class: 'f' }, 'Model', selModel),
      h('label', { class: 'f' }, 'Quality', selTier),
      h('label', { class: 'f' }, 'How many', selCount),
      h('label', { class: 'f' }, 'Shape', selRatio)),
    h('label', { class: 'row muted', style: 'margin-top:10px' }, chkBatch, 'Edit each photo separately (instead of combining them)'));
  const optSummary = h('div', { class: 'muted' });

  const goBtn = h('button', { class: 'btn primary', onclick: () => go() });
  const editMsg = h('div', { hidden: true });
  const jobs = h('div', { class: 'wrap', style: 'gap:12px' });

  editView.append(fileInput, drop, h('div', null, prompt), presetsPanel, h('div', null, optSummary, opts), preview, goBtn, editMsg, jobs);

  function estimate() {
    const per = costPerImage(settings.model, settings.tier);
    if (per == null) return null;
    const n = settings.count * (settings.batch ? Math.max(1, inputs.length) : 1);
    return per * n;
  }
  function updateGo() {
    const est = estimate();
    goBtn.textContent = busy ? 'Starting…' : 'Edit' + (est != null ? ' · ≈' + est + ' credit' + (est === 1 ? '' : 's') : '');
    goBtn.disabled = busy || !inputs.length || !hasRequest();
    updatePreview();
    const m = [...MODELS, ...TRUSTED_MODELS].find((x) => x[0] === settings.model);
    optSummary.textContent = (m ? m[1] : settings.model) + ' · ' + settings.tier + ' · ' + settings.count + '×' + (settings.ratio !== 'auto' ? ' · ' + settings.ratio : '');
  }
  function showMsg(el, text, kind) { el.className = kind || 'err'; el.textContent = text; el.hidden = !text; }

  async function go() {
    if (busy || !inputs.length || !hasRequest()) return;
    if (!getKey()) { showSettings('Add your API key to start editing.'); return; }
    busy = true; updateGo(); showMsg(editMsg, '');
    const snapshot = inputs.slice();
    const text = currentPrompt();
    try {
      const ids = [];
      for (const it of snapshot) ids.push(it.kind === 'asset' ? it.id : await uploadAsset(it.file));
      const input = {
        image_assets: ids,
        prompt: text,
        model: settings.model,
        tier: settings.tier,
        number_of_images: settings.count,
      };
      if (settings.ratio !== 'auto') input.ratio = settings.ratio;
      if (settings.batch && ids.length > 1) input.batch_mode = true;
      const idem = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random();
      const g = await pub('/api/public/v1/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idem },
        body: JSON.stringify({ tool: 'image_editor', input }),
      });
      const gid = g && (g.id || g.generation_id || (g.generation && g.generation.id));
      if (!gid) throw new ApiError('Edit started, but no id came back. Check History in a minute.', 0);
      const job = { id: gid, prompt: text, title: shortTitle(), model: settings.model, before: snapshot[0].kind === 'asset' ? { asset: snapshot[0].id } : null, created: Date.now() };
      const pend = lsGet(LS.pending, []);
      pend.unshift(job); lsSet(LS.pending, pend.slice(0, 20));
      startJob(job, snapshot[0].url);
      hist.loaded = false;
    } catch (e) {
      showMsg(editMsg, e.message || String(e));
    } finally {
      busy = false; updateGo();
    }
  }

  // ---------- jobs (running + finished edits in this session) ----------
  function startJob(job, beforeUrl) {
    const status = h('div', { class: 'muted' }, h('span', { class: 'spin' }), 'Queued…');
    const body = h('div', { class: 'wrap', style: 'gap:10px' });
    const card = h('div', { class: 'job' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('div', { style: 'font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: job.title || job.prompt }), status),
      body);
    jobs.prepend(card);
    let tries = 0;
    const tick = async () => {
      tries++;
      try {
        const s = await pub('/api/public/v1/generations/' + encodeURIComponent(job.id));
        const st = (s && (s.status || (s.generation && s.generation.status))) || 'processing';
        if (st === 'queued' || st === 'processing') {
          status.textContent = ''; status.append(h('span', { class: 'spin' }), st === 'queued' ? 'Queued…' : 'Editing…');
          setTimeout(tick, tries < 4 ? 5000 : 7000);
          return;
        }
        dropPending(job.id);
        if (st === 'failed') {
          status.textContent = '';
          body.append(h('div', { class: 'err', text: 'Edit failed' + (s.error ? ': ' + (s.error.message || s.error) : '.') + ' Credits are refunded automatically.' }));
          return;
        }
        const res = await pub('/api/public/v1/generations/' + encodeURIComponent(job.id) + '/result');
        const outs = await Promise.all(extractOutputs(res).map((o) => resolveOutput(o).catch(() => null)));
        const good = outs.filter((o) => o && (o.full || o.preview));
        status.textContent = st === 'partial' ? 'Partly done' : 'Done';
        if (!good.length) { body.append(h('div', { class: 'err', text: 'Finished, but no images came back. Check History.' })); return; }
        let before = beforeUrl, beforeFull = null;
        if (job.before && job.before.asset) {
          const bu = await assetUrls(job.before.asset).catch(() => ({}));
          if (!before) before = bu.preview;
          beforeFull = bu.full || null;
        }
        body.append(resultView(good, before, job.prompt, beforeFull));
        refreshBalance();
      } catch (e) {
        if (tries < 60 && (e.status === 429 || e.status >= 500 || e.status === 0)) { setTimeout(tick, 10000); return; }
        status.textContent = '';
        body.append(h('div', { class: 'err', text: e.message || String(e) }));
      }
    };
    setTimeout(tick, 3000);
  }
  function dropPending(id) { lsSet(LS.pending, lsGet(LS.pending, []).filter((p) => p.id !== id)); }

  // Before/after compare + actions for a set of outputs
  function resultView(outs, beforeUrl, promptText, beforeFull) {
    let cur = 0;
    const zoomCur = () => openViewer(outs[cur].full || outs[cur].preview, beforeFull || beforeUrl, () => saveImage(outs[cur].full || outs[cur].preview, 'zencreator-edit-' + (cur + 1)));
    const wrap = h('div', { class: 'wrap', style: 'gap:10px' });
    const stage = h('div');
    const strip = outs.length > 1 ? h('div', { class: 'outs' }) : null;
    const render = () => {
      stage.textContent = '';
      stage.append(compare(beforeUrl, outs[cur].full || outs[cur].preview, zoomCur));
      if (strip) [...strip.children].forEach((im, i) => im.classList.toggle('on', i === cur));
    };
    if (strip) outs.forEach((o, i) => strip.append(h('img', { src: o.preview || o.full, alt: 'Result ' + (i + 1), onclick: () => { cur = i; render(); } })));
    const actions = h('div', { class: 'row' },
      h('button', { class: 'btn', text: '🔍 Zoom', onclick: () => zoomCur() }),
      h('button', { class: 'btn', text: '⬇︎ Download', onclick: () => saveImage(outs[cur].full || outs[cur].preview, 'zencreator-edit-' + (cur + 1)) }),
      beforeUrl ? h('button', { class: 'btn', text: '⬇︎ Before / after', title: 'Download one image with the original and the edit side by side', onclick: async (e) => {
        const btn = e.currentTarget; const old = btn.textContent;
        btn.disabled = true; btn.textContent = 'Building…';
        try {
          const blob = await sideBySide(beforeFull || beforeUrl, outs[cur].full || outs[cur].preview);
          await saveImage(null, 'zencreator-before-after-' + (cur + 1), blob);
        } catch (err) {
          btn.textContent = 'Could not build it';
          setTimeout(() => { btn.textContent = old; }, 2500);
          return;
        } finally { btn.disabled = false; }
        btn.textContent = old;
      } }) : null,
      outs.length > 1 ? h('button', { class: 'btn', text: 'Download all', onclick: async () => { for (let i = 0; i < outs.length; i++) { await saveImage(outs[i].full || outs[i].preview, 'zencreator-edit-' + (i + 1)); } } }) : null,
      outs[0].id ? h('button', { class: 'btn', text: '↻ Edit this result', onclick: () => editFrom(outs[cur]) }) : null,
      promptText ? h('button', { class: 'btn ghost', text: 'Reuse prompt', onclick: () => { closeSheet(); setTab('edit'); clearPresets(); prompt.value = promptText; updateGo(); prompt.focus(); } }) : null);
    wrap.append(stage);
    if (strip) wrap.append(strip);
    wrap.append(actions);
    render();
    return wrap;
  }
  function editFrom(o) {
    closeSheet();
    setTab('edit');
    inputs.forEach((it) => { if (it.kind === 'file') URL.revokeObjectURL(it.url); });
    inputs = [];
    addAsset(o.id, o.preview || o.full);
    prompt.value = '';
    updateGo();
    prompt.focus();
  }

  function compare(beforeUrl, afterUrl, onZoom) {
    const box = h('div', { class: 'ba' });
    const after = h('img', { src: afterUrl, alt: 'After' });
    box.append(after);
    const zbtn = onZoom ? h('button', { class: 'zbtn', 'aria-label': 'Zoom in', title: 'Zoom in', text: '🔍', onclick: (e) => { e.stopPropagation(); onZoom(); } }) : null;
    if (!beforeUrl) { if (zbtn) { box.append(zbtn); after.style.cursor = 'zoom-in'; after.addEventListener('click', onZoom); } return box; }
    const before = h('img', { class: 'before', src: beforeUrl, alt: 'Before' });
    const line = h('div', { class: 'line' });
    const range = h('input', { type: 'range', min: 0, max: 100, value: 50, 'aria-label': 'Before / after' });
    const set = (v) => { before.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; line.style.left = v + '%'; };
    range.addEventListener('input', () => set(+range.value));
    set(50);
    box.append(before, line, h('span', { class: 'lbl', style: 'left:8px', text: 'BEFORE' }), h('span', { class: 'lbl', style: 'right:8px', text: 'AFTER' }), range, zbtn);
    return box;
  }

  // ---------- Zoom viewer: pinch / wheel / double-tap zoom, drag to pan, hold to see the original ----------
  function openViewer(afterSrc, beforeSrc, onDownload) {
    const img = h('img', { class: 'zimg', src: afterSrc, alt: 'Result', draggable: 'false' });
    const pct = h('span', { class: 'zpct', text: '100%' });
    const hold = beforeSrc ? h('button', { class: 'btn sm', text: 'Hold: before' }) : null;
    const close = () => { v.remove(); window.removeEventListener('keydown', onKey, true); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const bar = h('div', { class: 'zbar' },
      h('button', { class: 'btn sm', text: '✕ Close', onclick: close }),
      pct,
      h('div', { class: 'row', style: 'gap:6px' },
        h('button', { class: 'btn sm', text: '−', 'aria-label': 'Zoom out', onclick: () => zoomAt(1 / 1.6) }),
        h('button', { class: 'btn sm', text: '+', 'aria-label': 'Zoom in', onclick: () => zoomAt(1.6) }),
        hold,
        onDownload ? h('button', { class: 'btn sm', text: '⬇︎', 'aria-label': 'Download', onclick: onDownload }) : null));
    const hint = h('div', { class: 'zhint', text: 'Pinch, scroll or double-tap to zoom · drag to move' + (beforeSrc ? ' · hold "before" to compare' : '') });
    const stageEl = h('div', { class: 'zstage' }, img);
    const v = h('div', { class: 'viewer' }, stageEl, bar, hint);
    let s = 1, tx = 0, ty = 0;
    const apply = () => {
      const w = img.offsetWidth, hh = img.offsetHeight, W = stageEl.clientWidth, H = stageEl.clientHeight;
      const mx = Math.max(0, (w * s - W) / 2), my = Math.max(0, (hh * s - H) / 2);
      tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
      img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      pct.textContent = Math.round(s * 100) + '%';
    };
    function zoomAt(f, cx, cy) {
      const r = stageEl.getBoundingClientRect();
      const px = (cx == null ? r.left + r.width / 2 : cx) - (r.left + r.width / 2);
      const py = (cy == null ? r.top + r.height / 2 : cy) - (r.top + r.height / 2);
      const ns = Math.min(8, Math.max(1, s * f));
      tx = px - (px - tx) * (ns / s); ty = py - (py - ty) * (ns / s); s = ns;
      if (s === 1) { tx = 0; ty = 0; }
      apply();
    }
    const pts = new Map();
    let last = null, lastTap = 0;
    stageEl.addEventListener('pointerdown', (e) => {
      stageEl.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      hint.hidden = true;
      if (pts.size === 1) {
        const now = Date.now();
        if (now - lastTap < 300) { if (s > 1.05) { s = 1; tx = ty = 0; apply(); } else zoomAt(2.5, e.clientX, e.clientY); lastTap = 0; }
        else lastTap = now;
      }
      last = null;
    });
    stageEl.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { if (s > 1) { tx += e.clientX - prev.x; ty += e.clientY - prev.y; apply(); } return; }
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (last) { tx += mx - last.mx; ty += my - last.my; zoomAt(d / last.d, mx, my); }
      last = { d, mx, my };
    });
    const up = (e) => { pts.delete(e.pointerId); last = null; };
    stageEl.addEventListener('pointerup', up);
    stageEl.addEventListener('pointercancel', up);
    stageEl.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
    if (hold) {
      const show = (on) => { img.src = on ? beforeSrc : afterSrc; hold.classList.toggle('on', on); };
      hold.addEventListener('pointerdown', (e) => { e.preventDefault(); show(true); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => hold.addEventListener(ev, () => show(false)));
      hold.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    // iOS Safari: stop its own page pinch-zoom inside the viewer.
    ['gesturestart', 'gesturechange'].forEach((ev) => stageEl.addEventListener(ev, (e) => e.preventDefault()));
    img.addEventListener('load', apply);
    window.addEventListener('keydown', onKey, true);
    root.append(v);
  }

  // ---------- History ----------
  const hist = { page: 0, total: 0, loaded: false, loading: false };
  const histGrid = h('div', { class: 'hist' });
  const histMsg = h('div', { hidden: true });
  const histMore = h('button', { class: 'btn', text: 'Load more', hidden: true, onclick: () => loadHistory(false) });
  const histHead = h('div', { class: 'row', style: 'justify-content:space-between' },
    h('div', { class: 'muted', text: 'Your Image Editor results, newest first' }),
    h('button', { class: 'btn sm', text: '↻ Refresh', onclick: () => loadHistory(true) }));
  histView.append(histHead, histMsg, histGrid, histMore);

  async function loadHistory(reset) {
    if (hist.loading) return;
    hist.loading = true;
    showMsg(histMsg, '');
    if (reset) { hist.page = 0; histGrid.textContent = ''; }
    histMore.hidden = true;
    const loadingEl = h('div', { class: 'muted' }, h('span', { class: 'spin' }), 'Loading…');
    histView.append(loadingEl);
    try {
      const next = hist.page + 1;
      const j = await priv('/api/v1/task-generations?tool_name=image_editor&limit=30&page=' + next);
      const items = (j && j.generations) || [];
      hist.page = next; hist.total = j.total || 0; hist.loaded = true;
      if (reset && !items.length) showMsg(histMsg, 'No Image Editor results yet.', 'ok');
      items.forEach((g) => {
        const ok = g.status === 'completed' && g.asset_id;
        histGrid.append(h('button', { 'aria-label': 'Open result', onclick: () => ok && openHistory(g) },
          ok && g.asset_preview_url ? h('img', { src: g.asset_preview_url, alt: '', loading: 'lazy' }) : h('div', { class: 'ph', text: g.status || '…' })));
      });
      histMore.hidden = histGrid.children.length >= hist.total || !items.length;
    } catch (e) {
      showMsg(histMsg, e.message || String(e));
    } finally {
      loadingEl.remove();
      hist.loading = false;
    }
  }

  let sheet = null;
  function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
  function openSheet(...content) {
    closeSheet();
    const card = h('div', { class: 'card' },
      h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn sm', text: 'Close', onclick: closeSheet })),
      ...content);
    sheet = h('div', { class: 'sheet', onclick: (e) => { if (e.target === sheet) closeSheet(); } }, card);
    root.append(sheet);
    return card;
  }
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  async function openHistory(g) {
    const body = h('div', { class: 'wrap', style: 'gap:10px' }, h('div', { class: 'muted' }, h('span', { class: 'spin' }), 'Loading…'));
    openSheet(body);
    try {
      const [task, out] = await Promise.all([
        priv('/api/v1/tools/tasks/' + g.task_id).catch(() => null),
        assetUrls(g.asset_id),
      ]);
      const inp = task && task.inputs && task.inputs[0];
      let beforeUrl = null, beforeFull = null;
      const firstIn = inp && inp.image_assets && inp.image_assets[0];
      if (firstIn) { const bu = await assetUrls(firstIn).catch(() => ({})); beforeUrl = bu.preview || null; beforeFull = bu.full || null; }
      body.textContent = '';
      body.append(resultView([{ id: g.asset_id, preview: out.preview || g.asset_preview_url, full: out.full }], beforeUrl, inp && inp.prompt, beforeFull));
      if (inp && inp.prompt) body.append(h('div', { class: 'prompt', text: inp.prompt }));
      const meta = [inp && inp.model, inp && inp.tier, task && fmtDate(task.created_at)].filter(Boolean).join(' · ');
      if (meta) body.append(h('div', { class: 'muted', text: meta }));
    } catch (e) {
      body.textContent = '';
      body.append(h('div', { class: 'err', text: e.message || String(e) }));
    }
  }

  // ---------- Settings ----------
  function showSettings(note) {
    const keyIn = h('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', placeholder: 'zc_live_…', value: getKey() });
    const msg = h('div', { hidden: true });
    const auto = h('input', { type: 'checkbox', style: 'width:auto' });
    auto.checked = lsGet(LS.autoOpen, true);
    const card = openSheet(
      h('div', { style: 'font-weight:650;font-size:17px', text: 'Settings' }),
      note ? h('div', { class: 'ok', text: note }) : null,
      h('label', { class: 'f' }, 'ZenCreator API key', keyIn),
      h('div', { class: 'muted' },
        'Create one on ',
        h('a', { href: '/api-keys', target: '_blank', rel: 'noopener', text: 'your API Keys page' }),
        ' (opens in a new tab)',
        ' with the "read" and "generate" permissions, then paste it here. It is stored only in this browser, on zencreator.pro.'),
      msg,
      h('div', { class: 'row' },
        h('button', { class: 'btn', text: 'Save & test', onclick: async () => {
          lsSet(LS.key, keyIn.value.trim());
          showMsg(msg, 'Checking…', 'ok');
          try { const b = await refreshBalance(true); showMsg(msg, 'Key works.' + (b != null ? ' Balance: ' + b + ' credits.' : ''), 'ok'); }
          catch (e) { showMsg(msg, e.message || String(e)); }
        } }),
        h('button', { class: 'btn ghost', text: 'Remove key', onclick: () => { lsSet(LS.key, ''); keyIn.value = ''; credits.hidden = true; showMsg(msg, 'Key removed from this browser.', 'ok'); } })),
      h('label', { class: 'row muted' }, auto, 'Open this simple editor automatically on zencreator.pro'),
      h('div', { class: 'muted', text: 'Simple Editor v' + VERSION }));
    auto.addEventListener('change', () => lsSet(LS.autoOpen, auto.checked));
    if (!getKey()) setTimeout(() => keyIn.focus(), 50);
    return card;
  }

  async function refreshBalance(throwOnErr) {
    if (!getKey()) { credits.hidden = true; return null; }
    try {
      const b = await pub('/api/public/v1/balance');
      let n = null;
      if (typeof b === 'number') n = b;
      else if (b) for (const k of ['credits', 'balance', 'available', 'total', 'amount']) { if (typeof b[k] === 'number') { n = b[k]; break; } }
      if (n == null && b) { const f = Object.values(b).find((v) => typeof v === 'number'); if (f != null) n = f; }
      if (n != null) { credits.textContent = (Math.round(n * 100) / 100) + ' credits'; credits.hidden = false; }
      return n;
    } catch (e) {
      if (throwOnErr) throw e;
      return null;
    }
  }

  // ---------- boot ----------
  function boot() {
    document.documentElement.append(host);
    renderThumbs();
    updateGo();
    // Resume edits that were still running when the page closed.
    lsGet(LS.pending, []).filter((p) => Date.now() - p.created < 6 * 3600e3).reverse().forEach((p) => startJob(p, null));
    const autoOpen = lsGet(LS.autoOpen, true) && !/^\/(api-keys|billing)/.test(location.pathname);
    open(!!autoOpen);
    if (!getKey()) setTimeout(() => { if (!root.hidden) showSettings('Welcome! One-time setup: paste a ZenCreator API key so this editor can run edits for you.'); }, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
