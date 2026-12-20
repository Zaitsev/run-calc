//go:build !windows

package main

func (a *App) registerWindowsPauseFallback() {}

func (a *App) unregisterWindowsPauseFallback() {}
