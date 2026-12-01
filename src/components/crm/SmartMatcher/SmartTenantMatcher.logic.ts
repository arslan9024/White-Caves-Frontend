export interface SmartMatchLead {
  bedrooms: number;
  cluster?: string;
  maxBudgetAed: number;
  maxCheques: number;
}

export interface SmartMatchUnit {
  id: string;
  cluster: string;
  bedrooms: number;
  rentAed: number;
  cheques: number;
}

export function matchUnitsForLead(lead: SmartMatchLead, units: SmartMatchUnit[]): SmartMatchUnit[] {
  return units.filter(
    u =>
      u.bedrooms === lead.bedrooms &&
      u.rentAed <= lead.maxBudgetAed &&
      u.cheques <= lead.maxCheques &&
      (!lead.cluster || u.cluster.toLowerCase() === lead.cluster.toLowerCase())
  );
}
