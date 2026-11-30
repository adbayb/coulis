---
"coulis": minor
---

Add `createScope` to keep the styles of a server request apart.

An instance lives as long as its server and keeps every rule it creates. With styles depending on the request (values computed from data, per-page global rules), a long-running server accumulated rules without limit, `getStyleSheets` sent all of them to every page, and renders running at the same time (concurrent streaming) saw each other's global rules.

- `createScope()` returns a scope: an instance with the same methods, layered over the main one. The atomic rules, global rules, and keyframes created through it are kept in the scope only and released with it; its style sheets hold the rules of the main instance, then its own.
- In the browser (one document, so nothing to scope) and on React Native, `createScope()` returns the instance itself: the same component code runs everywhere.
- Styles created without a scope behave as before, at the same speed.
- Bundle size: +147 bytes (minified + gzip).
