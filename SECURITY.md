# Security Policy

## Scope
This repository currently contains a React/Vite Architect Review Console, product documentation, and reference assets. It does not yet contain the Android application or production backend.

## Reporting a vulnerability
Please do not disclose exploitable vulnerabilities in public issues. Contact the repository owner privately through the contact method listed on the owner's GitHub profile and include:
- A concise description and affected path/component.
- Reproduction steps and impact.
- Any suggested mitigation.

Allow reasonable time for investigation and remediation before public disclosure.

## Security requirements
- Never commit API keys, access tokens, passwords, private keys, or seed phrases.
- Never request or store seed phrases or private keys in this product.
- Keep privileged AI/API credentials server-side.
- Treat project URLs, dApps, and contract addresses as untrusted input.
- Report suspected credential exposure immediately and rotate affected credentials.
