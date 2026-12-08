"use strict";

(function () {
    const api = window.magnesium
        , isMac = api.platform === "darwin"
        , container = document.getElementById("terminal")
        ;

    const term = new Terminal({
        cursorBlink: true
        // Shift + drag (Option + drag on macOS) selects text even when the
        // running program captures the mouse
      , macOptionClickForcesSelection: true
      , rightClickSelectsWord: isMac
    });
    const fit = new FitAddon.FitAddon();
    term.loadAddon(fit);

    function applySettings (settings) {
        term.options.fontSize = settings.general.font_size;
        term.options.fontFamily = settings.general.font_family;
        term.options.theme = settings.theme;
        document.body.style.background = settings.colors.background;
        refit();
    }

    function refit () {
        try { fit.fit(); } catch (e) {}
    }

    // The copy/paste shortcuts are menu accelerators: don't let them reach
    // the shell if the menu does not catch them first
    term.attachCustomKeyEventHandler(ev => {
        if (!isMac && ev.ctrlKey && ev.shiftKey && /^[cva]$/i.test(ev.key)) {
            return false;
        }
        return true;
    });

    term.onData(data => api.input(data));
    term.onResize(size => api.resize(size.cols, size.rows));
    term.onTitleChange(title => document.title = title || "Magnesium");

    api.onData(data => term.write(data));
    api.onCopyRequest(() => {
        if (term.hasSelection()) {
            api.copy(term.getSelection());
        }
    });
    api.onPasteRequest(text => {
        if (text) { term.paste(text); }
        term.focus();
    });
    api.onSelectAllRequest(() => term.selectAll());
    api.onSettingsChanged(applySettings);

    window.addEventListener("resize", refit);

    api.getSettings().then(settings => {
        term.open(container);
        applySettings(settings);
        term.focus();
        return api.spawn(term.cols, term.rows);
    });
})();
