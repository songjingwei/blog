import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
	loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: z.string().optional(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		draft: z.boolean().default(false),
		/** 可见分类，会出现在文章页并参与搜索 */
		tags: z.array(z.string()).optional(),
		/** 不展示；同义词、缩写等，仅参与搜索 */
		keywords: z.array(z.string()).optional(),
	}),
});

export const collections = { posts };
