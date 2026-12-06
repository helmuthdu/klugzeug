# Dependency upgrade

1. **Inventory**: list outdated and vulnerable packages with the package manager the lockfile implies (for example `bun outdated`, `npm outdated`, `pnpm outdated`, `yarn outdated`, or the stack's equivalent, and **Audit command**). If no lockfile settles it, mark it `[VERIFY]`. Note the runtime version and any engine constraint.
2. **Classify** each candidate: patch or minor (same major), major, security fix, or toolchain (bundler, test runner, TypeScript, linter). Production and dev-only dependencies carry different risks.
3. **Read release notes** for every release after the installed version through the target version, including patches. Grep the codebase for each API the notes remove or change. Long notes may be delegated under the contract's Evidence rules; record the versions and sections inspected, relevant changes, and any gaps for each package. Missing or unreadable notes are `[VERIFY]`.
4. **Batch by risk**: patch and minor updates may share one change; each major gets its own change; toolchain updates get their own change. Never mix unrelated majors.
5. **Apply** through the package manager so the lockfile changes with the manifest. Then run **Install** so the installed packages match the lockfile; when it is absent, mark it `[VERIFY]`. Never hand-edit a lockfile. Run codemods that the release notes provide, and review their diff.
6. **Stop for approval** before adding a package that is not already a dependency, or before replacing one with another. Both are new dependencies. Also stop when the new version adds or changes an install script (`preinstall`, `install`, `postinstall`). A script you could not read is `[VERIFY]`.
7. **Validate** with the profile's gates for every affected surface, including **E2E** when it is set. A red baseline before the upgrade blocks the upgrade.
8. **Report** per change: versions before and after, breaking changes handled, the validation run, and anything `[DEFERRED]`.
