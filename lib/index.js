"use strict";

const path = require("path")
    , os = require("os")
    , { app, BrowserWindow, Menu, ipcMain, clipboard, shell } = require("electron")
    , pty = require("node-pty")
    , Settings = require("./settings")
    , { resolveShell } = require("./shell")
    , { buildMenu } = require("./menu")
    ;

const APP_DIR = path.join(__dirname, "..", "app")
    , PRELOAD = path.join(APP_DIR, "preload.js")
    , IS_MAC = process.platform === "darwin"
    , REPOSITORY = "https://github.com/IonicaBizau/magnesium"
    ;

// The terminal processes, by the id of the web contents showing them
const terminals = new Map();

let settingsWindow = null
  , aboutWindow = null
  ;

const settingsFile = () => path.join(app.getPath("userData"), "settings.json");

// The settings, with the xterm.js theme the terminal windows need
const withTheme = settings => Object.assign({}, settings, {
    theme: Settings.toTheme(settings.colors)
});

/**
 * startDirectory
 * The directory to open the shell in: the one `magnesium` was run from,
 * or the home directory when the packed app is opened from a launcher.
 */
function startDirectory () {
    const cwd = process.cwd();
    if (app.isPackaged || cwd === path.parse(cwd).root) {
        return os.homedir();
    }
    return cwd;
}

function createTerminalWindow () {
    const win = new BrowserWindow({
        width: 900
      , height: 560
      , minWidth: 300
      , minHeight: 150
      , title: "Magnesium"
      , backgroundColor: Settings.read(settingsFile()).colors.background
      , webPreferences: {
            preload: PRELOAD
          , contextIsolation: true
          , nodeIntegration: false
        }
    });
    const id = win.webContents.id;
    win.webContents.on("destroyed", () => killTerminal(id));
    win.loadFile(path.join(APP_DIR, "index.html"));
    return win;
}

function openSingleWindow (current, doc, options) {
    if (current && !current.isDestroyed()) {
        current.focus();
        return current;
    }
    const win = new BrowserWindow(Object.assign({
        resizable: false
      , minimizable: false
      , maximizable: false
      , fullscreenable: false
      , autoHideMenuBar: true
      , webPreferences: {
            preload: PRELOAD
          , contextIsolation: true
          , nodeIntegration: false
        }
    }, options));
    win.loadFile(path.join(APP_DIR, doc));
    return win;
}

function killTerminal (id) {
    const term = terminals.get(id);
    if (!term) { return; }
    terminals.delete(id);
    try { term.kill(); } catch (e) {}
}

function spawnTerminal (sender, cols, rows) {
    const id = sender.id;
    killTerminal(id);

    const settings = Settings.read(settingsFile())
        , sh = resolveShell(settings.general.shell, process.platform, process.env)
        ;

    let term = null;
    try {
        term = pty.spawn(sh.file, sh.args, {
            name: "xterm-256color"
          , cols: cols
          , rows: rows
          , cwd: startDirectory()
          , env: Object.assign({}, process.env, {
                TERM: "xterm-256color"
              , COLORTERM: "truecolor"
              , TERM_PROGRAM: "Magnesium"
            })
        });
    } catch (err) {
        sender.send("pty:data", `\x1b[31mCannot start the shell (${sh.file}): ${err.message}\x1b[0m\r\nCheck the shell in the preferences.\r\n`);
        return;
    }

    terminals.set(id, term);

    term.onData(data => {
        if (!sender.isDestroyed()) {
            sender.send("pty:data", data);
        }
    });

    term.onExit(() => {
        if (terminals.get(id) !== term) { return; }
        terminals.delete(id);
        const win = BrowserWindow.fromWebContents(sender);
        if (win && !win.isDestroyed()) {
            win.close();
        }
    });

    if (settings.general.custom_command) {
        term.write(settings.general.custom_command + "\r");
    }
}

// Sends the action to the focused terminal, or runs the native edit
// action in the other windows (e.g. the settings form)
function editAction (channel, native) {
    return () => {
        const win = BrowserWindow.getFocusedWindow();
        if (!win) { return; }
        const contents = win.webContents;
        if (terminals.has(contents.id)) {
            if (channel === "terminal:paste") {
                Promise.resolve(clipboard.readText()).then(text => {
                    if (!contents.isDestroyed()) {
                        contents.send(channel, text);
                    }
                });
            } else {
                contents.send(channel);
            }
        } else {
            contents[native]();
        }
    };
}

function setMenu () {
    Menu.setApplicationMenu(Menu.buildFromTemplate(buildMenu({
        isMac: IS_MAC
      , actions: {
            about: () => {
                aboutWindow = openSingleWindow(aboutWindow, "about.html", {
                    width: 500
                  , height: 440
                  , title: "About Magnesium"
                });
            }
          , preferences: () => {
                settingsWindow = openSingleWindow(settingsWindow, "settings.html", {
                    width: 900
                  , height: 560
                  , title: "Magnesium Settings"
                });
            }
          , newWindow: createTerminalWindow
          , copy: editAction("terminal:copy", "copy")
          , paste: editAction("terminal:paste", "paste")
          , selectAll: editAction("terminal:selectAll", "selectAll")
          , openRepository: () => shell.openExternal(REPOSITORY)
        }
    })));
}

ipcMain.handle("pty:spawn", (ev, cols, rows) => {
    spawnTerminal(ev.sender, cols, rows);
});

ipcMain.on("pty:input", (ev, data) => {
    const term = terminals.get(ev.sender.id);
    if (term) { term.write(data); }
});

ipcMain.on("pty:resize", (ev, cols, rows) => {
    const term = terminals.get(ev.sender.id);
    if (term && cols > 0 && rows > 0) {
        try { term.resize(cols, rows); } catch (e) {}
    }
});

ipcMain.on("clipboard:write", (ev, text) => {
    if (typeof text === "string" && text) {
        Promise.resolve(clipboard.writeText(text)).catch(() => {});
    }
});

ipcMain.handle("settings:get", () => withTheme(Settings.read(settingsFile())));

ipcMain.handle("settings:save", (ev, data) => {
    const settings = Settings.write(settingsFile(), data);
    // Apply the new settings in the open terminals right away
    BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send("settings:changed", withTheme(settings));
        if (terminals.has(win.webContents.id)) {
            win.setBackgroundColor(settings.colors.background);
        }
    });
    return settings;
});

ipcMain.on("open-external", (ev, url) => {
    if (/^https?:\/\//.test(url)) {
        shell.openExternal(url);
    }
});

app.whenReady().then(() => {
    setMenu();
    createTerminalWindow();
    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createTerminalWindow();
        }
    });
});

app.on("window-all-closed", () => {
    if (!IS_MAC) {
        app.quit();
    }
});
