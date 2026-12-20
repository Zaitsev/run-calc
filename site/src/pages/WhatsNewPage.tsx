import { HelpLayout } from '../components/HelpLayout';
import { HelpList } from '../components/HelpList';
import { helpContent } from '../content/helpContent';
import { Sparkles } from 'lucide-react';

export function WhatsNewPage() {
    return (
        <HelpLayout currentPage="whats-new" title="What's New" subtitle="Current release highlights and behavior updates.">
            <section className="panel">
                <h2 className="icon-heading"><Sparkles size={20} />Latest Highlights</h2>
                <HelpList items={helpContent.new} />
                <p>
                    <a href="https://github.com/Zaitsev/run-calc/releases" target="_blank" rel="noopener noreferrer">
                        View all releases on GitHub
                    </a>{' '}
                    · <strong>See also:</strong>{' '}
                    <a href="/getting-started">Getting Started</a> ·{' '}
                    <a href="/operations">Operations</a> ·{' '}
                    <a href="/worksheets">Worksheets</a> ·{' '}
                    <a href="/byok">AI Assistant</a>
                </p>
            </section>
        </HelpLayout>
    );
}
