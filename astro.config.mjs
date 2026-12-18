// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	// Cloudflare Pages 构建环境变量 SITE_URL，例如 https://blog-xxx.pages.dev
	site: process.env.SITE_URL ?? 'https://example.com',
	// ignore：/about 与 /about/ 均可，避免开发环境 404
	trailingSlash: 'ignore',
});
