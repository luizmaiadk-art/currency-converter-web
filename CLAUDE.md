# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # start dev server
npm test           # run tests once (vitest run)
npm run test:watch # run tests in watch mode
npm run build      # type-check + vite build → dist/
npm run lint       # eslint
```

Run a single test file: `npx vitest run src/logic/conversion.test.ts`

## Architecture

React 19 + TypeScript + Vite + Tailwind CSS 4. No state management library — state lives in custom hooks.

**Data flow:**
1. `src/services/exchangeRateService.ts` — fetches from Frankfurter (`api.frankfurter.dev`), caches 10 min, falls back to `src/data/fallbackRates.ts` on failure.
2. `src/hooks/useConverter.ts` — top-level hook that owns `rates`, `amounts`, `editingCode`. Calls `propagate()` to re-derive all non-focused rows whenever one row changes.
3. `src/hooks/useSelectedCurrencies.ts` — persists the ordered list of active currency codes (localStorage).
4. `App.tsx` wires the hooks, manages edit mode and drag-and-drop (via `@dnd-kit`).

**Pure logic in `src/logic/`** (unit-tested independently):
- `conversion.ts` — USD-based cross-rate math
- `expression.ts` — parses arithmetic expressions typed into a row (e.g. `100+50`)
- `formatting.ts` — locale-aware amount formatting per currency

**Components:** `CurrencyRow`, `OperatorBar`, `Toolbar`, `AddCurrencyModal` — all presentational, no direct API calls.

## Key behaviours

- Rates seed synchronously from fallback on first render so conversion works before the fetch resolves (iOS parity).
- Editing a row re-propagates to all other rows in real time; clearing a row clears all others.
- `OperatorBar` (bottom bar) is shown only while a row is focused; it appends operators to the focused field via `pendingOperator` state threaded through `CurrencyRow`.
- Drag-to-reorder is only active in Edit mode.
- Build output is a static SPA with `base: './'` — works under any subpath.
