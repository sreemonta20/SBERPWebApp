export class TokenResponse {
    access_token?: string;
    refresh_token?: string;
    /** UI language of the user's profile ('en' | 'ar'); applied right after login. */
    PreferredLanguage?: string;
    FullNameAr?: string;
  }