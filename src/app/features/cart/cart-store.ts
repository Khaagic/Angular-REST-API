import { Service, computed, signal } from '@angular/core';

/** We save only the id, the number and the choice. The price always comes from the API. */
export interface CartLine {
  productId: number;
  quantity: number;
  /** The customer wants to buy it in the next order. */
  selected: boolean;
}

const KEY = 'mini-shop-cart';

@Service()
export class CartStore {
  private readonly saved = signal<CartLine[]>(read(localStorage.getItem(KEY)));

  readonly lines = this.saved.asReadonly();
  readonly count = computed(() => this.saved().reduce((sum, line) => sum + line.quantity, 0));

  constructor() {
    // The cart changed in another tab.
    window.addEventListener('storage', (event) => {
      if (event.key === KEY) this.saved.set(read(event.newValue));
    });
  }

  quantityOf(productId: number) {
    return this.saved().find((line) => line.productId === productId)?.quantity ?? 0;
  }

  /** 0 removes the product. */
  setQuantity(productId: number, quantity: number) {
    const lines = this.saved();
    const old = lines.find((other) => other.productId === productId);
    // A new product starts selected. A new number does not change the choice.
    const line = { productId, quantity, selected: old?.selected ?? true };

    if (quantity <= 0) {
      this.save(lines.filter((other) => other.productId !== productId));
    } else if (old) {
      this.save(lines.map((other) => (other.productId === productId ? line : other)));
    } else {
      this.save([...lines, line]);
    }
  }

  remove(productId: number) {
    this.setQuantity(productId, 0);
  }

  /** Select (true) or unselect (false) one product or many. */
  select(productIds: number[], selected: boolean) {
    this.save(
      this.saved().map((line) =>
        productIds.includes(line.productId) ? { ...line, selected } : line,
      ),
    );
  }

  /** After an order: only the products in the order leave the cart. */
  removeAll(productIds: number[]) {
    this.save(this.saved().filter((line) => !productIds.includes(line.productId)));
  }

  /** Also saves in the browser, so the cart stays after a refresh. */
  private save(lines: CartLine[]) {
    this.saved.set(lines);
    localStorage.setItem(KEY, JSON.stringify(lines));
  }
}

/** Reads the saved text. Anything wrong in it is left out. */
function read(text: string | null): CartLine[] {
  try {
    const lines: unknown = JSON.parse(text ?? '[]');
    if (!Array.isArray(lines)) return [];
    return lines
      .filter(
        (line) =>
          Number.isInteger(line?.productId) &&
          Number.isInteger(line?.quantity) &&
          line.quantity > 0,
      )
      .map(({ productId, quantity, selected }) => ({
        productId,
        quantity,
        // A cart from before has no choice saved. Then the product is selected.
        selected: selected !== false,
      }));
  } catch {
    return [];
  }
}
