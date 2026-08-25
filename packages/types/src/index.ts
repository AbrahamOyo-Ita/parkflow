export const UserRole = {
  DRIVER: "DRIVER",
  OPERATOR: "OPERATOR",
  ADMIN: "ADMIN",
  SUPPORT: "SUPPORT",
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const UserStatus = {
  ACTIVE: "ACTIVE",
  DISABLED: "DISABLED",
} as const;
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus];

export const BookingStatus = {
  HOLD: "HOLD",
  PENDING_PAYMENT: "PENDING_PAYMENT",
  CONFIRMED: "CONFIRMED",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
  NO_SHOW: "NO_SHOW",
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export const AvailabilityStatus = {
  AVAILABLE: "AVAILABLE",
  LIMITED: "LIMITED",
  FULL: "FULL",
  CLOSED: "CLOSED",
} as const;
export type AvailabilityStatus = (typeof AvailabilityStatus)[keyof typeof AvailabilityStatus];

export const FacilityStatus = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
  MAINTENANCE: "MAINTENANCE",
} as const;
export type FacilityStatus = (typeof FacilityStatus)[keyof typeof FacilityStatus];

export const SpaceStatus = {
  AVAILABLE: "AVAILABLE",
  OCCUPIED: "OCCUPIED",
  RESERVED: "RESERVED",
  OUT_OF_SERVICE: "OUT_OF_SERVICE",
} as const;
export type SpaceStatus = (typeof SpaceStatus)[keyof typeof SpaceStatus];

export const SpaceType = {
  STANDARD: "STANDARD",
  EV: "EV",
  ACCESSIBLE: "ACCESSIBLE",
  VIP: "VIP",
  MOTORCYCLE: "MOTORCYCLE",
} as const;
export type SpaceType = (typeof SpaceType)[keyof typeof SpaceType];

export const DeviceStatus = {
  ONLINE: "ONLINE",
  OFFLINE: "OFFLINE",
  WARNING: "WARNING",
  ERROR: "ERROR",
  MAINTENANCE: "MAINTENANCE",
} as const;
export type DeviceStatus = (typeof DeviceStatus)[keyof typeof DeviceStatus];

export const DeviceType = {
  BARRIER: "BARRIER",
  SENSOR: "SENSOR",
  LED_GUIDANCE: "LED_GUIDANCE",
  LED_ADVERTISING: "LED_ADVERTISING",
  CAMERA: "CAMERA",
  LPR: "LPR",
  SOLAR_MONITOR: "SOLAR_MONITOR",
  ENTRY_TERMINAL: "ENTRY_TERMINAL",
  EXIT_TERMINAL: "EXIT_TERMINAL",
} as const;
export type DeviceType = (typeof DeviceType)[keyof typeof DeviceType];

export const RealtimeEvent = {
  PARKING_AVAILABILITY_UPDATED: "parking.availability.updated",
  BOOKING_CREATED: "booking.created",
  BOOKING_CANCELLED: "booking.cancelled",
  BOOKING_CHECKED_IN: "booking.checked_in",
  BOOKING_CHECKED_OUT: "booking.checked_out",
  DEVICE_STATUS_CHANGED: "device.status.changed",
  BARRIER_OPENED: "barrier.opened",
  BARRIER_CLOSED: "barrier.closed",
  OCCUPANCY_CHANGED: "occupancy.changed",
  DISPLAY_UPDATED: "display.updated",
} as const;
export type RealtimeEvent = (typeof RealtimeEvent)[keyof typeof RealtimeEvent];

export const CurrencyCode = {
  TRY: "TRY",
} as const;
export type CurrencyCode = (typeof CurrencyCode)[keyof typeof CurrencyCode];

export type PriceBreakdown = {
  baseAmount: number;
  dynamicAdjustment: number;
  serviceFee: number;
  totalAmount: number;
  currency: CurrencyCode;
  demandMultiplier: number;
  label: "Smart Price";
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
};
