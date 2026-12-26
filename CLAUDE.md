# Netflix Clone

Only the frontend exists right now. The backend, microservices, database and
infrastructure are being rewritten by hand, so do not recreate them unless asked.
The previous implementation is in git history, up to commit `4716563`.

**Author:** Fernando Vazquez / [@fernandovmedina](https://github.com/fernandovmedina)

- `frontend/`: Next.js 16, React 19, TypeScript, Tailwind 4, pnpm. See `frontend/CLAUDE.md`.
- No backend is connected. `frontend/utils/api/client.ts` returns placeholder data and is where a new one plugs in.
- Never commit `.env` files, generated media or video.
