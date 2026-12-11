# PHASE 02 — SCREEN & COMPONENT MAPPING
**Project:** CHVerse Drops (`com.chverse.drops`)  
**Date:** 2026-12-11

---

## 1. Onboarding Flow Mapping (6 Stages — Aligned to Owner Mockup 1)

| Stage | Mockup Visual & Copy | Controls & Persistence |
| :--- | :--- | :--- |
| **Stage 1** | **Splash Screen** — Deep blue-indigo gradient background, crisp centered CHVerse 600DPI launcher emblem, `"CHVerse Drops"`, `"Your Airdrop Intelligence Companion"`, `"Loading Experience..."` | 3-dot indicator, `Skip`, `Next ->` |
| **Stage 2** | **Discover The Best Airdrops** — Parachute cube artwork, crisp centered display title, Web3 opportunity overview & 5-label provenance clarity (`VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`) | `Skip`, 4-dot pager indicator, `Back`, `Next ->` (gradient pill) |
| **Stage 3** | **Powered by CHVAi** — AI robot companion visual (`chverse_ai_mascot`), structured non-financial insights (Observed Facts vs Model Estimates vs Suggestions vs Missing Data) | `Skip`, 4-dot pager indicator, `Back`, `Next ->` |
| **Stage 4** | **Track & Manage Your Tasks** — Checklist clipboard + clock visual, manual task progress & tracker workflow (no auto-farming) | `Skip`, 4-dot pager indicator, `Back`, `Next ->` |
| **Stage 5** | **Earn Rewards & Grow Together** — Golden trophy & crystal rewards visual, XP & community milestones (no monetary promises) | `Skip`, 4-dot pager indicator, `Back`, `Get Started` |
| **Stage 6** | **Welcome to CHVerse Drops!** — Mint-cyan circular checkmark confetti emblem + inline **Appearance** selector (`System` / `Light` / `Dark` cards matching reference `db023375`) + `Start Exploring ->` | Persisted to DataStore (`onboarding_completed = true`, `theme_mode`) / `localStorage` |

## 2. Main 5-Tab Floating White Pill Navigation Mapping (Aligned to Owner Mockup 3)
- **Visual Spec:** Floating white/surface stadium pill (`CircleShape` / `rounded-full`), horizontal inset margin, subtle hairline border + soft shadow, 5 icons (`Home`, `Explore`, `AI Intel / CHVAi`, `Tasks`, `Tracker`). Active destination gets a soft circular primary halo highlight + filled/primary icon tint; inactive destinations render clean muted outline icons. Compact bottom navigation automatically adapts to `NavigationRail` on tablet/expanded Android screens and desktop top bar on web.

| Tab | Mockup Screen | Android Composable | Web Component |
| :--- | :--- | :--- | :--- |
| **Home** | *Good morning* + Sky-blue *Airdrop Radar* card + 3 KPI tiles (*Tracked*, *Tasks*, *Checklist*) + *Featured Airdrops* + *Ask CHVAi* banner | `HomeScreen.kt` | `HomeView.tsx` |
| **Explore** | *Explore Airdrops* + pill search bar + filter chips (*All*, *Verified*, *Trending*, *New*) + state switcher + dual-score circular avatar cards | `ExploreScreen.kt` | `ExploreView.tsx` |
| **CHVAi** | *Ask CHVAi* with radial cyan-lavender orb aura, pill input + circular send button, tappable *Popular Questions*, 4-part structured output | `ChvAiScreen.kt` | `ChvAiView.tsx` |
| **Tasks** | *My Tasks* with circular mint progress ring & bar, circular emerald checkboxes, `+XP` tags, soft mint *Great Job!* banner, *Total Rewards* footer | `TasksScreen.kt` | `TasksView.tsx` |
| **Tracker** | *My Tracker* with *All / Active / Completed* pills, circular project avatars, slim gradient progress bars, step slider & notes | `TrackerScreen.kt` | `TrackerView.tsx` |

## 3. Secondary Destinations Mapping (Aligned to Owner Mockup 2 & Appearance Ref)

| Destination | Mockup Screen | Android Composable | Web Component |
| :--- | :--- | :--- | :--- |
| **Project Detail** | Deep-blue radial hero with large project emblem, overlapping *Overview / Tasks / Evidence* sheet, 3-stat strip (*Total Raise*, *Network*, *Category* using `"Not disclosed"`/`"Unknown"` when missing), Phishing Guard links, bottom blue pill CTA | `ProjectDetailScreen.kt` | `ProjectDetailSheet.tsx` |
| **Rewards** | Back header + sky-blue gradient *Total Rewards* & gift visual + *Rewards History* XP rows | `RewardsScreen` (`SecondaryScreens.kt`) | `RewardsView` (`SecondaryViews.tsx`) |
| **Settings** | Back header + *App Preferences* (visual *Appearance* picker `System` / `Light` / `Dark` matching `db023375`, *Material You* dynamic toggle + seed palette, *Demo Dataset*, *Notifications*) + *Security* (*Biometric Lock*, *Auto Lock*, Walletless Status) | `SettingsScreen` + `AppearancePicker.kt` | `SettingsView` + `AppearanceVisualPicker.tsx` |
| **Profile** | Centered circular avatar, display handle, 3-stat strip (*Tracked*, *Done*, *Progress*), grouped settings menu card, soft rose *Replay Onboarding* pill | `ProfileScreen` (`SecondaryScreens.kt`) | `ProfileView` (`SecondaryViews.tsx`) |
| **Notifications** | Filterable system & airdrop alert feed + consent card | `NotificationsScreen` (`SecondaryScreens.kt`) | `NotificationsView` (`SecondaryViews.tsx`) |
| **Community & About** | Verified `https://` community channels guarded by Phishing Guard + Methodology & Provenance guide | `CommunityScreen`, `AboutScreen` (`SecondaryScreens.kt`) | `CommunityView`, `AboutView` (`SecondaryViews.tsx`) |

## 4. Reusable Components & Design Tokens
- **Android Design Tokens:** `ChverseTheme.kt` (`MaterialExpressiveTheme`, Android `dynamicLightColorScheme`/`dynamicDarkColorScheme`, 7 seed presets), `ChverseTokens.kt` (`ChverseSpacing`, `ChverseRadius`, `ChverseStatusColors`).
- **Android Reusable Components:** `FloatingPillNavBar.kt`, `AppearancePicker.kt`, `ProjectAvatarBadge`, `ProvenanceBadge`, `DualScoreRow`, `PhishingGuardDialog` (`ChverseCommonComponents.kt`).
- **Web Components & Styles:** `src/theme/materialYou.ts`, `src/index.css`, `src/components/ProjectAvatar.tsx`, `src/components/AppearanceVisualPicker.tsx`, `src/components/PhishingGuardModal.tsx`.
