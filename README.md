# E-Kaunseling: Sahabat Bukan Pembuli

Static site, no build step. Vercel serves it, Firestore stores bookings.

## Start here (people and Claude)
1. `CLAUDE.md`: who does what and the project rules.
2. `docs/HANDOFF.md`: history of the earlier chats and what is still pending. `docs/` is private: it travels in the zip but is not in git, so a fresh clone will not have it.

## Set up on another computer
1. Unzip anywhere. Keep the hidden `.git` folder.
2. Install [Python](https://www.python.org/downloads/) (tick "Add python.exe to PATH") for local testing, and [Git](https://git-scm.com/downloads) if you will push.
3. Open the folder in Claude Code and say: "Read README.md and docs/HANDOFF.md, then tell me where we are."
4. To push, sign in to GitHub on that computer. Repository: https://github.com/NurFathiah99/ekaunselingv1

| File | Purpose |
|---|---|
| `index.html` | Public booking page |
| `admin.html` | Counsellor login and booking list (`/admin`) |
| `css/tokens.css`, `css/style.css` | Design system for both pages (copied from the design reference) |
| `css/laman.css` | Spacing between page sections |
| `img/logo.png`, `img/ikon.png` | Main logo and browser tab icon |
| `img/gambar.svg` | Small pictures in the logo style, used by name: `img/gambar.svg#chat` |
| `img/ikon-telefon.png`, `img/kongsi.png` | Phone home-screen icon and shared-link picture |
| `js/tetapan.js` | **Edit this** for holidays, places per time and counsellor names (names and the limit of 5 are also in `firestore.rules`) |
| `js/semak.js` | Booking status check |
| `js/baca.js`, `audio/` | "Baca kuat" button and its Malay recordings. If wording on the page changes, edit `local/skrip-suara.json` and run `local/buat-suara.py`. Voice: [facebook/mms-tts-zlm](https://huggingface.co/facebook/mms-tts-zlm) by Meta, CC BY-NC 4.0 (**non-commercial use only**) |
| `js/prefs.js`, `js/main.js` | Design system behaviour: reading settings, menu, form steps, dialogs |
| `firebase-config.js` | Loads the Firebase settings; picks the fake database on localhost |
| `api/config.mjs` | Vercel Function that gives the pages the `FIREBASE_` values |
| `firestore.rules` | Paste into Firebase console > Firestore > Rules, then Publish |
| `api/maklum.mjs`, `api/_emel.mjs` | Vercel Function that e-mails the counsellors about a new booking, and the e-mail text |
| `vendor/firebase.js` | Bundled Firebase SDK, do not edit |

Firebase project: `ekaunselingv1`. Its web config is in `.env` as `FIREBASE_...` and must also be in Vercel > Environment Variables, or bookings and login stop working. These values are public by design; `firestore.rules` protects the data.

## Local testing
Double-click `UJI-LAMAN.bat` (needs Python), or run `python local/server.py`. Guide for non-developers: `PANDUAN-UJIAN.md`.

On `localhost` the pages use a fake in-browser database (`local/local-db.js`), so live data is never touched. It does not enforce `firestore.rules`.

## Deploy
Live at https://ekaunseling.nurfathi.me (Vercel). If `firestore.rules` changed, publish it in the Firebase console as well; a git push does not do that.

## E-mail to counsellors
After a booking is saved, the page calls `/api/maklum`, which sends an e-mail through [Resend](https://resend.com). The e-mail has the session time and a link to `/admin` only, never student details. If it fails, the booking is still saved.

The values live in `.env` in the project folder (ignored by git and Vercel uploads). Fill it in, then import the same file in Vercel > Project > Settings > Environment Variables and redeploy:

| Name | Value |
|---|---|
| `RESEND_API_KEY` | API key from Resend. Never put it in this repository |
| `KAUNSELOR_EMEL` | Counsellor addresses, separated by commas. All recipients see each other |
| `EMEL_DARI` | Sender on a domain verified in Resend, for example `E-Kaunseling <makluman@nurfathi.me>` |

Without a verified domain, Resend only delivers to the address that owns the Resend account.
Locally, `local/server.py` reads `.env` and sends a real e-mail for each test booking; the result is shown in "Peti e-mel ujian" in the green bar. With an empty `.env`, or with `python local/server.py --tanpa-emel`, nothing is sent. This tests the key, sender and recipients, not the Vercel Function itself. Failures on the live site are in the Vercel function logs.

## Add a counsellor
Firebase console > Authentication > Users > Add user. That account can use `/admin` straight away. To remove someone, disable or delete the user there.

Every account can read and delete bookings, so **Authentication > Settings > User actions > Enable create (sign-up) must stay off**, and no other sign-in method may be turned on. Otherwise strangers could make an account and read student data.

## Booking data
One booking is three documents saved together: `slots/{date_hour_place}` (public, no personal data), `tempahan/{random id}` (the form, counsellors only) and `semakan/{reference}` (status only, readable by whoever knows the reference). Publish `firestore.rules` and push the site at the same time: the old site does not work with the new rules, or the reverse.

## Check the rules after publishing
1. Make a test booking. It should appear in `/admin`.
2. Open the site again: that slot should be unavailable.
3. In a private window, open (replace PROJECT_ID):
   `https://firestore.googleapis.com/v1/projects/PROJECT_ID/databases/(default)/documents/tempahan`
   It MUST show `PERMISSION_DENIED`. If you see bookings, the rules are not published. Take the site down until fixed.

Delete test bookings in `/admin` when finished. Never publish Firestore "test mode" rules.
Never put a service account JSON file in this repository.
