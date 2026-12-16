# Christmas Wonderland — Wish Sky update

This patch targets the previous Korean + anonymous wishes patch. It does not include `src/services/wishConfig.js`, `vite.config.js`, `.github`, package files or `.git`, so your configured Supabase project and correct GitHub Pages deployment stay intact. It adds a dedicated star-filled modal, not clickable stars in the existing Three.js scene. The original wish animation remains unchanged.

## 1. Prepare your existing local folder

In VS Code PowerShell, from your existing repo:

```powershell
git status
git branch --show-current
git remote -v
git pull --ff-only origin main
```

Use your current local `main` branch, with a clean working tree and the correct remote. Stop if a command fails, or commit/stash unrelated local edits before applying the ZIP. Review changed files if you customized them after the previous patch.

## 2. Migrate your existing Supabase database FIRST

Go to the same Supabase project's SQL Editor. Open `supabase/public-wishes.sql` from the patch and run the entire file. Do NOT rerun `setup.sql` or create a new project. Existing data is preserved; both new fields default to false. Existing clients can still submit private wishes. Review any custom policies if you changed the original schema.

- `share_publicly`: explicit visitor consent; defaults false.
- `approved`: owner moderation; defaults false; visitor cannot set it.
- Only records with both flags true are readable through the public API. Visitors can insert but cannot update or delete any row. Public reads allow only ID, nickname, wish and creation date. The public API is intended for public messages, so third parties may copy them. Do not publish old private wishes without consent.

## 3. Apply the patch

With the ZIP in Downloads:

```powershell
Expand-Archive -LiteralPath "$HOME\Downloads\Christmas-Constellation-Patch.zip" -DestinationPath "." -Force
git status --short
npm run dev
```

The archive has its files at the repository root. If you put it elsewhere, adjust the path. This is a replacement/addition ZIP, not a Git diff. No dependencies need installing if the original project already works.

## 4. Test and moderate

1. Enter Wonderland; choose Make a Wish. Submit one with sharing unchecked.
2. Submit a second wish with the checkbox checked; both submissions should retain the original star animation.
3. Supabase > Table Editor > christmas_wishes. Find the second record and verify `share_publicly=true`, `approved=false`. Change ONLY `approved` to true for the opted-in entry. Do not approve an entry containing personal details or offensive content.
4. Open Wish Sky; refresh. The approved wish should appear; the private and pending entries should not. Click a star. Test the English/Korean toggle, page buttons, empty sky and mobile screen. Test fallback if available using the project's existing fallback option. Visitor-written content is displayed verbatim, not machine-translated.
5. Set `approved=false` to hide an entry from future requests. Visitors who have already seen it may have retained copies. Visitors can still spam submissions; moderation protects the public display but not storage quotas. There is no CAPTCHA or server-side throttling in this version.

## 5. Deploy

Stop dev server (Ctrl+C). Then:

```powershell
npm run build
git diff --stat
git add index.html src/main.js src/fallback/fallback2d.js src/i18n/ko.js src/interactions/wishForm.js src/interactions/constellation.js src/interactions/constellation.css src/services/wishStore.js supabase/public-wishes.sql CONSTELLATION-GUIDE.md
git diff --cached --stat
git commit -m "Add moderated public Christmas wish constellation"
git push
```

Check GitHub Actions and hard-refresh your website after deployment. Your local branch should track the correct origin/main as configured in the earlier Git fix.

## Files

- `index.html` — sharing checkbox, new dock button, accessible modal.
- `src/interactions/constellation.js` — loads public wishes, page navigation, click-to-reveal, refresh, close.
- `src/interactions/constellation.css` — responsive navy/gold sky, reduced-motion support.
- `src/interactions/wishForm.js` — passes the consent flag and disables it while sending.
- `src/services/wishStore.js` — POST consent; GET public rows via the existing Supabase config.
- `src/i18n/ko.js` — Korean copy.
- `src/main.js` — connects the modal to the 3D navigation and pauses scene controls while open.
- `src/fallback/fallback2d.js` — adds Wish Sky to the lightweight experience.
- `supabase/public-wishes.sql` — non-destructive migration with RLS and limited grants.

## Verification

JavaScript syntax checks passed. An isolated Chromium test with mocked API responses passed for mobile modal rendering, 20-star pagination, refresh/error/empty states, English/Korean switching, text-only user rendering, both consent submission paths, resetting the form and Escape. The full Vite/Three.js build and live Supabase migration were not executed here; verify locally before publishing. The source baseline was the previously delivered patch, not a fresh copy of your current local folder.
