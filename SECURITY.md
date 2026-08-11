# Security Policy

## Supported Version

Security fixes are accepted for the current `main` branch and the latest released version.

## Reporting a Vulnerability

Do not open public issues for vulnerabilities. Use the private security channel for the repository and include reproduction steps, affected routes, impact, and suggested mitigation when available.

## Standards

- Never commit secrets.
- Rotate leaked keys immediately.
- Use least-privilege provider credentials.
- Validate request bodies.
- Verify payment webhooks with provider signatures.
- Restrict admin APIs to authorized roles.
- Keep dependencies updated.

