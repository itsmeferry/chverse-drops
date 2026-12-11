# CHVerse Drops — AI Collaboration Workspace

This directory is the shared handoff area for work performed by ChatGPT and Google AI Studio during Phase 02.

## Structure

- `chatgpt/`: audit findings, implementation reports, blockers, and handoff notes produced by ChatGPT.
- `google-ai-studio/`: UI/UX implementation reports, preview notes, changed-file summaries, and blockers produced by Google AI Studio.
- `shared/`: decisions, agreed contracts, integration notes, and cross-agent status.

## Update protocol

1. Read this README and the latest reports before starting work.
2. Never overwrite another agent's report. Add a new dated report instead.
3. Use filenames in the form `YYYY-MM-DD_phase-02_<topic>.md`.
4. Every report must state: scope, source commit, files changed, decisions, validation performed and results, known issues, and next handoff/action.
5. Do not claim a build, test, preview, or deployment passed unless it was actually run and its result is recorded.
6. Do not silently change product decisions. Record proposed changes in `shared/` for owner review.
7. Keep UI implementation owned by Google AI Studio unless the owner explicitly reallocates that work. ChatGPT focuses on repository audit, architecture, integration review, CI/build validation, and cross-agent coordination.
8. Treat all sample project data as DEMO unless independently verified. Never present mock data as live opportunities.

## Current phase

Phase 02 — Android Native and cross-platform product implementation is approved and in progress. UI/UX direction is pending owner approval of the mockup. No Phase 03 work is authorized by this workspace.
