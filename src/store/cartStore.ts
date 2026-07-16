import { create } from 'zustand';
import type { Product } from '../data/products';


export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  totalItems: number;
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

const calculateTotalItems = (items: CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0);

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  totalItems: 0,
  
  addToCart: (product, quantity) => set((state) => {
    const existingItem = state.items.find(item => item.product.id === product.id);
    
    const updatedItems = existingItem
      ? state.items.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      : [...state.items, { product, quantity }];

    return {
      items: updatedItems,
      totalItems: calculateTotalItems(updatedItems)
    };
  }),
  
  removeFromCart: (productId) => set((state) => {
    const updatedItems = state.items.filter(item => item.product.id !== productId);
    if (updatedItems.length === state.items.length) return state;
    
    return {
      items: updatedItems,
      totalItems: calculateTotalItems(updatedItems)
    };
  }),
  
  updateQuantity: (productId, quantity) => set((state) => {
    const existingItem = state.items.find(item => item.product.id === productId);
    if (!existingItem) return state;
    
    const updatedItems = state.items.map(item =>
      item.product.id === productId
        ? { ...item, quantity }
        : item
    );
    
    return {
      items: updatedItems,
      totalItems: calculateTotalItems(updatedItems)
    };
  }),
  
  clearCart: () => set({
    items: [],
    totalItems: 0
  }),
}));