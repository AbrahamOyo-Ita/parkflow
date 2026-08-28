# Investor demo script

Password: `ParkFlow!2026`

1. Open driver web → sign in as `driver@smartparking.demo`.
2. Explore map around Taksim. Confirm five demo sites. AI recommends **Taksim Smart Park**.
3. Open Taksim. Expect **120** total, about **36** available (deterministic seed).
4. Reserve 2 hours. Show Smart Price breakdown. Confirm Visa 4242.
5. Leave confirmation + QR visible.
6. Open the operator portal as `operator@smartparking.demo`. The frontend-only operator app has its own deterministic Istanbul presentation seed, so use its dashboard to explain occupancy, revenue, and device health rather than claiming cross-project live sync.
7. Open **Space grid** and select Taksim to show occupied/free bays and the live-style LED board.
8. Open **Hardware** and simulate a barrier or LED command; confirm the event appears in the local event log.
9. Return to the driver confirmation and use **Simulate arrival**, then **Simulate exit**, to show the booking lifecycle through ACTIVE to COMPLETED.
10. Optional: open **Demo desk** → **Reset demo data** before another run.

Frontend-only data is held in each deployed app instance and may reset on a cold start. If occupancy drifted, reset before the meeting.
