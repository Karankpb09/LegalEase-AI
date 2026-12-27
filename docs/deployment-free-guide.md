# Free Hosting Deployment Guide (Option 1: Vercel + Render + Hugging Face Spaces)

This guide deploys **LegalEase AI** at **$0/month (no credit card required)**:

- **Database:** MongoDB Atlas M0 (already configured)
- **AI Service (`ai-service/`):** Hugging Face Spaces (Docker SDK — 16 GB RAM free, includes Tesseract OCR + FAISS + SentenceTransformers)
- **Main Backend (`backend/`):** Render (Free Web Service — Node.js/Express)
- **Frontend (`frontend/`):** Vercel (Free Hobby Plan — Vite React SPA)

---

## Step 1: Push Your Code to GitHub

Ensure `.gitignore` is active so `.env` files, `node_modules/`, `.venv/`, and `uploads/` are **never** pushed:

```powershell
cd C:\Users\karan\.gemini\antigravity\scratch\LegalEase-AI
git init
git add .
git status   # Verify NO .env files appear in staged changes!
git commit -m "Initial LegalEase AI release"
```

*(Important: Reset the root `.env.example` to placeholder strings before committing if you previously pasted real credentials into it.)*

---

## Step 2: Deploy `ai-service` on Hugging Face Spaces (16 GB RAM Free)

1. Sign in at https://huggingface.co and click **New → Space**.
2. Name it e.g. `legalease-ai-service`, choose **Docker** as the Space SDK (**Blank** template), **CPU basic (16 GB RAM — Free)**, and Visibility **Public** (still protected by `X-Internal-API-Key`).
3. Push only the `ai-service/` folder contents to your Hugging Face Space repository (or copy `ai-service/*` into the Space repo):
   ```powershell
   # Inside a separate clone of your HF Space repo, copy ai-service files (excluding .env, .venv, __pycache__)
   ```
   Make sure the Space's `README.md` (auto-created by HF) keeps its YAML frontmatter with `sdk: docker` and `app_port: 7860`.
4. In your HF Space, open **Settings → Variables and secrets**:
   - Add **Secret**: `AI_SERVICE_INTERNAL_KEY` = `<a strong 64-char random secret>`
   - Add **Secret**: `GEMINI_API_KEY` = `<your Gemini API key>`
   - Add **Variable**: `LLM_PROVIDER` = `gemini`
   - Add **Variable**: `GEMINI_MODEL` = `gemini-3.8-flash`
5. Wait for the Docker build to finish (~3–5 min). Your AI Service URL will look like:
   `https://<your-hf-username>-legalease-ai-service.hf.space`
   Test `https://<your-hf-username>-legalease-ai-service.hf.space/health` in your browser—it should return `"status": "ok"`.

---

## Step 3: Deploy `backend` on Render (Free Web Service)

1. Sign in at https://render.com with GitHub.
2. Click **New → Web Service** and select your `LegalEase-AI` repository (or use **New → Blueprint** with `render.yaml`).
3. Configure:
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. Add **Environment Variables**:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your MongoDB Atlas URI with %40 if password has @>`
   - `JWT_SECRET` = `<a strong 64-char random secret>`
   - `JWT_EXPIRES_IN` = `2h`
   - `MAX_FILE_SIZE_MB` = `10`
   - `MAX_USER_STORAGE_MB` = `100`
   - `AI_SERVICE_URL` = `https://<your-hf-username>-legalease-ai-service.hf.space`
   - `AI_SERVICE_API_KEY` = `<EXACT same value as AI_SERVICE_INTERNAL_KEY>`
   - `CORS_ORIGIN` = `https://<your-app>.vercel.app` *(update right after Step 4)*
5. Deploy and verify `https://<your-render-service>.onrender.com/health` returns `"status": "ok"`.
6. Confirm **MongoDB Atlas → Security → Network Access** allows `0.0.0.0/0` so Render's dynamic IPs can connect.

---

## Step 4: Deploy `frontend` on Vercel (Free)

1. Sign in at https://vercel.com with GitHub and click **Add New → Project**.
2. Import your `LegalEase-AI` repository and set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - *(SPA routing is already handled by `frontend/vercel.json`.)*
3. Add **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api`
4. Click **Deploy**.
5. Copy your Vercel URL (e.g., `https://legalease-ai.vercel.app`), paste it into `CORS_ORIGIN` on Render, and click **Save Changes** on Render.

---

## Notes for Free Tier Operation
- **Cold starts:** Render Free sleeps after 15 minutes of inactivity (~30–50s wake-up on the first request).
- **Ephemeral disk:** Free container restarts clear local `uploads/` and `data/faiss_index/`, while all user accounts, extracted text/pages, analyses, comparisons, and chat history remain persisted in MongoDB Atlas.
