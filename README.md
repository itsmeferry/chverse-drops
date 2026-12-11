# CHVerse Drops

**Web3 AI-powered Airdrop Intelligence**  
Android Native product blueprint · com.chverse.drops

[![Repository status](https://img.shields.io/badge/status-Phase%2001%20blueprint-blue)](docs/architecture/AUDIT_REPORT.md)
[![Source code license](https://img.shields.io/badge/source%20code-Apache--2.0-blue)](LICENSE)

CHVerse Drops is planned as a research and organization platform for discovering, evaluating, and tracking potential airdrop opportunities. It informs users; it does not promise rewards, eligibility, profit, or token value.

> **Current checkpoint:** Phase 01 architecture and UI/UX blueprint is prepared and marked PASS. Explicit owner approval of the product checkpoint is still pending. No Android app implementation has started. Phase 02 remains locked.

## Product direction
- AI-assisted discovery and traceable project research.
- Separate, explainable Opportunity Score and Risk Score.
- Five provenance states: VERIFIED, ESTIMATED, DEMO, UNVERIFIED, and STALE.
- Editable farming checklist and project tracker.
- Walletless browsing by default; optional wallet connectivity is deferred.
- AI output separates facts, estimates, and suggestions.
- No seed phrase/private-key collection, automatic signing, or API secrets in client code.

## Repository status

| Area | Status |
|---|---|
| Phase 01 architecture, ADRs, audit, acceptance matrix | Prepared — PASS, awaiting owner product sign-off |
| Master Builder constitution | Available in docs/product/ |
| Architect review console | Existing React + Vite documentation viewer |
| Launcher and UI reference assets | Available in reference/ |
| Android Kotlin / Jetpack Compose app | Not started |
| Backend / AI production integration | Not started |
| Phase 02 | Locked pending separate approval |

The React/Vite application in this repository is an **Architect Review Console**, not the CHVerse Drops Android application.

## Documentation
- [Master Builder / project constitution](docs/product/MASTER_BUILDER.md)
- [Architecture proposal](docs/architecture/PHASE_01_ARCHITECTURE_PROPOSAL.md)
- [Decision log](docs/architecture/DECISION_LOG.md)
- [Phase 01 audit report](docs/architecture/AUDIT_REPORT.md)
- [Phase 01 acceptance matrix](docs/architecture/PHASE_01_ACCEPTANCE_MATRIX.md)
- [Asset rights policy](docs/ASSET-LICENSE.md)
- [Historical Phase 01 document archive](docs/archive/CHVerse_Drops_Phase_01_Docs.zip)

## Reference assets
The reference/ directory contains supplied launcher resources and UI previews. These are reference materials, not proof that the corresponding Android UI has been implemented.

## Run the Architect Review Console
Requirements: Node.js 22 or compatible with the Vite version in package.json.

```bash
npm install
npm run dev
```

Quality checks:
```bash
npm run lint
npm run build
```

The same checks are configured in GitHub Actions.

## Security and data integrity
Never add live API keys, private keys, seed phrases, signing secrets, or service credentials to this repository. Use environment secrets for server-side integrations. Treat project links and contract addresses as untrusted input. Missing data must remain unknown; never convert missing values into zero or fabricate evidence.

See [SECURITY.md](SECURITY.md) for vulnerability reporting guidance.

## License
The repository's **source code** is licensed under [Apache License 2.0](LICENSE). Logos, mascot artwork, launcher artwork, UI mockups, screenshots, and other visual/brand assets are excluded from that license and remain subject to separate rights. See [NOTICE](NOTICE) and [docs/ASSET-LICENSE.md](docs/ASSET-LICENSE.md).

The Apache license does not grant rights to CHVerse trademarks or branding.

## Project checkpoint rule
No subsequent product phase may begin without explicit owner approval of the current checkpoint. Approval of repository maintenance does not authorize Phase 02.
