# Architecture

ParkFlow is a **modular monolith**. Domain modules sit in one NestJS process so the POC stays operable, while boundaries are explicit enough to extract later.

```mermaid
flowchart TD
  mobile[Driver mobile Expo]
  web[Driver web Next.js]
  admin[Operator portal Next.js]
  api[NestJS API /api/v1]
  pg[(PostgreSQL)]
  redis[(Redis optional)]
  ws[Socket.IO]
  hw[Hardware adapters]
  mobile --> api
  web --> api
  admin --> api
  api --> pg
  api --> redis
  api --> ws
  api --> hw
  hw --> barrier[Barrier mock]
  hw --> sensors[Sensors mock]
  hw --> led[LED mock]
  hw --> cam[Camera / LPR stub]
  ws --> web
  ws --> admin
```

## Applications

| App | Stack | Role |
| --- | --- | --- |
| Driver mobile | Expo, Expo Router, TanStack Query, SecureStore | Explore, book, check-in |
| Driver web | Next.js App Router, Tailwind, Leaflet | Full driver journey |
| Operator portal | Next.js, Recharts, Socket.IO client | Ops, hardware sim, demo |
| API | NestJS | Auth, parking, booking, pricing, AI, hardware, analytics |

## Backend modules

Auth, Users/Vehicles, Parking, Bookings, Pricing, Payments, Hardware, Analytics, AI, Notifications, Admin, Operator, Audit, Demo, Realtime.

Controllers stay thin. Pricing, ranking, forecast, and booking transitions live in `@parkflow/shared`.

## Reservation strategy

**Capacity-based holds**, not a specific bay at booking time. A `BookingHold` (5 minutes) plus `CONFIRMED` bookings consume reservation capacity. A physical `ParkingSpace` is assigned at check-in. This matches garage operations where drivers are guided to a free bay.

Critical holds run in a **Serializable** Prisma transaction with `SELECT … FOR UPDATE` on the facility row so two last-space requests cannot both succeed.

## Real-time

Socket.IO namespace `/realtime` emits typed events: availability, booking lifecycle, occupancy, barrier, display, device status.

## Hardware

Provider interfaces (`BarrierProvider`, `OccupancySensorProvider`, `DisplayProvider`) have mock implementations. `POST /api/v1/hardware/events` accepts signed-key events in the same shape a Chinese or Indian supplier gateway would send.

## AI / pricing

- Smart Price: occupancy bands 0.90 / 1.00 / 1.15 / 1.30 plus peak and weekend modifiers.
- Recommendations: configurable weights in `ScoringConfig`.
- Forecast: time-of-week historical average blended with current occupancy.

## Future production

API gateway, containers/Kubernetes, managed PostgreSQL and Redis, event bus, object storage, CDN, IoT gateway, device management, observability stack, warehouse, ML pipeline. None of these are required for the POC.

Timezone: persist UTC, display `Europe/Istanbul`. Currency: TRY via `formatMoney`.
