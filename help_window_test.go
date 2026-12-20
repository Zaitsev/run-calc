package main

import (
	"testing"

	"github.com/wailsapp/wails/v3/pkg/application"
)

func TestNormalizeHelpPage(t *testing.T) {
	valid := []string{"basics", "operations", "shortcuts", "new", "worksheets"}
	for _, page := range valid {
		if got := normalizeHelpPage(page); got != page {
			t.Fatalf("normalizeHelpPage(%q) = %q, want %q", page, got, page)
		}
	}

	invalid := []string{"", "unknown", "BASICS", "../etc"}
	for _, page := range invalid {
		if got := normalizeHelpPage(page); got != "" {
			t.Fatalf("normalizeHelpPage(%q) = %q, want empty string", page, got)
		}
	}
}

func TestComputeHelpWindowPosition_PrefersRightWhenSpaceAvailable(t *testing.T) {
	workArea := application.Rect{X: 0, Y: 0, Width: 1920, Height: 1040}
	x, y := computeHelpWindowPosition(100, 120, 420, 560, 680, 720, workArea)

	wantX := 100 + 420 + helpWindowGap
	if x != wantX || y != 120 {
		t.Fatalf("got (%d, %d), want (%d, 120)", x, y, wantX)
	}
}

func TestComputeHelpWindowPosition_FallsBackToLeftNearRightEdge(t *testing.T) {
	workArea := application.Rect{X: 0, Y: 0, Width: 1920, Height: 1040}
	x, y := computeHelpWindowPosition(1450, 100, 420, 560, 680, 720, workArea)

	wantX := 1450 - helpWindowGap - 680
	if x != wantX || y != 100 {
		t.Fatalf("got (%d, %d), want (%d, 100)", x, y, wantX)
	}
}

func TestComputeHelpWindowPosition_ClampsYToWorkArea(t *testing.T) {
	workArea := application.Rect{X: 0, Y: 40, Width: 1920, Height: 1000}
	_, y := computeHelpWindowPosition(100, 600, 420, 500, 680, 720, workArea)

	wantY := 40 + 1000 - 720
	if y != wantY {
		t.Fatalf("got y=%d, want %d", y, wantY)
	}
}

func TestComputeHelpWindowPosition_HandlesMultiMonitorOffset(t *testing.T) {
	workArea := application.Rect{X: 1920, Y: 0, Width: 1920, Height: 1080}
	x, y := computeHelpWindowPosition(2000, 80, 400, 500, 680, 720, workArea)

	wantX := 2000 + 400 + helpWindowGap
	if x != wantX || y != 80 {
		t.Fatalf("got (%d, %d), want (%d, 80)", x, y, wantX)
	}
}
