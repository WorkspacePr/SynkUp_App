# App security recovery

Prepared 2 November 2026 for main. The confirmed root api.js payload, package start launcher, appended PostCSS loader and worm-helper ignore entries are removed. Tracked .env and review logs are omitted; configure your public API URL and invitation domain using .env.example. The startup helper preserves proxy and certificate configuration. Automatic dependency install scripts are disabled by .npmrc.

Expo remains on SDK 54 with compatible patches. All five security tests, TypeScript checking, Expo dependency compatibility and the Android JavaScript export pass. ESLint has zero errors and three existing warnings. This is a JavaScript/Hermes export, not a signed APK/AAB, iOS build or physical-device test. No real login, account mutation, email, attendance check-in or payment was performed.

The upstream decode-uri-component 0.5.1 security fix is retained in vendor/decode-uri-component, with its MIT license and provenance hashes; only its export syntax was converted to CommonJS. A small vendor/image-size adapter delegates parsing to upstream image-size 2.0.4 while preserving Metro filesystem-path and buffer calls, with the legacy 512 KiB file-header limit. npm workspaces and parent-scoped overrides keep these patched packages compatible with the existing SDK. Keep these workspace directories with the source. Run npm ci --ignore-scripts and npm run test:security. Android export validates the actual Metro integration.

The complete dependency audit reports 44 affected entries (1 low, 43 moderate, no high or critical). Remaining findings involve deepmerge, glob and minimatch and their dependency chains; a planned SDK/tooling update is still needed. The audit is not clean, and no forced SDK downgrade or linter suppression was used.

Original Git mirrors and source hashes are preserved privately. These forward cleanup commits do not remove old payloads from history. Use the reviewed branch tips and keep prior affected copies as evidence.
