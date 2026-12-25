<div align="center">

![YtRandomizzer logo](public/assets/Logo.png)

**Load, merge and shuffle your YouTube playlists.**

</div>

---

<div align="center">

![Version](https://img.shields.io/github/package-json/v/Falcoch/YtRandomizzer)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F0DB4F?logo=javascript)](https://fr.wikipedia.org/wiki/JavaScript)
[![Git](https://img.shields.io/badge/Git-F05032?logo=git&logoColor=white)](https://git-scm.com)
[![VS Code](https://img.shields.io/badge/VS_Code-007ACC?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyBmaWxsPSJ3aGl0ZSIgcm9sZT0iaW1nIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI%2BPHRpdGxlPlZpc3VhbCBTdHVkaW8gQ29kZTwvdGl0bGU%2BPHBhdGggZD0iTTIzLjE1IDIuNTg3TDE4LjIxLjIxYTEuNDk0IDEuNDk0IDAgMCAwLTEuNzA1LjI5bC05LjQ2IDguNjMtNC4xMi0zLjEyOGEuOTk5Ljk5OSAwIDAgMC0xLjI3Ni4wNTdMLjMyNyA3LjI2MUExIDEgMCAwIDAgLjMyNiA4Ljc0TDMuODk5IDEyIC4zMjYgMTUuMjZhMSAxIDAgMCAwIC4wMDEgMS40NzlMMS42NSAxNy45NGEuOTk5Ljk5OSAwIDAgMCAxLjI3Ni4wNTdsNC4xMi0zLjEyOCA5LjQ2IDguNjNhMS40OTIgMS40OTIgMCAwIDAgMS43MDQuMjlsNC45NDItMi4zNzdBMS41IDEuNSAwIDAgMCAyNCAyMC4wNlYzLjkzOWExLjUgMS41IDAgMCAwLS44NS0xLjM1MnptLTUuMTQ2IDE0Ljg2MUwxMC44MjYgMTJsNy4xNzgtNS40NDh2MTAuODk2eiIvPjwvc3ZnPg%3D%3D)](https://code.visualstudio.com)
[![Node.js](https://img.shields.io/badge/Node.js-22.13+-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![npm](https://img.shields.io/badge/npm-CB3837?logo=npm&logoColor=white)](https://www.npmjs.com)
[![Electron](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)](https://www.electronjs.org)
[![Claude](https://img.shields.io/badge/Claude-Opus-D97757?logo=claude&logoColor=white)](https://claude.com)

</div>
 

**<span style="color:#FF0042">Yt</span>Randomi<span style="color:#FFC300">zz</span>er** is a web and desktop application that **loads and shuffles** multiple YouTube playlists so you can watch or listen to them as a single queue. The whole list is loaded and shuffled at once, so every video gets an equal chance to come up.

The project is born from the need to load mutiple playlist at low memory cost.

## Features

- **Multiple playlists**: merge as many playlists as you want into one queue, in order or shuffled
- **Search**: filter the queue by title, with optional case matching and regular expressions
- **Follow the search**: play only the videos matching your search
- **Favorites**: mark videos with a ★ and show only those
- **Resume**: pick up your last queue where you left off
- **Audio-style listening**: hide the video and keep the sound playing
- **Loop**: repeat the current video

## Getting started

You need [Node.js](https://nodejs.org/) 22.13 or newer and a [YouTube Data API v3 key](https://developers.google.com/youtube/v3/getting-started).

```bash
git clone https://github.com/Falcoch/YtRandomizzer.git
cd YtRandomizzer
npm install
```

Create a `.env` file at the root of the project:

```ini
API_KEY=your_youtube_api_key
PORT=3000
```

`PORT` is optional and defaults to `3000`. The `--port` (or `-p`) option overrides it, for example `npm run web -- --port 4000`. You can also leave out `API_KEY` and paste a key into the app's **YouTube API Key** field instead. The app remembers it, unencrypted, in its local storage; clear the field to remove it.

Then start the version you prefer:

| Command | Result |
|---|---|
| `npm start` | Desktop application (Electron) |
| `npm run web` | Web version on <http://localhost:3000> |

## Usage

1. Paste your playlist links (or IDs) into the **Playlists** field, one per line.
2. Click **Load Playlist** to keep the original order, or **Shuffle Playlist** to randomize it.
3. Pick a video from the list, or let the queue play. Right-click a video to add it to your favorites.

Playlists must be public or unlisted.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Space` | Play / pause |
| `→` or `Shift` + `N` | Next video |
| `←` or `Shift` + `P` | Previous video |
| `M` | Mute / unmute |
| `F` | Add / remove favorite |
| `L` | Toggle loop |

## Building

| Command | Output |
|---|---|
| `npm run build:windows` | Portable Windows executable |
| `npm run build:linux` | Linux AppImage |

> [!NOTE]
> The `.env` file is not included in builds, so your API key stays private. Users paste their own key into the **YouTube API Key** field.

## AI usage 🤖

[Claude](https://claude.com) <span style="color:#D97757"> Opus </span> was used to help implement features, review and refactor code, and write documentation. All changes are reviewed by the author.
