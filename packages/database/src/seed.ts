import { PrismaClient, DeviceType, SpaceStatus, SpaceType, BookingStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "ParkFlow!2026";

const ISTANBUL = {
  taksim: { lat: 41.0369, lng: 28.985 },
  besiktas: { lat: 41.0422, lng: 29.0083 },
  kadikoy: { lat: 40.9909, lng: 29.0303 },
  sisli: { lat: 41.0602, lng: 28.987 },
  levent: { lat: 41.081, lng: 29.0116 },
};

function hours(open: string, close: string, open24h = false) {
  return { open, close, open24h, timezone: "Europe/Istanbul" };
}

async function main() {
  await prisma.scoringConfig.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const [admin, operator, driver, support] = await Promise.all([
    prisma.user.upsert({
      where: { email: "admin@smartparking.demo" },
      update: { passwordHash },
      create: {
        firstName: "Cem",
        lastName: "Admin",
        email: "admin@smartparking.demo",
        phone: "+90 532 000 0001",
        passwordHash,
        role: "ADMIN",
      },
    }),
    prisma.user.upsert({
      where: { email: "operator@smartparking.demo" },
      update: { passwordHash },
      create: {
        firstName: "Aylin",
        lastName: "Operator",
        email: "operator@smartparking.demo",
        phone: "+90 532 000 0002",
        passwordHash,
        role: "OPERATOR",
      },
    }),
    prisma.user.upsert({
      where: { email: "driver@smartparking.demo" },
      update: { passwordHash },
      create: {
        firstName: "Emre",
        lastName: "Yılmaz",
        email: "driver@smartparking.demo",
        phone: "+90 532 000 0003",
        passwordHash,
        role: "DRIVER",
      },
    }),
    prisma.user.upsert({
      where: { email: "support@smartparking.demo" },
      update: { passwordHash },
      create: {
        firstName: "Deniz",
        lastName: "Support",
        email: "support@smartparking.demo",
        phone: "+90 532 000 0004",
        passwordHash,
        role: "SUPPORT",
      },
    }),
  ]);

  await prisma.bookingEvent.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.bookingHold.deleteMany();
  await prisma.vehicle.deleteMany({ where: { userId: driver.id } });
  const vehicle = await prisma.vehicle.create({
    data: {
      userId: driver.id,
      licensePlate: "34 ABC 123",
      nickname: "City car",
      make: "Toyota",
      model: "Corolla",
      color: "White",
      isDefault: true,
    },
  });
  await prisma.vehicle.create({
    data: {
      userId: driver.id,
      licensePlate: "34 EV 1905",
      nickname: "EV",
      make: "Tesla",
      model: "Model Y",
      color: "Blue",
      isEv: true,
    },
  });

  const facilitiesSpec = [
    {
      code: "TAKSIM",
      name: "Taksim Smart Park",
      description: "Demonstration garage serving Taksim Square and İstiklal Avenue. Not a live commercial site.",
      address: "Tarlabaşı Blv. No:12, Beyoğlu",
      district: "Beyoğlu",
      ...ISTANBUL.taksim,
      capacity: 120,
      available: 36,
      baseHourlyRate: 80,
      rating: 4.7,
      covered: true,
      open24h: true,
      evCharging: true,
      heroImageKey: "taksim",
      heightLimitM: 2.1,
    },
    {
      code: "BESIKTAS",
      name: "Beşiktaş Central Parking",
      description: "Demonstration facility near Beşiktaş ferry and match-day demand. Demo data only.",
      address: "Barbaros Blv. No:8, Beşiktaş",
      district: "Beşiktaş",
      ...ISTANBUL.besiktas,
      capacity: 90,
      available: 22,
      baseHourlyRate: 70,
      rating: 4.4,
      covered: true,
      open24h: false,
      evCharging: false,
      heroImageKey: "besiktas",
      heightLimitM: 2.0,
    },
    {
      code: "KADIKOY",
      name: "Kadıköy Smart Garage",
      description: "Asian-side demonstration garage near Moda and the ferry terminal. Demo data only.",
      address: "Rihtim Cad. No:21, Kadıköy",
      district: "Kadıköy",
      ...ISTANBUL.kadikoy,
      capacity: 150,
      available: 64,
      baseHourlyRate: 55,
      rating: 4.6,
      covered: true,
      open24h: true,
      evCharging: true,
      heroImageKey: "kadikoy",
      heightLimitM: 2.2,
    },
    {
      code: "SISLI",
      name: "Şişli City Parking",
      description: "Demonstration site for weekday office demand around Şişli. Demo data only.",
      address: "Halaskargazi Cad. No:44, Şişli",
      district: "Şişli",
      ...ISTANBUL.sisli,
      capacity: 80,
      available: 11,
      baseHourlyRate: 75,
      rating: 4.2,
      covered: true,
      open24h: false,
      evCharging: true,
      heroImageKey: "sisli",
      heightLimitM: 1.95,
    },
    {
      code: "LEVENT",
      name: "Levent Business Parking",
      description: "Demonstration garage for Levent business district. Demo data only.",
      address: "Büyükdere Cad. No:120, Levent",
      district: "Levent",
      ...ISTANBUL.levent,
      capacity: 200,
      available: 91,
      baseHourlyRate: 90,
      rating: 4.8,
      covered: true,
      open24h: true,
      evCharging: true,
      heroImageKey: "levent",
      heightLimitM: 2.3,
    },
  ];

  const createdFacilities = [];
  for (const spec of facilitiesSpec) {
    const facility = await prisma.parkingFacility.upsert({
      where: { code: spec.code },
      update: {
        name: spec.name,
        description: spec.description,
        address: spec.address,
        city: "Istanbul",
        district: spec.district,
        latitude: spec.lat,
        longitude: spec.lng,
        capacity: spec.capacity,
        baseHourlyRate: spec.baseHourlyRate,
        rating: spec.rating,
        covered: spec.covered,
        open24h: spec.open24h,
        evCharging: spec.evCharging,
        accessible: true,
        heightLimitM: spec.heightLimitM,
        cancellationPolicy: "Free cancellation until 30 minutes before arrival.",
        heroImageKey: spec.heroImageKey,
        openingHours: hours("07:00", "23:00", spec.open24h),
        status: "ACTIVE",
      },
      create: {
        name: spec.name,
        code: spec.code,
        description: spec.description,
        address: spec.address,
        city: "Istanbul",
        district: spec.district,
        country: "TR",
        latitude: spec.lat,
        longitude: spec.lng,
        timezone: "Europe/Istanbul",
        currency: "TRY",
        capacity: spec.capacity,
        baseHourlyRate: spec.baseHourlyRate,
        rating: spec.rating,
        covered: spec.covered,
        open24h: spec.open24h,
        evCharging: spec.evCharging,
        accessible: true,
        heightLimitM: spec.heightLimitM,
        cancellationPolicy: "Free cancellation until 30 minutes before arrival.",
        heroImageKey: spec.heroImageKey,
        openingHours: hours("07:00", "23:00", spec.open24h),
      },
    });
    createdFacilities.push({ facility, spec });
  }

  await prisma.operatorFacility.deleteMany({ where: { userId: operator.id } });
  for (const { facility } of createdFacilities) {
    await prisma.operatorFacility.create({
      data: { userId: operator.id, facilityId: facility.id },
    });
  }

  for (const { facility, spec } of createdFacilities) {
    await prisma.parkingAmenity.deleteMany({ where: { facilityId: facility.id } });
    await prisma.review.deleteMany({ where: { facilityId: facility.id } });
    await prisma.pricingRule.deleteMany({ where: { facilityId: facility.id } });
    await prisma.hardwareEvent.deleteMany({ where: { facilityId: facility.id } });
    await prisma.hardwareDevice.deleteMany({ where: { facilityId: facility.id } });
    await prisma.bookingEvent.deleteMany({
      where: { booking: { facilityId: facility.id } },
    });
    await prisma.payment.deleteMany({ where: { booking: { facilityId: facility.id } } });
    await prisma.booking.deleteMany({ where: { facilityId: facility.id } });
    await prisma.bookingHold.deleteMany({ where: { facilityId: facility.id } });
    await prisma.parkingSpace.deleteMany({ where: { facilityId: facility.id } });
    await prisma.parkingZone.deleteMany({ where: { facilityId: facility.id } });
    await prisma.occupancySnapshot.deleteMany({ where: { facilityId: facility.id } });
    await prisma.occupancyEvent.deleteMany({ where: { facilityId: facility.id } });

    const amenityRows = [
      { key: "covered", label: "Covered" },
      { key: "security", label: "24/7 security" },
      { key: "cctv", label: "CCTV" },
    ];
    if (spec.evCharging) amenityRows.push({ key: "ev", label: "EV charging" });
    amenityRows.push({ key: "accessible", label: "Accessible spaces" });
    await prisma.parkingAmenity.createMany({
      data: amenityRows.map((a) => ({ ...a, facilityId: facility.id })),
    });

    await prisma.review.createMany({
      data: [
        { facilityId: facility.id, author: "Selin K.", rating: 5, comment: "Clear wayfinding and reliable availability in the app." },
        { facilityId: facility.id, author: "Mert A.", rating: 4, comment: "Smooth entry once the booking QR was ready." },
      ],
    });

    await prisma.pricingRule.create({
      data: {
        facilityId: facility.id,
        name: "Standard Istanbul rule",
        peakHours: { start: 17, end: 20 },
        weekendMultiplier: 1.1,
        serviceFee: 8,
      },
    });

    const zoneDefs = [
      { name: "Ground Floor", code: "G", type: "STANDARD", share: 0.35, modifier: 1 },
      { name: "Level 1", code: "L1", type: "STANDARD", share: 0.3, modifier: 1 },
      { name: "Level 2", code: "L2", type: "STANDARD", share: 0.2, modifier: 0.95 },
      { name: "EV", code: "EV", type: "EV", share: 0.08, modifier: 1.1 },
      { name: "Accessible", code: "ACC", type: "ACCESSIBLE", share: 0.07, modifier: 1 },
    ];

    let remaining = spec.capacity;
    const zones = [];
    for (let i = 0; i < zoneDefs.length; i++) {
      const def = zoneDefs[i];
      const capacity = i === zoneDefs.length - 1 ? remaining : Math.max(4, Math.round(spec.capacity * def.share));
      remaining -= capacity;
      const zone = await prisma.parkingZone.create({
        data: {
          facilityId: facility.id,
          name: def.name,
          code: def.code,
          capacity,
          type: def.type,
          priceModifier: def.modifier,
        },
      });
      zones.push({ zone, def });
    }

    const occupiedTarget = spec.capacity - spec.available;
    let occupiedCreated = 0;
    const spaceRows = [];
    for (const { zone, def } of zones) {
      const type =
        def.type === "EV" ? SpaceType.EV : def.type === "ACCESSIBLE" ? SpaceType.ACCESSIBLE : SpaceType.STANDARD;
      for (let i = 1; i <= zone.capacity; i++) {
        const occupy = occupiedCreated < occupiedTarget;
        if (occupy) occupiedCreated += 1;
        spaceRows.push({
          facilityId: facility.id,
          zoneId: zone.id,
          displayCode: `${def.code}-${String(i).padStart(3, "0")}`,
          type,
          status: occupy ? SpaceStatus.OCCUPIED : SpaceStatus.AVAILABLE,
        });
      }
    }
    await prisma.parkingSpace.createMany({ data: spaceRows });

    const ledMessage = `${spec.name.toUpperCase()}\nAVAILABLE: ${spec.available}`;
    await prisma.hardwareDevice.createMany({
      data: [
        {
          externalId: `${spec.code}-BARRIER-IN`,
          manufacturer: "MockGate",
          model: "BG-200",
          type: DeviceType.BARRIER,
          facilityId: facility.id,
          firmwareVersion: "1.4.0",
          integrationProvider: "mock",
          metadata: { direction: "entry", state: "CLOSED" },
        },
        {
          externalId: `${spec.code}-BARRIER-OUT`,
          manufacturer: "MockGate",
          model: "BG-200",
          type: DeviceType.BARRIER,
          facilityId: facility.id,
          firmwareVersion: "1.4.0",
          integrationProvider: "mock",
          metadata: { direction: "exit", state: "CLOSED" },
        },
        {
          externalId: `${spec.code}-LED-01`,
          manufacturer: "MockLED",
          model: "GUIDE-90",
          type: DeviceType.LED_GUIDANCE,
          facilityId: facility.id,
          firmwareVersion: "2.0.1",
          integrationProvider: "mock",
          displayMessage: ledMessage,
          metadata: { available: spec.available },
        },
        {
          externalId: `${spec.code}-LPR-01`,
          manufacturer: "MockVision",
          model: "LPR-X",
          type: DeviceType.LPR,
          facilityId: facility.id,
          firmwareVersion: "0.9.2",
          integrationProvider: "mock",
          metadata: {},
        },
      ],
    });

    const now = new Date();
    const snapshots = [];
    for (let day = 13; day >= 0; day--) {
      for (let hour = 0; hour < 24; hour++) {
        const capturedAt = new Date(now);
        capturedAt.setUTCDate(capturedAt.getUTCDate() - day);
        capturedAt.setUTCHours(hour, 0, 0, 0);
        const peak = hour >= 8 && hour <= 10 ? 18 : hour >= 17 && hour <= 20 ? 22 : 0;
        const weekendBoost = capturedAt.getUTCDay() === 0 || capturedAt.getUTCDay() === 6 ? 8 : 0;
        const occupancy = Math.min(96, Math.max(18, ((occupiedTarget / spec.capacity) * 100) + peak + weekendBoost - 12 + (hour % 5)));
        snapshots.push({
          facilityId: facility.id,
          hourOfWeek: capturedAt.getUTCDay() * 24 + hour,
          occupancy,
          capturedAt,
        });
      }
    }
    await prisma.occupancySnapshot.createMany({ data: snapshots });
    await prisma.occupancyEvent.create({
      data: {
        facilityId: facility.id,
        occupied: occupiedTarget,
        available: spec.available,
      },
    });
  }

  const taksim = createdFacilities.find((f) => f.spec.code === "TAKSIM")!.facility;
  const start = new Date();
  start.setMinutes(0, 0, 0);
  start.setHours(start.getHours() + 2);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  await prisma.booking.create({
    data: {
      bookingNumber: "SP-IST-DEMO01",
      userId: driver.id,
      vehicleId: vehicle.id,
      facilityId: taksim.id,
      startTime: start,
      expectedEndTime: end,
      status: BookingStatus.CONFIRMED,
      baseAmount: 160,
      dynamicAdjustment: 24,
      serviceFee: 8,
      totalAmount: 192,
      currency: "TRY",
      events: { create: [{ type: "CREATED", message: "Demo reservation created" }] },
      payments: {
        create: {
          provider: "mock",
          methodToken: "visa_4242",
          status: "CAPTURED",
          amount: 192,
          currency: "TRY",
        },
      },
    },
  });

  const pastStart = new Date(Date.now() - 26 * 60 * 60 * 1000);
  await prisma.booking.create({
    data: {
      bookingNumber: "SP-IST-HIST01",
      userId: driver.id,
      vehicleId: vehicle.id,
      facilityId: taksim.id,
      startTime: pastStart,
      expectedEndTime: new Date(pastStart.getTime() + 2 * 60 * 60 * 1000),
      actualCheckIn: pastStart,
      actualCheckOut: new Date(pastStart.getTime() + 2 * 60 * 60 * 1000),
      status: BookingStatus.COMPLETED,
      baseAmount: 160,
      dynamicAdjustment: 0,
      serviceFee: 8,
      totalAmount: 168,
      finalAmount: 168,
      currency: "TRY",
    },
  });

  await prisma.notification.create({
    data: {
      userId: driver.id,
      title: "Reservation confirmed",
      body: "Taksim Smart Park · SP-IST-DEMO01",
      type: "RESERVATION_CONFIRMED",
    },
  });

  console.log("ParkFlow demo seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
