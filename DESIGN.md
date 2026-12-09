---
name: Obsidian Reserve
colors:
  surface: '#0f131c'
  surface-dim: '#0f131c'
  surface-bright: '#353942'
  surface-container-lowest: '#0a0e16'
  surface-container-low: '#181c24'
  surface-container: '#1c2028'
  surface-container-high: '#262a33'
  surface-container-highest: '#31353e'
  on-surface: '#dfe2ee'
  on-surface-variant: '#e5bdbe'
  inverse-surface: '#dfe2ee'
  inverse-on-surface: '#2c3039'
  outline: '#ac8889'
  outline-variant: '#5c3f40'
  surface-tint: '#ffb3b6'
  primary: '#ffb3b6'
  on-primary: '#68001a'
  primary-container: '#e11d48'
  on-primary-container: '#fffaf9'
  inverse-primary: '#be0037'
  secondary: '#ffb77d'
  on-secondary: '#4d2600'
  secondary-container: '#d97707'
  on-secondary-container: '#432100'
  tertiary: '#bdc7d9'
  on-tertiary: '#27313f'
  tertiary-container: '#6a7485'
  on-tertiary-container: '#fbfaff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdada'
  primary-fixed-dim: '#ffb3b6'
  on-primary-fixed: '#40000c'
  on-primary-fixed-variant: '#920028'
  secondary-fixed: '#ffdcc3'
  secondary-fixed-dim: '#ffb77d'
  on-secondary-fixed: '#2f1500'
  on-secondary-fixed-variant: '#6e3900'
  tertiary-fixed: '#d9e3f6'
  tertiary-fixed-dim: '#bdc7d9'
  on-tertiary-fixed: '#121c2a'
  on-tertiary-fixed-variant: '#3d4756'
  background: '#0f131c'
  on-background: '#dfe2ee'
  surface-variant: '#31353e'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes an architectural, dark-luxury standard for premier cinema ticketing and theatrical management. Tailored for film enthusiasts, VIP boxholders, and modern cinephiles, the interface communicates institutional prestige, cinematic reverence, and functional clarity.

The visual direction balances corporate precision with understated editorial luxury:
- **Atmosphere:** Deep obsidian and charcoal structural surfaces devoid of saturated light leaks, hyper-stylized neon glows, or distracting decorative elements.
- **Tone:** Authoritative, measured, premium, and frictionless.
- **Form Principle:** Clean planar divisions, hairline borders, and strict spatial alignments echo the spatial engineering of premier screening rooms and architectural auditoriums.

## Colors

The palette operates in strict value bands, engineered exclusively for dark viewing conditions to eliminate visual fatigue while prioritizing content legibility.

### Canvas & Structural Layers
- **Base Canvas (`#0B0F17`):** The deepest void background for root app surfaces and screen stage environments.
- **Layer 1 Surface (`#111827`):** Container backgrounds for navigation bars, screening slot cards, and checkout sheets.
- **Layer 2 Elevated Surface (`#1F2937`):** Active seat markers, dropdown menus, and modal dialogs.
- **Structural Dividers (`#374151` & `#1F2937`):** Crisp, single-pixel hairline boundaries used to delineate sections without introducing visual bulk.

### Semantic Accents
- **Primary Accent (`#E11D48` - Crimson):** Reserved strictly for high-intent conversion actions (e.g., ticket checkout, time confirmation, seat reservation states). It must not be applied to non-interactive decorative elements.
- **VIP Secondary Accent (`#D97706` - Amber Gold):** Applied exclusively to premium tiers, IMAX/Dolby Cinema badges, Director's Suite selections, and loyalty tiers.
- **Text & Foreground:** Primary headings utilize `#F9FAFB` for maximum contrast, while supporting metadata, runtime details, and synopsis copy use `#9CA3AF`. Disabled or secondary metadata drops to `#4B5563`.

## Typography

The type scale relies entirely on Inter to maintain an exacting, neutral, and hyper-legible voice. Information hierarchy is enforced through deliberate weight steps and letter spacing rather than ornamental font pairings.

- **Display & Headings:** Rendered with tighter letter spacing (`-0.01em` to `-0.02em`) to produce a dense, commanding presence in title cards, auditorium naming, and promotional billing.
- **Labels & Micro-Copy:** High tracking (`0.02em` to `0.05em`) is applied to uppercase badges, format tags (e.g., `IMAX`, `70MM`, `DOLBY ATMOS`), and seating row markers to preserve legibility against deep obsidian backdrops.
- **Tabular Figures:** For seat matrix coordinates, price breakdowns, and screening schedules, enable OpenType tabular figures (`tnum`) to ensure numerical alignment.

## Layout & Spacing

The layout is built on a structured 12-column fluid grid system across desktop views, collapsing to 6 columns on tablet and 4 columns on mobile. 

- **Grid Discipline:** A standard `margin` of `3rem` (48px) defines the desktop framing, paired with a `1.5rem` (24px) column gutter. Mobile viewports scale down to a `1rem` margin and gutter.
- **Density Rhythms:** Vertical rhythm relies strictly on 4px and 8px baseline increments. Dense booking interfaces (such as interactive seat maps) utilize `space-xs` and `space-sm` for spatial economy, while promotional theatrical listings and synopsis panels utilize `space-lg` and `space-xl` to establish an unhurried editorial posture.
- **Reflow Rules:** Film schedule grids display horizontally scrollable time badges on mobile devices, transitioning to multi-row structural tables on desktop displays.

## Elevation & Depth

Visual hierarchy does not rely on diffused drop shadows or volumetric skeuomorphism. Instead, depth is articulated through precise surface value steps and hairline boundaries:

- **Tonal Stepping:** Structural layers advance toward the viewer by stepping from deep obsidian (`#0B0F17`) to dark charcoal (`#111827`), reaching `#1F2937` for high-order interactive components.
- **Hairline Outlines:** Overlays, cards, and modal sheets are outlined with a crisp `1px solid #1F2937` or `1px solid #374151`. These provide clean separation without bleeding light into adjoining dark spaces.
- **Zero Glows:** Colored neon halos, colored drop-shadows, and diffuse box-shadows are strictly avoided. Focused and active states use clean, solid ring offsets or high-contrast border swaps.
- **Modals & Drawers:** Layer overlays utilize a scrim of `#000000` at 70% opacity, framed with a `1px solid #374151` perimeter border.

## Shapes

The design system employs a soft, architectural corner treatment (`roundedness: 1`). 

- **Core Elements:** Standard interactive items (buttons, text inputs, standard seat icons, and dropdown toggles) use a base radius of `0.25rem` (4px).
- **Cards & Modals:** Theatrical cards, booking detail panels, and modal containers use `rounded-lg` (`0.5rem` / 8px).
- **Seating Architecture:** The interactive auditorium seat map employs consistent 4px rounded rectangles for regular seats, with custom 4px continuous boundary envelopes for VIP double-loungers.
- **Pill Shapes:** Strictly restricted to time-slot selectors and contextual status tags to signal quick toggles.

## Components

### Buttons
- **Primary (Checkout / Reserve):** Solid `#E11D48` background, `#FFFFFF` text, `0.25rem` radius, `0.5rem 1.25rem` padding. Hover: `#BE123C`. Focus: 2px offset border with `#F9FAFB`.
- **VIP Action:** Solid `#D97706` background, `#0B0F17` text, font weight 600. Hover: `#B45309`.
- **Secondary / Surface:** Background `#1F2937`, 1px border `#374151`, text `#F9FAFB`. Hover: Background `#374151`.
- **Ghost:** Background transparent, text `#9CA3AF`, hover text `#F9FAFB`, hover background `#111827`.

### Chips & Format Badges
- **Experience Tags (IMAX, Dolby, 70mm):** Background `#111827`, border `1px solid #374151`, text `#9CA3AF`, uppercase typography `label-sm`.
- **VIP Identifier:** Background `#1F2937`, border `1px solid #D97706`, text `#D97706`.
- **Showtime Pill:** Background `#111827`, border `1px solid #1F2937`, text `#F9FAFB`, hover border `#E11D48`.

### Auditorium Seating Map
- **Available Seat:** Background `#1F2937`, border `1px solid #374151`, 4px radius.
- **Selected Seat:** Solid `#E11D48`, text `#FFFFFF`.
- **VIP / Recliner Seat:** Border `1px solid #D97706`, interior `#1F2937`. When selected, fills with solid `#D97706` with `#0B0F17` icon indicator.
- **Occupied / Unavailable:** Background `#111827` at 40% opacity, no interactive cursor.
- **Screen Curved Indicator:** Crisp hairline arc (`#374151`) with gradient falloff toward the auditorium base.

### Cards & Panels
- **Movie Listing Card:** Background `#111827`, border `1px solid #1F2937`, 8px corner radius. Poster image inset with no inner border; metadata container padded with `space-md`. Hover transitions border to `#374151`.
- **Booking Summary Drawer:** Fixed side-panel, background `#111827`, border-left `1px solid #1F2937`, line-item rows segmented by `1px solid #1F2937` dividers.

### Form Inputs & Selectors
- **Input Fields:** Background `#0B0F17`, border `1px solid #374151`, placeholder `#4B5563`, text `#F9FAFB`, corner radius 4px. Focus state: border `#E11D48` without outer glow.
- **Checkboxes & Radios:** 16px square/circle with `1px solid #4B5563` on `#0B0F17`. Checked: `#E11D48` background with crisp white structural check/dot.
