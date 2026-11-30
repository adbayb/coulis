export const IS_BROWSER_ENVIRONMENT = typeof window !== "undefined";

/**
 * Style sheets are rendered in this order so that the more precise rules take precedence over the
 * less precise ones: global (e.g. `div { background-color }`) < shorthand (e.g. `background`) <
 * longhand (e.g. `background-color`) < conditional shorthand (e.g. `@media { background }`) <
 * conditional longhand (e.g. `@media { background-color }`).
 */
export const STYLE_TYPES = [
	"global",
	"shorthand",
	"longhand",
	"atShorthand",
	"atLonghand",
] as const;

export type ClassName = string;
export type Rule = string;

export type StyleSheet = {
	/** Whether the sheet holds a rule for a given class name. */
	hasRule: (className: ClassName) => boolean;
	/** Removes a rule. Only supported for the `global` sheet: atomic rules are never removed. */
	removeRule: (className: ClassName, rule: Rule) => void;
	/**
	 * Returns the comma-separated class names (`cache`) and CSS text (`content`) of the rules
	 * inserted by this runtime (rules hydrated from server metadata are excluded).
	 *
	 * @param usedClassNames - If set, only keeps the rules of these class names (critical styles).
	 *   Ignored by the `global` sheet, whose rules are always kept. Not to change once given: its
	 *   serialization is reused when given again.
	 */
	serialize: (usedClassNames?: Set<ClassName>) => SerializedRules;
	/** Inserts a rule unless its class name is already in the sheet. */
	setRule: (className: ClassName, createRule: (className: ClassName) => Rule) => void;
};

export type StyleType = (typeof STYLE_TYPES)[number];

type CoulisStyleElement = HTMLStyleElement & {
	/**
	 * Rules of the element (an empty rule for a hydrated class name), shared by every instance
	 * targeting it so that a rule is never inserted twice.
	 */
	coulisRules?: Map<ClassName, Rule>;
};

type SerializedRules = {
	cache: string;
	content: string;
};

/**
 * Creates a style sheet of a given type: a `<style>` element in the browser, an in-memory one on
 * the server.
 *
 * Global rules are few, may group several rules (`a{}b{}`), may start with `@import`, and can be
 * removed: they are kept as text. Atomic rules are always a single rule each and are never removed:
 * they go through the CSSOM (`insertRule` parses only the new rule, whereas appending text
 * re-parses the whole sheet).
 *
 * Rules are inserted synchronously so that styles apply as soon as `createStyles` returns: layout
 * reads made right after (for example, in React layout effects) see the styled layout.
 *
 * A sheet can be layered over a parent one (see `createScope`): it only holds the rules its parent
 * does not have, and it serializes the rules of both, the parent ones first.
 *
 * @param type - The style type.
 * @param parent - The sheet this one is layered over, if any.
 * @returns The style sheet.
 */
export const createStyleSheet = (type: StyleType, parent?: StyleSheet): StyleSheet => {
	let element: CoulisStyleElement | undefined;
	let ruleByClassName = new Map<ClassName, Rule>();
	// Serializations reused until a rule is inserted or removed: the one of every rule, and the one of the last used class names.
	let serializedRules: SerializedRules | undefined;
	let serializedUsedRules: SerializedRules | undefined;
	let serializedUsedClassNames: Set<ClassName> | undefined;

	if (IS_BROWSER_ENVIRONMENT) {
		// `appendChild` returns the appended element (unlike `append`), keeping the code short.
		element =
			document.querySelector<CoulisStyleElement>(`style[data-coulis-type="${type}"]`) ??
			// oxlint-disable-next-line unicorn/prefer-dom-node-append
			document.head.appendChild(document.createElement("style"));

		element.dataset.coulisType = type;

		element.coulisRules ??= new Map(
			element.dataset.coulisCache?.split(",").map((className) => {
				return [className, ""];
			}),
		);

		ruleByClassName = element.coulisRules;
	}

	const serialize: StyleSheet["serialize"] = (usedClassNames) => {
		const keptClassNames = type === "global" ? undefined : usedClassNames;

		const reusedRules = keptClassNames
			? keptClassNames === serializedUsedClassNames && serializedUsedRules
			: serializedRules;

		if (reusedRules) {
			return reusedRules;
		}

		let cache = "";
		let content = "";

		for (const [className, rule] of ruleByClassName) {
			if (rule && (!keptClassNames || keptClassNames.has(className))) {
				cache += cache ? `,${className}` : className;
				content += rule;
			}
		}

		const output = { cache, content };

		// An element shares its rules with other instances, which change them without notice: only in-memory rules are reused.
		if (!element && keptClassNames) {
			serializedUsedRules = output;
			serializedUsedClassNames = keptClassNames;
		} else if (!element) {
			serializedRules = output;
		}

		return output;
	};

	return {
		hasRule(className) {
			return ruleByClassName.has(className);
		},
		removeRule(className, rule) {
			ruleByClassName.delete(className);
			serializedRules = undefined;
			serializedUsedRules = undefined;

			if (element) {
				// Hydrated and client-inserted global rules share the same serialization.
				element.textContent = element.textContent.replace(serializeRule(rule), "");
			}
		},
		serialize: parent
			? (usedClassNames) => {
					// The rules of the parent first, then the ones of the sheet.
					const parentRules = parent.serialize(usedClassNames);
					const rules = serialize(usedClassNames);

					return {
						cache:
							parentRules.cache && rules.cache
								? `${parentRules.cache},${rules.cache}`
								: parentRules.cache || rules.cache,
						content: parentRules.content + rules.content,
					};
				}
			: serialize,
		setRule(className, createRule) {
			if (ruleByClassName.has(className) || parent?.hasRule(className)) {
				return;
			}

			let rule = createRule(className);

			if (!element || type === "global") {
				rule = serializeRule(rule);
				/**
				 * `insertAdjacentText` is the most performant API for appending text.
				 *
				 * @see {@link https://esbench.com/bench/680c1080545f8900a4de2ce6 Benchmark}
				 */
				// oxlint-disable-next-line unicorn/prefer-modern-dom-apis
				element?.insertAdjacentText("beforeend", rule);
			} else {
				const { sheet } = element;

				try {
					sheet?.insertRule(rule, sheet.cssRules.length);
				} catch {
					// Invalid or unsupported rules (e.g. a vendor-specific selector) are ignored, as browsers do when parsing text.
				}
			}

			ruleByClassName.set(className, rule);
			serializedRules = undefined;
			serializedUsedRules = undefined;
		},
	};
};

/**
 * Picks the style type of an atomic rule from the `STYLE_TYPES` order: (at-)shorthand types precede
 * (at-)longhand ones.
 *
 * @param isCSSShorthand - Whether the rule sets a CSS shorthand property.
 * @param isAtRule - Whether the rule is an at-rule.
 * @returns The style type.
 */
export const getStyleType = (isCSSShorthand: boolean, isAtRule: boolean): StyleType => {
	return STYLE_TYPES[(isAtRule ? 3 : 1) + Number(!isCSSShorthand)] as StyleType;
};

/**
 * Serializes a rule as text: `</` is escaped so the CSS text cannot close its `<style>` element.
 * Any other `<` is kept: escaped, it would no longer be a comparison in range queries (e.g. `@media
 * (width < 600px)`).
 *
 * @param rule - The rule to serialize.
 * @returns The serialized rule.
 */
const serializeRule = (rule: string) => {
	return rule.replaceAll("</", String.raw`\3C /`);
};
