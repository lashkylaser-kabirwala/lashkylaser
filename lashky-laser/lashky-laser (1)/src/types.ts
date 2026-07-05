export interface ProductItem {
  itemId: string;
  model: string;
  variant: string;
  price: number;
  qty: number;
  mainHeading: string;
  secondName: string;
  designation: string;
  pencilName: string;
  phoneOnPlate: string;
  description: string;
}

export interface Order {
  id: string;
  createdAt: string;
  orderDate: string;
  orderType: 'COD' | 'Advance';
  customerName: string;
  phone: string;
  city: string;
  address: string;
  items: ProductItem[];
  total: number;
  notes: string;
}

export interface Model {
  code: string;
  variant: string;
  price: number;
}

export const DEFAULT_MODELS: Model[] = [
  { code: 'EG-100', variant: 'GOLD', price: 3000 },
  { code: 'ES-100', variant: 'SILVER', price: 3000 },
  { code: 'PBL-99', variant: 'Brown Logo', price: 2000 },
  { code: 'PWL-99', variant: 'White logo', price: 2000 },
  { code: 'PW-99', variant: 'White Feather', price: 1600 },
  { code: 'PB-99', variant: 'Brown Feather', price: 1450 },
  { code: 'PM-99', variant: '', price: 1350 }
];
