// Self-contained Vite client ambient types (immune to node_modules/vite rebuilds across parallel chats)

declare const __APP_VERSION__: string;
declare const __GIT_SHA__: string;
declare const __BUILD_TIME__: string;

interface ImportMetaEnv {
  readonly MODE: string;
  readonly BASE_URL: string;
  readonly PROD: boolean;
  readonly DEV: boolean;
  readonly SSR: boolean;
  [key: string]: any;
}

interface ImportMeta {
  readonly url: string;
  readonly env: ImportMetaEnv;
  readonly hot?: {
    readonly data: any;
    accept(...args: any[]): void;
    dispose(cb: (data: any) => void): void;
    prune(cb: () => void): void;
    invalidate(message?: string): void;
    on(event: string, cb: (...args: any[]) => void): void;
    off(event: string, cb: (...args: any[]) => void): void;
    send(event: string, data?: any): void;
  };
  glob(pattern: string | string[], options?: Record<string, any>): Record<string, any>;
}

declare module '*.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
declare module '*.svg' {
  const src: string;
  export default src;
}
declare module '*.png' {
  const src: string;
  export default src;
}
declare module '*.jpg' {
  const src: string;
  export default src;
}
declare module '*.jpeg' {
  const src: string;
  export default src;
}
declare module '*.gif' {
  const src: string;
  export default src;
}
declare module '*.webp' {
  const src: string;
  export default src;
}
declare module '*.avif' {
  const src: string;
  export default src;
}
declare module '*.woff' {
  const src: string;
  export default src;
}
declare module '*.woff2' {
  const src: string;
  export default src;
}
declare module '*.mjs?url' {
  const src: string;
  export default src;
}
declare module 'mermaid';
declare module 'node-cache';
declare module 'csurf';
declare module 'dotenv-safe';
declare module 'pino';
declare module 'pino-http';
declare module 'prom-client';
declare module 'swagger-jsdoc';
declare module 'swagger-ui-express';
declare module '@opentelemetry/instrumentation-express';
declare module '@opentelemetry/instrumentation-http';
declare module '@opentelemetry/instrumentation';
declare module '@opentelemetry/sdk-trace-base';
declare module '@opentelemetry/sdk-trace-node';
declare module '*/DynamicAssistantCRM' {
  import { ComponentType } from 'react';
  export interface DynamicAssistantProps {
    activeAssistant?: any;
    assistant?: any;
    content?: any;
    [key: string]: any;
  }
  const DynamicAssistantCRM: ComponentType<DynamicAssistantProps>;
  export default DynamicAssistantCRM;
  export { DynamicAssistantCRM };
}
