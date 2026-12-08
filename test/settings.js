"use strict";

const test = require("node:test")
    , assert = require("node:assert")
    , fs = require("fs")
    , os = require("os")
    , path = require("path")
    , Settings = require("../lib/settings")
    ;

test("normalize fills the missing fields with the defaults", () => {
    const s = Settings.normalize({ general: { font_size: 18 }, colors: { palette: ["#000000"] } });
    assert.strictEqual(s.general.font_size, 18);
    assert.strictEqual(s.general.shell, "");
    assert.strictEqual(s.colors.palette.length, 16);
    assert.strictEqual(s.colors.palette[0], "#000000");
    assert.strictEqual(s.colors.palette[1], Settings.DEFAULTS.colors.palette[1]);
});

test("normalize drops invalid values and unknown fields", () => {
    const s = Settings.normalize({ general: { font_size: "abc", foo: 1 }, colors: "nope", theme: {} });
    assert.strictEqual(s.general.font_size, Settings.DEFAULTS.general.font_size);
    assert.strictEqual(s.general.foo, undefined);
    assert.strictEqual(s.theme, undefined);
    assert.deepStrictEqual(s.colors, Settings.DEFAULTS.colors);
});

test("normalize converts numeric strings", () => {
    assert.strictEqual(Settings.normalize({ general: { font_size: "16" } }).general.font_size, 16);
});

test("read gives the defaults when the file is missing or broken", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "magnesium-"));
    const file = path.join(dir, "settings.json");
    assert.deepStrictEqual(Settings.read(file), Settings.normalize({}));
    fs.writeFileSync(file, "{ not json");
    assert.deepStrictEqual(Settings.read(file), Settings.normalize({}));
});

test("write saves the settings so read returns them", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "magnesium-"));
    const file = path.join(dir, "nested", "settings.json");
    const written = Settings.write(file, { colors: { background: "#123456" } });
    assert.strictEqual(written.colors.background, "#123456");
    assert.deepStrictEqual(Settings.read(file), written);
});

test("toTheme maps the palette to the xterm.js color names", () => {
    const theme = Settings.toTheme(Settings.DEFAULTS.colors);
    assert.strictEqual(theme.background, Settings.DEFAULTS.colors.background);
    assert.strictEqual(theme.black, Settings.DEFAULTS.colors.palette[0]);
    assert.strictEqual(theme.brightWhite, Settings.DEFAULTS.colors.palette[15]);
});
