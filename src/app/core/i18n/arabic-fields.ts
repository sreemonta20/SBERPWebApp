import { AbstractControl } from '@angular/forms';

/*
 * Optional Arabic twin fields (NameAr, DescriptionAr, ...) in save requests. Backend rule for both
 * services (HR Utilities.Twin, Security ArabicInput.Apply): null = keep the stored value,
 * "" / blank = clear it, any other text = store it (trimmed).
 */

/**
 * Value to send for an Arabic field: on create, the text or null; on edit, the text or "" so that
 * emptying the field really clears the stored Arabic text (null would keep it).
 */
export function arabicFieldValue(value: unknown, isEdit: boolean): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return isEdit ? text : text || null;
}

/**
 * Edit forms filled from a list row: when the list query does not return an Arabic field (the row
 * has no such property) the form shows it empty, and sending "" would wipe the stored text. Such
 * fields are sent as null (keep) unless the user typed in them.
 */
export function keepUnloadedArabic<T extends object>(
  payload: T,
  form: AbstractControl,
  row: unknown,
  fields: readonly string[],
): T {
  const source = row && typeof row === 'object' ? (row as Record<string, unknown>) : {};
  for (const field of fields) {
    if (!(field in source) && !form.get(field)?.dirty) {
      (payload as Record<string, unknown>)[field] = null;
    }
  }
  return payload;
}
