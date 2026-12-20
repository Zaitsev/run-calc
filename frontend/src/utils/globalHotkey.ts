export type GlobalHotkeyPreset = {
    accelerator: string;
    description?: string;
};

export type HotkeyKeyEventLike = {
    key: string;
    code?: string;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    metaKey: boolean;
};

const MODIFIER_KEYS = new Set(['Control', 'Shift', 'Alt', 'Meta', 'OS', 'AltGraph']);

const SPECIAL_KEY_MAP: Record<string, string> = {
    ' ': 'Space',
    Spacebar: 'Space',
    Space: 'Space',
    NumLock: 'NumLock',
    Enter: 'Enter',
    Return: 'Enter',
    Tab: 'Tab',
    Backspace: 'Backspace',
    Delete: 'Delete',
    Home: 'Home',
    End: 'End',
    PageUp: 'Page Up',
    PageDown: 'Page Down',
    ArrowUp: 'Up',
    ArrowDown: 'Down',
    ArrowLeft: 'Left',
    ArrowRight: 'Right',
};

const SUPPORTED_PUNCTUATION = new Set([';', '=', ',', '-', '.', '/', '`', '[', '\\', ']', "'"]);

export function getDefaultGlobalHotkey(platform: string): string {
    return platform === 'windows' ? 'Ctrl+NumLock' : 'CmdOrCtrl+Shift+C';
}

export function getGlobalHotkeyPresets(platform: string): GlobalHotkeyPreset[] {
    if (platform === 'darwin') {
        return [
            { accelerator: 'CmdOrCtrl+Shift+C' },
            { accelerator: 'CmdOrCtrl+Option+C' },
            { accelerator: 'Ctrl+Option+C' },
            { accelerator: 'CmdOrCtrl+Shift+Space' },
        ];
    }

    return [
        {
            accelerator: 'Ctrl+NumLock',
            description: platform === 'windows' ? 'Also matches Pause/Break on some keyboards' : undefined,
        },
        { accelerator: 'Ctrl+Shift+C' },
        { accelerator: 'Ctrl+Alt+C' },
        { accelerator: 'Alt+Shift+C' },
        { accelerator: 'Ctrl+Shift+Space' },
    ];
}

export function formatHotkeyLabel(accelerator: string, platform: string): string {
    const trimmed = accelerator.trim();
    if (!trimmed) return '';

    const isMac = platform === 'darwin';
    return trimmed
        .split('+')
        .map((part) => {
            const p = part.trim();
            const lower = p.toLowerCase();
            if (lower === 'cmdorctrl') return isMac ? 'Cmd' : 'Ctrl';
            if (lower === 'optionoralt') return isMac ? 'Option' : 'Alt';
            if (lower === 'super') return isMac ? 'Cmd' : platform === 'windows' ? 'Win' : 'Super';
            if (lower === 'numlock') return 'NumLock';
            return p;
        })
        .join(' + ');
}

export function isPresetGlobalHotkey(accelerator: string, platform: string): boolean {
    const normalized = accelerator.trim().toLowerCase();
    return getGlobalHotkeyPresets(platform).some(
        (preset) => preset.accelerator.toLowerCase() === normalized
    );
}

/**
 * Converts a keyboard event into a Wails v3 global shortcut accelerator string.
 * Returns null if the event is modifier-only, lacks a modifier, or uses a key
 * that is unsupported by Wails global shortcuts on the target platform.
 */
export function keyboardEventToAccelerator(event: HotkeyKeyEventLike, platform: string): string | null {
    if (MODIFIER_KEYS.has(event.key)) {
        return null;
    }

    if (!event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey) {
        return null;
    }

    const isMac = platform === 'darwin';
    const modifiers: string[] = [];
    if (event.ctrlKey) modifiers.push('Ctrl');
    if (event.altKey) modifiers.push(isMac ? 'Option' : 'Alt');
    if (event.shiftKey) modifiers.push('Shift');
    if (event.metaKey) modifiers.push(isMac ? 'Cmd' : 'Super');

    let key: string | null = null;
    const code = event.code ?? '';

    if (
        code === 'NumLock' ||
        event.key === 'NumLock' ||
        (platform === 'windows' && event.ctrlKey && (code === 'Pause' || event.key === 'Pause'))
    ) {
        if (isMac) return null;
        key = 'NumLock';
    } else if (code === 'Space' || event.key === ' ') {
        key = 'Space';
    } else if (/^Key([A-Z])$/.test(code)) {
        key = code.slice(3);
    } else if (/^Digit([0-9])$/.test(code)) {
        key = code.slice(5);
    } else if (/^F([1-9]|1[0-9]|2[0-4])$/i.test(event.key)) {
        key = event.key.toUpperCase();
    } else if (event.key in SPECIAL_KEY_MAP) {
        key = SPECIAL_KEY_MAP[event.key];
    } else if (event.key.length === 1) {
        const ch = event.key;
        if (/^[a-zA-Z0-9]$/.test(ch)) {
            key = ch.toUpperCase();
        } else if (SUPPORTED_PUNCTUATION.has(ch)) {
            key = ch;
        }
    }

    if (!key) {
        return null;
    }

    return [...modifiers, key].join('+');
}

function formatRejectedKeyLabel(event: HotkeyKeyEventLike): string {
    if (event.key === ' ' || event.code === 'Space') return 'Space';
    const raw = (event.key || event.code || '').trim();
    if (!raw) return 'That key';
    return raw.length === 1 ? raw.toUpperCase() : raw;
}

/**
 * Returns a user-facing error message when a recorded key event cannot be used
 * as a Wails global hotkey, or null for modifier-only / valid events.
 */
export function getHotkeyRejectionReason(event: HotkeyKeyEventLike, platform: string): string | null {
    if (MODIFIER_KEYS.has(event.key)) {
        return null;
    }

    if (keyboardEventToAccelerator(event, platform) !== null) {
        return null;
    }

    const isMac = platform === 'darwin';
    const keyLabel = formatRejectedKeyLabel(event);

    if (!event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey) {
        const mods = isMac ? 'Cmd, Option, Ctrl, or Shift' : 'Ctrl, Alt, Shift, or Win';
        const example = isMac ? 'Cmd+Shift+C' : 'Ctrl+Shift+C';
        return `"${keyLabel}" needs a modifier key (${mods}). Example: ${example}.`;
    }

    const supported = isMac
        ? 'letters, numbers, punctuation, F1–F24, Space, Enter, Tab, Backspace, Delete, Home/End, Page Up/Down, or arrow keys'
        : 'letters, numbers, punctuation, F1–F24, Space, Enter, Tab, Backspace, Delete, Home/End, Page Up/Down, arrow keys, or NumLock';
    return `"${keyLabel}" is not supported as a global hotkey. Try ${supported} with a modifier.`;
}
