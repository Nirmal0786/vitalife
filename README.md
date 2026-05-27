# VitaLife 🌱 — Your Personal Health App

## Run locally in 3 commands

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Deploy to the web FREE (Vercel)

1. Push this folder to GitHub:
```bash
git init
git add .
git commit -m "VitaLife v1"
git remote add origin https://github.com/YOUR_USERNAME/vitalife.git
git push -u origin main
```

2. Go to https://vercel.com → "New Project" → Import your GitHub repo → Deploy
   - Build command: `npm run build`
   - Output dir: `dist`
   - Done! You get a live URL like `vitalife.vercel.app`

## Install on phone (PWA)

**Android:** Open your Vercel URL in Chrome → tap the 3-dot menu → "Add to Home Screen"

**iPhone:** Open in Safari → tap Share → "Add to Home Screen"

It will install like a real app — no App Store needed.

## Project structure

```
vitalife/
├── src/
│   ├── main.jsx        # React entry point
│   ├── App.jsx         # Root component
│   ├── VitaLife.jsx    # Full app (all screens)
│   ├── storage.js      # localStorage persistence
│   └── index.css       # Base styles
├── public/
│   └── favicon.svg
├── index.html
├── vite.config.js      # Vite + PWA config
├── vercel.json         # Vercel routing
└── package.json
```

## Next steps (see roadmap)

- [ ] Step 5: Add Supabase auth → swap storage.js for supabase.js
- [ ] Step 7: Add OneSignal push notifications
- [ ] Step 8: Add Claude API food photo analysis
- [ ] Step 9: Add Health Connect / HealthKit step sync
- [ ] Step 10: Build Android APK with Capacitor

## Supabase setup (when ready)

```bash
npm install @supabase/supabase-js
```

Create `.env.local`:
```
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Tech stack
- React 18 + Vite
- PWA (offline, installable)
- localStorage (no backend yet)
- Deployed on Vercel (free)
