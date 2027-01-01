# Changelog

## 1.27.1 — 2027-01-01
- **Mirror selfie → photo keeps the framing, pose and build.** Your prompt is still sent word for word, but its "adjust the camera perspective" line let the model crop in closer, change the stance and make the body bigger. A rule after it now keeps the same crop and amount of body in view (head to toe stays head to toe), the same camera distance, the same stance and pose except the phone arm, and the exact same build.

## 1.27.0 — 2027-01-01
- **Clothes stay on in every style.** Every prompt except Plastic gloss (which already has its own clothing rule) now ends with a clothing rule: keep everything you're wearing intact, and don't open, unzip, cut, lift or remove anything to show skin or muscles. If you type a clothing change yourself, only that piece changes. This covers Mirror selfie → photo, Muscle, Clean up room, Photo quality, and no style.
- **Chest hair is "Leave out" by default** (it was "Keep as is"). Naming the chest in every Muscle prompt nudged models to bare it. Pick Keep as is or Add more when you want it. The build descriptions also no longer say "visible abs", for the same reason.
- **Strength slider for muscle builds** (50–100%), shown once you pick a build. 100% is exactly that build. Lower keeps the muscle but eases off, e.g. 87% is the day after a calorie surplus: same size, a little softer and less conditioned. Saved prompts remember it, and Start over puts it back to 100%.

## 1.26.0 — 2027-01-01
- **Mirror selfie → photo** prompt style: your "Mirror Selfie to Third-Person Photograph" prompt, word for word. It turns a mirror selfie into a photo that looks taken by someone in front of you: phone removed, arm relaxed, mirrored text fixed, eyes to the camera, with your face, body and clothes kept. Photo quality (Keep as is by default) still applies, and anything you type is added as an extra request.

## 1.25.1 — 2026-12-29
- Fixed the editor being wider than the iPhone screen in Safari (the Edit button and result cards were cut off on the right). Safari ignores the flex layout on the folded options' one-line summary, so that long line pushed the whole page wider. The summary now lays out inside its own box, and cards can't grow past the screen.

## 1.25.0 — 2026-12-29
- **Photo quality: Reduce · Keep as is · Improve.** One choice under the prompt style, set to **Keep as is** by default, so an edit no longer changes the photo's quality on its own: every prompt now asks to keep the same sharpness, noise, colors and exposure. **Reduce** is your phone-photo prompt (with no style picked it's sent word for word, as before). **Improve** sharpens and cleans up the photo while keeping it natural. Plastic gloss sets its own look, so the choice is hidden there. The old Reduce quality style is now this Reduce option.
- **Sub-presets ("Add to it").** **Muscle** can add **Clean up room**. The prompts aren't just stuck together: the main style's "keep everything else" rules are loosened only for what you picked (for example, the "50% unchanged" rule is dropped when Reduce or Improve is on, since those change the whole image). Switching the main style clears the add-on, Start over resets everything, and saved prompts remember both.
- The **📱 Reduce quality** button on results now opens the result with Photo quality set to Reduce.

## 1.24.0 — 2026-12-29
- **Clean up room** prompt style: tidies the space around the person (clutter, trash, stray clothes, stains, mess) so it looks freshly cleaned. The room keeps its walls, furniture, layout, colors and light, and the person stays exactly the same. Anything you type is added as an extra request. The prompt names kinds of mess but no furniture or decor, because named things tend to get added.

## 1.23.1 — 2026-12-29
- Fixed the zoom viewer's top buttons (Close, −, +, Hold: before, download), which had dark text on dark buttons since the light look. They're white again.

## 1.23.0 — 2026-12-29
- **Reduce quality** prompt style: makes a photo look like an ordinary, unedited phone photo while keeping the person, pose, clothes and background the same. It sends your prompt word for word; ZenCreator's image editor has no separate negative prompt, so the negative list goes in as an AVOID section. Anything you type is added as an extra request.
- Every result (edits and face swaps) has **📱 Reduce quality**, which opens it in the editor with that style picked, ready to send.

## 1.22.0 — 2026-12-29
- **Face swap screen.** A new **Face swap** tab, which also opens by itself on ZenCreator's Face Swap page. Add the **Photo to change** and the **New face**, pick what to swap (Face, Head or Whole person), the model (Seedream 5.5 by default, Seedream 5.0 Pro, or Full head for 1 credit) and the quality, and see the cost before you start. Results get the same before/after slider, zoom, download, Before/after image, Make video and Edit this result as the Image Editor. Both photos stay after a swap and after a reload, so you can try again, and **⇄ Switch photos** swaps them.
- Every result also has **🙂 Face swap this**, which sends it to Face swap as the photo to change.
- History has **Image edits** and **Face swaps** to switch between.

## 1.21.0 — 2026-12-25
- **Make video.** Every finished edit has a **🎬 Make video** button. Describe what happens, pick a model (Seedance 2.0 Fast by default, plus Seedance 2.0, Wan 2.7, Wan 2.7 NSFW, Kling 2.6 and Grok 4.1), length, quality, sound and a still camera, and see the credit cost before you start. The clip appears under the Edit button with a player and a Download button, and keeps checking after a reload until it's done. Models your account can't use are hidden.

## 1.20.0 — 2026-12-25
- **Saved prompts.** Under the prompt box, tap **＋ Save current** and give it a name. It keeps your words plus the prompt style and its choices (muscle, focus, chest hair, strict rules), and a hand-edited full prompt if you made one. Tap a saved chip to bring it all back in one tap. **Edit** lets you delete saved prompts. They stay on that device and browser.

## 1.19.0 — 2026-12-25
- **New light, minimal look.** Off-white background, black buttons and selected choices, no purple or gradients, flatter tabs and lighter borders.
- **Style options fold away.** The muscle, chest hair, strict rules and Jewelry sparkle choices, and their helper text, now sit in one tap-to-open section under the prompt style. Its header shows what's switched on (for example "Legs · Chest hair: keep as is"). Everything works the same as before.

## 1.18.1 — 2026-12-23
- **Muscle edits keep clothes on.** A muscle preset (for example Legs) could turn long pants into shorts or bare covered skin to show the muscles. Every muscle edit now says to keep what the subject is wearing exactly as it is, with covered areas staying covered, and to show the bigger muscles only through how the fabric fits.

## 1.18.0 — 2026-12-23
- **Strict preservation rules** (new switch, on by default, shown when no prompt style is picked): your words go in as the EDIT REQUEST, followed by preservation rules (change only what you asked for; keep the person, pose, colors, lighting, background and every other detail as in the photo; add, remove or restyle nothing else) and the Strict Edit Constraints. Turn it off for a blank slate where only what you type is sent. Start over turns it back on.

## 1.17.2 — 2026-12-22
- **Start over clears all prompt presets** too: style (Muscle / Plastic gloss), muscle type, focus, chest hair, strict photo rules and Jewelry sparkle go back to their defaults, along with the photo and prompt. Model, quality, count and shape in Options are kept.

## 1.17.1 — 2026-12-21
- **Fix:** the simple editor covered other ZenCreator tools (like Face swap). It now opens by itself only on the home page or the Image Editor, steps aside when you go to another tool, and stays closed in that tab after you tap "Full site". The ✦ Simple editor button still opens it anywhere.

## 1.17.0 — 2026-12-19
- **Plastic gloss is back to your original 1.13 prompt**, with only these changes: one sentence "keep the subject's clothing exactly as it is, adding or removing nothing" (the original undressed the Santa photo); no "luxury editorial" and no list of furniture, decor, wood, stone or glass (they primed a new room); no "match the reference image" (none is sent); the jewelry section and the word "jewelry" are left out unless Jewelry sparkle is on. Everything added in 1.14.1–1.16.3 to the gloss text is removed (clothing section, garment lists, mesh, place words), since each of those named things the model then added.
- Kept from later versions: cutouts on white, the photo-count guard, Jewelry sparkle off by default.

## 1.16.3 — 2026-12-19
- **No hidden extra photos:** the photo kept from your last edit is now replaced (not added to) when you pick a new photo, so an old photo can't ride along as the base of the next edit. Adding a second photo on purpose still works, and a red note says how many photos will be sent together.
- Each edit card shows how many photos were sent, and a History result lists every photo that was sent with it.
- Plastic gloss: "same colors; never change the color of anything" (olive shorts had turned black).

## 1.16.2 — 2026-12-19
- **Fix:** an indoor photo came back on a boat at sea. 1.15.4 added "an outdoor scene stays outdoors with the same sky, water and structures", and naming sky and water primed the model to paint them in. All place and object nouns are gone from Plastic gloss and the cutout rule (also "rooms, scenery, furniture, decor"); they now just say keep the same location and background and add nothing new.
- Mesh, open weaves, holes and see-through fabric stay open and see-through, only glossier, instead of turning into solid vinyl.

## 1.16.1 — 2026-12-19
- Plastic gloss: thick, soft, knit and white or light-colored fabric now gets the same full vinyl treatment as thin fabric (a white hoodie only got a few streaks while red shorts went full vinyl). No garment types are named, so nothing new is primed.
- Shortened the lighting, color and "universal" sections (same meaning) so Plastic gloss with a cutout and Jewelry sparkle on still leaves about 400 characters for your own text. The universal section no longer mentions jewelry.

## 1.16.0 — 2026-12-19
- **Jewelry sparkle is off by default and turns off for every new photo.** Any jewelry wording in the prompt, even "only if present", made the model add bracelets and watches and float star glints in the sky on photos without jewelry. Now no jewelry text is sent at all unless you switch Jewelry sparkle on for a photo that has jewelry (Plastic gloss included).
- When on, the rule says glints sit on the metal or stones themselves, never in the air or background.

## 1.15.4 — 2026-12-18
- **Fix:** Plastic gloss swapped an outdoor pier for a luxury room, and jewelry sparkle added watches. The prompt no longer says "luxury editorial image" or lists furniture and decor to gloss; it says to keep the exact same location and background (outdoors stays outdoors, same sky and water) and to add no objects, rooms or scenery.
- Jewelry sparkle no longer lists item types: it applies only to jewelry already in the photo and says never to add jewelry, watches or accessories (bare wrists, ears and necks stay bare).

## 1.15.3 — 2026-12-18
- **Stronger jewelry sparkle:** the rule is now marked required and asks for mirror-bright metal, facets on any stones and several four-point star glints on each piece, obvious at first glance (plain gold chains get glints on their highlights too). In Plastic gloss it moved up, right after the main gloss section, so the model weighs it more. Two minor lines were trimmed to stay under 5,000 characters.

## 1.15.2 — 2026-12-18
- **Fix:** Plastic gloss's clothing section (1.15.1) listed garment types, and on photos without clothes the model added them. It now restyles only clothing already in the photo, and says never to add, invent or complete clothing, shoes or accessories: bare skin stays bare.

## 1.15.1 — 2026-12-18
- **Plastic gloss on clothes:** new CLOTHING section turns every garment (tops, pants, shorts, sweats, shoes, belts, bags) into high-shine wet-look latex/vinyl with mirror streaks along folds, keeping its color, print, logos and shape. The clothing rule now says garments stay on with the same cut and coverage, and only their finish changes. Removed lines that kept fabric matte ("preserve underlying textures", "no new materials").
- Trimmed repeated text (intensity list, final summary, a reference to a reference image that isn't sent) to stay under ZenCreator's 5,000-character limit.

## 1.15.0 — 2026-12-18
- **Jewelry sparkle** (new switch, on by default, works with any style or none): if the photo has jewelry, chains, pendants, earrings, rings, watches and grills glisten with polished metal, brilliant diamond facets and crisp four-point star glints, without adding or moving any piece. Plastic gloss's own jewelry section is replaced by the same rule.
- Shorter cutout and jewelry rules, so Plastic gloss with a cutout still leaves about 200 characters for what you type.

## 1.14.5 — 2026-12-18
- **Fix (iPhone):** big photos (iPhone cutouts are often 24–48 MP) were too large for Safari's canvas, so the transparency check failed silently and the cutout was sent with its hidden background. Photos are now scaled to 12 MP for the check and the white copy, and a failed check warns before spending credits.
- **Stronger Plastic gloss:** it now says the gloss must be strong and obvious on skin and clothing alike, and the "keep 50% of pixels unchanged" target (which fought the effect) is replaced by keeping geometry aligned.
- The version number shows next to "Image Editor", so screenshots show which version ran.

## 1.14.4 — 2026-12-18
- Cutout rule is now also added when you've hand-edited the full prompt (before, editing the full prompt dropped it, so the model could add a room behind a cutout).
- Every non-JPEG photo is checked for transparency, not only ones labelled PNG/WebP (iOS can hand over files without a type).
- If a photo already on ZenCreator can't be downloaded to check for transparency, the editor now says so before spending credits instead of sending it silently. Press Edit again to send anyway.

## 1.14.3 — 2026-12-18
- **Fix:** the Transparent PNG button only showed in the session the edit was made in, so it was missing on "Last edit" after a reload. The original transparent cutout is now also kept on ZenCreator (uploaded once, no credits), and the editor remembers which cutout goes with each flattened photo, so the button shows after a reload and on History results too.

## 1.14.2 — 2026-12-18
- **Fix:** editing a transparent result (for example "Edit this result" after Remove background) sent the transparent image as is, so the model saw mostly empty pixels and invented a new person and scene. Photos already on ZenCreator are now checked once before an edit; if transparent, a copy flattened onto white is uploaded and used, with the cutout note and the Transparent PNG button, like uploaded cutouts.
- The BEFORE side of the slider sits on a checkerboard, so a transparent original no longer shows the result through it.

## 1.14.1 — 2026-12-18
- Plastic gloss: the oiled-skin section now applies only to skin that's already visible, and says clothing stays on and covers exactly what it covers now (Seedream was still undressing the subject).

## 1.14.0 — 2026-12-18
- **Fix: cutouts no longer get their old background back.** A PNG cut out with a transparent background still stores the original photo's pixels under the transparent area, and ZenCreator's models read those pixels and ignore transparency, so the room behind the subject came back in the result. Photos with a transparent background are now flattened onto plain white before upload (shown with a "cutout" badge), and the prompt adds a CUTOUT BACKGROUND rule: keep the background plain white and don't add or restore any scenery.
- **Transparent PNG** button on results from a cutout: puts your cutout's own transparency back onto the result (works in the session the edit was made in).
- **Plastic gloss keeps clothing:** it now says never remove, open, unbutton, shorten or change any garment, and never reveal more skin.
- Thumbnails sit on a checkerboard so transparent photos are easy to spot.

## 1.13.2 — 2026-12-17
- **Fix (iPhone):** the edit screen no longer turns wider than the phone after an edit. A long prompt title (like Plastic gloss) stretched the results area to 760px, so the picture looked zoomed in and the page slid sideways. Results now fit the screen width, and pictures are capped a bit lower (62% of the screen height) so the whole picture and its buttons fit.
- **Smoother before / after slider:** drag anywhere on the picture, or tap a spot, and the divider follows your finger straight away (it no longer uses a hidden range control). Swiping up or down still scrolls. The divider has a round handle, and arrow keys move it on a computer.

## 1.13.1 — 2026-12-17
- Automatic updates on iPhone: the userscript now has update links to this repo, so the Userscripts app (or Tampermonkey) picks up each new version without saving the file again.

## 1.13.0 — 2026-12-17
- **Prompt styles are optional.** The choice is now **Muscle** or **Plastic gloss**, and neither is picked by default: with none picked, only what you type is sent, so you can start from scratch. Tap a style to use it and tap it again to go back to none. The strict photo rules, muscle and chest hair options show only while Muscle is picked.
- Styles live in one list (`STYLES` in app.js: id, label, note, full prompt text), so new custom styles can be added without other changes.

## 1.12.2 — 2026-12-17
- **Fix:** background removal failed with "Model BACKGROUND_REMOVER runs only through operation remove_background". ZenCreator's public API doesn't allow that model outside its own app, so background removal now uses **Seedream 5.5 with transparent_background** (≈2 credits at 1K), with a prompt that describes the subject alone, as ZenCreator requires for a transparent PNG. Background remover is removed from the model list.
- A prompt over ZenCreator's 5,000-character limit is caught before sending (Plastic gloss uses about 4,500 of them).

## 1.12.1 — 2026-12-17
- The Remove background chip now stays highlighted while background removal is on, and a green note says so (and that Plastic gloss / Default prompt choices aren't used for that edit). Tap the chip again to turn it off. The prompt choices dim while it's on.

## 1.12.0 — 2026-12-17
- **Background removal makes the background transparent by default.** The Remove background chip (or typing just "remove background") now uses ZenCreator's Background remover model and asks for a transparent PNG with clean edges, whatever model is picked in Options. The Options line shows "Remove background → transparent" while this is on.
- Results now sit on a checkerboard, so transparent areas are easy to see.

## 1.11.0 — 2026-12-17
- New **Prompt** choice above the options: **Default (muscle)** or **Plastic gloss**. Plastic gloss sends the full "Master Plastic-Gloss Style Transfer" prompt (liquid-glass, wet-look, high-gloss finish that keeps the photo, person and pose as they are). The muscle and chest hair options hide while it's picked. Anything typed in the box is added as an ADDITIONAL REQUEST. The choice is remembered.

## 1.10.0 / 1.9.0 — 2026-12 (made outside this repository; synced from the mini PC)
- Chest hair choices (Leave out, Keep as is, Add more); body stays the same unless a muscle option is picked.
- The full prompt can be edited by hand before sending; Undo goes back to the built prompt.
- The last photo and prompt stay in the editor after a reload; Start over clears them.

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
