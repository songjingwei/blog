import type { CollectionEntry } from 'astro:content';
import { getCollection } from 'astro:content';

export async function getPublishedPosts() {
	return getCollection('posts', ({ data }) => !data.draft);
}

export function publicationYear(post: CollectionEntry<'posts'>): number {
	return post.data.pubDate.getFullYear();
}

export function groupPostsByYear(
	posts: CollectionEntry<'posts'>[],
): Map<number, CollectionEntry<'posts'>[]> {
	const map = new Map<number, CollectionEntry<'posts'>[]>();
	for (const post of posts) {
		const year = publicationYear(post);
		const bucket = map.get(year) ?? [];
		bucket.push(post);
		map.set(year, bucket);
	}
	return map;
}

