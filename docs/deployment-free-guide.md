# Free Hosting Deployment Guide ($0 / No Credit Card: Vercel + Render + MongoDB Atlas)

> **Update:** Hugging Face Spaces now requires a paid PRO plan for Docker and Gradio compute Spaces (only Static Spaces remain free). To keep hosting **100% free with zero credit card**, `ai-service` now uses `requirements-render.txt` + Gemini Cloud Embeddings (`gemini-embedding-001`) instead of local PyTorch—keeping RAM under ~150 MB so **both** `backend` and `ai-service` run smoothly on **Render Free (512 MB RAM)**!

---

## Architecture (100% Free Tier)

- **Database:** MongoDB Atlas M0 (512 MB free forever — already set up)
- **AI Service (`ai-service/`):** Render Free Web Service (Docker — includes PyMuPDF, `python-docx`, Tesseract OCR, FAISS, and Gemini Embeddings)
- **Main Backend (`backend/`):** Render Free Web Service (Node.js / Express — enforces 10 MB/file & 100 MB/user quota)
- **Frontend (`frontend/`):** Vercel Free Hobby Plan (React + Vite SPA)

---

## Step 1: Push Your Code to GitHub

1. Create a new empty repository on GitHub (e.g., `LegalEase-AI`).
2. Push your committed `main` branch:
   ```powershell
   cd C:\Users\karan\.gemini\antigravity\scratch\LegalEase-AI
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/LegalEase-AI.git
   git push -u origin main
   ```

---

## Step 2: Deploy `ai-service` on Render (Free Docker Web Service)

1. Sign in at https://dashboard.render.com with GitHub.
2. Click **New → Web Service** and choose your `LegalEase-AI` repository.
3. Configure:
   - **Name:** `legalease-ai-service`
   - **Root Directory:** `ai-service`
   - **Language / Runtime:** `Docker`
   - **Instance Type:** `Free`
4. Add **Environment Variables**:
   - `AI_SERVICE_INTERNAL_KEY` = `<generate a 64-char random secret>`
   - `LLM_PROVIDER` = `gemini`
   - `GEMINI_API_KEY` = `<your Gemini API key>`
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `EMBEDDING_BACKEND` = `gemini`
5. Click **Deploy Web Service**.
6. Once live, open `https://<your-ai-service>.onrender.com/health` and confirm `"status": "ok"`.

---

## Step 3: Deploy `backend` on Render (Free Node.js Web Service)

1. On Render, click **New → Web Service** and select the same `LegalEase-AI` repository.
2. Configure:
   - **Name:** `legalease-ai-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
3. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your MongoDB Atlas URI with %40 in password>`
   - `JWT_SECRET` = `<generate a 64-char random secret>`
   - `JWT_EXPIRES_IN` = `2h`
   - `MAX_FILE_SIZE_MB` = `10`
   - `MAX_USER_STORAGE_MB` = `100`
   - `AI_SERVICE_URL` = `https://<your-ai-service>.onrender.com`
   - `AI_SERVICE_API_KEY` = `<EXACT same value as AI_SERVICE_INTERNAL_KEY>`
   - `CORS_ORIGIN` = `https://<your-app>.vercel.app` *(update right after Step 4)*
   - *(Optional — for Google Sign-In OAuth):*
     - `GOOGLE_CLIENT_ID` = `<from Google Cloud Console → OAuth 2.0 Client ID>`
     - `GOOGLE_CLIENT_SECRET` = `<from Google Cloud Console>`
     - `GOOGLE_CALLBACK_URL` = `https://<your-backend>.onrender.com/api/auth/google/callback`
     *(In Google Cloud Console, add `https://<your-backend>.onrender.com/api/auth/google/callback` under Authorized redirect URIs.)*
4. Confirm **MongoDB Atlas → Security → Network Access** allows `0.0.0.0/0`.
5. Once live, verify `https://<your-backend>.onrender.com/health` returns `"status": "ok"`.

---

## Step 4: Deploy `frontend` on Vercel (Free)

1. Sign in at https://vercel.com with GitHub and click **Add New → Project**.
2. Import your `LegalEase-AI` repository and set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
3. Add **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-backend>.onrender.com/api`
4. Click **Deploy**.
5. Copy your Vercel URL (e.g., `https://legalease-ai.vercel.app`), paste it into `CORS_ORIGIN` on `legalease-ai-backend` in Render, and save changes.

---

## Free Tier Notes
- **Render Free Sleep:** Free Render services sleep after 15 minutes of inactivity and wake in ~30–50 seconds on the first request.
- **Ephemeral Container Disk:** On Render Free, restarting/redeploying clears local `uploads/` and `data/faiss_index/`, while MongoDB Atlas keeps all users, extracted pages/clauses, analyses, chats, and comparisons.
