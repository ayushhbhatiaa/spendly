# Spendly One-Click GitHub Repo Creation & Netlify Deploy (Windows PowerShell)
param(
  [string]$RepoName = "spendly-app"
)

Write-Host "1. Initializing Git repository..." -ForegroundColor Green
git init
git branch -M main
git add .
git commit -m "feat: initial production release of Spendly (21 festivals, Google SSO, Voice SLM, FSD)"

if (Get-Command gh -ErrorAction SilentlyContinue) {
  Write-Host "2. Creating GitHub repository '$RepoName' and pushing..." -ForegroundColor Green
  gh repo create $RepoName --public --source=. --remote=origin --push
} else {
  Write-Host "GitHub CLI (gh) not found. Create a repo on github.com/new and run:" -ForegroundColor Yellow
  Write-Host "  git remote add origin https://github.com/<YOUR_USERNAME>/$RepoName.git"
  Write-Host "  git push -u origin main"
}

Write-Host "3. Installing dependencies & building production bundle..." -ForegroundColor Green
npm install
npm run build

if (Get-Command netlify -ErrorAction SilentlyContinue) {
  Write-Host "4. Deploying live to Netlify..." -ForegroundColor Green
  netlify deploy --prod --dir="dist/spendly/browser"
} else {
  Write-Host "Netlify CLI not found. Install it with 'npm i -g netlify-cli' or connect your GitHub repo at app.netlify.com" -ForegroundColor Yellow
}
