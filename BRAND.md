# Pantry Pilot — Brand Guidelines

## Logo
Always render via `PantryPilotLogo` SVG component. Never use image files or emoji as the logo. Use Heritage Green on light surfaces and `#F1EAE2` (cream) on dark surfaces. Minimum rendered size: 20px.

---

## Color System

All tokens live in `src/constants/Theme.ts`. Never hardcode hex values — always import from `colors`.

| Token | Hex | Use |
|-------|-----|-----|
| `cream` | `#F1EAE2` | App background — never white |
| `ivory` | `#FBF8F3` | Elevated card surfaces |
| `sand` | `#E1D8CC` | Recessed surfaces |
| `green` | `#1F4036` | Heritage Green — primary brand, buttons, headings |
| `greenDark` | `#163027` | Pressed states |
| `greenTint` | `rgba(31,64,54,0.08)` | Icon backgrounds, selection tints |
| `accent` | `#CD822D` | Terracotta — time badges, food tags, avatar rings |
| `ink` | `#131307` | Primary body text |
| `muted` | `#727B64` | Secondary text |
| `faint` | `#A79C88` | Placeholder, tertiary, chevrons |
| `danger` | `#B4442F` | Destructive actions (sign out, errors) |

---

## Typography

All font tokens live in `src/constants/Theme.ts` under `fonts`.

| Role | Family | Usage |
|------|--------|-------|
| `heading` | Playfair Display 700 Bold | Screen titles, meal names, card headings, avatar initials |
| `body` | DM Sans 400 Regular | Paragraphs, descriptions, email, member labels |
| `medium` | DM Sans 500 Medium | Buttons, row labels, chips, overlines, value text |

- Minimum body size: **14px**
- Section overlines: **11px**, uppercase, `letterSpacing: 1.3`, `colors.green`
- Line height: 1.5× for body text

---

## Spacing & Shape

| Token | Value | Use |
|-------|-------|-----|
| `radius.sm` | 12px | Small chips, badges |
| `radius.md` | 16px | Input fields, small cards |
| `radius.lg` | 20px | Section group containers, card lists |
| `radius.xl` | 24px | Screen headers (bottom curve) |
| `radius.pill` | 999px | Avatars, icon circles, pill badges |

Standard screen padding: **20px** horizontal. Card gap in lists: **12–14px**.

---

## Component Rules

### Icons
- Use the `Icon` SVG component exclusively — **never emoji as icons**.
- Icon size in rows: **18px**; in empty states: **24–32px**.
- Row icon container: `38×38px` circle, `greenTint` background, `green` stroke, `strokeWidth: 1.9`.
- Destructive icon containers: `dangerTint` background, `danger` stroke.

### Cards & Surfaces
- Elevated cards: `colors.ivory`, `shadow.sm` or `shadow.md`, `borderWidth: 1`, `borderColor: colors.border`.
- Today-highlighted cards: `borderColor: colors.green`.
- Section group containers: `colors.ivory`, `radius.lg`, `shadow.sm`, inset dividers (`marginHorizontal: 16`).

### Buttons
- Primary: Heritage Green bg, cream text, `radius.md`, `paddingVertical: 16`, `DMSans_500Medium`.
- Destructive row: `dangerTint` pressed bg, `colors.danger` label and icon.

### Profile Avatar
- Size: **70×70px**, `radius.pill`, Heritage Green background, cream initial in `PlayfairDisplay_700Bold` at 26px.
- Outer ring: 3px padding, `accentTint` background — creates a warm terracotta halo effect.

---

## What to Avoid
- White (`#FFFFFF`) backgrounds — always use `cream` or `ivory`
- Purple, blue, or cool palettes — the brand is warm and organic
- Emoji as UI icons or navigation elements
- Generic system fonts (Inter, Roboto, Arial, San Francisco)
- Exotic or hard-to-source ingredients
