# GYM

Gym management app — React frontend + Express API.

## Structure

```
GYM/
├── client/                 # React + Vite + TypeScript
│   └── src/
│       ├── api/            # fetch wrapper for calling the API
│       ├── components/     # shared UI (layout/, ...)
│       ├── pages/          # one file per screen
│       ├── routes/         # React Router setup
│       ├── hooks/          # custom hooks
│       ├── types/          # shared TS types
│       └── utils/
└── server/                 # Node + Express + TypeScript
    └── src/
        ├── config/         # env vars
        ├── middleware/     # error handling, auth (later)
        ├── modules/        # one folder per feature (members/, classes/, ...)
        ├── routes/         # mounts all module routers under /api
        ├── lib/            # db client, helpers
        ├── app.ts          # express app
        └── index.ts        # starts the server
```

## Getting started

```bash
npm install
cp server/.env.example server/.env
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:4000/api/health
