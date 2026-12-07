# Lander Workflow — Update Service

This public repository hosts update metadata and release packages for the
Lander Workflow Adobe After Effects CEP extension.

## Repository

- Product: Lander Workflow
- GitHub owner: lander-workflow20
- Extension bundle ID: `com.lander.workflow`
- Extension ID: `com.lander.workflow.main`
- Current source package supplied for integration: v1.6
- Stable update manifest: [latest.json](./latest.json)

## Current status

The repository currently contains the initial update manifest and a
CEP-compatible version checker. It does **not** yet contain an installable
update package. The checker must not offer installation until a verified
release ZIP and the post-After-Effects installer have been published.

## Release workflow

1. Prepare and test the complete extension package.
2. Keep the existing Extension ID unchanged.
3. Update `latest.json` with the new semantic version, release notes,
   and the exact GitHub Release asset URL.
4. Create a GitHub Release with a matching tag such as `v1.7.0`.
5. Attach the tested ZIP package as a release asset.
6. Test update detection, download integrity, backup, installation after
   After Effects exits, and rollback on a clean Windows test profile.

## Manifest fields

- `product`: must be `Lander Workflow`
- `extensionId`: must be `com.lander.workflow.main`
- `latestVersion`: semantic version, for example `1.7.0`
- `packageUrl`: direct URL of the ZIP release asset; empty until available
- `releaseUrl`: GitHub release page
- `releaseNotes`: array of user-facing changes
- `mandatory`: whether the update is mandatory

## Security and safety

The panel checks a manifest hosted on GitHub over HTTPS. Before installation
is enabled, the updater must also verify the downloaded package (SHA-256),
validate its expected folder structure and extension ID, stage it outside the
active extension directory, create a backup, wait until After Effects exits,
and provide rollback. Never execute scripts downloaded from an unverified
URL. Do not place GitHub personal access tokens in the CEP panel.
