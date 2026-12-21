import { Browser, Window, Application } from '@wailsio/runtime';
import { HELP_SITE_URL } from '../constants';

type Props = {
    aiDebugLogCount: number;
    onClose: () => void;
    onNewWorksheet: () => void;
    onChangeFontScale: (dir: 1 | -1) => void;
    onResetFontSize: () => void;
    onResetWindowLayout: () => void;
    onOpenThemeStore: () => void;
    onOpenHelp: () => void;
    onOpenAIDebug: () => void;
    onOpenAbout: () => void;
};

export function BurgerMenu({
    aiDebugLogCount,
    onClose,
    onNewWorksheet,
    onChangeFontScale,
    onResetFontSize,
    onResetWindowLayout,
    onOpenThemeStore,
    onOpenHelp,
    onOpenAIDebug,
    onOpenAbout,
}: Props) {
    return (
        <div className="status-menu-popover" role="menu" aria-label="App menu">
            <button type="button" className="status-menu-item" onClick={onNewWorksheet}>New worksheet</button>
            <button type="button" className="status-menu-item" onClick={() => { onClose(); Window.Reload(); }}>Reload app</button>
            <button type="button" className="status-menu-item" onClick={() => onChangeFontScale(1)}>Increase font size</button>
            <button type="button" className="status-menu-item" onClick={() => onChangeFontScale(-1)}>Decrease font size</button>
            <button type="button" className="status-menu-item" onClick={onResetFontSize}>Reset font size</button>
            <button type="button" className="status-menu-item" onClick={onResetWindowLayout}>Reset window layout</button>
            <button type="button" className="status-menu-item" onClick={onOpenThemeStore}>Open Theme Store</button>
            <button type="button" className="status-menu-item" onClick={onOpenHelp}>Help</button>
            <button type="button" className="status-menu-item" onClick={() => { onClose(); Browser.OpenURL(HELP_SITE_URL); }}>Open Full Help Site</button>
            <button type="button" className="status-menu-item" onClick={onOpenAIDebug}>
                AI Debug Log{aiDebugLogCount > 0 ? ` (${aiDebugLogCount})` : ''}
            </button>
            <button type="button" className="status-menu-item" onClick={() => { onClose(); Browser.OpenURL('https://github.com/Zaitsev/run-calc'); }}>GitHub</button>
            <button type="button" className="status-menu-item" onClick={onOpenAbout}>About</button>
            <button type="button" className="status-menu-item status-menu-item--danger" onClick={() => { onClose(); Application.Quit(); }}>Quit (your work is saved)</button>
        </div>
    );
}
