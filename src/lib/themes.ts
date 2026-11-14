/**
 * The six colour themes a user can pick. Client-safe.
 *
 * The colour values themselves live in globals.css, one block per theme.
 * This file only names them, so the picker, the cookie and the database
 * column all agree on the same list.
 */
export const themes = ["rose", "violet", "blue", "green", "indigo", "brown"] as const;

export type Theme = (typeof themes)[number];

export const defaultTheme: Theme = "indigo";

export const themeCookie = "dv_theme";

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (themes as readonly string[]).includes(value);
}

/**
 * Runs in <head> before the first paint. Reads the remembered theme and
 * sets it on <html>, so the page never flashes the default colours.
 * Kept as a string because it must execute before React loads.
 */
export const themeBootScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${themeCookie}=([a-z]+)/);var t=m&&m[1];if(${JSON.stringify(
  themes,
)}.indexOf(t)>-1){document.documentElement.dataset.theme=t}}catch(e){}})()`;
