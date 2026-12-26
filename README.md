# dharaneesh-portfolio-relay

Next.js (App Router), React, TypeScript, Tailwind CSS. Content lives in `src/data/portfolio.ts`.

## Run

In VS Code: Explorer > NPM Scripts > run `setup`, then open http://localhost:3000.

Or in PowerShell (Node.js 20.9 or newer), from this folder:

```powershell
npm install
npm run dev
npm run build
```

## Before publishing

- Confirm the FoodWise figures (12,480+ meals, 32+ t CO2, 59+ partners) are real, or clear `metrics` for FoodWise.
- The resume link points at the current portfolio. Copy the PDF to `public/resume/` and update `links.resume` before retiring it.
