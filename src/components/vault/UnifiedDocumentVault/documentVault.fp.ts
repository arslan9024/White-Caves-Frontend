import type { DocumentCategory, VaultDocument } from './documentVault.types';

export function filterVaultDocuments(
  documents: readonly VaultDocument[],
  category: DocumentCategory | 'all',
  query: string
): readonly VaultDocument[] {
  const normalizedQuery = query.trim().toLowerCase();

  return documents.filter(doc => {
    const matchesCategory = category === 'all' || doc.category === category;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;
    return (
      doc.title.toLowerCase().includes(normalizedQuery) ||
      doc.referenceCode.toLowerCase().includes(normalizedQuery) ||
      doc.propertyName.toLowerCase().includes(normalizedQuery)
    );
  });
}
