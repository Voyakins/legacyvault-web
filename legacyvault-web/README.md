# LegacyVault Web v0.1

A front-end concept build for the LegacyVault digital legacy platform.

## Requirements
- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current scope
- Responsive dashboard and navigation
- Demo will workspace entry
- Demo legacy-message placeholder
- Demo trusted-contact placeholder
- Life-confirmation interaction
- Check-in frequency preference
- Responsive layouts for mobile and desktop

## Important limitations
This is a front-end prototype only. It does not include production authentication, database persistence, encrypted media/document storage, camera/microphone recording, SMS/email delivery, death verification, legal will execution, payment processing or institutional integrations. Demo entries exist only in the current browser session and may be lost on refresh. Do not enter real personal, financial, legal or health information.

## Planned next engineering milestones
1. Add PostgreSQL data model and migrations.
2. Add secure authentication, MFA/passkeys and account recovery.
3. Implement server-side authorisation and audit events.
4. Implement encrypted object storage and media processing.
5. Implement check-in scheduling and escalation workers.
6. Implement evidence review, dual approval and controlled release.
7. Add country-specific legal and privacy configuration.

## Product safety principle
A missed check-in is never proof of death and must never automatically release private information.
