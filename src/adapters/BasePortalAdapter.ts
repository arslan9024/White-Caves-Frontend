import {
  normalizePortalLocation,
  normalizePortalSpecifications,
  normalizePortalAgent,
  normalizePortalLead,
  normalizePortalProperty,
} from './BasePortalAdapter.helpers';

/**
 * BasePortalAdapter
 *
 * Abstract base class for all real estate portal integrations.
 * Provides standard interface for property and lead data extraction.
 *
 * Usage:
 * class BayutAdapter extends BasePortalAdapter {
 *   constructor() {
 *     super('bayut', 'https://api.bayut.com');
 *   }
 * }
 */

export class BasePortalAdapter {
  portalName: string;
  apiBaseUrl: string;
  isConnected: boolean;
  lastSync: string | null;
  syncInterval: number;
  webhookUrl: string | null;
  apiKey: string | null;
  rateLimitRemaining: number;
  rateLimitReset: number | null;
  requestQueue: any[];
  isProcessing: boolean;
  autoSyncInterval: ReturnType<typeof setInterval> | null = null;

  constructor(portalName: string, apiBaseUrl: string) {
    if (new.target === BasePortalAdapter) {
      throw new TypeError('Cannot instantiate abstract class BasePortalAdapter');
    }

    this.portalName = portalName;
    this.apiBaseUrl = apiBaseUrl;
    this.isConnected = false;
    this.lastSync = null;
    this.syncInterval = 5 * 60 * 1000; // 5 minutes
    this.webhookUrl = null;
    this.apiKey = null;
    this.rateLimitRemaining = 0;
    this.rateLimitReset = null;
    this.requestQueue = [];
    this.isProcessing = false;
  }

  /**
   * Initialize connection to portal API
   * Must be implemented by child classes
   */
  async connect(_credentials: Record<string, any>): Promise<any> {
    throw new Error('connect() must be implemented by subclass');
  }

  /**
   * Disconnect from portal
   */
  async disconnect() {
    this.isConnected = false;
    this.apiKey = null;
  }

  /**
   * Verify connection status
   */
  isHealthy(): boolean {
    return (
      this.isConnected &&
      (this.lastSync ? Date.now() - new Date(this.lastSync).getTime() < 60000 : false)
    );
  }

  /**
   * Get property by ID
   * Must be implemented by child classes
   */
  async getProperty(_propertyId: string): Promise<any> {
    throw new Error('getProperty() must be implemented by subclass');
  }

  /**
   * Search properties with filters
   * Must be implemented by child classes
   */
  async searchProperties(_filters: Record<string, any> = {}): Promise<any[]> {
    throw new Error('searchProperties() must be implemented by subclass');
  }

  /**
   * Get all properties (paginated)
   * Must be implemented by child classes
   */
  async getAllProperties(_page = 1, _pageSize = 50): Promise<any[]> {
    throw new Error('getAllProperties() must be implemented by subclass');
  }

  /**
   * Create a lead on the portal
   * Must be implemented by child classes
   */
  async createLead(_leadData: Record<string, any>): Promise<any> {
    throw new Error('createLead() must be implemented by subclass');
  }

  /**
   * Get leads from portal
   * Must be implemented by child classes
   */
  async getLeads(_filters: Record<string, any> = {}): Promise<any[]> {
    throw new Error('getLeads() must be implemented by subclass');
  }

  /**
   * Update a property
   * Must be implemented by child classes
   */
  async updateProperty(_propertyId: string, _updates: Record<string, any>): Promise<any> {
    throw new Error('updateProperty() must be implemented by subclass');
  }

  /**
   * Delete a property
   * Must be implemented by child classes
   */
  async deleteProperty(_propertyId: string): Promise<any> {
    throw new Error('deleteProperty() must be implemented by subclass');
  }

  /**
   * Normalize property data to standard format
   * Should be overridden by child classes for portal-specific mapping
   */
  normalizeProperty(portalProperty: Record<string, any>): any {
    return normalizePortalProperty(
      portalProperty,
      this.portalName,
      this.apiBaseUrl,
      p => this.normalizeLocation(p),
      p => this.normalizeSpecifications(p),
      p => this.normalizeAgent(p)
    );
  }

  normalizeLocation(portalProperty: Record<string, any>): any {
    return normalizePortalLocation(portalProperty);
  }

  normalizeSpecifications(portalProperty: Record<string, any>): any {
    return normalizePortalSpecifications(portalProperty);
  }

  normalizeAgent(portalProperty: Record<string, any>): any {
    return normalizePortalAgent(portalProperty);
  }

  normalizeLead(portalLead: Record<string, any>): any {
    return normalizePortalLead(portalLead, this.portalName);
  }

  /**
   * Make API request with rate limiting
   */
  async makeRequest(
    method: string,
    endpoint: string,
    data: any = null,
    headers: Record<string, string> = {}
  ): Promise<any> {
    const url = `${this.apiBaseUrl}${endpoint}`;

    try {
      const requestOptions: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
          ...headers,
        },
      };

      if (data) {
        requestOptions.body = JSON.stringify(data);
      }

      const response = await fetch(url, requestOptions);

      // Handle rate limiting
      const remaining = response.headers.get('X-RateLimit-Remaining');
      const reset = response.headers.get('X-RateLimit-Reset');

      if (remaining) this.rateLimitRemaining = parseInt(remaining);
      if (reset) this.rateLimitReset = parseInt(reset);

      // Check for rate limit exceeded
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After') || 60;
        throw new Error(`Rate limited. Retry after ${retryAfter}s`);
      }

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Setup webhook for real-time updates
   * Must be implemented by child classes
   */
  async setupWebhook(
    webhookUrl: string,
    _events: string[] = ['property.created', 'property.updated', 'lead.created']
  ): Promise<any> {
    this.webhookUrl = webhookUrl;
    throw new Error('setupWebhook() must be implemented by subclass');
  }

  /**
   * Handle webhook payload
   * Must be implemented by child classes
   */
  async handleWebhookPayload(_payload: any): Promise<any> {
    throw new Error('handleWebhookPayload() must be implemented by subclass');
  }

  /**
   * Validate webhook signature
   * Must be implemented by child classes
   */
  validateWebhookSignature(_payload: any, _signature: string, _secret: string): boolean {
    throw new Error('validateWebhookSignature() must be implemented by subclass');
  }

  /**
   * Sync all data from portal
   */
  async sync() {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    const startTime = Date.now();

    try {
      const [properties, leads] = await Promise.all([this.getAllProperties(), this.getLeads()]);

      this.lastSync = new Date().toISOString();

      const duration = Date.now() - startTime;

      return {
        success: true,
        portalName: this.portalName,
        timestamp: this.lastSync,
        duration,
        properties: properties.length,
        leads: leads.length,
      };
    } catch (error: any) {
      return {
        success: false,
        portalName: this.portalName,
        error: error?.message || String(error),
      };
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Start auto-sync
   */
  startAutoSync(interval = this.syncInterval) {
    if (this.autoSyncInterval) {
      clearInterval(this.autoSyncInterval);
    }

    this.autoSyncInterval = setInterval(() => {
      this.sync().catch(err => {
        this.log('error', 'Auto-sync failed', { error: err?.message || String(err) });
      });
    }, interval);

    // Initial sync
    this.sync();
  }

  /**
   * Stop auto-sync
   */
  stopAutoSync() {
    if (this.autoSyncInterval) {
      clearInterval(this.autoSyncInterval);
      this.autoSyncInterval = null;
    }
  }

  /**
   * Get sync status
   */
  getSyncStatus() {
    return {
      portalName: this.portalName,
      isConnected: this.isConnected,
      lastSync: this.lastSync,
      isProcessing: this.isProcessing,
      rateLimitRemaining: this.rateLimitRemaining,
      rateLimitReset: this.rateLimitReset,
      health: this.isHealthy() ? 'healthy' : 'unhealthy',
    };
  }

  /**
   * Get adapter info
   */
  getInfo() {
    return {
      name: this.portalName,
      baseUrl: this.apiBaseUrl,
      status: this.getSyncStatus(),
    };
  }

  /**
   * Log operation
   */
  log(level: string, message: string, data: Record<string, any> = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      portal: this.portalName,
      message,
      ...data,
    };
  }
}

export default BasePortalAdapter;
