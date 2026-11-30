/**
 * Query methods, aggregation, and status update statics for InventoryProperty.
 */

export function attachInventoryPropertyStatics(schema) {
  schema.statics.findByPNumber = function (pNumber) {
    return this.findOne({ pNumber: String(pNumber) });
  };

  schema.statics.getAreaStats = async function () {
    return this.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$area',
          total: { $sum: 1 },
          available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } },
          rented: { $sum: { $cond: [{ $eq: ['$status', 'rented'] }, 1, 0] } },
          sold: { $sum: { $cond: [{ $eq: ['$status', 'sold'] }, 1, 0] } },
        },
      },
    ]);
  };

  schema.statics.queryProperties = async function (filters = {}) {
    const query = { isActive: true };

    // Multi-dimensional status filtering
    if (filters.constructionStage) query.constructionStage = filters.constructionStage;
    if (filters.occupancyStatus) query.occupancyStatus = filters.occupancyStatus;
    if (filters.marketAvailability) query.marketAvailability = filters.marketAvailability;
    if (filters.furnishingLevel) query.furnishingLevel = filters.furnishingLevel;
    if (filters.legalStatus) query.legalStatus = filters.legalStatus;

    // Location filtering
    if (filters.area) query.area = { $regex: filters.area, $options: 'i' };
    if (filters.areas && Array.isArray(filters.areas)) {
      query.area = { $in: filters.areas };
    }
    if (filters.project) query.project = { $regex: filters.project, $options: 'i' };

    // Property type and features
    if (filters.propertyType) query.propertyType = filters.propertyType;
    if (filters.propertyTypes && Array.isArray(filters.propertyTypes)) {
      query.propertyType = { $in: filters.propertyTypes };
    }

    // Room filtering
    if (filters.minRooms && filters.maxRooms) {
      query.rooms = { $gte: filters.minRooms, $lte: filters.maxRooms };
    } else if (filters.minRooms) {
      query.rooms = { $gte: filters.minRooms };
    } else if (filters.maxRooms) {
      query.rooms = { $lte: filters.maxRooms };
    }

    // Area size filtering
    if (filters.minArea && filters.maxArea) {
      query.actualArea = { $gte: filters.minArea, $lte: filters.maxArea };
    } else if (filters.minArea) {
      query.actualArea = { $gte: filters.minArea };
    } else if (filters.maxArea) {
      query.actualArea = { $lte: filters.maxArea };
    }

    // Price filtering (for sale properties)
    if (filters.minPrice && filters.maxPrice) {
      query.askingPrice = { $gte: filters.minPrice, $lte: filters.maxPrice };
    } else if (filters.minPrice) {
      query.askingPrice = { $gte: filters.minPrice };
    } else if (filters.maxPrice) {
      query.askingPrice = { $lte: filters.maxPrice };
    }

    // Purpose filtering (sale/rent)
    if (filters.purpose) {
      if (filters.purpose === 'rent') {
        query.purpose = { $in: ['rent', 'both'] };
      } else if (filters.purpose === 'sale') {
        query.purpose = { $in: ['sale', 'both'] };
      }
    }

    // Tags filtering
    if (filters.tags && Array.isArray(filters.tags)) {
      query.tags = { $in: filters.tags };
    }

    // View type filtering
    if (filters.viewType) {
      query.viewType = { $regex: filters.viewType, $options: 'i' };
    }

    // Determine sort order
    let sortOptions = { createdAt: -1 }; // Default: newest first
    if (filters.sortBy === 'price_asc') sortOptions = { askingPrice: 1 };
    else if (filters.sortBy === 'price_desc') sortOptions = { askingPrice: -1 };
    else if (filters.sortBy === 'area_asc') sortOptions = { actualArea: 1 };
    else if (filters.sortBy === 'area_desc') sortOptions = { actualArea: -1 };
    else if (filters.sortBy === 'views') sortOptions = { views: -1 };
    else if (filters.sortBy === 'inquiries') sortOptions = { inquiries: -1 };

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const total = await this.countDocuments(query);
    const properties = await this.find(query).sort(sortOptions).skip(skip).limit(limit).lean();

    return {
      success: true,
      data: properties,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  };

  schema.statics.updateStatus = async function (
    propertyId,
    statusUpdate,
    reason = 'manual_update'
  ) {
    const property = await this.findById(propertyId);
    if (!property) throw new Error('Property not found');

    const originalStatus = {
      constructionStage: property.constructionStage,
      occupancyStatus: property.occupancyStatus,
      marketAvailability: property.marketAvailability,
      furnishingLevel: property.furnishingLevel,
      legalStatus: property.legalStatus,
    };

    // Apply new status values
    if (statusUpdate.constructionStage) property.constructionStage = statusUpdate.constructionStage;
    if (statusUpdate.occupancyStatus) property.occupancyStatus = statusUpdate.occupancyStatus;
    if (statusUpdate.marketAvailability)
      property.marketAvailability = statusUpdate.marketAvailability;
    if (statusUpdate.furnishingLevel) property.furnishingLevel = statusUpdate.furnishingLevel;
    if (statusUpdate.legalStatus) property.legalStatus = statusUpdate.legalStatus;

    // Update tenant info if provided
    if (statusUpdate.currentTenant) property.currentTenant = statusUpdate.currentTenant;
    if (statusUpdate.leaseStartDate) property.leaseStartDate = statusUpdate.leaseStartDate;
    if (statusUpdate.leaseEndDate) property.leaseEndDate = statusUpdate.leaseEndDate;
    if (statusUpdate.leaseRentAmount) property.leaseRentAmount = statusUpdate.leaseRentAmount;

    property.updatedBy = statusUpdate.updatedBy || 'system';
    await property.save();

    // Return status change event for event queue
    return {
      propertyId: property._id,
      pNumber: property.pNumber,
      originalStatus,
      newStatus: {
        constructionStage: property.constructionStage,
        occupancyStatus: property.occupancyStatus,
        marketAvailability: property.marketAvailability,
        furnishingLevel: property.furnishingLevel,
        legalStatus: property.legalStatus,
      },
      reason,
      timestamp: new Date(),
    };
  };

  schema.statics.getStatusBreakdown = async function () {
    return this.aggregate([
      { $match: { isActive: true } },
      {
        $facet: {
          byConstruction: [{ $group: { _id: '$constructionStage', count: { $sum: 1 } } }],
          byOccupancy: [{ $group: { _id: '$occupancyStatus', count: { $sum: 1 } } }],
          byMarketAvailability: [{ $group: { _id: '$marketAvailability', count: { $sum: 1 } } }],
          byFurnishing: [{ $group: { _id: '$furnishingLevel', count: { $sum: 1 } } }],
          byLegalStatus: [{ $group: { _id: '$legalStatus', count: { $sum: 1 } } }],
          totalCount: [{ $count: 'total' }],
        },
      },
    ]);
  };
}
