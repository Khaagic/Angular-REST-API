import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';
import { Header } from './header';

describe('Header', () => {
  let header: ComponentFixture<Header>;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    // The test browser (jsdom) can't open a <dialog>, so these stand-ins do it.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const loaded = TestBed.inject(AuthStore).load();
    http
      .expectOne('/api/auth/me')
      .flush({ id: 1, name: 'Kha', email: 'k@k.com', role: 'CUSTOMER' });
    await loaded;

    header = TestBed.createComponent(Header);
    header.detectChanges();
  });

  const dialog = () => header.nativeElement.querySelector('dialog') as HTMLDialogElement;

  function click(selector: string) {
    header.nativeElement.querySelector(selector).click();
    header.detectChanges();
  }

  it('asks first, and "Stay logged in" does not log out', () => {
    click('nav button');
    expect(dialog().open).toBe(true);
    http.expectNone('/api/auth/logout');

    click('dialog .second');
    expect(dialog().open).toBe(false);
    http.expectNone('/api/auth/logout');
  });

  it('logs out after "Log out" in the message', async () => {
    click('nav button');
    click('dialog .danger');
    http.expectOne('/api/auth/logout').flush(null);
    await header.whenStable();
    expect(TestBed.inject(AuthStore).user()).toBeNull();
  });
});
