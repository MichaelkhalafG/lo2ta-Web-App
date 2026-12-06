import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

// The sidebar prefetches a screen when the pointer rests on its link (Sidebar.tsx). Anything saved makes those
// copies old, so every successful write empties the prefetch cache.
router.on('finish', (event) => {
    if (event.detail.visit.method !== 'get' && event.detail.visit.completed) {
        router.flushAll();
    }
});

const pages = import.meta.glob<{ default: ComponentType }>('./Pages/**/*.tsx');

// Once a signed-in screen is up, the other screens' chunks load while the browser is idle, so a click in the sidebar
// never waits for one; the sign-in and set-password pages stay light (they load only their own chunk).
let warmed = false;
function warmScreens(name: string): void {
    if (warmed || name.startsWith('Auth/')) {
        return;
    }
    warmed = true;
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1500));
    idle(() => {
        for (const load of Object.values(pages)) {
            void load().catch(() => undefined);
        }
    });
}

void createInertiaApp({
    // Pages set the full title with the site name of their language (DashboardLayout).
    title: (title) => title,
    // One chunk per screen (speed pass of 2026-12-06): the sign-in page no longer loads every table and form of the
    // dashboard (one 648 KB bundle before); the rest load in the background once signed in (warmScreens).
    resolve: (name) => {
        const page = pages[`./Pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Page not found: ${name}`);
        }
        warmScreens(name);
        return page().then((module) => module.default);
    },
    setup({ el, App, props }) {
        if (el) {
            createRoot(el).render(<App {...props} />);
        }
    },
});
