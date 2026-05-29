# AssetTag Pro — Deployment Guide

A complete, follow-along guide to take the app from the zip file to a live, installable PWA syncing to Google Sheets and Drive.

There are two halves to set up, and they live in different places:

1. **The web app** (`index.html`, `sw.js`, `manifest.json`, icons) → goes on a web host (Hostinger or GitHub Pages).
2. **The backend** (`AssetTag-AppsScript.gs`) → goes inside your Google Sheet, not on the web host.

Do them in this order: Google backend first, then the web app, then connect the two.

---

## Part A — Google backend (Sheet + Drive + Apps Script)

### A1. Create the Drive folder for photos
1. Go to [drive.google.com](https://drive.google.com) → **New** → **Folder** → name it e.g. `Asset Photos`.
2. Open the folder. Look at the browser address bar:
   `https://drive.google.com/drive/folders/`**`1aBcD…XyZ`**
3. Copy that last segment — this is your **Folder ID**. Keep it handy.

### A2. Create the Sheet
1. Go to [sheets.google.com](https://sheets.google.com) → blank sheet → name it e.g. `Asset Register`.
2. In **row 1**, type these 11 headers, one per column (A to K):

   | A | B | C | D | E | F | G | H | I | J | K |
   |---|---|---|---|---|---|---|---|---|---|---|
   | Timestamp | Asset Tag | Category | Description | Condition | Site | Auditor | Latitude | Longitude | Photo (preview) | Photo Link |

3. From the address bar:
   `https://docs.google.com/spreadsheets/d/`**`1XyZ…AbC`**`/edit`
   Copy the middle segment — this is your **Sheet ID**.

### A3. Install the Apps Script
1. In the Sheet: **Extensions** → **Apps Script**.
2. Delete any starter code in the editor.
3. Open `AssetTag-AppsScript.gs` from the bundle, copy the whole thing, paste it in.
4. Click the **Save** (disk) icon.

### A4. Deploy the script as a Web App
1. Click **Deploy** (top right) → **New deployment**.
2. Click the gear icon → select **Web app**.
3. Set:
   - **Description**: `AssetTag endpoint`
   - **Execute as**: **Me**
   - **Who has access**: **Anyone**
4. Click **Deploy**.
5. Google will ask you to **authorise** — click through, choose your account, click **Advanced** → **Go to (project name) unsafe** → **Allow**. (This warning is normal for personal scripts; it appears because the script isn't published to the Google Marketplace.)
6. Copy the **Web app URL** — it ends in `/exec`. This is your **Script URL**.

> **Test it:** paste the `/exec` URL into a browser. You should see `{"status":"ok","msg":"AssetTag Pro endpoint is live"}`. If you do, the backend works.

You now have three values: **Script URL**, **Sheet ID**, **Folder ID**.

---

## Part B — Host the web app

Pick **one** of the two options below. Both give you free HTTPS, which the app requires (camera, GPS, and service workers only work over HTTPS).

### Option 1 — Hostinger (recommended for you)
1. Log in to Hostinger → **hPanel** → **Files** → **File Manager**.
2. Navigate to `public_html`. (To keep the app in its own subfolder, create one, e.g. `public_html/assets`, and work inside it — the live URL becomes `yourdomain.com/assets/`.)
3. Upload these files into that folder, all at the **same level**:
   - `index.html`
   - `sw.js`
   - `manifest.json`
   - `icon-192.png`
   - `icon-512.png`
   - `icon-maskable.png`
   - `apple-touch-icon.png`
   - (You can upload the zip and use File Manager's **Extract** option, then move the files out of the `assettag-pwa` subfolder so they sit directly in `public_html` or your chosen subfolder.)
4. Confirm SSL is active: hPanel → **Security** → **SSL** should show "Active". If not, install the free SSL certificate.
5. Visit `https://yourdomain.com/` (or `/assets/`).

> **Critical:** `sw.js` and `manifest.json` must be siblings of `index.html`, not in a nested folder. The service worker's offline scope is the folder it is served from, so if `sw.js` sits one level up or down, offline mode silently won't register.

### Option 2 — GitHub Pages (free, no domain needed)
1. Create a free account at [github.com](https://github.com), then **New repository** → name it e.g. `assettag` → **Public** → **Create**.
2. On the repo page → **Add file** → **Upload files** → drag in all seven web files (everything except the `.gs` script). Commit.
3. Go to **Settings** → **Pages** → under "Build and deployment", set **Source** to `Deploy from a branch`, **Branch** to `main` / `root` → **Save**.
4. Wait ~1 minute. Your live URL appears at the top of the Pages settings: `https://yourusername.github.io/assettag/`.

---

## Part C — Connect the app to Google

1. Open your live URL in **Chrome** on your phone (or any browser).
2. Tap the **⚙️ Settings** tab.
3. Paste in:
   - **Apps Script Web App URL** → your `/exec` Script URL
   - **Google Sheet ID** → your Sheet ID
   - **Google Drive Folder ID** → your Folder ID
4. Tap **Save Configuration**. The status panel below should show "✓ Configured".

---

## Part D — Install on the phone

1. With the live URL open in Chrome, tap the **⤓ Install app** chip at the bottom (it appears automatically), **or** use the browser menu → **Add to Home Screen** / **Install app**.
2. The app icon lands on the home screen and launches full-screen with no browser bar.
3. **iPhone note:** Safari doesn't show the install chip — use Safari's **Share** button → **Add to Home Screen**.

---

## Part E — Verify everything works

Run this checklist once after setup:

1. **Offline launch** — turn on airplane mode, tap the home-screen icon. The app should open normally (this confirms the service worker cached it).
2. **Capture offline** — fill a record with airplane mode on, save it. It should show "⏳ Pending" in Records.
3. **Auto-sync** — turn airplane mode off. Within a moment the record flips to "☁ Synced" and a new row appears in your Sheet, with the photo rendered in the **Photo (preview)** column.
4. **Mandatory field** — try saving with a blank Asset Tag. It should block you with a red error. Everything else is optional.
5. **CSV backup** — on the Records tab, tap **Export all to CSV** to confirm the local backup works independently of Google.

---

## Troubleshooting

| Symptom | Cause / Fix |
|---|---|
| App won't install / no chip | Not served over HTTPS, or `manifest.json` / icons not at the same level as `index.html`. |
| Records stuck on "Pending" | Script URL wrong, or `/exec` URL not deployed with access = **Anyone**. Re-test the URL in a browser. |
| Sheet row appears but photo cell is blank | Drive folder sharing is locked down. The script sets each file to "Anyone with link", but a restricted parent folder can override it — relax the folder's sharing, or check the **Photo Link** column opens the image. |
| Camera / GPS won't open | HTTPS missing, or you opened the file locally instead of from the live URL. Permissions are only granted on a real HTTPS origin. |
| Old version keeps loading after an update | In `sw.js`, change `CACHE_VERSION` from `assettag-v1` to `v2` (or higher) and re-upload. This forces installed phones to discard the cache and pull the new files. |
| "This app isn't verified" on deploy | Normal for personal Apps Scripts. Click **Advanced** → **Go to project (unsafe)** → **Allow**. |

---

## Updating the app later

1. Edit `index.html` (or any file).
2. Bump `CACHE_VERSION` in `sw.js` (e.g. `assettag-v1` → `assettag-v2`).
3. Re-upload the changed files to your host.
4. Installed phones pick up the new version on next launch (may take one extra refresh).

If you change the **Apps Script**, you must also re-deploy it: **Deploy** → **Manage deployments** → pencil/edit icon → **Version: New version** → **Deploy**. The `/exec` URL stays the same.
