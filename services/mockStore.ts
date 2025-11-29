import { Property, Booking, PropertyType, PropertySetting, BookingStatus, Subscription, SubscriptionTier, Review, GuestPreferences, JobPosting } from '../types';

const PROPERTIES_KEY = 'utsavstay_properties';
const BOOKINGS_KEY = 'utsavstay_bookings';
const SUBSCRIPTION_KEY = 'utsavstay_subscription';
const REVIEWS_KEY = 'utsavstay_reviews';
const PREFS_KEY = 'utsavstay_guest_prefs';
const JOBS_KEY = 'utsavstay_jobs';

// Seed Data
const SEED_PROPERTIES: Property[] = [
  {
    id: 'p1',
    ownerId: 'owner1',
    title: 'Green Field Farmhouse',
    location: 'Nashik, Maharashtra',
    setting: 'RURAL',
    type: PropertyType.FARMHOUSE,
    pricePerNight: 2500,
    description: 'Experience the authentic village life surrounded by vineyards. Fresh air, tractor rides, and organic food await you.',
    images: ['https://picsum.photos/id/10/800/600', 'https://picsum.photos/id/11/800/600'],
    amenities: ['Wifi', 'Parking', 'Kitchen', 'Pool'],
    bookedDates: ['2023-11-01'],
    rating: 4.5,
    maxGuests: 15,
    bedCount: 5,
    bathroomCount: 3,
    foodAvailable: ['Breakfast', 'Lunch', 'Dinner'],
    transportAvailable: true,
    offers: ['10% discount for groups > 10'],
    verified: true,
    rules: 'No loud music after 10 PM. No smoking inside bedrooms.',
    autoAccept: true,
    occupancy: {}
  },
  {
    id: 'p2',
    ownerId: 'owner1',
    title: 'Cozy City Home',
    location: 'Pune, Maharashtra',
    setting: 'URBAN',
    type: PropertyType.HOME,
    pricePerNight: 1200,
    description: 'A quiet 2BHK apartment in the heart of the city. Close to markets and temples.',
    images: ['https://picsum.photos/id/12/800/600', 'https://picsum.photos/id/13/800/600'],
    amenities: ['AC', 'TV', 'Hot Water'],
    bookedDates: [],
    rating: 4.0,
    maxGuests: 4,
    bedCount: 2,
    bathroomCount: 2,
    foodAvailable: [],
    transportAvailable: false,
    offers: [],
    verified: false,
    rules: 'Keep the premises clean. Guests not allowed overnight.',
    autoAccept: false,
    occupancy: {}
  },
  {
    id: 'p3',
    ownerId: 'owner2',
    title: 'Mango Orchard Retreat',
    location: 'Ratnagiri, Konkan',
    setting: 'RURAL',
    type: PropertyType.FARMHOUSE,
    pricePerNight: 4000,
    description: 'Stay in the middle of a dense mango orchard. Walking distance to the beach.',
    images: ['https://picsum.photos/id/14/800/600', 'https://picsum.photos/id/15/800/600'],
    amenities: ['Garden', 'Bonfire', 'Caretaker'],
    bookedDates: [],
    rating: 4.8,
    maxGuests: 20,
    bedCount: 8,
    bathroomCount: 5,
    foodAvailable: ['Breakfast', 'Dinner'],
    transportAvailable: true,
    offers: ['Free breakfast for stays > 2 days'],
    verified: true,
    rules: 'Bonfire allowed only in designated area. Respect local culture.',
    autoAccept: true,
    occupancy: {}
  }
];

const SEED_REVIEWS: Review[] = [
  { id: 'r1', propertyId: 'p1', guestName: 'Rahul', rating: 5, comment: 'Amazing place!', date: '2023-10-15' },
  { id: 'r2', propertyId: 'p1', guestName: 'Priya', rating: 4, comment: 'Very peaceful.', date: '2023-10-20' }
];

const SEED_JOBS: JobPosting[] = [
    {
        id: 'j1',
        ownerId: 'owner2',
        role: 'CARETAKER',
        description: 'Need a full-time caretaker for Mango Orchard. Must know gardening.',
        salaryRange: '15k - 20k',
        location: 'Ratnagiri',
        createdAt: Date.now(),
        active: true
    }
];

// Helper to simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// Helper to get all dates in range (inclusive start, exclusive end for nights)
const getDatesInRange = (startDate: string, endDate: string) => {
    const dates = [];
    let currentDate = new Date(startDate);
    const end = new Date(endDate);
    // Loop until currentDate is strictly less than end date (checkout day is not "booked" for sleeping)
    while (currentDate < end) {
        dates.push(currentDate.toISOString().split('T')[0]);
        currentDate.setDate(currentDate.getDate() + 1);
    }
    // If start == end (same day booking not typical for hotels but fallback), add start
    if (dates.length === 0 && startDate === endDate) {
        dates.push(startDate);
    }
    return dates;
};

export const MockStore = {
  // --- Properties ---
  getProperties: async (): Promise<Property[]> => {
    await delay(300);
    const stored = localStorage.getItem(PROPERTIES_KEY);
    if (!stored) {
      localStorage.setItem(PROPERTIES_KEY, JSON.stringify(SEED_PROPERTIES));
      return SEED_PROPERTIES;
    }
    return JSON.parse(stored);
  },

  getPropertyById: async (id: string): Promise<Property | undefined> => {
    const props = await MockStore.getProperties();
    return props.find(p => p.id === id);
  },

  saveProperty: async (property: Property): Promise<void> => {
    await delay(500);
    const props = await MockStore.getProperties();
    const index = props.findIndex(p => p.id === property.id);
    if (index >= 0) {
      props[index] = property;
    } else {
      props.push(property);
    }
    localStorage.setItem(PROPERTIES_KEY, JSON.stringify(props));
  },

  deleteProperty: async (id: string): Promise<void> => {
      await delay(400);
      let props = await MockStore.getProperties();
      props = props.filter(p => p.id !== id);
      localStorage.setItem(PROPERTIES_KEY, JSON.stringify(props));
  },

  verifyProperty: async (id: string, status: boolean): Promise<void> => {
      await delay(300);
      const props = await MockStore.getProperties();
      const p = props.find(x => x.id === id);
      if(p) {
          p.verified = status;
          localStorage.setItem(PROPERTIES_KEY, JSON.stringify(props));
      }
  },

  // --- Bookings ---
  getBookings: async (): Promise<Booking[]> => {
    await delay(300);
    const stored = localStorage.getItem(BOOKINGS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  createBooking: async (booking: Booking): Promise<{id: string, status: BookingStatus, assignedUnits?: string[]} | null> => {
    await delay(800); // Simulate payment processing
    const bookings = await MockStore.getBookings();
    
    const properties = await MockStore.getProperties();
    const property = properties.find(p => p.id === booking.propertyId);
    
    if (!property) return null;

    // Calculate dates needed
    const datesNeeded = getDatesInRange(booking.checkInDate, booking.checkOutDate);
    const guestCount = booking.guestCount || 1;

    // Check availability logic
    let isUnavailable = false;
    let maxOccupancyInRange = 0; // Track this to determine assigned bed numbers

    if (property.type === PropertyType.FARMHOUSE) {
        // For Farmhouse: Check occupancy capacity
        // Ensure property.occupancy exists
        if (!property.occupancy) property.occupancy = {};
        
        for (const date of datesNeeded) {
            const currentOcc = property.occupancy[date] || 0;
            // Track highest occupancy seen in this range to assign next available bed IDs
            if (currentOcc > maxOccupancyInRange) {
                maxOccupancyInRange = currentOcc;
            }
            if ((currentOcc + guestCount) > property.maxGuests) {
                isUnavailable = true;
                break;
            }
        }
    } else {
        // For Home: Check if already booked
        isUnavailable = datesNeeded.some(date => property.bookedDates.includes(date));
    }

    if (isUnavailable) {
      return null; 
    }

    // Determine status based on property settings
    const finalStatus = property.autoAccept ? BookingStatus.CONFIRMED : BookingStatus.PENDING;

    // Reserve dates / update occupancy
    if (property.type === PropertyType.FARMHOUSE) {
        if (!property.occupancy) property.occupancy = {};
        datesNeeded.forEach(date => {
             const currentOcc = property.occupancy![date] || 0;
             property.occupancy![date] = currentOcc + guestCount;
        });
    } else {
        datesNeeded.forEach(date => {
            if (!property.bookedDates.includes(date)) {
                property.bookedDates.push(date);
            }
        });
    }
    
    await MockStore.saveProperty(property);

    // Assign specific units based on the max occupancy we found earlier
    let assignedUnits: string[] = [];
    if (property.type === PropertyType.FARMHOUSE) {
        // Assign beds starting from the next available slot after max occupancy
        const startUnit = maxOccupancyInRange + 1;
        assignedUnits = Array.from({length: guestCount}, (_, i) => `Bed ${startUnit + i}`);
    } else {
        assignedUnits = ['Main Unit'];
    }

    const finalBooking = { ...booking, status: finalStatus, assignedUnits };
    bookings.push(finalBooking);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    
    return { id: finalBooking.id, status: finalStatus, assignedUnits };
  },

  updateBookingStatus: async (bookingId: string, status: BookingStatus): Promise<void> => {
    await delay(400);
    const bookings = await MockStore.getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex >= 0) {
        const booking = bookings[bookingIndex];
        
        // If rejecting/cancelling, release dates
        if (status === BookingStatus.REJECTED || status === BookingStatus.CANCELLED) {
             const properties = await MockStore.getProperties();
             const property = properties.find(p => p.id === booking.propertyId);
             if (property) {
                 const datesToRelease = getDatesInRange(booking.checkInDate, booking.checkOutDate);
                 
                 if (property.type === PropertyType.FARMHOUSE && property.occupancy) {
                     const guestCount = booking.guestCount || 1;
                     datesToRelease.forEach(date => {
                         if (property.occupancy![date]) {
                             property.occupancy![date] = Math.max(0, property.occupancy![date] - guestCount);
                         }
                     });
                 } else {
                    property.bookedDates = property.bookedDates.filter(d => !datesToRelease.includes(d));
                 }
                 await MockStore.saveProperty(property);
             }
        }
        
        bookings[bookingIndex].status = status;
        localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    }
  },

  // --- Subscription (Owner) ---
  getSubscription: async (): Promise<Subscription> => {
    await delay(200);
    const stored = localStorage.getItem(SUBSCRIPTION_KEY);
    if (!stored) {
        return { tier: SubscriptionTier.NONE, expiryDate: 0, active: false };
    }
    return JSON.parse(stored);
  },

  purchaseSubscription: async (tier: SubscriptionTier): Promise<void> => {
    await delay(1000); // Simulate payment gateway
    const sub: Subscription = {
        tier,
        expiryDate: Date.now() + (365 * 24 * 60 * 60 * 1000), // 1 year
        active: true
    };
    localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(sub));
  },

  // --- Reviews ---
  getReviews: async (propertyId: string): Promise<Review[]> => {
      await delay(200);
      const stored = localStorage.getItem(REVIEWS_KEY);
      const allReviews: Review[] = stored ? JSON.parse(stored) : SEED_REVIEWS;
      return allReviews.filter(r => r.propertyId === propertyId);
  },

  addReview: async (review: Review): Promise<void> => {
      await delay(400);
      const stored = localStorage.getItem(REVIEWS_KEY);
      const allReviews: Review[] = stored ? JSON.parse(stored) : SEED_REVIEWS;
      allReviews.push(review);
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(allReviews));
  },

  // --- Guest Preferences ---
  getGuestPreferences: async (): Promise<GuestPreferences> => {
      await delay(200);
      const stored = localStorage.getItem(PREFS_KEY);
      return stored ? JSON.parse(stored) : { 
          preferredType: 'BOTH', 
          budgetRange: 'MEDIUM', 
          needsFood: false, 
          needsPickup: false 
      };
  },

  saveGuestPreferences: async (prefs: GuestPreferences): Promise<void> => {
      await delay(300);
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  },

  // --- Jobs ---
  getJobs: async (): Promise<JobPosting[]> => {
      await delay(300);
      const stored = localStorage.getItem(JOBS_KEY);
      if(!stored) {
          localStorage.setItem(JOBS_KEY, JSON.stringify(SEED_JOBS));
          return SEED_JOBS;
      }
      return JSON.parse(stored);
  },

  saveJob: async (job: JobPosting): Promise<void> => {
      await delay(400);
      const jobs = await MockStore.getJobs();
      jobs.push(job);
      localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
  }
};