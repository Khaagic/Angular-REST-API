import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart-store';

describe('CartStore', () => {
  beforeEach(() => localStorage.clear());

  it('adds, changes and removes products', () => {
    const cart = TestBed.inject(CartStore);

    cart.setQuantity(1, 2);
    cart.setQuantity(4, 1);
    cart.setQuantity(1, 3);
    expect(cart.lines()).toEqual([
      { productId: 1, quantity: 3 },
      { productId: 4, quantity: 1 },
    ]);
    expect(cart.count()).toBe(4);

    cart.remove(1);
    expect(cart.count()).toBe(1);
  });

  it('is still there after a refresh, with only ids and numbers', () => {
    TestBed.inject(CartStore).setQuantity(3, 2);
    expect(localStorage.getItem('mini-shop-cart')).toBe('[{"productId":3,"quantity":2}]');

    TestBed.resetTestingModule(); // like a new page
    expect(TestBed.inject(CartStore).quantityOf(3)).toBe(2);
  });

  it('starts empty when the saved text is broken', () => {
    localStorage.setItem('mini-shop-cart', '[{"productId":"x"}, {"productId":1,"quantity":-2}]');
    expect(TestBed.inject(CartStore).lines()).toEqual([]);

    TestBed.resetTestingModule();
    localStorage.setItem('mini-shop-cart', '{oops');
    expect(TestBed.inject(CartStore).lines()).toEqual([]);
  });
});
