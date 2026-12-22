import { EnvironmentProviders, inject, isDevMode, provideAppInitializer } from '@angular/core';
import { provideTransloco, provideTranslocoMissingHandler } from '@jsverse/transloco';
import { DEFAULT_LANGUAGE, LanguageService, SUPPORTED_LANGUAGES } from '@app/core/services/language.service';
import { SberpMissingHandler } from './missing-handler';
import { TranslocoHttpLoader } from './transloco-loader';

/**
 * Transloco runtime i18n (English default and fallback, Arabic) + the start-up language.
 * Root texts: src/assets/i18n/{en,ar}.json. Module texts: scopes in src/assets/i18n/<scope>/,
 * loaded with the lazy module that declares provideTranslocoScope('<scope>'). See docs/i18n.md.
 */
export function provideSberpI18n(): EnvironmentProviders[] {
  return [
    ...provideTransloco({
      config: {
        availableLangs: [...SUPPORTED_LANGUAGES],
        defaultLang: DEFAULT_LANGUAGE,
        fallbackLang: DEFAULT_LANGUAGE,
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
        missingHandler: {
          // a key not yet translated to Arabic shows the English text
          useFallbackTranslation: true,
          logMissingKey: isDevMode(),
        },
      },
      loader: TranslocoHttpLoader,
    }),
    provideTranslocoMissingHandler(SberpMissingHandler),
    // load the start-up language before the first render (SSR / hydration safe)
    provideAppInitializer(() => inject(LanguageService).init()),
  ];
}
