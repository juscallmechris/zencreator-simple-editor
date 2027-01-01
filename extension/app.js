// ZenCreator Simple Editor — app.js (MAIN world, document_idle)
// One clean screen for the Image Editor: upload, describe, edit, compare, download, history.
(() => {
  if (window.__zcseApp) return;
  window.__zcseApp = true;

  const VERSION = '1.27.1';
  const API = 'https://api.zencreator.pro';
  const LS = {
    key: 'zcse.apiKey', settings: 'zcse.settings', pending: 'zcse.pending', autoOpen: 'zcse.autoOpen',
    draft: 'zcse.draft', last: 'zcse.lastResult', masks: 'zcse.masks', saved: 'zcse.saved', video: 'zcse.video', swap: 'zcse.swap', swapDraft: 'zcse.swapDraft', lastSwap: 'zcse.lastSwap',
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
  ];
  const TRUSTED_MODELS = [
    ['GENERAL_NSFW', 'General (trusted accounts)'],
    ['HY_IMAGE_3_5_NSFW', 'HY Image 3.5 (trusted accounts)'],
    ['FLUX_KLEIN_NSFW', 'Flux Klein (trusted accounts)'],
  ];
  const RATIOS = ['auto', '1:1', '4:5', '3:4', '2:3', '9:16', '16:9', '3:2', '4:3', '5:4', '21:9'];
  // Background removal makes the background transparent by default. ZenCreator's public API only allows its
  // Background remover model inside its own app, so this uses Seedream 5.5 with transparent_background, which
  // returns a transparent PNG when the prompt describes the subject alone (a described scene comes back opaque).
  const BG_MODEL = 'SEEDREAM_5_5';
  const BG_TEXT = 'Cut out the subject alone, exactly as they are: same face, identity, body, pose, skin, hair, clothing, jewelry and every detail, with clean, precise edges including hair. Show only the subject on a transparent background: no scene, no backdrop, no floor and no shadow.';
  const BG_OLD = ['Remove the background completely and make it fully transparent (transparent PNG with an alpha channel). Keep the subject exactly as is, with clean, precise edges, including hair.', 'Remove the background, keep the subject exactly as is'];
  const QUICK = [
    ['Remove background', BG_TEXT],
    ['Studio backdrop', 'Replace the background with a clean, plain studio backdrop'],
    ['Relight', 'Relight the photo with soft, flattering golden-hour light'],
    ['Fix & enhance', 'Enhance detail, fix skin and lighting, keep the person identical'],
  ];
  // ---------- default prompt + musculature presets ----------
  const BASE_INTRO = [
    'Treat the uploaded photograph as a fixed, authoritative source image. Perform only the specifically requested edits listed under EDIT REQUEST.',
    'Preserve the exact original composition, crop, aspect ratio, framing, camera angle, perspective, subject identity, facial structure, body proportions, pose, clothing, object positions, background geometry, and relative scale{EXCEPT}.',
    'Do not regenerate, reinterpret, reposition, enlarge, reduce, replace, or invent any visual element beyond the requested edit.',
    'Make the smallest possible pixel-level changes necessary to achieve the requested result. Retain authentic photographic texture, natural imperfections, and the image\'s original visual character.',
    'All regions unrelated to the requested edit must remain visually unchanged. The final result should align with the original image when overlaid.',
  ].join('\n\n');
  const INTENSITY = 'EDITING INTENSITY:\nSUBTLE. Gentle refinement, noticeable only on close inspection. Use the minimum correction necessary. Avoid exaggerated contrast, smoothing, sharpening, saturation, or changes to the scene\'s character.';
  const INTENSITY_MUSCLE = ' (This applies to photographic corrections. A requested muscle change should be clearly visible, at the level its description asks for, while staying realistic. Where the body is covered, the change shows only through the shape and fit of what the subject is wearing.)';
  // Muscle edits used to bare covered areas to show the muscles. Says what stays, names no garments (named things get added).
  // Sent with every style except Plastic gloss (which has its own clothing rule): edits kept opening or removing clothes.
  const CLOTHES_LOCK = 'CLOTHING:\nKeep everything the subject is wearing exactly as in the photo and fully intact: same coverage, length, fit, color and fabric. Do not remove, open, unzip, cut, lift, roll up or shorten anything to show skin or muscles. Covered areas stay covered and bare areas stay bare. If the request above explicitly asks to change a piece of clothing, change only that piece.';
  const KEEP_COVER = 'Keep everything the subject is wearing exactly as it is: same coverage, length, fit style, color and fabric. Do not remove, shorten, cut, roll up or open anything to show the muscles. Covered areas stay covered and bare areas stay bare; under coverings, show the bigger muscles only through how the fabric sits and stretches.';
  const STRICT = [
    'STRICT EDIT CONSTRAINTS:',
    '* Use the original image as the exact base reference.',
    '* Do not crop, rotate, resize, distort, or shift the image.',
    '* Keep the subject and all background elements in the exact same position.',
    '* Maintain full compatibility with Photoshop Auto-Align Layers.',
    '* At least 50% of the original image must remain completely unchanged and pixel-consistent.',
  ].join('\n');
  // Preservation rules for "no style": only what you type changes, everything else stays as in the photo.
  // Deliberately names no objects, clothing or places (named things tend to get added).
  const KEEP_RULES = 'PRESERVATION RULES:\nChange only what the edit request above asks for. Everything else stays exactly as it is in the original photo: the person, face, body, pose, expression, colors, lighting, background and every detail. Do not add, remove or restyle anything that was not requested.\n\n' + STRICT;
  const FINAL = 'FINAL CONSTRAINT:\nLeave all unrelated regions visually unchanged.\nDo not alter the original composition, crop, framing, perspective, subject geometry{EXCEPT}, or identifying features.';
  const KEEP_BODY = "Body: keep the subject's current build exactly as it is. Do not make the subject more muscular, leaner or bigger, and do not change body shape or body fat.";
  // Chest hair choice: off = say nothing, keep = keep the existing hair, more = add more hair.
  const CHEST_HAIR_OPTS = [['off', 'Leave out'], ['keep', 'Keep as is'], ['more', 'Add more']];
  const CHEST_HAIR_KEEP = "Chest hair: keep the subject's chest and body hair, with the same pattern, density, color and direction. If a reference photo is included, match the chest hair shown in it. Do not remove, thin out or shave the hair.";
  const CHEST_HAIR_KEEP_MUSCLE = "Chest hair: keep the subject's chest and body hair and carry it over onto the edited body, with the same pattern, density, color and direction, following the new muscle contours. If a reference photo is included, match the chest hair shown in it. Do not remove, thin out or shave the hair.";
  const CHEST_HAIR_MORE = "Chest hair: add more chest hair. Make it noticeably fuller and denser than now, natural and realistic, matching the subject's existing hair color, texture and growth direction and following the contours of the chest. If a reference photo is included, match the chest hair shown in it. Keep the skin texture and lighting natural.";
  const MUSCLE_TYPES = [
    ['Subtle boost', 'Keep the same build and add a little more muscle tone and fullness overall, so the change looks like a few months of extra training.'],
    ['Lean & shredded', 'Lean and shredded: lower body fat with sharp muscle separation and strong ab and oblique definition, without making the muscles much bigger.'],
    ['Athletic', 'Athletic: a balanced, functional athlete build with moderate size, good proportions and natural definition throughout.'],
    ['V-taper', 'Classic V-taper: broader, rounder shoulders and wider lats tapering to a narrow, tight waist.'],
    ['Fitness model', 'Fitness model: full but lean muscles, rounded delts, a defined chest and defined abs, like a men\'s physique competitor on show day.'],
    ['Bodybuilder', 'Bodybuilder: noticeably bigger, fuller muscles overall, with thick chest, arms, shoulders and legs, while staying anatomically realistic.'],
    ['Thick & strong', 'Thick and strong: a dense, powerful build with thick traps, chest and arms, and less emphasis on ab definition.'],
  ];
  const MUSCLE_FOCUS = ['Chest', 'Shoulders', 'Arms', 'Abs & core', 'Back & lats', 'Legs'];

  // ---------- Make video (ZenCreator videogen tool) ----------
  // A short list of image-to-video models from the public API docs. p = credits by duration, one number per resolution in res.
  const VIDEO_MODELS = [
    { id: 'seedance_2_0_fast', label: 'Seedance 2.0 Fast', note: 'good and cheap', d: [5, 6, 8, 10, 12, 15], res: ['480p', '720p'], def: '720p', p: { 5: [6, 13], 6: [7, 15], 8: [9, 20], 10: [11, 25], 12: [13, 30], 15: [17, 37] } },
    { id: 'seedance_2_0', label: 'Seedance 2.0', note: 'smarter, a bit dearer', d: [5, 6, 8, 10, 12, 15], res: ['480p', '720p'], def: '720p', p: { 5: [7, 16], 6: [9, 19], 8: [11, 25], 10: [14, 31], 12: [17, 37], 15: [21, 46] } },
    { id: 'wan@2.7', label: 'Wan 2.7', note: 'follows the description best', d: [5, 10, 15], res: ['720p', '1080p'], def: '720p', p: { 5: [10, 15], 10: [20, 30], 15: [30, 45] } },
    { id: 'wan@2.7-nsfw', label: 'Wan 2.7 NSFW', note: 'trusted accounts only', d: [5, 10, 15], res: ['720p', '1080p'], def: '720p', p: { 5: [13, 17], 10: [26, 34], 15: [39, 51] } },
    { id: 'kling@2.6', label: 'Kling 2.6', note: 'censored, top motion', d: [5, 10], res: ['720p', '1080p'], def: '720p', audioPrice: { 5: [10, 5], 10: [20, 10] } },
    { id: 'grok@4.1', label: 'Grok 4.1', note: 'censored, always with sound', d: [6, 10], res: ['480p', '720p'], def: '720p', p: { 6: [12, 18], 10: [20, 30] } },
  ];
  function videoCost(m, d, r, audio) {
    if (m.audioPrice) { const x = m.audioPrice[d]; return x ? x[audio ? 0 : 1] : null; }
    const x = m.p[d]; const i = m.res.indexOf(r);
    return x && i >= 0 ? x[i] : null;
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
  // Second prompt style, separate from the default (muscle) prompt: the full Plastic-Gloss style transfer.
  const GLOSS_PROMPT = "MASTER PLASTIC-GLOSS STYLE TRANSFER\n\nOBJECTIVE\n\nTransform the uploaded photograph into an ultra-hyperreal image with intense, plastic-like reflectivity. This is style transfer, not scene generation.\n\nSTRICT SOURCE PRESERVATION — HIGHEST PRIORITY\n\nTreat the uploaded photograph as the authoritative source. Preserve subject identity, face, expression, skin tone, anatomy, proportions, pose, and silhouette. Keep the subject's clothing exactly as it is in the photo, adding or removing nothing. Preserve camera angle, perspective, framing, crop, aspect ratio, original dimensions, scale, composition, environment, architecture, background geometry, and all object positions.\n\nDo not crop, rotate, resize, move, distort, replace, reconstruct, or redesign any element. Limit modifications to surface reflectivity, lighting, color, contrast, and detail. Prioritize Photoshop Auto-Align compatibility and target at least 50% unchanged, pixel-consistent content wherever technically feasible. If an enhancement changes geometry or identity, omit it.\n\nSIGNATURE LIQUID-GLASS AESTHETIC — CRITICAL\n\nMake suitable existing surfaces look coated in clear, highly reflective lacquer: exaggerated gloss, smooth mirror-like light streaks, intense specular reflections, dramatic dimensionality, and premium CGI-enhanced realism. The look should be boldly plasticized, reflective, saturated, ultra-sharp, expensive, and commercially finished, not softly retouched or matte. Keep surfaces and objects recognizable; change their apparent finish, not their physical form.\n\nSKIN & BODY — IF PRESENT\n\nCreate intensely luminous, freshly oiled, almost liquid-coated skin. Add concentrated near-white specular highlights across illuminated areas, bronze-toned reflections, glossy edge highlights, and deep sculpted shadows. Emphasize existing contours and muscle separation with lighting, localized contrast, and dodge-and-burn only. Preserve pores, natural markings, facial features, and anatomical accuracy. Never invent veins, enlarge muscles, reshape the body, or alter identity.\n\nOBJECTS & ENVIRONMENT — IF PRESENT\n\nExtend coherent plastic-gloss rendering to suitable surrounding surfaces. Preserve their underlying textures, forms, locations, and construction. Do not add new objects or scenery.\n\nLIGHTING & HDR\n\nIntensify existing light direction as if photographed with powerful commercial studio strobes. Add sharp, concentrated specular points, luminous edge reflections, controlled highlight bloom, deep dense blacks, textured shadows, and strongly separated midtones. Make illuminated surfaces appear dimensional and sculpted. Avoid blown highlights, muddy blacks, halos, flatness, and displaced shadows.\n\nCOLOR & DETAIL\n\nUse rich, vivid yet recognizable original colors, refined saturation, warm luminous skin highlights, clean near-white reflections, dramatic HDR tonal separation, and crisp micro-contrast. Resolve visible pores, hairs, material texture, edges, and metallic detail. Avoid artificial sharpening artifacts, noisy texture, waxy blur, or indiscriminate smoothing.\n\n{JEWELRY}\n\nINTENSITY TARGETS\n\nPlastic-gloss 10/10; specular reflectivity 10/10; wet-look luminosity 10/10; cinematic contrast 9/10; micro-detail 9/10; color richness 9/10; CGI polish 10/10.\n\nUNIVERSAL APPLICABILITY\n\nIgnore instructions that do not apply to the submitted image. Do not introduce anything not already present. Preserve original content, form, and geometry. Keep the background intact unless explicitly instructed otherwise.\n\nFINAL RESULT\n\nDeliver an intensely reflective, liquid-glass, CGI-polished editorial photograph with vivid color, bold contrast, brilliant specular highlights, realistic details, and cohesive full-scene gloss. Preserve the original image's identity, composition, and contents. Enhance the finish; never reinvent the scene.";
  // Prompt styles. None is picked by default: what you type is sent as is. Tap a style to use it, tap it again
  // to go back to none. To add a style later, add an entry with id, label, note and text (the full prompt);
  // whatever is typed in the box is added after it as an ADDITIONAL REQUEST.
  // Jewelry sparkle (on by default, any style): diamond glisten with star glints, as in the reference photos.
  const JEWELRY_NOTE = 'JEWELRY SPARKLE — SKIP IF THERE IS NO JEWELRY\n\nIf the subject wears no jewelry, ignore this section and add nothing. Otherwise make only the existing pieces sparkle: mirror-bright metal, brilliant facets on any stones, and crisp four-point star glints sitting on the metal or stones themselves, never floating in the air, sky or background. Never add jewelry or accessories; bare wrists, ears and necks stay bare.';
  // Your "reduce image quality" prompt, word for word. The image editor has no negative prompt field, so the negatives go in as an AVOID section.
  const PHONE_PROMPT = "Transform the image to resemble an authentic, unedited, casually captured smartphone photo or selfie taken by an amateur.\n\nApply the following photographic characteristics:\n\n- Slightly soft focus and reduced fine-detail sharpness.\n- Subtle digital noise and natural sensor grain.\n- Mild JPEG compression artifacts.\n- Slightly washed-out colors and muted saturation.\n- Limited dynamic range with uneven exposure.\n- Naturally imperfect white balance.\n- Subtle highlight clipping and reduced shadow detail.\n- Ordinary, uneven indoor ambient lighting.\n- Slight loss of microcontrast and texture definition.\n- Natural smartphone camera processing.\n- Realistic, unretouched skin texture.\n- Casual, spontaneous, everyday photographic appearance.\n\nThe resulting image should resemble an ordinary personal cellphone photo rather than professional photography, a studio portrait, or an AI-generated image.\n\nStrictly preserve the original subject's facial identity, physique, pose, clothing, background, camera angle, perspective, framing, proportions, and composition.\n\nDo not crop, reposition, resize, or alter any physical elements. Modify only the photographic rendering and image quality.\n\nAuthentic amateur smartphone video frame, casual indoor recording, slightly washed-out colors, soft focus, reduced microcontrast, mild video compression artifacts, subtle sensor noise, uneven ambient lighting, limited dynamic range, imperfect exposure, natural unretouched skin, ordinary consumer-grade camera quality. No cinematic enhancement, professional retouching, or artificial sharpening. Preserve the exact original composition and subject.\n\nAVOID (negative prompt):\n\nProfessional photography, studio lighting, cinematic lighting, HDR, 4K, 8K, ultra-sharp details, professional color grading, excessive contrast, hyperrealism, artificial skin texture, beauty filters, airbrushing, excessive sharpening, DSLR photography, editorial photography, artificial bokeh, CGI, plastic skin, excessive blur, heavy grain, extreme compression artifacts.";
  // Tidies the room around the person. Names kinds of mess, not furniture or decor, because named things tend to get added.
  const CLEAN_PROMPT = "TIDY THE ROOM\n\nClean up the space around the subject so it looks freshly tidied, as if someone spent ten minutes putting things away before the photo was taken. It stays the same room in the same place.\n\nRemove loose clutter and mess: scattered items, trash, wrappers, empty containers, stray clothing, piles, cables, stains, smudges and dust. Straighten and smooth what stays, so surfaces look clear, fabrics look neat and nothing looks messy.\n\nKeep the room itself exactly as it is: same walls, floor, windows, doors, built-in features, large furniture, layout, colors, materials, lighting and time of day. Do not add anything new, do not redecorate and do not restyle the room.\n\nKeep the subject exactly as they are: same face, identity, body, pose, expression, skin, hair, clothing and everything they are holding or wearing.\n\nDo not crop, rotate, resize, zoom or shift the image. Keep the same camera angle, perspective, framing and composition. Change only the mess in the room.";
  // Your mirror-selfie prompt, word for word.
  const MIRROR_PROMPT = "Mirror Selfie to Third-Person Photograph\n\nTransform the uploaded mirror selfie into a realistic photograph that appears to have been taken by another person standing directly in front of the subject.\n\n* Remove the smartphone and naturally reposition the hand and arm into a relaxed, anatomically correct position.\n* Eliminate all visual indications that the photograph was taken through a mirror.\n* Correct mirrored text, logos, and clothing details to their proper orientation.\n* Preserve the subject’s exact facial identity, facial features, skin tone, beard, hairstyle, physique, clothing, and accessories.\n* Maintain the original body proportions, facial expression, and overall demeanor.\n* Adjust the subject’s gaze naturally toward the photographer’s camera.\n* Reconstruct any areas originally obscured by the smartphone.\n* Maintain realistic lighting, shadows, skin texture, fabric details, and photographic imperfections.\n* Adjust the camera perspective and background geometry as necessary to establish a believable third-person viewpoint.\n\nThe final image should resemble an authentic, casually captured smartphone portrait taken by another person—not a mirror selfie, professional studio portrait, or AI-generated reconstruction. Avoid excessive retouching, artificial skin smoothing, or unnecessary changes to the subject’s appearance.";
  // Added after the mirror-selfie prompt (which stays word for word): its "adjust the camera perspective" line let models re-crop, zoom in and bulk up.
  const MIRROR_FRAMING = 'FRAMING, POSE AND BUILD (these override any perspective change above):\nKeep the original framing exactly: the same crop and aspect ratio, and the same amount of the body in view. If the photo shows the subject head to toe, the result shows them head to toe. Keep the same camera distance and the same size of the subject in the frame; do not zoom in, move closer or crop tighter. Keep the same stance, leg position, posture and pose; only the arm and hand that held the phone change. Keep the exact same body size, build and muscle definition; do not make the subject bigger, leaner or more muscular. Change the perspective only as little as needed to remove the mirror look.';
  const STYLES = [
    { id: 'muscle', label: 'Muscle', note: 'Muscle: strict photo rules that keep the photo and person exactly as they are, plus the optional muscle and chest hair choices below.' },
    { id: 'clean', label: 'Clean up room', note: 'Clean up room: tidies the space around the person (clutter, trash, mess) so it looks freshly cleaned, while it stays the same room and the person stays exactly the same. Anything you type is added as an extra request, e.g. "also clear the nightstand".', text: CLEAN_PROMPT },
    { id: 'mirror', label: 'Mirror selfie → photo', note: 'Mirror selfie → photo: turns a mirror selfie into a photo that looks taken by someone standing in front of you (phone removed, arm relaxed, text un-mirrored, eyes to the camera), keeping your face, body and clothes. Anything you type is added as an extra request.', text: MIRROR_PROMPT },
    { id: 'gloss', label: 'Plastic gloss', note: 'Plastic gloss: liquid-glass, wet-look, high-gloss finish while keeping the photo, person and pose exactly as they are. Anything you type is added to it as an extra request.', text: GLOSS_PROMPT },
  ];
  const styleOf = (id) => STYLES.find((x) => x.id === id) || null;
  // Sub-presets: extras that can ride along with a main style. Each one changes only its own part;
  // the main style's "keep everything else" rules are loosened just enough to allow it (see builtPrompt).
  const ADDON_TEXT = {
    clean: 'ROOM CLEAN-UP (also requested):\nTidy the space around the subject: remove loose clutter, trash, wrappers, empty containers, stray clothing, piles, cables, stains, smudges and dust, and straighten what stays so surfaces look clear and fabrics look neat. Keep the room itself as it is: same walls, floor, windows, doors, large furniture, layout, colors, materials and lighting. Add nothing new and do not redecorate.',
    phone: 'PHOTO LOOK (also requested):\nRender the whole finished image like an ordinary, unedited smartphone photo: slightly soft focus, subtle sensor noise and grain, mild JPEG compression, slightly muted colors, limited dynamic range, imperfect white balance and natural, unretouched skin. Avoid studio lighting, HDR, ultra-sharp detail, professional color grading, airbrushing, beauty filters, plastic skin and a CGI look.',
  };
  ADDON_TEXT.improve = 'PHOTO QUALITY (also requested):\nImprove the photo quality while keeping it natural and true to the original: sharper focus and finer detail, cleaner noise, balanced exposure and white balance, natural colors and realistic skin texture with visible pores. No airbrushing, plastic skin, over-sharpening, HDR look or added glow; it must still look like a real photograph, not CGI.';
  ADDON_TEXT.keepq = 'PHOTO QUALITY:\nKeep the image quality exactly as in the original photo: the same sharpness, detail, noise and grain, compression, colors, saturation, contrast, exposure and white balance. Do not enhance, sharpen, smooth, denoise or degrade the image.';
  const ADDON_LABEL = { clean: 'Clean up room' };
  const ADDONS_FOR = { muscle: ['clean'] };
  // Photo quality: one choice for every style except Plastic gloss (which sets its own look). "Keep" is the default.
  const QUALITY_OPTS = [['reduce', 'Reduce'], ['keep', 'Keep as is'], ['improve', 'Improve']];
  const QUALITY_KEY = { reduce: 'phone', keep: 'keepq', improve: 'improve' };
  const qualityApplies = () => settings.style !== 'gloss';
  const qualityAddon = () => (qualityApplies() ? QUALITY_KEY[settings.quality] || 'keepq' : null);
  const addonsOn = () => [...(ADDONS_FOR[settings.style] || []).filter((a) => (settings.addons || []).includes(a)), ...(settings.style && qualityAddon() ? [qualityAddon()] : [])];
  const IMPROVE_REQ = 'Improve the quality of this photo while keeping it natural and true to the original: sharper focus and finer detail, cleaner noise, balanced exposure and white balance, natural colors and realistic skin texture with visible pores. No airbrushing, plastic skin, over-sharpening, HDR look or added glow; it must still look like a real photograph, not CGI.';
  const DEFAULTS = { model: 'SEEDREAM_5_PRO', tier: '1K', count: 1, ratio: 'auto', batch: false, v: 3, strict: true, muscleType: '', muscleFocus: [], muscleStrength: 100, chestHair: 'off', style: '', keepRules: true, addons: [], quality: 'keep' };
  const stored = lsGet(LS.settings, {});
  // v2: new defaults (1K, one result at a time). Applied once over older saved settings.
  if ((stored.v || 1) < 2) Object.assign(stored, { tier: '1K', count: 1, batch: false, v: 2 });
  // 1.27: the chest hair line is off by default now (naming the chest nudged models to bare it).
  if (stored.v < 3) { if (stored.chestHair === 'keep') stored.chestHair = 'off'; stored.v = 3; }
  const settings = Object.assign({}, DEFAULTS, stored);
  if (settings.style === 'phone') { settings.style = ''; settings.quality = 'reduce'; }
  if (!['reduce', 'keep', 'improve'].includes(settings.quality)) settings.quality = 'keep';
  if (settings.model === 'BACKGROUND_REMOVER') settings.model = DEFAULTS.model; // not usable through the API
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

  // ---------- cutouts (photos with a transparent background) ----------
  // Image models read only the colour pixels of a PNG and ignore transparency, so a cutout's hidden
  // original background (still stored under the transparent area) comes back. Cutouts are flattened
  // onto plain white before upload, and the prompt says to keep that background plain.
  const CUTOUT_NOTE = 'CUTOUT BACKGROUND\n\nThe subject is on a plain white background. Keep it plain, empty white.';
  async function prepFile(f) {
    // JPEG has no transparency. Everything else is decoded and checked (iOS can hand over files with no type).
    if (/jpe?g/i.test(f.type || '')) return { file: f, cutout: false };
    const bmp = await createImageBitmap(f);
    // iPhone Safari can't draw canvases over about 16 megapixels (big iPhone photos are 24–48 MP),
    // so large photos are scaled down to 12 MP for the check and the flattened copy.
    const k = Math.min(1, Math.sqrt(12e6 / (bmp.width * bmp.height)));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let clear = 0, n = 0;
    const step = Math.max(1, Math.floor(d.length / 4 / 200000)) * 4;
    for (let i = 3; i < d.length; i += step) { n++; if (d[i] < 250) clear++; }
    if (clear / n < 0.01) return { file: f, cutout: false };
    g.globalCompositeOperation = 'destination-over';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    const blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('flatten failed'))), 'image/png'));
    const name = (f.name || 'image').replace(/\.[^.]+$/, '') + '-white.png';
    return { file: new File([blob], name, { type: 'image/png' }), cutout: true };
  }
  // A photo already on ZenCreator (for example a background-removal result picked with "Edit this result")
  // is checked once too. If it is transparent, a flattened copy is uploaded and used instead.
  async function checkAsset(it) {
    try {
      const u = await assetUrls(it.id);
      let blob = null;
      for (const src of [u.full, u.preview]) {
        if (!src || blob) continue;
        try { blob = await fetchBlob(src); } catch (e) { /* try the next link */ }
      }
      if (!blob) { it.unchecked = true; return; }
      const r = await prepFile(new File([blob], 'photo.png', { type: blob.type || 'image/png' }));
      if (!r.cutout) return;
      const orig = it.id;
      it.id = await uploadAsset(r.file);
      setMask(it.id, orig);
      it.cutout = true;
      it.mask = URL.createObjectURL(blob);
    } catch (e) { /* leave it as it is */ } finally { it.checked = true; }
  }
  // Which original (transparent) asset belongs to each flattened upload, so "Transparent PNG" also works
  // after a reload and from History. Kept for the last 200 cutouts.
  function setMask(flatId, maskId) {
    const m = lsGet(LS.masks, {});
    delete m[flatId]; m[flatId] = maskId;
    const keys = Object.keys(m); if (keys.length > 200) keys.slice(0, keys.length - 200).forEach((k) => delete m[k]);
    lsSet(LS.masks, m);
  }
  const maskIdFor = (flatId) => (flatId && lsGet(LS.masks, {})[flatId]) || null;
  async function maskUrlFor(flatId) {
    const id = maskIdFor(flatId);
    if (!id) return null;
    const u = await assetUrls(id).catch(() => ({}));
    return u.full || null;
  }
  // Put the cutout's own transparency back onto a result (same framing, scaled to the result's size).
  async function reapplyMask(resultUrl, maskUrl) {
    const [r, m] = await Promise.all([fetchBlob(resultUrl), fetchBlob(maskUrl)].map((p) => p.then((x) => createImageBitmap(x))));
    const c = document.createElement('canvas');
    c.width = r.width; c.height = r.height;
    const g = c.getContext('2d');
    g.drawImage(r, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m, 0, 0, r.width, r.height);
    return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not build image'))), 'image/png'));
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
  main{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:14px 14px calc(24px + env(safe-area-inset-bottom))}
  .wrap{width:100%;min-width:0;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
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
  .thumb{position:relative;width:84px;height:84px;border-radius:10px;overflow:hidden;background:#2a2c35 repeating-conic-gradient(#3a3d48 0 25%,#2a2c35 0 50%) 0 0/12px 12px}
  .thumb img{width:100%;height:100%;object-fit:cover;display:block}
  .thumb .x{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:14px;line-height:24px;padding:0}
  .thumb .badge{position:absolute;left:3px;bottom:3px;font-size:10px;background:rgba(0,0,0,.7);border-radius:6px;padding:1px 5px}
  textarea,input,select{font:inherit;font-size:16px;color:#ececf1;background:#14151b;border:1px solid #30333e;border-radius:10px;padding:10px 12px;width:100%}
  textarea{min-height:96px;resize:vertical}
  label.f{display:flex;flex-direction:column;gap:5px;font-size:12px;color:#9a9caa;font-weight:600;text-transform:uppercase;letter-spacing:.03em}
  .chips{display:flex;gap:6px;flex-wrap:wrap}
  .chip{background:#1b1d25;border:1px solid #2c2f3a;color:#cfd0da;border-radius:999px;padding:6px 11px;font-size:13px}
  .chip.on{background:#3b2f6b;border-color:#7c6cf0;color:#fff}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .muted{color:#8d8f9c;font-size:13px}
  .err{background:#3a1620;border:1px solid #6b2333;color:#ffc9d3;border-radius:10px;padding:10px 12px;font-size:14px}
  .ok{background:#13281e;border:1px solid #1f5137;color:#bff0d3;border-radius:10px;padding:10px 12px;font-size:14px}
  details summary{cursor:pointer;color:#b5b7c4;font-weight:600;padding:4px 0}
  .job{background:#14151b;border:1px solid #262833;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px}
  .spin{display:inline-block;width:14px;height:14px;border:2px solid #555;border-top-color:#b14cff;border-radius:50%;animation:s 0.8s linear infinite;vertical-align:-2px;margin-right:6px}
  @keyframes s{to{transform:rotate(360deg)}}
  .ba{position:relative;width:100%;border-radius:12px;overflow:hidden;cursor:ew-resize;-webkit-user-select:none;-webkit-touch-callout:none;background:#2a2c35 repeating-conic-gradient(#3a3d48 0 25%,#2a2c35 0 50%) 0 0/20px 20px;user-select:none;touch-action:pan-y}
  .ba img{display:block;width:100%;height:auto;max-height:62vh;object-fit:contain;pointer-events:none;-webkit-user-drag:none}
  .ba .before{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;max-height:none;background:#2a2c35 repeating-conic-gradient(#3a3d48 0 25%,#2a2c35 0 50%) 0 0/20px 20px}
  .ba .line{position:absolute;top:0;bottom:0;left:0;width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 6px rgba(0,0,0,.6);pointer-events:none;will-change:transform}
  .ba .knob{position:absolute;top:50%;left:-17px;width:36px;height:36px;margin-top:-18px;border-radius:50%;background:#fff;color:#222;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 6px rgba(0,0,0,.5)}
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
  /* Light minimal look (1.19.0) */
  .root{background:#fafafa;color:#111;font:15px/1.45 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,sans-serif}
  header{border-bottom:0;padding:14px 18px}
  header .title{font-weight:600;font-size:15px;letter-spacing:-.01em}
  .credits{background:none;color:#777;padding:0;font-size:13px}
  .tabs{padding:0 18px;gap:20px;border-bottom:1px solid #ececec}
  .tab{flex:0 0 auto;max-width:none;padding:10px 0;color:#999;font-weight:500;border-bottom-width:1px}
  .tab.on{color:#111;border-color:#111}
  main{padding:20px 18px calc(32px + env(safe-area-inset-bottom))}
  .wrap{gap:22px}
  .btn{background:#fff;border:1px solid #e3e3e3;border-radius:8px;color:#222;font-weight:500}
  .btn:hover{background:#f3f3f3}
  .btn.primary{background:#111;color:#fff;border:0;border-radius:10px;font-weight:600;font-size:15px}
  .btn.ghost{background:none;border-color:transparent;color:#777}
  .drop{background:#fff;border:1px dashed #d9d9d9;border-radius:12px;color:#999}
  .drop.over{border-color:#111}
  .thumb{border-radius:8px;background:#eee repeating-conic-gradient(#ddd 0 25%,#eee 0 50%) 0 0/12px 12px}
  textarea,input,select{background:#fff;border:1px solid #e3e3e3;border-radius:10px;color:#111}
  textarea:focus,input:focus,select:focus{outline:none;border-color:#111}
  label.f{text-transform:none;letter-spacing:0;font-weight:500;color:#888;font-size:13px}
  .chip{background:#fff;border:1px solid #e3e3e3;color:#444;border-radius:999px;padding:6px 12px}
  .chip.on{background:#111;border-color:#111;color:#fff}
  .muted{color:#888}
  details summary{color:#666;font-weight:500}
  .job{background:#fff;border:1px solid #ececec;border-radius:12px}
  .spin{border-color:#ddd;border-top-color:#111}
  .hist button{background:#f0f0f0;border-radius:8px}
  .outs img.on{border-color:#111}
  .sheet .card{background:#fff}
  .prompt{background:#f5f5f5;color:#111}
  .err{background:#fff1f2;border-color:#fecdd3;color:#9f1239}
  .ok{background:#f0fdf4;border-color:#bbf7d0;color:#166534}
  .fab{background:#111;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.2)}
  input[type=checkbox]{accent-color:#111;width:auto}
  a{color:#111}
  .ba,.ba .before{background:#eee repeating-conic-gradient(#ddd 0 25%,#eee 0 50%) 0 0/20px 20px}
  .ba .lbl{color:#fff}
  .thumb .x,.thumb .badge{color:#fff}
  .more{border-top:1px solid #ececec;border-bottom:1px solid #ececec;padding:6px 0;min-width:0;max-width:100%;overflow:hidden}
  .more[open]{padding-bottom:12px}
  .more summary{display:block;list-style:none;color:#222;padding:8px 0;min-width:0}
  .more summary::-webkit-details-marker{display:none}
  .more .sr{display:flex;align-items:center;gap:8px;min-width:0;width:100%}
  .more .sr::after{content:'+';margin-left:auto;color:#999;font-weight:400;font-size:18px;flex:none}
  .more[open] .sr::after{content:'\\2212'}
  main .wrap > *{max-width:100%}
  .job{min-width:0;overflow:hidden}
  .more summary b{white-space:nowrap;flex:none;font-weight:600}
  .more .sum{flex:1 1 0;color:#999;font-weight:400;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .chip.add{border-style:dashed;color:#777;background:none}
  .chip.del{border-color:#fecdd3;color:#9f1239}
  .swapGrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .swapSlot{padding:12px;min-height:170px;display:flex;align-items:center;justify-content:center}
  .swapSlot .thumb{width:100%}
  .viewer .btn,.zbar .btn{background:rgba(40,40,40,.85);color:#fff;border-color:rgba(255,255,255,.22)}
  .zbar .btn.on{background:#fff;color:#111;border-color:#fff}
  .viewer .zpct{color:#eee}
  .more .in{display:flex;flex-direction:column;gap:8px;padding-top:4px}
  `;

  // ---------- mount ----------
  const host = h('div', { id: 'zcse-host' });
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.append(h('style', { text: CSS }));
  const fab = h('button', { class: 'fab', onclick: () => { try { sessionStorage.removeItem('zcse.stayOnSite'); } catch (e) {} open(true); }, text: '✦ Simple editor' });
  const root = h('div', { class: 'root' });
  shadow.append(fab, root);

  let tab = 'edit';
  const titleText = document.createTextNode('Image Editor');
  const title = h('div', { class: 'title' }, titleText, h('span', { style: 'font-weight:400;font-size:12px;color:#999;margin-left:6px', text: 'v' + VERSION }));
  const credits = h('span', { class: 'credits', hidden: true });
  const tabEdit = h('button', { class: 'tab on', text: 'Edit', onclick: () => setTab('edit') });
  const tabSwap = h('button', { class: 'tab', text: 'Face swap', onclick: () => setTab('swap') });
  const tabHist = h('button', { class: 'tab', text: 'History', onclick: () => setTab('history') });
  const btnSettings = h('button', { class: 'btn ghost sm', title: 'Settings', 'aria-label': 'Settings', text: '⚙︎', onclick: () => showSettings() });
  const btnSite = h('button', { class: 'btn sm', text: 'Full site', title: 'Back to the normal ZenCreator site', onclick: () => { try { sessionStorage.setItem('zcse.stayOnSite', '1'); } catch (e) {} open(false); } });
  root.append(
    h('header', null, title, credits, btnSettings, btnSite),
    h('div', { class: 'tabs' }, tabEdit, tabSwap, tabHist),
  );
  const main = h('main');
  root.append(main);
  const editView = h('div', { class: 'wrap' });
  const histView = h('div', { class: 'wrap', hidden: true });
  const swapView = h('div', { class: 'wrap', hidden: true });
  main.append(editView, swapView, histView);

  function setTab(t) {
    tab = t;
    tabEdit.classList.toggle('on', t === 'edit');
    tabHist.classList.toggle('on', t === 'history');
    tabSwap.classList.toggle('on', t === 'swap');
    editView.hidden = t !== 'edit';
    swapView.hidden = t !== 'swap';
    histView.hidden = t !== 'history';
    if (t === 'edit' || t === 'swap') titleText.textContent = t === 'swap' ? 'Face Swap' : 'Image Editor';
    if (t === 'history') { const want = titleText.textContent === 'Face Swap' ? 'swap' : 'edit'; if (hist.kind !== want) { hist.kind = want; hist.loaded = false; renderHistKind(); } }
    if (t === 'history' && !hist.loaded) loadHistory(true);
    main.scrollTop = 0;
  }

  // Opens by itself only on the home page or the Image Editor, and not again in this tab after "Full site".
  const swapPage = () => /face[-_]?swap/i.test(location.pathname);
  const editorPage = () => location.pathname === '/' || /image[-_]?edit/i.test(location.pathname) || swapPage();
  const shouldAutoOpen = () => lsGet(LS.autoOpen, true) && editorPage() && !sessionStorage.getItem('zcse.stayOnSite');
  function open(on) {
    root.hidden = !on;
    fab.hidden = on;
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on) refreshBalance();
  }

  // ---------- Edit view ----------
  // inputs: [{kind:'file', file, url} | {kind:'asset', id, url}]
  let inputs = [];
  let sparkleOn = false;
  const sparkleOff = () => { sparkleOn = false; if (typeof chkSparkle !== 'undefined') chkSparkle.checked = false; };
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

  // Photos kept from the last edit (or restored after a reload) are replaced, not added to, when you
  // pick a new photo. Otherwise the old photo would silently ride along as the base of the next edit.
  function dropKept() {
    if (inputs.length && inputs.every((it) => it.kept)) {
      inputs.forEach((it) => { if (it.kind === 'file') URL.revokeObjectURL(it.url); });
      inputs = [];
    }
  }
  function addFiles(list) {
    sparkleOff();
    dropKept();
    for (const f of [...list]) {
      if (!f.type.startsWith('image/')) continue;
      const it = { kind: 'file', file: f, url: URL.createObjectURL(f) };
      it.prep = prepFile(f).catch(() => { it.unchecked = true; return { file: f, cutout: false }; }).then((r) => { it.cutout = r.cutout; it.sendFile = r.file; renderThumbs(); return r; });
      inputs.push(it);
    }
    renderThumbs();
  }
  function addAsset(id, url) {
    sparkleOff();
    inputs.push({ kind: 'asset', id, url });
    renderThumbs();
  }
  function renderThumbs() {
    thumbs.textContent = '';
    dropText.hidden = inputs.length > 0;
    inputs.forEach((it, i) => {
      thumbs.append(h('div', { class: 'thumb' },
        h('img', { src: it.url, alt: '' }),
        it.cutout ? h('span', { class: 'badge', style: 'right:3px;left:auto', text: 'cutout' }) : null,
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
  // Quick chips fill the box. Remove background stays highlighted while it's on; tap it again to turn it off.
  const chipBtns = QUICK.map(([lbl, text]) => h('button', { class: 'chip', text: lbl, onclick: () => {
    if (text === BG_TEXT && bgMode()) prompt.value = '';
    else prompt.value = text;
    updateGo(); prompt.focus();
  } }));
  const chips = h('div', { class: 'chips' }, chipBtns);
  const bgNote = h('div', { class: 'ok', hidden: true });

  // ---------- saved prompts ----------
  // A saved prompt keeps your words plus the prompt style and its choices, and a hand-edited full prompt if there is one.
  const PRESET_KEYS = ['style', 'muscleType', 'muscleFocus', 'muscleStrength', 'chestHair', 'strict', 'keepRules', 'addons', 'quality'];
  let savedEdit = false;
  const savedChips = h('div', { class: 'chips' });
  const savedBox = h('div', { class: 'wrap', style: 'gap:6px' }, h('div', { class: 'muted', text: 'Saved prompts' }), savedChips);
  const getSaved = () => { const v = lsGet(LS.saved, []); return Array.isArray(v) ? v : []; };
  function applySaved(sp) {
    prompt.value = sp.text || '';
    PRESET_KEYS.forEach((k) => { if (k in (sp.settings || {})) settings[k] = (k === 'muscleFocus' || k === 'addons') ? (sp.settings[k] || []).slice() : sp.settings[k]; });
    saveSettings();
    customFull = sp.full != null ? sp.full : null;
    chkStrict.checked = settings.strict !== false;
    chkKeep.checked = settings.keepRules !== false;
    renderMuscle(); renderHair(); renderStyle(); updateGo();
  }
  function saveCurrent() {
    const text = prompt.value.trim();
    if (!text && !settings.style && customFull == null) { showMsg(editMsg, 'Type a prompt or pick a style first, then save it.'); return; }
    const suggest = (text || (styleOf(settings.style) || {}).label || 'My prompt').slice(0, 28);
    const name = (window.prompt('Name this prompt', suggest) || '').trim();
    if (!name) return;
    const st = {}; PRESET_KEYS.forEach((k) => { st[k] = (k === 'muscleFocus' || k === 'addons') ? (settings[k] || []).slice() : settings[k]; });
    const list = getSaved().filter((x) => x.name !== name);
    list.push({ name, text, settings: st, full: customFull != null ? customFull : null, at: Date.now() });
    lsSet(LS.saved, list); renderSaved();
  }
  function renderSaved() {
    const list = getSaved();
    if (!list.length) savedEdit = false;
    savedChips.textContent = '';
    list.forEach((sp) => {
      const b = h('button', { class: 'chip' + (savedEdit ? ' del' : ''), text: (savedEdit ? '× ' : '') + sp.name, title: sp.text || '', onclick: () => {
        if (savedEdit) { if (window.confirm('Delete "' + sp.name + '"?')) { lsSet(LS.saved, getSaved().filter((x) => x.name !== sp.name)); renderSaved(); } return; }
        applySaved(sp);
      } });
      savedChips.append(b);
    });
    if (!savedEdit) savedChips.append(h('button', { class: 'chip add', text: '＋ Save current', onclick: saveCurrent }));
    if (list.length) savedChips.append(h('button', { class: 'chip add', text: savedEdit ? 'Done' : 'Edit', onclick: () => { savedEdit = !savedEdit; renderSaved(); } }));
  }


  // Default prompt switch + musculature presets
  const chkStrict = h('input', { type: 'checkbox', style: 'width:auto', onchange: () => { settings.strict = chkStrict.checked; saveSettings(); updateGo(); } });
  chkStrict.checked = settings.strict !== false;
  const typeChips = h('div', { class: 'chips' });
  const strengthVal = h('b', { style: 'min-width:44px;text-align:right' });
  const strengthIn = h('input', { type: 'range', min: '50', max: '100', step: '1', style: 'flex:1;padding:0;border:0;accent-color:#111', oninput: () => { settings.muscleStrength = +strengthIn.value; strengthVal.textContent = strengthIn.value + '%'; saveSettings(); updateGo(); } });
  const strengthRow = h('div', { class: 'wrap', style: 'gap:4px' },
    h('div', { class: 'row', style: 'flex-wrap:nowrap' }, h('span', { class: 'muted', text: 'Strength' }), strengthIn, strengthVal),
    h('div', { class: 'muted', style: 'font-size:12px', text: '100% is exactly the build. Lower keeps the muscle but eases off, e.g. 87% is the day after a calorie surplus.' }));
  const focusChips = h('div', { class: 'chips' });
  function renderMuscle() {
    typeChips.textContent = ''; focusChips.textContent = '';
    strengthIn.value = String(settings.muscleStrength || 100); strengthVal.textContent = (settings.muscleStrength || 100) + '%';
    strengthRow.hidden = !settings.muscleType;
    MUSCLE_TYPES.forEach(([lbl]) => typeChips.append(h('button', { class: 'chip' + (settings.muscleType === lbl ? ' on' : ''), text: lbl, onclick: () => {
      settings.muscleType = settings.muscleType === lbl ? '' : lbl; saveSettings(); renderMuscle(); updateGo();
    } })));
    MUSCLE_FOCUS.forEach((lbl) => focusChips.append(h('button', { class: 'chip' + (settings.muscleFocus.includes(lbl) ? ' on' : ''), text: lbl, onclick: () => {
      const f = settings.muscleFocus; const i = f.indexOf(lbl); if (i >= 0) f.splice(i, 1); else f.push(lbl);
      saveSettings(); renderMuscle(); updateGo();
    } })));
  }
  if (!Array.isArray(settings.muscleFocus)) settings.muscleFocus = [];
  if (!CHEST_HAIR_OPTS.some((o) => o[0] === settings.chestHair)) settings.chestHair = 'keep';
  renderMuscle();
  const hairChips = h('div', { class: 'chips' });
  function renderHair() {
    hairChips.textContent = '';
    CHEST_HAIR_OPTS.forEach(([v, lbl]) => hairChips.append(h('button', { class: 'chip' + (settings.chestHair === v ? ' on' : ''), text: lbl, onclick: () => {
      settings.chestHair = v; saveSettings(); renderHair(); updateGo();
    } })));
  }
  renderHair();

  // Prompt style: none (start from scratch), Muscle, Plastic gloss, or any style added to STYLES later.
  // The muscle and chest hair options show only while Muscle is picked.
  if (settings.style === 'default') settings.style = ''; // older versions always used the muscle prompt
  if (settings.style && !styleOf(settings.style)) settings.style = '';
  const chkKeep = h('input', { type: 'checkbox', style: 'width:auto', onchange: () => { settings.keepRules = chkKeep.checked; saveSettings(); renderStyle(); updateGo(); } });
  chkKeep.checked = settings.keepRules !== false;
  const keepRow = h('label', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' }, chkKeep, h('span', { style: 'flex:1;min-width:0' }, h('b', { text: 'Strict preservation rules' }), h('span', { class: 'muted', text: ' · keep everything as in the photo except what you ask for (Strict Edit Constraints). Turn off for a blank slate.' })));
  const styleChips = h('div', { class: 'chips' });
  const styleNote = h('div', { class: 'muted' });
  const addonChips = h('div', { class: 'chips' });
  const addonRow = h('div', { class: 'wrap', style: 'gap:6px' }, h('div', { class: 'muted', text: 'Add to it (optional)' }), addonChips);
  const qualityChips = h('div', { class: 'chips' });
  const qualityRow = h('div', { class: 'wrap', style: 'gap:6px' }, h('div', { class: 'muted', text: 'Photo quality' }), qualityChips);
  function renderStyle() {
    styleChips.textContent = '';
    STYLES.forEach((st) => styleChips.append(h('button', { class: 'chip' + (settings.style === st.id ? ' on' : ''), text: st.label, onclick: () => {
      settings.style = settings.style === st.id ? '' : st.id; settings.addons = []; saveSettings(); renderStyle(); updateGo();
    } })));
    const st = styleOf(settings.style);
    const can = ADDONS_FOR[settings.style] || [];
    if (!Array.isArray(settings.addons)) settings.addons = [];
    addonRow.hidden = !can.length;
    addonChips.textContent = '';
    can.forEach((a) => addonChips.append(h('button', { class: 'chip' + (settings.addons.includes(a) ? ' on' : ''), text: '+ ' + ADDON_LABEL[a], onclick: () => {
      const i = settings.addons.indexOf(a); if (i >= 0) settings.addons.splice(i, 1); else settings.addons.push(a);
      saveSettings(); renderStyle(); updateGo();
    } })));
    qualityRow.hidden = !qualityApplies();
    qualityChips.textContent = '';
    QUALITY_OPTS.forEach(([q, l]) => qualityChips.append(h('button', { class: 'chip' + (settings.quality === q ? ' on' : ''), text: l, onclick: () => { settings.quality = q; saveSettings(); renderStyle(); updateGo(); } })));
    defaultBits.forEach((n) => { n.hidden = settings.style !== 'muscle'; });
    if (!settings.muscleType) strengthRow.hidden = true;
    keepRow.hidden = !!settings.style;
    styleNote.textContent = st ? st.note + ' Tap it again for none.' : (settings.keepRules !== false ? 'None picked: your words plus the preservation rules below are sent.' : 'None picked: only what you type is sent, nothing added.') + ' Pick a style to build on.';
  }

  // The full prompt can be edited by hand. Once edited, that text is sent as is until you undo it.
  let customFull = null;
  const fullPrompt = h('textarea', { style: 'margin-top:8px;min-height:220px;font-size:14px', spellcheck: 'false', oninput: () => { customFull = fullPrompt.value; updateGo(); } });
  const customNote = h('div', { class: 'ok', hidden: true },
    'You edited the full prompt, so it is sent exactly as written and the choices above are ignored. ',
    h('button', { class: 'btn sm', text: 'Undo my changes', onclick: () => { customFull = null; updateGo(); } }));
  const promptDetails = h('details', null, h('summary', { text: 'See or edit the full prompt that will be sent' }), customNote, fullPrompt);
  const defaultBits = [
    h('label', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' }, chkStrict, h('span', { style: 'flex:1;min-width:0' }, h('b', { text: 'Strict photo rules' }), h('span', { class: 'muted', text: ' · body stays the same unless you pick a muscle option' }))),
    h('div', { class: 'muted', text: 'Muscle type (optional, makes the subject more muscular)' }), typeChips, strengthRow,
    h('div', { class: 'muted', text: 'Focus on (optional)' }), focusChips,
    h('div', { class: 'muted', text: 'Chest hair' }), hairChips];
  // Off by default and turned off again for every new photo: any jewelry wording makes the model add
  // jewelry to photos that have none, so the text is only sent when you switch this on for a photo with jewelry.
  const chkSparkle = h('input', { type: 'checkbox', style: 'width:auto', onchange: () => { sparkleOn = chkSparkle.checked; updateGo(); } });
  // Style options fold away behind one tap; the summary line shows what is switched on.
  const moreName = h('b'); const moreSum = h('span', { class: 'sum' });
  const moreBox = h('details', { class: 'more' }, h('summary', null, h('div', { class: 'sr' }, moreName, moreSum)),
    h('div', { class: 'in' }, styleNote, keepRow,
      h('label', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' }, chkSparkle, h('span', { style: 'flex:1;min-width:0' }, h('b', { text: 'Jewelry sparkle' }), h('span', { class: 'muted', text: ' · turn on only when this photo has jewelry. Turns off for each new photo.' }))),
      ...defaultBits));
  function renderMore() {
    const m = settings.style === 'muscle';
    moreName.textContent = m ? 'Muscle & chest hair' : settings.style === 'gloss' ? 'Gloss options' : (settings.style === 'clean' || settings.style === 'mirror') ? 'Options' : 'Preservation';
    const on = [];
    if (m) {
      if (settings.muscleType) on.push(settings.muscleType + ((settings.muscleStrength || 100) < 100 ? ' ' + settings.muscleStrength + '%' : ''));
      settings.muscleFocus.forEach((f) => on.push(f));
      const hc = CHEST_HAIR_OPTS.find((x) => x[0] === settings.chestHair);
      if (hc && settings.chestHair !== 'off') on.push('Chest hair: ' + hc[1].toLowerCase());
      if (!settings.muscleType && !settings.muscleFocus.length && settings.strict !== false) on.push('Body unchanged');
    } else if (!settings.style) on.push(settings.keepRules !== false ? 'Strict rules on' : 'Blank slate');
    addonsOn().forEach((a) => { if (ADDON_LABEL[a]) on.push('+ ' + ADDON_LABEL[a]); });
    if (qualityApplies() && settings.quality !== 'keep') on.push(settings.quality === 'reduce' ? 'Quality: reduce' : 'Quality: improve');
    if (sparkleOn) on.push('Sparkle');
    moreSum.textContent = on.length ? on.join(' · ') : 'Nothing extra';
  }
  const muscleBox = h('div', { class: 'wrap', style: 'gap:10px' },
    h('div', { class: 'muted', text: 'Prompt style (optional)' }), styleChips, addonRow, qualityRow, moreBox,
    promptDetails);
  renderStyle();
  const hasMuscle = () => !!(MUSCLE_TYPES.find((x) => x[0] === settings.muscleType) || settings.muscleFocus.length);
  // Strength slider for the muscle build: 100% is exactly the look described; lower keeps the muscle but eases off.
  function strengthText() {
    const v = Math.max(50, Math.min(100, Math.round(+settings.muscleStrength || 100)));
    if (v >= 97) return '';
    let how;
    if (v >= 85) how = 'the same muscle size and shape, but a little less lean and conditioned, like the day after eating in a calorie surplus: slightly softer definition, less vascularity and a touch fuller';
    else if (v >= 70) how = 'the same shape with somewhat less size, noticeably softer definition and a fuller, off-season look';
    else how = 'a light version: roughly half the change, with natural, soft definition';
    return ' Apply this build at about ' + v + '% strength: ' + how + '.';
  }
  function muscleLines() {
    const parts = [];
    const t = MUSCLE_TYPES.find((x) => x[0] === settings.muscleType);
    const focus = settings.muscleFocus.length ? ' Focus the change on: ' + settings.muscleFocus.join(', ').toLowerCase() + '.' : '';
    const muscle = hasMuscle();
    if (muscle) parts.push('Muscle edit: Make the subject more muscular. ' + (t ? t[1] : 'Keep it natural and realistic.') + strengthText() + focus + ' ' + KEEP_COVER);
    if (settings.chestHair === 'more') parts.push(CHEST_HAIR_MORE);
    else if (settings.chestHair === 'keep' && (muscle || settings.strict)) parts.push(muscle ? CHEST_HAIR_KEEP_MUSCLE : CHEST_HAIR_KEEP);
    if (!muscle && settings.strict) parts.push(KEEP_BODY);
    parts.push(CLOTHES_LOCK);
    return parts;
  }
  // Background removal: the Remove background chip, or the Background remover model picked in Options.
  const BG_SHORT = /^(please )?(remove|delete|erase|cut out|take out)( the)? (background|bg)[.!]?$/i;
  const bgMode = () => { const t = prompt.value.trim(); return t === BG_TEXT || BG_OLD.includes(t) || BG_SHORT.test(t); };
  const effModel = () => (bgMode() ? BG_MODEL : settings.model);
  const effTier = () => (bgMode() ? (['1K', '1.5K', '2K'].includes(settings.tier) ? settings.tier : '1K') : settings.tier);
  function builtPrompt() {
    const typed = prompt.value.trim();
    if (bgMode()) return BG_TEXT;
    if (!settings.style) {
      if (settings.quality === 'reduce') return PHONE_PROMPT + '\n\n' + CLOTHES_LOCK + (typed ? '\n\nADDITIONAL REQUEST\n\n' + typed : '');
      if (settings.quality === 'improve') { const r = IMPROVE_REQ + (typed ? '\n\n' + typed : ''); return settings.keepRules !== false ? 'EDIT REQUEST:\n' + r + '\n\n' + KEEP_RULES + '\n\n' + CLOTHES_LOCK : r; }
      return typed && settings.keepRules !== false ? 'EDIT REQUEST:\n' + typed + '\n\n' + KEEP_RULES + '\n\n' + ADDON_TEXT.keepq + '\n\n' + CLOTHES_LOCK : typed;
    }
    const st = styleOf(settings.style);
    if (st && st.text) {
      const ad = addonsOn();
      let t = st.text.replace('{JEWELRY}\n\n', sparkleOn && !bgMode() ? JEWELRY_NOTE + '\n\n' : '');
      // Loosen the main style's lock just enough for the extras.
      if ((ad.includes('phone') || ad.includes('improve')) && settings.style === 'clean') t = t.replace('Change only the mess in the room.', 'Change only the mess in the room and the photo quality described below.');
      if (ad.includes('clean') && settings.style === 'phone') t = t.replace('Do not crop, reposition, resize, or alter any physical elements. Modify only the photographic rendering and image quality.', 'Do not crop, reposition or resize anything. Apart from the room clean-up described below, do not alter any physical elements; otherwise modify only the photographic rendering and image quality.');
      const extra = [settings.style === 'mirror' ? MIRROR_FRAMING : '', ...ad.map((a) => ADDON_TEXT[a]), settings.style !== 'gloss' ? CLOTHES_LOCK : ''].filter(Boolean).join('\n\n');
      if (extra) { const k = t.indexOf('\n\nAVOID (negative prompt):'); t = k >= 0 ? t.slice(0, k) + '\n\n' + extra + t.slice(k) : t + '\n\n' + extra; }
      return t + (typed ? '\n\nADDITIONAL REQUEST\n\n' + typed : '');
    }
    const lines = muscleLines();
    const ad = addonsOn();
    const req = [typed, ...lines, ...ad.map((a) => ADDON_TEXT[a])].filter(Boolean);
    if (!settings.strict) return req.join('\n\n');
    // Only the rules are there: nothing was asked for yet.
    if (!typed && !hasMuscle() && settings.chestHair !== 'more' && !ad.some((a) => a !== 'keepq')) return '';
    const muscle = hasMuscle();
    let region = 'Entire photo';
    if (settings.muscleFocus.length) region = 'Entire photo (muscle changes focused on: ' + settings.muscleFocus.join(', ').toLowerCase() + ')';
    else if (!typed && !muscle && settings.chestHair === 'more') region = 'Chest (chest hair only)';
    const exc = [muscle ? 'the requested muscle changes' : '', ad.includes('clean') ? 'the room clean-up' : '', ad.includes('phone') ? 'the phone-photo look' : '', ad.includes('improve') ? 'the photo-quality improvement' : ''].filter(Boolean);
    const vis = ad.filter((a) => a !== 'keepq');
    const excTxt = exc.join(exc.length > 2 ? ', ' : ' and ').replace(/, ([^,]*)$/, ', and $1');
    if (vis.length) region = region.replace(/\)$/, '') + (region.endsWith(')') ? '; ' : ' (') + 'also ' + vis.map((a) => (a === 'clean' ? 'the room around the subject' : 'the whole photo quality')).join(' and ') + ')';
    const intro = BASE_INTRO.replace('{EXCEPT}', exc.length ? ', except for ' + excTxt : '');
    const final = FINAL.replace('{EXCEPT}', exc.length ? ' (other than ' + excTxt + ')' : '');
    const intensity = INTENSITY + (muscle ? INTENSITY_MUSCLE : '') + (vis.length ? ' (The also-requested ' + vis.map((a) => ({ clean: 'room clean-up', phone: 'phone-photo look', improve: 'photo-quality improvement' })[a]).join(' and ') + ' should be clearly visible.)' : '');
    // The phone look touches every pixel, so the "50% unchanged" rule is dropped when it is on.
    const strict = (ad.includes('phone') || ad.includes('improve')) ? STRICT.split('\n').filter((l) => !/At least 50%/.test(l)).join('\n') : STRICT;
    return [intro, 'EDIT REQUEST:\n' + req.join('\n\n'), 'TARGET REGION:\n' + region, intensity, strict, final].join('\n\n');
  }
  const hasCutout = () => inputs.some((it) => it.cutout);
  // The cutout rule is added to every prompt sent with a cutout, also a hand-edited full prompt.
  const withCutout = (t) => (t && hasCutout() && !bgMode() && t.indexOf('CUTOUT BACKGROUND') < 0 ? t + '\n\n' + CUTOUT_NOTE : t);
  const withSparkle = (t) => (t && sparkleOn && !bgMode() && t.indexOf('JEWELRY SPARKLE') < 0 ? t + '\n\n' + JEWELRY_NOTE : t);
  const buildPrompt = () => withCutout(withSparkle(customFull != null ? customFull.trim() : builtPrompt()));
  // When reusing a past prompt, bring back only the words you typed, so the default text is not doubled.
  const userPart = (t) => {
    t = (t || '').trim();
    for (const note of [CUTOUT_NOTE, JEWELRY_NOTE]) if (t.endsWith(note)) t = t.slice(0, -note.length).trim();
    if ([PHONE_PROMPT, ...STYLES.map((st) => st.text)].some((x) => x && t.startsWith(x.slice(0, 40)))) { const g = t.indexOf('\n\nADDITIONAL REQUEST\n\n'); return g >= 0 ? t.slice(g + 22).trim() : ''; }
    if (t.startsWith('EDIT REQUEST:\n') && t.indexOf('\n\nPRESERVATION RULES:') > 0) { t = t.slice(14, t.indexOf('\n\nPRESERVATION RULES:')).trim(); if (t.startsWith(IMPROVE_REQ)) t = t.slice(IMPROVE_REQ.length).trim(); return t; }
    const i = t.indexOf('EDIT REQUEST:\n');
    if (t.startsWith('Treat the uploaded photograph') && i >= 0) t = t.slice(i + 14);
    const m = /\n*(Muscle edit:|Chest hair:|Body: keep|ROOM CLEAN-UP \(also|PHOTO LOOK \(also|PHOTO QUALITY|PRESERVATION RULES:|CLOTHING:\n|FRAMING, POSE AND BUILD|TARGET REGION:|Strict Edit Constraints:)/.exec(t);
    return (m ? t.slice(0, m.index) : t).trim();
  };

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
  const multiNote = h('div', { class: 'err', hidden: true });
  const editMsg = h('div', { hidden: true });
  const jobs = h('div', { class: 'wrap', style: 'gap:12px' });

  const clearBtn = h('button', { class: 'btn ghost sm', text: 'Start over', title: 'Remove the photo, the prompt and all prompt presets', onclick: () => clearEditor() });
  editView.append(fileInput, drop, h('div', { class: 'row', style: 'justify-content:flex-end;margin-top:-8px' }, clearBtn), h('div', null, prompt), chips, savedBox, bgNote, muscleBox, h('div', null, optSummary, opts), multiNote, goBtn, editMsg, jobs);
  renderSaved();

  function estimate() {
    const per = costPerImage(effModel(), effTier());
    if (per == null) return null;
    const n = settings.count * (settings.batch ? Math.max(1, inputs.length) : 1);
    return per * n;
  }
  function updateGo() {
    if (typeof renderMore === 'function') renderMore();
    const est = estimate();
    goBtn.textContent = busy ? 'Starting…' : 'Edit' + (est != null ? ' · ≈' + est + ' credit' + (est === 1 ? '' : 's') : '');
    goBtn.disabled = busy || !inputs.length || !buildPrompt();
    if (customFull == null) { fullPrompt.value = builtPrompt(); fullPrompt.placeholder = '(nothing yet: type an edit or pick an option)'; }
    customNote.hidden = customFull == null;
    const m = [...MODELS, ...TRUSTED_MODELS].find((x) => x[0] === effModel());
    optSummary.textContent = (bgMode() ? 'Remove background → transparent · ' : '') + (m ? m[1] : effModel()) + ' · ' + effTier() + ' · ' + settings.count + '×' + (settings.ratio !== 'auto' ? ' · ' + settings.ratio : '');
    clearBtn.hidden = !inputs.length && !prompt.value.trim();
    multiNote.hidden = inputs.length < 2;
    multiNote.textContent = inputs.length + ' photos are attached and will be sent together' + (settings.batch ? ' (edited one by one).' : ': the model combines them into one picture. Tap ✕ on any photo you did not mean to send.');
    const bg = bgMode();
    chipBtns.forEach((b, i) => b.classList.toggle('on', QUICK[i][1] === BG_TEXT && bg));
    bgNote.hidden = !bg;
    bgNote.textContent = 'Background removal is on: Seedream 5.5 cuts out the subject on a transparent background, and ' + (styleOf(settings.style) ? 'the ' + styleOf(settings.style).label + ' prompt style is' : 'nothing else is') + ' used for this edit. Tap Remove background again to turn it off.';
    muscleBox.style.opacity = bg ? '0.45' : '';
    saveDraft();
  }

  // ---------- keep the last photo + prompt in the editor (like the normal site) ----------
  // Photos are kept by their ZenCreator asset id (a new photo gets one the first time you press Edit),
  // so they come back after a reload without uploading again.
  let draftReady = false;
  function saveDraft() {
    if (!draftReady) return;
    lsSet(LS.draft, { prompt: prompt.value, full: customFull, assets: inputs.filter((it) => it.kind === 'asset').map((it) => it.id), cutouts: inputs.filter((it) => it.kind === 'asset' && it.cutout).map((it) => it.id) });
  }
  function restoreDraft() {
    const d = lsGet(LS.draft, null);
    if (d && typeof d.prompt === 'string' && !prompt.value) prompt.value = d.prompt;
    if (d && typeof d.full === 'string') customFull = d.full;
    const ids = (d && Array.isArray(d.assets) ? d.assets : []).filter((id) => typeof id === 'string' && UUID.test(id));
    if (ids.length && !inputs.length) {
      ids.forEach((id) => {
        const cut = Array.isArray(d.cutouts) && d.cutouts.includes(id);
        const known = cut || !!maskIdFor(id);
        const it = { kind: 'asset', id, url: null, cutout: known, checked: known, kept: true };
        inputs.push(it);
        assetUrls(id).then((u) => { it.url = u.preview || u.full || null; renderThumbs(); }).catch(() => {});
      });
    }
    draftReady = true;
  }
  function clearEditor() {
    inputs.forEach((it) => { if (it.kind === 'file') URL.revokeObjectURL(it.url); });
    inputs = [];
    prompt.value = '';
    customFull = null;
    // Start over also clears every prompt preset (style, muscle, focus, chest hair, strict rules, jewelry).
    // Model, quality, count and shape in Options are kept.
    Object.assign(settings, { style: DEFAULTS.style, muscleType: DEFAULTS.muscleType, muscleFocus: [], muscleStrength: 100, chestHair: DEFAULTS.chestHair, strict: DEFAULTS.strict, keepRules: DEFAULTS.keepRules, addons: [], quality: 'keep' });
    saveSettings();
    chkStrict.checked = settings.strict !== false;
    chkKeep.checked = settings.keepRules !== false;
    sparkleOff();
    renderMuscle(); renderHair(); renderStyle();
    renderThumbs();
    prompt.focus();
  }
  function showMsg(el, text, kind) { el.className = kind || 'err'; el.textContent = text; el.hidden = !text; }

  async function go() {
    if (busy || !inputs.length || !buildPrompt()) return;
    if (!getKey()) { showSettings('Add your API key to start editing.'); return; }
    busy = true; updateGo(); showMsg(editMsg, '');
    const snapshot = inputs.slice();
    await Promise.all(snapshot.map((it) => it.prep).filter(Boolean));
    await Promise.all(snapshot.filter((it) => it.kind === 'asset' && !it.checked).map(checkAsset));
    const unsure = snapshot.filter((it) => it.unchecked && !it.warned);
    if (unsure.length) {
      unsure.forEach((it) => { it.warned = true; });
      busy = false; updateGo();
      showMsg(editMsg, 'Could not check whether this photo has a transparent background. If it is a cutout, the model may bring back or invent a background: download it and add it again with ＋ so it can be put on white. Press Edit again to send it anyway.');
      return;
    }
    renderThumbs();
    const text = buildPrompt();
    const unlimited = ['GENERAL_NSFW', 'SEEDREAM_4_5', 'FLUX_KLEIN_LORA'].includes(effModel());
    if (!unlimited && text.length > 5000) {
      busy = false; updateGo();
      showMsg(editMsg, 'The prompt is ' + text.length.toLocaleString() + ' characters, and ZenCreator allows 5,000 for this model. Shorten what you typed (Plastic gloss already uses about 4,500).');
      return;
    }
    try {
      const ids = [];
      for (const it of snapshot) {
        if (it.kind === 'asset') { ids.push(it.id); continue; }
        const id = await uploadAsset(it.sendFile || it.file);
        ids.push(id);
        // Keep the photo in the editor as an uploaded asset: the next tweak reuses it and it survives a reload.
        // A cutout keeps its original (transparent) file as the mask, for "Transparent PNG" on results.
        if (it.cutout) {
          it.mask = it.url;
          try { setMask(id, await uploadAsset(it.file)); } catch (e) { /* this session's copy still works */ }
        }
        it.kind = 'asset'; it.id = id; it.checked = true; delete it.file; delete it.sendFile; delete it.prep;
      }
      snapshot.forEach((it) => { it.kept = true; });
      saveDraft();
      const input = {
        image_assets: ids,
        prompt: text,
        model: effModel(),
        tier: effTier(),
        number_of_images: settings.count,
      };
      if (bgMode()) input.transparent_background = true;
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
      const job = { id: gid, n: ids.length, prompt: text, model: effModel(), before: snapshot[0].kind === 'asset' ? { asset: snapshot[0].id } : null, created: Date.now() };
      const pend = lsGet(LS.pending, []);
      pend.unshift(job); lsSet(LS.pending, pend.slice(0, 20));
      startJob(job, snapshot[0].url, snapshot[0].mask || null);
      hist.loaded = false;
    } catch (e) {
      showMsg(editMsg, e.message || String(e));
    } finally {
      busy = false; updateGo();
    }
  }

  // ---------- Face swap ----------
  // ZenCreator's faceswap tool: the face from "New face" goes onto the person in "Photo to change".
  const SWAP_MODELS = [
    { id: 'SEEDREAM_5_5', label: 'Seedream 5.5 · best quality', seedream: true },
    { id: 'SEEDREAM_5_PRO', label: 'Seedream 5.0 Pro · previous version', seedream: true },
    { id: 'FULL_HEAD', label: 'Full head · 1 credit, whole head', seedream: false },
  ];
  const SWAP_TYPES = [['face', 'Face', 'Face only; the hairstyle in the photo stays'], ['head', 'Head', 'Whole head, including hair'], ['person', 'Whole person', 'Face, hair and skin tone from the new face; pose, body, outfit, background and light stay']];
  const swapSet = Object.assign({ model: 'SEEDREAM_5_5', type: 'face', tier: '2K' }, lsGet(LS.swap, {}));
  const swapSlots = { target: null, face: null };
  let swapBusy = false;
  const swapJobs = h('div', { class: 'wrap', style: 'gap:12px' });
  const swapMsg = h('div', { hidden: true });
  const swapBtn = h('button', { class: 'btn primary', text: 'Swap face', onclick: () => goSwap() });
  function swapSlotBox(key, label, hint) {
    const inp = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: (e) => { const f = e.target.files && e.target.files[0]; if (f) setSwapSlot(key, { kind: 'file', file: f, url: URL.createObjectURL(f) }); e.target.value = ''; } });
    const pic = h('div', { class: 'swapPic' });
    const box = h('div', { class: 'drop swapSlot', onclick: (e) => { if (e.target.closest('.x')) return; inp.click(); } }, inp, pic);
    ['dragenter', 'dragover'].forEach((ev) => box.addEventListener(ev, (e) => { e.preventDefault(); box.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => box.addEventListener(ev, (e) => { e.preventDefault(); box.classList.remove('over'); }));
    box.addEventListener('drop', (e) => { const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f && /^image\//.test(f.type)) setSwapSlot(key, { kind: 'file', file: f, url: URL.createObjectURL(f) }); });
    box.render = () => {
      const it = swapSlots[key];
      pic.textContent = '';
      if (!it) { pic.append(h('div', { style: 'font-size:26px', text: '＋' }), h('div', { style: 'font-weight:600;color:#222', text: label }), h('div', { class: 'muted', text: hint })); return; }
      pic.append(h('div', { class: 'thumb', style: 'width:100%;height:auto;aspect-ratio:3/4' }, h('img', { src: it.url, alt: label }),
        h('button', { class: 'x', 'aria-label': 'Remove', text: '✕', onclick: (e) => { e.stopPropagation(); setSwapSlot(key, null); } })),
        h('div', { class: 'muted', style: 'margin-top:6px', text: label }));
    };
    return box;
  }
  const slotTarget = swapSlotBox('target', 'Photo to change', 'The person whose face gets replaced');
  const slotFace = swapSlotBox('face', 'New face', 'A clear photo of the face to use');
  function setSwapSlot(key, it) {
    const old = swapSlots[key];
    if (old && old.kind === 'file' && old !== it) URL.revokeObjectURL(old.url);
    swapSlots[key] = it;
    (key === 'target' ? slotTarget : slotFace).render();
    saveSwapDraft(); renderSwap();
  }
  function saveSwapDraft() {
    const d = {};
    ['target', 'face'].forEach((k) => { const it = swapSlots[k]; if (it && it.kind === 'asset') d[k] = { id: it.id }; });
    lsSet(LS.swapDraft, d);
  }
  async function restoreSwapDraft() {
    const d = lsGet(LS.swapDraft, {});
    for (const k of ['target', 'face']) {
      if (!d[k] || !d[k].id || swapSlots[k]) continue;
      const u = await assetUrls(d[k].id).catch(() => null);
      if (u && (u.preview || u.full) && !swapSlots[k]) { swapSlots[k] = { kind: 'asset', id: d[k].id, url: u.preview || u.full }; (k === 'target' ? slotTarget : slotFace).render(); }
    }
    renderSwap();
  }
  const swapModelSel = h('select', { onchange: () => { swapSet.model = swapModelSel.value; lsSet(LS.swap, swapSet); renderSwap(); } });
  SWAP_MODELS.forEach((m) => swapModelSel.append(h('option', { value: m.id, text: m.label })));
  const swapTypeChips = h('div', { class: 'chips' }); const swapTypeNote = h('div', { class: 'muted' });
  const swapTierChips = h('div', { class: 'chips' });
  const seedOnly = h('div', { class: 'wrap', style: 'gap:8px' }, h('div', { class: 'muted', text: 'What to swap' }), swapTypeChips, swapTypeNote, h('div', { class: 'muted', text: 'Quality' }), swapTierChips);
  function swapCost() { const m = SWAP_MODELS.find((x) => x.id === swapSet.model) || SWAP_MODELS[0]; return m.seedream ? (swapSet.tier === '1K' ? 2 : 3) : 1; }
  function renderSwap() {
    const m = SWAP_MODELS.find((x) => x.id === swapSet.model) || SWAP_MODELS[0];
    swapModelSel.value = m.id;
    seedOnly.hidden = !m.seedream;
    swapTypeChips.textContent = '';
    SWAP_TYPES.forEach(([id, l]) => swapTypeChips.append(h('button', { class: 'chip' + (swapSet.type === id ? ' on' : ''), text: l, onclick: () => { swapSet.type = id; lsSet(LS.swap, swapSet); renderSwap(); } })));
    swapTypeNote.textContent = (SWAP_TYPES.find((x) => x[0] === swapSet.type) || SWAP_TYPES[0])[2] + '.';
    swapTierChips.textContent = '';
    ['1K', '2K'].forEach((t) => swapTierChips.append(h('button', { class: 'chip' + (swapSet.tier === t ? ' on' : ''), text: t, onclick: () => { swapSet.tier = t; lsSet(LS.swap, swapSet); renderSwap(); } })));
    swapBtn.textContent = swapBusy ? 'Starting…' : 'Swap face · ≈' + swapCost() + ' credit' + (swapCost() > 1 ? 's' : '');
    swapBtn.disabled = swapBusy || !swapSlots.target || !swapSlots.face;
  }
  const swapFlip = h('button', { class: 'btn ghost sm', text: '⇄ Switch photos', onclick: () => { const t = swapSlots.target; swapSlots.target = swapSlots.face; swapSlots.face = t; slotTarget.render(); slotFace.render(); saveSwapDraft(); renderSwap(); } });
  const swapClear = h('button', { class: 'btn ghost sm', text: 'Start over', onclick: () => { setSwapSlot('target', null); setSwapSlot('face', null); showMsg(swapMsg, ''); } });
  swapView.append(
    h('div', { class: 'swapGrid' }, slotTarget, slotFace),
    h('div', { class: 'row', style: 'justify-content:space-between;margin-top:-6px' }, swapFlip, swapClear),
    h('label', { class: 'f' }, 'Model', swapModelSel),
    seedOnly, swapBtn, swapMsg, swapJobs);
  slotTarget.render(); slotFace.render(); renderSwap();
  async function swapAssetId(key) {
    const it = swapSlots[key];
    if (it.kind === 'asset') return it.id;
    const id = await uploadAsset(it.file);
    URL.revokeObjectURL(it.url);
    const u = await assetUrls(id).catch(() => ({}));
    swapSlots[key] = { kind: 'asset', id, url: u.preview || u.full || it.url };
    return id;
  }
  async function goSwap() {
    if (swapBusy || !swapSlots.target || !swapSlots.face) return;
    if (!getKey()) { showSettings('Add your API key to start.'); return; }
    swapBusy = true; renderSwap(); showMsg(swapMsg, '');
    try {
      const targetId = await swapAssetId('target');
      const faceId = await swapAssetId('face');
      slotTarget.render(); slotFace.render(); saveSwapDraft();
      const m = SWAP_MODELS.find((x) => x.id === swapSet.model) || SWAP_MODELS[0];
      const input = { ref_asset: targetId, face_asset: faceId, model: m.id };
      if (m.seedream) { input.swap_type = swapSet.type; input.tier = swapSet.tier; }
      const idem = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random();
      const g = await pub('/api/public/v1/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idem }, body: JSON.stringify({ tool: 'faceswap', input }) });
      const gid = g && (g.id || g.generation_id || (g.generation && g.generation.id));
      if (!gid) throw new ApiError('Swap started, but no id came back. Check History in a minute.', 0);
      const typeLabel = m.seedream ? (SWAP_TYPES.find((x) => x[0] === swapSet.type) || SWAP_TYPES[0])[1] : 'Full head';
      const job = { id: gid, kind: 'swap', prompt: 'Face swap · ' + typeLabel, model: m.id, before: { asset: targetId }, beforeUrl: swapSlots.target.url, created: Date.now() };
      const pend = lsGet(LS.pending, []); pend.unshift(job); lsSet(LS.pending, pend.slice(0, 20));
      startJob(job, swapSlots.target.url, null);
      hist.loaded = false;
    } catch (e) {
      showMsg(swapMsg, e.message || String(e));
    } finally { swapBusy = false; renderSwap(); }
  }
  async function restoreLastSwap() {
    restoreSwapDraft();
    const l = lsGet(LS.lastSwap, null);
    if (!l || !l.job || !Array.isArray(l.outs) || !l.outs.length) return;
    if (lsGet(LS.pending, []).some((p) => p.id === l.job.id)) return;
    const body = h('div', { class: 'wrap', style: 'gap:10px' });
    const card = h('div', { class: 'job' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('div', { style: 'font-weight:600;flex:1', text: l.job.prompt || 'Face swap' }), h('div', { class: 'muted', text: 'Last swap · ' + fmtDate(l.at) })),
      body);
    swapJobs.append(card);
    try {
      const outs = (await Promise.all(l.outs.map((o) => resolveOutput(o).catch(() => null)))).filter((o) => o && (o.full || o.preview));
      if (!outs.length) { card.remove(); return; }
      let before = null, beforeFull = null;
      if (l.job.before && l.job.before.asset) { const bu = await assetUrls(l.job.before.asset).catch(() => ({})); before = bu.preview || null; beforeFull = bu.full || null; }
      body.append(resultView(outs, before, null, beforeFull, null));
    } catch (e) { card.remove(); }
  }

  // ---------- jobs (running + finished edits in this session) ----------
  function startJob(job, beforeUrl, maskUrl) {
    const status = h('div', { class: 'muted' }, h('span', { class: 'spin' }), 'Queued…');
    const body = h('div', { class: 'wrap', style: 'gap:10px' });
    const card = h('div', { class: 'job' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('div', { style: 'font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: job.prompt }), status),
      job.n ? h('div', { class: job.n > 1 ? 'err' : 'muted', text: job.n + (job.n > 1 ? ' photos sent together' : ' photo sent') }) : null,
      body);
    (job.kind === 'swap' ? swapJobs : jobs).prepend(card);
    let tries = 0;
    const tick = async () => {
      tries++;
      try {
        const s = await pub('/api/public/v1/generations/' + encodeURIComponent(job.id));
        const st = (s && (s.status || (s.generation && s.generation.status))) || 'processing';
        if (st === 'queued' || st === 'processing') {
          status.textContent = ''; status.append(h('span', { class: 'spin' }), st === 'queued' ? 'Queued…' : job.kind === 'swap' ? 'Swapping…' : 'Editing…');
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
        if (!maskUrl && job.kind !== 'swap' && job.before && job.before.asset) maskUrl = await maskUrlFor(job.before.asset);
        body.append(resultView(good, before, job.kind === 'swap' ? null : job.prompt, beforeFull, maskUrl));
        lsSet(job.kind === 'swap' ? LS.lastSwap : LS.last, { job, outs: good.map((o) => ({ id: o.id, url: o.full || o.preview })), at: Date.now() });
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

  // ---------- Make video ----------
  let videoSchema = null;
  async function videoInfo() {
    if (videoSchema) return videoSchema;
    try { const t = await pub('/api/public/v1/tools/videogen'); videoSchema = (t && t.input_schema && t.input_schema.properties) || {}; }
    catch (e) { videoSchema = {}; }
    return videoSchema;
  }
  function openVideo(o) {
    const vs = Object.assign({ model: 'seedance_2_0_fast', duration: 5, resolution: '720p', audio: true, fixed: false }, lsGet(LS.video, {}));
    const desc = h('textarea', { placeholder: 'What happens? e.g. "He slowly turns his head toward the camera and smiles"', style: 'min-height:80px' });
    const modelSel = h('select');
    const durChips = h('div', { class: 'chips' }); const resChips = h('div', { class: 'chips' });
    const chkAudio = h('input', { type: 'checkbox', style: 'width:auto' }); chkAudio.checked = vs.audio !== false;
    const chkFixed = h('input', { type: 'checkbox', style: 'width:auto' }); chkFixed.checked = !!vs.fixed;
    const note = h('div', { class: 'muted' }); const msg = h('div', { hidden: true });
    const startBtn = h('button', { class: 'btn primary', text: 'Make video' });
    let models = VIDEO_MODELS.slice();
    const mdl = () => models.find((m) => m.id === vs.model) || models[0];
    function fixVs() {
      const m = mdl(); vs.model = m.id;
      if (!m.d.includes(+vs.duration)) vs.duration = m.d[0];
      if (!m.res.includes(vs.resolution)) vs.resolution = m.res.includes(m.def) ? m.def : m.res[0];
    }
    function render() {
      fixVs(); const m = mdl();
      modelSel.textContent = '';
      models.forEach((x) => modelSel.append(h('option', { value: x.id, text: x.label + ' · ' + x.note, selected: x.id === m.id })));
      durChips.textContent = '';
      m.d.forEach((d) => durChips.append(h('button', { class: 'chip' + (+vs.duration === d ? ' on' : ''), text: d + ' s', onclick: () => { vs.duration = d; render(); } })));
      resChips.textContent = '';
      m.res.forEach((r) => resChips.append(h('button', { class: 'chip' + (vs.resolution === r ? ' on' : ''), text: r, onclick: () => { vs.resolution = r; render(); } })));
      const c = videoCost(m, +vs.duration, vs.resolution, chkAudio.checked);
      startBtn.textContent = 'Make video' + (c != null ? ' · ≈' + c + ' credits' : '');
      note.textContent = 'Videos take a few minutes. You can close this; the clip shows up under the Edit button when it is ready.';
      vs.audio = chkAudio.checked; vs.fixed = chkFixed.checked; lsSet(LS.video, vs);
    }
    modelSel.addEventListener('change', () => { vs.model = modelSel.value; render(); });
    chkAudio.addEventListener('change', render); chkFixed.addEventListener('change', render);
    startBtn.addEventListener('click', async () => {
      if (!getKey()) { showSettings('Add your API key first.'); return; }
      startBtn.disabled = true; showMsg(msg, '');
      try {
        const sc = await videoInfo();
        const durEnum = sc.duration && sc.duration.enum;
        const asString = Array.isArray(durEnum) && typeof durEnum[0] === 'string';
        const input = { ref_asset: o.id, prompt: desc.value.trim(), model: vs.model, duration: asString ? String(vs.duration) : +vs.duration, resolution: vs.resolution, generate_audio: chkAudio.checked, camera_fixed: chkFixed.checked };
        const idem = (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random();
        const g = await pub('/api/public/v1/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idem }, body: JSON.stringify({ tool: 'videogen', input }) });
        const gid = g && (g.id || g.generation_id || (g.generation && g.generation.id));
        if (!gid) throw new ApiError('Video started, but no id came back. Check the full site in a few minutes.', 0);
        const m = mdl();
        const job = { id: gid, kind: 'video', prompt: input.prompt || 'Video', label: m.label + ' · ' + vs.duration + ' s · ' + vs.resolution, poster: o.preview || o.full || null, created: Date.now() };
        const pend = lsGet(LS.pending, []); pend.unshift(job); lsSet(LS.pending, pend.slice(0, 20));
        closeSheet(); setTab('edit');
        startVideoJob(job);
        refreshBalance();
        main.scrollTop = main.scrollHeight;
      } catch (e) {
        showMsg(msg, e.message || String(e));
      } finally { startBtn.disabled = false; }
    });
    openSheet(
      h('div', { style: 'font-weight:600;font-size:17px', text: 'Make a video from this result' }),
      h('img', { src: o.preview || o.full, alt: '', style: 'width:100%;max-height:34vh;object-fit:contain;border-radius:10px;background:#eee' }),
      h('label', { class: 'f' }, 'What happens', desc),
      h('label', { class: 'f' }, 'Model', modelSel),
      h('div', { class: 'muted', text: 'Length' }), durChips,
      h('div', { class: 'muted', text: 'Quality' }), resChips,
      h('label', { class: 'row' }, chkAudio, h('span', { text: 'Sound' }), h('span', { class: 'muted', text: '· where the model supports it' })),
      h('label', { class: 'row' }, chkFixed, h('span', { text: 'Keep the camera still' })),
      note, msg, startBtn);
    render();
    desc.focus();
    // Hide models this account can't use, once the tool's own list is known.
    videoInfo().then((sc) => {
      const en = sc.model && sc.model.enum;
      if (Array.isArray(en) && en.length) { const k = VIDEO_MODELS.filter((m) => en.includes(m.id)); if (k.length) { models = k; render(); } }
    });
  }
  function startVideoJob(job) {
    const status = h('div', { class: 'muted' }, h('span', { class: 'spin' }), 'Queued…');
    const body = h('div', { class: 'wrap', style: 'gap:10px' });
    const card = h('div', { class: 'job' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('div', { style: 'font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: '🎬 ' + job.prompt }), status),
      h('div', { class: 'muted', text: job.label || '' }),
      body);
    if (job.poster) body.append(h('img', { src: job.poster, alt: '', style: 'width:100%;max-height:40vh;object-fit:contain;border-radius:10px;opacity:.6' }));
    jobs.prepend(card);
    let tries = 0;
    const tick = async () => {
      tries++;
      try {
        const s = await pub('/api/public/v1/generations/' + encodeURIComponent(job.id));
        const st = (s && (s.status || (s.generation && s.generation.status))) || 'processing';
        if (st === 'queued' || st === 'processing') {
          const mins = Math.floor((Date.now() - job.created) / 60000);
          status.textContent = ''; status.append(h('span', { class: 'spin' }), (st === 'queued' ? 'Queued' : 'Making video') + (mins ? ' · ' + mins + ' min' : '') + '…');
          setTimeout(tick, 15000);
          return;
        }
        dropPending(job.id);
        body.textContent = '';
        if (st === 'failed') {
          status.textContent = '';
          body.append(h('div', { class: 'err', text: 'Video failed' + (s.error ? ': ' + (s.error.message || s.error) : '.') + ' Credits are refunded automatically.' }));
          return;
        }
        const res = await pub('/api/public/v1/generations/' + encodeURIComponent(job.id) + '/result');
        const o = (res && Array.isArray(res.outputs) && res.outputs.find((x) => x && (x.url || x.download_url))) || null;
        if (!o) { status.textContent = ''; body.append(h('div', { class: 'err', text: 'Finished, but no video came back. Check the full site.' })); return; }
        status.textContent = 'Done';
        const src = o.url || o.download_url;
        body.append(h('video', { src, controls: true, playsinline: true, loop: true, preload: 'metadata', poster: job.poster || null, style: 'width:100%;max-height:62vh;border-radius:12px;background:#000' }),
          h('div', { class: 'row' }, h('button', { class: 'btn', text: '⬇︎ Download video', onclick: () => saveImage(o.download_url || src, 'zencreator-video') })));
        refreshBalance();
      } catch (e) {
        if (e.status === 429 || e.status >= 500 || e.status === 0) { setTimeout(tick, 20000); return; }
        status.textContent = '';
        body.append(h('div', { class: 'err', text: e.message || String(e) }));
      }
    };
    setTimeout(tick, 5000);
  }

  // Before/after compare + actions for a set of outputs
  function resultView(outs, beforeUrl, promptText, beforeFull, maskUrl) {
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
      maskUrl ? h('button', { class: 'btn', text: '⬇︎ Transparent PNG', title: 'Download this result with the background of your cutout made transparent again', onclick: async (e) => {
        const btn = e.currentTarget; const old = btn.textContent;
        btn.disabled = true; btn.textContent = 'Building…';
        try { await saveImage(null, 'zencreator-edit-' + (cur + 1) + '-transparent', await reapplyMask(outs[cur].full || outs[cur].preview, maskUrl)); btn.textContent = old; }
        catch (err) { btn.textContent = 'Could not build it'; setTimeout(() => { btn.textContent = old; }, 2500); }
        finally { btn.disabled = false; }
      } }) : null,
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
      outs[0].id ? h('button', { class: 'btn', text: '📱 Reduce quality', title: 'Open this result in the editor with Photo quality set to Reduce, ready to send', onclick: () => { editFrom(outs[cur], null); settings.style = ''; settings.addons = []; settings.quality = 'reduce'; saveSettings(); renderStyle(); updateGo(); } }) : null,
      outs[0].id ? h('button', { class: 'btn', text: '🙂 Face swap this', title: 'Use this result as the photo to change in Face swap', onclick: () => { closeSheet(); setSwapSlot('target', { kind: 'asset', id: outs[cur].id, url: outs[cur].preview || outs[cur].full }); setTab('swap'); } }) : null,
      outs[0].id ? h('button', { class: 'btn', text: '🎬 Make video', title: 'Animate this result into a short video clip', onclick: () => openVideo(outs[cur]) }) : null,
      outs[0].id ? h('button', { class: 'btn', text: '↻ Edit this result', title: 'Use this result as the photo, keeping the prompt so you can tweak it', onclick: () => editFrom(outs[cur], promptText) }) : null,
      promptText ? h('button', { class: 'btn ghost', text: 'Reuse prompt', onclick: () => { closeSheet(); setTab('edit'); prompt.value = userPart(promptText); updateGo(); prompt.focus(); } }) : null);
    wrap.append(stage);
    if (strip) wrap.append(strip);
    wrap.append(actions);
    render();
    return wrap;
  }
  function editFrom(o, promptText) {
    closeSheet();
    setTab('edit');
    inputs.forEach((it) => { if (it.kind === 'file') URL.revokeObjectURL(it.url); });
    inputs = [];
    addAsset(o.id, o.preview || o.full);
    if (promptText) prompt.value = userPart(promptText);
    updateGo();
    prompt.focus();
    main.scrollTop = 0;
  }

  // After a reload, show the last finished edit again under the Edit button.
  async function restoreLast() {
    const l = lsGet(LS.last, null);
    if (!l || !l.job || !Array.isArray(l.outs) || !l.outs.length) return;
    if (lsGet(LS.pending, []).some((p) => p.id === l.job.id)) return;
    const status = h('div', { class: 'muted', text: 'Last edit · ' + fmtDate(l.at) });
    const body = h('div', { class: 'wrap', style: 'gap:10px' });
    const card = h('div', { class: 'job' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('div', { style: 'font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: userPart(l.job.prompt) || 'Edit' }), status),
      body);
    jobs.append(card);
    try {
      const outs = (await Promise.all(l.outs.map((o) => resolveOutput(o).catch(() => null)))).filter((o) => o && (o.full || o.preview));
      if (!outs.length) { card.remove(); return; }
      let before = null, beforeFull = null;
      if (l.job.before && l.job.before.asset) {
        const bu = await assetUrls(l.job.before.asset).catch(() => ({}));
        before = bu.preview || null; beforeFull = bu.full || null;
      }
      const mask = l.job.before && l.job.before.asset ? await maskUrlFor(l.job.before.asset) : null;
      body.append(resultView(outs, before, l.job.prompt, beforeFull, mask));
    } catch (e) { card.remove(); }
  }

  function compare(beforeUrl, afterUrl, onZoom) {
    const box = h('div', { class: 'ba' });
    const after = h('img', { src: afterUrl, alt: 'After' });
    box.append(after);
    const zbtn = onZoom ? h('button', { class: 'zbtn', 'aria-label': 'Zoom in', title: 'Zoom in', text: '🔍', onclick: (e) => { e.stopPropagation(); onZoom(); } }) : null;
    if (!beforeUrl) { if (zbtn) { box.append(zbtn); after.style.cursor = 'zoom-in'; after.addEventListener('click', onZoom); } return box; }
    const before = h('img', { class: 'before', src: beforeUrl, alt: 'Before' });
    const line = h('div', { class: 'line' }, h('div', { class: 'knob', text: '‹›' }));
    // Drag anywhere on the picture (or tap) to move the divider. It follows the finger directly;
    // vertical swipes still scroll the page (touch-action: pan-y).
    let v = 50, raf = 0, dragging = false, w = 1, left = 0;
    const paint = () => { raf = 0; before.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; line.style.transform = 'translateX(' + (v / 100 * w) + 'px)'; };
    const set = (nv) => { v = Math.max(0, Math.min(100, nv)); if (!raf) raf = requestAnimationFrame(paint); };
    const measure = () => { const r = box.getBoundingClientRect(); w = r.width || 1; left = r.left; };
    const at = (e) => set((e.clientX - left) / w * 100);
    box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.zbtn') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragging = true; measure(); at(e);
      try { box.setPointerCapture(e.pointerId); } catch (err) {}
    });
    box.addEventListener('pointermove', (e) => { if (dragging) at(e); });
    const end = () => { dragging = false; };
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    box.tabIndex = 0;
    box.setAttribute('role', 'slider'); box.setAttribute('aria-label', 'Before / after');
    box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); measure(); set(v + (e.key === 'ArrowLeft' ? -5 : 5)); } });
    if (window.ResizeObserver) new ResizeObserver(() => { measure(); set(v); }).observe(box);
    after.addEventListener('load', () => { measure(); set(v); });
    box.append(before, line, h('span', { class: 'lbl', style: 'left:8px', text: 'BEFORE' }), h('span', { class: 'lbl', style: 'right:8px', text: 'AFTER' }), zbtn);
    requestAnimationFrame(() => { measure(); paint(); });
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
  const hist = { page: 0, total: 0, loaded: false, loading: false, kind: 'edit' };
  const histGrid = h('div', { class: 'hist' });
  const histMsg = h('div', { hidden: true });
  const histMore = h('button', { class: 'btn', text: 'Load more', hidden: true, onclick: () => loadHistory(false) });
  const histKindChips = h('div', { class: 'chips' });
  function renderHistKind() {
    histKindChips.textContent = '';
    [['edit', 'Image edits'], ['swap', 'Face swaps']].forEach(([k, l]) => histKindChips.append(h('button', { class: 'chip' + (hist.kind === k ? ' on' : ''), text: l, onclick: () => { if (hist.kind === k) return; hist.kind = k; renderHistKind(); loadHistory(true); } })));
  }
  renderHistKind();
  const histHead = h('div', { class: 'row', style: 'justify-content:space-between' },
    histKindChips,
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
      let j;
      if (hist.kind === 'swap') {
        // The site's own name for the face swap tool; try both spellings.
        j = await priv('/api/v1/task-generations?tool_name=faceswap&limit=30&page=' + next).catch(() => null);
        if (!j || !(j.generations || []).length) j = await priv('/api/v1/task-generations?tool_name=face_swap&limit=30&page=' + next).catch(() => j) || { generations: [] };
      } else j = await priv('/api/v1/task-generations?tool_name=image_editor&limit=30&page=' + next);
      const items = (j && j.generations) || [];
      hist.page = next; hist.total = j.total || 0; hist.loaded = true;
      if (reset && !items.length) showMsg(histMsg, hist.kind === 'swap' ? 'No face swaps yet.' : 'No Image Editor results yet.', 'ok');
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
      const firstIn = inp && ((inp.image_assets && inp.image_assets[0]) || inp.ref_asset);
      if (firstIn) { const bu = await assetUrls(firstIn).catch(() => ({})); beforeUrl = bu.preview || null; beforeFull = bu.full || null; }
      body.textContent = '';
      const mask = firstIn && !inp.ref_asset ? await maskUrlFor(firstIn) : null;
      body.append(resultView([{ id: g.asset_id, preview: out.preview || g.asset_preview_url, full: out.full }], beforeUrl, inp && inp.prompt, beforeFull, mask));
      const sentIds = (inp && Array.isArray(inp.image_assets)) ? inp.image_assets : [];
      if (sentIds.length) {
        const strip = h('div', { class: 'thumbs', style: 'justify-content:flex-start' });
        body.append(h('div', { class: sentIds.length > 1 ? 'err' : 'muted', text: 'Photos sent with this edit: ' + sentIds.length + (sentIds.length > 1 ? ' (they were combined)' : '') }), strip);
        sentIds.forEach((id) => { const im = h('img', { alt: '' }); strip.append(h('div', { class: 'thumb' }, im)); assetUrls(id).then((u) => { im.src = u.preview || u.full || ''; }).catch(() => {}); });
      }
      if (inp && inp.prompt) body.append(h('div', { class: 'prompt', text: inp.prompt }));
      const meta = [inp && inp.model, inp && inp.tier, inp && inp.batch_mode ? 'batch' : null, task && fmtDate(task.created_at)].filter(Boolean).join(' · ');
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
    restoreDraft();
    renderThumbs();
    updateGo();
    restoreLast();
    restoreLastSwap();
    // Resume edits that were still running when the page closed.
    lsGet(LS.pending, []).filter((p) => Date.now() - p.created < (p.kind === 'video' ? 24 : 6) * 3600e3).reverse().forEach((p) => (p.kind === 'video' ? startVideoJob(p) : startJob(p, p.kind === 'swap' && p.beforeUrl ? p.beforeUrl : null)));
    if (swapPage()) setTab('swap');
    open(shouldAutoOpen());
    // ZenCreator switches pages without reloading. When you go to another tool (Face swap, video, …),
    // the simple editor steps aside; the ✦ Simple editor button brings it back.
    let lastPath = location.pathname;
    setInterval(() => {
      if (location.pathname === lastPath) return;
      lastPath = location.pathname;
      if (!editorPage()) { open(false); return; }
      setTab(swapPage() ? 'swap' : 'edit');
      if (root.hidden && shouldAutoOpen()) open(true);
    }, 500);
    if (!getKey()) setTimeout(() => { if (!root.hidden) showSettings('Welcome! One-time setup: paste a ZenCreator API key so this editor can run edits for you.'); }, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
