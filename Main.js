const Electron = require('electron');

const { Port, Listen } = require('./Server.js');

Electron.app.whenReady().then(Listen).then(OpenWindow).catch((err) =>
{
    console.error(err.message);
    Electron.dialog.showErrorBox("YtRandomizzer could not start", err.message);
    Electron.app.exit(1);
});

function OpenWindow()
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
}
