import { z } from 'zod';

export const userRoleSchema = z.enum(['provider', 'ngo', 'volunteer', 'admin']);

export const organisationTypeSchema = z.enum([
  'provider',
  'ngo',
  'community_kitchen',
  'shelter',
]);

export const foodCategorySchema = z.enum([
  'prepared_meals',
  'bakery_pastry',
  'fresh_produce',
  'dairy_chilled',
  'packaged_dry',
]);

export const storageTypeSchema = z.enum(['hot_held', 'chilled', 'ambient', 'frozen']);

export const urgencyLevelSchema = z.enum(['critical', 'high', 'standard']);

export const donationStatusSchema = z.enum([
  'published',
  'matching',
  'partially_allocated',
  'accepted',
  'collection_assigned',
  'collected',
  'delivered',
  'completed',
  'cancelled',
  'expired',
  'failed_delivery',
]);

export const allocationStatusSchema = z.enum([
  'recommended',
  'accepted',
  'declined',
  'cancelled',
  'collection_assigned',
  'collected',
  'delivered',
  'completed',
  'failed',
]);

export const collectionStatusSchema = z.enum([
  'pending',
  'assigned',
  'accepted',
  'pickup_in_progress',
  'collected',
  'delivery_in_progress',
  'delivered',
  'completed',
  'failed',
  'cancelled',
]);

export const createDonationSchema = z.object({
  title: z.string().min(4, 'Title must be at least 4 characters').max(120),
  description: z
    .string()
    .min(10, 'Provide brief details on food items and packaging')
    .max(500),
  foodCategory: foodCategorySchema,
  customCategory: z.string().max(60).nullable().optional(),
  pickupInstructions: z.string().max(300).optional(),
  servingsAvailable: z
    .number()
    .int()
    .min(1, 'Minimum 1 serving')
    .max(5000, 'Maximum 5000 servings'),
  preparedAt: z.string().min(1, 'Preparation time is required'),
  pickupDeadline: z.string().min(1, 'Pickup deadline is required'),
  storageType: storageTypeSchema,
  allergens: z.array(z.string()).default([]),
  pickupAddress: z.string().min(5, 'Pickup address is required'),
  area: z.string().min(2, 'Area is required'),
  city: z.string().min(2, 'City is required'),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  urgency: urgencyLevelSchema,
});

export const editDonationSchema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(10).max(500),
  servingsAvailable: z.number().int().min(1).max(5000),
  pickupDeadline: z.string().min(1),
  storageType: storageTypeSchema,
  allergens: z.array(z.string()),
  pickupAddress: z.string().min(5),
  urgency: urgencyLevelSchema,
});

export const createOrganisationSchema = z.object({
  name: z.string().min(3, 'Organisation name is required').max(120),
  type: organisationTypeSchema,
  description: z.string().min(10, 'Description is required').max(400),
  contactName: z.string().min(2, 'Contact name is required'),
  contactPhone: z.string().min(6, 'Contact phone is required'),
  contactEmail: z.string().email('Valid email is required'),
  address: z.string().min(5, 'Address is required'),
  area: z.string().min(2, 'Area is required'),
  city: z.string().min(2, 'City is required'),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  acceptedCategories: z.array(foodCategorySchema).min(1, 'Select at least one category'),
  totalCapacityServings: z.number().int().min(1).max(5000),
  availableCapacityServings: z.number().int().min(0).max(5000),
  operatingHours: z.string().min(3),
});

export const storeSchema = z.object({
  version: z.number().int(),
  lastUpdatedAt: z.string(),
  isSimulatedDemo: z.literal(true),
  users: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      role: userRoleSchema,
      organisationId: z.string().nullable(),
      phone: z.string(),
      avatarInitials: z.string(),
      isDemoAccount: z.boolean(),
      createdAt: z.string(),
    })
  ),
  organisations: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      type: organisationTypeSchema,
      description: z.string(),
      contactName: z.string(),
      contactPhone: z.string(),
      contactEmail: z.string(),
      address: z.string(),
      area: z.string(),
      city: z.string(),
      latitude: z.number().nullable(),
      longitude: z.number().nullable(),
      verified: z.boolean(),
      acceptedCategories: z.array(foodCategorySchema),
      totalCapacityServings: z.number(),
      availableCapacityServings: z.number(),
      reliabilityScore: z.number(),
      active: z.boolean(),
      operatingHours: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ),
  donations: z.array(
    z.object({
      id: z.string(),
      providerOrganisationId: z.string(),
      providerName: z.string(),
      title: z.string(),
      description: z.string(),
      foodCategory: foodCategorySchema,
      servingsAvailable: z.number(),
      servingsRemaining: z.number(),
      preparedAt: z.string(),
      pickupDeadline: z.string(),
      storageType: storageTypeSchema,
      allergens: z.array(z.string()),
      pickupAddress: z.string(),
      area: z.string(),
      city: z.string(),
      latitude: z.number().nullable(),
      longitude: z.number().nullable(),
      urgency: urgencyLevelSchema,
      status: donationStatusSchema,
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ),
  allocations: z.array(
    z.object({
      id: z.string(),
      donationId: z.string(),
      donationTitle: z.string(),
      providerOrganisationId: z.string(),
      ngoId: z.string(),
      ngoName: z.string(),
      allocatedServings: z.number(),
      status: allocationStatusSchema,
      matchScore: z.number(),
      matchReasons: z.array(z.string()),
      acceptedByUserId: z.string().nullable(),
      acceptedAt: z.string().nullable(),
      declinedReason: z.string().optional(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ),
  collections: z.array(
    z.object({
      id: z.string(),
      allocationId: z.string(),
      donationId: z.string(),
      donationTitle: z.string(),
      providerName: z.string(),
      ngoId: z.string(),
      ngoName: z.string(),
      servingsCount: z.number(),
      volunteerId: z.string().nullable(),
      volunteerName: z.string().nullable(),
      collectionStatus: collectionStatusSchema,
      pickupAddress: z.string(),
      pickupLat: z.number().nullable(),
      pickupLng: z.number().nullable(),
      deliveryAddress: z.string(),
      deliveryLat: z.number().nullable(),
      deliveryLng: z.number().nullable(),
      scheduledPickupAt: z.string(),
      actualPickupAt: z.string().nullable(),
      actualDeliveryAt: z.string().nullable(),
      pickupConfirmation: z.boolean(),
      deliveryConfirmation: z.boolean(),
      discrepancyReport: z.string().nullable(),
      notes: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
  ),
  impactRecords: z.array(
    z.object({
      id: z.string(),
      allocationId: z.string(),
      donationId: z.string(),
      donationTitle: z.string(),
      providerOrganisationId: z.string(),
      recipientOrganisationId: z.string(),
      recipientOrganisationName: z.string(),
      servingsDelivered: z.number(),
      measuredWeightKg: z.number().nullable(),
      verificationStatus: z.enum(['verified', 'discrepancy']),
      verifiedAt: z.string(),
      verifiedByUserId: z.string(),
    })
  ),
  notifications: z.array(
    z.object({
      id: z.string(),
      targetRoles: z.array(userRoleSchema),
      title: z.string(),
      message: z.string(),
      type: z.enum([
        'donation_published',
        'match_found',
        'allocation_accepted',
        'collection_assigned',
        'pickup_confirmed',
        'delivery_confirmed',
        'collection_failed',
        'system',
      ]),
      read: z.boolean(),
      linkHref: z.string(),
      createdAt: z.string(),
    })
  ),
});
