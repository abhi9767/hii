// Ambient Vite client types declared explicitly so TypeScript (including TS 7 and
// Vercel's serverless TypeScript checks) never fails with TS2688 looking up "vite/client".

interface ImportMetaEnv {
  readonly BASE_URL: string;
  readonly MODE: string;
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly SSR: boolean;
  readonly [key: string]: string | boolean | undefined;
}

interface ImportMeta {
  readonly url: string;
  readonly env: ImportMetaEnv;
}

declare module 'vite/modulepreload-polyfill' {}

type CSSModuleClasses = { readonly [key: string]: string };

declare module '*.module.css' {
  const classes: CSSModuleClasses;
  export default classes;
}
declare module '*.module.scss' {
  const classes: CSSModuleClasses;
  export default classes;
}
declare module '*.module.sass' {
  const classes: CSSModuleClasses;
  export default classes;
}
declare module '*.module.less' {
  const classes: CSSModuleClasses;
  export default classes;
}

declare module '*.css' {}
declare module '*.scss' {}
declare module '*.sass' {}
declare module '*.less' {}
declare module '*.pcss' {}

declare module '*.apng' {
  const src: string;
  export default src;
}
declare module '*.bmp' {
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
declare module '*.svg' {
  const src: string;
  export default src;
}
declare module '*.ico' {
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
declare module '*.ttf' {
  const src: string;
  export default src;
}
declare module '*.otf' {
  const src: string;
  export default src;
}

declare module '*?raw' {
  const src: string;
  export default src;
}
declare module '*?url' {
  const src: string;
  export default src;
}
declare module '*?inline' {
  const src: string;
  export default src;
}
declare module '*?no-inline' {
  const src: string;
  export default src;
}

declare interface VitePreloadErrorEvent extends Event {
  payload: Error;
}

declare interface WindowEventMap {
  'vite:preloadError': VitePreloadErrorEvent;
}
