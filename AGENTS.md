# AGENTS.md

Guidance for coding agents working in this repository.

## Project Overview

BarSystem is a React + Vite + TypeScript MVP for a nightclub drink-ordering web app. The first release is a front-end prototype: guests can order drinks on mobile, use mock Apple Pay or LINE Pay, receive a pickup code, and track order progress. Staff can use a tablet-friendly board to move orders through the bar workflow.

The MVP intentionally avoids real payment, login, membership, ticketing, inventory, and backend APIs. Keep those as roadmap or service-boundary work unless the user explicitly asks to implement them.

## Development Commands

Use Windows-friendly commands in this workspace:

```powershell
npm.cmd install
npm.cmd test
npm.cmd run build
npm.cmd run dev
npm.cmd run preview -- --host 127.0.0.1 --port 5295 --strictPort
```

Notes:

- `npm.cmd test` runs Vitest.
- `npm.cmd run build` runs `tsc -b` and `vite build`.
- In this Codex/Windows environment, Vitest may need to run outside the filesystem sandbox because esbuild can attempt to inspect parent directories while loading config.

## Source Map

- `src/App.tsx`: Main app shell, role switch, customer flow, staff flow, cart, payment, order progress, and roadmap panels.
- `src/styles.css`: Global styles and responsive layout for the nightclub UI.
- `src/types.ts`: Shared domain types such as `MenuItem`, `Order`, `OrderStatus`, payment types, and cart/order drafts.
- `src/data/menuSeed.ts`: Seed drink menu data used by the mock menu service.
- `src/services/menuService.ts`: Menu read boundary.
- `src/services/orderService.ts`: localStorage-backed order creation, lookup, status updates, and clearing.
- `src/services/paymentService.ts`: Mock payment boundary for Apple Pay / LINE Pay success and failure flows.
- `src/**/*.test.ts` and `src/**/*.test.tsx`: Unit, service, integration, and style guard tests.

## Product Rules

- Default product language is Traditional Chinese (`zh-TW`) and currency is TWD.
- Customer screens are mobile-first and should remain easy to use one-handed in a crowded venue.
- Staff screens should be comfortable on tablet widths and optimize for quick status changes.
- Payment remains mock-only in this MVP. Do not add real Apple Pay, LINE Pay, Stripe, auth, or backend calls unless requested.
- Orders and state should continue to persist through `localStorage` until a backend is introduced.
- Keep service interfaces replaceable: route future API work through `menuService`, `orderService`, and `paymentService` rather than wiring network details into components.

## UI Rules

- Current visual direction is nightclub fast-service, but legibility wins over atmosphere.
- Preserve the dark/light theme switch and verify both themes after visual changes.
- Avoid blue/cyan accent colors. The current palette leans graphite, champagne, rose, and warm neon highlights; `src/styles.test.ts` guards this.
- Use real controls for actions: buttons, toggles, tabs, and status controls should have clear hit areas on mobile and tablet.
- Do not add instructional marketing copy inside the app surface. Build the actual ordering and staff workflow first.
- Keep layout stable across mobile and tablet widths; buttons and labels must not overflow or overlap.

## Testing Expectations

Before claiming work is complete, run:

```powershell
npm.cmd test
npm.cmd run build
```

For UI work, also check:

- Guest can add multiple drinks, change quantities, pay successfully, and see a unique pickup code.
- Payment failure/cancel does not create a formal order.
- Order progress shows status, estimate, and contents.
- Staff can move orders from queued to making, ready, and picked up.
- Refreshing keeps orders and status through localStorage.
- Mobile and tablet widths do not overflow or overlap.

## Git Hygiene

- Do not commit generated artifacts such as `node_modules/`, `dist/`, coverage output, or `.superpowers/`.
- Keep `.superpowers/` ignored.
- At stable development milestones, run the verification commands, then commit and push the branch to `origin` so GitHub stays current.
- Avoid unrelated refactors while implementing product requests.
- Preserve user changes in the working tree. If a file has changes you did not make, read and work with them rather than reverting.
