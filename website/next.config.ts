import type { NextConfig } from "next";

/* GitHub Pages serves the project site under the repository name. */
const BASE_PATH = process.env.NODE_ENV === "production" ? "/coulis" : "";

const nextConfig: NextConfig = {
	basePath: BASE_PATH,
	distDir: "dist",
	env: { BASE_PATH },
	output: "export",
	reactStrictMode: true,
	trailingSlash: true,
};

export default nextConfig;
