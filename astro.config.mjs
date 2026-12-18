// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://example.com',
	// ignore：/about 与 /about/ 均可，避免开发环境 404
	trailingSlash: 'ignore',
});
