const Electron = require('electron');

const { Port } = require('./Server.js');

Electron.app.whenReady().then(() =>
{
    const Win = new Electron.BrowserWindow(
    {
        width: 1280,
        height: 900,
        autoHideMenuBar: true,
        icon: require('path').join(__dirname, 'public', 'assets', 'Favicon.png'),
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#000000',
            symbolColor: '#ffffff',
            height: 32
        },
    });

    Win.loadURL(`http://localhost:${Port}/`);
});
