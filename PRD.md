# Food Tracker — Product Requirements Document

**Status:** Draft v0.1
**Date:** 2026-06-24
**Owner:** Conall

> Sections marked _Drafted — confirm_ were inferred from the working notes rather than stated directly. Review and edit before treating them as final.

---

## 1. Overview

Food Tracker is an app that lets users log the meals they eat, plan meals ahead of time, and generate shopping lists from those plans. The product spans two primary surfaces: a mobile-optimized tracking experience for day-to-day logging, and a large-screen web experience for planning the week ahead. Shopping lists bridge the two — generated from planned meals and, eventually, usable to plan meals in reverse.

This is a single-user app, built by Conall for personal use. No accounts, auth, or multi-user support are in scope.

**Phasing:**
- **Phase 1 (MVP):** one-off load of the OpenNutrition database; core tracking, planning, and shopping list features below.
- **Phase 2:** custom food entry (foods not in OpenNutrition).

## 2. Goals
_Drafted — confirm_

- Make daily food logging fast enough to do in real time, on a phone, between bites.
- Make weekly meal planning visual and low-friction on a larger screen.
- Remove the manual step of turning a meal plan into a shopping list.
- Surface calorie and macro (protein/carbs/fat) stats automatically at both the meal and day level, with no manual entry of nutrition data.

## 3. Non-Goals
_Drafted — confirm_

- Recipe discovery, social feed, or community content.
- Accounts, authentication, or multi-user/sync support — single-user app for personal use.
- Nutrition data entry/maintenance — data is sourced from OpenNutrition (Phase 1) and custom entry (Phase 2), not authored centrally.
- Barcode scanning, restaurant menu lookup, or other food-entry methods not described in the notes.
- Offline support (not for MVP).

## 4. Glossary

| Term | Definition |
|---|---|
| **Food** | One specific food item (e.g. egg, banana). Quantity is expressed via a serving size (weight, ml, etc.). Foods are populated from a one-off load of the [OpenNutrition database](https://www.opennutrition.app/download) (Phase 1). Custom food entry is added in Phase 2. |
| **Meal** | A combination of foods created by the user. Created either via "Add meal" in Settings, or directly from a meal already logged on the timeline. |
| **Stats** | Calories and macro nutrients: protein, carbs, fat. |

## 5. Success Metrics
_Drafted — confirm_

Since this is a personal-use app, "success" is about whether it actually replaces ad-hoc tracking/planning habits, not growth metrics:

- Logging a meal is fast enough to do in real time, without skipping entries out of friction.
- Weekly planning takes meaningfully less time/effort than the previous (manual) process.
- Shopping lists generated from the plan match what actually needs to be bought, with minimal manual edits.

## 6. Platform Scope

MVP is a single React web app with a responsive UI (not separate native apps). Each screen is designed for a primary form factor, but the same codebase serves both:

| Surface | Target form factor |
|---|---|
| Meal Tracking | MVP — optimized for small screens (mobile) |
| Meal Planning | MVP — designed for large web screens (desktop) |
| Shopping List | Accessed from the meal planning screen |
| Settings | Cross-cutting; one section per feature area |

Offline support is not in scope for MVP.

### 6.1 Navigation

- Persistent navigation exposes four destinations: **Meal Tracking**, **Meal Planning**, **Weight Tracking**, and **Shopping List** (shopping cart icon).
  - Mobile: bottom nav bar.
  - Web: top-right nav.
- **Settings** is always reachable via a separate icon in the top-right corner, distinct from the four main nav destinations.

## 7. Features

### 7.1 Meal Tracking (MVP — mobile)

- Users can track the food they eat every day on a timeline view of the current day.
- The timeline is divided into 1-hour slots from 7am–10pm by default. The time range is editable in Settings.
  - Narrowing the range doesn't hide history: entries already logged outside the new range stay visible and editable for that day. By default, hours outside the configured range are otherwise unavailable for adding/editing new entries.
- Each hour slot has a **+** button to add a food or meal for that time period.
- A search bar pinned to the bottom of the screen lets users search by name for a food or a meal.
  - Meal search matches against both the meal name and its ingredient list.
  - Ranking is recency-based: previously tracked foods/meals are favored over other text matches, and among previously tracked items, the most recently tracked item is shown first.
- The top of the tracking screen shows aggregated calories and macros (protein, carbs, fat) for the whole day, shown against that day's target (see [7.4 Target Macros](#74-target-macros-mvp)). _Drafted — confirm: notes don't state this comparison explicitly, but it's the natural use of a daily target._
- Each timeline slot shows, on one line, the time plus the slot's aggregated calories and macros, followed by a list of the individual food items in that slot with each item's calories, macros, and serving size.

### 7.2 Meal Planning (MVP — web)

- A meal planning screen shows the next 7 days, one column per day.
- Meals are added to a day using the same add/search components as the tracking screen.
- When not actively being edited, a day's meal entry collapses to a condensed view: meal name (or ingredient list) plus overall stats.
- Meals can also be created from the shopping list and then assigned to specific days/times — e.g. 500g chicken + 330g rice → 4 meals → assign to Monday–Thursday of the following week.
  - Portioning is based on the quantity the user logged for that shopping item — either an individual portion size they track, or the OpenNutrition serving size.
- Users can copy a full day or a full week of planned meals to a new day/week.
  - Default suggested target: the next working day.
  - Second suggestion: the same day, one week from now.
  - Third option: an open date picker.
  - Copying **appends** meals/food to the target day/week rather than overwriting existing entries.

#### 7.2.1 Meal Planning — Future (TBD)

- Generate a meal plan directly from a shopping list (rather than building day-by-day): calculate how many meals the purchased items can make, then assign those meals to days/times.

### 7.3 Shopping List (MVP)

- From the meal planning screen, a shopping cart icon opens a panel that slides in from the right, listing the ingredients needed for the current meal plan.

#### 7.3.1 Shopping List — Post-MVP

- "Shopping Mode": users can enable this on the shopping list screen to track when each item was bought.
- Shelf-life estimation, tracked per **meal**, displayed on the shopping list. AI-generated estimation is deferred to a later phase — when built, assume Claude generates the estimate, cached in a database for reuse rather than regenerated each time.

### 7.4 Target Macros (MVP)

- Users define target calories and macros (protein, carbs, fat) on the Settings page.
- Targets apply to all days going forward from the moment they're set; historical days are never retroactively adjusted (a day keeps whatever target was in effect when it occurred).
- Every target change — overall or per-day — is stored with the date/time it was set, so target history can be reconstructed over time.
- By default, one target applies to every day of the week.
- Users can instead set custom per-day-of-week targets (e.g. a different target for Saturday than Monday).
- Per-day custom targets act as a recurring weekly template: each new week starts by reading whatever values are currently saved in Settings, so an edit to the template automatically applies to all future weeks without needing to be re-set week by week.

### 7.5 Weight Tracking (MVP)

- Users can log their weight, once per day.
- Accessible from the persistent nav (see [6.1 Navigation](#61-navigation)).
- _Drafted — confirm:_ notes don't specify unit (kg/lb), whether a day allows multiple entries (e.g. corrections) or just one, or whether a history/trend view is needed beyond logging. Drafted as: single entry per day, user-configurable unit in Settings, with a simple list/trend view of past entries.

### 7.6 Settings

- One section per feature area above (Meal Tracking, Meal Planning, Shopping List, Target Macros, Weight Tracking), each containing the settings relevant to that feature — e.g. the editable tracking-timeline hour range, target macro configuration, weight unit.

## 8. Out of Scope (for now)

- Anything listed under "Post MVP" or "TBD" above is explicitly deferred past initial launch.
- Custom food entry — Phase 2.
- Shelf-life AI generation — deferred; assume Claude when built.
- Accounts, multi-user support, sync, and offline support — not planned at all (single-user, always-online app).
