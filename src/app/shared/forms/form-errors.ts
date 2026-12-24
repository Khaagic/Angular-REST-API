import { FieldTree, TreeValidationResult, ValidationError } from '@angular/forms/signals';
import { toApiError } from '../../core/api/api-error';

/**
 * Puts the backend's messages under the right fields.
 * A message with no field belongs to the whole form.
 *
 * @param conflictField the field for a 409, for example the email that is used already
 */
export function backendErrors(
  error: unknown,
  form: FieldTree<unknown>,
  conflictField?: FieldTree<unknown>,
): TreeValidationResult {
  const { status, detail, fields = {} } = toApiError(error);

  if (status === 409 && conflictField) {
    return { kind: 'backend', message: detail, fieldTree: conflictField };
  }

  const formFields = form as unknown as Record<string, FieldTree<unknown> | undefined>;
  const errors: ValidationError.WithOptionalFieldTree[] = [];
  for (const [name, message] of Object.entries(fields)) {
    const fieldTree = formFields[name];
    if (fieldTree) errors.push({ kind: 'backend', message, fieldTree });
  }
  return errors.length ? errors : { kind: 'backend', message: detail };
}

/** Puts the cursor in the first wrong field. */
export function focusFirstError(form: FieldTree<unknown>) {
  form().errorSummary()[0]?.fieldTree().focusBoundControl();
}
