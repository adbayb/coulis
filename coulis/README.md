<div align="center">
    <img src="https://raw.githubusercontent.com/adbayb/coulis/main/assets/logo.svg" alt="" width="144" height="144" />
    <h1>Coulis</h1>
    <strong>Blazing fast and tiny atomic CSS-in-JS runtime, with no build setup</strong>
	<p><a href="https://adbayb.github.io/coulis/">Website</a></p>
	<p><img src="https://deno.bundlejs.com/?q=coulis&badge" alt="Package size" /></p>
</div>
<br>
<br>

## ✨ Features

`Coulis` is a CSS-in-JS runtime with:

- Atomic CSS: one rule and one class name per property and value pair, reused by every component, so the style sheet grows with the number of distinct values instead of the number of components.
- **No build setup**: styles are created at runtime, so there is no compiler, bundler plugin, or CSS extraction step to configure (see the [examples](#-examples) with Vite, Next.js, and Expo).
- A [typed contract](#why-declare-a-contract): properties, theme tokens, custom shorthands, and states (pseudo-classes, media queries, ...) are declared once, checked by TypeScript, and shared by styles, global styles, and keyframes.
- **Blazing fast runtime**: about 2x faster than Emotion and Goober in the browser, and on par with StyleX, whose styles are compiled at build time (see the [benchmarks](#-benchmarks)).
- A tiny runtime without any dependency (see the [bundle size comparison](#bundle-size)).
- **Framework independent** on the web: it returns plain class names and imports no framework.
- [React Native support](#how-to-use-coulis-with-react-native) through a dedicated entry point sharing the same contract.
- [Server-side rendering](#how-to-implement-server-side-rendering), **including streaming rendering**: the critical styles of a rendered HTML, or every style created so far when the HTML is not available yet.

<br>

## 🤔 Motivation

With the emergence of design systems, style reusability is key. Atomic CSS is a CSS approach that considers each class name as a single CSS rule: the more the same rule is used across different components, the more the atomic rule is reused and the more the CSS filesize is reduced in contrast to other non-atomic approaches. You can find a great talk about this approach [here](https://www.youtube.com/watch?v=tFFn39lLO-U).

In parallel, CSS-in-JS libraries enable (but not only) huge developer experience improvements by integrating transparently into the JavaScript ecosystem and letting a developer share/consume CSS-in-JS dependencies without extra specific CSS bundle steps.

Coulis leverages these two approaches to create a great developer experience while maximizing the reusability of your styles.

<br>

## 🚀 Quickstart

1️⃣ Install

```bash
# Npm
npm install coulis
# Pnpm
pnpm add coulis
# Yarn
yarn add coulis
```

2️⃣ Play ✌️

```tsx
import { createCoulis } from "coulis";

const { createKeyframes, createStyles, setGlobalStyles } = createCoulis({
	properties(theme) {
		return {
			alignItems: true,
			animation: true,
			backgroundColor: theme.colors,
			boxSizing: true,
			color: theme.colors,
			display: ["flex"],
			fontFamily: true,
			fontSize: true,
			height: theme.sizes,
			justifyContent: true,
			margin: theme.spacings,
			marginLeft: theme.spacings,
			marginRight: theme.spacings,
			padding: theme.spacings,
			paddingLeft: theme.spacings,
			paddingRight: theme.spacings,
			transitionProperty(input: ("background-color" | "color")[]) {
				return input.join(",");
			},
			width: theme.sizes,
		};
	},
	shorthands: {
		marginHorizontal: ["marginLeft", "marginRight"],
		paddingHorizontal: ["paddingLeft", "paddingRight"],
	},
	states: {
		hover: "coulis[selector]:hover{coulis[declaration]}",
	},
	theme: {
		colors: {
			neutralDark: "black",
			neutralLight: "white",
			neutralTransparent: "transparent",
		},
		sizes: {
			full: "100%",
		},
		spacings: {
			none: 0,
			small: 4,
			medium: 8,
			large: 12,
		},
	},
});

setGlobalStyles({
	"*,*::before,*::after": {
		boxSizing: "inherit",
	},
	"@import": "url('https://fonts.googleapis.com/css?family=Open+Sans&display=swap')",
	"html": {
		boxSizing: "border-box",
	},
	"html,body": {
		fontFamily: "Open Sans",
		margin: "none",
		padding: "none",
	},
});

const colorAnimation = createKeyframes({
	from: {
		backgroundColor: "neutralLight",
	},
	to: {
		backgroundColor: "neutralDark",
	},
});

export const App = () => {
	return (
		<main
			className={createStyles({
				alignItems: "center",
				animation: `${colorAnimation} 2000ms linear infinite`,
				display: "flex",
				height: "full",
				justifyContent: "center",
				width: "full",
			})}
		>
			<p
				className={createStyles({
					color: {
						base: "neutralDark",
						hover: "neutralLight",
					},
					fontSize: 26,
					marginHorizontal: "medium",
					paddingHorizontal: "large",
					transitionProperty: ["background-color", "color"],
				})}
			>
				Hello 🤗
			</p>
		</main>
	);
};
```

<br>

## 📚 Guides

### Understanding Coulis

#### What makes Coulis fast while preserving a great developer experience (no build setup)?

Build-time CSS-in-JS libraries are fast because a compiler turns styles into static class names, at the cost of a build setup. Runtime libraries need no setup, but usually serialize and hash styles on each render. Coulis keeps the runtime, and makes its hot path cheap:

- **Work done once per value**: each property, state, and value pair resolves to a class name cached in a map. A repeated value costs two lookups (its property, then its value): no serialization, hashing, or rule insertion. The `base` state skips the state lookup.
- **A contract prepared upfront**: state templates are compiled when the instance is created, and each property's CSS name and unit are resolved once, on first use.
- **Atomic rules**: a rule is created on the first use of its property and value pair, then shared by every component (see [why declare a contract](#why-declare-a-contract)).
- **Cheap insertion in the browser**: a new rule is inserted alone and synchronously (`insertRule` for atomic rules, appended text for global ones), without rewriting the style sheet. Styles apply as soon as `createStyles` returns, so layout reads made right after (e.g. in React layout effects) see the styled layout.
- **Hydration without double work**: style sheets rendered on a server list their class names, so the browser skips the rules the page already has.
- **Cached extraction on the server**: serialized style sheets are reused until a rule is added or removed, and `getCriticalStyleSheets` reuses the class names found in the last HTML when it is rendered again.
- **Styles created once**: `createStyles` called in the module scope costs nothing at render (see [optimize rendering time with styles created once](#optimize-rendering-time-with-styles-created-once)).

The developer experience comes from what is not needed:

- **No build setup**: styles are plain function calls, so there is no compiler, bundler plugin, or CSS extraction step, and they work the same in any bundler, test runner, or server.
- **No framework coupling**: the web entry point returns class names and imports no framework, and React Native has [its own entry point](#how-to-use-coulis-with-react-native) over the same contract.
- **No ordering to manage**: conflicting rules are [ordered by Coulis](#how-does-coulis-order-conflicting-rules), whatever the order of class names or calls.
- **Mistakes caught early**: the [contract](#why-declare-a-contract) types every property, value, and state, and a development warning reports [values computed at runtime](#optimize-style-sheet-size-with-custom-properties-for-values-computed-at-runtime) that keep creating rules.

See the [benchmarks](#-benchmarks) for the resulting figures.

#### Why declare a contract?

Every style goes through the contract given to `createCoulis`: the properties it accepts, the values each one takes (theme tokens, a list of values, a function, or any value with `true`), and the states (pseudo-classes, media queries, ...). It is a deliberate constraint:

- **A bounded number of rules**: rules are created per property and value pair, so their number follows the values the contract allows, not the number of components, renders, or requests. A property bound to theme tokens (e.g. `padding: theme.spacings`) creates at most one rule per token, reused by every component.
- **Styles safe to share across requests**: a server instance keeps its rules for every request (see [why rules are shared](#why-are-rules-shared-across-server-requests-by-design)). Values constrained by the contract keep that shared set known in advance: a request can only create rules any other request could have created.
- **A small, scoped API surface**: the contract is the only configuration, declared once per instance. Styles, global styles, and keyframes read it, so there is no theming provider, styled component factory, or per-component setup, and the instance only exposes what the contract declares.
- **Type safety and design consistency**: properties, values, shorthands, and states are typed from the contract, so TypeScript autocompletes tokens and rejects anything outside the design system before it ships.
- **One contract per platform**: the web and React Native entry points share the same contract, so components set the same styles on both.

Open properties (declared with `true`) accept any value, so they are where this guarantee depends on the code: prefer tokens or lists where the design allows it, and keep values computed at runtime out of rules (see [optimize style sheet size](#optimize-style-sheet-size-with-custom-properties-for-values-computed-at-runtime)).

#### How does Coulis order conflicting rules?

Every atomic rule has the same specificity (a single class), so when two rules set the same property, the one inserted last wins. Coulis decides that order for the common conflicts, by inserting each rule into one of five style sheets, rendered in this order:

| Style sheet   | Rules                                                        | Effect                                         |
| ------------- | ------------------------------------------------------------ | ---------------------------------------------- |
| `global`      | Global styles, keyframes, and theme custom properties        | Any class overrides them                       |
| `shorthand`   | CSS shorthand properties (e.g. `margin`, `border`)           | Longhands override them                        |
| `longhand`    | Every other property                                         | They override shorthands                       |
| `atShorthand` | CSS shorthand properties in a state starting with an at-rule | They override base values (e.g. a media query) |
| `atLonghand`  | Every other property in a state starting with an at-rule     | They override everything above                 |

It brings:

- **Predictable styles**: for these conflicts, the result does not depend on the order of class names, calls, or components, so a component renders the same wherever it is used.
- **Flat specificity**: Coulis never raises specificity to settle a conflict (no `!important`, nested selectors, or repeated classes), so every rule stays a single class, easy to override.
- **Shorthands and longhands that combine**: `margin` and `marginLeft` can be set together, the longhand always refines the shorthand.
- **Responsive values that just work**: a value set in a media query state overrides the base one, without raising its specificity.
- **The same order on a server and in the browser**: style sheets are rendered and hydrated in the same order.

For example:

```tsx
createStyles({ margin: 0, marginLeft: 8 }); // `margin-left: 8px` wins over `margin: 0`.
createStyles({ padding: { base: 1, medium: 2 } }); // With a `medium` media query state, it wins when it matches.
```

A custom shorthand mixing CSS shorthands and longhands goes with the shorthands, so it never overrides a longhand set by another class name.

Within a style sheet, rules keep their creation order, which can differ between server instances (it depends on the pages rendered before). Two cases are left to you:

- **Two states that can match at once** with the same specificity (e.g. `:hover` and `:focus`): make the intended one win in the state itself (e.g. `coulis[selector]:focus:focus{coulis[declaration]}`).
- **The same property set by separate calls**: class names from separate calls are not merged, so set each property in a single call.

### Defining styles

#### How to add vendor prefixes?

Coulis outputs only the declarations you write: it ships no list of prefixes to apply automatically. It is deliberate:

- **Bundle size**: a prefix list (and the browser data behind it) would grow the runtime for every application, whatever its targets.
- **Your targets, not a guess**: which prefixes are still needed depends on the browsers an application supports, which only the application knows. A built-in list would either miss some or add dead ones.
- **Explicit in the contract**: a prefixed property is declared like any other, so the contract shows exactly which prefixes are output, and removing one when a browser is dropped is a one-line change.

Declare the prefixed properties and expand them with a shorthand of the same name (a shorthand creates one class name holding all its declarations):

```ts
const { createStyles } = createCoulis({
	properties() {
		return { userSelect: true, WebkitUserSelect: true };
	},
	shorthands: {
		userSelect: ["WebkitUserSelect", "userSelect"], // `userSelect: "none"` outputs `.c1{-webkit-user-select:none;user-select:none;}`
	},
});
```

#### How to update or remove global styles?

`setGlobalStyles` returns a function that removes the rules. Calls with the same input are reference counted: rules are removed once every caller has removed them, so two components setting the same global styles do not remove them from each other.

It suits global styles that exist only while something is rendered:

- **A component's side effect on the page**: a modal locking the page scroll while it is open.
- **A part of the application that unmounts**: the global styles of a route, a lazily loaded feature, or a micro-frontend, removed when it leaves the page.
- **Styles depending on a value that cannot be selected with an attribute**: theme-dependent rules set by nested providers, when no element can carry a `data-theme` attribute for them.

```tsx
const Modal = ({ children }: PropsWithChildren) => {
	useInsertionEffect(() => {
		const removeGlobalStyles = setGlobalStyles({ body: { overflow: "hidden" } });

		return () => {
			removeGlobalStyles(); // The rule is removed once the last open modal has called it.
		};
	}, []);

	return <div role="dialog">{children}</div>;
};
```

Global styles that only switch between a few known values (a theme, a color scheme, a direction) do not need it: set them once, each one selected with an attribute (e.g. `[data-theme="dark"]{...}`), and change the attribute. They stay the same for every render, keep their order, and work the same on a server, where removing a rule does not isolate a request: concurrent renders share the instance and see each other's global rules until they are removed.

```tsx
// Set once, in the module scope: every theme has its rule, the attribute selects one.
setGlobalStyles({
	'[data-theme="dark"]': { backgroundColor: "neutralDark", color: "neutralLight" },
	'[data-theme="light"]': { backgroundColor: "neutralLight", color: "neutralDark" },
});

const Root = ({ children, theme }: PropsWithChildren<{ theme: "dark" | "light" }>) => {
	return <div data-theme={theme}>{children}</div>; // Switching the theme only changes the attribute.
};
```

### How to optimize performance?

#### Optimize style sheet size with custom properties for values computed at runtime

Rules are kept for the instance lifetime and [shared across server requests](#why-are-rules-shared-across-server-requests-by-design), which only stays cheap for styles written in the code. A value computed at runtime (a position, a size taken from data, a color picked by the user, ...) creates a rule for each new value, never released:

- **Memory**: they accumulate for as long as the server runs, and in the style sheets of a document for as long as the page stays open.
- **Response size**: `getStyleSheets` sends them to every page.
- **Privacy**: a value taken from the data of a request ends up in the pages sent to the others.

Set such a value with a [custom property](https://developer.mozilla.org/en-US/docs/Web/CSS/--*) instead: the rule is written once, and the value stays in the element.

```tsx
const className = createStyles({ transform: "translateX(var(--x))" }); // One rule, whatever the value.

const Item = ({ x }: { x: number }) => {
	return (
		<div
			className={className}
			style={{ "--x": `${x}px` } as CSSProperties}
		/>
	);
};
```

The same goes for global styles and keyframes: keep them the same for every render (see [how to switch global styles with an attribute](#how-to-update-or-remove-global-styles)).

Since nothing fails when this is missed (the page looks right, the rules only pile up), Coulis checks it for you: in development, a warning is logged once a property (or the global styles and keyframes) reaches 100 distinct rules, far above what styles written in the code create. Nothing is checked in production, and the check is removed from production bundles.

#### Optimize rendering time with styles created once

`createStyles` can be called during render: class names are cached, so a repeated value only costs cache lookups (its property, then its value) instead of creating a rule. This cost still grows with the number of values and of rendered elements. For styles that do not depend on props or state, call `createStyles` in the module scope: the class names are created once, when the module is evaluated, and a render only reads a string.

```tsx
const itemClassName = createStyles({
	alignItems: "center",
	display: "flex",
	paddingHorizontal: "large",
});

const evenItemClassName = createStyles({ backgroundColor: "neutralLight" });
const oddItemClassName = createStyles({ backgroundColor: "neutralTransparent" });

export const List = ({ items }: { items: string[] }) => {
	return (
		<ul>
			{items.map((item, index) => {
				const backgroundClassName = index % 2 === 0 ? evenItemClassName : oddItemClassName;

				return (
					<li
						key={item}
						className={`${itemClassName} ${backgroundClassName}`}
					>
						{item}
					</li>
				);
			})}
		</ul>
	);
};
```

It brings the rendering time down to the one of a build-time CSS-in-JS library such as [StyleX](https://stylexjs.com), whose compiler leaves static class names in the bundle. Mounting then unmounting a list of 6,000 elements, each setting nine properties (one with a media query state) and alternating between two background colors:

| Styles                                                 |   Time |
| ------------------------------------------------------ | -----: |
| StyleX, styles compiled at build time                  | 4.9 ms |
| Coulis, `createStyles` called once in the module scope | 4.9 ms |
| Coulis, `createStyles` called during render            | 7.4 ms |

Median of three runs in headless Chromium with React production builds. These results are hardware- and runtime-dependent.

A value only known during render keeps its own call, next to the class names created once:

```tsx
<li className={`${itemClassName} ${createStyles({ color })}`}>{item}</li>
```

Rules created in the module scope are part of the instance like any other: `getCriticalStyleSheets(html)` returns them for the pages using their class names.

### Rendering on the server

#### How to implement server-side rendering?

Rendering style sheets on the server prevents FOUC (Flash Of Unstyled Content), where the user briefly sees unstyled content before styles apply in the browser. Coulis provides two methods returning the style sheets to render in the `<head />`, as `{ attributes, content }` objects (`String()` on the result gives the `<style>` tags):

| Method                         | Returns                                                                                        | Use when                                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `getCriticalStyleSheets(html)` | The style sheets a rendered HTML needs: its atomic rules, plus every global rule and keyframes | The rendered HTML is available (e.g. `renderToString`)        |
| `getStyleSheets()`             | Every style sheet generated so far by the instance                                             | The rendered HTML is not available (e.g. streaming rendering) |

With the rendered HTML (critical styles):

```tsx
import { renderToString } from "react-dom/server";
import { App } from "./App"; // Main component entry point (depending on your project specificities).
import { coulis } from "./helpers/coulis"; // Factory instance created via `createCoulis` (see quickstart guide)

export const renderHtml = () => {
	const bodyContent = renderToString(<App />);
	const headContent = String(coulis.getCriticalStyleSheets(bodyContent));

	return `<html>
		<head>
			${headContent}
		</head>
		<body>
			<div id="root">${bodyContent}</div>
		</body>
	</html>`;
};
```

With streaming rendering (here, the Next.js app router), call `getStyleSheets` once the styles are generated:

```tsx
useServerInsertedHTML(() => {
	return getStyleSheets().map(({ attributes, content }) => {
		return (
			<style
				{...attributes}
				key={attributes["data-coulis-type"]}
				dangerouslySetInnerHTML={{ __html: content }}
			/>
		);
	});
});
```

For more server-side integration recipes, the following examples can be checked:

- **React**
    - [Next.js with the app router](https://github.com/adbayb/coulis/tree/main/examples/nextjs-app-router), more specifically, [this snippet](https://github.com/adbayb/coulis/tree/main/examples/nextjs-app-router/src/components/coulis-registry.tsx).
    - [Next.js with the pages router](https://github.com/adbayb/coulis/tree/main/examples/nextjs-pages-router), more specifically, [this snippet](https://github.com/adbayb/coulis/tree/main/examples/nextjs-pages-router/src/pages/_document.tsx).
    - [Vite.js with server-side rendering](https://github.com/adbayb/coulis/tree/main/examples/vite-ssr-react), more specifically, [this snippet](https://github.com/adbayb/coulis/tree/main/examples/vite-ssr-react/src/entry-server.tsx).
- **Other frameworks** (Angular, Vue, ...)
    - Welcome to any contribution.

#### Why are rules shared across server requests by design?

By design, an instance keeps every rule it creates and shares them across requests, instead of scoping them per request. It is what makes a server render fast (a style already seen costs a lookup), and it is safe as long as styles are written in the code:

- **Bounded**: their number follows the values the [contract](#why-declare-a-contract) allows, not the traffic.
- **Harmless**: an atomic rule only applies to the elements carrying its class name, so a rule created for another page changes nothing in the current one.
- **Small responses**: `getCriticalStyleSheets` only keeps the atomic rules of the given HTML, whatever the other requests created. `getStyleSheets` sends the rules created so far, as a style sheet built ahead of time would: bounded too, as long as [values computed at runtime](#optimize-style-sheet-size-with-custom-properties-for-values-computed-at-runtime) do not create rules.

Scoping rules per request would not be safe: styles created in the module scope, or by a module loaded lazily during a request, exist once per instance, so a request starting from an empty scope would miss them without any error.

Rules are kept in their creation order, which depends on the pages rendered before: see [how Coulis orders conflicting rules](#how-does-coulis-order-conflicting-rules) for the cases where it matters.

### Rendering on React Native

#### How to use Coulis with React Native?

Import from the dedicated entry point:

```ts
import { createCoulis } from "coulis/react-native";
```

The API is identical to the web adapter with the following differences:

| Method                                     | Web                                           | React Native                                       |
| ------------------------------------------ | --------------------------------------------- | -------------------------------------------------- |
| `createStyles`                             | Returns a CSS class name string               | Returns a style object (`Record<string, unknown>`) |
| `createKeyframes`                          | Injects `@keyframes` rule, returns class name | ⚠️ Not supported — logs a warning and returns `{}` |
| `setGlobalStyles`                          | Injects global CSS rules                      | ⚠️ Not supported — logs a warning and does nothing |
| `getStyleSheets`, `getCriticalStyleSheets` | Return style sheets to render (for SSR)       | ⚠️ Not supported — logs a warning and returns `[]` |

Theme values are passed as-is (raw values, not CSS custom properties).

<br>

## 📊 Benchmarks

### Runtime performance

Median of three runs of `pnpm --filter @coulis/benchmark benchmark`, rendering a 1,000-row React table with React production builds (each library runs in a page of its own in the browser, and in a process of its own on the server). Higher throughput is better; dynamic styles are created during each render, except for StyleX whose styles are compiled at build time (one per value, selected during render with `props`). The server case renders to a string, extracts its styles (critical styles for Coulis with `getCriticalStyleSheets(html)` and for Emotion with `extractCritical`; none for StyleX, whose styles are a build-time style sheet), and encodes the response (the styles, then the HTML) as a server does to send it: every library then bears the cost of putting the rendered HTML together, instead of only the ones reading it to extract their styles.

| Runtime         | Coulis |           Emotion |            Goober | styled-components |              StyleX |
| --------------- | -----: | ----------------: | ----------------: | ----------------: | ------------------: |
| Browser (ops/s) |  1,828 | 825 (2.2x slower) | 864 (2.1x slower) | 627 (2.9x slower) | 1,711 (1.1x slower) |
| Server (ops/s)  |  1,160 | 596 (1.9x slower) | 905 (1.3x slower) | 259 (4.5x slower) | 1,095 (1.1x slower) |

These results are hardware- and runtime-dependent.

### Bundle size

Minified, tree-shaken browser ESM bundles measured with esbuild 0.28.2 (`bundle: true`, `minify: true`, `target: "es2020"`) and Node.js gzip at level 9, with `process.env.NODE_ENV` set to `"production"` and React/React DOM excluded. Sizes include bundled dependencies and use decimal kB (1 kB = 1,000 bytes).

| Library                     | Version   | Minified + gzip |
| --------------------------- | --------- | --------------: |
| Coulis                      | workspace |         2.60 kB |
| Emotion (`@emotion/css`)    | 11.13.5   |         6.28 kB |
| Goober                      | 2.1.19    |         1.11 kB |
| styled-components           | 6.6.0     |        10.99 kB |
| StyleX (`@stylexjs/stylex`) | 0.19.2    |         0.85 kB |

Each bundle re-exports `createCoulis` (Coulis), `css` (Emotion and Goober), `styled` (styled-components), or `props` (StyleX, whose compiled styles ship in a separate style sheet). Coulis includes its web factory's styling and style sheet APIs; these libraries have different feature sets. Application bundles vary with imports, bundler settings, and library versions.

<br>

## 🔭 Examples

Working integrations are available in the [`examples/`](https://github.com/adbayb/coulis/tree/main/examples) directory:

| Example                                                                                        | Description                         |
| ---------------------------------------------------------------------------------------------- | ----------------------------------- |
| [vite-csr-react](https://github.com/adbayb/coulis/tree/main/examples/vite-csr-react)           | Vite + React, client-side rendering |
| [vite-ssr-react](https://github.com/adbayb/coulis/tree/main/examples/vite-ssr-react)           | Vite + React, server-side rendering |
| [nextjs-app-router](https://github.com/adbayb/coulis/tree/main/examples/nextjs-app-router)     | Next.js with the App Router         |
| [nextjs-pages-router](https://github.com/adbayb/coulis/tree/main/examples/nextjs-pages-router) | Next.js with the Pages Router       |
| [expo](https://github.com/adbayb/coulis/tree/main/examples/expo)                               | React Native via Expo               |

<br>
