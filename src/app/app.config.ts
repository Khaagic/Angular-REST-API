import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { errorInterceptor } from './core/api/error-interceptor';
import { AuthStore } from './core/auth/auth-store';
import { onPageChange } from './core/motion/page-change';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // ?page=2 in the URL goes into the page's "page" input. :id goes into "id".
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: onPageChange }),
    ),
    // HttpClient also reads the XSRF-TOKEN cookie and sends it back as a header. We don't write code for it.
    provideHttpClient(withInterceptors([errorInterceptor])),
    // Before the first page opens, ask the backend who is logged in.
    provideAppInitializer(() => inject(AuthStore).load()),
  ],
};
