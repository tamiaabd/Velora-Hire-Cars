/**
 * Backwards-compatible public entry point for company content.
 *
 * New code should prefer the focused modules in `types`, `defaults`, and
 * `normalize`. Keeping this facade preserves the Firestore/admin import
 * contract while the implementation is split by responsibility.
 */
export * from "@/features/company-content/types";
export {
  defaultCompanyContent,
} from "@/features/company-content/defaults/company-content";
export {
  cloneCompanyContent,
  normalizeCompanyContent,
} from "@/features/company-content/normalize";
