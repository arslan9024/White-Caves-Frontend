import type { InventoryProperty } from './types';
import type { IngestPreviewItem } from './MarySheetsPreviewTable';
import {
  DAMAC_HILLS_2_CLUSTERS,
  PROPERTY_STATUS_DICTIONARY,
  encodeClusterName,
  encodeStatusLabel,
  hydratePublicRentalView,
  type PropertyStatusCode,
  type PublicRentalViewDTO,
} from '../../../../shared/metadata/akoyaPmsMetadata';

/** Lightweight inline promotion result — avoids server round-trip for codec step */
export interface LocalPromotionResult {
  success: boolean;
  pNumber: string;
  clusterName: string;
  statusLabel: string;
  isHotInventory: boolean;
  publicView: PublicRentalViewDTO | null;
  message: string;
}

export const SHEET_TARGETS = [
  { id: '1NRqC1GywTZqKGfzeqM3ZrGb2nh9WOyOQr3xHMP4c1-o', label: 'Akoya-Oxygen-PMS (Live DB)' },
  { id: '16msSvbMZ9Quli-eL97lu6wMkXwJAeeQLje92gUf_tGk', label: 'Akoya-Oxygen-PMS1 (View)' },
  { id: '1gV4-hSAhDyWsivajBb2E2DSs25CMbqhc-6oufP1ZX04', label: 'Akoya-Oxygen-2023 (Raw)' },
];

export const OFFLINE_SAMPLE_PREVIEW: IngestPreviewItem[] = [
  {
    phone: '0501234567',
    e164: '+971501234567',
    ownerName: 'Ahmad Al Mansoori',
    cluster: 'VARDON',
    unitRef: 'VD-142',
    bedrooms: '3BR',
    propertyStatus: 'AVAILABLE',
    sourceTab: 'Vardon',
  },
  {
    phone: '0559876543',
    e164: '+971559876543',
    ownerName: 'Dmitry Ivanov',
    cluster: 'PACIFICA',
    unitRef: 'PC-209',
    bedrooms: '4BR',
    propertyStatus: 'AVAILABLE',
    sourceTab: 'Pacifica',
  },
  {
    phone: '0528765432',
    e164: '+971528765432',
    ownerName: 'Sanjay Patel',
    cluster: 'AMARGO',
    unitRef: 'AM-055',
    bedrooms: '3BR',
    propertyStatus: 'AVAILABLE',
    sourceTab: 'Amargo',
  },
  {
    phone: '0507654321',
    e164: '+971507654321',
    ownerName: 'Sarah Jenkins',
    cluster: 'ALBIZIA',
    unitRef: 'AB-311',
    bedrooms: '3BR',
    propertyStatus: 'AVAILABLE',
    sourceTab: 'Albizia',
  },
];

function resolveLayoutCode(rawBedrooms: string): string {
  const norm = rawBedrooms.trim().toUpperCase();
  if (norm === '3BR') return 'R2-M';
  if (norm === '4BR') return 'R2-EE';
  if (norm === '5BR') return 'V-3';
  return norm || 'R2-M';
}

/**
 * Runs each preview item through the Akoya PMS codec (encodeClusterName + encodeStatusLabel)
 * and returns enriched InventoryProperty[] with pNumber, projectCode, statusCode, layoutCode.
 */
export function convertPreviewToInventory(previewList: IngestPreviewItem[]): InventoryProperty[] {
  return previewList.map((item, idx) => {
    const projectCode = encodeClusterName(item.cluster) ?? 101;
    const statusCode = encodeStatusLabel(item.propertyStatus) ?? 1;
    const layoutCode = resolveLayoutCode(item.bedrooms);
    const pNumber = `P-DH2-${item.unitRef}`;

    return {
      id: `sarita-${Date.now()}-${idx}`,
      pNumber,
      projectCode,
      statusCode,
      layoutCode,
      plotNumber: item.unitRef,
      cluster: item.cluster.toUpperCase(),
      area: 'DAMAC Hills 2',
      propertyType: 'TH',
      subtype: item.bedrooms,
      sizeSqft: 2150,
      bedrooms: parseInt(item.bedrooms, 10) || 3,
      bathrooms: 4,
      status: 'AVAILABLE',
      rentPrice: 95000,
      salePrice: 1650000,
      titleDeedNo: `TD-SARITA-${item.unitRef}`,
      ownerId: `own-${item.e164}`,
      promotedFromSheet: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }) as unknown as InventoryProperty[];
}

/**
 * Builds a LocalPromotionResult summary for each item using the Akoya PMS codec.
 * Used to show per-unit ✓ Hot / ✗ Cold status badges in the preview table.
 */
export function runLocalPromotion(previewList: IngestPreviewItem[]): LocalPromotionResult[] {
  return previewList.map(item => {
    const projectCode = encodeClusterName(item.cluster) ?? 101;
    const statusCode = (encodeStatusLabel(item.propertyStatus) ?? 1) as PropertyStatusCode;
    const layoutCode = resolveLayoutCode(item.bedrooms);
    const pNumber = `P-DH2-${item.unitRef}`;

    const cluster = DAMAC_HILLS_2_CLUSTERS[projectCode];
    const status = PROPERTY_STATUS_DICTIONARY[statusCode];
    const isHotInventory = statusCode === 1 || statusCode === 5 || statusCode === 7;

    const publicView = hydratePublicRentalView({
      pNumber,
      projectCode,
      statusCode,
      layoutCode,
      doorNumber: item.unitRef,
      actualAreaSqFt: 2150,
      ownerPhone: item.e164,
    });

    return {
      success: true,
      pNumber,
      clusterName: cluster?.name ?? item.cluster,
      statusLabel: status?.label ?? item.propertyStatus,
      isHotInventory,
      publicView,
      message: `Unit ${pNumber} in ${cluster?.name ?? item.cluster} — ${status?.label ?? item.propertyStatus}`,
    };
  });
}
