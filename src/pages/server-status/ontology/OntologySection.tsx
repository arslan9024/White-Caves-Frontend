/**
 * @file src/pages/server-status/ontology/OntologySection.tsx
 * @description Renders OntologyLayout with the active ontology child page
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React from 'react';
import { OntologyLayout } from './OntologyLayout';
import { OntologyOverviewPage } from './OntologyOverviewPage';
import { OntologyObjectsPage } from './OntologyObjectsPage';
import { OntologyActorsPage } from './OntologyActorsPage';
import { OntologyActionsPage } from './OntologyActionsPage';
import { OntologyErdPage } from './OntologyErdPage';

export const OntologySection: React.FC<{ subId: string | null }> = ({ subId }) => (
  <OntologyLayout>
    {subId === 'objects' ? (
      <OntologyObjectsPage />
    ) : subId === 'actors' ? (
      <OntologyActorsPage />
    ) : subId === 'actions' ? (
      <OntologyActionsPage />
    ) : subId === 'erd' ? (
      <OntologyErdPage />
    ) : (
      <OntologyOverviewPage />
    )}
  </OntologyLayout>
);
