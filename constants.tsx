
import { Product, Customer, Sale } from './types';

export const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Vestido Midi Floral', sku: 'VMF-001', price: 289.90, cost: 120.00, stock: 15, minStock: 5, category: 'Vestidos', size: 'M', color: 'Azul', image: 'https://picsum.photos/seed/dress1/200/200' },
  { id: '2', name: 'Blazer Linho Premium', sku: 'BLP-042', price: 450.00, cost: 180.00, stock: 8, minStock: 3, category: 'Casacos', size: 'G', color: 'Bege', image: 'https://picsum.photos/seed/blazer/200/200' },
  { id: '3', name: 'Calça Alfaiataria Slim', sku: 'CAS-012', price: 199.90, cost: 75.00, stock: 2, minStock: 10, category: 'Calças', size: 'P', color: 'Preto', image: 'https://picsum.photos/seed/pants/200/200' },
  { id: '4', name: 'T-Shirt Algodão Pima', sku: 'TAP-099', price: 89.90, cost: 35.00, stock: 45, minStock: 15, category: 'Camisetas', size: 'M', color: 'Branco', image: 'https://picsum.photos/seed/shirt/200/200' },
  { id: '5', name: 'Saia Plissada Midi', sku: 'SPM-033', price: 159.00, cost: 60.00, stock: 0, minStock: 5, category: 'Saias', size: 'PP', color: 'Verde', image: 'https://picsum.photos/seed/skirt/200/200' },
];

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Ana Oliveira', email: 'ana@email.com', phone: '(11) 98888-7777', loyaltyPoints: 1250, lastPurchase: '2023-11-20', totalSpent: 4500.50 },
  { id: 'c2', name: 'Beatriz Silva', email: 'bea@email.com', phone: '(11) 97777-6666', loyaltyPoints: 450, lastPurchase: '2023-11-15', totalSpent: 1200.00 },
  { id: 'c3', name: 'Carlos Santos', email: 'carlos@email.com', phone: '(11) 96666-5555', loyaltyPoints: 80, lastPurchase: '2023-10-05', totalSpent: 350.00 },
];

export const MOCK_SALES: Sale[] = [
  { id: 'S-1001', date: '2023-11-21T14:30:00', total: 450.00, items: 2, customer: 'Ana Oliveira', status: 'completed' },
  { id: 'S-1002', date: '2023-11-21T15:15:00', total: 89.90, items: 1, customer: 'Visitante', status: 'completed' },
  { id: 'S-1003', date: '2023-11-21T16:00:00', total: 739.80, items: 3, customer: 'Beatriz Silva', status: 'completed' },
];
