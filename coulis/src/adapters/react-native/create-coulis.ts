import { isObject } from "../../core/entities/primitive";
import type { RecordLike } from "../../core/entities/primitive";
import { resolvePropertyValue } from "../../core/entities/style";
import type { CreateCoulis } from "../../core/ports/create-coulis";
import { createUnsupportedLogger } from "./helpers";
import { transformDimension } from "./transformers/dimension";

type CreateCoulisOutput = Record<string, unknown>;

type Generic = {
	Input: { WithCSSVariables: false };
	Output: CreateCoulisOutput;
};

/**
 * The methods of an instance, with inputs as plain records: the contract types (too complex to name
 * here) are checked against the ones `createCoulis` returns.
 */
type Instance = {
	createKeyframes: () => CreateCoulisOutput;
	createScope: () => Instance;
	createStyles: (input: RecordLike) => CreateCoulisOutput;
	getContract: () => { propertyNames: never[] };
	getCriticalStyleSheets: () => never[];
	getStyleSheets: () => never[];
	setGlobalStyles: () => () => void;
};

/**
 * Creates a React Native instance that resolves styles to native values and dimensions.
 *
 * @param contract - Style properties, theme, states, and shorthand definitions.
 * @returns React Native styling methods for the configured contract.
 */
export const createCoulis: CreateCoulis<Generic> = (contract) => {
	const unsupportedLogger = createUnsupportedLogger();

	const properties = contract.properties(
		contract.theme as Parameters<typeof contract.properties>[0],
	);

	const shorthands = (contract.shorthands ?? {}) as NonNullable<typeof contract.shorthands>;
	const stylesCache = new Map<string, CreateCoulisOutput>();

	const getStyleValue = (name: string, value: unknown) => {
		let baseValue = value;

		if (isObject(value)) {
			unsupportedLogger.warn("States are not supported, ignoring non-base values.");
			baseValue = value.base;
		}

		return transformDimension(
			resolvePropertyValue(properties[name as keyof typeof properties], baseValue),
		);
	};

	const instance: Instance = {
		createKeyframes() {
			unsupportedLogger.warnUnsupportedMethod("createKeyframes");

			return {};
		},
		createScope() {
			// Styles are plain objects: there is nothing to scope.
			return instance;
		},
		createStyles(input) {
			const cacheKey = JSON.stringify(input);
			const cachedStyles = stylesCache.get(cacheKey);

			if (cachedStyles) {
				// Return a copy so callers cannot mutate the object stored in the cache.
				return { ...cachedStyles };
			}

			const styles: CreateCoulisOutput = {};

			for (const propertyName of Object.keys(input)) {
				const value = input[propertyName];

				const expandedPropertyNames = (shorthands[propertyName] ?? [
					propertyName,
				]) as string[];

				for (const expandedPropertyName of expandedPropertyNames) {
					styles[expandedPropertyName] = getStyleValue(expandedPropertyName, value);
				}
			}

			stylesCache.set(cacheKey, styles);

			// Return a copy so callers cannot mutate the object stored in the cache.
			return { ...styles };
		},
		getContract() {
			return {
				propertyNames: [
					...Object.keys(shorthands),
					...Object.keys(properties),
				] as ReturnType<typeof this.getContract>["propertyNames"],
			};
		},
		getCriticalStyleSheets() {
			unsupportedLogger.warnUnsupportedMethod("getCriticalStyleSheets");

			return [];
		},
		getStyleSheets() {
			unsupportedLogger.warnUnsupportedMethod("getStyleSheets");

			return [];
		},
		setGlobalStyles() {
			unsupportedLogger.warnUnsupportedMethod("setGlobalStyles");

			return () => {
				// Nothing to remove.
			};
		},
	};

	return instance;
};
