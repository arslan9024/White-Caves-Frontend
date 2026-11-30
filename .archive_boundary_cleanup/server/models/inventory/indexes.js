/**
 * Index definitions for InventoryProperty schema.
 */

export function attachInventoryPropertyIndexes(schema) {
  schema.index({ pNumber: 1, area: 1 }, { unique: true, sparse: true });
  schema.index({ area: 1, status: 1 });
  schema.index({ project: 1 });
  schema.index({ municipalityNo: 1 }, { sparse: true });

  // Indexes for sourcing functionality
  schema.index({ source: 1 });
  schema.index({ 'sourcingMetadata.opportunityId': 1 });
  schema.index({ 'sourcingMetadata.ownerRelationshipId': 1 });
  schema.index({ 'sourcingMetadata.extractedAt': -1 });
  schema.index({ 'sourcingMetadata.sourceConversationId': 1 });
  schema.index({ 'sourcingStatus.stage': 1 });
  schema.index({ 'ownerContact.whatsappNumber': 1 }, { sparse: true });
  schema.index({ 'sourcingMetrics.dealsClosedCount': -1 });

  schema.index({ pNumber: 1, area: 1, plotNumber: 1 }, { unique: false });
  schema.index({ primaryOwner: 1 });
  schema.index({ owners: 1 });
  schema.index({ importSessionId: 1, createdAt: -1 });
}
