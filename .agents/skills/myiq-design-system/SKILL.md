---
name: myiq-design-system
description: >-
  MYIQ frontend visual design system, Orange & Black (#FF5A1F / #111111 / #F6F4F0)
  color tokens, Plus Jakarta Sans & Inter typography, reusable UI primitives, and animation guidelines.
  Use when creating or updating any MYIQ page or component.
---

# MYIQ Design System

## Color Palette
- **Primary Obsidian Black**: `#111111` (dark hero cards, primary dark surfaces, typography)
- **Vibrant Orange Accent**: `#FF5A1F` (hover `#E54810`, soft tint `#FFF3EE`)
- **Warm Stone Canvas**: `#F6F4F0` (page background) and `#FAF9F6` (editorial linen sections)
- **Surface White**: `#FFFFFF` with `border-stone-200/90`

## Typography
- **Display / Headings**: `Plus Jakarta Sans` (`.font-display`, tight tracking `-0.025em`)
- **Body / UI**: `Inter`
- **Numeric Metrics**: Always apply `.tabular-nums` for scores, timers, and counters.

## Reusable UI Primitives (`frontend/src/components/ui/`)
- `Button.jsx`: Variants `primary`, `navy`, `secondary`, `ghost`, `danger`, `soft`; pill radius (`rounded-full`).
- `Card.jsx` & `Badge.jsx`: Consistent border and tone styling.
- `CircularScore.jsx`: SVG progress ring (`#FF5A1F` default accent) for IQ (`out of 200`) and accuracy (`%`).
- `BrandLogo.jsx`: Renders `/myiq-logo.jpg` (`onDark` wraps in a clean white pill).
- `Reveal.jsx`: Bidirectional scroll-triggered reveal (`up`, `left`, `right`, `scale`) using `IntersectionObserver`.
- `SplashScreen.jsx`: Full-screen `#111111` intro with bottom-to-top (`-translate-y-full`) curtain exit.
- `Skeleton.jsx` & `EmptyState.jsx`: Loading placeholders and consistent empty states.

## Layout Rules
- Floating pill `Navbar.jsx` for standard pages (`MainLayout.jsx`).
- Standalone full-screen layouts (no Navbar/Footer) for `/login`, `/register`, `/test`, and `/coding`.
- Never use generic uniform 3-card or 6-card AI template grids when an interactive spotlight, stepper, or hairline-separated layout fits better.
