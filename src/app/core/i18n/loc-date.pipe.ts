import { formatDate, registerLocaleData } from '@angular/common';
import localeAr from '@angular/common/locales/ar';
import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '@app/core/services/language.service';

registerLocaleData(localeAr, 'ar');

/**
 * DatePipe that follows the UI language for month / day NAMES only:
 *   {{ value | locDate:'dd MMM yyyy' }}  ->  "05 Mar 2026" / "05 مارس 2026"
 * Owner decisions D3 / D6: digits stay Western (0-9) and the calendar stays Gregorian in both
 * languages (Angular never converts digits, and only supports the Gregorian calendar). Numeric
 * formats ('dd/MM/yyyy', 'yyyy-MM-dd') are therefore identical in English and Arabic: use the
 * normal `date` pipe for them. Values sent to the API stay ISO yyyy-MM-dd.
 */
@Pipe({
  name: 'locDate',
  standalone: true,
  pure: false,
})
export class LocDatePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(value: Date | string | number | null | undefined, format = 'mediumDate', timezone?: string): string | null {
    if (value == null || value === '') {
      return null;
    }
    const locale = this.language.lang() === 'ar' ? 'ar' : 'en-US';
    try {
      return formatDate(value, format, locale, timezone);
    } catch {
      return String(value);
    }
  }
}
