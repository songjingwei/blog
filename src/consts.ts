/** 构建时优先用 astro.config 的 site（Cloudflare 可设环境变量 SITE_URL） */
export const SITE_URL =
	(typeof import.meta.env.SITE === 'string' && import.meta.env.SITE) ||
	'https://example.com';

export const SITE_TITLE = '随笔';
export const SITE_DESCRIPTION =
  '手写的文字，留在这片小小的自留地上。';
export const AUTHOR = '我';
