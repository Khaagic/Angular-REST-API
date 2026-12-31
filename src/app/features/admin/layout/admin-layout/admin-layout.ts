import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminHeader } from '../admin-header/admin-header';

@Component({
  selector: 'app-admin-layout',
  imports: [AdminHeader, RouterOutlet],
  template: `
    <app-admin-header />
    <router-outlet />
  `,
})
export class AdminLayout {}
