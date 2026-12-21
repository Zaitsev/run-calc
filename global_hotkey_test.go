package main

import (
	"testing"
	"time"
)

func TestIsCtrlNumLockAccelerator(t *testing.T) {
	cases := []struct {
		accel string
		want  bool
	}{
		{"Ctrl+NumLock", true},
		{"ctrl+numlock", true},
		{"NumLock+Ctrl", true},
		{"CmdOrCtrl+NumLock", true},
		{"Ctrl + NumLock", true},
		{"Ctrl+Shift+NumLock", false},
		{"Alt+NumLock", false},
		{"Ctrl+Shift+C", false},
		{"", false},
	}

	for _, tc := range cases {
		if got := isCtrlNumLockAccelerator(tc.accel); got != tc.want {
			t.Errorf("isCtrlNumLockAccelerator(%q) = %v, want %v", tc.accel, got, tc.want)
		}
	}
}

func TestSetGlobalHotkeyDisableAndUnavailable(t *testing.T) {
	app := NewApp()

	disabled := app.SetGlobalHotkey(false, "Ctrl+NumLock")
	if !disabled.OK || disabled.Enabled {
		t.Fatalf("expected disabling hotkey to succeed, got %+v", disabled)
	}

	empty := app.SetGlobalHotkey(true, "   ")
	if !empty.OK || empty.Enabled {
		t.Fatalf("expected empty accelerator to disable cleanly, got %+v", empty)
	}

	unavailable := app.SetGlobalHotkey(true, "Ctrl+NumLock")
	if unavailable.OK || unavailable.Enabled || unavailable.Error == "" {
		t.Fatalf("expected error when Wails app is nil, got %+v", unavailable)
	}
}

func TestShouldHideOnHotkeyToggle(t *testing.T) {
	cases := []struct {
		name      string
		visible   bool
		minimised bool
		focused   bool
		want      bool
	}{
		{"visible and focused", true, false, true, true},
		{"visible but unfocused", true, false, false, false},
		{"hidden", false, false, false, false},
		{"minimised", true, true, false, false},
		{"minimised even if focused", true, true, true, false},
		{"hidden even if focused", false, false, true, false},
	}

	for _, tc := range cases {
		if got := shouldHideOnHotkeyToggle(tc.visible, tc.minimised, tc.focused); got != tc.want {
			t.Errorf("%s: shouldHideOnHotkeyToggle(%v, %v, %v) = %v, want %v", tc.name, tc.visible, tc.minimised, tc.focused, got, tc.want)
		}
	}
}

func TestAllowHotkeyToggleDebounce(t *testing.T) {
	app := NewApp()
	base := time.Unix(1_700_000_000, 0)

	if !app.allowHotkeyToggle(base) {
		t.Fatal("expected first toggle to be allowed")
	}
	if app.allowHotkeyToggle(base.Add(50 * time.Millisecond)) {
		t.Fatal("expected duplicate toggle within debounce window to be suppressed")
	}
	if app.allowHotkeyToggle(base.Add(hotkeyToggleDebounce - time.Millisecond)) {
		t.Fatal("expected toggle just before debounce expiry to be suppressed")
	}
	if !app.allowHotkeyToggle(base.Add(hotkeyToggleDebounce)) {
		t.Fatal("expected toggle at debounce expiry to be allowed")
	}
}
