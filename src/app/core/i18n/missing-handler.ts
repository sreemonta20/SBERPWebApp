import { Injectable, isDevMode } from '@angular/core';
import { TranslocoMissingHandler, TranslocoMissingHandlerData } from '@jsverse/transloco';

/**
 * Called only when a key is missing in the active language AND in the English fallback
 * (missingHandler.useFallbackTranslation already shows English for keys not yet translated to
 * Arabic). Logs in development; returns the key so the gap is visible on screen.
 */
@Injectable()
export class SberpMissingHandler implements TranslocoMissingHandler {
  handle(key: string, data: TranslocoMissingHandlerData): string {
    if (isDevMode()) {
      console.warn(`[i18n] missing text "${key}" (${data.activeLang})`);
    }
    return key;
  }
}
