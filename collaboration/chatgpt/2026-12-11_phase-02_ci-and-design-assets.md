# Phase 02 — CI Failure Diagnosis and Design Asset Workspace

- Date: 2026-12-11
- Repository: `itsmeferry/chverse-drops`
- Branch: `main`
- Screenshot reviewed: GitHub Actions / Quality Checks showing runs #6–#11 as failed.

## Scope

Investigate the repeated red Quality Checks runs and create a clearly named folder for the owner-approved new design references.

## Findings — CI

Inspected Quality Checks run #9:
- Run ID: `48809605988`
- Commit: `ba5f608e309061925cbe32e1f4151de2d75b2e46`
- Job: `Web App & TypeScript Checks`
- Failed step: `Install dependencies`
- TypeScript and Vite build were skipped because installation failed.

Exact dependency conflict from the job log:
- Root project declared `esbuild@^0.25.0`.
- Vite resolved to `vite@8.4.2`.
- Vite 8.4.2 declares optional peer `esbuild@^0.27.0 || ^0.28.0`.
- npm exited with `ERESOLVE`.

This is a package peer-dependency mismatch, not evidence that the design documentation or assets themselves caused the failure.

## Changes made

1. Updated `package.json` devDependency `esbuild` from `^0.25.0` to `^0.28.2`.
   - Commit: `2eba4543a68f1b8fbf6a923129f27eaf256956ba`
   - Rationale: align declared esbuild peer version with Vite 8.4.x requirement.
2. Added `assets/new-preference/README.md` as a manifest for the three owner-provided binary references.
   - Commit: `8a8446f0a08193ac3e79b2019ca40152aae7f1da`

## Binary asset status

The following files are listed in the manifest but are **not yet uploaded** as repository binaries:
- `01_APP_UI_MOCKUP_HD.webp`
- `02_ONBOARDING_MOCKUP_HD.webp`
- `03_LAUNCHER_ICON_PACK_HD_600DPI.zip`

The available GitHub connector can create text files and Git blobs, but this session has not successfully transferred the local binary attachments into the repository. Do not report these assets as uploaded until the files are visible in the GitHub tree.

## Validation

- Inspected run #9 job logs and confirmed the ERESOLVE cause.
- Triggered a new Quality Checks run from the dependency fix commit:
  - Run ID: `48811006126`
  - Run number: `#12`
  - At report creation time, dependency installation was still in progress; final result not yet confirmed.
- No TypeScript or production build success is claimed.

## Next actions

1. Confirm run #12 result. If install succeeds, inspect TypeScript and Vite build steps.
2. Upload the three binary assets into `assets/new-preference/` and verify each file in the GitHub repository tree.
3. Update the manifest with final filenames, sizes, and checksums.
4. Keep Google AI Studio pointed at these exact repository paths.
