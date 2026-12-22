import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * How each URL is rendered (Angular hybrid rendering).
 * - Public auth pages: prerendered at build time to static HTML, then hydrated in the browser, so
 *   the login form is painted before any JavaScript has run.
 * - Everything else (/business/**): client-side only. These pages need the signed-in user's
 *   session (kept in sessionStorage, which the server cannot see), per-user data and jQuery
 *   plugins (AdminLTE, DataTables) that edit the DOM directly, so server rendering them would add
 *   no value and would break hydration.
 *
 * Language (English / Arabic): the build is static ("outputMode": "static" in angular.json, no Node
 * server at run time), and Angular refuses RenderMode.Server in a static build, so the auth pages
 * stay prerendered in English / LTR. The right language still shows without a flash or a
 * hydration mismatch: index.html sets <html lang dir> and loads the LTR or RTL theme from the
 * sberp_lang cookie before the first paint and hides the prerendered English text of an Arabic
 * page; the app initializer (LanguageService.init) loads the Arabic texts before hydration, and
 * hydration then only updates text bindings (the DOM structure is the same in both languages).
 * If the app is ever deployed with a Node server ("outputMode": "server"), these three routes can
 * become RenderMode.Server: LanguageService already reads the cookie from the REQUEST on the server.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'auth/login', renderMode: RenderMode.Prerender },
  { path: 'auth/register', renderMode: RenderMode.Prerender },
  { path: 'auth/resetpassword', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
