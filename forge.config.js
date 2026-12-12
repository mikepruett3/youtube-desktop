module.exports = {
  packagerConfig: {
    asar: true,
    executableName: 'youtube-desktop',
    icon: __dirname + '/images/YouTube',
    // electron-packager otherwise tries to download the zip from the
    // official electron/electron releases, where this +wvcus tag doesn't
    // exist -- it only exists on castlabs' own releases.
    download: {
      mirrorOptions: {
        mirror: 'https://github.com/castlabs/electron-releases/releases/download/',
      },
    },
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        iconUrl: 'https://raw.githubusercontent.com/mikepruett3/youtube-desktop/main/images/YouTube.ico',
        setupIcon: __dirname + './images/YouTube.ico'
      },
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
      config: {
        icon: './images/YouTube.png'
      },
    },
    {
      name: '@electron-forge/maker-deb',
      config: {
        icon: './images/YouTube.png'
      },
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {
        icon: './images/YouTube.png'
      },
    },
    {
      name: '@reforged/maker-appimage',
      platforms: ['linux'],
      config: {
        options: {
          name: 'youtube-desktop',
          bin: 'youtube-desktop',
          icon: './images/YouTube.png',
          desktopFile: __dirname + '/youtube-desktop.desktop',
          categories: ['AudioVideo', 'Video'],
        },
      },
    },
  ],
  publishers: [
    {
      name: '@electron-forge/publisher-github',
      config: {
        repository: {
          owner: 'mikepruett3',
          name: 'youtube-desktop'
        }
      }
    }
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
  ],
};
