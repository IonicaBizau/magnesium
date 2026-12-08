"use strict";

const test = require("node:test")
    , assert = require("node:assert")
    , { buildMenu, shortcuts } = require("../lib/menu")
    ;

const noop = () => {};
const actions = { about: noop, preferences: noop, newWindow: noop, copy: noop, paste: noop, selectAll: noop, openRepository: noop };

const flatten = template => template.reduce((acc, m) => acc.concat(m, m.submenu ? flatten(m.submenu) : []), []);

test("copy/paste use Ctrl+Shift on Linux and Windows, Cmd on macOS", () => {
    assert.deepStrictEqual(shortcuts(false), { copy: "Ctrl+Shift+C", paste: "Ctrl+Shift+V" });
    assert.deepStrictEqual(shortcuts(true), { copy: "Cmd+C", paste: "Cmd+V" });
    const items = flatten(buildMenu({ isMac: false, actions }));
    assert.strictEqual(items.find(i => i.label === "Copy").accelerator, "Ctrl+Shift+C");
    assert.strictEqual(items.find(i => i.label === "Paste").accelerator, "Ctrl+Shift+V");
});

test("the menu has a full screen toggle", () => {
    [true, false].forEach(isMac => {
        const items = flatten(buildMenu({ isMac, actions }));
        assert.ok(items.some(i => i.role === "togglefullscreen"));
    });
});

test("macOS-only roles are not used on other platforms", () => {
    const items = flatten(buildMenu({ isMac: false, actions }));
    assert.ok(!items.some(i => i.role === "hideOthers"));
});
