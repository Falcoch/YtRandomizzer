const Electron = require('electron');

require('./Server.js');

const Port = Number(GetArguments(['--port', '-p']) || process.env.PORT) || 3000;

function GetArguments(names)
{
    const Argv = process.argv;
    for(let i = 0; i < Argv.length; i++)
    {
        for(const Name of names)
        {
            if(Argv[i] === Name)
                return Argv[i + 1];

            if(Argv[i].startsWith(Name + "="))
                return Argv[i].slice(Name.length + 1);
        }
    }

    return null;
}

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
