import { generateLindaNotification, shouldNinaRespond } from './PropertyStatusEventHelpers';
/**
 * PropertyStatusEventService
 * Handles event-driven status synchronization between systems
 * Events from: Daisy (leasing), Sentinel (maintenance), Clara (sales)
 * Consumers: Mary (inventory), Linda (CRM), Nina (communications)
 */

class PropertyStatusEventService {
  eventQueue: any[];
  subscribers: Map<string, Array<(event: any) => Promise<void> | void>>;
  eventHistory: any[];
  maxHistorySize: number;

  constructor() {
    this.eventQueue = [];
    this.subscribers = new Map();
    this.eventHistory = [];
    this.maxHistorySize = 10000;
  }

  subscribeTo(eventType: string, callback: (event: any) => Promise<void> | void) {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType)?.push(callback);
  }

  async publishEvent(eventType: string, payload: Record<string, any>, source: string) {
    const event = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: eventType,
      source: source, // 'daisy', 'sentinel', 'clara', 'manual'
      payload,
      timestamp: new Date(),
      processed: false,
      errors: [],
    };

    this.eventQueue.push(event);
    this.eventHistory.push(event);

    // Keep history size manageable
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    // Process event immediately
    await this.processEvent(event);
    return event;
  }

  async processEvent(event: Record<string, any>) {
    try {
      const subscribers = this.subscribers.get(event.type) || [];

      // Call all subscribers for this event type
      const promises = subscribers.map(callback =>
        Promise.resolve(callback(event)).catch(error => {
          event.errors.push({
            subscriber: callback.name || 'anonymous',
            error: error instanceof Error ? error.message : String(error),
          });
        })
      );

      await Promise.all(promises);
      event.processed = true;
    } catch (error) {
      event.errors.push({
        processor: 'main',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async onLeaseSigned(leaseData: Record<string, any>) {
    return this.publishEvent(
      'lease_signed',
      {
        propertyId: leaseData.propertyId,
        tenantId: leaseData.tenantId,
        tenantName: leaseData.tenantName,
        tenantPhone: leaseData.tenantPhone,
        tenantEmail: leaseData.tenantEmail,
        leaseStartDate: leaseData.startDate,
        leaseEndDate: leaseData.endDate,
        rentAmount: leaseData.rentAmount,
        currency: leaseData.currency || 'AED',
      },
      'daisy'
    );
  }

  async onLeaseExpiring(leaseData: Record<string, any>, daysUntilExpiry: number) {
    return this.publishEvent(
      'lease_expiring',
      {
        propertyId: leaseData.propertyId,
        tenantId: leaseData.tenantId,
        daysUntilExpiry,
        currentLeaseEndDate: leaseData.endDate,
        rentAmount: leaseData.rentAmount,
      },
      'daisy'
    );
  }

  async onLeaseTerminated(leaseData: Record<string, any>, reason: string) {
    return this.publishEvent(
      'lease_terminated',
      {
        propertyId: leaseData.propertyId,
        tenantId: leaseData.tenantId,
        leaseEndDate: leaseData.endDate,
        reason,
        timestamp: new Date(),
      },
      'daisy'
    );
  }

  async onPropertySold(saleData: Record<string, any>) {
    return this.publishEvent(
      'property_sold',
      {
        propertyId: saleData.propertyId,
        buyerId: saleData.buyerId,
        buyerName: saleData.buyerName,
        salePrice: saleData.salePrice,
        currency: saleData.currency || 'AED',
        saleDate: saleData.saleDate,
        deedNumber: saleData.deedNumber,
      },
      'clara'
    );
  }

  async onMaintenanceCompleted(maintenanceData: Record<string, any>) {
    return this.publishEvent(
      'maintenance_completed',
      {
        propertyId: maintenanceData.propertyId,
        maintenanceType: maintenanceData.type,
        completionDate: maintenanceData.completionDate,
        cost: maintenanceData.cost,
        notes: maintenanceData.notes,
      },
      'sentinel'
    );
  }

  async onMaintenanceRequired(maintenanceData: Record<string, any>) {
    return this.publishEvent(
      'maintenance_required',
      {
        propertyId: maintenanceData.propertyId,
        maintenanceType: maintenanceData.type,
        urgency: maintenanceData.urgency, // 'low', 'medium', 'high', 'critical'
        reportedDate: maintenanceData.reportedDate,
        description: maintenanceData.description,
      },
      'sentinel'
    );
  }

  async onPropertyHandedOver(handoverData: Record<string, any>) {
    return this.publishEvent(
      'property_handed_over',
      {
        propertyId: handoverData.propertyId,
        ownerId: handoverData.ownerId,
        handoverDate: handoverData.handoverDate,
        handoverCondition: handoverData.condition, // 'shell', 'semi_ready', 'ready'
        keys: handoverData.keysProvidedDate,
      },
      'manual'
    );
  }

  async maryOnLeaseSigned(event: Record<string, any>) {
    const {
      propertyId,
      tenantName,
      tenantPhone,
      tenantEmail,
      leaseStartDate,
      leaseEndDate,
      rentAmount,
    } = event.payload;

    // In actual implementation, would call Mary's API
    // PUT /api/inventory/{propertyId}
    const updatePayload = {
      occupancyStatus: 'occupied_by_tenant',
      marketAvailability: 'not_available',
      currentTenant: {
        name: tenantName,
        phone: tenantPhone,
        email: tenantEmail,
      },
      leaseStartDate,
      leaseEndDate,
      leaseRentAmount: rentAmount,
      updatedBy: 'daisy_system',
    };

    // emit to update Mary
    return updatePayload;
  }

  async lindaOnPropertyStatusChange(event: Record<string, any>) {
    // In actual implementation, would notify Linda's CRM dashboard
    // POST /api/whatsapp/conversations/notify
    const notification = {
      type: 'property_status_change',
      propertyId: event.payload.propertyId,
      eventType: event.type,
      message: this.generateLindaNotification(event),
      priority: 'high',
      timestamp: event.timestamp,
    };
    return notification;
  }

  async ninaOnPropertyAvailabilityChange(event: Record<string, any>) {
    // Nina should update its knowledge base about property availability
    const notification = {
      type: 'property_availability_change',
      propertyId: event.payload.propertyId,
      eventType: event.type,
      canRespond: this.shouldNinaRespond(event),
    };
    return notification;
  }

  generateLindaNotification(event: Record<string, any>) {
    return generateLindaNotification(event);
  }
  shouldNinaRespond(event: Record<string, any>) {
    return shouldNinaRespond(event);
  }
  getEventHistory(eventType: string | null = null, limit = 100) {
    let history = this.eventHistory;

    if (eventType) {
      history = history.filter(e => e.type === eventType);
    }
    return history.slice(-limit).reverse();
  }

  getEventStatistics() {
    const stats: Record<string, any> = {
      totalEvents: this.eventHistory.length,
      eventsbyType: {} as Record<string, number>,
      eventsbySource: {} as Record<string, number>,
      recentEvents: this.eventHistory.slice(-50),
      errors: [],
    };

    this.eventHistory.forEach(event => {
      // Count by type
      stats.eventsByType[event.type] = (stats.eventsByType[event.type] || 0) + 1;

      // Count by source
      stats.eventsBySource[event.source] = (stats.eventsBySource[event.source] || 0) + 1;

      // Collect errors
      if (event.errors.length > 0) {
        stats.errors.push({
          eventId: event.id,
          type: event.type,
          errors: event.errors,
        });
      }
    });
    return stats;
  }
}

export default PropertyStatusEventService;
