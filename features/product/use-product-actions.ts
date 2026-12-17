'use client';

import { useCart, useCompare, useFavorites } from '@/store/commerce';
import { toast } from '@/store/toast';
import type { Product } from '@/types';

export function toCartItem(product: Product, quantity = 1) {
  return {
    productId: product._id,
    slug: product.slug,
    title: product.title,
    sku: product.sku,
    price: product.price,
    image: product.images[0] ?? '',
    quantity,
    stock: product.stock,
    brand: product.brand,
    available: product.isActive && product.isAvailable && product.stock > 0,
  };
}

export function useProductActions(product: Product) {
  const add = useCart((state) => state.add);
  const toggleFavorite = useFavorites((state) => state.toggle);
  const favorite = useFavorites((state) => state.ids.includes(product._id));
  const toggleCompare = useCompare((state) => state.toggle);
  const compared = useCompare((state) => state.ids.includes(product._id));

  function addToCart(quantity = 1) {
    const item = toCartItem(product, quantity);
    if (!item.available) {
      toast('Товара нет в наличии', 'error');
      return false;
    }
    add(item);
    toast('Добавлено в корзину', 'success');
    return true;
  }

  function onFavorite() {
    toggleFavorite(product._id);
    toast(favorite ? 'Убрано из избранного' : 'Добавлено в избранное');
  }

  function onCompare() {
    const ok = toggleCompare(product._id);
    if (!ok) {
      toast('В сравнении уже четыре товара', 'error');
      return;
    }
    toast(compared ? 'Убрано из сравнения' : 'Добавлено к сравнению');
  }

  return { addToCart, onFavorite, onCompare, favorite, compared };
}
