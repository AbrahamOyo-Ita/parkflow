# Hardware integration

Core parking logic never talks to a vendor SDK directly.

1. Domain services call `BarrierProvider` / `OccupancySensorProvider` / `DisplayProvider`.
2. POC uses mock adapters that update device metadata and emit Socket.IO events.
3. External systems POST `/api/v1/hardware/events` with an API key.
4. Operator portal simulator issues the same commands.

## Roadmap

| Phase | What |
| --- | --- |
| 1 | Simulated hardware (this POC) |
| 2 | One supplier sandbox |
| 3 | Pilot physical site |
| 4 | Multi-vendor adapter layer |
| 5 | Central device operations platform |

Future production integration point for physical barrier vendor SDK: implement `BarrierProvider` without changing booking check-in.
