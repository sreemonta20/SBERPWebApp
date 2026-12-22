import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

const ARABIC_INDIC_ZERO = 0x0660; // ٠..٩
const PERSIAN_ZERO = 0x06f0; // ۰..۹

/** Arabic-Indic / Persian digits -> 0-9, Arabic decimal / thousands separators -> '.' / ','. */
export function toWesternDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - ARABIC_INDIC_ZERO))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - PERSIAN_ZERO))
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, ',');
}

/**
 * Plan 8.7: an Arabic keyboard types ٠١٢٣٤٥٦٧٨٩ into number, phone and amount fields. This turns
 * them into 0-9 while typing (the API normalises again as a second safeguard).
 *   <input type="text" inputmode="decimal" dir="ltr" sbNormalizeDigits formControlName="amount">
 */
@Directive({
  selector: '[sbNormalizeDigits]',
  standalone: true,
})
export class NormalizeDigitsDirective {
  private readonly element = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  private readonly control = inject(NgControl, { optional: true, self: true });

  @HostListener('input')
  onInput(): void {
    const input = this.element.nativeElement;
    const value = input.value ?? '';
    const normalized = toWesternDigits(value);
    if (normalized === value) {
      return;
    }
    const caret = input.selectionStart;
    input.value = normalized;
    if (caret != null && typeof input.setSelectionRange === 'function') {
      try {
        input.setSelectionRange(caret, caret);
      } catch {
        // type="number" / "email" inputs do not support selection ranges
      }
    }
    this.control?.control?.setValue(normalized, { emitEvent: true });
  }
}
