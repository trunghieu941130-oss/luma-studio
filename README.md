# Luma Studio — AI Image & Video

A Next.js starter for generating non-explicit creative images and videos using fal's hosted model APIs.

## Features
- Image generation via `fal-ai/flux/schnell`.
- Text-to-video via `alibaba/wan-3.0/text-to-video`.
- Server-side API key handling; the key is never sent to the browser.
- Queue polling for long-running jobs.
- Browser-local recent history.
- Basic prompt guardrails for minors, non-consensual imagery, deepfakes and explicit sexual content.

## Run locally
1. Install Node.js 20.9+.
2. `npm install`
3. Copy `.env.example` to `.env.local` and set `FAL_KEY`.
4. `npm run dev`
5. Open http://localhost:3000

Get an API key at https://fal.ai/dashboard/keys. Model usage is billed by fal; check current pricing before generating.

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. Import it at https://vercel.com/new.
3. Add `FAL_KEY` in Project Settings → Environment Variables.
4. Deploy. Vercel provides a free `*.vercel.app` subdomain subject to its current plan and fair-use limits.

## Important
- The original repository `yoan010/AI-NSFWGen-Photo-Video` contains only `README.md` and `LICENSE`; this project is a new implementation, not a runnable checkout of that repository.
- The starter is intentionally limited to non-explicit fictional-adult creative content. Do not use it to generate sexual content involving minors, non-consensual intimate imagery, or sexualized depictions of real people.
- Add authentication, rate limits, billing controls, persistent storage, abuse monitoring, and a stronger moderation service before opening this publicly. The current local history is stored only in the visitor's browser.
