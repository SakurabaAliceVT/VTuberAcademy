# Nuxt production-build warnings

Updated: 2026-12-11 (JST)

The warnings below are recorded from the successful local Nuxt production builds. They are not suppressed and do not count as a clean warning-free build.

| Warning | Origin | Observed impact | Status |
|---|---|---|---|
| `css.devSourcemap` is deprecated; use `dev.sourcemap.css` | Nuxt 4.7.1's `@nuxt/vite-builder` injects `css.devSourcemap` into client and server Vite configuration; Vite 8.4.2 emits the deprecation warning when that legacy option is present. The application config does not set this option. | Affects the development CSS source-map option only. Production build succeeds; no application runtime failure observed. | Pending Nuxt builder update or a compatible upstream configuration hook. Do not filter the warning or change the framework-owned option locally without a supported override. |
| Rollup removes an unrecognized `/* @__NO_SIDE_EFFECTS__ */` annotation | The warning points at Nuxt's generated server bundle (`node_modules/.cache/nuxt/.nuxt/dist/server/server.mjs`, line 28694 in the observed build). That expression is Vue 3.5.47's `@vue/runtime-dom` `defineSSRCustomElement`, whose package source places the annotation inside parentheses; bundling relocates it to a position Rollup 4.70.2 cannot interpret. | Rollup removes the annotation comment and completes the build. The annotation is tree-shaking metadata for the function expression, not executable code. No runtime failure was observed; no evidence shows the generated function is removed. | Upstream annotation placement/toolchain compatibility. Keep warning visible and recheck after Vue/Rollup updates. |

These observations are from local builds only. They do not establish T31/T32 integration behavior. Recheck warning origin when Nuxt, Vite, or Rollup versions change.
