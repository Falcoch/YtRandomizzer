// ---------- HTML Objects ----------

const TxtWindow  = document.getElementById("P-Window-Title");

const SelList    = document.getElementById("Select-Playlist");
const SelSearch  = document.getElementById("Select-Search");

const BtnShuffle = document.getElementById("Btn-Shuffle");
const BtnLoad    = document.getElementById("Btn-Load");
const BtnNext    = document.getElementById("Btn-Next");
const BtnPrev    = document.getElementById("Btn-Prev");
const BtnDisplay = document.getElementById("Btn-Display");

const ImgDisplay = document.getElementById("Img-Ghost");

const InpList    = document.getElementById("Inp-Playlist");
const InpToken   = document.getElementById("Inp-Token");
const InpSearch  = document.getElementById("Inp-Search");
const ChkFollow  = document.getElementById("Chb-Follow-Search");

const DivNav     = document.getElementById("Div-Navigation");
const DivList    = document.getElementById("Div-List");
const DivSearch  = document.getElementById("Div-Searchlist");
const DivResult  = document.getElementById("Div-Searchlist-Result");

const TxtTitle   = document.getElementById("P-Media-Title");
const TxtCount   = document.getElementById("P-Playlist-Count");

const DivRestore = document.getElementById("Div-Restore");
const TxtRestore = document.getElementById("P-Restore-Info");
const BtnRestore = document.getElementById("Btn-Restore");
const BtnForget  = document.getElementById("Btn-Forget");

const DlgMessage = document.getElementById("Dlg-Message");
const TxtDialog  = document.getElementById("P-Dialog-Text");
const BtnDialog  = document.getElementById("Btn-Dialog-Ok");

const BtnLoop    = document.getElementById("Btn-Loop");
const ImgLoop    = document.getElementById("Img-Loop");

const BtnCase    = document.getElementById("Btn-Case");
const ImgCase    = document.getElementById("Img-Case");
const BtnRegex   = document.getElementById("Btn-Regex");
const ImgRegex   = document.getElementById("Img-Regex");

const BtnFav     = document.getElementById("Btn-Favorite");
const ImgFav     = document.getElementById("Img-Favorite");
const BtnOnlyFav = document.getElementById("Btn-Only-Favorites");
const ImgOnlyFav = document.getElementById("Img-Only-Favorites");

// ---------- Default State ----------

const Settings =
{
    IdleVideo: "GWf9_qSrnOM",
    SaveVersion: 1,
    IdPattern: /^[A-Za-z0-9_-]{10,}$/,
    Keys:
    {
        Queue:      "YtRandomizzer.queue",
        Pos:        "YtRandomizzer.pos",
        Favorites:  "YtRandomizzer.favorites",
        ApiKey:     "YtRandomizzer.apiKey"
    }
};

// YouTube player, null until the player is ready
let Player = null;

const Queue =
{
    Videos: [],
    Index: 0,
    Loop: false
};

const Filter =
{
    MatchCase: false,
    UseRegex: false,
    OnlyFavorites: false
};

const Library =
{
    // Map: video Id -> Title
    Favorites: ReadFavorites()
};

// ---------- Initialisation ----------

Init();

function Init()
{
    const Tag = document.createElement('script');

    Tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(Tag);

    HidePanels();
    InpToken.value = ReadKey();

    UpdateTitlebar();
    navigator.windowControlsOverlay?.addEventListener("geometrychange", UpdateTitlebar);

    const StoredCount = ReadQueueCount();
    if(StoredCount > 0)
        ShowRestore(StoredCount);
}

// Function name imposed by Youtube player
// eslint-disable-next-line no-unused-vars
function onYouTubeIframeAPIReady()
{
    new YT.Player("IFrame-Media-Player-Placeholder",
    {
        height: '360',
        width: '640',
        events:
        {
            'onReady': (e) =>
            {
                Player = e.target;
                PlayIdle();
            },
            'onStateChange': (e) =>
            {
                if(e.data === YT.PlayerState.PLAYING)
                    SetPlayable(Queue.Index, true);

                if(e.data === YT.PlayerState.ENDED)
                {
                    if(Queue.Loop)
                        PlayAt(Queue.Index);
                    else
                        GoNext();
                }
            },
            'onError': (e) => 
            {
                console.log("Error " + e.data + " : " + Queue.Videos[Queue.Index]?.Title);
                SetPlayable(Queue.Index, false);
                GoNext();
            }
        }
    });
}

// ---------- UserInput ----------

function GetKey()
{
    return InpToken.value.trim();
}

function GetListIds()
{
    const Ids = [];

    InpList.value.split(/\r\n|\r|\n/).forEach((line) =>
    {
        const Text = line.trim();
        let id;

        if(!Text)
            return;

        try
        {
            id = new URL(Text).searchParams.get('list');
        }
        catch
        {
            id = Text;
        }

        if(id && Settings.IdPattern.test(id))
            Ids.push(id);
    });

    return [...new Set(Ids)];
}

function TogglePause()
{
    if(Player.getPlayerState() === YT.PlayerState.PLAYING)
        Player.pauseVideo();
    else
        Player.playVideo();
}

function ToggleMute()
{
    if(Player.isMuted())
        Player.unMute();
    else
        Player.mute();
}

function ToggleLoop()
{
    Queue.Loop = !Queue.Loop;
    SetToggle(BtnLoop, ImgLoop, "Loop", Queue.Loop);
}

function ToggleCase()
{
    Filter.MatchCase = !Filter.MatchCase;
    SetToggle(BtnCase, ImgCase, "Case", Filter.MatchCase);
    UpdateSearch();
}

function ToggleRegex()
{
    Filter.UseRegex = !Filter.UseRegex;
    SetToggle(BtnRegex, ImgRegex, "Regex", Filter.UseRegex);
    UpdateSearch();
}

function ToggleOnlyFavorites()
{
    Filter.OnlyFavorites = !Filter.OnlyFavorites;
    SetToggle(BtnOnlyFav, ImgOnlyFav, "Favorite", Filter.OnlyFavorites);
    UpdateSearch();
}

function ToggleFavorite(index)
{
    const Video = Queue.Videos[index];

    if(!Video)
        return;

    if(!Library.Favorites.delete(Video.Id))
        Library.Favorites.set(Video.Id, Video.Title);

    SaveFavorites();
    UpdateFavorite();

    Queue.Videos.forEach((video, i) =>
    {
        if(video.Id !== Video.Id)
            return;

        SelList.options[i].text = GetLabel(video, i);

        const Result = SelSearch.querySelector(`option[value="${i}"]`);

        if(Result)
            Result.text = GetLabel(video, i);
    });

    if(Filter.OnlyFavorites)
    {
        const Selected = SelSearch.value;

        UpdateSearch();
        SelSearch.value = Selected;
    }
}

function OnContextMenu(e)
{
    if(!e.target.matches("option"))
        return;

    e.preventDefault();
    ToggleFavorite(e.target.value);
}

// ---------- Server Communication ----------

async function FetchList(id, key)
{
    const Res = await fetch(`/api/playlist/${id}`,
    {
        headers: key ? { 'x-api-key': key } : {}
    });

    const Data = await Res.json();

    if(!Res.ok)
        throw new Error(Data.error || "API error");

    return Data;
}

async function FetchAll(ids)
{
    const Results = await Promise.allSettled(ids.map((id) => FetchList(id, GetKey())));
    const Videos  = [];
    const Errors  = [];

    Results.forEach((result, i) =>
    {
        if(result.status === "fulfilled")
            Videos.push(...result.value);
        else
            Errors.push({ Id: ids[i], Message: result.reason.message });
    });

    return { Videos, Errors };
}

// ---------- Loading ----------

async function LoadLists(shuffle)
{
    if(!Player)
    {
        ShowMessage("The YouTube player is not ready yet. Try again in a moment.");
        return;
    }

    const Ids = GetListIds();

    if(Ids.length === 0)
    {
        ShowMessage("No valid playlist link found.");
        return;
    }

    let errors;

    try
    {
        const Result = await FetchAll(Ids);
        let videos = Result.Videos;

        errors = Result.Errors;

        if(videos.length === 0)
        {
            // Same cause for every playlist (invalid key, quota...): show it once
            const Messages = [...new Set(errors.map((error) => error.Message))];

            ShowMessage(Messages.join("\n") || "No playable video found in these playlists.");
            return;
        }

        if(shuffle)
            videos = Shuffle(videos);

        ClearList();
        AddVideos(videos);
        SaveQueue();
        DivRestore.hidden = true;
    }
    catch(e)
    {
        ShowMessage(e.message);
        return;
    }

    StartPlayer();

    if(errors.length > 0)
    {
        const Lines = errors.map((error) => `${error.Id}: ${error.Message}`);
        ShowMessage(`${errors.length} playlist(s) could not be loaded:\n${Lines.join("\n")}`);
    }
}

function Shuffle(list)
{
    for(let i = list.length - 1; i > 0; i--)
    {
        const J = Math.floor(Math.random() * (i + 1));

        [list[i], list[J]] = [list[J], list[i]];
    }

    return list;
}

function AddVideos(videos)
{
    const Frag = document.createDocumentFragment();

    videos.forEach((video, i) =>
    {
        const Pos = Queue.Videos.length + i;

        Frag.append(new Option(GetLabel(video, Pos), Pos));
    });

    SelList.disabled = false;
    SelList.append(Frag);

    Queue.Videos = Queue.Videos.concat(videos);
    UpdateSearch();
}

function ClearList()
{
    ClearResults();
    InpSearch.value = "";
    InpSearch.classList.remove("Invalid");

    Queue.Videos = [];
    Queue.Index = 0;

    SelList.disabled = true;
    SelList.innerHTML = "";
    SelList.selectedIndex = 0;
}

// ---------- Reading ----------

function PlayIdle()
{
    Player.loadVideoById(Settings.IdleVideo);
    Player.mute();
    Player.playVideo();

    HidePanels();
}

function StartPlayer(index = 0, time = 0)
{
    PlayAt(index, time);
    Player.unMute();
    Player.playVideo();

    SetTitleHidden(false);
    SetNavHidden(false);
    SetBarHidden(false);
    SetListHidden(false);
}

function PlayAt(index, time = 0)
{
    const Video = Queue.Videos[index];

    if(!Video)
        return;

    Queue.Index = Number(index);
    SelList.selectedIndex = Queue.Index;

    Player.loadVideoById({ videoId: Video.Id, startSeconds: time });

    UpdateCount();
    UpdateTitle();
    UpdateFavorite();
    SavePos(time);
}

function PlayNext()
{
    PlayAt((Queue.Index + 1) % Queue.Videos.length);
}

function PlayPrev()
{
    PlayAt((Queue.Index - 1 + Queue.Videos.length) % Queue.Videos.length);
}

function PlayNextSearch()
{
    if(SelSearch.options.length <= 0)
        return;

    let pos = ++SelSearch.selectedIndex;
    if(pos >= SelSearch.options.length)
    {
        pos = 0;
        SelSearch.selectedIndex = 0;
    }

    PlayAt(SelSearch.options[pos].value);
}

function PlayPrevSearch()
{
    if(SelSearch.options.length <= 0)
        return;

    let pos = --SelSearch.selectedIndex;
    if(pos < 0)
    {
        pos = SelSearch.options.length - 1;
        SelSearch.selectedIndex = SelSearch.options.length - 1;
    }

    PlayAt(SelSearch.options[pos].value);
}

function GoNext()
{
    if(ChkFollow.checked && SelSearch.options.length > 0)
        PlayNextSearch();
    else
        PlayNext();
}

function GoPrev()
{
    if(ChkFollow.checked && SelSearch.options.length > 0)
        PlayPrevSearch();
    else
        PlayPrev();
}

// ---------- Searching ----------

function Match(left, right)
{
    if(Filter.UseRegex)
        return new RegExp(right, Filter.MatchCase ? "" : "i").test(left);

    if(Filter.MatchCase)
        return left.includes(right);

    return left.toLowerCase().includes(right.toLowerCase());
}

function UpdateSearch()
{
    InpSearch.classList.remove("Invalid");

    if(InpSearch.value.length >= 2 || Filter.OnlyFavorites)
        Search(InpSearch.value);
    else
    {
        ClearResults();
        SetResultsHidden(true);
    }
}

function Search(text)
{
    const Frag = document.createDocumentFragment();

    try
    {
        Queue.Videos.forEach((video, i) =>
        {
            if(Filter.OnlyFavorites && !Library.Favorites.has(video.Id))
                return;

            if(Match(video.Title, text))
            {
                const Item = new Option(GetLabel(video, i), i);

                Item.classList.toggle("Unplayable", video.Playable === false);
                Frag.append(Item);
            }
        });
    }
    catch
    {
        InpSearch.classList.add("Invalid");
        return;
    }

    ClearResults();
    SelSearch.disabled = false;
    SelSearch.append(Frag);

    SetResultsHidden(SelSearch.options.length === 0);
}

function ClearResults()
{
    SelSearch.disabled = true;
    SelSearch.innerHTML = "";
    SelSearch.selectedIndex = 0;
}

// ---------- Display ----------

function SetToggle(button, image, icon, state)
{
    image.src = `assets/${state ? "" : "No"}${icon}.png`;
    button.setAttribute("aria-pressed", state);
}

function GetLabel(video, index)
{
    return index + (Library.Favorites.has(video.Id) ? " ★ " : " | ") + video.Title;
}

function UpdateFavorite()
{
    SetToggle(BtnFav, ImgFav, "Favorite", Library.Favorites.has(Queue.Videos[Queue.Index].Id));
}

function SetPlayable(index, state)
{
    const Video = Queue.Videos[index];

    if(!Video)
        return;

    Video.Playable = state;
    SelList.options[index].classList.toggle("Unplayable", !state);

    // The video may also be shown in the search results
    SelSearch.querySelector(`option[value="${index}"]`)?.classList.toggle("Unplayable", !state);
}

function UpdateCount()
{
    TxtCount.innerText = "Current Song: " + (Queue.Index + 1) + "/" + Queue.Videos.length;
}

function UpdateTitle()
{
    let title = Queue.Videos[Queue.Index].Title;
    TxtTitle.innerText = title;
    document.title = "YtRandomizzer - " + title;
    TxtWindow.innerText = "YtRandomizzer - " + title;
}

function UpdateTitlebar()
{
    const Shown = navigator.windowControlsOverlay?.visible === true;
    document.body.classList.toggle("Desktop", Shown);
}

function SetNavHidden(state)
{
    DivNav.hidden = state;
}

function SetBarHidden(state)
{
    DivSearch.hidden = state;
}

function SetResultsHidden(state)
{
    DivResult.hidden = state;
}

function SetListHidden(state)
{
    DivList.hidden = state;
}

function SetTitleHidden(state)
{
    TxtTitle.hidden = state;
}

function HidePanels()
{
    SetTitleHidden(true);
    SetNavHidden(true);
    SetResultsHidden(true);
    SetBarHidden(true);
    SetListHidden(true);
}

// ---------- Saving ----------

function SaveQueue()
{
    const Data = { Version: Settings.SaveVersion, Lists: InpList.value, Videos: Queue.Videos };

    try
    {
        localStorage.setItem(Settings.Keys.Queue, JSON.stringify(Data));
    }
    catch(e)
    {
        console.warn("Queue could not be saved:", e);
    }
}

function SavePos(time)
{
    const Data = { Index: Queue.Index, Time: Math.floor(time) };

    try
    {
        localStorage.setItem(Settings.Keys.Pos, JSON.stringify(Data));
    }
    catch(e)
    {
        console.warn("Position could not be saved:", e);
    }
}

function SaveCurrent()
{
    if(Player && Queue.Videos.length > 0)
        SavePos(Player.getCurrentTime());
}

function ReadJson(key)
{
    try
    {
        return JSON.parse(localStorage.getItem(key));
    }
    catch
    {
        return null;
    }
}

function ReadQueue()
{
    const Stored = ReadJson(Settings.Keys.Queue);

    if(Stored?.Version !== Settings.SaveVersion || !Stored.Videos?.length)
        return null;

    return Stored;
}

function ReadQueueCount()
{
    const Stored = ReadQueue();
    return Stored ? Stored.Videos.length : 0;
}

function ReadPos()
{
    return ReadJson(Settings.Keys.Pos) || { Index: 0, Time: 0 };
}

function SaveFavorites()
{
    const Data = [...Library.Favorites].map(([Id, Title]) => ({ Id, Title }));

    try
    {
        localStorage.setItem(Settings.Keys.Favorites, JSON.stringify(Data));
    }
    catch(e)
    {
        console.warn("Favorites could not be saved:", e);
        ShowMessage("Your favorites could not be saved.");
    }
}

function SaveKey()
{
    try
    {
        if(GetKey())
            localStorage.setItem(Settings.Keys.ApiKey, GetKey());
        else
            localStorage.removeItem(Settings.Keys.ApiKey);
    }
    catch(e)
    {
        console.warn("API key could not be saved:", e);
    }
}

function ReadKey()
{
    try
    {
        return localStorage.getItem(Settings.Keys.ApiKey) || "";
    }
    catch
    {
        return "";
    }
}

function ReadFavorites()
{
    const Stored = ReadJson(Settings.Keys.Favorites);

    if(!Array.isArray(Stored))
        return new Map();

    return new Map(Stored.map((video) => [video.Id, video.Title]));
}

function ShowRestore(count)
{
    TxtRestore.innerText = `Resume your last session? (${count} videos)`;
    DivRestore.hidden = false;
}

function RestoreState()
{
    const Stored = ReadQueue();

    if(!Player)
    {
        ShowMessage("The YouTube player is not ready yet. Try again in a moment.");
        return;
    }

    if(!Stored)
        return;

    // Read before StartPlayer, which saves a new position
    const Pos = ReadPos();

    InpList.value = Stored.Lists;

    ClearList();
    AddVideos(Stored.Videos);
    StartPlayer(Math.min(Pos.Index, Queue.Videos.length - 1), Pos.Time);

    DivRestore.hidden = true;
}

function ForgetState()
{
    localStorage.removeItem(Settings.Keys.Queue);
    localStorage.removeItem(Settings.Keys.Pos);

    DivRestore.hidden = true;
}

function ShowMessage(text)
{
    TxtDialog.innerText = text;
    DlgMessage.showModal();
}

BtnDialog.addEventListener("click", () => DlgMessage.close());

// ---------- Events ----------

document.addEventListener("keydown", e => 
{
    // Typing in a field, or a message is open: keys keep their normal role
    if(e.target.matches("input, textarea") || DlgMessage.open)
        return;

    // Key held down, Ctrl/Alt combos, or nothing loaded yet: do nothing
    if(e.repeat || e.ctrlKey || e.altKey || e.metaKey || Queue.Videos.length === 0)
        return;

    switch(e.key)
    {
        case " ":
            TogglePause();
        break;

        case "ArrowRight":
            GoNext();
        break;

        case "ArrowLeft":
            GoPrev();
        break;

        case "m":
        case "M":
            ToggleMute();
        break;

        case "n":
        case "N":
            if(!e.shiftKey)
                return;

            GoNext();
        break;

        case "p":
        case "P":
            if(!e.shiftKey)
                return;

            GoPrev();
        break;

        case "f":
        case "F":
            ToggleFavorite(Queue.Index);
        break;

        case "l":
        case "L":
            ToggleLoop();
        break;

        default:
            return;
    }

    e.preventDefault();
});

BtnLoad.addEventListener("click", () => LoadLists(false));
BtnShuffle.addEventListener("click", () => LoadLists(true));

BtnNext.addEventListener("click", GoNext);
BtnPrev.addEventListener("click", GoPrev);

BtnLoop.addEventListener("click", ToggleLoop);

BtnDisplay.addEventListener("click", () =>
{
    if(!Player)
        return;

    const Frame  = Player.getIframe();
    const Hidden = window.getComputedStyle(Frame).display === 'none';

    Frame.style.setProperty("display", Hidden ? "block" : "none", "important");
    ImgDisplay.src = Hidden ? "assets/Show.png" : "assets/Hide.png";
});

SelList.addEventListener("change", (e) => PlayAt(e.target.value));
SelSearch.addEventListener("change", (e) => PlayAt(e.target.value));

InpToken.addEventListener("change", SaveKey);

InpSearch.addEventListener("input", UpdateSearch);
BtnCase.addEventListener("click", ToggleCase);
BtnRegex.addEventListener("click", ToggleRegex);
BtnOnlyFav.addEventListener("click", ToggleOnlyFavorites);

BtnFav.addEventListener("click", () => ToggleFavorite(Queue.Index));
SelList.addEventListener("contextmenu", OnContextMenu);
SelSearch.addEventListener("contextmenu", OnContextMenu);

BtnRestore.addEventListener("click", RestoreState);
BtnForget.addEventListener("click", ForgetState);

setInterval(SaveCurrent, 5000);
window.addEventListener("pagehide", SaveCurrent);