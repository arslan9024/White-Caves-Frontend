/**
 * @deprecated PRISMA MIGRATION — This Mongoose schema is scheduled for removal.
 * Replacement: prisma/schema.prisma + src/lib/prisma.ts
 * Do NOT add new fields here. Use Prisma schema instead.
 */
import mongoose from 'mongoose';

export const PropertyOpportunitySchema = new mongoose.Schema(
  {
    // Unique identifier
    opportunityId: {
      type: String,
      unique: true,
      required: true,
    },

    // Source Information
    sourceType: {
      type: String,
      enum: ['whatsapp_conversation', 'manual_entry', 'api', 'other'],
      default: 'whatsapp_conversation',
      required: true,
    },

    sourceReference: {
      conversationId: String,
      messageId: String,
      whatsappChatId: String,
      extractedAt: { type: Date, default: Date.now },
      extractedBy: String,
    },

    // Owner Information
    ownerInfo: {
      name: String,
      whatsappNumber: String,
      email: String,
      alternatePhone: String,
      ownershipType: {
        type: String,
        enum: ['direct_owner', 'property_manager', 'broker', 'uncertain'],
        default: 'uncertain',
      },
    },

    // Property Details (Extracted from conversation)
    propertyDetails: {
      type: {
        type: String,
        enum: ['villa', 'apartment', 'townhouse', 'penthouse', 'duplex', 'studio', 'plot', 'other'],
        required: true,
      },
      location: {
        area: String,
        coordinates: {
          latitude: Number,
          longitude: Number,
        },
        nearbyLandmarks: [String],
      },
      size: {
        rooms: Number,
        sqft: Number,
        sqm: Number,
      },
      furnishing: {
        type: String,
        enum: ['unfurnished', 'semi_furnished', 'furnished', 'unknown'],
        default: 'unknown',
      },
      features: [String],
      yearBuilt: Number,
      bedroomDetails: {
        masterbedroom: { sqft: Number },
        bedrooms: [{ name: String, sqft: Number }],
      },
    },

    // Availability Information
    availability: {
      forRent: {
        available: Boolean,
        monthlyPrice: Number,
        currency: { type: String, default: 'AED' },
        minimumLease: String,
        availableFrom: Date,
      },
      forSale: {
        available: Boolean,
        askingPrice: Number,
        currency: { type: String, default: 'AED' },
        pricePerSqft: Number,
        negotiable: Boolean,
      },
    },

    // Confidence & Verification Status
    confidenceScore: {
      overall: { type: Number, min: 0, max: 100, default: 0 },
      components: {
        propertyMentioned: { type: Number, min: 0, max: 100, default: 0 },
        ownerIdentified: { type: Number, min: 0, max: 100, default: 0 },
        detailsComplete: { type: Number, min: 0, max: 100, default: 0 },
        priceConfirmed: { type: Number, min: 0, max: 100, default: 0 },
      },
      calculatedAt: Date,
      reasoning: String,
    },

    // Verification Workflow Status
    verificationStatus: {
      status: {
        type: String,
        enum: [
          'initial_detection',
          'waiting_for_photos',
          'waiting_for_details',
          'partially_verified',
          'fully_verified',
          'rejected',
          'duplicate',
        ],
        default: 'initial_detection',
      },
      statusUpdatedAt: Date,
      statusUpdatedBy: String,
      notes: String,
    },

    // Verification Checklist
    verificationChecklist: {
      propertyTypeConfirmed: { status: Boolean, confirmedAt: Date, confirmedBy: String },
      locationConfirmed: { status: Boolean, confirmedAt: Date, confirmedBy: String },
      ownershipConfirmed: { status: Boolean, confirmedAt: Date, confirmedBy: String },
      photosReceived: {
        status: Boolean,
        count: Number,
        urls: [String],
        confirmedAt: Date,
        confirmedBy: String,
      },
      priceConfirmed: { status: Boolean, confirmedAt: Date, confirmedBy: String },
      furnishingConfirmed: { status: Boolean, confirmedAt: Date, confirmedBy: String },
      legalStatusConfirmed: { status: Boolean, confirmedAt: Date, confirmedBy: String },
      allRequiredFieldsComplete: {
        type: Boolean,
        default: false,
      },
    },

    // Conversation History & Follow-ups
    conversationHistory: [
      {
        messageId: String,
        sender: { type: String, enum: ['owner', 'agent', 'nina_bot'] },
        senderName: String,
        content: String,
        timestamp: Date,
        relevantToProperty: Boolean,
        extractedEntities: {
          keywords: [String],
          entities: [String],
        },
      },
    ],

    // Follow-up Actions
    followUpActions: [
      {
        actionType: {
          type: String,
          enum: [
            'ask_for_photos',
            'ask_for_price',
            'ask_for_location',
            'verify_ownership',
            'request_lease_terms',
          ],
        },
        actionCreatedAt: Date,
        actionCreatedBy: String,
        actionText: String,
        sentAt: Date,
        responseReceived: Boolean,
        responseMessage: String,
        responseReceivedAt: Date,
        priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
      },
    ],

    // Link to Final Property (Once verified and added to inventory)
    linkedInventoryPropertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryProperty',
      sparse: true,
    },

    // Assignment
    assignedAgent: {
      agentId: String,
      agentName: String,
      assignedAt: Date,
    },

    // Quality & Performance Metrics
    metrics: {
      viewedByAgents: Number,
      timesFollowedUp: Number,
      daysToVerification: Number,
      daysToListingInInventory: Number,
      leadInterestCount: Number,
      viewingsScheduled: Number,
      dealsClosedFromThisProperty: Number,
    },

    // Tags and Categories
    tags: [String],
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
      index: true,
    },

    // System Fields
    isActive: { type: Boolean, default: true, index: true },
    archived: { type: Boolean, default: false },
    archivedReason: String,
    archivedAt: Date,
    createdBy: String,
    updatedBy: String,
  },
  { timestamps: true }
);

// Indexes for efficient querying
PropertyOpportunitySchema.index({ 'sourceReference.conversationId': 1 });
PropertyOpportunitySchema.index({ 'ownerInfo.whatsappNumber': 1 });
PropertyOpportunitySchema.index({ 'propertyDetails.location.area': 1 });
PropertyOpportunitySchema.index({ 'verificationStatus.status': 1 });
PropertyOpportunitySchema.index({ 'confidenceScore.overall': 1 });
PropertyOpportunitySchema.index({ 'assignedAgent.agentId': 1 });
PropertyOpportunitySchema.index({ createdAt: -1 });
PropertyOpportunitySchema.index({ 'verificationChecklist.allRequiredFieldsComplete': 1 });
