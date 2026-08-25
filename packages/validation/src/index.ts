import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  password: z
    .string()
    .min(10)
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[a-z]/, "Must include a lowercase letter")
    .regex(/[0-9]/, "Must include a number")
    .regex(/[^A-Za-z0-9]/, "Must include a symbol"),
  phone: z.string().optional(),
});

export const nearbyQuerySchema = z.object({
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  radiusKm: z.coerce.number().min(0.5).max(50).default(8),
  arrival: z.string().datetime().optional(),
  durationMinutes: z.coerce.number().min(30).max(24 * 60).optional(),
  availableNow: z.coerce.boolean().optional(),
  evCharging: z.coerce.boolean().optional(),
  covered: z.coerce.boolean().optional(),
  accessible: z.coerce.boolean().optional(),
  open24h: z.coerce.boolean().optional(),
  maxPrice: z.coerce.number().optional(),
  minRating: z.coerce.number().optional(),
  q: z.string().optional(),
});

export const holdBookingSchema = z.object({
  facilityId: z.string().uuid(),
  vehicleId: z.string().uuid(),
  startTime: z.string().datetime(),
  durationMinutes: z.number().int().min(30).max(24 * 60),
  paymentMethodToken: z.enum(["visa_4242", "mastercard_4444"]).default("visa_4242"),
  simulateFailure: z.boolean().optional(),
});

export const createBookingSchema = z.object({
  holdId: z.string().uuid(),
});

export const vehicleSchema = z.object({
  licensePlate: z.string().min(5).max(12),
  nickname: z.string().min(1).max(40),
  make: z.string().min(1).max(40),
  model: z.string().min(1).max(40),
  color: z.string().min(1).max(40),
  isEv: z.boolean().default(false),
  isDefault: z.boolean().default(false),
});

export const hardwareEventSchema = z.object({
  provider: z.string().min(1),
  deviceId: z.string().min(1),
  eventType: z.enum([
    "VEHICLE_DETECTED",
    "VEHICLE_EXITED",
    "BARRIER_OPENED",
    "BARRIER_CLOSED",
    "SPACE_OCCUPIED",
    "SPACE_RELEASED",
    "SENSOR_OFFLINE",
    "SENSOR_ONLINE",
    "LED_MESSAGE_CHANGED",
  ]),
  timestamp: z.string(),
  payload: z.record(z.unknown()).default({}),
});

export const facilityUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  baseHourlyRate: z.number().positive().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "MAINTENANCE"]).optional(),
});
