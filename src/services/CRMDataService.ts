const API_BASE = '/api';

class CRMDataService {
  private cache: Map<string, { data: unknown; timestamp: number }>;
  private cacheExpiry: number;

  constructor() {
    this.cache = new Map();
    this.cacheExpiry = 5 * 60 * 1000;
  }

  async fetchWithAuth(endpoint: string, options: RequestInit = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  getCached(key: string) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  setCache(key: string, data: unknown) {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getDashboardSummary() {
    const cacheKey = 'dashboard-summary';
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithAuth('/dashboard/summary');
    this.setCache(cacheKey, data);
    return data;
  }

  async getOwnerDashboard() {
    const cacheKey = 'owner-dashboard';
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithAuth('/dashboard/owner/summary');
    this.setCache(cacheKey, data);
    return data;
  }

  async getProperties(filters: Record<string, string | number | boolean | undefined> = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') queryParams.set(key, String(value));
    });

    const endpoint = `/inventory/properties${queryParams.toString() ? '?' + queryParams : ''}`;
    return this.fetchWithAuth(endpoint);
  }

  async getPropertyStats() {
    return this.fetchWithAuth('/inventory/properties/stats');
  }

  async getPropertyAreas() {
    return this.fetchWithAuth('/inventory/properties/areas');
  }

  async getPropertyById(id: string) {
    return this.fetchWithAuth(`/inventory/properties/${id}`);
  }

  async getOwners() {
    return this.fetchWithAuth('/inventory/owners');
  }

  async getOwnerById(id: string) {
    return this.fetchWithAuth(`/inventory/owners/${id}`);
  }

  async getRecentLeads() {
    return this.fetchWithAuth('/dashboard/leads/recent');
  }

  async getLeadMetrics() {
    return this.fetchWithAuth('/dashboard/metrics');
  }

  async getAnalytics() {
    return this.fetchWithAuth('/dashboard/analytics');
  }

  async getRecentActivities() {
    return this.fetchWithAuth('/dashboard/activities');
  }

  async getFeaturedProperties() {
    return this.fetchWithAuth('/featured-properties');
  }

  async getSchedulerStatus() {
    return this.fetchWithAuth('/scheduler/status');
  }

  async getZoeBriefing() {
    return this.fetchWithAuth('/zoe/briefing');
  }

  async getZoeDepartments() {
    return this.fetchWithAuth('/zoe/departments');
  }

  async getZoeServices() {
    return this.fetchWithAuth('/zoe/services');
  }

  async getRecruitmentOverview() {
    const cacheKey = 'recruitment-overview';
    const cached = this.getCached(cacheKey);
    if (cached) return cached;

    const data = await this.fetchWithAuth('/recruitment/overview');
    this.setCache(cacheKey, data);
    return data;
  }

  async exportRecruitmentKpiTrends(role = 'executive') {
    const response = await fetch(`${API_BASE}/recruitment/overview/export`, {
      headers: {
        'x-user-role': role,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return {
      blob: await response.blob(),
      filename: response.headers.get('content-disposition') || 'recruitment-kpi-trends.csv',
    };
  }

  async getManagerShortlist(
    jobId: string,
    options: { minScore?: number; limit?: number; role?: string } = {}
  ) {
    const { minScore = 70, limit = 20, role = 'hiring_manager' } = options;
    const query = new URLSearchParams({
      min_score: String(minScore),
      limit: String(limit),
    });

    return this.fetchWithAuth(`/recruitment/jobs/${jobId}/manager-shortlist?${query.toString()}`, {
      headers: {
        'x-user-role': role,
      },
    });
  }

  async submitManagerReview(
    applicationId: string,
    decision: string,
    reviewNote = '',
    role = 'hiring_manager'
  ) {
    return this.fetchWithAuth(`/recruitment/applications/${applicationId}/manager-review`, {
      method: 'POST',
      headers: {
        'x-user-role': role,
      },
      body: JSON.stringify({
        decision,
        review_note: reviewNote,
      }),
    });
  }

  async getOliviaFeaturedProperties() {
    return this.fetchWithAuth('/olivia');
  }

  async refreshOliviaProperties() {
    return this.fetchWithAuth('/olivia/refresh', { method: 'POST' });
  }

  clearCache() {
    this.cache.clear();
  }
}

export const crmDataService = new CRMDataService();
export default crmDataService;
