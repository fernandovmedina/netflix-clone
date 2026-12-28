# Netflix Clone

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit together.

A Netflix clone. The repository currently contains only the Next.js frontend,
which runs on its own with placeholder data. The backend is being rewritten.

## Run it

```bash
cd frontend
pnpm install
pnpm dev        # http://localhost:3000
```

## Connecting a backend

Every screen gets its data from `frontend/utils/api/client.ts`, which makes no
network requests today. Reads return the content of
`frontend/utils/placeholder-data.ts`, and most writes fail with "No backend is
connected yet."

1. Reimplement the functions in `client.ts` against the new backend.
2. Delete `placeholder-data.ts`.
3. Pass an HLS manifest URL as `src` to `VideoPlayer` in `frontend/app/watch/[assetId]/page.tsx`.
4. Add session restore and route protection: `/home`, `/admin` and `/watch` are currently open.
5. Wire up the "Continue with Google" buttons in `/login` and `/signup`.
