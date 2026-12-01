import {
	Badge,
	Box,
	Card,
	Code,
	CodeBlock,
	Feature,
	Grid,
	Link,
	Marker,
	Section,
	Stack,
	Steps,
} from "@adbayb/design-system";
import type { PageConfig } from "next";
import Head from "next/head";

const REPOSITORY_URL = "https://github.com/adbayb/coulis";

const QUICK_LINKS = [
	{ label: "Documentation", href: `${REPOSITORY_URL}#readme`, icon: "book" },
	{ label: "Examples", href: `${REPOSITORY_URL}/tree/main/examples`, icon: "code" },
	{ label: "GitHub", href: REPOSITORY_URL, icon: "github" },
	{ label: "Changelog", href: `${REPOSITORY_URL}/releases`, icon: "sparkle" },
] as const;

const GUIDES = [
	{
		label: "Server-side rendering",
		description: "Inline the critical styles of a rendered HTML, including with streaming.",
		href: `${REPOSITORY_URL}/tree/main/coulis#how-to-implement-server-side-rendering`,
	},
	{
		label: "React Native",
		description: "Share the same contract through the dedicated React Native entry point.",
		href: `${REPOSITORY_URL}/tree/main/coulis#how-to-use-coulis-with-react-native`,
	},
	{
		label: "Performance tips",
		description: "Keep the style sheet small and create styles once, out of renders.",
		href: `${REPOSITORY_URL}/tree/main/coulis#optimizing-performance`,
	},
] as const;

const INDEPENDENT_BENCHMARK_URL = "https://jantimon.github.io/css-in-js-bench/";

const BENCHMARKS = [
	{ label: "Browser", comparison: "2.2x faster than Emotion", value: "1,815 ops/s" },
	{ label: "Server", comparison: "1.9x faster than Emotion", value: "1,130 ops/s" },
	{ label: "Bundle size", comparison: "Minified + gzip, no dependency", value: "2.61 kB" },
] as const;

/* The page is static: ship no React runtime and keep the code block copy buttons working with a tiny script. */
export const config: Pick<PageConfig, "maxDuration" | "unstable_runtimeJS"> = {
	unstable_runtimeJS: false,
};

const COPY_SCRIPT = `document.addEventListener("click",function(e){var b=e.target.closest("figure button");if(!b)return;var c=b.closest("figure").querySelector("pre");if(c&&navigator.clipboard)navigator.clipboard.writeText(c.textContent).catch(function(){})});`;

const USAGE_CODE = `import { createCoulis } from "coulis";

const { createStyles } = createCoulis({
	properties(theme) {
		return { color: theme.colors, padding: theme.spacings };
	},
	states: {
		hover: "coulis[selector]:hover{coulis[declaration]}",
	},
	theme: {
		colors: { ink: "#1c144e", sauce: "#ce3e00" },
		spacings: { small: 4, medium: 8 },
	},
});

const className = createStyles({
	color: { base: "ink", hover: "sauce" },
	padding: "medium",
});`;

export default function HomePage() {
	return (
		<>
			<Head>
				<title>Coulis — Blazing fast and tiny atomic CSS-in-JS</title>
				<script
					// oxlint-disable-next-line react/no-danger
					dangerouslySetInnerHTML={{ __html: COPY_SCRIPT }}
				/>
			</Head>
			<Box
				display="flex"
				flexDirection="column"
				width="100%"
			>
				<Box
					as="header"
					alignItems="center"
					display="flex"
					flexWrap="wrap"
					gap={{ base: 8, large: 12 }}
					paddingBottom={{ base: 10, medium: 14 }}
					paddingTop={{ base: 2, medium: 10 }}
				>
					<Box
						alignItems="center"
						backgroundColor="backgroundSecondary"
						borderRadius="3xl"
						display="flex"
						height={{ base: 120, medium: 190 }}
						justifyContent="center"
						width={{ base: 120, medium: 190 }}
					>
						<img
							alt=""
							height={144}
							src={`${process.env.BASE_PATH}/logo.svg`}
							style={{ height: "auto", width: "76%" }}
							width={144}
						/>
					</Box>
					<Box
						display="flex"
						flexBasis={{ base: "100%", medium: 320 }}
						flexDirection="column"
						flexGrow={1}
						flexShrink={1}
						minWidth={0}
					>
						<Box
							as="h1"
							color="foregroundPrimary"
							fontSize={{ base: "4xl", medium: "5xl" }}
							fontWeight="extrabold"
							lineHeight="none"
							unsafe_style={{ letterSpacing: "-0.055em" }}
						>
							Coulis
						</Box>
						<Box
							as="p"
							color="foregroundSecondary"
							fontSize={{ base: "xl", medium: "2xl" }}
							fontWeight="medium"
							lineHeight="tight"
							marginTop={4}
						>
							Blazing fast and tiny <Marker>atomic CSS-in-JS</Marker>.
						</Box>
						<Box
							as="p"
							color="foregroundSecondary"
							fontSize="base"
							lineHeight="normal"
							marginTop={3}
							maxWidth={650}
						>
							A typed CSS-in-JS runtime that generates one reusable class per property
							and value pair, with no compiler, bundler plugin, or extraction step to
							set up.
						</Box>
						<Box
							display="flex"
							flexWrap="wrap"
							gap={2}
							marginTop={6}
						>
							<Badge
								icon="heart"
								variant="accent"
							>
								Open Source
							</Badge>
							<Badge
								icon="star"
								variant="accent"
							>
								MIT License
							</Badge>
							<Badge
								icon="box"
								variant="note"
							>
								No dependency
							</Badge>
						</Box>
					</Box>
					<Box
						borderColor="borderSecondary"
						borderLeftStyle={{ base: "none", large: "solid" }}
						borderLeftWidth={1}
						borderTopStyle={{ base: "solid", large: "none" }}
						borderTopWidth={1}
						flexBasis={{ base: "100%", large: "auto" }}
						flexGrow={0}
						flexShrink={0}
						paddingLeft={{ base: "none", large: 9 }}
						paddingTop={{ base: 6, large: "none" }}
					>
						<Box
							as="h2"
							color="foregroundPrimary"
							fontSize="base"
							fontWeight="semibold"
							lineHeight="tight"
							marginBottom={4}
						>
							Quick links
						</Box>
						<Stack
							alignItems="stretch"
							gap={2}
							orientation="vertical"
						>
							{QUICK_LINKS.map((link) => {
								return (
									<Link
										key={link.label}
										href={link.href}
										icon={link.icon}
									>
										{link.label}
									</Link>
								);
							})}
						</Stack>
					</Box>
				</Box>
				<Section
					title="Why Coulis?"
					description="Styles stay in JavaScript, typed against your design tokens, and ship as atomic CSS reused by every component."
					icon="sparkle"
				>
					<Grid
						gap={6}
						minColumnWidth="12rem"
					>
						<Feature
							title="Atomic CSS"
							icon="grid"
						>
							One rule per property and value, so the style sheet grows with distinct
							values, not components.
						</Feature>
						<Feature
							title="No build setup"
							icon="bolt"
						>
							Styles are created at runtime: works with Vite, Next.js, and Expo as is.
						</Feature>
						<Feature
							title="Typed contract"
							icon="check"
						>
							Properties, tokens, shorthands, and states are declared once, checked by
							TypeScript, and shared by styles, global styles, and keyframes.
						</Feature>
						<Feature
							title="Everywhere"
							icon="droplet"
						>
							Framework independent on the web, React Native support, and streaming
							SSR.
						</Feature>
					</Grid>
				</Section>
				<Section
					title="Benchmarks"
					description="Rendering a 1,000-row React table, median of three runs. Results depend on hardware and runtime."
					icon="bolt"
				>
					<Grid
						gap={6}
						minColumnWidth="14rem"
					>
						{BENCHMARKS.map((benchmark) => {
							return (
								<Card
									key={benchmark.label}
									label={benchmark.label}
									title={benchmark.value}
								>
									{benchmark.comparison}
								</Card>
							);
						})}
					</Grid>
					<Box
						alignItems="flex-start"
						display="flex"
						flexDirection="column"
						gap={2}
						marginTop={8}
					>
						<Box
							as="p"
							color="foregroundSecondary"
							fontSize="base"
							lineHeight="normal"
						>
							In an independent comparison of 24 styling approaches, Coulis ranks
							first for client hydration and cold mount, and second for interaction
							updates.
						</Box>
						<Link
							href={INDEPENDENT_BENCHMARK_URL}
							icon="bolt"
						>
							See the CSS-in-JS benchmark
						</Link>
					</Box>
				</Section>
				<Section
					title="Quick Start"
					description="Install Coulis with your favorite package manager, declare a contract, and style."
					icon="code"
				>
					<CodeBlock
						title="# pnpm"
						code="pnpm add coulis"
					/>
					<Steps
						items={[
							{
								title: "Install the package",
								description: "Run the command above with your package manager.",
							},
							{
								title: "Declare a contract",
								description: (
									<>
										Call <Code>createCoulis</Code> with your properties, theme,
										and states.
									</>
								),
							},
							{
								title: "Style",
								description: (
									<>
										Pass the class names returned by <Code>createStyles</Code>{" "}
										to any element.
									</>
								),
							},
						]}
						marginTop={10}
					/>
					<Box marginTop={10}>
						<CodeBlock
							title="styles.ts"
							code={USAGE_CODE}
						/>
					</Box>
				</Section>
				<Section
					title="Guides"
					description="Go further with server rendering, React Native, and performance."
					icon="book"
				>
					<Grid
						gap={6}
						minColumnWidth="14rem"
					>
						{GUIDES.map((guide) => {
							return (
								<Box
									key={guide.label}
									alignItems="flex-start"
									display="flex"
									flexDirection="column"
									gap={2}
								>
									<Link
										href={guide.href}
										icon="book"
									>
										{guide.label}
									</Link>
									<Box
										as="p"
										color="foregroundSecondary"
										fontSize="sm"
										lineHeight="normal"
									>
										{guide.description}
									</Box>
								</Box>
							);
						})}
					</Grid>
				</Section>
			</Box>
		</>
	);
}
