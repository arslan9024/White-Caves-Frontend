// FILE: src/components/linda/LindaLeafRenderer.tsx
import React, { FC, Suspense, lazy } from 'react';
import type { LindaLeafId } from './lindaNav.data';
import type { LindaInboxLeafProps } from './leaves/LindaInboxLeaf';

const LindaInboxLeaf = lazy(() => import('./leaves/LindaInboxLeaf'));
const LindaViewingsLeaf = lazy(() => import('./leaves/LindaViewingsLeaf'));
const LindaLeadIntentsLeaf = lazy(() => import('./leaves/LindaLeadIntentsLeaf'));
const LindaGuardrailsLeaf = lazy(() => import('./leaves/LindaGuardrailsLeaf'));
const LindaTemplatesLeaf = lazy(() => import('./leaves/LindaTemplatesLeaf'));
const LindaAnalyticsLeaf = lazy(() => import('./leaves/LindaAnalyticsLeaf'));

export interface LindaLeafRendererProps {
  activeLeaf: LindaLeafId;
  inboxProps: LindaInboxLeafProps;
}

export const LindaLeafRenderer: FC<LindaLeafRendererProps> = ({ activeLeaf, inboxProps }) => {
  const renderLeaf = () => {
    switch (activeLeaf) {
      case 'active-chats':
      case 'pending-approval':
      case 'escalated':
        return <LindaInboxLeaf {...inboxProps} />;
      case 'viewings-calendar':
        return <LindaViewingsLeaf />;
      case 'lead-intents':
        return <LindaLeadIntentsLeaf />;
      case 'guardrails':
        return <LindaGuardrailsLeaf />;
      case 'templates':
        return <LindaTemplatesLeaf />;
      case 'analytics':
        return <LindaAnalyticsLeaf />;
      default:
        return <LindaInboxLeaf {...inboxProps} />;
    }
  };

  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#FFFFFF] text-xs font-medium text-slate-500">
          Loading Linda leaf view...
        </div>
      }
    >
      {renderLeaf()}
    </Suspense>
  );
};

export default LindaLeafRenderer;
