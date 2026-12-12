// main.js

// https://www.electronforge.io/config/makers/squirrel.windows
if (require('electron-squirrel-startup')) return;

const path = require('path');
const { app, shell, session, BrowserWindow, Menu, Tray, nativeImage, dialog, components, globalShortcut } = require('electron')
const { getHA, setHA, getMinimizeToTray, setMinimizeToTray } = require('./settings.js');

// Without this, launching the exe again starts a second process that fights
// the first over the same cache/GPU-cache files on disk (not just a second
// window) -- that's what caused black-screen playback after testing left a
// window hidden in the tray and a second launch collided with it. Bail out
// of the second process entirely; the first instance gets focused instead
// (see the 'second-instance' handler below).
if (!app.requestSingleInstanceLock()) {
    app.quit();
    return;
}

const YOUTUBE_URL = 'https://www.youtube.com/feed/subscriptions';

// Set just before any real quit (see app.on('before-quit') below) so the
// window's own 'close' handler knows to hide instead of actually closing.
let isQuitting = false;

// Tracked so the 'second-instance' handler below can bring the existing
// window back, including out of a minimize-to-tray hide (#6).
let mainWindow = null;
let widevineReady = false;

app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    if (!mainWindow.isVisible()) mainWindow.show();
    mainWindow.focus();
});

// Shared by the tray icon click, the tray menu, and the global hotkeys below.
function toggleWindowVisibility (win) {
    if (win.isVisible()) {
        win.hide();
    } else {
        win.show();
        win.focus();
    }
}

function triggerPictureInPicture (win) {
    // Chromium's own native PiP: a real, independent, always-on-top OS
    // window with its own built-in controls. requestPictureInPicture()
    // requires a user gesture; a plain executeJavaScript() call doesn't
    // count as one on its own, so the userGesture flag below is required.
    // No-op (via .catch) if nothing is currently playing.
    win.webContents.executeJavaScript(
        "document.querySelector('video')?.requestPictureInPicture()",
        true
    ).catch(() => {});
}

// Disable Hardware Acceleration
// https://www.electronjs.org/docs/latest/tutorial/offscreen-rendering
if (!getHA()) {
    app.disableHardwareAcceleration()
}

createWindow = () => {
    const win = new BrowserWindow({
        width: 1280,
        height: 720,
        title: 'YouTube Desktop',
        icon: __dirname + '/images/YouTube.png',
        autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: true,
            webSecurity: false,
            contextIsolation: true,
            webviewTag: true,
            nativeWindowOpen: true
        }
    });

    mainWindow = win;

    if (widevineReady) {
        // Without this, a failed load (e.g. no network) leaves a genuinely blank
        // window -- there's nothing local to fall back on otherwise, since the
        // app has no UI of its own besides the loaded page.
        win.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
            if (!isMainFrame) return;
            win.loadFile(path.join(__dirname, 'pages', 'offline.html')).catch((error) => {
                console.error('Failed to load the offline page:', error);
            });
        });

        win.loadURL(YOUTUBE_URL).catch((error) => {
            console.error('Failed to load YouTube; showing the offline page:', error);
        });
    } else {
        win.loadFile(path.join(__dirname, 'pages', 'widevine-unavailable.html')).catch((error) => {
            console.error('Failed to load the Widevine error page:', error);
        });
    }

    // Minimize to tray instead of quitting on close (#6), unless the user
    // has turned that off from the tray menu.
    win.on('close', (event) => {
        if (isQuitting || !getMinimizeToTray()) return;
        event.preventDefault();
        win.hide();
    });

    // Mouse back/forward buttons (#9).
    win.on('app-command', (event, command) => {
        if (command === 'browser-backward' && win.webContents.canGoBack()) {
            win.webContents.goBack();
        } else if (command === 'browser-forward' && win.webContents.canGoForward()) {
            win.webContents.goForward();
        }
    });

    // Create a Cookie, so that Theater Mode is allways enabled.
    // https://www.electronjs.org/docs/latest/api/cookies
    // http://blog.ercanopak.com/how-to-make-theater-mode-the-default-for-youtube/
    // https://medium.com/swlh/building-an-application-with-electron-js-part-2-e62c23e4eb69
    const cookie = { url: 'https://www.youtube.com', name: 'wide', value: '1' }
    session.defaultSession.cookies.set(cookie)
        .then(() => {
            // success
        }, (error) => {
            console.error(error)
        })

    // Open links with External Browser
    // https://stackoverflow.com/a/67409223
    win.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Hardware Acceleration',
            type: 'checkbox',
            checked: getHA(),
            click({ checked }) {
                setHA(checked)
                dialog.showMessageBox(
                    null,
                    {
                        type: 'info',
                        title: 'info',
                        message: 'Exiting Applicatiom, as Hardware Acceleration setting has been changed...'
                    })
                    .then(result => {
                      if (result.response === 0) {
                        app.relaunch();
                        app.exit()
                      }
                    }
                )
            }
        },
        {
            label: 'Clear Cache',
            click: () => {
                session.defaultSession.clearStorageData()
                app.relaunch();
                app.exit();
            }
        },
        {
            label: 'Reload',
            click: () => win.reload()
        },
        {
            label: 'Back',
            click: () => {
                if (win.webContents.canGoBack()) win.webContents.goBack();
            }
        },
        {
            label: 'Forward',
            click: () => {
                if (win.webContents.canGoForward()) win.webContents.goForward();
            }
        },
        {
            label: 'Picture-in-Picture (Ctrl+Alt+P)',
            click: () => triggerPictureInPicture(win)
        },
        {
            label: 'Show/Hide Window (Ctrl+Alt+Y)',
            click: () => toggleWindowVisibility(win)
        },
        {
            label: 'Minimize to Tray on Close',
            type: 'checkbox',
            checked: getMinimizeToTray(),
            click({ checked }) {
                setMinimizeToTray(checked)
            }
        },
        {
            label: 'Quit',
            type: 'normal',
            role: 'quit'
        }
    ])

    let tray = null
    if (process.platform == 'darwin') {
        const icon = nativeImage.createFromPath(__dirname + '/images/YouTube.icns')
        tray = new Tray(icon)
    } else if (process.platform == 'win32') {
        const icon = nativeImage.createFromPath(__dirname + '/images/YouTube.ico')
        tray = new Tray(icon)
    } else if (process.platform == 'linux') {
        const icon = nativeImage.createFromPath(__dirname + '/images/YouTube.png')
        tray = new Tray(icon)
    }

    tray.setToolTip('YouTube Desktop')
    tray.setTitle('YouTube Desktop')
    tray.setContextMenu(contextMenu)

    // Single click toggles the window back after a minimize-to-tray (#6).
    tray.on('click', () => toggleWindowVisibility(win));
};

app.whenReady().then(async () => {
    // Widevine CDM is a component installed by castlabs' Electron fork;
    // without waiting for it, the first window can load before the CDM is
    // ready, which is exactly when DRM'd video fails silently.
    try {
        await components.whenReady();
        widevineReady = true;
    } catch (error) {
        console.error('Widevine components unavailable; video playback cannot start:', error);
    }
    createWindow()

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })

    // Global (OS-wide) so they still work when the window is hidden/
    // unfocused -- a local accelerator wouldn't fire once there's no
    // focused window left to receive it.
    globalShortcut.register('CommandOrControl+Alt+Y', () => {
        if (mainWindow) toggleWindowVisibility(mainWindow);
    });
    globalShortcut.register('CommandOrControl+Alt+P', () => {
        if (mainWindow) triggerPictureInPicture(mainWindow);
    });
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})

app.on('before-quit', () => {
    isQuitting = true;
})

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
})
