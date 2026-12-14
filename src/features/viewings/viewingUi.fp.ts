// src/features/viewings/viewingUi.fp.ts (< 350 lines | AEG-042 & AEG-043-P)
export function formatDubaiSlotPreview(slotIso: string): string {
  const ms = Date.parse(slotIso);
  if (Number.isNaN(ms)) return 'Invalid slot';
  const gst = new Date(ms + 4 * 60 * 60 * 1000);
  const yyyy = gst.getUTCFullYear();
  const mm = String(gst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(gst.getUTCDate()).padStart(2, '0');
  const hh = String(gst.getUTCHours()).padStart(2, '0');
  const min = String(gst.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min} GST`;
}

export function maskInventoryOptionLabel(
  cluster: string,
  bedrooms: number,
  priceAed: number
): string {
  const safeCluster = cluster
    .replace(/\b(?:Unit|Plot|DEWA|Villa)\s*#?\s*[A-Z0-9-]+\b/gi, '')
    .trim();
  const formattedPrice = priceAed.toLocaleString('en-US');
  return `${safeCluster} • ${bedrooms}BR • AED ${formattedPrice}`;
}
