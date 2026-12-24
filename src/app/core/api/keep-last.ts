import { HttpResourceRef } from '@angular/common/http';
import { Signal, linkedSignal } from '@angular/core';

/**
 * The value of a resource, or the last value while the next one is loading.
 * So a list stays on the screen when the person changes the page or the search.
 */
export function keepLast<T>(resource: HttpResourceRef<T | undefined>): Signal<T | undefined> {
  return linkedSignal<T | undefined, T | undefined>({
    source: () => (resource.hasValue() ? resource.value() : undefined),
    computation: (value, last) => value ?? last?.value,
  });
}
