/**
 * SMM Provider API Client
 * Communicates with external SMM panel APIs to fulfill orders.
 * Most SMM providers follow a standard API format.
 */

export interface ProviderOrder {
  order: string | number;
}

export interface ProviderStatus {
  status: string;
  charge: string;
  start_count: string;
  remains: string;
}

export interface ProviderService {
  service: string;
  name: string;
  type: string;
  rate: string;
  min: string;
  max: string;
  category: string;
}

export interface ProviderBalance {
  balance: string;
  currency: string;
}

export class SMMProviderClient {
  private apiUrl: string;
  private apiKey: string;

  constructor(apiUrl: string, apiKey: string) {
    this.apiUrl = apiUrl;
    this.apiKey = apiKey;
  }

  private async request(params: Record<string, any>): Promise<any> {
    const body = { key: this.apiKey, ...params };

    const response = await fetch(this.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Provider API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    return data;
  }

  /**
   * Get list of all services from the provider
   */
  async getServices(): Promise<ProviderService[]> {
    return this.request({ action: "services" });
  }

  /**
   * Place a new order with the provider
   */
  async createOrder(params: {
    service: string;
    link: string;
    quantity: number;
    runs?: number;
    interval?: number;
  }): Promise<ProviderOrder> {
    return this.request({ action: "add", ...params });
  }

  /**
   * Get order status from provider
   */
  async getOrderStatus(orderId: string): Promise<ProviderStatus> {
    return this.request({ action: "status", order: orderId });
  }

  /**
   * Get multiple order statuses
   */
  async getMultipleOrderStatus(orderIds: string[]): Promise<Record<string, ProviderStatus>> {
    return this.request({ action: "status", orders: orderIds.join(",") });
  }

  /**
   * Cancel an order
   */
  async cancelOrder(orderId: string): Promise<any> {
    return this.request({ action: "cancel", order: orderId });
  }

  /**
   * Request a refill for an order
   */
  async refillOrder(orderId: string): Promise<any> {
    return this.request({ action: "refill", order: orderId });
  }

  /**
   * Get provider balance
   */
  async getBalance(): Promise<ProviderBalance> {
    return this.request({ action: "balance" });
  }
}
