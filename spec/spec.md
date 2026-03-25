# Reality Checkpoint

## What it does
Reality Checkpoint audits AI-generated project updates, launch notes, and agent progress reports. Users paste a status update or plan, and the app uses an LLM to identify overclaims, unsupported assertions, hidden assumptions, and missing verification steps. It returns a trust score, claim-by-claim risk flags, and a concrete proof checklist.

## Tech stack
- Node.js
- Express server
- Vanilla HTML/CSS/JS frontend
- Marked + DOMPurify for rendered markdown output
- OpenRouter free model for the core AI analysis

## AI integration requirements
- Server-side OpenRouter API call using environment variables only
- Free OpenRouter model from env
- User-facing AI response is core to the product
- Response rendered as human-friendly markdown plus structured checklist/cards

## Demo flow
1. Open the homepage.
2. Paste an AI status update or project plan.
3. Click Analyze.
4. See trust score, risky claims, evidence gaps, and a verification checklist.
