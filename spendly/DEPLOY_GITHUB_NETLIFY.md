# Deploy Spendly to GitHub & Netlify (Complete Guide)

This project is pre-configured with **`netlify.toml`** (`dist/spendly/browser` + SPA redirect rules) and **`.github/workflows/ci.yml`**.

## Option A: Fastest Way (GitHub Web + Netlify Auto-Deploy)
1. **Unzip & Open in VS Code:**
   ```bash
   unzip spendly-final-deploy.zip
   cd spendly-final-deploy
   ```
2. **Create a New Repository on GitHub:**
   - Go to [github.com/new](https://github.com/new), name it **`spendly-app`** (Public or Private), leave README/gitignore unchecked, and click **Create repository**.
3. **Push Your Code from VS Code Terminal:**
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "feat: Spendly production app with 21 festival themes, Google SSO & Voice SLM"
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/spendly-app.git
   git push -u origin main
   ```
4. **Connect GitHub to Netlify & Publish:**
   - Log in to [app.netlify.com](https://app.netlify.com) $\rightarrow$ **Add new site** $\rightarrow$ **Import an existing project** $\rightarrow$ **Deploy with GitHub**.
   - Select **`spendly-app`**. Netlify automatically reads `netlify.toml`:
     - **Build command:** `npm run build`
     - **Publish directory:** `dist/spendly/browser`
   - Click **Deploy site**. Every future `git push` automatically redeploys your live site!

## Option B: Pure Terminal (GitHub CLI + Netlify CLI)
```bash
# 1. Authenticate once
gh auth login
npm install -g netlify-cli
netlify login

# 2. Create repo, push, build, and deploy live
./deploy.ps1 -RepoName "spendly-app"
```

## Enabling Live Google SSO on Your Netlify URL
Once Netlify gives you a live URL (e.g., `https://spendly-app.netlify.app`):
1. Open [console.cloud.google.com](https://console.cloud.google.com) $\rightarrow$ **Credentials $\rightarrow$ OAuth 2.0 Web Client ID**.
2. Add your Netlify URL under **Authorized JavaScript origins**.
3. Paste the Client ID into `src/features/auth-vault/google-sso.config.ts`, commit, and `git push`—Netlify will redeploy automatically.
