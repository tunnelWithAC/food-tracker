# 01 · Navigation (cross-cutting)

**Implements:** PRD §6.1 Navigation.

## Rule

Persistent navigation exposes **four** destinations: **Meal Tracking · Meal Planning · Weight Tracking · Shopping List** (cart icon). **Settings** is always reachable from a **separate** ⚙ icon in the top-right — it is NOT one of the four main destinations.

## Mobile — bottom nav bar

Fixed bottom bar, 4 equal items, `border-top:2px solid ink`, white surface. Each item = icon (18px) stacked over 9px label, `gap:3px`, `padding:7px 0`.

- Items: **Track** (rounded-square icon), **Plan** (square icon), **Weight** (circle icon), **Cart** (🛒).
- Active item: filled `ink` icon + label `ink`/700. Inactive: `1.5px ghost` outline icon + `faint` label.
- The ⚙ settings icon lives in each screen's **top bar** (top-right), a `22px` rounded square, `1.5px faint` border — separate from the bottom bar.

## Web — top-right nav

Inside the top toolbar of large-screen views (e.g. planner). Horizontal text links, right-aligned after the "Food Tracker" wordmark (`Caveat`? — no: wordmark uses Caveat in the wireframe as brand mark; that's the one product use of a display face — reproduce it as a styled brand wordmark, not by shipping Caveat everywhere).

- Links: **Tracking · Planning · Weight**, then the **🛒 cart button** (bordered `2px ink` rounded box with a count badge), then a separate **⚙** box.
- Active link: `ink`/600 with a `2px ink` bottom border. Inactive: `faint`, no underline.
- Cart badge: small `alert`-colored circle, top-right of the cart button, white 700 count (wireframe shows `9`).

## Routes

Four routes + settings: `/track` (default mobile), `/plan` (default web), `/weight`, `/settings`. Cart/shopping list is a **panel overlay on `/plan`**, not its own route (see `04-shopping-list.md`).
