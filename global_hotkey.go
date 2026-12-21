package main

import (
	"strings"
)

// GlobalHotkeyResponse describes the result of applying a global hotkey setting.
type GlobalHotkeyResponse struct {
	OK          bool   `json:"ok"`
	Enabled     bool   `json:"enabled"`
	Accelerator string `json:"accelerator"`
	Error       string `json:"error,omitempty"`
}

// SetGlobalHotkey enables or disables the system-wide hotkey that shows and
// focuses the main window while the app is running (including when hidden to
// the system tray).
func (a *App) SetGlobalHotkey(enabled bool, accelerator string) GlobalHotkeyResponse {
	accel := strings.TrimSpace(accelerator)

	a.globalHotkeyMu.Lock()
	defer a.globalHotkeyMu.Unlock()

	a.unregisterGlobalHotkeyLocked()

	if !enabled || accel == "" {
		return GlobalHotkeyResponse{
			OK:          true,
			Enabled:     false,
			Accelerator: accel,
		}
	}

	if a.app == nil || a.app.GlobalShortcut == nil {
		return GlobalHotkeyResponse{
			OK:          false,
			Enabled:     false,
			Accelerator: accel,
			Error:       "Global shortcuts are not available yet.",
		}
	}

	err := a.app.GlobalShortcut.Register(accel, func() {
		a.toggleWindowFromHotkey()
	})
	if err != nil {
		return GlobalHotkeyResponse{
			OK:          false,
			Enabled:     false,
			Accelerator: accel,
			Error:       err.Error(),
		}
	}

	a.globalHotkeyAccel = accel

	if isCtrlNumLockAccelerator(accel) {
		a.registerWindowsPauseFallback()
	}

	return GlobalHotkeyResponse{
		OK:          true,
		Enabled:     true,
		Accelerator: accel,
	}
}

func (a *App) unregisterGlobalHotkey() {
	a.globalHotkeyMu.Lock()
	defer a.globalHotkeyMu.Unlock()
	a.unregisterGlobalHotkeyLocked()
}

func (a *App) unregisterGlobalHotkeyLocked() {
	a.unregisterWindowsPauseFallback()

	if a.globalHotkeyAccel == "" {
		return
	}
	if a.app != nil && a.app.GlobalShortcut != nil {
		_ = a.app.GlobalShortcut.Unregister(a.globalHotkeyAccel)
	}
	a.globalHotkeyAccel = ""
}

func isCtrlNumLockAccelerator(accel string) bool {
	parts := strings.Split(strings.ToLower(strings.TrimSpace(accel)), "+")
	if len(parts) != 2 {
		return false
	}
	hasCtrl := false
	hasNumLock := false
	for _, p := range parts {
		switch strings.TrimSpace(p) {
		case "ctrl", "cmdorctrl":
			hasCtrl = true
		case "numlock":
			hasNumLock = true
		}
	}
	return hasCtrl && hasNumLock
}
