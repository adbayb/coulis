/**
 * @file Bundles each browser case as a consumer application does: `process.env.NODE_ENV` is set to
 *   `"production"`, so every library (and React) runs its production build, with its
 *   development-only code removed.
 */
import path from "node:path";
import { build } from "rolldown";

const CASE_NAMES = ["coulis", "emotion", "goober", "styled-components", "stylex"];

void Promise.all(
	CASE_NAMES.map(async (name) => {
		return build({
			input: path.resolve(import.meta.dirname, name, "browser.tsx"),
			output: {
				file: path.resolve(import.meta.dirname, "../../dist", `${name}.js`),
				minify: true,
			},
			platform: "browser",
			transform: { define: { "process.env.NODE_ENV": '"production"' } },
		});
	}),
);
