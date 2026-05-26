import type { SKU, Signal, ActionLog, KPI } from '../types';

export const mockKPIs: KPI[] = [
  { label: 'Margin Health', value: '87.3%', change: -2.1, trend: 'down' },
  { label: 'At-Risk SKUs', value: '14', change: 8, trend: 'up' },
  { label: 'Protected Margin', value: '$4.2M', change: 12, trend: 'up' },
  { label: 'Avg Response Time', value: '47s', change: -94, trend: 'down' },
];

export const mockSKUs: SKU[] = [
  { id: 'SKU-001', name: 'Premium Coffee 1lb', category: 'Beverages', cogs: 4.20, price: 12.99, margin: 67.7, riskScore: 89, primaryCommodity: 'Coffee', status: 'critical' },
  { id: 'SKU-002', name: 'Dark Chocolate Bar', category: 'Confectionery', cogs: 1.10, price: 3.49, margin: 68.5, riskScore: 76, primaryCommodity: 'Cocoa', status: 'critical' },
  { id: 'SKU-003', name: 'Whole Wheat Bread', category: 'Bakery', cogs: 0.85, price: 2.99, margin: 71.6, riskScore: 45, primaryCommodity: 'Wheat', status: 'watch' },
  { id: 'SKU-004', name: 'Aluminum Soda Can 12pk', category: 'Beverages', cogs: 3.20, price: 6.99, margin: 54.2, riskScore: 82, primaryCommodity: 'Aluminum', status: 'critical' },
  { id: 'SKU-005', name: 'Organic Olive Oil', category: 'Pantry', cogs: 5.40, price: 14.99, margin: 64.0, riskScore: 38, primaryCommodity: 'Olive Oil', status: 'watch' },
  { id: 'SKU-006', name: 'Cotton T-Shirt', category: 'Apparel', cogs: 3.80, price: 19.99, margin: 81.0, riskScore: 22, primaryCommodity: 'Cotton', status: 'safe' },
  { id: 'SKU-007', name: 'Steel Cookware Set', category: 'Home', cogs: 28.00, price: 79.99, margin: 65.0, riskScore: 71, primaryCommodity: 'Steel', status: 'critical' },
  { id: 'SKU-008', name: 'Sugar 5lb Bag', category: 'Pantry', cogs: 1.80, price: 4.49, margin: 59.9, riskScore: 55, primaryCommodity: 'Sugar', status: 'watch' },
];

export const mockSignals: Signal[] = [
  { id: 'SIG-001', source: 'Trading Economics', type: 'commodity', message: 'Copper price up 8.2% on China demand surge', impact: 'high', timestamp: '2 min ago', changePercent: 8.2 },
  { id: 'SIG-002', source: 'USITC', type: 'tariff', message: 'New 15% tariff announced on imported steel', impact: 'high', timestamp: '5 min ago', changePercent: 15 },
  { id: 'SIG-003', source: 'BLS', type: 'labor', message: 'Manufacturing wages up 3.4% YoY', impact: 'medium', timestamp: '12 min ago', changePercent: 3.4 },
  { id: 'SIG-004', source: 'Trading Economics', type: 'commodity', message: 'Coffee futures jumped 6.1% on Brazil drought', impact: 'high', timestamp: '18 min ago', changePercent: 6.1 },
  { id: 'SIG-005', source: 'Brandwatch', type: 'sentiment', message: 'Consumer sentiment dipped 2.3% in beverages', impact: 'low', timestamp: '24 min ago', changePercent: -2.3 },
];

export const mockActions: ActionLog[] = [
  { id: 'ACT-001', trigger: 'Coffee price spike', action: 'RFQ sent to 4 alternate suppliers', status: 'in-progress', timestamp: '3 min ago', affectedSKUs: 3 },
  { id: 'ACT-002', trigger: 'Steel tariff announced', action: 'Pricing review initiated for cookware', status: 'pending', timestamp: '6 min ago', affectedSKUs: 5 },
  { id: 'ACT-003', trigger: 'Aluminum shortage forecast', action: 'Inventory hedge order placed', status: 'completed', timestamp: '1 hr ago', affectedSKUs: 2 },
];