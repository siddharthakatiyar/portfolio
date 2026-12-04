import type { Now } from "./schema";

/**
 * Dated "now" items. Empty on purpose: the homepage section and the /now page
 * stay hidden until there is something current to say (Phase 3).
 */
export const now: Now = { items: [] };
