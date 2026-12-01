# Vertéa

Personal training app: sign up, set up your profile (height, weight, gender, goal),
pick or build a workout program, train in workout mode and follow your progress.

React + Vite client, Express API, SQLite database.

## Brand

- Colours: cream `#f6f0e5` and forest green `#24402e` (light, default); dark forest `#0b130e` with sage `#a9cfa6` in iOS Dark Mode. All colours are tokens at the top of `client/src/index.css`.
- Wordmark and page titles: **Libre Caslon Text** (bundled via `@fontsource`, OFL licence).
- Logo files: `design/brand/` (source artwork); generated app icons in `client/public/icons/` and `client/public/brand/`.

## Features

- **Accounts**: email + password; the session is an httpOnly cookie (7 days).
- **Onboarding & profile**: gender, height, weight and main goal (lose weight, build
  muscle, get stronger, stay fit). Weight changes are kept as a history.
- **Exercises**: 1,324 exercises with animated demonstrations, search and filters by body
  part, muscle and equipment. Tap the animation to see it full size.
- **Programs**: ready-made programs suggested for the user's goal, or build your own:
  days, exercises, sets/reps notes (e.g. "4 sets × 8 reps, rest 90 s") and reordering.
- **Workout mode** (full screen): a strip of exercise thumbnails, one exercise at a time
  with its animation, kg/reps per set with a ✓ per set, the previous workout's numbers and
  your best set, and a rest timer. The workout in progress is kept on the device, so it
  survives closing the app ("Workout restored"), and a floating bar leads back to it.
- **Analytics**: weight trend, BMI, workouts per week, weekly streak, time trained,
  volume lifted (kg × reps), personal bests and muscles trained.
- **iPhone app**: dark, mobile-first UI with a bottom tab bar; installable from Safari
  (Add to Home Screen) and opens full screen with its own icon.
- **Exercise media on black**: the white background of the GIFs/images is removed in the
  browser (`client/src/utils/mediaKnockout.ts`).

## Structure

```
GYM/
├── client/                 # React + Vite + TypeScript
│   └── src/
│       ├── api/            # fetch wrapper + typed endpoints
│       ├── components/     # layout, charts, exercises, programs, shared UI
│       ├── context/        # auth (signed-in user)
│       ├── hooks/
│       ├── pages/          # one file per screen
│       ├── routes/         # React Router setup + auth guards
│       ├── types/
│       └── utils/
└── server/                 # Node + Express + TypeScript
    ├── data/               # exercises.json (+ gym.db, created on first start)
    ├── scripts/            # import-exercises.mjs
    └── src/
        ├── config/         # env vars
        ├── lib/            # SQLite client + schema, HTTP helpers
        ├── middleware/     # auth, error handling
        ├── modules/        # auth, profile, exercises, programs, workouts, stats
        └── routes/         # mounts all module routers under /api
```

## Getting started

```bash
npm install
cp server/.env.example server/.env   # then set JWT_SECRET to a long random string
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:4000/api/health

The SQLite database (`server/data/gym.db`) is created automatically on first start.

## Use it on an iPhone

1. Run `npm run dev:phone` (like `npm run dev`, but the app is also reachable from other
   devices on your network). Vite prints a **Network** address, e.g. `http://192.168.1.20:5173`.
2. Connect the iPhone to the same Wi-Fi and open that address in **Safari**.
3. Tap **Share → Add to Home Screen**. Vertéa then opens full screen from its icon.

Windows may ask to allow Node.js through the firewall; allow it on private networks.
To use the app away from your Wi-Fi, it needs to be deployed to a server with HTTPS.

## Exercise data and media

Exercise data comes from
[hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset).
The text (names, muscles, instructions) is MIT-licensed. The **GIFs and images are
© Gym visual** and are *not* covered by that license. The app loads them from the dataset
repo and shows the required credit. **Before releasing the app publicly, get a license
from [Gym visual](https://gymvisual.com/) or replace the media with your own.** The media
URL is configurable with `EXERCISE_MEDIA_BASE_URL`. See `server/data/README.md`.

To regenerate `server/data/exercises.json`:

```bash
cd server && node scripts/import-exercises.mjs            # downloads from GitHub
cd server && node scripts/import-exercises.mjs file.json  # or from a local copy
```
