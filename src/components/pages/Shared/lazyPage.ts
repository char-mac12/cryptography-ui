import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "page-reload-at";

/** Every page's loader, so they can all be fetched ahead of time. */
const loaders: Array<() => Promise<unknown>> = [];

/**
 * Downloads every lazily loaded page in the background, so moving between
 * pages doesn't wait for the network. Failures are ignored: the page will
 * try again (and recover) when it's actually opened.
 */
export function preloadPages(): Promise<void> {
    return Promise.all(loaders.map(load => load().catch(() => undefined))).then(() => undefined);
}

/** Runs preloadPages once the browser is idle after the first page has shown. */
export function schedulePagePreload(): () => void {
    if (typeof window.requestIdleCallback === "function") {
        const handle = window.requestIdleCallback(() => void preloadPages(), { timeout: 3000 });
        return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(() => void preloadPages(), 1500);
    return () => window.clearTimeout(handle);
}

/**
 * React.lazy for pages, recovering from deploys: if this tab was opened
 * before a new version was published, the old page files are gone and the
 * import fails. Reload once to fetch the new version, and keep showing the
 * loading message until then instead of flashing an error. The timestamp
 * stops a reload loop if the file is genuinely missing.
 */
export function lazyPage<T extends ComponentType>(load: () => Promise<{ default: T }>) {
    loaders.push(load);
    return lazy(() =>
        load().catch((error: unknown) => {
            const lastReload = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);

            if (Date.now() - lastReload > 10_000) {
                sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
                window.location.reload();
                return new Promise<never>(() => {});
            }

            throw error;
        })
    );
}
