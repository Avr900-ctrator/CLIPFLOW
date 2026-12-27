# Project memory

## Product intent & audience

- ClipFlow: dark, mobile-first web app for creators/clipppers. Creators paste a YouTube link → AI generates three 9:16 viral clips; clippers claim clips from storefronts and distribute them for a 60% automated revenue share.
- Two user roles with equal weight: Creator (generates clips) and Clipper (claims + distributes). Dual-role users can switch instantly via RoleSwitcher without signing out.
- Fully offline demo product: no fetch anywhere; all state in localStorage with seeded demo data (e.g. handles `demo`, `mayacuts`) and a "Reset Demo Data" control in the avatar menu.
- Demo auth: two 1-click demo logins on /sign-in (Creator → /creator, Clipper → /clipper). Auth guard redirects logged-out claim attempts to `/sign-in?next=...`; signed-in users hitting /sign-in are redirected away.

## Brand personality & voice

- Energetic, edit-bay vernacular ("scissors", "vault", "cut"). Playful but polished.
- Verbatim copy strings are fixed product copy: loading "Warming up the scissors…"; empty marketplace "The vault is empty. The next clip is yours — claim it first."; empty My Clips "Nothing claimed yet. The good clips go in the first hour."; empty payouts "No payouts yet. Get a clip past 10K views and this fills up fast."; 404 "This page got cut."; final generation stage "Ready to distribute. Go make someone's feed."
- Toast copy conventions: "Clip downloaded.", "Demo data reset.", fallback export toast about poster download.

## Visual design & UX direction

- Dark theme; accent palette violet `#7C3AED`, cyan `#06B6D4`, green `#10B981` (confetti colors; raw hex lives only in tailwind.config).
- Space Grotesk via @fontsource — max weight 700 (800 not shipped by the package; headlines use bold 700).
- Key routes: Landing (ticker, 3-step How It Works, dual-role bento, Odometer stats bar), /sign-in (split panel, tabs, role picker, handle-uniqueness check), /onboarding (single column: fullName, handle, role, payoutMethod UPI/Global, payoutAddress; regex validation; Skip link), /creator, /clipper (2 tabs + weekly top-5 leaderboard), /payouts, /c/:handle storefronts.
- Signature "feels special" layer: film grain overlay (3% opacity), aurora hero blobs (violet→indigo→cyan, 20s loop), 2px violet scroll-progress bar, desktop cursor spotlight, 240ms page transitions (fade + 12px slide, spring), magnetic buttons (hover 1.03 + violet glow, active 0.97), Odometer numerals for all money/metrics, glass toasts (top-right desktop / bottom-center mobile, 2.5s dismiss), canvas-confetti.
- Clip cards use a PhoneFrame (9:16) with animated captions, hook score, download/share; clip export renders a 1080×1920 canvas (local poster + captions + hook badge + progress bar only — no remote images to avoid canvas taint; silent video, MediaRecorder mp4/webm with PNG fallback, reduced-motion → PNG, spinner while exporting).
- Accessibility/quality bars: 44px tap targets at 375px, no horizontal scroll, prefers-reduced-motion disables all animations, no alert/confirm, ErrorBoundary + per-route Suspense skeletons, graceful fallbacks for missing posters and unknown handles.
- Determinism: same YouTube URL regenerates the same 3 clips; generation shows a ~5s overlay with 5 stages then confetti.

## Decisions, constraints & rationale

- vite-react stack; Tailwind + lucide-react + Framer Motion; `@/` path alias; react-router-dom pinned to 6.26.2 (not v7).
- Revenue model baked in: 60% share to clippers; marketplace claim flow with conflict toasts and pool-exhausted disabling; view simulation "+25K Views (Test)" recalcs revenue and sets verified status; double-click protection on Withdraw.
- Payouts: method selector + address, payout history with demo "Mark as Paid", shareable canvas-rendered 1080×1080 earnings card (PNG download + X/WhatsApp share).
- No `@ts-ignore`; add missing fields to types.ts instead. Build must pass `tsc` clean.
- Known quirk: Space Grotesk @fontsource has no 800 weight — use 700.

## Open questions & assumptions

- Real AI clip generation, real YouTube ingestion, real payments/payout rails, and real auth are all out of scope; current flows are deterministic local simulations.
- Confetti library (canvas-confetti) is assumed installed per spec; toast/odometer/aurora are custom implementations.
- Storefront handles `demo` and `mayacuts` are seed data used for verification; behavior for other handles is the friendly empty state.
- Whether clippers get real audio in exported clips later (currently silent by design; users add audio in their editor).