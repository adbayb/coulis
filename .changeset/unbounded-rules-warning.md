---
"coulis": minor
---

Warn in development when rules keep being created from values computed at runtime.

A rule is kept for the instance lifetime, so a value computed at runtime (a position, a size taken from data, per-request global styles) adds a rule for each new value: they accumulate in the memory of a server and in the style sheets of a document. A warning is now logged once a property (or the global styles) reaches 100 distinct rules, with the way to create a single rule instead (a custom property). Nothing is checked in production.
