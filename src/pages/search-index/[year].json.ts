import type { APIRoute, GetStaticPaths } from 'astro';
import { buildSearchDocuments, type SearchIndexShard } from '../../lib/search';
import {
	getPublishedPosts,
	groupPostsByYear,
	publicationYear,
} from '../../lib/searchPosts';

export const getStaticPaths = (async () => {
	const posts = await getPublishedPosts();
	const byYear = groupPostsByYear(posts);

	return [...byYear.keys()].map((year) => ({
		params: { year: String(year) },
	}));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
	const year = Number(params.year);
	if (!Number.isFinite(year)) {
		return new Response('Not found', { status: 404 });
	}

	const posts = (await getPublishedPosts()).filter(
		(post) => publicationYear(post) === year,
	);
	const payload: SearchIndexShard = {
		year,
		documents: buildSearchDocuments(posts),
	};

	return new Response(JSON.stringify(payload), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};

