/**
 * 把 Markdown 正文压成适合搜索的纯文本（构建时用，不进浏览器解析 MD）。
 */
export function markdownToPlainText(markdown: string): string {
	let text = markdown;

	// 围栏代码块：去掉围栏，保留代码文字（技术文里常有人搜命令/函数名）
	text = text.replace(/```[^\n]*\n([\s\S]*?)```/g, '$1');
	text = text.replace(/`([^`]+)`/g, '$1');

	// 链接：[文字](url) → 文字
	text = text.replace(/!\[[^\]]*\]\([^)]*\)/g, '');
	text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

	// 标题、列表、引用标记
	text = text.replace(/^#{1,6}\s+/gm, '');
	text = text.replace(/^\s*[-*+]\s+/gm, '');
	text = text.replace(/^\s*\d+\.\s+/gm, '');
	text = text.replace(/^>\s?/gm, '');

	// 粗体 / 斜体 / 删除线
	text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
	text = text.replace(/__([^_]+)__/g, '$1');
	text = text.replace(/\*([^*]+)\*/g, '$1');
	text = text.replace(/_([^_]+)_/g, '$1');
	text = text.replace(/~~([^~]+)~~/g, '$1');

	// 水平线、剩余 HTML 标签
	text = text.replace(/^-{3,}\s*$/gm, ' ');
	text = text.replace(/<[^>]+>/g, ' ');

	return text.replace(/\s+/g, ' ').trim();
}

