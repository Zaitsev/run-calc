import { describe, expect, it } from 'vitest';
import {
    formatHotkeyLabel,
    getDefaultGlobalHotkey,
    getGlobalHotkeyPresets,
    getHotkeyRejectionReason,
    isPresetGlobalHotkey,
    keyboardEventToAccelerator,
} from './globalHotkey';

describe('globalHotkey helpers', () => {
    it('returns platform-appropriate defaults and presets', () => {
        expect(getDefaultGlobalHotkey('windows')).toBe('Ctrl+NumLock');
        expect(getDefaultGlobalHotkey('darwin')).toBe('CmdOrCtrl+Shift+C');
        expect(getDefaultGlobalHotkey('linux')).toBe('CmdOrCtrl+Shift+C');

        const winPresets = getGlobalHotkeyPresets('windows').map((p) => p.accelerator);
        expect(winPresets).toContain('Ctrl+NumLock');

        const macPresets = getGlobalHotkeyPresets('darwin').map((p) => p.accelerator);
        expect(macPresets).not.toContain('Ctrl+NumLock');
        expect(macPresets).toContain('CmdOrCtrl+Shift+C');
    });

    it('formats accelerator labels for display', () => {
        expect(formatHotkeyLabel('Ctrl+NumLock', 'windows')).toBe('Ctrl + NumLock');
        expect(formatHotkeyLabel('CmdOrCtrl+Shift+C', 'darwin')).toBe('Cmd + Shift + C');
        expect(formatHotkeyLabel('CmdOrCtrl+Shift+C', 'windows')).toBe('Ctrl + Shift + C');
        expect(formatHotkeyLabel('CmdOrCtrl+Option+C', 'darwin')).toBe('Cmd + Option + C');
        expect(formatHotkeyLabel('Super+Shift+K', 'windows')).toBe('Win + Shift + K');
    });

    it('detects whether an accelerator is a preset', () => {
        expect(isPresetGlobalHotkey('ctrl+numlock', 'windows')).toBe(true);
        expect(isPresetGlobalHotkey('Ctrl+Shift+Q', 'windows')).toBe(false);
        expect(isPresetGlobalHotkey('Ctrl+NumLock', 'darwin')).toBe(false);
    });

    it('converts keyboard events to Wails accelerator strings', () => {
        expect(
            keyboardEventToAccelerator(
                { key: 'Pause', code: 'NumLock', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBe('Ctrl+NumLock');

        // Many Windows keyboards translate Ctrl+NumLock to VK_PAUSE with code='Pause'.
        expect(
            keyboardEventToAccelerator(
                { key: 'Pause', code: 'Pause', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBe('Ctrl+NumLock');

        expect(
            keyboardEventToAccelerator(
                { key: 'Pause', code: 'Pause', ctrlKey: false, altKey: true, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBeNull();

        expect(
            keyboardEventToAccelerator(
                { key: 'NumLock', code: 'NumLock', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'darwin'
            )
        ).toBeNull();

        expect(
            keyboardEventToAccelerator(
                { key: 'C', code: 'KeyC', ctrlKey: true, altKey: false, shiftKey: true, metaKey: false },
                'windows'
            )
        ).toBe('Ctrl+Shift+C');

        expect(
            keyboardEventToAccelerator(
                { key: ' ', code: 'Space', ctrlKey: false, altKey: true, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBe('Alt+Space');

        expect(
            keyboardEventToAccelerator(
                { key: 'k', code: 'KeyK', ctrlKey: false, altKey: true, shiftKey: false, metaKey: true },
                'darwin'
            )
        ).toBe('Option+Cmd+K');

        expect(
            keyboardEventToAccelerator(
                { key: 'F9', code: 'F9', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBe('Ctrl+F9');
    });

    it('rejects modifier-only, unmodified, and unsupported keys', () => {
        expect(
            keyboardEventToAccelerator(
                { key: 'Control', code: 'ControlLeft', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBeNull();

        expect(
            keyboardEventToAccelerator(
                { key: 'k', code: 'KeyK', ctrlKey: false, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBeNull();

        expect(
            keyboardEventToAccelerator(
                { key: 'Escape', code: 'Escape', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBeNull();
    });

    it('returns clear rejection reasons for unmodified and unsupported keys', () => {
        expect(
            getHotkeyRejectionReason(
                { key: 'Control', code: 'ControlLeft', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toBeNull();

        expect(
            getHotkeyRejectionReason(
                { key: 'C', code: 'KeyC', ctrlKey: true, altKey: false, shiftKey: true, metaKey: false },
                'windows'
            )
        ).toBeNull();

        expect(
            getHotkeyRejectionReason(
                { key: 'k', code: 'KeyK', ctrlKey: false, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toContain('"K" needs a modifier key');

        expect(
            getHotkeyRejectionReason(
                { key: 'PrintScreen', code: 'PrintScreen', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toContain('"PrintScreen" is not supported as a global hotkey');

        expect(
            getHotkeyRejectionReason(
                { key: 'Insert', code: 'Insert', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'windows'
            )
        ).toContain('NumLock');

        expect(
            getHotkeyRejectionReason(
                { key: 'Insert', code: 'Insert', ctrlKey: true, altKey: false, shiftKey: false, metaKey: false },
                'darwin'
            )
        ).not.toContain('NumLock');
    });
});
