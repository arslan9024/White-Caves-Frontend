/**
 * Helper methods for OwnerRelationship model
 */
export function attachOwnerRelationshipMethods(OwnerRelationshipSchema) {
  // Statics
  OwnerRelationshipSchema.statics.getTopPerformers = function (limit = 10) {
    return this.find({ isActive: true }).sort({ 'metrics.totalDealsValue': -1 }).limit(limit);
  };

  OwnerRelationshipSchema.statics.getOwnerStats = async function () {
    return this.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$engagementStatus.status',
          count: { $sum: 1 },
          totalDealsValue: { $sum: '$metrics.totalDealsValue' },
          avgReliabilityScore: { $avg: '$reliabilityRating.overallScore' },
        },
      },
    ]);
  };

  // Instance Methods
  OwnerRelationshipSchema.methods.addProperty = async function (propertyId, propertyData) {
    this.properties.push({
      propertyId,
      propertyType: propertyData.type,
      location: propertyData.location,
      addedToInventoryAt: new Date(),
    });

    if (!this.specializations.propertyTypes.includes(propertyData.type)) {
      this.specializations.propertyTypes.push(propertyData.type);
    }

    if (!this.specializations.locations.includes(propertyData.location)) {
      this.specializations.locations.push(propertyData.location);
    }

    this.metrics.totalPropertiesOffered += 1;
    this.metrics.totalPropertiesListed += 1;

    return this.save();
  };

  OwnerRelationshipSchema.methods.updateReliabilityRating = async function (deal) {
    if (!this.reliabilityRating.overallScore) {
      this.reliabilityRating.overallScore = 5;
    }

    if (deal.successful) {
      this.reliabilityRating.overallScore = Math.min(10, this.reliabilityRating.overallScore + 0.5);
    } else {
      this.reliabilityRating.overallScore = Math.max(1, this.reliabilityRating.overallScore - 0.5);
    }

    this.reliabilityRating.lastUpdatedAt = new Date();
    return this.save();
  };

  OwnerRelationshipSchema.methods.scheduleFollowUp = async function (daysFromNow = 7) {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + daysFromNow);

    this.contactInfo.nextFollowUpDate = nextDate;
    return this.save();
  };

  OwnerRelationshipSchema.methods.markActive = async function (updatedBy) {
    this.engagementStatus.status = 'active';
    this.engagementStatus.statusChangedAt = new Date();
    this.engagementStatus.statusChangedBy = updatedBy;
    return this.save();
  };

  OwnerRelationshipSchema.methods.calculateDealClosureRate = function () {
    if (this.metrics.totalPropertiesListed === 0) return 0;

    const closed = this.metrics.totalPropertiesRented + this.metrics.totalPropertiesSold;
    return Math.round((closed / this.metrics.totalPropertiesListed) * 100);
  };
}
