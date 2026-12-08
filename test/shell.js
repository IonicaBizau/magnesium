"use strict";

const test = require("node:test")
    , assert = require("node:assert")
    , { defaultShell, parseCommand, resolveShell } = require("../lib/shell")
    ;

test("defaultShell uses COMSPEC or PowerShell on Windows", () => {
    assert.strictEqual(defaultShell("win32", { COMSPEC: "C:\\Windows\\system32\\cmd.exe" }), "C:\\Windows\\system32\\cmd.exe");
    assert.strictEqual(defaultShell("win32", {}), "powershell.exe");
});

test("defaultShell uses $SHELL on Unix", () => {
    assert.strictEqual(defaultShell("linux", { SHELL: "/usr/bin/fish" }), "/usr/bin/fish");
    assert.strictEqual(defaultShell("linux", {}), "/bin/sh");
    assert.strictEqual(defaultShell("darwin", {}), "/bin/zsh");
});

test("parseCommand handles quoted paths", () => {
    assert.deepStrictEqual(parseCommand("bash --login"), ["bash", "--login"]);
    assert.deepStrictEqual(
        parseCommand("\"C:\\Program Files\\Git\\bin\\bash.exe\" -l")
      , ["C:\\Program Files\\Git\\bin\\bash.exe", "-l"]
    );
    assert.deepStrictEqual(parseCommand(""), []);
});

test("resolveShell falls back to the default shell", () => {
    assert.deepStrictEqual(resolveShell("  ", "linux", { SHELL: "/bin/bash" }), { file: "/bin/bash", args: [] });
    assert.deepStrictEqual(resolveShell("zsh -l", "linux", {}), { file: "zsh", args: ["-l"] });
});
