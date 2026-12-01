export interface PrivacySafeFlyerInput {
  cluster: string;
  layout: string;
  bedrooms: number;
  rentAed: number;
  cheques: number;
  trakheesiNo: string;
}

export function buildPrivacySafeFlyerText(input: PrivacySafeFlyerInput): string {
  return [
    `WHITE CAVES REAL ESTATE (ORN 44483)`,
    `${input.bedrooms}BR ${input.layout} — ${input.cluster}, DAMAC Hills 2`,
    `Rent: AED ${input.rentAed.toLocaleString('en-AE')} (${input.cheques} Cheques)`,
    `Trakheesi Permit: ${input.trakheesiNo}`,
  ].join('\n');
}
