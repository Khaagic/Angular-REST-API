import { HttpErrorResponse } from '@angular/common/http';

/** Every error from the backend has this shape. */
export interface ApiError {
  status: number;
  title: string;
  detail: string;
  /** One message for each wrong field, for example { phone: "Write a phone number we can call." } */
  fields?: Record<string, string>;
}

/** Makes an ApiError from any error, also when the backend did not answer. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof HttpErrorResponse && typeof error.error?.detail === 'string') {
    return error.error;
  }
  return {
    status: error instanceof HttpErrorResponse ? error.status : 0,
    title: 'Error',
    detail: 'Something went wrong. Please try again.',
  };
}
