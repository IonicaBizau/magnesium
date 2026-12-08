"use strict";

const { contextBridge, ipcRenderer } = require("electron");

const listen = channel => callback => {
    ipcRenderer.on(channel, (ev, ...args) => callback(...args));
};

contextBridge.exposeInMainWorld("magnesium", {
    platform: process.platform
  , spawn: (cols, rows) => ipcRenderer.invoke("pty:spawn", cols, rows)
  , input: data => ipcRenderer.send("pty:input", data)
  , resize: (cols, rows) => ipcRenderer.send("pty:resize", cols, rows)
  , onData: listen("pty:data")
  , copy: text => ipcRenderer.send("clipboard:write", text)
  , onCopyRequest: listen("terminal:copy")
  , onPasteRequest: listen("terminal:paste")
  , onSelectAllRequest: listen("terminal:selectAll")
  , getSettings: () => ipcRenderer.invoke("settings:get")
  , saveSettings: data => ipcRenderer.invoke("settings:save", data)
  , onSettingsChanged: listen("settings:changed")
  , openExternal: url => ipcRenderer.send("open-external", url)
});
