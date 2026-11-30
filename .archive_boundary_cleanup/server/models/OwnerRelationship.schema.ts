/**
 * @deprecated PRISMA MIGRATION — This Mongoose schema is scheduled for removal.
 * Replacement: prisma/schema.prisma + src/lib/prisma.ts
 * Do NOT add new fields here. Use Prisma schema instead.
 */
import mongoose from 'mongoose';

export const OwnerRelationshipSchema = new mongoose.Schema(
  {
    // Unique identifier
    relationshipId: {
      type: String,
      unique: true,
      required: true,
    },

    // Owner Identification
    ownerProfile: {
      name: {
        type: String,
        required: true,
        index: true,
      },
      whatsappNumber: {
        type: String,
        required: true,
        unique: true,
      },
      alternatePhone: String,
      email: String,
      emiratesId: String,
      tradeLicense: String,
      companyName: String,
      companyRegistration: String,
    },

    // Contact Information
    contactInfo: {
      preferredChannel: {
        type: String,
        enum: ['whatsapp', 'email', 'phone', 'meeting'],
        default: 'whatsapp',
      },
      communicationHistory: [
        {
          channel: String,
          date: Date,
          initiatedBy: { type: String, enum: ['owner', 'agent'] },
          subject: String,
          notes: String,
        },
      ],
      lastContactDate: Date,
      nextFollowUpDate: Date,
      responseTimeAverage: Number,
      responseRate: { type: Number, min: 0, max: 100 },
    },

    // Relationship Metrics
    metrics: {
      totalPropertiesOffered: { type: Number, default: 0 },
      totalPropertiesListed: { type: Number, default: 0 },
      totalPropertiesRented: { type: Number, default: 0 },
      totalPropertiesSold: { type: Number, default: 0 },
      totalDealsValue: { type: Number, default: 0 },
      totalCommissionEarned: { type: Number, default: 0 },
      averageLeadResponseTime: Number,
      dealClosureRate: { type: Number, min: 0, max: 100 },
      customerSatisfactionScore: { type: Number, min: 1, max: 5 },
    },

    // Owner Reliability Rating
    reliabilityRating: {
      overallScore: { type: Number, min: 1, max: 10, default: 5 },
      responsiveness: { type: Number, min: 1, max: 10 },
      propertyQuality: { type: Number, min: 1, max: 10 },
      trustworthiness: { type: Number, min: 1, max: 10 },
      communicationClarity: { type: Number, min: 1, max: 10 },
      lastUpdatedAt: Date,
      updatedBy: String,
    },

    // Properties Owned / Managed by This Owner
    properties: [
      {
        propertyId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'InventoryProperty',
        },
        opportunityId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'PropertyOpportunity',
        },
        propertyType: String,
        location: String,
        addedToInventoryAt: Date,
        status: {
          type: String,
          enum: ['listed', 'rented', 'sold', 'delisted'],
          default: 'listed',
        },
      },
    ],

    // Specializations (What type of properties does this owner have?)
    specializations: {
      propertyTypes: [String],
      locations: [String],
      priceRange: {
        min: Number,
        max: Number,
      },
      bedroomRange: {
        min: Number,
        max: Number,
      },
    },

    // Engagement Status
    engagementStatus: {
      status: {
        type: String,
        enum: ['active', 'inactive', 'prospect', 'blocked', 'archived'],
        default: 'prospect',
      },
      statusChangedAt: Date,
      statusChangedBy: String,
      reason: String,
    },

    // Source Information
    sourceInfo: {
      discoveredAt: { type: Date, default: Date.now },
      discoveredThrough: {
        type: String,
        enum: ['whatsapp_conversation', 'direct_inquiry', 'referral', 'manual_entry'],
        default: 'whatsapp_conversation',
      },
      discoveredByAgent: String,
      firstPropertyConversationId: String,
    },

    // Agreement & Terms
    agreement: {
      hasAgreedToTerms: { type: Boolean, default: false },
      termsAcceptedAt: Date,
      commissionRate: Number,
      commissionCurrency: { type: String, default: 'AED' },
      specialTerms: String,
      exclusivityPeriod: String,
      exclusivityEndDate: Date,
    },

    // Notes and Observations
    notes: String,
    internalNotes: [
      {
        date: Date,
        addedBy: String,
        note: String,
        category: { type: String, enum: ['observation', 'warning', 'opportunity', 'feedback'] },
      },
    ],

    // Assignment
    assignedAgent: {
      agentId: String,
      agentName: String,
      assignedAt: Date,
      isExclusiveAssignment: { type: Boolean, default: false },
    },

    // Verification Status
    verification: {
      verified: { type: Boolean, default: false },
      verifiedAt: Date,
      verifiedBy: String,
      verificationDocuments: [String],
      verificationNotes: String,
    },

    // Preferences
    preferences: {
      communicationLanguage: { type: String, default: 'Arabic' },
      preferredDocuments: [String],
      marketPreference: String,
      priceTransparency: Boolean,
      photoQuality: String,
    },

    // Tags
    tags: [String],

    // System Fields
    isActive: { type: Boolean, default: true, index: true },
    archived: { type: Boolean, default: false },
    createdBy: String,
    updatedBy: String,
  },
  { timestamps: true }
);

// Indexes for efficient querying
OwnerRelationshipSchema.index({ 'engagementStatus.status': 1 });
OwnerRelationshipSchema.index({ 'metrics.totalPropertiesListed': -1 });
OwnerRelationshipSchema.index({ 'reliabilityRating.overallScore': -1 });
OwnerRelationshipSchema.index({ 'sourceInfo.discoveredAt': -1 });
OwnerRelationshipSchema.index({ 'assignedAgent.agentId': 1 });
OwnerRelationshipSchema.index({ createdAt: -1 });
