import { HelpLayout } from '../components/HelpLayout';
import { ShieldCheck, FileText } from 'lucide-react';

export function PrivacyPage() {
    return (
        <HelpLayout currentPage="privacy" title="Privacy and Legal" subtitle="Policy links and data handling summary.">
            <section className="panel">
                <h2 className="icon-heading"><ShieldCheck size={20} />Privacy Summary</h2>
                <ul>
                    <li>Run-Calc stores your worksheets, variables, and settings locally on your computer.</li>
                    <li>Locked worksheets (<code>Ctrl/Cmd + L</code>) hide their contents until unlocked with your password, and encrypted <code>.rcalc</code> exports use your local operating system keyring.</li>
                    <li>AI mode is optional and BYOK (Bring Your Own Key) only. Your API key is stored locally on your machine, and prompts are sent directly to the provider you configure.</li>
                    <li>There is no built-in paid AI subscription and no hidden backend proxy.</li>
                </ul>
            </section>

            <section className="panel">
                <h2 className="icon-heading"><FileText size={20} />Legal Links</h2>
                <ul>
                    <li><a href="https://github.com/Zaitsev/run-calc/blob/main/PRIVACY_POLICY.md" target="_blank" rel="noopener noreferrer">Privacy policy on GitHub</a>.</li>
                    <li><a href="https://github.com/Zaitsev/run-calc/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">License</a>.</li>
                </ul>
                <p>
                    <strong>See also:</strong>{' '}
                    <a href="/worksheets#locking-and-security">Locking &amp; encrypted files</a> ·{' '}
                    <a href="/byok">AI Assistant &amp; Key Setup</a> ·{' '}
                    <a href="/getting-started">Getting Started</a>
                </p>
            </section>
        </HelpLayout>
    );
}
