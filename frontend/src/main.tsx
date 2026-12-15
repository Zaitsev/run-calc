import React from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'
import App from './App'
import { HelpWindowApp, parseHelpPageParam } from './HelpWindowApp'
import {
    AIProvider,
    DisplaySettingsProvider,
    EditorUIProvider,
    StatusProvider,
    ThemeProvider,
    ThemeStoreProvider,
    UIStateProvider,
    WindowProvider,
    WorksheetManagerProvider,
    WorksheetProvider,
} from './contexts'

const MIN_SPLASH_VISIBLE_MS = 280
const SPLASH_FADE_TIMEOUT_MS = 350

function dismissStartupSplash(): void {
    const splash = document.getElementById('startup-splash')
    if (!splash) {
        return
    }

    const cleanup = () => {
        splash.remove()
        document.getElementById('startup-splash-style')?.remove()
    }

    const startFadeOut = () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cleanup()
            return
        }

        let cleaned = false
        const finalize = () => {
            if (cleaned) return
            cleaned = true
            cleanup()
        }

        splash.addEventListener('transitionend', finalize, { once: true })
        window.setTimeout(finalize, SPLASH_FADE_TIMEOUT_MS)
        splash.classList.add('startup-splash--hidden')
    }

    const elapsed = typeof performance !== 'undefined' ? performance.now() : MIN_SPLASH_VISIBLE_MS
    const remaining = Math.max(0, MIN_SPLASH_VISIBLE_MS - elapsed)

    window.setTimeout(() => {
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(startFadeOut)
        })
    }, remaining)
}

const container = document.getElementById('root')
const root = createRoot(container!)

const searchParams = new URLSearchParams(window.location.search)
const isHelpWindow = searchParams.get('window') === 'help'

if (isHelpWindow) {
    document.getElementById('startup-splash')?.remove()
    document.getElementById('startup-splash-style')?.remove()

    root.render(
        <React.StrictMode>
            <ThemeProvider>
                <HelpWindowApp initialPage={parseHelpPageParam(searchParams.get('page'))} />
            </ThemeProvider>
        </React.StrictMode>
    )
} else {
    root.render(
        <React.StrictMode>
            <ThemeProvider>
                <StatusProvider>
                    <DisplaySettingsProvider>
                        <WorksheetManagerProvider>
                            <WorksheetProvider>
                                <EditorUIProvider>
                                    <UIStateProvider>
                                        <WindowProvider>
                                            <AIProvider>
                                                <ThemeStoreProvider>
                                                    <App/>
                                                </ThemeStoreProvider>
                                            </AIProvider>
                                        </WindowProvider>
                                    </UIStateProvider>
                                </EditorUIProvider>
                            </WorksheetProvider>
                        </WorksheetManagerProvider>
                    </DisplaySettingsProvider>
                </StatusProvider>
            </ThemeProvider>
        </React.StrictMode>
    )

    dismissStartupSplash()
}
