# Spenndly Automated Branch + Pull Request Creator (Windows PowerShell)
# Run this inside your local cloned GitHub repository after extracting the zip files over it.
param(
  [string]$BranchName = "fix/spenndly-rebrand-sso-otp-analytics"
)

Write-Host "1. Creating feature branch '$BranchName'..." -ForegroundColor Cyan
git checkout -b $BranchName

Write-Host "2. Staging all 12 fixes..." -ForegroundColor Cyan
git add -A

Write-Host "3. Committing changes..." -ForegroundColor Cyan
git commit -m "fix: rebrand to Spenndly, real Google SSO, free Email OTP, animated festival themes, analytics & voice fix"

Write-Host "4. Pushing branch to GitHub..." -ForegroundColor Cyan
git push -u origin $BranchName

if (Get-Command gh -ErrorAction SilentlyContinue) {
  Write-Host "5. Opening Pull Request on GitHub..." -ForegroundColor Green
  gh pr create --title "feat(spenndly): Rebrand, Real Google SSO, Free Email OTP, Animated Themes & Analytics" --body @"
## Summary of All 12 Fixes
1. **Rebrand to Spenndly:** Updated app name, package metadata, Capacitor ID (`in.spenndly.app`), storage keys, and UI labels to **Spenndly**.
2. **Real Google SSO Auto-Fetch:** Removed hardcoded dummy accounts (`Ayush`/`Rohan`). Implemented Google Identity Services (FedCM One-Tap + official `renderButton`) with real JWT profile & avatar decoding and `disableAutoSelect()` on logout.
3. **Automatic Festival & Season Engine:** Removed the user-facing festival picker and date tester from Profile; themes now switch automatically based on the live system date.
4. **100% Free Email OTP Verification:** Added Netlify serverless functions (`send-otp.ts` & `verify-otp.ts`) supporting Brevo (300/day free) and Resend (3,000/mo free) with HMAC-SHA256 verification.
5. **Real Animated SVG Festival Themes:** Replaced raw header label text with `FestiveBackdropComponent` featuring animated fireworks, snowfall, gulal clouds, diyas, rain, petals, and sunlit bokeh.
6. **Masked `* * * *` PIN Input:** Built a 4-box masked PIN component (`PinInputComponent`) for sign-up and vault unlock.
7. **Upgraded Sign-Up Page:** Added animated money/calculator SVG cliparts and a 3-column Day/Month/Year DOB selector with live age validation.
8. **Flag + Currency Selector:** Replaced country names with crisp custom SVG flags and clean symbols (`₹ INR`, `$ USD`, `د.إ AED`, etc.).
9. **Fixed Voice-to-Expense:** Fixed regex escaping, added real mic permission handling, live interim speech transcripts, and English/Hinglish spoken number parsing.
10. **Zero Dummy Expenses:** Cleared all pre-added seed data, purged legacy storage keys, replaced random SMS mock data with a real SMS paste parser, and added a Clear All Data control.
11. **Expense Analytics Dashboard:** Added a dedicated Analytics tab with SVG Donut chart, Top Spending Category highlight, ranked category bars, 7-day trend chart, and category drill-down.
"@
} else {
  Write-Host "Branch pushed! Install GitHub CLI ('winget install GitHub.cli') or open the PR link shown above in your browser." -ForegroundColor Yellow
}
