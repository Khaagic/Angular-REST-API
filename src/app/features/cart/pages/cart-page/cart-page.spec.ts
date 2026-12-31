import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CartStore } from '../../cart-store';
import { CartPage } from './cart-page';

describe('CartPage', () => {
  let page: ComponentFixture<CartPage>;

  /** Product 1 costs $10, product 2 costs $5, product 3 is sold out. */
  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const cart = TestBed.inject(CartStore);
    cart.setQuantity(1, 2);
    cart.setQuantity(2, 1);
    cart.setQuantity(3, 1);

    page = TestBed.createComponent(CartPage);
    page.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/products/1').flush({ id: 1, name: 'Bowl', price: 10, stock: 9 });
    http.expectOne('/api/products/2').flush({ id: 2, name: 'Candle', price: 5, stock: 9 });
    http.expectOne('/api/products/3').flush({ id: 3, name: 'Scarf', price: 99, stock: 0 });
    await new Promise((done) => setTimeout(done));
    page.detectChanges();
  });

  /** The first checkbox is "Select all", then one for each product. */
  const boxes = () =>
    [...page.nativeElement.querySelectorAll('input[type=checkbox]')] as HTMLInputElement[];
  const checked = () => boxes().map((box) => box.checked);
  const summary = () => page.nativeElement.querySelector('.panel').textContent;

  function click(index: number) {
    boxes()[index].click();
    page.detectChanges();
  }

  it('counts only the selected products', () => {
    expect(checked()).toEqual([true, true, true, false]);
    expect(boxes()[3].disabled).toBe(true); // sold out
    expect(summary()).toContain('$25.00');

    click(1);
    expect(checked()).toEqual([false, false, true, false]);
    expect(boxes()[0].indeterminate).toBe(true);
    expect(summary()).toContain('1 item');
    expect(summary()).toContain('$5.00');
  });

  it('selects all and unselects all', () => {
    click(0);
    expect(checked()).toEqual([false, false, false, false]);
    expect(summary()).toContain('Select a product to go to checkout.');
    expect(page.nativeElement.querySelector('a[href="/checkout"]')).toBeNull();

    click(1);
    click(0); // some are selected: a click selects the rest
    expect(checked()).toEqual([true, true, true, false]);
    expect(page.nativeElement.querySelector('a[href="/checkout"]')).not.toBeNull();
  });
});
