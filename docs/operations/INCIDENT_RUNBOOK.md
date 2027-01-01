# Incident and billing rollback runbook

1. Disable the affected feature flag or payment path; do not edit entitlements directly from the UI.
2. Preserve request IDs, provider event IDs, payment/subscription IDs and redacted logs. Never copy secrets or raw provider signatures into an incident ticket.
3. Reconcile provider events in timestamp order. Duplicate events must remain replay-safe; out-of-order events must remain ignored.
4. For failed payments, open a billing support case. For refunds or chargebacks, keep the subscription state provider-driven and record the manual-review outcome before changing access.
5. Verify no duplicate invoice, payment credit or entitlement escalation was created, then run the disposable integration suite.
6. Document decision owner, customer impact, start/end times, rollback action, verification evidence and follow-up.

This runbook is a code/process contract. On-call ownership, provider console access, tax/legal approval and production rollback rehearsal are still required before commercial launch.
