/**
 * @file Bundles each browser case as a consumer application does: `process.env.NODE_ENV` is set to
 *   `"production"`, so every library (and React) runs its production build, with its
 *   development-only code removed.
 */
import path from "node:path";
import { buildSync } from "esbuild";

const CASE_NAMES = ["coulis", "emotion", "goober", "styled-components", "stylex"];

buildSync({
	bundle: true,
	define: { "process.env.NODE_ENV": '"production"' },
	entryPoints: Object.fromEntries(
		CASE_NAMES.map((name) => {
			return [name, path.resolve(import.meta.dirname, name, "browser.tsx")];
		}),
	),
	format: "iife",
	minify: true,
	outdir: path.resolve(import.meta.dirname, "../../dist"),
	target: "es2020",
});
