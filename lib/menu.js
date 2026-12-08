"use strict";

/**
 * shortcuts
 * The copy/paste shortcuts. On macOS they are the usual Cmd+C/Cmd+V. On
 * Linux and Windows, Ctrl+C has to reach the shell, so Ctrl+Shift+C and
 * Ctrl+Shift+V are used, like in most terminal emulators.
 *
 * @param {Boolean} isMac Whether the platform is macOS.
 * @returns {Object} The `copy` and `paste` accelerators.
 */
function shortcuts (isMac) {
    return isMac
         ? { copy: "Cmd+C", paste: "Cmd+V" }
         : { copy: "Ctrl+Shift+C", paste: "Ctrl+Shift+V" }
         ;
}

/**
 * buildMenu
 * Builds the application menu template.
 *
 * @param {Object} options An object containing:
 *
 *  - `isMac` (Boolean): Whether the platform is macOS.
 *  - `actions` (Object): The `about`, `preferences`, `newWindow`, `copy`,
 *    `paste`, `selectAll` and `openRepository` click handlers.
 *
 * @returns {Array} The menu template.
 */
function buildMenu (options) {
    const isMac = options.isMac
        , a = options.actions
        , keys = shortcuts(isMac)
        ;

    const appItems = [
        { label: "About Magnesium", click: a.about }
      , { type: "separator" }
      , { label: isMac ? "Settings…" : "Preferences", accelerator: "CmdOrCtrl+,", click: a.preferences }
      , { type: "separator" }
    ];

    if (isMac) {
        appItems.push(
            { role: "hide" }
          , { role: "hideOthers" }
          , { role: "unhide" }
          , { type: "separator" }
        );
    }

    appItems.push({ role: "quit", label: "Quit Magnesium" });

    return [
        { label: "Magnesium", submenu: appItems }
      , {
            label: "Shell"
          , submenu: [
                { label: "New Window", accelerator: isMac ? "Cmd+N" : "Ctrl+Shift+N", click: a.newWindow }
              , { type: "separator" }
              , { role: "close", label: "Close Window", accelerator: isMac ? "Cmd+W" : "Ctrl+Shift+W" }
            ]
        }
      , {
            label: "Edit"
          , submenu: [
                { label: "Copy", accelerator: keys.copy, click: a.copy }
              , { label: "Paste", accelerator: keys.paste, click: a.paste }
              , { label: "Select All", accelerator: isMac ? "Cmd+A" : "Ctrl+Shift+A", click: a.selectAll }
            ]
        }
      , {
            label: "View"
          , submenu: [
                { role: "togglefullscreen" }
              , { type: "separator" }
              , { role: "reload" }
              , { role: "toggleDevTools" }
            ]
        }
      , {
            label: "Help"
          , submenu: [
                { label: "Repository", click: a.openRepository }
            ]
        }
    ];
}

module.exports = { buildMenu, shortcuts };
