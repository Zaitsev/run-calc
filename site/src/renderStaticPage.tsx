import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

export function renderStaticPage(Page: ComponentType) {
    const rootElement = document.getElementById('root');

    if (!rootElement) {
        throw new Error('Missing root element for static page rendering.');
    }

    createRoot(rootElement).render(
        <StrictMode>
            <Page />
        </StrictMode>,
    );

    // Mirror staticSite.tsx's copy-button handler in dev mode.
    document.addEventListener('click', (event) => {
        const btn = (event.target as Element | null)?.closest<HTMLButtonElement>('.ws-copy-btn');
        if (!btn) return;
        const text = btn.getAttribute('data-copy-text') || '';
        const showCopied = () => {
            btn.textContent = 'Copied';
            btn.classList.add('is-copied');
            setTimeout(() => {
                btn.textContent = 'Copy';
                btn.classList.remove('is-copied');
            }, 1400);
        };
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).then(showCopied, showCopied);
        } else {
            showCopied();
        }
    });
}
