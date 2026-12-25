const Electron = require('electron');

const { Port, Listen } = require('./Server.js');

Electron.app.whenReady().then(Listen).then(OnStart).catch(OnError);

function OnStart()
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

    Win.webContents.setWindowOpenHandler(({ url }) =>
    {
        if (/^https?:\/\//.test(url)) 
            Electron.shell.openExternal(url);
        
        return { action: 'deny' };
    });

    Win.loadURL(`http://localhost:${Port}/`);
}

function OnError(error)
{
    console.error(error.message);
    Electron.dialog.showErrorBox("YtRandomizzer could not start", error.message);
    Electron.app.exit(1);
}
