import { TranslocoModule } from '@jsverse/transloco';
import { LocDatePipe } from './loc-date.pipe';
import { LocNamePipe } from './loc-name.pipe';
import { NormalizeDigitsDirective } from './normalize-digits.directive';

export * from './arabic-fields';
export * from './i18n.providers';
export * from './loc-date.pipe';
export * from './loc-name.pipe';
export * from './localized-name';
export * from './normalize-digits.directive';
export * from './transloco-loader';
export { provideTranslocoScope, TranslocoModule, TranslocoService } from '@jsverse/transloco';

/**
 * Everything a template needs for i18n, for an NgModule's or standalone component's `imports`:
 * transloco pipe / *transloco directive, locName, locDate, sbNormalizeDigits.
 *   imports: [...SB_I18N], providers: [provideTranslocoScope('corehr')]
 */
export const SB_I18N = [TranslocoModule, LocNamePipe, LocDatePipe, NormalizeDigitsDirective] as const;
