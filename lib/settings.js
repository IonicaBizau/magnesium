"use strict";

const fs = require("fs")
    , path = require("path")
    ;

const DEFAULTS = Object.freeze({
    general: {
        font_size: 14
      , font_family: "Menlo, Consolas, \"DejaVu Sans Mono\", \"Ubuntu Mono\", monospace"
      , shell: ""
      , custom_command: ""
    }
  , colors: {
        foreground: "#d3d7cf"
      , background: "#1e1e1e"
      , cursor: "#d3d7cf"
      , palette: [
            "#2e3436", "#cc0000", "#4e9a06", "#c4a000"
          , "#3465a4", "#75507b", "#06989a", "#d3d7cf"
          , "#555753", "#ef2929", "#8ae234", "#fce94f"
          , "#729fcf", "#ad7fa8", "#34e2e2", "#eeeeec"
        ]
    }
});

const ANSI_NAMES = [
    "black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"
  , "brightBlack", "brightRed", "brightGreen", "brightYellow"
  , "brightBlue", "brightMagenta", "brightCyan", "brightWhite"
];

const isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);

/**
 * merge
 * Deep-merges `input` over `base`. Arrays are merged index by index, so a
 * partial palette keeps the default values for the missing colors.
 *
 * @param {any} base The default value.
 * @param {any} input The user value.
 * @returns {any} The merged value.
 */
function merge (base, input) {
    if (Array.isArray(base)) {
        const arr = Array.isArray(input) ? input : [];
        return base.map((v, i) => merge(v, arr[i]));
    }
    if (isObject(base)) {
        const obj = isObject(input) ? input : {};
        const res = {};
        Object.keys(base).forEach(k => res[k] = merge(base[k], obj[k]));
        return res;
    }
    if (input === undefined || input === null || input === "") {
        return base === "" ? "" : base;
    }
    if (typeof base === "number") {
        const n = Number(input);
        return Number.isFinite(n) && n > 0 ? n : base;
    }
    return typeof input === typeof base ? input : base;
}

/**
 * normalize
 * Returns a complete settings object: unknown fields are dropped and
 * missing or invalid ones get their default values.
 *
 * @param {Object} input The raw settings.
 * @returns {Object} The settings.
 */
function normalize (input) {
    return merge(DEFAULTS, input);
}

/**
 * read
 * Reads the settings from `file`. A missing or broken file gives the defaults.
 *
 * @param {String} file The path to the JSON file.
 * @returns {Object} The settings.
 */
function read (file) {
    let raw = null;
    try {
        raw = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {}
    return normalize(raw);
}

/**
 * write
 * Normalizes and writes the settings to `file`.
 *
 * @param {String} file The path to the JSON file.
 * @param {Object} data The settings.
 * @returns {Object} The settings that were written.
 */
function write (file, data) {
    const settings = normalize(data);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(settings, null, 2));
    return settings;
}

/**
 * toTheme
 * Converts the color settings into an xterm.js theme.
 *
 * @param {Object} colors The `colors` settings.
 * @returns {Object} The xterm.js theme.
 */
function toTheme (colors) {
    const theme = {
        foreground: colors.foreground
      , background: colors.background
      , cursor: colors.cursor
      , cursorAccent: colors.background
    };
    ANSI_NAMES.forEach((name, i) => theme[name] = colors.palette[i]);
    return theme;
}

module.exports = { DEFAULTS, normalize, read, write, toTheme };
