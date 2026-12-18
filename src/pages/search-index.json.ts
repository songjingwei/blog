import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildSearchDocuments } from '../lib/search';

export const GET: APIRoute = async () => {
	const posts = await getCollection('posts', ({ data }) => !data.draft);
	const documents = buildSearchDocuments(posts);

	return new Response(JSON.stringify(documents), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};

