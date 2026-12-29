# Think Extraordinary

Mock-test app: `public/index.html` (frontend) + `server.ts` (Express API).
All data (students, tests, results, admins) is saved in `data/store.json`.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in
3. `npm run dev` then open http://localhost:3000

## Admin
Tap the bulb logo 5 times on the home screen (or open `/#admin`).
First run: create the Super Admin with the email set in `SUPER_ADMIN_EMAIL` (iamashish471@gmail.com) and your secret `SETUP_CODE`.

## Students
New student: name + 4-6 digit PIN gives an ID. Later: ID + PIN to log in.

## Deploy
The server keeps everything in one process and one JSON file, so host it where
the disk is permanent (Render, Railway, Fly.io). Serverless hosts such as Vercel
lose the file between requests.
- Render: New > Blueprint > pick this repo (uses `render.yaml`, 1 GB disk at `/data`).
- Set `SUPER_ADMIN_EMAIL`, `SETUP_CODE` and `GEMINI_API_KEY` in the dashboard.

## 3D winner characters
The first-rank popup shows a 3D boy or girl (PBR materials, three.js). Source: `src/celebrate3d.src.js`.
After editing it run `npm install` then `npm run build:3d` to rebuild `public/celebrate3d.js`.
