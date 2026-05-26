import { mockKPIs, mockSKUs, mockSignals, mockActions } from '../data/mockData';
import type { } from '../types';  // or just remove if not needed

// Simulates network delay so it feels like a real API call
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const api = {
  getKPIs: async () => {
    await delay(300);
    return mockKPIs;
  },

  getSKUs: async () => {
    await delay(400);
    return mockSKUs;
  },

  getSignals: async () => {
    await delay(300);
    return mockSignals;
  },

  getActions: async () => {
    await delay(300);
    return mockActions;
  },

  triggerAction: async (skuId: string) => {
    await delay(800);
    return {
      success: true,
      message: `Action triggered for ${skuId}`,
    };
  },
};