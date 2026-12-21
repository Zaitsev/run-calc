import { HelpLayout } from '../components/HelpLayout';
import { MarkdownDocument } from '../components/MarkdownDocument';
import { ShieldCheck, FileText, Scale } from 'lucide-react';
import privacyPolicyMarkdown from '../../../PRIVACY_POLICY.md?raw';
import licenseMarkdown from '../../../LICENSE?raw';

const PRIVACY_SOURCE_URL = 'https://github.com/Zaitsev/run-calc/blob/main/PRIVACY_POLICY.md';
const LICENSE_SOURCE_URL = 'https://github.com/Zaitsev/run-calc/blob/main/LICENSE';

export function PrivacyPage() {
    return (
        <HelpLayout
            currentPage="privacy"
            title="Privacy and Legal"
            subtitle="Full privacy policy, license, and local-first data handling summary."
        >
            <section className="panel">
                <h2 className="icon-heading"><ShieldCheck size={20} />Privacy Summary</h2>
                <ul>
                    <li>Run-Calc stores your worksheets, variables, and settings locally on your computer.</li>
                    <li>Locked worksheets (<code>Ctrl/Cmd + L</code>) hide their contents until unlocked with your password, and encrypted <code>.rcalc</code> exports use your local operating system keyring.</li>
                    <li>AI mode is optional and BYOK (Bring Your Own Key) only. Your API key is stored locally on your machine, and prompts are sent directly to the provider you configure.</li>
                    <li>There is no built-in paid AI subscription and no hidden backend proxy.</li>
                </ul>
                <p>
                    <strong>Jump to:</strong>{' '}
                    <a href="#privacy-policy">Full Privacy Policy</a> ·{' '}
                    <a href="#license">License</a>
                </p>
            </section>

            <section className="panel legal-section" id="privacy-policy">
                <div className="legal-doc-meta">
                    <span className="legal-doc-label"><FileText size={14} aria-hidden="true" /><code>PRIVACY_POLICY.md</code></span>
                    <a href={PRIVACY_SOURCE_URL} target="_blank" rel="noopener noreferrer">View source on GitHub</a>
                </div>
                <MarkdownDocument markdown={privacyPolicyMarkdown} />
            </section>

            <section className="panel legal-section" id="license">
                <div className="legal-doc-meta">
                    <span className="legal-doc-label"><Scale size={14} aria-hidden="true" /><code>LICENSE</code></span>
                    <a href={LICENSE_SOURCE_URL} target="_blank" rel="noopener noreferrer">View source on GitHub</a>
                </div>
                <MarkdownDocument markdown={licenseMarkdown} />
                <p className="legal-see-also">
                    <strong>See also:</strong>{' '}
                    <a href="/worksheets#locking-and-security">Locking &amp; encrypted files</a> ·{' '}
                    <a href="/byok">AI Assistant &amp; Key Setup</a> ·{' '}
                    <a href="/getting-started">Getting Started</a>
                </p>
            </section>
        </HelpLayout>
    );
}
