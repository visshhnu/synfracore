// Stub, mock and fake, side by side, for code that talks to an order API.
import { describe, it, expect, vi } from 'vitest';
import { validateQty } from './pricing.mjs';

type Api = { createOrder(items: { productId: string; qty: number }[]): Promise<{ id: string }> };

// The code under test: validate first, call the API only when valid.
async function checkout(api: Api, productId: string, qty: number) {
  if (!validateQty(qty)) return 'Quantity must be 1 to 10';
  const { id } = await api.createOrder([{ productId, qty }]);
  return `Order ${id} placed`;
}

describe('checkout', () => {
  it('stub: a canned answer, to test what checkout does with it', async () => {
    const stub: Api = { createOrder: async () => ({ id: 'o0042' }) };
    expect(await checkout(stub, 'p01', 2)).toBe('Order o0042 placed');
  });

  it('mock: a recorder, to test how checkout calls the API', async () => {
    const createOrder = vi.fn().mockResolvedValue({ id: 'o0001' });
    await checkout({ createOrder }, 'p05', 3);
    expect(createOrder).toHaveBeenCalledTimes(1);
    expect(createOrder).toHaveBeenCalledWith([{ productId: 'p05', qty: 3 }]);
  });

  it('mock: an invalid quantity never reaches the API', async () => {
    const createOrder = vi.fn();
    expect(await checkout({ createOrder }, 'p05', 0)).toBe('Quantity must be 1 to 10');
    expect(createOrder).not.toHaveBeenCalled();
  });

  it('fake: a small working in-memory version, for a longer flow', async () => {
    const orders: unknown[] = [];
    const fake: Api = { createOrder: async (items) => { orders.push(items); return { id: `o${String(orders.length).padStart(4, '0')}` }; } };
    await checkout(fake, 'p01', 1);
    expect(await checkout(fake, 'p02', 1)).toBe('Order o0002 placed');
    expect(orders).toHaveLength(2);
  });
});
