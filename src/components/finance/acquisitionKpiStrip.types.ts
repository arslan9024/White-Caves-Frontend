export type CampaignHealthStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'NO_SPEND';

export interface AcquisitionMetricsSummary {
  readonly spendAed: number;
  readonly exVatCommissionAed: number;
  readonly netAgencyRetentionAed: number;
  readonly closedDeals: number;
  readonly cacAed: number | null;
  readonly grossRoas: number | null;
  readonly netRoas: number | null;
  readonly marketingEbitdaContributionAed: number;
  readonly health: CampaignHealthStatus;
}

export interface AcquisitionKpiStripProps {
  readonly title?: string;
  readonly metrics: AcquisitionMetricsSummary;
  readonly isLoading?: boolean;
}
