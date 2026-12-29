import { lazy, type ComponentType } from "react";

const RELOAD_KEY = "page-reload-at";

/**
 * React.lazy for pages, recovering from deploys: if this tab was opened
 * before a new version was published, the old page files are gone and the
 * import fails. Reload once to fetch the new version, and keep showing the
 * loading message until then instead of flashing an error. The timestamp
 * stops a reload loop if the file is genuinely missing.
 */
export function lazyPage<T extends ComponentType>(load: () => Promise<{ default: T }>) {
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
