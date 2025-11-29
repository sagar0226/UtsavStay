

export enum UserRole {
  GUEST = 'GUEST',
  OWNER = 'OWNER'
}

export enum PropertyType {
  FARMHOUSE = 'FARMHOUSE',
  HOME = 'HOME'
}

export type PropertySetting = 'URBAN' | 'RURAL';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

export enum SubscriptionTier {
  NONE = 'NONE',
  BASIC = 'BASIC', // 10k
  PREMIUM = 'PREMIUM' // 20k
}

export interface Subscription {
  tier: SubscriptionTier;
  expiryDate: number; // timestamp
  active: boolean;
}

export interface GuestPreferences {
  preferredType: PropertyType | 'BOTH';
  budgetRange: 'LOW' | 'MEDIUM' | 'HIGH';
  needsFood: boolean;
  needsPickup: boolean;
}

export interface Review {
  id: string;
  propertyId: string;
  guestName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface Property {
  id: string;
  ownerId: string;
  title: string;
  location: string;
  setting: PropertySetting;
  type: PropertyType;
  pricePerNight: number;
  description: string;
  images: string[];
  amenities: string[];
  bookedDates: string[]; // ISO date strings YYYY-MM-DD
  rating?: number;
  
  // New Capacity & Facility Fields
  maxGuests: number;
  bedCount: number;
  bathroomCount: number;
  foodAvailable: string[]; // 'Breakfast', 'Lunch', 'Dinner'
  transportAvailable: boolean;
  offers: string[]; // "10% off on group booking"
  
  // Trust & Rules
  verified: boolean;
  rules: string; // Terms & Conditions
  
  // Booking Settings
  autoAccept: boolean;
  
  // Occupancy tracking for Farmhouses (per bed/person)
  occupancy?: { [date: string]: number };
}

export interface Booking {
  id: string;
  propertyId: string;
  guestName: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: BookingStatus;
  createdAt: number;
  specialRequests?: string;
  
  // New Fields
  guestCount: number;
  guestNames: string[];
  assignedUnits?: string[];
}

export interface JobPosting {
  id: string;
  ownerId: string;
  propertyId?: string; // Optional if generic
  role: 'COOK' | 'SECURITY' | 'MANAGER' | 'CARETAKER' | 'DRIVER' | 'OTHER';
  description: string;
  salaryRange: string;
  location: string;
  createdAt: number;
  active: boolean;
}

export interface Translation {
  [key: string]: {
    en: string;
    hi: string;
  };
}