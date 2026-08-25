# API

Base URL: `http://127.0.0.1:43120`

- OpenAPI UI: `/api/docs`
- Version prefix: `/api/v1`
- Auth: `Authorization: Bearer <access>` or HTTP-only cookies `access_token` / `refresh_token`
- Errors: `{ "error": { "code", "message", "requestId" } }`

## Groups

- `/auth` login, register, refresh, logout, me
- `/parking/facilities`, `/parking/nearby`, `/parking/facilities/:id/availability`
- `/bookings/hold`, `/bookings`, cancel, check-in, check-out
- `/pricing/quote`
- `/vehicles`
- `/payments` via booking confirm (mock)
- `/operator/dashboard`, occupancy, bookings
- `/admin/*`, `/support/search`
- `/hardware/events` (API key), `/hardware/simulate`
- `/ai/recommendations`, `/ai/facilities/:id/forecast`, `/ai/operator/insights`
- `/analytics`
- `/demo/*` (ADMIN + DEMO_MODE)
- `/health`, `/health/ready`

Hardware event example:

```json
{
  "provider": "mock",
  "deviceId": "TAKSIM-LED-01",
  "eventType": "LED_MESSAGE_CHANGED",
  "timestamp": "2026-08-25T12:00:00.000Z",
  "payload": {}
}
```

Header: `x-api-key: parkflow-hardware-demo-key`
