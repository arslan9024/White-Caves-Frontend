export interface PropertySummary {
  id?: string;
  description?: string;
  area?: string;
  type?: string;
  images?: string[];
  features?: string[];
}

export interface QueryFilters {
  minRooms?: number | string;
  maxRooms?: number | string;
  area?: string;
  maxPrice?: number;
}

export interface PropertySearchResult {
  success: boolean;
  properties: PropertySummary[];
  count: number;
  query_filters?: QueryFilters;
}

export interface NinaActionButton {
  text: string;
  value: string;
}

export interface NinaResponse {
  type: string;
  text: string;
  intent?: string;
  error?: string;
  properties?: Array<{
    id?: string;
    description?: string;
    area?: string;
    type?: string;
    image?: string;
  }>;
  suggestedFilters?: QueryFilters;
  actionButtons?: NinaActionButton[];
  propertyId?: string;
  property?: Record<string, unknown>;
}

export interface CachedNinaResponse {
  response: NinaResponse;
  timestamp: number;
}
