## Documentation

You can see below the API reference of this module.

### `startDirectory()` <sup><small><kbd>function</kbd></small></sup>

The directory to open the shell in: the one `magnesium` was run from, or the home directory when the packed app is opened from a launcher.

### `merge(base, input)` <sup><small><kbd>function</kbd></small></sup>

Deep-merges `input` over `base`. Arrays are merged index by index, so a partial palette keeps the default values for the missing colors.

#### Params
- **any** `base`: The default value.
- **any** `input`: The user value.

#### Return
- **any** The merged value.

### `normalize(input)` <sup><small><kbd>function</kbd></small></sup>

Returns a complete settings object: unknown fields are dropped and missing or invalid ones get their default values.

#### Params
- **Object** `input`: The raw settings.

#### Return
- **Object** The settings.

### `read(file)` <sup><small><kbd>function</kbd></small></sup>

Reads the settings from `file`. A missing or broken file gives the defaults.

#### Params
- **String** `file`: The path to the JSON file.

#### Return
- **Object** The settings.

### `write(file, data)` <sup><small><kbd>function</kbd></small></sup>

Normalizes and writes the settings to `file`.

#### Params
- **String** `file`: The path to the JSON file.
- **Object** `data`: The settings.

#### Return
- **Object** The settings that were written.

### `toTheme(colors)` <sup><small><kbd>function</kbd></small></sup>

Converts the color settings into an xterm.js theme.

#### Params
- **Object** `colors`: The `colors` settings.

#### Return
- **Object** The xterm.js theme.

### `defaultShell(platform, env)` <sup><small><kbd>function</kbd></small></sup>

Picks the shell to start when none is set in the settings.

#### Params
- **String** `platform`: The platform (`process.platform`).
- **Object** `env`: The environment variables.

#### Return
- **String** The shell executable.

### `parseCommand(line)` <sup><small><kbd>function</kbd></small></sup>

Splits a shell command line such as `bash --login` or `"C:\Program Files\Git\bin\bash.exe" -l` into the file and its arguments.

#### Params
- **String** `line`: The command line.

#### Return
- **Array** The parts.

### `resolveShell(configured, platform, env)` <sup><small><kbd>function</kbd></small></sup>

Returns the file and arguments of the shell to spawn.

#### Params
- **String** `configured`: The shell from the settings (may be empty).
- **String** `platform`: The platform (`process.platform`).
- **Object** `env`: The environment variables.

#### Return
- **Object** An object containing `file` and `args`.

### `shortcuts(isMac)` <sup><small><kbd>function</kbd></small></sup>

The copy/paste shortcuts. On macOS they are the usual Cmd+C/Cmd+V. On Linux and Windows, Ctrl+C has to reach the shell, so Ctrl+Shift+C and Ctrl+Shift+V are used, like in most terminal emulators.

#### Params
- **Boolean** `isMac`: Whether the platform is macOS.

#### Return
- **Object** The `copy` and `paste` accelerators.

### `buildMenu(options)` <sup><small><kbd>function</kbd></small></sup>

Builds the application menu template.

#### Params
- **Object** `options`: An object containing:

 - `isMac` (Boolean): Whether the platform is macOS.
 - `actions` (Object): The `about`, `preferences`, `newWindow`, `copy`, `paste`, `selectAll` and `openRepository` click handlers.

#### Return
- **Array** The menu template.

