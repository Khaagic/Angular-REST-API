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
      { productId: 1, quantity: 3, selected: true },
      { productId: 4, quantity: 1, selected: true },
    ]);
    expect(cart.count()).toBe(4);

    cart.remove(1);
    expect(cart.count()).toBe(1);
  });

  it('is still there after a refresh, without names or prices', () => {
    TestBed.inject(CartStore).setQuantity(3, 2);
    expect(localStorage.getItem('mini-shop-cart')).toBe(
      '[{"productId":3,"quantity":2,"selected":true}]',
    );

    TestBed.resetTestingModule(); // like a new page
    expect(TestBed.inject(CartStore).quantityOf(3)).toBe(2);
  });

  it('remembers what is selected, also when the number changes', () => {
    const cart = TestBed.inject(CartStore);
    cart.setQuantity(1, 1);
    cart.setQuantity(4, 1);

    cart.select([1], false);
    cart.setQuantity(1, 5);
    TestBed.resetTestingModule(); // like a new page
    expect(TestBed.inject(CartStore).lines()).toEqual([
      { productId: 1, quantity: 5, selected: false },
      { productId: 4, quantity: 1, selected: true },
    ]);
  });

  it('selects everything in a cart that was saved before', () => {
    localStorage.setItem('mini-shop-cart', '[{"productId":3,"quantity":2}]');
    expect(TestBed.inject(CartStore).lines()).toEqual([
      { productId: 3, quantity: 2, selected: true },
    ]);
  });

  it('starts empty when the saved text is broken', () => {
    localStorage.setItem('mini-shop-cart', '[{"productId":"x"}, {"productId":1,"quantity":-2}]');
    expect(TestBed.inject(CartStore).lines()).toEqual([]);

    TestBed.resetTestingModule();
    localStorage.setItem('mini-shop-cart', '{oops');
    expect(TestBed.inject(CartStore).lines()).toEqual([]);
  });
});
