# Changelog

## 1.10.0 — 2026-12-15
- The default prompt no longer makes the subject more muscular on its own. A muscle edit is added only when you pick a Muscle type or Focus. Without one, the prompt says to keep the current build exactly as it is.
- New Chest hair choice: Leave out, Keep as is (default) or Add more. "Add more" works on its own, with no muscle change, and targets the chest.
- Prompt wording follows what you asked for: the "except for muscle changes" exceptions and the muscle intensity note only appear when a muscle edit is picked.
- You can edit the full prompt before sending ("See or edit the full prompt"). Your edited text is sent exactly as written until you press "Undo my changes", and it is kept with your photo and prompt.

## 1.9.0 — 2026-12-15
- The editor keeps your last photo and prompt, like the normal ZenCreator site: after an edit they stay in place, so you can tweak the prompt and press Edit again on the same photo.
- They also come back after a page reload or when Safari reopens the tab. A new photo is uploaded once, on its first edit; later tweaks reuse it instead of uploading again.
- Your last finished edit is shown again under the Edit button after a reload.
- "Edit this result" now keeps your prompt, so you can keep tweaking from the new result.
- New "Start over" button clears the photo and prompt.

## 1.8.0 — 2026-12-08
- Default prompt now combines the source-image template (fixed source, preserve composition, smallest changes, EDIT REQUEST / TARGET REGION / EDITING INTENSITY / FINAL CONSTRAINT) with the Strict Edit Constraints, without duplicate rules.
- Your typed words, the muscle edit and the chest hair rule go in the EDIT REQUEST section. Focus picks fill TARGET REGION.
- Body-proportion and "smallest change" rules make an exception for the requested muscle change, so they do not cancel it.

## 1.7.0 — 2026-12-08
- Default prompt (on by default, one switch): Strict Edit Constraints, make the subject more muscular, and keep/carry over chest hair. Added after your own words.
- Musculature presets: Muscle type (pick one: Subtle boost, Lean & shredded, Athletic, V-taper, Fitness model, Bodybuilder, Thick & strong) and optional Focus (Chest, Shoulders, Arms, Abs & core, Back & lats, Legs). Choices are remembered.
- "See the full prompt that will be sent" preview. Edit works with an empty prompt box when the default prompt or a muscle preset is on.
- Reuse prompt restores only your own words, so the default text is not doubled.

## 1.6.0 — 2026-12-03
- Scaled back to the simple 1.1 screen: removed the Presets panel from 1.2–1.4 (prompt library presets, Body & fitness, Clothing & color tabs, intensity and preservation options). The four original quick chips are back.
- Kept: full-screen zoom viewer (1.5) and the Before / after download (1.1).
- The presets version stays in git history (v1.5.0, commit a70131b) if wanted later.

## 1.5.0 — 2026-11-23
- Full-screen zoom viewer for results (🔍 on the image or the Zoom button): pinch, scroll-wheel or double-tap to zoom up to 800%, drag to pan, +/− buttons, hold "before" to flip to the original at the same zoom, download from the viewer.

## 1.4.0 — 2026-11-23
- Presets are now category tabs (Fitness, Clothing & color, Quality, Color & light, Portrait, Cleanup, Finishing) with a count badge per tab; picks from different tabs combine into one edit.
- New Clothing & color presets: Clothing color, Outfit swap, Better fit, Hair color, Background color, Object color, each with its own short input.
- Preservation rules list exactly what is allowed to change for the selected presets.

## 1.3.0 — 2026-11-21
- Body & fitness presets: More definition, Leaner, More muscle size, Softer / off-season, Pump & veins, Skin sheen, Sculpting light, Even skin & tan.
- One-tap combos: Peak condition (definition + leaner + sheen) and Off-season.
- Physique-safe preservation rules used automatically with body presets (identity, face, pose, background locked; realistic natural-athlete anatomy).
- Presets panel opens by default.

## 1.2.0 — 2026-11-20
- Presets from the Photo Editing Prompt Library: Quick enhance + 20 presets (Quality, Color, Portrait, Cleanup, Finishing), multi-select.
- Target area, intensity (Minimal/Subtle/Moderate/Strong), preservation prompt toggle, extra-strict rules; prompt built with the library formula.
- "See the full prompt" preview; Reuse prompt resends the exact prompt.

## 1.1.0 — 2026-11-20
- "Before / after" download: one labelled side-by-side image of the original and the edit (JPEG, up to 2048px tall).

## 1.0.2 — 2026-11-20
- Download saves the full-size original, not the small preview.
- Touchscreen laptops download directly instead of opening the Windows Share panel (Share sheet stays on iPhone/Android).

## 1.0.1 — 2026-11-20
- Defaults are now 1K quality, one result per edit (≈2 credits with Seedream 5 Pro instead of 3). Applied once over earlier saved settings.

## 1.0.0 — 2026-11-20
- First version: one-screen Image Editor over zencreator.pro.
- Upload (tap, drag & drop, paste), prompt with quick presets, model/quality/count/shape options, approximate credit cost on the button.
- Edits run through ZenCreator's official public API (your API key, stored only in your browser on zencreator.pro).
- Before/after slider, one-tap download (Share sheet on iPhone), "Edit this result" chaining, "Reuse prompt".
- History tab of past Image Editor results via your logged-in session (read-only), with before/after for each.
- Running edits resume after a page reload.
- Chrome/Edge add-on (Manifest V3) + iPhone Safari userscript build.
