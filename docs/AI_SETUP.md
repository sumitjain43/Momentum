# AI Setup

Momentum uses Gemini through `services/ai/gemini.service.js`.

## Variables

- `GEMINI_API_KEY` or `GOOGLE_GEMINI_API_KEY`
- `GEMINI_MODEL`

## Modules

- Chat: conversational assistant.
- Coach: personalized productivity coaching.
- Memory and Second Brain: saves user context and retrieves relevant memories.
- Timeline: converts activity into a life/productivity timeline.
- Future You: forward-looking reflection and planning.
- Suggestions: generated next actions.
- Score: Momentum, Life, Focus, and Productivity scores.
- Reflection and Reviews: weekly/monthly review generation.
- Reminder and Scheduler: AI-assisted nudges.
- Voice: text extraction and intent parsing.

## Context Engine

Routes call AI services, services gather relevant user context and memory, then send constrained prompts to Gemini. Do not send secrets, payment details, or provider credentials to the model.

## Replace Gemini Later

Keep route contracts stable and replace `gemini.service.js` with a provider adapter that exposes the same generation function. Add provider selection through `AIModels` or environment variables.

