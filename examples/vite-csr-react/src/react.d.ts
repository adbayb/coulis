/**
 * @file Allows custom properties in the `style` attribute (e.g. `style={{ "--offset": "10px" }}`),
 *   which React types don't declare.
 */
// oxlint-disable typescript/consistent-type-definitions, typescript/consistent-indexed-object-style -- Only an interface with an index signature merges with the React declaration.

declare module "react" {
	interface CSSProperties {
		[name: `--${string}`]: number | string;
	}
}

// Makes this file a module, so that `declare module "react"` augments React types instead of replacing them.
export {};
