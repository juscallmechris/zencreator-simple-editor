# Release rules

- Every change bumps the version in BOTH `extension/manifest.json` and `const VERSION` in `extension/app.js`, and adds a `CHANGELOG.md` entry.
- Then run `node build.js` and commit `dist/zencreator-simple-editor.user.js` and `dist/zencreator-simple-editor.meta.js` with the change.
- Installed copies update from `main` via `@updateURL`/`@downloadURL`, and only when `@version` goes up, so a change merged without a version bump never reaches the phone.
