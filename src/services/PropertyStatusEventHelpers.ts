export function generateLindaNotification(event: Record<string, any>) {
  const messages: Record<string, string> = {
    lease_signed: `Lease signed! Property now occupied. Mark as rented in agent conversations.`,
    lease_terminated: `Lease ended. Property may become available for new tenants.`,
    lease_expiring: `Lease expiring soon. Plan renewal or vacancy management.`,
    property_sold: `Property sold! Remove from available listings.`,
    maintenance_completed: `Maintenance completed. Property back to normal condition.`,
    maintenance_required: `Maintenance required! Contact property manager.`,
    property_handed_over: `Property handed over to owner. Update handover status.`,
  };

  return messages[event.type] || `Status update: ${event.type}`;
}

/**
 * Determine if Nina should respond to this event
 */

export function shouldNinaRespond(event: Record<string, any>) {
  const responsiveEvents = ['property_sold', 'lease_terminated', 'property_handed_over'];
  return responsiveEvents.includes(event.type);
}

/**
 * Get event history filtered by type
 */
