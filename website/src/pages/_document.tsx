import { getCriticalStyleSheets, resetStyles } from "@adbayb/design-system";
import type { DocumentContext } from "next/document";
import Document, { Head, Html, Main, NextScript } from "next/document";

resetStyles();

class WebsiteDocument extends Document {
	public static override async getInitialProps(context: DocumentContext) {
		const initialProps = await Document.getInitialProps(context);

		return {
			...initialProps,
			styles: (
				<>
					{initialProps.styles}
					{getCriticalStyleSheets(initialProps.html).map(({ attributes, content }) => {
						return (
							<style
								{...attributes}
								key={attributes["data-coulis-type"]}
								// oxlint-disable-next-line react/no-danger
								dangerouslySetInnerHTML={{ __html: content }}
							/>
						);
					})}
				</>
			),
		};
	}

	public override render() {
		return (
			<Html lang="en">
				<Head>
					<link
						href={`${process.env.BASE_PATH}/logo.svg`}
						rel="icon"
						type="image/svg+xml"
					/>
				</Head>
				<body>
					<Main />
					<NextScript />
				</body>
			</Html>
		);
	}
}

export default WebsiteDocument;
