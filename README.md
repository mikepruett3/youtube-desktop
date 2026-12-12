# YouTube Desktop

![YouTube](https://github.com/mikepruett3/youtube-desktop/blob/main/images/YouTube.png?raw=true)

YouTube Desktop is a simple Desktop application for watching YouTube, built using [ElectronJS](https://www.electronjs.org).

## Features

- Video playback with Widevine DRM support, via a [castlabs/electron-releases](https://github.com/castlabs/electron-releases) build of Electron (see [Note on DRM and ad-blocking](#note-on-drm-and-ad-blocking) below)
- Control for Hardware Acceleration
- Minimize to Tray on Close - off by default; enable it from the tray menu and closing the window hides it to the tray instead of quitting
- Picture-in-Picture - from the tray menu, or the `Ctrl+Alt+P` hotkey. Opens a real, independent, always-on-top window (Chromium's native PiP), not just an in-app overlay
- Show/Hide window hotkey (`Ctrl+Alt+Y`) - works even while the window is minimized to the tray
- Back / Forward navigation - mouse back/forward buttons, or Back/Forward entries in the tray menu
- Single-instance lock - launching the app again focuses the existing window instead of starting a second, conflicting copy
- Offline fallback page - shows a friendly message instead of a blank window when there's no network connection
- Clear Cache and Reload options, from the tray menu

## Note on DRM and ad-blocking

This app used to ship with a built-in ad/tracker blocker ([@ghostery/adblocker-electron](https://www.npmjs.com/package/@ghostery/adblocker-electron)). It's gone now, and video playback depends on a non-standard Electron build. Both changes came out of the same investigation: fixing black-screen video playback required switching to a special Electron build with Widevine DRM support, and while verifying that fix the ad-blocker turned out to be causing a separate, intermittent crash that could silently break playback on its own. It was removed rather than shipped alongside a feature it was breaking. Full writeup in [issue #12](https://github.com/mikepruett3/youtube-desktop/issues/12).

## Installation

Dowload the latest [release](https://github.com/mikepruett3/youtube-desktop/releases) for Windows, Linux and MacOS.

For Windows... a standard Exectuable is provided, as well as a NuGet package. RPM and DEB packages are availbe for Linux Distrubtions (not tested!).

## Launching

To run, just launch the executable via the Desktop Shortcut, or the Executable directly.

## Building

To build locally, clone the repository and install the dependencies.

```powershell
git clone https://github.com/mikepruett3/youtube-desktop.git
cd youtube-desktop
npm install
```

To run the application locally.

```powershell
npm run test
```

To build the application installer.

```powershell
npm run make
```

## Dependencies

- [electron](https://www.electronjs.org/) - pinned to a [castlabs/electron-releases](https://github.com/castlabs/electron-releases) build for Widevine DRM support
- [electron-forge](https://www.electronforge.io/) - including its Squirrel/zip/deb/rpm/dmg makers, the publisher-github plugin, and [@reforged/maker-appimage](https://github.com/SpacingBat3/ReForged) for Linux AppImage builds
- [electron-store](https://github.com/sindresorhus/electron-store) - persists settings like Hardware Acceleration and Minimize to Tray
- [electron-squirrel-startup](https://github.com/electron/forge/tree/main/packages/utils/squirrel-startup) - Windows installer housekeeping
- [electron-prompt](https://github.com/p-sam/electron-prompt)

## Errata

Logo borrowed from [Wikipedia](https://commons.wikimedia.org/wiki/File:YouTube_social_white_circle_(2017).svg)