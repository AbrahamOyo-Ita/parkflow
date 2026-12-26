type Role = "DRIVER" | "OPERATOR" | "ADMIN" | "SUPPORT";

type User = {
  id: string;
  email: string;
  password: string;
  role: Role;
  firstName: string;
  lastName: string;
};

type Facility = {
  id: string;
  code: string;
  name: string;
  address: string;
  district: string;
  city: string;
  latitude: number;
  longitude: number;
  capacity: number;
  available: number;
  baseHourlyRate: number;
  rating: number;
  evCharging: boolean;
  covered: boolean;
  open24h: boolean;
  status: string;
  distanceKm: number;
  driveMinutes: number;
};

type Vehicle = {
  id: string;
  userId: string;
  licensePlate: string;
  nickname: string;
  make: string;
  model: string;
  color: string;
  isEv: boolean;
  isDefault: boolean;
};

type Booking = {
  id: string;
  bookingNumber: string;
  userId: string;
  facilityId: string;
  vehicleId: string;
  status: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  totalAmount: number;
  baseAmount: number;
  dynamicAdjustment: number;
  serviceFee: number;
};

type Hold = {
  id: string;
  facilityId: string;
  vehicleId: string;
  userId: string;
  startTime: string;
  durationMinutes: number;
  expiresAt: string;
};

type Space = {
  id: string;
  displayCode: string;
  status: string;
  type: string;
  bookings: { vehicle: { licensePlate: string } }[];
};

type Device = {
  id: string;
  facilityId: string;
  externalId: string;
  type: string;
  status: string;
  manufacturer: string;
  model: string;
  displayMessage?: string;
  metadata: { state?: string };
};

type HwEvent = {
  id: string;
  facilityId: string;
  eventType: string;
  payloadSummary: string;
  createdAt: string;
  status: string;
};

export type DemoStore = {
  users: User[];
  facilities: Facility[];
  vehicles: Vehicle[];
  bookings: Booking[];
  holds: Hold[];
  spaces: Record<string, { id: string; name: string; spaces: Space[] }[]>;
  devices: Device[];
  events: HwEvent[];
  sessions: Record<string, string>;
};

const PASSWORD = "ParkFlow!2026";

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function availabilityStatus(available: number, capacity: number) {
  const pct = available / capacity;
  if (available <= 0) return "FULL";
  if (pct < 0.15) return "LIMITED";
  return "AVAILABLE";
}

function enrichFacility(f: Facility) {
  const amenities: { label: string }[] = [
    ...(f.covered ? [{ label: "Covered" }] : []),
    ...(f.evCharging ? [{ label: "EV charging" }] : []),
    ...(f.open24h ? [{ label: "Open 24h" }] : []),
    { label: "Accessible" },
    { label: "CCTV" },
  ];

  return {
    ...f,
    availabilityStatus: availabilityStatus(f.available, f.capacity),
    occupancyPercent: Math.round(((f.capacity - f.available) / f.capacity) * 100),
    description: `${f.name} is a ParkFlow demonstration garage in ${f.district}, Istanbul. Live occupancy and Smart Price are seeded for investor demos — not a live commercial facility.`,
    heightLimitM: 2.1,
    cancellationPolicy: "Free cancel until 30 minutes before start.",
    amenities,
    reviews: [
      { author: "Selin K.", rating: 5, comment: "Easy reserve before Taksim — bay was free when I arrived." },
      { author: "Mert A.", rating: 4, comment: "Clear pricing in ₺ and helpful LED guidance inside." },
    ],
  };
}

function buildSpaces(facility: Facility) {
  const zones = [
    { id: `${facility.id}_z1`, name: "Level 1", count: Math.min(40, facility.capacity) },
    { id: `${facility.id}_z2`, name: "Level 2", count: Math.max(0, Math.min(40, facility.capacity - 40)) },
    { id: `${facility.id}_z3`, name: "Level 3", count: Math.max(0, facility.capacity - 80) },
  ].filter((z) => z.count > 0);

  let remainingOccupied = facility.capacity - facility.available;
  let n = 1;
  return zones.map((z) => {
    const spaces: Space[] = [];
    for (let i = 0; i < z.count; i++) {
      const occupied = remainingOccupied > 0;
      if (occupied) remainingOccupied -= 1;
      spaces.push({
        id: `${z.id}_s${i}`,
        displayCode: `${facility.code.slice(0, 3).toUpperCase()}-${String(n).padStart(3, "0")}`,
        status: occupied ? "OCCUPIED" : "AVAILABLE",
        type: i % 11 === 0 ? "EV" : "STANDARD",
        bookings: occupied ? [{ vehicle: { licensePlate: `34 ${String(100 + (n % 80)).padStart(3, "0")} XYZ` } }] : [],
      });
      n += 1;
    }
    return { id: z.id, name: z.name, spaces };
  });
}

export function createInitialStore(): DemoStore {
  const users: User[] = [
    { id: "u_driver", email: "driver@smartparking.demo", password: PASSWORD, role: "DRIVER", firstName: "Emre", lastName: "Yılmaz" },
    { id: "u_operator", email: "operator@smartparking.demo", password: PASSWORD, role: "OPERATOR", firstName: "Aylin", lastName: "Operator" },
    { id: "u_admin", email: "admin@smartparking.demo", password: PASSWORD, role: "ADMIN", firstName: "Cem", lastName: "Admin" },
    { id: "u_support", email: "support@smartparking.demo", password: PASSWORD, role: "SUPPORT", firstName: "Deniz", lastName: "Support" },
  ];

  const facilities: Facility[] = [
    {
      id: "f_taksim",
      code: "TAKSIM",
      name: "Taksim Smart Park",
      address: "Taksim Meydanı, Beyoğlu",
      district: "Beyoğlu",
      city: "Istanbul",
      latitude: 41.0369,
      longitude: 28.985,
      capacity: 120,
      available: 36,
      baseHourlyRate: 85,
      rating: 4.7,
      evCharging: true,
      covered: true,
      open24h: true,
      status: "ACTIVE",
      distanceKm: 0.4,
      driveMinutes: 3,
    },
    {
      id: "f_besiktas",
      code: "BESIKTAS",
      name: "Beşiktaş Central Parking",
      address: "Barbaros Bulvarı, Beşiktaş",
      district: "Beşiktaş",
      city: "Istanbul",
      latitude: 41.0422,
      longitude: 29.0083,
      capacity: 180,
      available: 62,
      baseHourlyRate: 75,
      rating: 4.5,
      evCharging: true,
      covered: true,
      open24h: false,
      status: "ACTIVE",
      distanceKm: 2.1,
      driveMinutes: 9,
    },
    {
      id: "f_kadikoy",
      code: "KADIKOY",
      name: "Kadıköy Smart Garage",
      address: "Caferağa, Kadıköy",
      district: "Kadıköy",
      city: "Istanbul",
      latitude: 40.9909,
      longitude: 29.0303,
      capacity: 150,
      available: 48,
      baseHourlyRate: 70,
      rating: 4.4,
      evCharging: false,
      covered: true,
      open24h: true,
      status: "ACTIVE",
      distanceKm: 6.8,
      driveMinutes: 22,
    },
    {
      id: "f_sisli",
      code: "SISLI",
      name: "Şişli City Parking",
      address: "Osmanbey, Şişli",
      district: "Şişli",
      city: "Istanbul",
      latitude: 41.0602,
      longitude: 28.987,
      capacity: 95,
      available: 22,
      baseHourlyRate: 80,
      rating: 4.3,
      evCharging: true,
      covered: false,
      open24h: false,
      status: "ACTIVE",
      distanceKm: 3.2,
      driveMinutes: 12,
    },
    {
      id: "f_levent",
      code: "LEVENT",
      name: "Levent Business Parking",
      address: "Büyükdere Cd., Levent",
      district: "Beşiktaş",
      city: "Istanbul",
      latitude: 41.081,
      longitude: 29.0116,
      capacity: 220,
      available: 91,
      baseHourlyRate: 95,
      rating: 4.8,
      evCharging: true,
      covered: true,
      open24h: true,
      status: "ACTIVE",
      distanceKm: 5.5,
      driveMinutes: 18,
    },
  ];

  const vehicles: Vehicle[] = [
    {
      id: "v_city",
      userId: "u_driver",
      licensePlate: "34 ABC 123",
      nickname: "City car",
      make: "Toyota",
      model: "Corolla",
      color: "White",
      isEv: false,
      isDefault: true,
    },
    {
      id: "v_ev",
      userId: "u_driver",
      licensePlate: "34 EV 1905",
      nickname: "EV",
      make: "Tesla",
      model: "Model 3",
      color: "Black",
      isEv: true,
      isDefault: false,
    },
  ];

  const spaces: DemoStore["spaces"] = {};
  for (const f of facilities) spaces[f.id] = buildSpaces(f);

  const devices: Device[] = facilities.flatMap((f) => [
    {
      id: `${f.id}_barrier`,
      facilityId: f.id,
      externalId: `${f.code}-BARRIER-01`,
      type: "BARRIER",
      status: "ONLINE",
      manufacturer: "ParkTech",
      model: "BT-200",
      metadata: { state: "closed" },
    },
    {
      id: `${f.id}_led`,
      facilityId: f.id,
      externalId: `${f.code}-LED-01`,
      type: "LED_GUIDANCE",
      status: "ONLINE",
      manufacturer: "Signify",
      model: "LED-X",
      displayMessage: `${f.name}\n${f.available} FREE / ${f.capacity}`,
      metadata: {},
    },
  ]);

  const now = Date.now();
  const bookings: Booking[] = [
    {
      id: "b_demo1",
      bookingNumber: "PF-1001",
      userId: "u_driver",
      facilityId: "f_taksim",
      vehicleId: "v_city",
      status: "CONFIRMED",
      startTime: new Date(now + 3600_000).toISOString(),
      endTime: new Date(now + 7200_000).toISOString(),
      durationMinutes: 120,
      totalAmount: 195,
      baseAmount: 170,
      dynamicAdjustment: 15,
      serviceFee: 10,
    },
  ];

  return {
    users,
    facilities,
    vehicles,
    bookings,
    holds: [],
    spaces,
    devices,
    events: [
      {
        id: "e1",
        facilityId: "f_taksim",
        eventType: "LED_UPDATE",
        payloadSummary: "Taksim occupancy board refreshed",
        createdAt: new Date(now - 60_000).toISOString(),
        status: "OK",
      },
    ],
    sessions: {},
  };
}

/** Bump when the seed data shape changes so browsers drop stale saved demo state. */
const STORAGE_KEY = "parkflow_demo_store_v1";

function browserStorage(): Storage | null {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

function loadSavedStore(): DemoStore | null {
  const storage = browserStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DemoStore) : null;
  } catch {
    return null;
  }
}

function saveStore() {
  const storage = browserStorage();
  const g = globalThis as unknown as { __parkflowDemo?: DemoStore };
  if (!storage || !g.__parkflowDemo) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(g.__parkflowDemo));
  } catch {
    // Storage full or blocked (private mode): the demo still works in memory for this tab.
  }
}

function getStore(): DemoStore {
  const g = globalThis as unknown as { __parkflowDemo?: DemoStore };
  if (!g.__parkflowDemo) g.__parkflowDemo = loadSavedStore() ?? createInitialStore();
  return g.__parkflowDemo;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

function err(status: number, code: string, message: string) {
  return json({ error: { code, message, requestId: "demo" } }, status);
}

/** Tokens are self-describing so auth works across Vercel serverless instances (no shared session memory). */
function userIdFromDemoToken(token: string): string | null {
  const m = token.match(/^demo_(?:access|refresh)_(.+)_(\d+)$/);
  return m?.[1] ?? null;
}

function resolveUserId(store: DemoStore, token: string): string | null {
  if (!token) return null;
  const fromMemory = store.sessions[token];
  if (fromMemory) return fromMemory;
  const fromToken = userIdFromDemoToken(token);
  if (!fromToken) return null;
  // Warm this instance so subsequent calls stay fast.
  store.sessions[token] = fromToken;
  return fromToken;
}

function userFromAuth(req: Request, store: DemoStore) {
  const h = req.headers.get("authorization") || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  const userId = resolveUserId(store, token);
  if (!userId) return null;
  return store.users.find((u) => u.id === userId) ?? null;
}

function requireRole(req: Request, store: DemoStore, roles: Role[]): User | Response {
  const user = userFromAuth(req, store);
  if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
  if (!roles.includes(user.role)) return err(403, "FORBIDDEN", "Insufficient permissions.");
  return user;
}

function isResponse(value: User | Response): value is Response {
  return value instanceof Response;
}

function issue(store: DemoStore, user: User) {
  const accessToken = `demo_access_${user.id}_${Date.now()}`;
  const refreshToken = `demo_refresh_${user.id}_${Date.now()}`;
  store.sessions[accessToken] = user.id;
  store.sessions[refreshToken] = user.id;
  return {
    accessToken,
    refreshToken,
    user: { id: user.id, role: user.role, email: user.email, firstName: user.firstName, lastName: user.lastName },
  };
}

function facilityPublic(f: Facility) {
  return enrichFacility(f);
}

function demoQuote(f: Facility, durationMinutes: number) {
  const hours = Math.max(1, durationMinutes / 60);
  const demandMultiplier = f.available / f.capacity < 0.3 ? 1.25 : 1.05;
  const baseAmount = Math.round(f.baseHourlyRate * hours);
  const dynamicAdjustment = Math.round(baseAmount * (demandMultiplier - 1));
  const serviceFee = 10;
  return {
    baseAmount,
    dynamicAdjustment,
    serviceFee,
    totalAmount: baseAmount + dynamicAdjustment + serviceFee,
    demandMultiplier,
    label: demandMultiplier > 1.1 ? "High demand" : "Standard",
  };
}

function bookingPublic(store: DemoStore, b: Booking) {
  const user = store.users.find((u) => u.id === b.userId)!;
  const vehicle = store.vehicles.find((v) => v.id === b.vehicleId)!;
  const facility = store.facilities.find((f) => f.id === b.facilityId)!;
  return {
    ...b,
    expectedEndTime: b.endTime,
    user: { email: user.email, firstName: user.firstName, lastName: user.lastName },
    vehicle: { licensePlate: vehicle.licensePlate, nickname: vehicle.nickname },
    facility: {
      id: facility.id,
      name: facility.name,
      address: facility.address,
      latitude: facility.latitude,
      longitude: facility.longitude,
    },
  };
}

function refreshLed(store: DemoStore, facilityId: string) {
  const f = store.facilities.find((x) => x.id === facilityId);
  const led = store.devices.find((d) => d.facilityId === facilityId && d.type === "LED_GUIDANCE");
  if (f && led) led.displayMessage = `${f.name}\n${f.available} FREE / ${f.capacity}`;
}

export async function handleDemoApi(req: Request, pathParts: string[]): Promise<Response> {
  const store = getStore();
  const method = req.method.toUpperCase();
  const url = new URL(req.url);
  const path = pathParts.join("/");
  const body = method === "GET" || method === "HEAD" ? null : await req.json().catch(() => ({}));

  // AUTH
  if (path === "auth/login" && method === "POST") {
    const email = String((body as { email?: string })?.email || "").toLowerCase();
    const password = String((body as { password?: string })?.password || "");
    const user = store.users.find((u) => u.email === email && u.password === password);
    if (!user) return err(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
    return json(issue(store, user));
  }
  if (path === "auth/register" && method === "POST") {
    const b = body as { email?: string; password?: string; firstName?: string; lastName?: string };
    const email = String(b.email || "").trim().toLowerCase();
    if (!email || !String(b.password || "")) return err(400, "VALIDATION_ERROR", "Email and password are required.");
    if (store.users.some((u) => u.email === email)) return err(409, "EMAIL_IN_USE", "An account already exists for this email.");
    const user: User = {
      id: uid("u"),
      email,
      password: String(b.password),
      role: "DRIVER",
      firstName: b.firstName || "New",
      lastName: b.lastName || "Driver",
    };
    store.users.push(user);
    return json(issue(store, user));
  }
  if (path === "auth/refresh" && method === "POST") {
    const token = String((body as { refreshToken?: string })?.refreshToken || "");
    const userId = resolveUserId(store, token);
    const user = store.users.find((u) => u.id === userId);
    if (!user) return err(401, "UNAUTHENTICATED", "Session expired.");
    return json(issue(store, user));
  }
  if (path === "auth/logout" && method === "POST") return json({ ok: true });
  if (path === "auth/me" && method === "GET") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const { password: _password, ...safe } = user;
    return json({
      ...safe,
      preferredLanguage: "en",
      vehicles: store.vehicles.filter((v) => v.userId === user.id),
      notifications: [
        { id: "n1", title: "Welcome to ParkFlow", body: "Istanbul demo sites are ready. Search Taksim to start." },
      ],
    });
  }

  // PARKING
  if (path === "parking/facilities" && method === "GET") {
    const q = (url.searchParams.get("q") || "").toLowerCase();
    let list = store.facilities.map(facilityPublic);
    if (q) list = list.filter((f) => f.name.toLowerCase().includes(q) || f.district.toLowerCase().includes(q));
    if (url.searchParams.get("availableNow") === "true") list = list.filter((f) => f.available > 0);
    if (url.searchParams.get("evCharging") === "true") list = list.filter((f) => f.evCharging);
    if (url.searchParams.get("covered") === "true") list = list.filter((f) => f.covered);
    return json(list);
  }
  if (path.startsWith("parking/nearby") && method === "GET") {
    return json(store.facilities.map(facilityPublic));
  }
  if (path.match(/^parking\/facilities\/[^/]+$/) && method === "GET") {
    const id = path.split("/")[2];
    const f = store.facilities.find((x) => x.id === id);
    if (!f) return err(404, "NOT_FOUND", "Facility not found.");
    return json(facilityPublic(f));
  }
  if (path.match(/^parking\/facilities\/[^/]+\/availability$/) && method === "GET") {
    const id = path.split("/")[2];
    const f = store.facilities.find((x) => x.id === id);
    if (!f) return err(404, "NOT_FOUND", "Facility not found.");
    return json({ facilityId: id, available: f.available, capacity: f.capacity, status: availabilityStatus(f.available, f.capacity) });
  }

  // PRICING / AI
  if (path === "pricing/quote" && method === "GET") {
    const facilityId = url.searchParams.get("facilityId") || "";
    const durationMinutes = Number(url.searchParams.get("durationMinutes") || 120);
    const f = store.facilities.find((x) => x.id === facilityId);
    if (!f) return err(404, "NOT_FOUND", "Facility not found.");
    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) return err(400, "VALIDATION_ERROR", "Duration must be greater than zero.");
    return json(demoQuote(f, durationMinutes));
  }
  if (path === "ai/recommendations" && method === "GET") {
    return json(
      store.facilities.slice(0, 3).map((f, i) => ({
        ...facilityPublic(f),
        score: Math.round(92 - i * 7),
        explanation:
          i === 0
            ? "Closest to your demo origin with EV bays and strong predicted availability for the next 2 hours."
            : `Strong alternative in ${f.district} — solid availability and transparent Smart Price.`,
      })),
    );
  }
  if (path.match(/^ai\/facilities\/[^/]+\/forecast$/) && method === "GET") {
    const id = path.split("/")[2];
    const f = store.facilities.find((x) => x.id === id) || store.facilities[0];
    const current = Math.round(((f.capacity - f.available) / f.capacity) * 100);
    return json({
      current,
      "30": Math.min(98, current + 3),
      "60": Math.min(99, current + 7),
      "120": Math.min(100, current + 12),
    });
  }
  if (path === "ai/operator/insights" && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    return json({
      insights: [
        "Taksim occupancy is elevated versus yesterday afternoon.",
        "Levent has spare capacity — good overflow candidate.",
        "Barrier and LED mesh healthy across all five sites.",
      ],
    });
  }

  // BOOKINGS / VEHICLES
  if (path === "vehicles" && method === "GET") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    return json(store.vehicles.filter((v) => v.userId === user.id));
  }
  if (path === "vehicles" && method === "POST") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const b = body as Partial<Vehicle>;
    const v: Vehicle = {
      id: uid("v"),
      userId: user.id,
      licensePlate: b.licensePlate || "34 NEW 001",
      nickname: b.nickname || "New car",
      make: b.make || "Volkswagen",
      model: b.model || "Golf",
      color: b.color || "Grey",
      isEv: !!b.isEv,
      isDefault: !!b.isDefault,
    };
    store.vehicles.push(v);
    return json(v);
  }
  if (path === "bookings/hold" && method === "POST") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const b = body as { facilityId: string; vehicleId: string; startTime: string; durationMinutes: number };
    const facility = store.facilities.find((f) => f.id === b.facilityId);
    const vehicle = store.vehicles.find((v) => v.id === b.vehicleId && v.userId === user.id);
    const start = new Date(b.startTime);
    if (!facility) return err(404, "NOT_FOUND", "Facility not found.");
    if (!vehicle) return err(400, "INVALID_VEHICLE", "Select one of your vehicles.");
    if (!Number.isFinite(b.durationMinutes) || b.durationMinutes <= 0 || Number.isNaN(start.getTime())) {
      return err(400, "VALIDATION_ERROR", "A valid arrival time and duration are required.");
    }
    const activeHolds = store.holds.filter((h) => h.facilityId === facility.id && new Date(h.expiresAt).getTime() > Date.now()).length;
    if (facility.available - activeHolds <= 0) return err(409, "PARKING_NO_LONGER_AVAILABLE", "This facility no longer has capacity.");
    const hold: Hold = {
      id: uid("h"),
      facilityId: b.facilityId,
      vehicleId: b.vehicleId,
      userId: user.id,
      startTime: b.startTime,
      durationMinutes: b.durationMinutes,
      expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
    };
    store.holds.push(hold);
    return json({ hold });
  }
  if (path === "bookings" && method === "POST") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const holdId = String((body as { holdId?: string })?.holdId || "");
    const holdIndex = store.holds.findIndex((h) => h.id === holdId && h.userId === user.id);
    const hold = store.holds[holdIndex];
    if (!hold) return err(400, "HOLD_EXPIRED", "Hold not found or expired.");
    if (new Date(hold.expiresAt).getTime() <= Date.now()) {
      store.holds.splice(holdIndex, 1);
      return err(400, "HOLD_EXPIRED", "Hold not found or expired.");
    }
    const f = store.facilities.find((x) => x.id === hold.facilityId);
    if (!f || f.available <= 0) return err(409, "PARKING_NO_LONGER_AVAILABLE", "This facility no longer has capacity.");
    const quote = demoQuote(f, hold.durationMinutes);
    const booking: Booking = {
      id: uid("b"),
      bookingNumber: `PF-${1000 + store.bookings.length + 1}`,
      userId: user.id,
      facilityId: hold.facilityId,
      vehicleId: hold.vehicleId,
      status: "CONFIRMED",
      startTime: hold.startTime,
      endTime: new Date(new Date(hold.startTime).getTime() + hold.durationMinutes * 60_000).toISOString(),
      durationMinutes: hold.durationMinutes,
      totalAmount: quote.totalAmount,
      baseAmount: quote.baseAmount,
      dynamicAdjustment: quote.dynamicAdjustment,
      serviceFee: quote.serviceFee,
    };
    store.holds.splice(holdIndex, 1);
    store.bookings.unshift(booking);
    if (f.available > 0) f.available -= 1;
    store.spaces[f.id] = buildSpaces(f);
    refreshLed(store, f.id);
    return json(bookingPublic(store, booking));
  }
  if (path === "bookings" && method === "GET") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const bookings = store.bookings.filter((b) => b.userId === user.id).map((b) => bookingPublic(store, b));
    return json({
      upcoming: bookings.filter((b) => ["CONFIRMED", "HOLD", "PENDING_PAYMENT"].includes(b.status)),
      active: bookings.filter((b) => b.status === "ACTIVE"),
      history: bookings.filter((b) => ["COMPLETED", "CANCELLED", "EXPIRED", "NO_SHOW"].includes(b.status)),
    });
  }
  if (path.match(/^bookings\/[^/]+$/) && method === "GET") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const id = path.split("/")[1];
    const b = store.bookings.find((x) => x.id === id && (user.role !== "DRIVER" || x.userId === user.id));
    if (!b) return err(404, "NOT_FOUND", "Booking not found.");
    return json(bookingPublic(store, b));
  }
  if (path.match(/^bookings\/[^/]+\/cancel$/) && method === "POST") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const id = path.split("/")[1];
    const b = store.bookings.find((x) => x.id === id && (user.role !== "DRIVER" || x.userId === user.id));
    if (!b) return err(404, "NOT_FOUND", "Booking not found.");
    if (b.status !== "CONFIRMED") return err(409, "INVALID_BOOKING_STATE", "Only confirmed bookings can be cancelled.");
    b.status = "CANCELLED";
    const f = store.facilities.find((x) => x.id === b.facilityId);
    if (f) {
      f.available = Math.min(f.capacity, f.available + 1);
      store.spaces[f.id] = buildSpaces(f);
      refreshLed(store, f.id);
    }
    return json(bookingPublic(store, b));
  }
  if (path.match(/^bookings\/[^/]+\/check-in$/) && method === "POST") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const id = path.split("/")[1];
    const b = store.bookings.find((x) => x.id === id && (user.role !== "DRIVER" || x.userId === user.id));
    if (!b) return err(404, "NOT_FOUND", "Booking not found.");
    if (b.status !== "CONFIRMED") return err(409, "INVALID_BOOKING_STATE", "Only confirmed bookings can check in.");
    b.status = "ACTIVE";
    return json(bookingPublic(store, b));
  }
  if (path.match(/^bookings\/[^/]+\/check-out$/) && method === "POST") {
    const user = userFromAuth(req, store);
    if (!user) return err(401, "UNAUTHENTICATED", "Sign in required.");
    const id = path.split("/")[1];
    const b = store.bookings.find((x) => x.id === id && (user.role !== "DRIVER" || x.userId === user.id));
    if (!b) return err(404, "NOT_FOUND", "Booking not found.");
    if (b.status !== "ACTIVE") return err(409, "INVALID_BOOKING_STATE", "Only active bookings can check out.");
    b.status = "COMPLETED";
    const f = store.facilities.find((x) => x.id === b.facilityId);
    if (f) {
      f.available = Math.min(f.capacity, f.available + 1);
      store.spaces[f.id] = buildSpaces(f);
      refreshLed(store, f.id);
    }
    return json(bookingPublic(store, b));
  }

  // OPERATOR
  if (path === "operator/dashboard" && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const totalCapacity = store.facilities.reduce((s, f) => s + f.capacity, 0);
    const available = store.facilities.reduce((s, f) => s + f.available, 0);
    const occupied = totalCapacity - available;
    return json({
      totalCapacity,
      occupied,
      available,
      occupancyPercent: Math.round((occupied / totalCapacity) * 100),
      activeBookings: store.bookings.filter((b) => b.status === "ACTIVE").length,
      todaysReservations: store.bookings.length,
      todaysRevenue: store.bookings.reduce((s, b) => s + b.totalAmount, 0),
      cancellationRate: store.bookings.length
        ? Math.round((store.bookings.filter((b) => b.status === "CANCELLED").length / store.bookings.length) * 100)
        : 0,
      deviceHealth: { online: store.devices.filter((d) => d.status === "ONLINE").length, total: store.devices.length },
      occupancyVsYesterday: 8,
      revenueVsYesterday: 12,
      insights: [
        "Taksim is the demand hotspot this afternoon.",
        "Hardware mesh healthy —  all barriers online.",
        "Demo mode: data is in-memory for Vercel presentation.",
      ],
      facilities: store.facilities.map((f) => ({ id: f.id, name: f.name, code: f.code })),
    });
  }
  if (path.match(/^operator\/facilities\/[^/]+\/occupancy$/) && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const id = path.split("/")[2];
    const led = store.devices.find((d) => d.facilityId === id && d.type === "LED_GUIDANCE") || null;
    return json({ led, zones: store.spaces[id] || [] });
  }
  if (path === "operator/bookings" && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const q = (url.searchParams.get("q") || "").toLowerCase();
    const status = url.searchParams.get("status") || "";
    let list = store.bookings.map((b) => bookingPublic(store, b));
    if (status) list = list.filter((b) => b.status === status);
    if (q) {
      list = list.filter(
        (b) =>
          b.bookingNumber.toLowerCase().includes(q) ||
          b.user.email.toLowerCase().includes(q) ||
          b.vehicle.licensePlate.toLowerCase().includes(q),
      );
    }
    return json(list);
  }

  // HARDWARE
  if (path === "hardware/devices" && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const facilityId = url.searchParams.get("facilityId") || "";
    return json(store.devices.filter((d) => !facilityId || d.facilityId === facilityId));
  }
  if (path === "hardware/events" && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const facilityId = url.searchParams.get("facilityId") || "";
    return json(store.events.filter((e) => !facilityId || e.facilityId === facilityId));
  }
  if (path === "hardware/simulate" && method === "POST") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const b = body as { command?: string; facilityId?: string; deviceId?: string };
    const facilityId = b.facilityId || "f_taksim";
    if (b.command === "barrier_open" || b.command === "barrier_close") {
      const barrier = store.devices.find((d) => d.facilityId === facilityId && d.type === "BARRIER");
      if (barrier) barrier.metadata.state = b.command === "barrier_open" ? "open" : "closed";
    }
    if (b.command === "led_update") refreshLed(store, facilityId);
    if (b.command === "device_fail" || b.command === "device_restore") {
      const device =
        store.devices.find((d) => d.id === b.deviceId || d.externalId === b.deviceId) ||
        store.devices.find((d) => d.facilityId === facilityId && d.type === "LED_GUIDANCE");
      if (device) device.status = b.command === "device_fail" ? "OFFLINE" : "ONLINE";
    }
    store.events.unshift({
      id: uid("e"),
      facilityId,
      eventType: (b.command || "simulate").toUpperCase(),
      payloadSummary: `Simulated ${b.command} on ${facilityId}`,
      createdAt: new Date().toISOString(),
      status: "OK",
    });
    return json({ ok: true });
  }

  // ANALYTICS / ADMIN / DEMO
  if (path === "analytics" && method === "GET") {
    const access = requireRole(req, store, ["OPERATOR", "ADMIN"]);
    if (isResponse(access)) return access;
    const now = Date.now();
    return json({
      occupancy: Array.from({ length: 48 }, (_, i) => ({
        t: new Date(now - (47 - i) * 600_000).toISOString(),
        v: 48 + ((i * 7) % 30),
      })),
      peakHours: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        occupancy: hour >= 8 && hour <= 19 ? 55 + ((hour * 3) % 35) : 25 + (hour % 10),
      })),
      revenue: Array.from({ length: 14 }, (_, i) => ({
        t: new Date(now - (13 - i) * 86_400_000).toISOString(),
        v: 4200 + i * 180 + ((i * 97) % 400),
      })),
    });
  }
  if (path === "admin/overview" && method === "GET") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    return json({ users: store.users.length, facilities: store.facilities.length, bookings: store.bookings.length });
  }
  if (path === "admin/users" && method === "GET") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    return json(store.users.map(({ password: _p, ...u }) => ({ ...u, status: "ACTIVE", createdAt: new Date().toISOString() })));
  }
  if (path === "admin/facilities" && method === "GET") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    return json(store.facilities);
  }
  if (path.match(/^admin\/facilities\/[^/]+$/) && method === "PATCH") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    const id = path.split("/")[2];
    const f = store.facilities.find((x) => x.id === id);
    if (!f) return err(404, "NOT_FOUND", "Facility not found.");
    const rate = Number((body as { baseHourlyRate?: number })?.baseHourlyRate);
    if (!Number.isNaN(rate)) f.baseHourlyRate = rate;
    return json(f);
  }
  if (path === "admin/audit" && method === "GET") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    return json([{ id: "a1", action: "DEMO_BOOT", entity: "DemoStore", entityId: "istanbul-poc", createdAt: new Date().toISOString() }]);
  }
  if (path === "support/search" && method === "GET") {
    const access = requireRole(req, store, ["SUPPORT", "ADMIN"]);
    if (isResponse(access)) return access;
    return json({
      users: store.users.map(({ password: _password, ...user }) => user),
      bookings: store.bookings.map((b) => bookingPublic(store, b)),
    });
  }
  if (path === "demo/reset" && method === "POST") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    const g = globalThis as unknown as { __parkflowDemo?: DemoStore };
    g.__parkflowDemo = createInitialStore();
    return json({ ok: true });
  }
  if (path === "demo/occupancy" && method === "POST") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    const b = body as { facilityId?: string; delta?: number };
    const f = store.facilities.find((x) => x.id === b.facilityId) || store.facilities[0];
    f.available = Math.max(0, Math.min(f.capacity, f.available - Number(b.delta || 0)));
    store.spaces[f.id] = buildSpaces(f);
    refreshLed(store, f.id);
    return json(facilityPublic(f));
  }
  if (path === "demo/high-demand" && method === "POST") {
    const access = requireRole(req, store, ["ADMIN"]);
    if (isResponse(access)) return access;
    const b = body as { facilityId?: string };
    const f = store.facilities.find((x) => x.id === b.facilityId) || store.facilities[0];
    f.available = Math.max(5, Math.floor(f.capacity * 0.08));
    store.spaces[f.id] = buildSpaces(f);
    refreshLed(store, f.id);
    return json(facilityPublic(f));
  }

  return err(404, "NOT_FOUND", `Demo API route not found: ${method} /api/v1/${path}`);
}

/**
 * A drop-in `fetch` that answers /api/v1/* from the in-browser demo store, so the
 * frontend needs no server (no Vercel Functions, no Active CPU). Other URLs go to the real fetch.
 */
export async function demoFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const base = typeof window !== "undefined" ? window.location.origin : "http://localhost";
  const req = new Request(new URL(typeof input === "string" || input instanceof URL ? input : input.url, base), init);
  const { pathname } = new URL(req.url);
  const prefix = "/api/v1/";
  if (!pathname.startsWith(prefix)) return fetch(input, init);
  const parts = pathname.slice(prefix.length).split("/").filter(Boolean).map(decodeURIComponent);
  const res = await handleDemoApi(req, parts);
  if (req.method.toUpperCase() !== "GET") saveStore();
  return res;
}
