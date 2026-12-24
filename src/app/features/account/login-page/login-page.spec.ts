import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { errorInterceptor } from '../../../core/api/error-interceptor';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let page: ComponentFixture<LoginPage>;
  let http: HttpTestingController;
  let openedUrl: string;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockImplementation(async (url) => {
      openedUrl = `${url}`;
      return true;
    });
    openedUrl = '';
    page = TestBed.createComponent(LoginPage);
    await page.whenStable();
  });

  function write(type: string, text: string) {
    const input: HTMLInputElement = page.nativeElement.querySelector(`input[type=${type}]`);
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  async function send() {
    page.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((done) => setTimeout(done));
    page.detectChanges();
  }

  it('shows messages and does not call the API when the fields are empty', async () => {
    await send();
    expect(page.nativeElement.textContent).toContain('Write your email.');
    expect(page.nativeElement.textContent).toContain('Write your password.');
    http.expectNone('/api/auth/login');
  });

  it('shows the message of the backend for a wrong password', async () => {
    write('email', 'dara@example.com');
    write('password', 'wrong-password');
    await send();
    http
      .expectOne('/api/auth/login')
      .flush(
        { status: 401, title: 'Unauthorized', detail: 'The email or password is wrong.' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await new Promise((done) => setTimeout(done));
    page.detectChanges();

    expect(page.nativeElement.textContent).toContain('The email or password is wrong.');
    expect(openedUrl).toBe('');
  });

  it.each([
    ['CUSTOMER', '/checkout', '/checkout'],
    ['CUSTOMER', '/admin/orders', '/products'],
    ['CUSTOMER', '//evil.example', '/products'],
    ['ADMIN', '/checkout', '/admin/products'],
    ['ADMIN', '/admin/orders', '/admin/orders'],
  ])('%s who wanted %s goes to %s', async (role, returnUrl, expected) => {
    page.componentRef.setInput('returnUrl', returnUrl);
    write('email', 'dara@example.com');
    write('password', 'good-password');
    await send();
    http
      .expectOne('/api/auth/login')
      .flush({ id: 1, name: 'Dara', email: 'dara@example.com', role });
    await new Promise((done) => setTimeout(done));

    expect(openedUrl).toBe(expected);
  });
});
