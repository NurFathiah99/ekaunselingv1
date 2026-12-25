# E-Kaunseling: Sahabat Bukan Pembuli

At the start of a session, read `README.md`, and `docs/HANDOFF.md` if it exists.

## Who works on this
- **Fathiah** (counselling student, not a coder): develops and tests locally. Reply in her language (casual Malay or English), in simple steps, without jargon. Make the file edits yourself. Do not commit or push for her.
- **Azmin** (developer): commits, pushes and deploys. Live site: ekaunseling.nurfathi.me (Vercel).

## Local testing
- Double-click `UJI-LAMAN.bat` (runs `local/server.py`, opens http://localhost:5500).
- On localhost, `firebase-config.js` loads `local/local-db.js`, a fake database in the browser. Live data is never touched.
- If a page starts using a new Firebase function, add it to `local/local-db.js` too.

## Rules
- The fake database does not enforce `firestore.rules`. When a booking field changes, update `index.html`, `admin.html` and `firestore.rules` together, and tell Azmin the rules must be published in the Firebase console, or live bookings will be rejected.
- Show user text with `textContent`, never `innerHTML`.
- Keep the prototype banner. Use made-up data only (users are under 18).
- Call the team "kaunselor pelatih UMT", not "kaunselor berdaftar".
- Keep `docs/` (private notes) out of git. The repository is public.
- Do not edit `vendor/firebase.js`.
