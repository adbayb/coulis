import type { CSSProperties, PropsWithChildren, ReactNode } from "react";
import { useEffect, useState } from "react";
import { createKeyframes, createStyles, setGlobalStyles } from "./helpers/coulis";

setGlobalStyles({
	"*,*::before,*::after": {
		boxSizing: "inherit",
	},
	".globalClass": {
		borderRadius: "large",
	},
	"@font-face": {
		fontFamily: "'AliasedHelvetica'",
		src: "local(Helvetica)",
	},
	"@import": "url('https://fonts.googleapis.com/css?family=Open+Sans&display=swap')",
	"html": {
		boxSizing: "border-box",
	},
	"html,body": {
		fontFamily: "Open Sans, AliasedHelvetica",
		margin: 0,
		padding: 0,
	},
});

const animationName = createKeyframes({
	50: {
		marginHorizontal: 1.5,
		marginVertical: 1.5,
		transform: "scale(1.5)",
	},
	from: {
		marginHorizontal: 0,
		marginVertical: 0,
		transform: "scale(1)",
	},
	to: {
		marginHorizontal: 0,
		marginVertical: 0,
		transform: "scale(1)",
	},
});

// Created once: the offset changes on every render, so it is set with a custom property instead of creating a rule per value.
const movingBoxClassName = createStyles({
	backgroundColor: "surfacePrimary",
	borderRadius: "medium",
	height: 50,
	transform: "translateX(var(--offset))",
	width: 50,
});

const App = () => {
	const [counter, setCounter] = useState(0);

	useEffect(() => {
		const id = setInterval(() => {
			setCounter((value) => {
				return value + 1;
			});
		}, 1000);

		return () => {
			clearInterval(id);
		};
	});

	return (
		<Layout>
			<Example title="With global styles">
				<p className="globalClass">{TEXT}</p>
			</Example>
			<Example title="With static styles">
				<p
					className={createStyles({
						backgroundColor: "surfacePrimary",
						borderRadius: "large",
						color: {
							base: "neutralLight",
							hover: "neutralDark",
						},
						colorScheme: {
							base: "white",
							hover: "black",
						},
						fontSize: "body",
						fontWeight: "body",
						padding: 1,
						transitionProperty: {
							base: ["color", "background-color"],
							hover: ["color"],
						},
					})}
				>
					{TEXT}
				</p>
			</Example>
			<Example title="With dynamic styles">
				<p
					className={createStyles({
						color: counter % 2 === 0 ? "surfacePrimary" : "surfaceSecondary",
					})}
				>
					{TEXT}
				</p>
			</Example>
			<Example title="With values computed at runtime">
				<div
					className={movingBoxClassName}
					style={{ "--offset": `${(counter % 10) * 10}px` } as CSSProperties}
				/>
			</Example>
			<Example title="With contextual styles">
				<p
					className={createStyles({
						backgroundColor: {
							base: "surfacePrimary",
							medium: "surfaceSecondary",
							smallWithHover: "neutralLight",
						},
					})}
				>
					Resize and/or hover to test
				</p>
			</Example>
			<Example title="With custom properties">
				<p
					className={createStyles({
						// TODO: why border is not displayed? Add default borderWidth if not defined?
						borderRadius: "small",
						borderStyle: "solid",
					})}
				>
					{TEXT}
				</p>
			</Example>
			<Example title="With keyframes">
				<div
					className={createStyles({
						animation: `${animationName} 2000ms linear infinite`,
						backgroundColor: "surfacePrimary",
						borderRadius: "medium",
						height: 50,
						marginHorizontal: 1.5,
						width: 50,
					})}
				/>
			</Example>
		</Layout>
	);
};

const TEXT =
	"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

type ExampleProps = {
	readonly children: ReactNode;
	readonly title: string;
};

const Example = ({ children, title }: ExampleProps) => {
	return (
		<section>
			<h3>{title}</h3>
			<div>{children}</div>
		</section>
	);
};

const Layout = ({ children }: PropsWithChildren) => {
	return (
		<main
			className={createStyles({
				display: "flex",
				flexDirection: "column",
				gap: 16,
				paddingHorizontal: 1.5,
				paddingVertical: 1.5,
			})}
		>
			{children}
		</main>
	);
};

export default App;
