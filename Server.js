const Path = require('path');
require('dotenv').config({ path: Path.join(__dirname, '.env') });

const Express = require('express');

const App       = Express();
const Port      = Number(GetArguments(['--port', '-p']) || process.env.PORT) || 3000;
const ServerKey = process.env.API_KEY;
const CacheTtl  = 5 * 60 * 1000;
const Cache     = new Map();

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

App.use(Express.static(Path.join(__dirname, 'public')));

App.use('/api', (req, res, next) =>
{
    const Site = req.get('sec-fetch-site');

    if(Site && Site !== 'same-origin')
        return res.status(403).json({ error: "Forbidden" });

    next();
});

App.get('/api/playlist/:id', async (req, res) =>
{
    try
    {
        const Key = req.get('x-api-key') || ServerKey;

        if(!Key)
            return res.status(401).json({ error: "A YouTube API key is required. Paste yours into the YouTube API Key field." });

        const Videos = await GetList(req.params.id, Key);

        res.json(Videos);
    }
    catch(err)
    {
        res.status(err.status || 500).json({ error: err.message });
    }
});

async function GetList(id, key)
{
    const Hit = Cache.get(id);

    if(Hit && Date.now() - Hit.time < CacheTtl)
        return Hit.videos;

    const Videos = await FetchList(id, key);

    Cache.set(id, { time: Date.now(), videos: Videos });
    return Videos;
}

async function FetchList(id, key)
{
    const Videos = [];
    let token = '';

    do
    {
        const Url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');

        Url.searchParams.set('part', 'snippet,contentDetails');
        Url.searchParams.set('maxResults', '50');
        Url.searchParams.set('playlistId', id);
        Url.searchParams.set('key', key);

        if(token)
            Url.searchParams.set('pageToken', token);

        const Res  = await fetch(Url);
        const Data = await Res.json();

        if(Data.error)
        {
            const Err = new Error(Data.error.message);

            Err.status = Data.error.code;
            throw Err;
        }

        Data.items.forEach((item) =>
        {
            const Title = item.snippet.title;

            if(Title === "Private video" || Title === "Deleted video")
                return;

            Videos.push({ Id: item.contentDetails.videoId, Title: Title });
        });

        token = Data.nextPageToken || '';
    }
    while(token);

    console.log(`Loading ${id} (${Videos.length} medias)`)
    return Videos;
}

function Listen()
{
    return new Promise((resolve, reject) =>
    {
        App.listen(Port, '127.0.0.1', (err) =>
        {
            if(!err)
            {
                console.log("Site running on http://localhost:" + Port);
                resolve();
                return;
            }

            if(err.code === 'EADDRINUSE')
                reject(new Error(`Port ${Port} is already in use. YtRandomizzer may already be running. Close it, or choose another port with --port.`));
            else
                reject(err);
        });
    });
}

if(require.main === module)
{
    Listen().catch((err) =>
    {
        console.error(err.message);
        process.exitCode = 1;
    });
}

module.exports = { Port, Listen };
