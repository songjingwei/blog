const STORAGE_KEY = 'theme';

type Theme = 'light' | 'dark';

export function applyTheme(theme: Theme | null) {
	if (theme) {
		document.documentElement.setAttribute('data-theme', theme);
	} else {
		document.documentElement.removeAttribute('data-theme');
	}
}

export function readStoredTheme(): Theme | null {
	try {
		const value = localStorage.getItem(STORAGE_KEY);
		if (value === 'light' || value === 'dark') return value;
	} catch {
		/* private mode */
	}
	return null;
}

export function isDarkMode(): boolean {
	const explicit = document.documentElement.getAttribute('data-theme');
	if (explicit === 'dark') return true;
	if (explicit === 'light') return false;
	return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function toggleTheme(): Theme {
	const next: Theme = isDarkMode() ? 'light' : 'dark';
	try {
		localStorage.setItem(STORAGE_KEY, next);
	} catch {
		/* ignore */
	}
	applyTheme(next);
	return next;
}

export function updateToggleLabel(button: HTMLButtonElement) {
	button.textContent = isDarkMode() ? '浅色' : '深色';
	button.setAttribute(
		'aria-label',
		isDarkMode() ? '切换到浅色模式' : '切换到深色模式',
	);
}

/** 在 <head> 最前面内联调用，避免首屏闪烁 */
export function initThemeFromStorage() {
	applyTheme(readStoredTheme());
}
