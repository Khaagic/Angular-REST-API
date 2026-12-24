import { InjectionToken } from '@angular/core';

/** Start of every API URL. While you develop, proxy.conf.json sends /api to Spring Boot on port 8080. */
export const API_URL = new InjectionToken<string>('API_URL', { factory: () => '/api' });
