# AI Tools Studio

Monorepo for AI Tools Studio website:
- frontend/ — React + Vite frontend
- backend/ — Node.js + Express backend with example AI endpoints

## How to run locally

### Backend
```bash
cd backend
npm install
cp .env.example .env   # add your API keys
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend communicates with backend endpoints:
- /api/enhance-image
- /api/enhance-video
- /api/remove-bg-image
- /api/remove-bg-video
- /api/generate-subtitles

## Deployment to Render

1. Push this repo to GitHub (Public)
2. Go to [Render.com](https://render.com)
3. New + → Web Service → Connect GitHub → Select repo
4. Build Command: `npm install && npm run build`
5. Start Command: `npm start`
6. Add API keys in Environment variables
