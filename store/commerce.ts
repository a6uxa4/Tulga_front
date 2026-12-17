'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  reconcile: (products: Product[]) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((state) => {
          if (!item.available || item.stock <= 0) return state;
          const existing = state.items.find((entry) => entry.productId === item.productId);
          if (!existing) {
            return { items: [...state.items, { ...item, quantity: Math.min(item.quantity, item.stock) }] };
          }
          return {
            items: state.items.map((entry) =>
              entry.productId === item.productId
                ? {
                    ...entry,
                    ...item,
                    quantity: Math.min(item.stock, existing.quantity + item.quantity),
                  }
                : entry,
            ),
          };
        }),
      setQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((entry) => {
            if (entry.productId !== productId) return entry;
            const next = Math.max(1, Math.min(quantity, Math.max(entry.stock, 1)));
            return { ...entry, quantity: next };
          }),
        })),
      remove: (productId) => set((state) => ({ items: state.items.filter((entry) => entry.productId !== productId) })),
      clear: () => set({ items: [] }),
      reconcile: (products) =>
        set((state) => ({
          items: state.items.map((entry) => {
            const product = products.find((item) => item._id === entry.productId);
            if (!product) return { ...entry, available: false, stock: 0 };
            const available = product.isActive && product.isAvailable && product.stock > 0;
            return {
              ...entry,
              title: product.title,
              slug: product.slug,
              sku: product.sku,
              price: product.price,
              image: product.images[0] ?? entry.image,
              brand: product.brand,
              stock: product.stock,
              available,
              quantity: Math.min(entry.quantity, Math.max(product.stock, 1)),
            };
          }),
        })),
    }),
    { name: 'tulga-cart', partialize: (state) => ({ items: state.items }) },
  ),
);

type IdState = {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
};

export const useFavorites = create<IdState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({ ids: state.ids.includes(id) ? state.ids.filter((item) => item !== id) : [id, ...state.ids].slice(0, 100) })),
      has: (id) => get().ids.includes(id),
    }),
    { name: 'tulga-favorites', partialize: (state) => ({ ids: state.ids }) },
  ),
);

type CompareState = {
  ids: string[];
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const current = get().ids;
        if (current.includes(id)) {
          set({ ids: current.filter((item) => item !== id) });
          return true;
        }
        if (current.length >= 4) return false;
        set({ ids: [...current, id] });
        return true;
      },
      remove: (id) => set((state) => ({ ids: state.ids.filter((item) => item !== id) })),
      clear: () => set({ ids: [] }),
    }),
    { name: 'tulga-compare', partialize: (state) => ({ ids: state.ids }) },
  ),
);

type RecentState = {
  ids: string[];
  remember: (id: string) => void;
};

export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      ids: [],
      remember: (id) =>
        set((state) => ({ ids: [id, ...state.ids.filter((item) => item !== id)].slice(0, 12) })),
    }),
    { name: 'tulga-recent', partialize: (state) => ({ ids: state.ids }) },
  ),
);

export type OrderDraft = {
  orderId: string;
  message: string;
  whatsappUrl: string | null;
  createdAt: string;
  source: 'whatsapp' | 'consultation' | 'visit';
};

type DraftState = {
  draft: OrderDraft | null;
  save: (draft: OrderDraft) => void;
  clear: () => void;
};

export const useDraft = create<DraftState>()(
  persist(
    (set) => ({
      draft: null,
      save: (draft) => set({ draft }),
      clear: () => set({ draft: null }),
    }),
    { name: 'tulga-draft', partialize: (state) => ({ draft: state.draft }) },
  ),
);
