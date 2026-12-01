import config from "@adbayb/stack/oxlint";

export default {
	...config,
	overrides: [
		...config.overrides,
		{
			/* Next.js requires default exports for pages. */
			files: ["website/src/pages/**"],
			rules: { "import/no-default-export": "off" },
		},
	],
};
