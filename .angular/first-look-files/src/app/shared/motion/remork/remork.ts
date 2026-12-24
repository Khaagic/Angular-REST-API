import { Component } from '@angular/core';

/**
 * The delivery remork (tuk-tuk) with turning wheels.
 * The parent sets its size: --unit is the size of one drawing point, --remork-size makes it bigger or smaller.
 */
@Component({
  selector: 'app-remork',
  styleUrl: './remork.css',
  template: `
    <img class="light" src="images/scene/remork-light.svg" alt="" />
    <img class="body" src="images/scene/remork.svg" alt="" />
    <img class="wheel" style="--x: 51; --y: 108; --size: 34" src="images/scene/wheel.svg" alt="" />
    <img class="wheel" style="--x: 162; --y: 112; --size: 28" src="images/scene/wheel.svg" alt="" />
    <img class="wheel" style="--x: 226; --y: 112; --size: 28" src="images/scene/wheel.svg" alt="" />
  `,
})
export class Remork {}
