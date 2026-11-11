import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// The one route handler that is neither a webhook nor a cron endpoint:
// Better Auth needs it for the OAuth callback and the password reset link.
// App writes never go through here, they are Server Actions.
export const { GET, POST } = toNextJsHandler(auth);
