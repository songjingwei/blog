import type { APIRoute } from 'astro';
import { buildSearchManifest } from '../lib/search';
import { getPublishedPosts, groupPostsByYear } from '../lib/searchPosts';

export const GET: APIRoute = async () => {
	const posts = await getPublishedPosts();
	const byYear = groupPostsByYear(posts);
	const shards = [...byYear.entries()].map(([year, items]) => ({
		year,
		count: items.length,
	}));
	const manifest = buildSearchManifest(shards);

	return new Response(JSON.stringify(manifest), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};

