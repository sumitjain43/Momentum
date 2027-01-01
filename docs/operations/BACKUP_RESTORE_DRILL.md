# Backup and restore drill

This is the required evidence template for C5. It does not authorize restoring over the configured application database.

1. Set `MONGODB_TEST_URI` to a disposable database whose name ends in `_test`, `_sandbox`, `_memory`, or `_ci`. Never use `MONGODB_URI`.
2. Export a manifest with `buildBackupManifest()` and retain the collection counts, checksums, timestamp, and manifest hash.
3. Restore into a fresh disposable database, then run `validateRestoreManifest()` against the expected database name.
4. Run the C0/C1/C3/C4/C5 integration suites and compare critical collection counts and ownership boundaries.
5. Record operator, source/target database names, duration, failed checks, and cleanup confirmation. A failed check blocks release.

Production restore, retention approval, encryption/KMS evidence and RPO/RTO measurements remain an operator-owned gate.
