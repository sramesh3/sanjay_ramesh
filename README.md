# Sanjay Ramesh · The private collection

Next.js App Router, TypeScript, Three.js, Web Audio and responsive WebP imagery. See [the project plan](REDESIGN_PLAN.md) and [asset inventory](ASSETS.md).

## Local development

Use Node 22 and npm ci. Set GEMINI_API_KEY in .env.local for the server-side portfolio assistant, then run npm run dev. Open http://localhost:3000/#vault to see the intro even after entering. Try /#showroom, /#wheel, /#rear and /portfolio#projects. Camera controls support left and right arrows. Escape skips the sequence.

The assistant uses src/app/api/ask/route.ts and src/data/profile.ts. Keep the key server-side. After updating profile data, review the résumé in public and regenerate it with python3 scripts/resume.py if appropriate.

## Production

Stop the development server. Run npm run lint, npx tsc --noEmit and npm run build, then npm start. Deploy with Next.js server support and the same environment variable. Static-only hosting cannot serve the chat endpoint. No model credentials are required to build or browse either portfolio mode.
