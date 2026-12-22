# E-Kaunseling: Sahabat Bukan Pembuli

Static site, no build step. Vercel serves it, Firestore stores bookings.

| File | Purpose |
|---|---|
| `index.html` | Public booking page |
| `admin.html` | Counsellor login and booking list (`/admin`) |
| `firebase-config.js` | Paste your Firebase web config here |
| `firestore.rules` | Paste into Firebase console > Firestore > Rules, then Publish |
| `vendor/firebase.js` | Bundled Firebase SDK, do not edit |

Until `firebase-config.js` is filled in, the site runs in demo mode and saves nothing.

## Add a counsellor
1. Firebase console > Authentication > Users > Add user. Copy the User UID.
2. Firestore > collection `kaunselor` > new document. Document ID = that UID. Add field `nama` (string).

## Check the rules after publishing
1. Make a test booking. It should appear in `/admin`.
2. Open the site again: that slot should be unavailable.
3. In a private window, open (replace PROJECT_ID):
   `https://firestore.googleapis.com/v1/projects/PROJECT_ID/databases/(default)/documents/tempahan`
   It MUST show `PERMISSION_DENIED`. If you see bookings, the rules are not published. Take the site down until fixed.

Delete test bookings in `/admin` when finished. Never publish Firestore "test mode" rules.
Never put a service account JSON file in this repository.
