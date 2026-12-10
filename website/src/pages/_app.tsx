import { Box, DesignSystemProvider } from "@adbayb/design-system";
import type { AppProps } from "next/app";
import Head from "next/head";

export default function App({ Component, pageProps }: AppProps) {
	return (
		<>
			<Head>
				<meta
					name="viewport"
					content="width=device-width, initial-scale=1"
				/>
				<meta
					name="description"
					content="Blazing fast and tiny atomic CSS-in-JS runtime, with no build setup."
				/>
			</Head>
			<DesignSystemProvider language="en">
				<Box paddingHorizontal={4}>
					<Box
						as="main"
						display="flex"
						flexDirection="column"
						margin="auto"
						maxWidth="100%"
						paddingVertical={8}
						width="64rem"
					>
						<Component {...pageProps} />
					</Box>
				</Box>
			</DesignSystemProvider>
		</>
	);
}
