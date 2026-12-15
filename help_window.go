package main

import (
	"github.com/wailsapp/wails/v3/pkg/application"
	"github.com/wailsapp/wails/v3/pkg/events"
)

const (
	helpWindowDefaultWidth  = 680
	helpWindowDefaultHeight = 720
	helpWindowMinWidth      = 420
	helpWindowMinHeight     = 360
	helpWindowGap           = 12
)

func normalizeHelpPage(page string) string {
	switch page {
	case "basics", "operations", "shortcuts", "new", "worksheets":
		return page
	default:
		return ""
	}
}

func computeHelpWindowPosition(mainX, mainY, mainW, mainH, helpW, helpH int, workArea application.Rect) (int, int) {
	rightX := mainX + mainW + helpWindowGap
	if workArea.Width <= 0 || workArea.Height <= 0 {
		return rightX, mainY
	}

	rightEdge := workArea.X + workArea.Width
	bottomEdge := workArea.Y + workArea.Height
	leftX := mainX - helpWindowGap - helpW

	var x int
	if rightX+helpW <= rightEdge {
		x = rightX
	} else if leftX >= workArea.X {
		x = leftX
	} else {
		spaceRight := rightEdge - (mainX + mainW)
		spaceLeft := mainX - workArea.X
		if spaceRight >= spaceLeft {
			x = rightEdge - helpW
		} else {
			x = workArea.X
		}
		if x < workArea.X {
			x = workArea.X
		}
	}

	y := mainY
	maxY := bottomEdge - helpH
	if maxY < workArea.Y {
		y = workArea.Y
	} else {
		if y < workArea.Y {
			y = workArea.Y
		} else if y > maxY {
			y = maxY
		}
	}

	return x, y
}

func (a *App) getWindowThemeMode() string {
	a.windowThemeModeMu.RLock()
	defer a.windowThemeModeMu.RUnlock()
	return a.windowThemeMode
}

func (a *App) setWindowThemeMode(mode string) {
	a.windowThemeModeMu.Lock()
	a.windowThemeMode = mode
	a.windowThemeModeMu.Unlock()
}

// OpenHelpWindow opens the dedicated Help window beside the main window, or focuses it if already open.
func (a *App) OpenHelpWindow(page string) {
	normalizedPage := normalizeHelpPage(page)

	a.helpWindowMu.Lock()
	if a.helpWindow != nil {
		win := a.helpWindow
		a.helpWindowMu.Unlock()

		win.Show()
		win.UnMinimise()
		win.Focus()
		if normalizedPage != "" && a.app != nil {
			a.app.Event.Emit("help:navigate", normalizedPage)
		}
		return
	}

	if a.app == nil {
		a.helpWindowMu.Unlock()
		return
	}

	initialPage := normalizedPage
	if initialPage == "" {
		initialPage = "basics"
	}

	mode := a.getWindowThemeMode()
	opts := application.WebviewWindowOptions{
		Name:             "help",
		Title:            "Run-Calc Help",
		Width:            helpWindowDefaultWidth,
		Height:           helpWindowDefaultHeight,
		MinWidth:         helpWindowMinWidth,
		MinHeight:        helpWindowMinHeight,
		Frameless:        false,
		HideOnEscape:     true,
		URL:              "/?window=help&page=" + initialPage,
		BackgroundColour: windowBackgroundColourForMode(mode),
		Windows: application.WindowsWindow{
			Theme:        application.SystemDefault,
			BackdropType: application.Mica,
		},
	}

	if a.mainWindow != nil {
		mainX, mainY := a.mainWindow.Position()
		mainW, mainH := a.mainWindow.Size()
		var workArea application.Rect
		if screen, err := a.mainWindow.GetScreen(); err == nil && screen != nil {
			workArea = screen.WorkArea
		}
		x, y := computeHelpWindowPosition(mainX, mainY, mainW, mainH, helpWindowDefaultWidth, helpWindowDefaultHeight, workArea)
		opts.InitialPosition = application.WindowXY
		opts.X = x
		opts.Y = y
	}

	win := a.app.Window.NewWithOptions(opts)
	win.RegisterHook(events.Common.WindowClosing, func(event *application.WindowEvent) {
		if a.helpWindowClosing.Load() {
			return
		}
		win.Hide()
		event.Cancel()
	})
	a.helpWindow = win
	a.helpWindowMu.Unlock()

	a.applyNativeThemeToWindow(win, mode)
}

// CloseHelpWindow hides the dedicated Help window for instant reopen.
func (a *App) CloseHelpWindow() {
	a.hideHelpWindow()
}

func (a *App) hideHelpWindow() {
	a.helpWindowMu.Lock()
	win := a.helpWindow
	a.helpWindowMu.Unlock()

	if win != nil {
		win.Hide()
	}
}

func (a *App) destroyHelpWindow() {
	a.helpWindowMu.Lock()
	win := a.helpWindow
	a.helpWindow = nil
	a.helpWindowMu.Unlock()

	if win != nil {
		a.helpWindowClosing.Store(true)
		win.Close()
		a.helpWindowClosing.Store(false)
	}
}
