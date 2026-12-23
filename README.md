# Smart Armour

## Run the frontend

Open `frontend/index.html` in a browser, or serve the `frontend` directory with any static server. It includes a full localStorage-backed demo mode.

## Run the API

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The REST API is available on `http://localhost:5000`. Configure the Firebase Admin service account values in `backend/.env`; without them, the API transparently uses in-memory demo storage.

## Firebase web client

The supplied browser configuration lives separately in `frontend/firebase-config.js` and is ignored by Git. To use another Firebase project, replace its values with the template in `frontend/firebase-config.js.example`. The dashboard continues working without direct Firebase access through localStorage demo mode.

## Netlify deployment

Deploy the complete `Smartarmor` folder through a Git repository or Netlify CLI, not only `frontend`. The included `netlify.toml` publishes `frontend` and deploys the serverless API in `netlify/functions/api.js`. The browser Firebase configuration is intentionally separate in `frontend/firebase-config.js`; it must be committed with the frontend. Do not commit `backend/.env`.

In Netlify, add this environment variable before deploying:

```text
FIREBASE_DATABASE_URL=https://smart-armour-default-rtdb.asia-southeast1.firebasedatabase.app
```

The deployed site uses `/api/*` automatically, while localhost keeps using `http://localhost:5000/api/*`. Firebase Realtime Database remains the shared persistent data store for the ESP32, dashboard, forms, and Netlify API.
