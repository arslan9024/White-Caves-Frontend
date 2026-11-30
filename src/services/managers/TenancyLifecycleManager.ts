/**
 * Tenancy Lifecycle Manager (Stateful OOP)
 * Tracks active tenancies, renewal windows (90-day statutory notice), security deposits, and Ejari certifications.
 */

export interface ActiveTenancy {
  contractId: string;
  propertyId: string;
  tenantId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  annualRentAed: number;
  chequesCount: number;
  ejariNumber?: string;
  securityDepositAed: number;
  renewalNoticeSent: boolean;
  status: 'ACTIVE' | 'RENEWAL_PENDING' | 'VACATING' | 'TERMINATED' | 'EXPIRED';
}

export class TenancyLifecycleManager {
  private static instance: TenancyLifecycleManager | null = null;
  private tenancies: Map<string, ActiveTenancy> = new Map();

  private constructor() {}

  public static getInstance(): TenancyLifecycleManager {
    if (!TenancyLifecycleManager.instance) {
      TenancyLifecycleManager.instance = new TenancyLifecycleManager();
    }
    return TenancyLifecycleManager.instance;
  }

  public registerTenancy(tenancy: ActiveTenancy): void {
    this.tenancies.set(tenancy.contractId, { ...tenancy });
  }

  public getTenancy(contractId: string): ActiveTenancy | undefined {
    return this.tenancies.get(contractId);
  }

  public listTenancies(): ActiveTenancy[] {
    return Array.from(this.tenancies.values());
  }

  /**
   * Checks for 90-day statutory renewal notice window under Dubai Law No. 26 of 2007 / Law No. 33 of 2008.
   */
  public checkRenewalWindows(): Array<{ tenancy: ActiveTenancy; daysRemaining: number }> {
    const now = Date.now();
    const result: Array<{ tenancy: ActiveTenancy; daysRemaining: number }> = [];

    this.tenancies.forEach(t => {
      const endTimestamp = new Date(t.endDate).getTime();
      const diffMs = endTimestamp - now;
      const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      // UAE statutory renewal notice window: <= 90 days
      if (daysRemaining <= 90 && daysRemaining > 0 && t.status === 'ACTIVE') {
        result.push({ tenancy: t, daysRemaining });
      }
    });

    return result;
  }

  public markRenewalNoticeSent(contractId: string): boolean {
    const tenancy = this.tenancies.get(contractId);
    if (!tenancy) return false;

    tenancy.renewalNoticeSent = true;
    tenancy.status = 'RENEWAL_PENDING';
    return true;
  }

  public attachEjari(contractId: string, ejariNumber: string): boolean {
    const tenancy = this.tenancies.get(contractId);
    if (!tenancy) return false;

    tenancy.ejariNumber = ejariNumber;
    return true;
  }
}
