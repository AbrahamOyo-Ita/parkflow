# Acceptance matrix

| Requirement | Implemented | Location | Test | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| AC-01 Register/login | Yes | AuthModule, web/login, mobile/login | e2e driver login | PASS | Demo + register |
| AC-02 Istanbul facilities | Yes | seed + parking list | parking list UI | PASS | 5 demo sites |
| AC-03 Search/filter | Yes | nearbyQuerySchema | explore filters | PASS | q, EV, covered, available |
| AC-04 Availability | Yes | spaceCounts | facility page | PASS | |
| AC-05 Date/time/duration | Yes | book flow | web book page | PASS | |
| AC-06 Price calc | Yes | @parkflow/shared pricing | engines.test | PASS | |
| AC-07 No overbooking | Yes | Serializable hold | concurrency.int | PASS | |
| AC-08 Confirm reservation | Yes | bookings.confirm | booking.int | PASS | |
| AC-09 QR confirmation | Yes | bookings/[id] | QR payload is booking number | PASS | |
| AC-10 Booking lists | Yes | listForUser | bookings page | PASS | |
| AC-11 Operator sees bookings | Yes | operator bookings | admin bookings | PASS | |
| AC-12 Live occupancy | Yes | occupancy grid | occupancy page | PASS | |
| AC-13 Simulate arrival | Yes | check-in + hardware | check-in API | PASS | |
| AC-14 Simulate departure | Yes | check-out | check-out API | PASS | |
| AC-15 Barrier simulator | Yes | HardwareService | devices page | PASS | |
| AC-16 LED simulator | Yes | displayMessage | occupancy/devices | PASS | |
| AC-17 Recommendations | Yes | AiService | engines.test | PASS | |
| AC-18 Forecasts | Yes | forecastOccupancy | engines.test | PASS | |
| AC-19 Dynamic pricing | Yes | demand bands | engines.test | PASS | |
| AC-20 Operator analytics | Yes | analytics + recharts | analytics page | PASS | |
| AC-21 Multi-facility admin | Yes | admin facilities | facilities page | PASS | |
| AC-22 Hardware webhook | Yes | POST /hardware/events | ingest service | PASS | API key |
| AC-23 Real-time screens | Yes | Socket.IO | operator dashboard | PASS | |
| AC-24 Authorization | Yes | Roles guard | authz test | PASS | |
| AC-25 Demo reset | Yes | DemoModule | demo page | PASS | DEMO_MODE gated |

Hardware webhook and demo disable paths are covered in API services (`assertDemo`, API key check). Playwright covers driver login + facility visibility when the stack is running.
