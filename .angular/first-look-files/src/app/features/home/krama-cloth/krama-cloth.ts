import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { MotionStore } from '../../../core/motion/motion-store';

const SHADES = 33; // from dark to light, for the folds
/** Blue-white, middle blue and dark blue squares, each in 33 shades. */
const COLORS = [
  [95, 45],
  [68, 54],
  [36, 54],
].map(([light, strong]) =>
  Array.from({ length: SHADES }, (_, i) => `hsl(216 ${strong}% ${light + (i - 16) * 0.5}%)`),
);

/**
 * A krama that moves in the wind, drawn on a canvas.
 * The cloth is a net of points. The wind and the mouse move the points, and we fill the squares between them.
 */
@Component({
  selector: 'app-krama-cloth',
  styleUrl: './krama-cloth.css',
  template: `
    <canvas
      #canvas
      role="img"
      aria-label="A blue krama moving in the wind"
      (pointermove)="follow($event)"
      (pointerleave)="pushTo = 0"
    ></canvas>
  `,
})
export class KramaCloth {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly motion = inject(MotionStore);

  private pen!: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private time = 0;
  private lastFrame = 0;
  private frame = 0;
  private visible = false;

  // The mouse. The cloth follows it a little later, so it feels soft.
  private target = { x: 0, y: 0 };
  private mouse = { x: 0, y: 0 };
  private push = 0;
  protected pushTo = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      this.pen = canvas.getContext('2d')!;
      this.fitSize();

      const sizes = new ResizeObserver(() => this.fitSize());
      sizes.observe(canvas);

      // Draw only while the person can see the cloth.
      const screen = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.start();
      });
      screen.observe(canvas);

      destroyRef.onDestroy(() => {
        sizes.disconnect();
        screen.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });

    // "Move" after "Stop moving" starts the cloth again.
    effect(() => {
      if (!this.motion.stopped()) this.start();
    });
  }

  protected follow(event: PointerEvent) {
    this.target = { x: event.offsetX, y: event.offsetY };
    this.pushTo = 1;
  }

  private start() {
    cancelAnimationFrame(this.frame);
    this.lastFrame = 0;
    if (this.visible) this.frame = requestAnimationFrame((now) => this.step(now));
  }

  private step(now: number) {
    if (!this.visible || this.motion.isCalm()) return;
    const seconds = this.lastFrame ? Math.min(0.05, (now - this.lastFrame) / 1000) : 0.016;
    this.lastFrame = now;
    this.time += seconds * 0.62;

    const follow = 1 - Math.exp(-seconds * 5);
    this.push += (this.pushTo - this.push) * follow;
    this.mouse.x += (this.target.x - this.mouse.x) * follow * 1.6;
    this.mouse.y += (this.target.y - this.mouse.y) * follow * 1.6;

    this.draw();
    this.frame = requestAnimationFrame((next) => this.step(next));
  }

  private fitSize() {
    const canvas = this.canvas().nativeElement;
    const sharpness = Math.min(1.5, devicePixelRatio || 1);
    this.width = canvas.clientWidth;
    this.height = canvas.clientHeight;
    canvas.width = this.width * sharpness;
    canvas.height = this.height * sharpness;
    this.pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    this.draw();
  }

  private draw() {
    const { pen, width, height } = this;
    const square = width < 500 ? 32 : 44;
    const columns = Math.ceil(width / square) + 3;
    const rows = Math.max(2, Math.floor((height - 34) / square));
    const net = this.makeNet(columns, rows, square);

    pen.clearRect(0, 0, width, height);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const corners = [net[y][x], net[y][x + 1], net[y + 1][x + 1], net[y + 1][x]];
        const kind = (x % 2) + (y % 2);
        const fold = (corners[0].fold + corners[2].fold) * (kind ? 6 : 3.5);
        const shade = Math.max(0, Math.min(SHADES - 1, Math.round(16 + fold)));

        pen.fillStyle = pen.strokeStyle = COLORS[kind][shade];
        pen.beginPath();
        corners.forEach((corner) => pen.lineTo(corner.x, corner.y));
        pen.closePath();
        pen.fill();
        pen.stroke();
      }
    }
    this.drawFringe(net[rows]);
  }

  /** Where each point of the cloth is now. "fold" makes it lighter or darker. */
  private makeNet(columns: number, rows: number, square: number) {
    const { time, mouse, push } = this;

    return Array.from({ length: rows + 1 }, (_, y) =>
      Array.from({ length: columns + 1 }, (_, x) => {
        const down = y / rows; // 0 at the top, 1 at the bottom: the bottom moves more
        const wave = time * 1.15 + x * 0.42 + y * 0.24;
        const pointX = (x - 1) * square + Math.sin(time * 0.9 + y * 0.4 + x * 0.15) * 13 * down;
        const pointY = y * square + Math.sin(wave) * 13 * (0.2 + down);

        const fromMouseX = pointX - mouse.x;
        const fromMouseY = pointY - mouse.y;
        const near = Math.exp(-(fromMouseX ** 2 + fromMouseY ** 2) / 14000) * push;

        return {
          x: pointX + fromMouseX * near * 0.42,
          y: pointY + fromMouseY * near * 0.42,
          fold: Math.cos(wave) + near * 1.4,
        };
      }),
    );
  }

  /** The threads at the bottom of the krama. */
  private drawFringe(edge: { x: number; y: number }[]) {
    const { pen, time } = this;
    pen.strokeStyle = '#24497F';
    pen.lineWidth = 2;
    pen.beginPath();
    for (let i = 0; i < edge.length - 1; i++) {
      for (let part = 0; part < 1; part += 0.25) {
        const x = edge[i].x + (edge[i + 1].x - edge[i].x) * part;
        const y = edge[i].y + (edge[i + 1].y - edge[i].y) * part;
        pen.moveTo(x, y);
        pen.lineTo(x + Math.sin(time * 1.6 + i * 0.5 + part) * 5, y + 22);
      }
    }
    pen.stroke();
    pen.lineWidth = 1;
  }
}
