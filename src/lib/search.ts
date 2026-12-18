import type { CollectionEntry } from 'astro:content';
import { markdownToPlainText } from './markdownToPlainText';

export type SearchDocument = {
	id: string;
	title: string;
	description: string;
	tags: string[];
	keywords: string[];
	url: string;
	pubDate: string;
	/** 正文纯文本（仅此一份，匹配字段在客户端拼接） */
	body: string;
};

export type SearchIndexManifest = {
	version: 1;
	shards: SearchIndexShardRef[];
};

export type SearchIndexShardRef = {
	year: number;
	url: string;
	count: number;
};

export type SearchIndexShard = {
	year: number;
	documents: SearchDocument[];
};

function normalizeLabels(values: string[] | undefined): string[] {
	if (!values?.length) return [];
	return [...new Set(values.map((v) => v.trim()).filter(Boolean))];
}

export type SearchResult = SearchDocument & {
	score: number;
	snippet: string;
};

export function buildSearchDocuments(
	posts: CollectionEntry<'posts'>[],
): SearchDocument[] {
	return posts.map((post) => {
		const title = post.data.title;
		const description = post.data.description ?? '';
		const tags = normalizeLabels(post.data.tags);
		const keywords = normalizeLabels(post.data.keywords);
		const body = markdownToPlainText(post.body ?? '');

		return {
			id: post.id,
			title,
			description,
			tags,
			keywords,
			url: `/posts/${post.id}/`,
			pubDate: post.data.pubDate.toISOString(),
			body,
		};
	});
}

/** 搜索时拼接可匹配文本，避免在 JSON 里重复存正文 */
export function documentSearchText(doc: SearchDocument): string {
	return [
		doc.title,
		doc.description,
		doc.keywords.join(' '),
		doc.tags.join(' '),
		doc.body,
	]
		.filter(Boolean)
		.join('\n');
}

export function buildSearchManifest(
	shards: { year: number; count: number }[],
): SearchIndexManifest {
	const sorted = [...shards].sort((a, b) => b.year - a.year);
	return {
		version: 1,
		shards: sorted.map(({ year, count }) => ({
			year,
			count,
			url: `/search-index/${year}.json`,
		})),
	};
}

export async function fetchSearchDocuments(): Promise<SearchDocument[]> {
	const manifestRes = await fetch('/search-index.json');
	if (!manifestRes.ok) throw new Error(String(manifestRes.status));
	const manifest = (await manifestRes.json()) as SearchIndexManifest;

	if (manifest.shards.length === 0) return [];

	const shardPayloads = await Promise.all(
		manifest.shards.map(async (shard) => {
			const res = await fetch(shard.url);
			if (!res.ok) throw new Error(String(res.status));
			return (await res.json()) as SearchIndexShard;
		}),
	);

	return shardPayloads.flatMap((shard) => shard.documents);
}

function normalizeForMatch(value: string): string {
	return value.toLowerCase();
}

/** 英文按空格拆成多词（须全部命中）；中文无空格时整句作为一个词 */
function queryTerms(raw: string): string[] {
	const q = raw.trim();
	if (!q) return [];
	const parts = q.split(/\s+/).filter(Boolean);
	return parts.length > 0 ? parts : [q];
}

function scoreDocument(doc: SearchDocument, terms: string[]): number {
	const title = normalizeForMatch(doc.title);
	const description = normalizeForMatch(doc.description);
	const keywords = normalizeForMatch(doc.keywords.join(' '));
	const tags = normalizeForMatch(doc.tags.join(' '));
	const body = normalizeForMatch(doc.body);
	const full = normalizeForMatch(documentSearchText(doc));

	let score = 0;
	for (const term of terms) {
		const t = normalizeForMatch(term);
		if (!t) continue;
		if (!full.includes(t)) return 0;

		if (title.includes(t)) score += 120;
		if (keywords.includes(t)) score += 95;
		if (tags.includes(t)) score += 80;
		if (description.includes(t)) score += 60;
		if (body.includes(t)) score += 25;
	}

	return score;
}

export function makeSnippet(
	body: string,
	query: string,
	maxLen = 160,
): string {
	const normalizedBody = body;
	const q = query.trim();
	if (!normalizedBody) return '';

	const lowerBody = normalizedBody.toLowerCase();
	const lowerQ = q.toLowerCase();
	const idx = lowerBody.indexOf(lowerQ);
	const hit = idx >= 0 ? idx : 0;
	const start = Math.max(0, hit - 40);
	const slice = normalizedBody.slice(start, start + maxLen);
	const prefix = start > 0 ? '…' : '';
	const suffix = start + maxLen < normalizedBody.length ? '…' : '';
	return `${prefix}${slice.trim()}${suffix}`;
}

export function searchDocuments(
	docs: SearchDocument[],
	rawQuery: string,
): SearchResult[] {
	const terms = queryTerms(rawQuery);
	if (terms.length === 0) return [];

	return docs
		.map((doc) => {
			const score = scoreDocument(doc, terms);
			if (score === 0) return null;

			const searchable = normalizeForMatch(documentSearchText(doc));
			const highlightTerm =
				terms.find((t) => searchable.includes(normalizeForMatch(t))) ??
				rawQuery;
			const hitBody = terms.some((t) =>
				normalizeForMatch(doc.body).includes(normalizeForMatch(t)),
			);
			const snippet = hitBody
				? makeSnippet(doc.body, highlightTerm)
				: doc.description || makeSnippet(doc.body, highlightTerm);

			return { ...doc, score, snippet };
		})
		.filter((item): item is SearchResult => item !== null)
		.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'zh'));
}

