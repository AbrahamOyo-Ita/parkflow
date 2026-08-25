# Security

- Passwords hashed with bcrypt (cost 10).
- JWT access (15m) + refresh (7d). Web can use HTTP-only cookies; mobile uses Expo SecureStore.
- RBAC: DRIVER, OPERATOR, ADMIN, SUPPORT. Support has search only, not facility mutation.
- Zod validation at API boundary. Prisma parameterizes SQL.
- Helmet, CORS allowlist, request size via default Express limits, Throttler module installed.
- Hardware webhook requires `x-api-key`.
- Demo routes disabled unless `DEMO_MODE=true`.
- Structured errors without stack traces.
- Audit log for facility updates and booking cancellations.
- Secrets via environment; `.env` is gitignored (example file committed).
- No raw PAN storage. Mock tokens `visa_4242` / `mastercard_4444` only.

POC is not a penetration-tested production deployment. Add CSRF tokens if cookie auth is used cross-site in production, rotate JWT secrets, and terminate TLS at a gateway.
