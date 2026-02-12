
export enum Screen {
  DASHBOARD = 'dashboard',
  POS = 'pos',
  INVENTORY = 'inventory',
  CRM = 'crm',
  FINANCE = 'finance',
  FISCAL = 'fiscal',
  SETTINGS = 'settings'
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  category: string;
  size: string;
  color: string;
  image: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  date: string;
  total: number;
  items: number;
  customer?: string;
  status: 'completed' | 'pending' | 'cancelled';
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  loyaltyPoints: number;
  lastPurchase: string;
  totalSpent: number;
}
