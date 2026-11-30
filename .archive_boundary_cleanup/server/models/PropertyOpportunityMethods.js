/**
 * Helper methods for PropertyOpportunity model
 */
export function attachPropertyOpportunityMethods(PropertyOpportunitySchema) {
  PropertyOpportunitySchema.statics.findReadyForVerification = function (minConfidence = 70) {
    return this.find({
      'verificationStatus.status': { $in: ['initial_detection', 'waiting_for_details'] },
      'confidenceScore.overall': { $gte: minConfidence },
      'verificationChecklist.allRequiredFieldsComplete': true,
      isActive: true,
      archived: false,
    }).sort({ 'confidenceScore.overall': -1 });
  };

  PropertyOpportunitySchema.statics.findNeedingFollowUp = function () {
    return this.find({
      'verificationStatus.status': {
        $in: ['initial_detection', 'waiting_for_photos', 'waiting_for_details'],
      },
      isActive: true,
      archived: false,
    }).sort({ createdAt: 1 });
  };

  PropertyOpportunitySchema.statics.findByOwnerPhone = function (phone) {
    return this.findOne({ 'ownerInfo.whatsappNumber': phone });
  };

  PropertyOpportunitySchema.statics.getVerificationStats = async function () {
    return this.aggregate([
      { $match: { isActive: true, archived: false } },
      {
        $group: {
          _id: '$verificationStatus.status',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$confidenceScore.overall' },
        },
      },
    ]);
  };

  PropertyOpportunitySchema.methods.calculateConfidenceScore = function () {
    const weights = {
      propertyMentioned: 0.25,
      ownerIdentified: 0.25,
      detailsComplete: 0.25,
      priceConfirmed: 0.25,
    };

    const weighted =
      (this.confidenceScore.components.propertyMentioned || 0) * weights.propertyMentioned +
      (this.confidenceScore.components.ownerIdentified || 0) * weights.ownerIdentified +
      (this.confidenceScore.components.detailsComplete || 0) * weights.detailsComplete +
      (this.confidenceScore.components.priceConfirmed || 0) * weights.priceConfirmed;

    this.confidenceScore.overall = Math.round(weighted);
    this.confidenceScore.calculatedAt = new Date();

    return this.confidenceScore.overall;
  };

  PropertyOpportunitySchema.methods.checkCompleteness = function () {
    const required = [
      this.propertyDetails.type,
      this.propertyDetails.location.area,
      this.ownerInfo.name,
      this.ownerInfo.whatsappNumber,
    ];

    const allComplete = required.every(field => field !== null && field !== undefined);
    this.verificationChecklist.allRequiredFieldsComplete = allComplete;
    return allComplete;
  };

  PropertyOpportunitySchema.methods.markFullyVerified = async function (verifiedBy) {
    this.verificationStatus.status = 'fully_verified';
    this.verificationStatus.statusUpdatedAt = new Date();
    this.verificationStatus.statusUpdatedBy = verifiedBy;
    return this.save();
  };
}
