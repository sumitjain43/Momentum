# Disposable MongoDB integration tests

These tests are intentionally opt-in. They never use `MONGODB_URI` and refuse to run when the explicit test URI points at the application URI or at a database without a test/sandbox/memory/CI name.

Example local setup:

```text
MONGODB_TEST_URI=mongodb://127.0.0.1:27017/momentum_test
```

Run with:

```bash
npm run test:integration
```

The current repository environment has no `MONGODB_TEST_URI`, so the integration test is skipped rather than contacting the configured application database. Add a disposable URI before using this as the C0 database gate.
