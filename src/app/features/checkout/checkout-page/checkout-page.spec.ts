import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { CartStore } from '../../cart/cart-store';
import { CheckoutPage } from './checkout-page';

const BASKET = {
  id: 4,
  name: 'Rattan basket',
  description: '',
  price: 18,
  stock: 9,
  imageUrl: null,
  active: true,
  categoryId: 4,
  categoryName: 'Home',
};

describe('CheckoutPage', () => {
  let page: ComponentFixture<CheckoutPage>;
  let http: HttpTestingController;
  let cart: CartStore;

  async function open(product = BASKET) {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    http = TestBed.inject(HttpTestingController);
    cart = TestBed.inject(CartStore);
    cart.setQuantity(4, 2);
    page = TestBed.createComponent(CheckoutPage);
    page.detectChanges();
    http.expectOne('/api/products/4').flush(product);
    await update();
  }

  async function update() {
    await new Promise((done) => setTimeout(done));
    page.detectChanges();
  }

  async function send(phone: string, address: string) {
    write('input', phone);
    write('textarea', address);
    page.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await update();
  }

  function write(selector: string, text: string) {
    const input = page.nativeElement.querySelector(selector);
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  it('sends the order without a price, then takes the products out of the cart', async () => {
    await open();
    expect(page.nativeElement.textContent).toContain('$36.00');
    await send('012 345 678', 'Street 1, Phnom Penh');

    const request = http.expectOne('/api/orders');
    expect(request.request.body).toEqual({
      phone: '012 345 678',
      address: 'Street 1, Phnom Penh',
      items: [{ productId: 4, quantity: 2 }],
    });
    // While it sends, the button is off. A double click makes only one order.
    expect(page.nativeElement.querySelector('form button').disabled).toBe(true);

    request.flush({ id: 1001 }, { status: 201, statusText: 'Created' });
    await update();
    expect(cart.count()).toBe(0);
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/orders', 1001], {
      replaceUrl: true,
    });
  });

  it('orders only the selected products and keeps the others in the cart', async () => {
    await open();
    cart.setQuantity(7, 1);
    cart.select([7], false);
    await send('012 345 678', 'Street 1, Phnom Penh');

    const request = http.expectOne('/api/orders');
    expect(request.request.body.items).toEqual([{ productId: 4, quantity: 2 }]);
    request.flush({ id: 1001 }, { status: 201, statusText: 'Created' });
    await update();
    expect(cart.lines()).toEqual([{ productId: 7, quantity: 1, selected: false }]);
  });

  it('shows the message and keeps the cart when there is not enough stock', async () => {
    await open();
    await send('012 345 678', 'Street 1, Phnom Penh');
    http
      .expectOne('/api/orders')
      .flush(
        { status: 409, title: 'Conflict', detail: 'Only 1 of Rattan basket left.' },
        { status: 409, statusText: 'Conflict' },
      );
    await update();

    expect(page.nativeElement.textContent).toContain('Only 1 of Rattan basket left.');
    expect(cart.count()).toBe(2);
  });

  it('checks the phone number before it calls the API', async () => {
    await open();
    await send('12', 'Street 1, Phnom Penh');
    expect(page.nativeElement.textContent).toContain('Write a phone number we can call.');
    http.expectNone('/api/orders');
  });

  it('makes the number smaller when there is less stock', async () => {
    await open({ ...BASKET, stock: 1 });
    expect(cart.quantityOf(4)).toBe(1);
    expect(page.nativeElement.textContent).toContain('There is less stock now');
  });
});
