# Investor demo script

Password: `ParkFlow!2026`

1. Open driver web → sign in as `driver@smartparking.demo`.
2. Explore map around Taksim. Confirm five demo sites. AI recommends **Taksim Smart Park**.
3. Open Taksim. Expect **120** total, about **36** available (deterministic seed).
4. Reserve 2 hours. Show Smart Price breakdown. Confirm Visa 4242.
5. Leave confirmation + QR visible.
6. Operator portal as `operator@smartparking.demo` — new reservation appears without refresh (Socket.IO).
7. Driver: **Simulate arrival**. Barrier OPEN, booking ACTIVE, occupancy 35 available, LED text updates.
8. Operator occupancy grid and LED panel reflect the change.
9. Driver: **Simulate exit**. Booking COMPLETED, availability returns toward 36, revenue/history update.
10. Optional: admin `admin@smartparking.demo` → Demo controls → Reset demo data.

If occupancy drifted, reset before the meeting.
