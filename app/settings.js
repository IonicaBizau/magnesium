"use strict";

(function () {
    const api = window.magnesium
        , form = document.querySelector("form")
        , save = form.querySelector("button[type=submit]")
        , palette = document.getElementById("palette")
        ;

    for (let i = 0; i < 16; ++i) {
        const input = document.createElement("input");
        input.type = "color";
        input.name = "colors.palette." + i;
        palette.appendChild(input);
    }

    function get (obj, path) {
        return path.split(".").reduce((o, k) => o == null ? undefined : o[k], obj);
    }

    function set (obj, path, value) {
        const keys = path.split(".");
        let o = obj;
        keys.slice(0, -1).forEach((k, i) => {
            if (o[k] === undefined) {
                o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
            }
            o = o[k];
        });
        o[keys[keys.length - 1]] = value;
    }

    function fill (settings) {
        Array.from(form.elements).forEach(el => {
            if (!el.name) { return; }
            const value = get(settings, el.name);
            el.value = value === undefined ? "" : value;
        });
    }

    function read () {
        const data = {};
        Array.from(form.elements).forEach(el => {
            if (!el.name) { return; }
            set(data, el.name, el.type === "number" ? Number(el.value) : el.value);
        });
        return data;
    }

    function store (data) {
        save.disabled = true;
        return api.saveSettings(data).then(fill).catch(err => {
            save.disabled = false;
            alert("Cannot save the settings: " + err.message);
        });
    }

    form.addEventListener("input", () => save.disabled = false);
    form.addEventListener("submit", ev => {
        ev.preventDefault();
        store(read());
    });
    document.getElementById("reset").addEventListener("click", () => {
        if (confirm("Reset all the settings to their default values?")) {
            store({});
        }
    });

    api.getSettings().then(fill);
})();
