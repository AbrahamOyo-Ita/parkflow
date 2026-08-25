# ParkFlow POC — Implementation Plan

Brand: **ParkFlow**. Demo city: Istanbul. Currency: TRY. Timezone: Europe/Istanbul.

## Decisions

| Topic | Decision |
| --- | --- |
| Backend | NestJS modular monolith, `/api/v1` |
| Reservation model | Capacity-based holds; space assigned at check-in |
| Holds | PostgreSQL `BookingHold` with 5-minute TTL (Redis optional) |
| Auth | JWT access + refresh; HTTP-only cookies for web; Bearer for mobile |
| Payments | `MockPaymentProvider` only |
| Maps | Leaflet + OSM (no paid map key) |
| Real-time | Socket.IO |
| AI | Deterministic scoring, WMA forecast, no paid LLM |
| Hardware | Provider interfaces + mock adapters + webhook |

## Acceptance mapping (AC-01 … AC-25)

| AC | Feature | Apps | Backend | Model | Test |
| --- | --- | --- | --- | --- | --- |
| 01 | Register/login | web, mobile | AuthModule | User | auth.int |
| 02 | Istanbul facilities | web, mobile | ParkingModule | ParkingFacility | parking.int |
| 03 | Search/filter | web, mobile | ParkingModule | Facility | parking.int |
| 04 | Availability | web, mobile | ParkingModule | Occupancy | booking.int |
| 05 | Date/time/duration | web, mobile | BookingsModule | Booking | booking.int |
| 06 | Price calc | web, mobile | PricingModule | PricingRule | pricing.unit |
| 07 | No overbooking | api | BookingsModule | Hold + txn | concurrency.int |
| 08 | Confirm reservation | web, mobile | BookingsModule | Booking | booking.int |
| 09 | Confirmation + QR | web, mobile | BookingsModule | Booking | booking.int |
| 10 | Booking lists | web, mobile | BookingsModule | Booking | booking.int |
| 11 | Operator sees bookings | admin | OperatorModule | Booking | operator.int |
| 12 | Live occupancy | admin | OperatorModule | Space | occupancy.int |
| 13 | Simulate arrival | admin, web | Bookings + Hardware | Booking, Device | checkin.int |
| 14 | Simulate departure | admin, web | Bookings + Hardware | Booking | checkout.int |
| 15 | Barrier simulator | admin | HardwareModule | HardwareEvent | hardware.int |
| 16 | LED simulator | admin | HardwareModule | Device | hardware.int |
| 17 | Recommendations | web, mobile | AiModule | Scoring config | ai.unit |
| 18 | Forecasts | web, admin | AiModule | OccupancySnapshot | forecast.unit |
| 19 | Dynamic pricing | web, admin | PricingModule | PricingRule | pricing.unit |
| 20 | Analytics | admin | AnalyticsModule | Snapshots | analytics.int |
| 21 | Multi-facility admin | admin | AdminModule | Facility | authz.int |
| 22 | Hardware webhook | api | HardwareModule | HardwareEvent | hardware.int |
| 23 | Real-time screens | web, admin | RealtimeModule | events | e2e |
| 24 | RBAC | all | Auth | UserRole | authz.int |
| 25 | Demo reset | admin | DemoModule | seed | demo.int |

## Stage order

Monorepo → schema/seed → auth → parking → bookings → pricing → driver web → mobile → operator → realtime → hardware → AI → analytics → demo mode → tests → docs.
