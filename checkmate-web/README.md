# CHECKMATE — mobile-first online chess

A React + Vite chess web app with Supabase email/password accounts, matchmaking queue, realtime game updates, and saved piece/board themes.

## Run it

1. Install Node.js 20 or newer.
2. Create a free project at https://supabase.com/dashboard.
3. In Supabase → SQL Editor, run all of `supabase/schema.sql`.
4. In Supabase → Project Settings → API, copy the Project URL and publishable (or legacy anon) key.
5. Copy `.env.example` to `.env` and fill in the two values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

6. From this folder run `npm install`, then `npm run dev`.

## Deploy

1. Import this GitHub repository into Vercel.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel environment variables.
3. Deploy, then add the deployed URL to Supabase Authentication → URL Configuration.

## Notes

Chess move generation is performed in the browser. The starter SQL RPC checks player identity, turn order and expected ply, but accepts the resulting FEN supplied by the browser. This is a starter project, not a cheat-resistant public chess service.