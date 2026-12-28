declare module "*.css"; declare module "*.svg" { const url: string; export default url }; interface ImportMeta { env: { DEV?: boolean } }
