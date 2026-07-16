import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import ProductCard from './ProductCard';
import { products } from '../data/products';
import { useCartStore } from '../store/cartStore';

describe('ProductCard', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  it('adds the selected quantity to the cart', () => {
    render(<ProductCard product={products[0]} />);

    // Find the quantity input by type=number (no label exists)
    const quantityInput = document.querySelector('input[type="number"]') as HTMLInputElement;
    expect(quantityInput).toBeDefined();

    fireEvent.change(quantityInput, { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /в корзину/i }));

    expect(useCartStore.getState().totalItems).toBe(3);
  });
});
