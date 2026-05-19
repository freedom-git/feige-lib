# AGENTS.md — feige-lib

Shared business library consumed by every repo in the order-multi workspace
(server, app, admin-server, admin-fe, client, etc.). Anything here is, by
definition, **shared** — changes ripple across the whole system.

## Local-dev distribution

This package is published to npm. During cross-repo development you can iterate
without bumping the version by rebuilding (`npx tsc`) and copying `dist/` into
each consumer's `node_modules/@freedom_sky/feige-lib/dist/`. Only bump the
version (`package.json` + `CHANGE.md`) and `npm publish` when you're ready to
release — and only with explicit user approval.

---

## `CONST.UPPER_LIMIT` — naming and authoring rules

`Const.UPPER_LIMIT` (see `src/const/const.ts`) holds every validation upper
bound used by DTOs / schemas / UI in the workspace. The prefix on each key
encodes **which domain owns the concept** — and any feature in any repo may
reuse that constant when they're referencing the same concept.

| Prefix | Meaning | Examples |
|---|---|---|
| `<DOMAIN>_` (e.g. `DISH_`, `MEMBER_`, `STORE_`, `TABLE_`, `TAKEOUT_`, `SPECIFICATION_`, `RESERVATION_`) | The constant belongs to that domain. Any feature that references the same concept reuses this key as-is. | `DISH_NAME_MAX_LENGTH`, `DISH_COUNT_MAX`, `MEMBER_NOTE_MAX_LENGTH`, `RESERVATION_NOTE_MAX_LENGTH` |
| `COMMON_` | Generic limit with no single domain owner — applies across many features. | `COMMON_HEADCOUNT_MAX`, `COMMON_CONTACT_NAME_MAX_LENGTH`, `COMMON_CONTACT_PHONE_MAX_LENGTH` |

**Decision flow for a new entry:**

1. **Does an existing domain already own this concept?** Scan
   `UPPER_LIMIT` for a `<DOMAIN>_` prefix that matches semantically. If yes,
   reuse the existing key — even if your current feature is something else.
   Example: reservation needs a max "dish count" → use `DISH_COUNT_MAX`, **not**
   `RESERVATION_DISH_COUNT_MAX` and **not** `COMMON_DISH_COUNT_MAX`. The
   concept is owned by the dish domain; reservation is just referencing dish.
2. **No existing domain prefix, but the concept spans multiple unrelated
   features?** Use `COMMON_`. Example: `COMMON_HEADCOUNT_MAX` —
   dine-in / takeout / reservation can all hold a headcount; no single domain
   owns it.
3. **No existing prefix and only one feature will ever care?** Use that
   feature's prefix. Example: `RESERVATION_NOTE_MAX_LENGTH` — the reservation
   note is reservation-specific.

**Forbidden combinations:**

- `COMMON_<DOMAIN>_*` (e.g. `COMMON_DISH_*`) — self-contradicting; the
  presence of `DISH_` already says "this lives in the dish domain". Drop
  the `COMMON_`.
- `<FEATURE>_<OTHER_DOMAIN>_*` (e.g. `RESERVATION_DISH_*`) — don't graft
  your feature's prefix onto a concept that already has a domain. Reuse the
  domain key directly.

**Authoring rules:**

1. **Look for an existing hardcoded value before inventing one.** A lot of
   limits in this codebase started life as magic numbers in DTOs (`@Max(1000)`,
   `@Length(1, 50)`, …). When extracting, **copy the existing value**, don't
   pick a new one. That way a future "unify all usages" pass is a no-op for
   behavior. Document where the value came from in the PR description /
   commit, e.g.:

   > `DISH_COUNT_MAX = 1000` — copied from
   > `order-multi-server/src/orders/dto/create-order/create-order-base.dto.ts:83`
   > `@Max(1000)`.

2. **If no precedent exists, ask the user** for the value — do not guess.
3. **Do not retro-edit old code** in the same change. Add the constant and
   point new code at it. Sweeping the old hardcodes is a separate, dedicated
   task to keep diffs reviewable.
4. **Names use SCREAMING_SNAKE_CASE.** Suffix conventions:
   - String fields → `..._MAX_LENGTH`
   - Numeric counts/amounts → `..._MAX` (or no suffix when the name is already
     unambiguous, matching the existing entries like `DISH_PRICE`,
     `WAITER_NUM`).
