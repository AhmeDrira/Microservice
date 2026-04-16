import { requestJson } from './api';

export interface CreateOrderItemPayload {
  quantity: number;
  price: number;
  order: { id: number };
  product: { id: number };
}

export const orderItemService = {
  async create(item: CreateOrderItemPayload, token?: string): Promise<unknown> {
    return requestJson<unknown>(
      '/order-items',
      {
        method: 'POST',
        body: JSON.stringify(item),
      },
      token,
    );
  },
};
