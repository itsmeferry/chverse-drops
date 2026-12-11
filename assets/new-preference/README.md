# New Preference — Approved Design Assets

This folder is the single source of truth for the owner-approved CHVerse Drops UI, onboarding, and launcher references.

## Approved files

| File | Purpose | Status |
|---|---|---|
| `01_APP_UI_MOCKUP.png` | Full in-app UI mockup and screen composition | Uploaded |
| `02_ONBOARDING_MOCKUP.png` | Separate onboarding flow and visual reference | Uploaded |
| `03_LAUNCHER_ICON_PACK_HD_600DPI.zip` | Master Android adaptive launcher icon pack | Uploaded |

## Usage

Google AI Studio must read these exact files before implementing Phase 02 UI:
- Main app visual hierarchy and screen composition: `01_APP_UI_MOCKUP.png`
- First-launch onboarding flow: `02_ONBOARDING_MOCKUP.png`
- Launcher icon source assets: `03_LAUNCHER_ICON_PACK_HD_600DPI.zip`

Do not redraw, approximate, or substitute the supplied launcher identity. Do not use mockup screenshots as production UI assets; implement real screens and interactions based on the references.

See `docs/handoff/GOOGLE_AI_STUDIO_PHASE_02_UI_PROMPT.md` for the full implementation handoff.

## Naming convention

Keep these three approved filenames stable. Put superseded or experimental variants in `archive/` and do not silently replace the approved references.
