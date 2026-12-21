//go:build windows

package main

import (
	"sync/atomic"

	"github.com/lxn/win"
)

const (
	trayMsgRegisterPauseHotkey   = win.WM_APP + 43
	trayMsgUnregisterPauseHotkey = win.WM_APP + 44
)

var pauseHotkeyDesired atomic.Bool

func (a *App) registerWindowsPauseFallback() {
	pauseHotkeyDesired.Store(true)
	trayWindowMu.RLock()
	hwnd := trayWindow
	trayWindowMu.RUnlock()
	if hwnd != 0 {
		win.PostMessage(hwnd, trayMsgRegisterPauseHotkey, 0, 0)
	}
}

func (a *App) unregisterWindowsPauseFallback() {
	pauseHotkeyDesired.Store(false)
	trayWindowMu.RLock()
	hwnd := trayWindow
	trayWindowMu.RUnlock()
	if hwnd != 0 {
		win.PostMessage(hwnd, trayMsgUnregisterPauseHotkey, 0, 0)
	}
}
