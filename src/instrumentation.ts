/**
 * Runs once when the server starts. Importing the env module here makes a
 * missing or malformed variable stop the boot instead of surfacing on the
 * first request that happens to need it.
 */
export async function register() {
  await import("@/lib/env");
}
