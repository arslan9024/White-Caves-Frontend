/**
 * zIndexTokens.ts — AEGIS Universal Z-Index Layering Standard
 *
 * Enforces strict, deterministic stacking order across all White Caves views.
 * Completely eliminates Z-index collisions, modal trapping, and floating widget overlaps.
 */

export const Z_INDEX = {
  /** Canvas background & base elements */
  BASE: 1,
  CANVAS: 1,
  /** Normal document flow: page sections, cards, tables, dashboard widgets */
  CONTENT: 10,
  /** Elevated dropdowns & sticky table headers / elements */
  STICKY: 20,
  DROPDOWN: 20,
  /** Navigation sidebar */
  SIDEBAR: 30,
  /** Sticky top navigation bar, brand masthead, header search */
  HEADER: 40,
  /** Bottom symmetrical floating dock (Zoe AI trigger, WhatsApp, quick actions) */
  BOTTOM_DOCK: 45,
  /** Secondary floating action drawers & 360 inspector drawers */
  DRAWER: 50,
  /** Global interactive dialogs: Modals, Dialogs */
  MODAL: 60,
  /** System toasts, real-time lead alerts, statutory compliance warnings */
  TOAST: 70,
  CONFIRMATION: 80,
  /** MD Sovereign Seal statutory signing portal & emergency security shield */
  SOVEREIGN_PORTAL: 100,
} as const;

export type ZIndexLayer = keyof typeof Z_INDEX;
