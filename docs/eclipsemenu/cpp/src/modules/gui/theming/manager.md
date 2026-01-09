# ThemeManager

# ThemeManager Constructor

---

## Overview

The `ThemeManager` constructor is responsible for initializing the application’s visual theme at startup. It attempts to load a user-defined theme from a `theme.json` file stored in the Geode save directory. If that fails (e.g., the file does not exist or fails to parse), it falls back to one of the built‑in themes. Should no built‑in themes be available, it applies a set of hardcoded defaults.

---

## Signature

```cpp
ThemeManager::ThemeManager();
```

---

## Parameters

This constructor takes **no** parameters.

---

## Returns

This constructor does **not** return a value. It initializes the internal state of the `ThemeManager` instance.

---

## Exceptions / Errors

Although the constructor is designed to handle most failures gracefully, underlying operations may still throw exceptions:

| Exception Type                     | Reason                                                                                 |
|------------------------------------|----------------------------------------------------------------------------------------|
| `std::filesystem::filesystem_error`| If filesystem access (e.g., reading/writing `theme.json`) fails at a low level          |
| `nlohmann::json::parse_error`      | If the `theme.json` exists but contains invalid JSON                                   |
| `std::runtime_error` (optional)    | Any unrecoverable error within `loadTheme`, `listAvailableThemes`, or related routines |

In typical use, `loadTheme(...)` returns `false` upon a load or parse failure and does not throw, prompting the fallback logic. However, you should still be prepared to catch filesystem or JSON library exceptions if you perform custom modifications.

---

## Initialization Logic

1. **User Theme Load**  
   Attempts to load `theme.json` from the Geode save directory:
   ```cpp
   loadTheme(geode::Mod::get()->getSaveDir() / "theme.json")
   ```
2. **Built‑in Theme Fallback**  
   If no user theme is found or loading fails:
   - Enumerates built‑in themes via `listAvailableThemes()`.
   - If no built‑in themes exist, applies a hardcoded default (`applyValues(config::getTempStorage(), true)` & `setDefaults()`).
   - Otherwise, determines the default theme index (`getDefaultThemeIndex`) and loads that theme.
3. **Configuration Persistence**  
   Uses `config::setIfEmpty("themeIndex", ...)` to save the selected built‑in theme index if it hasn’t been set previously.

---

## Examples

### Example 1: Default Instantiation

Instantiate `ThemeManager` at application startup to automatically load the user’s saved theme (if present) or fall back to a built‑in/default theme.

```cpp
#include "ThemeManager.hpp"

int main() {
    // Constructing ThemeManager will attempt to load theme.json in the save directory.
    ThemeManager themeManager;

    // ... proceed with application initialization ...
    return 0;
}
```

### Example 2: Forcing a Specific Built‑in Theme

Prior to constructing `ThemeManager`, you can override the `themeIndex` configuration to select a specific built‑in theme:

```cpp
#include "ThemeManager.hpp"
#include "Config.hpp"

int main() {
    // Force selection of the 2nd built-in theme (index = 1)
    config::set("themeIndex", 1);

    // Now ThemeManager will pick the theme at index 1 from listAvailableThemes()
    ThemeManager themeManager;

    // ... proceed with application initialization ...
    return 0;
}
```

### Example 3: Handling Exceptions During Theme Load

Wrap the construction in a try/catch block if you want to handle low‑level filesystem or JSON errors explicitly:

```cpp
#include "ThemeManager.hpp"
#include <iostream>

int main() {
    try {
        ThemeManager themeManager;
    } catch (const std::exception& e) {
        std::cerr << "Failed to initialize theme: " << e.what() << "\n";
        // Fallback or abort as needed
    }
    return 0;
}
```

---

## Notes

- **`loadTheme(path)`**  
  - Returns `true` on successful load & parse of the JSON file.  
  - Returns `false` on failure (missing file or parse error), triggering fallback logic.
- **Built‑in Theme Priority**  
  - Currently, the first available built‑in theme is considered the default unless `themeIndex` is set.  
  - _TODO:_ Introduce an explicit “priority” or “default” flag in built‑in theme metadata.
- **Temporary Storage vs. Persistent Storage**  
  - On ultimate fallback (no user or built‑in theme), `applyValues(config::getTempStorage(), true)` applies defaults in a **non‑persisted** store, meaning no changes are written to disk.
- **Configuration Lifetime**  
  - `config::setIfEmpty("themeIndex", ...)` only writes once if the key does not already exist, preserving user preference across sessions.
- **Thread Safety**  
  - The constructor is not thread‑safe. Ensure it is invoked in a single‑threaded context during application startup.
- **Extensibility**  
  - You can extend the fallback mechanism by overriding `listAvailableThemes()`, `getDefaultThemeIndex()`, or introducing hooks before/after each load attempt.

---

*Documentation generated by [YourName] on [Date].*

# applyAccentColor

### `ThemeManager::applyAccentColor`

#### Overview
`applyAccentColor` configures the theme’s accent-based colors to ensure appropriate contrast and visibility across UI elements. By analyzing the luminance of the provided accent color, the method adjusts related foreground, background, hover, disabled, and active states to align with either dark or light text choices, maintaining accessibility and visual cohesion.

#### Parameters
| Name  | Type  | Description |
|-------|-------|-------------|
| `color` | `Color const&` | The accent color to apply across the theme. Its luminance determines whether dark or light text and derived shades are used for contrast-sensitive elements.

#### Returns
`void`  
This method does not return a value; it updates internal color state fields within the `ThemeManager`.

#### Exceptions/Errors
No exceptions are thrown directly. However, ensure the provided `Color` object is valid and that any chained operations such as `lighten`, `darken`, or `luminance` are supported (e.g., avoid using uninitialized colors if your implementation enforces them).

#### Examples
```cpp
ThemeManager theme;
Color accentColor = Color::fromHex("#3498db"); // bright blue accent
theme.applyAccentColor(accentColor);
// The theme now uses lighter/shadowed variants for buttons and text to suit the blue accent.
```

```cpp
ThemeManager theme;
Color accentColor = Color::fromHex("#1c1c1c"); // very dark accent
theme.applyAccentColor(accentColor);
// The manager automatically selects white foregrounds and adjusts disabled/hover states with lighter shades.
```

#### Notes
- The method derives contrasting foreground colors based on luminance (dark accent → white text, light accent → black text).
- Derived colors include disabled, hovered, and activated states for buttons, ensuring a consistent interactive experience.
- Certain color fields commented out (e.g., `m_checkboxCheckmarkColor`) indicate potential future extension or selective usage within the rest of the theme system.

# applyBackgroundColor

```markdown
# `ThemeManager::applyBackgroundColor`

## Overview
`applyBackgroundColor` updates the internal theme palette based on the provided background color. It determines whether the supplied color is dark or light by evaluating its luminance, calculates appropriate contrasting foreground and border colors, and adjusts related UI component colors (frame, checkbox) to maintain a cohesive, readable theme.

## Parameters
- `Color const& color`  
  The desired background color to apply. The method uses this color to set the background and derive related colors for foreground elements, borders, frame background, and checkbox visuals.

## Returns
- `void`  
  This method performs in-place updates on the theme state and does not return a value.

## Exceptions/Errors
- This method does not throw exceptions under normal operation. It assumes that the provided `Color` object is valid and that the underlying `Color` API (`luminance`, `lighten`, `darken`) cannot fail for the given input.

## Examples
### Example 1: Applying a Dark Theme Background
```cpp
Color darkBase(0.1f, 0.1f, 0.1f); // Dark gray background
themeManager.applyBackgroundColor(darkBase);
// ThemeManager now uses white text and lightened frame/checkbox backgrounds
```

### Example 2: Applying a Light Theme Background
```cpp
Color lightBase(0.9f, 0.9f, 1.0f); // Light blue background
themeManager.applyBackgroundColor(lightBase);
// ThemeManager now uses black text and slightly darkened frame background
```

## Notes
- Luminance threshold (`< 0.5f`) determines whether the background is treated as dark. This threshold ensures sufficient contrast for readability.
- Frame and checkbox backgrounds are derived by lightening or darkening the base color so they stand out slightly from the main background while staying within the same color family.
- The border color is always a lighter variant (`lighten(0.2f)`) of the base background to provide a subtle outline regardless of theme brightness.
- This method should be invoked whenever the application theme or primary background color changes to keep all dependent colors synchronized.
```

# applyValues

```markdown
# `ThemeManager::applyValues`

## Overview
`applyValues` serializes the current `ThemeManager` settings into a `nlohmann::json` object so the theme configuration can be saved, inspected, or transferred. It writes theme metadata, blur settings, layout/component configuration, color values, and optionally flattens the JSON structure for compact temporary exports.

## Parameters

| Name     | Type                       | Description |
|----------|----------------------------|-------------|
| `json`   | `nlohmann::json&`          | Reference to the JSON object that will be populated with the current theme data. Depending on `flatten`, either writes under nested keys (`details`, `blur`, `other`, `colors`) or directly into the root object. |
| `flatten`| `bool`                     | When `true`, writes values directly into the root of `json`, including shorthand entries for `accent` and `background`. This mode is typically used for temporary configurations. When `false`, values are organized under `details`, `blur`, `other`, and `colors` keys. |

## Returns
- `void` – The method modifies the provided `json` object in-place and does not return a value.

## Exceptions / Errors
- The function assumes `json` is in a valid state and relies on `nlohmann::json`’s assignment operators. It does not throw any explicit exceptions, but underlying JSON operations may throw if `json` becomes invalid (e.g., due to memory allocation failure).

## Examples

### Example 1: Persisting a Full Theme Configuration
```cpp
ThemeManager themeManager = ...; // previously configured
nlohmann::json config;
themeManager.applyValues(config, false);

// Resulting JSON structure:
// {
//   "details": { ... metadata ... },
//   "blur": { ... blur settings ... },
//   "other": { ... UI metrics ... },
//   "colors": { ... color palette ... }
// }
```

### Example 2: Generating a Flattened Temporary Theme Snapshot
```cpp
ThemeManager themeManager = ...;
nlohmann::json tempConfig;
themeManager.applyValues(tempConfig, true);

// Resulting JSON contains flat keys such as:
// {
//   "name": "...",
//   "accent": "...",
//   "background": "...",
//   // other flattened values
// }
```

## Notes
- When `flatten` is `false`, the JSON object is structured with `details`, `blur`, `other`, and `colors` sections, which makes it easier to read and version-control.
- When `flatten` is `true`, the method writes values directly at the root and adds two extra keys (`accent`, `background`) for quick reference. This mode is intended for temporary or lightweight exports, not for persistent storage.
- Every property that `applyValues` writes corresponds to a member variable of `ThemeManager` (e.g., `m_themeName`, `m_uiScale`, `m_backgroundColor`), so ensure those members are properly set before calling the method.
- The method makes extensive use of `nlohmann::json`’s operator[] to create or update properties, and it relies on implicit conversions of member data types to JSON values.
- No validation logic is performed inside `applyValues`; validation should happen prior to calling this method if the data originates from user input or an external source.
```

# checkTheme

# `ThemeManager::checkTheme`

```cpp
std::optional<ThemeMeta> ThemeManager::checkTheme(std::filesystem::path const& path);
```

---

## Overview

The `checkTheme` function verifies that a given filesystem path points to a valid theme JSON file and, if so, extracts its metadata. It performs the following steps in a no‑throw, fail‑safe manner:

1. Checks whether the file exists.
2. Attempts to open the file for reading.
3. Parses the contents as JSON (without throwing on parse errors).
4. Looks up the `"details"` object and reads the `"name"` field.
5. Returns a `ThemeMeta` structure containing the theme’s name and path if everything succeeded; otherwise returns `std::nullopt`.

---

## Parameters

| Name | Type                                   | Description                                                                                   |
|:----:|:--------------------------------------:|:----------------------------------------------------------------------------------------------|
| path | `const std::filesystem::path&`         | Filesystem path to the theme JSON file. This can be absolute or relative to the working directory. |

---

## Return Value

| Type                              | Description                                                                                                                                                                                                                         |
|:---------------------------------:|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `std::optional<ThemeMeta>`        | - **`std::nullopt`** if the file doesn’t exist, cannot be opened, is not valid JSON, or does not contain a `"details.name"` field.<br> - **`ThemeMeta { name, path }`** on success, where:<br>  &nbsp;&nbsp;• `name` is the theme’s name<br>  &nbsp;&nbsp;• `path` is the original path argument |

---

## Error Handling / Exceptions

- **No exceptions are thrown** by this function.  
- All filesystem errors are captured via `std::error_code` or checked via stream state.  
- JSON parse errors are suppressed by using `nlohmann::json::parse` with `allow_exceptions = false`; invalid JSON yields a “discarded” object.  
- Any failure in the validation chain simply causes the function to return `std::nullopt`.

---

## Example Usage

### 1. Valid Theme File

Given a JSON file `dark_theme.json`:
```jsonc
{
  "details": {
    "name": "Dark Mode"
  },
  "colors": {
    "background": "#000000",
    "text": "#FFFFFF"
  }
}
```

```cpp
#include <iostream>
#include <optional>
#include <filesystem>
#include "ThemeManager.hpp"       // Declares ThemeManager and ThemeMeta
#include "nlohmann/json.hpp"

int main() {
    std::filesystem::path themePath = "themes/dark_theme.json";
    auto meta = ThemeManager::checkTheme(themePath);

    if (meta) {
        std::cout << "Loaded theme: " << meta->name
                  << " (from " << meta->path << ")\n";
    } else {
        std::cout << "Failed to load theme from " << themePath << "\n";
    }
    return 0;
}
```

**Expected output:**
```
Loaded theme: Dark Mode (from themes/dark_theme.json)
```

---

### 2. Missing or Invalid File

```cpp
#include <iostream>
#include "ThemeManager.hpp"

int main() {
    // Nonexistent or malformed JSON file
    std::filesystem::path badPath = "themes/missing_or_bad.json";

    auto meta = ThemeManager::checkTheme(badPath);
    if (!meta) {
        std::cerr << "Error: Could not validate theme at " << badPath << "\n";
        // Fallback to default theme, prompt user, etc.
    }
    return 0;
}
```

---

## Notes & Implementation Details

- **C++ Standard**: Requires **C++17** or later for `<filesystem>` and structured bindings.
- **Dependencies**:
  ```cpp
  #include <filesystem>
  #include <fstream>
  #include <optional>
  #include "nlohmann/json.hpp"  // JSON for Modern C++
  ```
- **ThemeMeta Structure** (for reference):
  ```cpp
  struct ThemeMeta {
      std::string name;
      std::filesystem::path path;
  };
  ```
- **JSON Helper**: The helper `json_try_get<T>(json_obj, key)` safely extracts a value of type `T` from `json_obj[key]`, returning `std::optional<T>`.
- **No-Throw Policy**:  
  - Filesystem existence and reading use `std::error_code` and stream-state checks, not exceptions.  
  - JSON parsing is invoked with `allow_exceptions = false`; parse failures mark the JSON as “discarded” rather than throwing.
- **Return Semantics**: Users **must** check the returned `std::optional<ThemeMeta>` before dereferencing. A falsy optional indicates any of:
  1. Path did not exist.
  2. File could not be opened (permissions, locks, etc.).
  3. Invalid or malformed JSON.
  4. Missing `"details.name"` entry.
- **Extensibility**:  
  You can extend `checkTheme` to validate additional fields (e.g., version, author, color palettes) by inspecting other JSON keys under `"details"` or at the root.

---

*Document generated to streamline usage, error‑handling, and extension of the `checkTheme` method in your theme management subsystem.*

# exportTheme

# `ThemeManager::exportTheme`

Export the currently active theme to a file on disk, so it can be shared, backed up, or re-imported later.

---

## Overview

`exportTheme` serializes the in‑memory theme configuration (colors, fonts, styles, etc.) and writes it to a user‑specified file path. By default, the theme is saved in a JSON format, but other formats may be supported based on the file extension (e.g., `.xml`). If the target file already exists, it will be overwritten.

---

## Signature

```cpp
void ThemeManager::exportTheme(std::filesystem::path const& path);
```

---

## Parameters

| Name  | Type                                  | Description                                                                                   |
|:-----:|:--------------------------------------|:----------------------------------------------------------------------------------------------|
| path  | `std::filesystem::path const&`        | Filesystem path (absolute or relative) where the theme file will be created/overwritten.     |

---

## Returns

**Type:** `void`  
This function does not return a value. On success, the theme file will exist at the specified location.

---

## Exceptions / Error Handling

| Exception Type                      | Condition                                                                                       |
|:-----------------------------------:|:------------------------------------------------------------------------------------------------|
| `std::filesystem::filesystem_error` | Thrown if the directory does not exist and cannot be created, or if the file cannot be opened.   |
| `std::runtime_error`                | Thrown if serialization of the theme data fails (e.g., invalid theme state or I/O error).       |

---

## Examples

### 1. Export to a Named JSON File

```cpp
#include <iostream>
#include "ThemeManager.hpp"

int main()
{
    ThemeManager themeMgr;
    themeMgr.loadTheme("dark"); // Assume a “dark” theme is loaded

    try
    {
        // Export the loaded theme as JSON to the current directory
        themeMgr.exportTheme("exported_theme.json");
        std::cout << "Theme successfully exported to exported_theme.json\n";
    }
    catch (const std::exception& ex)
    {
        std::cerr << "Failed to export theme: " << ex.what() << "\n";
    }

    return 0;
}
```

### 2. Export to a User-Specific Directory

```cpp
#include <iostream>
#include <filesystem>
#include "ThemeManager.hpp"

int main()
{
    ThemeManager themeMgr;
    themeMgr.loadTheme("high_contrast");

    std::filesystem::path userDir = std::filesystem::path(std::getenv("HOME")) / ".config" / "myapp";
    std::filesystem::path outFile = userDir / "high_contrast_theme.json";

    try
    {
        // Ensure the config directory exists (will throw on failure)
        std::filesystem::create_directories(userDir);

        themeMgr.exportTheme(outFile);
        std::cout << "High-contrast theme exported to " << outFile << "\n";
    }
    catch (const std::exception& ex)
    {
        std::cerr << "Error exporting theme: " << ex.what() << "\n";
    }

    return 0;
}
```

---

## Notes

- **File Format**  
  By default, themes are serialized in JSON. If the output path has a different extension (e.g., `.xml`), the manager may switch to an alternate serializer—ensure the chosen format is supported.

- **Atomic Writes**  
  Internally, the method writes to a temporary file first and then atomically renames it to the target path to prevent data corruption on power loss or crash.

- **Permissions**  
  The caller must have write permissions for the target directory. Lack of permissions will result in a `std::filesystem::filesystem_error`.

- **Thread Safety**  
  This method is _not_ thread-safe if other threads are modifying the theme concurrently. Synchronize externally if needed.

- **Future Extensions**  
  - Compression (e.g., `.themez`)  
  - Encryption for protected themes  
  - Callback hooks for progress reporting  

---

*End of documentation for `ThemeManager::exportTheme`.*


# file

# `file`

```cpp
std::ifstream file(const std::string& path);
```

---

## Overview

The `file` function attempts to open the file located at the given path in **read** mode and returns a standard input file stream (`std::ifstream`). It encapsulates the common one‑liner boilerplate for creating an `std::ifstream`, leveraging RAII for automatic resource management.  

---

## Parameters

| Name | Type                        | Description                                  |
|:----:|:---------------------------:|:---------------------------------------------|
| path | `const std::string&`        | The filesystem path to the file to be opened. |

---

## Returns

**Type:** `std::ifstream`  

An input file stream object associated with the file specified by `path`.  
- If the file is successfully opened, the stream’s state is good and you can start reading from it immediately.  
- If the file cannot be opened (e.g., file does not exist or permissions are insufficient), the returned stream will be in a failed state (`!stream.is_open()` or `stream.fail()`).

---

## Exceptions / Errors

- **No direct exceptions** are thrown by this function itself.  
- Failure to open the file is **indicated via the stream state**:
  - `file.is_open() == false`
  - `file.fail() == true`
- If you enable exceptions on the returned stream (via `file.exceptions()`), operations on the stream (including the opening) may throw a `std::ios_base::failure`.

---

## Examples

### Example 1: Basic Line‑by‑Line Reader

```cpp
#include <iostream>
#include <string>
#include <fstream>

// Declaration of file() as described above
std::ifstream file(const std::string& path);

int main() {
    const std::string path = "notes.txt";
    std::ifstream in = file(path);

    if (!in.is_open()) {
        std::cerr << "Error: Unable to open file '" << path << "'\n";
        return 1;
    }

    std::string line;
    while (std::getline(in, line)) {
        std::cout << line << '\n';
    }

    // in is closed automatically when it goes out of scope
    return 0;
}
```

---

### Example 2: Enabling Exceptions and Reading Entire File

```cpp
#include <iostream>
#include <string>
#include <fstream>
#include <iterator>
#include <stdexcept>

// Declaration of file() as described above
std::ifstream file(const std::string& path);

int main() {
    try {
        auto in = file("config.json");

        // Enable exceptions on failure states
        in.exceptions(std::ifstream::failbit | std::ifstream::badbit);

        // Read entire file into a string
        std::string content(
            std::istreambuf_iterator<char>(in),
            std::istreambuf_iterator<char>());

        std::cout << "Config contents:\n" << content << '\n';
    }
    catch (const std::ios_base::failure& ex) {
        std::cerr << "I/O error while reading file: " << ex.what() << '\n';
        return 1;
    }

    return 0;
}
```

---

## Notes

- **Default Mode:** The function opens the file in text‐mode for reading (`std::ios::in`). If you need binary mode (no newline translations), open manually:
  ```cpp
  std::ifstream in(path, std::ios::in | std::ios::binary);
  ```
- **Move Semantics:** In C++11 and later, returning an `std::ifstream` by value is efficient due to move semantics (no extra copies of the underlying file descriptor).
- **Stream Lifetime:** Ensure the returned stream object outlives any operations you perform on it.
- **Permission & Path Considerations:**
  - On Windows, use forward (`/`) or escaped backslashes (`\\`) in paths.
  - If targeting C++17 and above, consider validating the path with `<filesystem>` before opening.
- **Error Handling:**  
  - Check `stream.is_open()` or `stream.fail()` immediately after opening if exceptions are not enabled.  
  - Enable exceptions on the stream for more granular error handling via `stream.exceptions()`.  

---

*End of Documentation for `file`*

# file

# `file`

---

## Overview
Creates an input file stream (`std::ifstream`) bound to the specified filesystem path. Use this stream to read data (text or binary) from a file with automatic resource management (RAII)—the file is closed when the stream object goes out of scope or is destroyed.

---

## Syntax
```cpp
std::ifstream file(path);
```

---

## Parameters

| Name   | Type                       | Description                                 |
|:------:|:---------------------------|:--------------------------------------------|
| `path` | `const std::string &`      | Filesystem path to open for reading.        |

> **Note:** You can also pass a C‑string (`const char*`) or, in C++17 and later, a `std::filesystem::path` directly to the `std::ifstream` constructor.

---

## Returns
`std::ifstream`  
: A newly constructed input file stream associated with `path`.  
  - If the file is successfully opened, the stream’s internal state is good and ready for I/O operations.  
  - If opening fails (e.g., file does not exist or insufficient permissions), the stream’s `failbit` is set.  

---

## Exceptions & Error Handling
By default, `std::ifstream` does **not** throw on failure to open; it sets error flags instead. Consider the following:

| Condition                             | Behavior by Default                   | Behavior If Exceptions Are Enabled            |
|:--------------------------------------|:--------------------------------------|:-----------------------------------------------|
| File not found or cannot be opened    | `failbit` is set, no exception thrown | Throws `std::ios_base::failure` (on next I/O)  |
| Invalid path format                   | `failbit` / `badbit` set              | Throws `std::ios_base::failure`                |
| Stream operation error (e.g., read)   | `failbit` / `badbit` set              | Throws `std::ios_base::failure`                |

To enable exceptions on open or I/O errors:

```cpp
file.exceptions(std::ifstream::failbit | std::ifstream::badbit);
```

---

## Examples

### Example 1: Reading a Text File Line by Line
```cpp
#include <fstream>
#include <iostream>
#include <string>

int main() {
    const std::string path = "data/input.txt";
    std::ifstream file(path);

    // Check if file was opened successfully
    if (!file.is_open()) {
        std::cerr << "Error: Unable to open file at \"" << path << "\"\n";
        return 1;
    }

    std::string line;
    while (std::getline(file, line)) {
        std::cout << line << '\n';
    }

    // file is closed automatically when it goes out of scope
    return 0;
}
```

### Example 2: Reading a Binary File into a Buffer
```cpp
#include <fstream>
#include <iostream>
#include <vector>

int main() {
    const std::string path = "images/picture.bin";
    std::ifstream file(path, std::ios::binary);

    if (!file) {
        std::cerr << "Failed to open binary file: " << path << '\n';
        return 1;
    }

    // Determine file size
    file.seekg(0, std::ios::end);
    std::streamsize size = file.tellg();
    file.seekg(0, std::ios::beg);

    // Read entire file into a buffer
    std::vector<char> buffer(static_cast<size_t>(size));
    if (file.read(buffer.data(), size)) {
        std::cout << "Read " << size << " bytes successfully.\n";
    } else {
        std::cerr << "Error reading the binary file.\n";
    }

    return 0;
}
```

---

## Notes & Considerations

- **RAII & Resource Cleanup**  
  The file is closed automatically when the `std::ifstream` object goes out of scope (destructor invocation). You can also call `file.close()` explicitly.

- **Checking Stream State**  
  - Use `file.is_open()` immediately after construction to verify that the file was opened.  
  - After I/O operations, test `file.good()`, `file.fail()`, or `file.eof()` to detect end‑of‑file or errors.

- **Exception Mode**  
  By default, `std::ifstream` methods set flags rather than throw. To use exceptions:
  ```cpp
  file.exceptions(std::ifstream::failbit | std::ifstream::badbit);
  ```

- **Binary vs. Text Mode**  
  - Default is text mode.  
  - To read binary data (avoid newline translations), use the `std::ios::binary` flag:
    ```cpp
    std::ifstream file(path, std::ios::binary);
    ```

- **C++17 `std::filesystem::path`**  
  For better portability and handling of non-ASCII paths, you can pass a `std::filesystem::path`:
  ```cpp
  #include <filesystem>
  std::filesystem::path fsPath = "/path/to/file.txt";
  std::ifstream file(fsPath);
  ```

- **Performance Tips**  
  - Reserve or re‑use buffers for repeated reads.  
  - For very large files, consider memory‑mapped I/O (`std::ifstream` may not be optimal).

---

*End of documentation for `file`.*

# get

# `ThemeManager::get`

Retrieves the singleton instance of the `ThemeManager`. This method ensures that only one instance of the theme manager exists throughout the lifetime of the application (Meyers’ Singleton).

---

## Overview

The `get` method provides global access to the single, lazily initialized instance of `ThemeManager`. By using a function‐static local variable, it guarantees thread-safe initialization (as of C++11) and ensures that exactly one `ThemeManager` object is created. This pattern is commonly known as the **Meyers’ Singleton**.

---

## Signature

```cpp
static ThemeManager* ThemeManager::get();
```

---

## Parameters

This function does not take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type       | Description                                                       |
|-------------------|-------------------------------------------------------------------|
| `ThemeManager*`   | Pointer to the singleton instance of `ThemeManager`.              |

---

## Exceptions / Errors

This method does not throw exceptions.  
- **Thread Safety**: Since C++11, initialization of function‐local statics is guaranteed to be thread-safe.  
- **Destruction**: The singleton instance is automatically destroyed when the program terminates (static‐destructor behavior).

---

## Examples

### Example 1: Accessing and applying a theme

```cpp
#include "ThemeManager.h"

int main() {
    // Retrieve the singleton instance
    ThemeManager* themeMgr = ThemeManager::get();

    // Load and apply the “DarkMode” theme
    themeMgr->loadTheme("DarkMode");
    themeMgr->applyTheme();

    return 0;
}
```

### Example 2: Changing theme at runtime

```cpp
#include "ThemeManager.h"

void switchToLightMode() {
    // Get the singleton ThemeManager
    ThemeManager* themeMgr = ThemeManager::get();

    // Switch to light theme and re-render UI
    if (themeMgr->isThemeLoaded("LightMode")) {
        themeMgr->applyTheme("LightMode");
        std::cout << "Switched to Light Mode successfully.\n";
    } else {
        std::cerr << "LightMode theme not found. Loading now...\n";
        themeMgr->loadTheme("LightMode");
        themeMgr->applyTheme("LightMode");
    }
}
```

---

## Notes

- **Lazy Initialization**  
  The singleton instance is created on the first call to `get()`, not at program startup.
  
- **Meyers’ Singleton**  
  This implementation relies on C++11 (and later) guarantees for thread-safe initialization of function‐local statics. In pre-C++11 code, double-checked locking or other synchronization mechanisms would be required.
  
- **Lifetime**  
  The destructor of the `ThemeManager` instance will be called automatically when the program exits, in reverse order of construction of static objects.
  
- **Non-Copyable**  
  Ensure that the copy constructor and assignment operator for `ThemeManager` are deleted or private to prevent replication of the singleton instance:
  
  ```cpp
  class ThemeManager {
  public:
      static ThemeManager* get();

  private:
      ThemeManager() = default;
      ~ThemeManager() = default;
      ThemeManager(const ThemeManager&) = delete;
      ThemeManager& operator=(const ThemeManager&) = delete;
      // ... other members ...
  };
  ```

- **Extensibility**  
  You can extend `ThemeManager` with additional theme management features (e.g., caching, lazy-loading resources, signals/slots for UI updates) without affecting the singleton retrieval logic.

---

*End of `ThemeManager::get` documentation.*

# getDefaultThemeIndex

```markdown
# `getDefaultThemeIndex`

Locate the index of a “default” theme within a collection of available themes.  
Depending on the target platform (desktop vs. non‑desktop), the function will look for a specific JSON file (`megaoverlay.json` or `catppuccinmacchiato.json`) in the mod’s resources directory. If a matching theme is found, its index is returned; otherwise, the function falls back to index `0`.

---

## Function Signature

```cpp
int getDefaultThemeIndex(std::vector<ThemeMeta> const& themes);
```

---

## Overview

`getDefaultThemeIndex` inspects a list of `ThemeMeta` objects and returns the index of the one whose file path matches the “default” theme file shipped with the mod. The default file name depends on whether the code is being compiled for desktop or non‑desktop platforms:

- **Desktop** (`GEODE_IS_DESKTOP` defined):  
  `…/resources/megaoverlay.json`
- **Non‑Desktop** (`GEODE_IS_DESKTOP` not defined):  
  `…/resources/catppuccinmacchiato.json`

If no matching theme is found, the function safely returns `0`, implying the first theme in the list.

---

## Parameters

| Name     | Type                                    | Description                                                                                               |
|:---------|:----------------------------------------|:----------------------------------------------------------------------------------------------------------|
| `themes` | `std::vector<ThemeMeta> const&`         | A constant reference to a list of `ThemeMeta` objects. Each `ThemeMeta` must contain a `.path` member (typically a `std::filesystem::path`) that points to the theme’s JSON file. |

---

## Return Value

| Type  | Description                                                                                                         |
|:------|:--------------------------------------------------------------------------------------------------------------------|
| `int` | The zero-based index of the default theme within the `themes` vector. If no matching theme is found or if the list is empty, returns `0`. |

---

## Exceptions / Errors

- **File system exceptions** (`std::filesystem::filesystem_error`):  
  While constructing the default file path, the underlying calls to `std::filesystem` (via `getResourcesDir() / "…".json`) may throw if the resources directory is inaccessible.  
- **No exceptions thrown by this function directly**:  
  All file‑system operations are done in static initialization and by value; if an exception is thrown, it will propagate out of this function. The matching loop itself does not throw.

---

## Examples

### Example 1: Default Theme Found

```cpp
#include <iostream>
#include <vector>
#include <filesystem>
// Assume ThemeMeta has a `std::filesystem::path path;` member
struct ThemeMeta {
    std::string name;
    std::filesystem::path path;
};

int main() {
    std::vector<ThemeMeta> themes = {
        { "Light Mode",  "/mods/MyMod/resources/light.json" },
        { "Mega Overlay", "/mods/MyMod/resources/megaoverlay.json" },
        { "Dark Mode",   "/mods/MyMod/resources/dark.json" }
    };

    int defaultIdx = getDefaultThemeIndex(themes);
    std::cout << "Default theme index: " << defaultIdx << "\n"; 
    // On desktop builds, prints 1 because "megaoverlay.json" matches.
    return 0;
}
```

### Example 2: Default Theme Not Found (Fallback to 0)

```cpp
#include <iostream>
#include <vector>
#include <filesystem>
struct ThemeMeta {
    std::string name;
    std::filesystem::path path;
};

int main() {
    std::vector<ThemeMeta> themes = {
        { "Custom Pink", "/mods/MyMod/resources/catppuccin.json" },
        { "Custom Blue","/mods/MyMod/resources/blue.json" }
    };

    int defaultIdx = getDefaultThemeIndex(themes);
    std::cout << "Default theme index: " << defaultIdx << "\n";
    // If GEODE_IS_DESKTOP is defined, it will search for megaoverlay.json.
    // Otherwise, it will search for catppuccinmacchiato.json.
    // Neither file is in the list, so it falls back to index 0.
    return 0;
}
```

---

## Notes

1. **Static Initialization**  
   The `defaultPath` is a `static` local variable, so it is computed only once per process. On first invocation, it resolves the correct JSON filename based on the `GEODE_IS_DESKTOP` macro.

2. **Thread Safety**  
   Since C++11 guarantees that function‑local statics are initialized in a thread-safe manner, multiple concurrent calls to `getDefaultThemeIndex` will not cause data races during `defaultPath` initialization.

3. **Platform Differences**  
   - On **desktop platforms**, the default theme file is named `megaoverlay.json`.  
   - On **mobile/console** or any non‑desktop build, it is named `catppuccinmacchiato.json`.

4. **Empty Input**  
   If the `themes` vector is empty, the function returns `0`. The caller should ensure that indexing into `themes[0]` later is safe or check for emptiness beforehand.

5. **Extensibility**  
   If in the future you add more default themes or support custom default files, update the macro logic or replace it with a configurable parameter rather than a hardcoded string.

---
```


# getFontNames

# `getFontNames`

## Overview
`getFontNames` is a member function of `ThemeManager` that retrieves the list of font names currently available through the underlying ImGui font manager. It queries `imgui::FontManager::fetchAvailableFonts()`, extracts the name of each font, and returns them as a `std::vector<std::string>`. This provides a simple way for other systems to inspect the fonts that can be used in theming or UI configuration.

## Parameters
This method takes **no parameters**.

## Returns
- **Type:** `std::vector<std::string>`
- **Description:** A vector containing the names of all fonts available from `imgui::FontManager`. The order matches the order returned by `fetchAvailableFonts()`.

## Exceptions/Errors
- This function does not throw exceptions explicitly.
- Any exception would depend on the behavior of `imgui::FontManager::fetchAvailableFonts()` or `font.getName()`. If those functions can throw, exception propagation will occur naturally.

## Examples

### Example 1: Listing Fonts for a Settings Menu
```cpp
ThemeManager themeManager;
auto fontNames = themeManager.getFontNames();

for (const auto& name : fontNames) {
    std::cout << "Available font: " << name << "\n";
}
```
This example fetches the font names and prints each to the console, which is helpful when building a font-selection menu.

### Example 2: Validating a Font Before Applying
```cpp
ThemeManager themeManager;
auto fontNames = themeManager.getFontNames();
std::string desiredFont = "Roboto";

if (std::find(fontNames.begin(), fontNames.end(), desiredFont) != fontNames.end()) {
    applyFont(desiredFont);
} else {
    applyFont("Default");
}
```
Here, `getFontNames()` is used to verify that a given font (`"Roboto"`) is available before applying it, falling back to a default if it is not.

## Notes
- `getFontNames` uses `result.reserve(fonts.size())` to avoid unnecessary reallocations, making it efficient even when many fonts are available.
- The function assumes that `Font::getName()` returns a unique, readable identifier for each font; duplicate names would appear multiple times if the font manager provides duplicates.
- As the method relies on `imgui::FontManager`, its correctness depends on the state and availability of that subsystem.
- There is no caching within this method; every call re-fetches the full font list to reflect the latest available fonts.

# getGlobalScale

# `getGlobalScale`

## Overview
`getGlobalScale` calculates the effective global UI scale applied within the application. It harmonizes the manually configured UI scale multiplier (`m_uiScale`) with the default ImGui scale and any DPI scaling preferences defined in the configuration. On macOS builds without explicit DPI scaling, it compensates for the display scaling factor.

## Parameters
This method does not accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| *(none)* | | |

## Returns
| Type | Description |
|------|-------------|
| `float` | The computed global UI scale factor to be applied when rendering the user interface. |

## Exceptions/Errors
- This method does not throw exceptions. All configuration lookups are assumed to succeed or fall back to defaults.

## Examples

**Example 1: Retrieve the global scale before rendering the UI**
```cpp
void ThemeManager::applyTheme() {
    float scale = getGlobalScale();
    ui::setScale(scale);
    renderInterface();
}
```

**Example 2: Log the calculated scale for debugging**
```cpp
ThemeManager themeManager;
float globalScale = themeManager.getGlobalScale();
Logger::info("Current UI global scale: {}", globalScale);
```

## Notes
- Combines the stored per-theme UI scale (`m_uiScale`) with ImGui’s built-in default scale (`imgui::DEFAULT_SCALE`).
- When `"interface.dpi-scaling"` is enabled in configuration, it multiplies the scale by the user-defined `"ui.scale"` value (defaulting to `1.0f` if unspecified).
- On macOS builds where DPI scaling is not manually configured, it divides by `geode::utils::getDisplayFactor()` to normalize for Retina or high-DPI displays.
- The method is `const`, ensuring it does not modify object state.

# importTheme

# `importTheme`

---

## Overview

The `importTheme` function is part of the `ThemeManager` class and provides the ability to load and register a new UI theme from a theme package (e.g., a ZIP archive or a directory structure) located on the file system. Upon successful import, the theme becomes available for application-wide styling and can be selected by end users. This function encapsulates all necessary validation, parsing, and resource registration steps required to integrate the new theme into the running application.

---

## Prototype

```cpp
bool ThemeManager::importTheme(std::filesystem::path const& path);
```

---

## Parameters

| Name   | Type                                    | Description                                                                                      |
| ------ | --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `path` | `std::filesystem::path const&`         | The full or relative file-system path to the theme package or directory to be imported.          |

---

## Returns

| Return Type | Description                                                                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bool`      | Returns `true` if the theme was successfully imported, validated, and registered; returns `false` otherwise (e.g., on validation failures or I/O errors). |

---

## Exceptions / Error Handling

Although `importTheme` encapsulates most failures via its boolean return code, the underlying file system and parsing operations may still throw exceptions:

| Exception Type                      | Condition                                                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `std::filesystem::filesystem_error` | Thrown if there is an I/O error accessing the file or directory (e.g., permission denied, path not found, invalid symlink). |
| `std::runtime_error`                | Thrown if the theme file format is unsupported or if a crucial resource (e.g., manifest, CSS file) is missing or corrupt.    |
| `std::bad_alloc`                    | Thrown if the system runs out of memory while loading or uncompressing large theme assets.                                  |

> **Note:** All exceptions not explicitly caught inside `importTheme` will propagate up the call stack. Callers interested in more granular error details should wrap calls in try-catch blocks.

---

## Usage Examples

### Example 1: Basic Theme Import

```cpp
#include <iostream>
#include <filesystem>
#include "ThemeManager.h"

int main() {
    ThemeManager themeMgr;

    std::filesystem::path themePath = "themes/dark-mode.zip";
    if (themeMgr.importTheme(themePath)) {
        std::cout << "Theme successfully imported: " << themePath << "\n";
    } else {
        std::cerr << "Failed to import theme: " << themePath << "\n";
    }

    return 0;
}
```

### Example 2: Exception-Safe Import With Detailed Error Reporting

```cpp
#include <iostream>
#include <filesystem>
#include "ThemeManager.h"

int main() {
    ThemeManager themeMgr;
    std::filesystem::path themePath = "/usr/share/app/themes/light-theme";

    try {
        if (themeMgr.importTheme(themePath)) {
            std::cout << "Imported theme from: " << themePath << "\n";
        } else {
            std::cout << "Import failed (invalid format or missing resources).\n";
        }
    }
    catch (const std::filesystem::filesystem_error& fsErr) {
        std::cerr << "Filesystem error: " << fsErr.what() << "\n";
    }
    catch (const std::runtime_error& rtErr) {
        std::cerr << "Runtime error: " << rtErr.what() << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Unexpected error: " << ex.what() << "\n";
    }

    return 0;
}
```

---

## Notes

1. **Current Stub Implementation**  
   The present implementation of `importTheme` is a stub that always returns `false`. It serves as a placeholder for the full import logic and will be fleshed out in future development.

2. **Theme Package Structure**  
   A valid theme package is expected to contain at minimum:
   - A manifest file (e.g., `theme.json` or `manifest.yaml`) describing theme metadata (name, version, author).
   - A set of style sheets (e.g., `.css`, `.qml`, or proprietary format).
   - Optional assets (icons, images, fonts).

3. **File-System Considerations**  
   - Use absolute paths to avoid ambiguity between the working directory and resource locations.
   - Ensure the application has read permissions for the target path.
   - Large theme archives may require temporary disk space for extraction; verify free space before importing.

4. **Thread Safety**  
   - If `importTheme` is called concurrently from multiple threads, external synchronization is required. Internally, resource registration may not be thread-safe.

5. **Return-Code vs. Exceptions**  
   - Prefer checking the boolean return value for common import failures (e.g., invalid format).
   - Catch exceptions only when you need to diagnose or log low-level I/O or parsing errors.

6. **Future Enhancements**  
   - Progress reporting (e.g., callback or signal) for large imports.
   - Atomic rollback on partial failures.
   - Theme version compatibility checks.
   - Support for remote import (e.g., HTTP/FTP URLs).

---

*Documentation generated on — [Date]*

# json_try_get

# `json_try_get`

A small utility function template to safely extract a value of type `T` from a JSON object by key. If the JSON value is not an object, the key does not exist, or the conversion to `T` fails, it returns `std::nullopt` instead of throwing or invoking undefined behavior.

---

## Synopsis

```cpp
#include <optional>
#include <string_view>
#include <nlohmann/json.hpp>

template <typename T>
std::optional<T> json_try_get(
    nlohmann::json const& j,
    std::string_view    key
);
```

---

## Overview

`json_try_get` checks whether the given `nlohmann::json` value is an object and contains a specific key. If so, it attempts to convert the associated JSON value to the requested type `T` and returns it wrapped in `std::optional<T>`. If any of these checks fail, it returns `std::nullopt`, allowing callers to handle missing or mismatched data gracefully without exceptions (except for unavoidable conversion errors, see **Exceptions/Errors**).

---

## Parameters

| Name | Type                              | Description                                                                              |
|:----:|:----------------------------------|:-----------------------------------------------------------------------------------------|
| `j`  | `nlohmann::json const&`           | The JSON value to query. Should represent a JSON object (`j.is_object()` must be true). |
| `key`| `std::string_view`                | The key (member name) to look up in the JSON object.                                     |

---

## Returns

`std::optional<T>`  
- **`std::nullopt`** if:
  - `j` is not a JSON object (`!j.is_object()`), or  
  - the object does not contain the specified `key` (`!j.contains(key)`), or  
  - (implicitly) any other reason preventing a successful retrieval (e.g., a conversion error).  
- **`std::optional<T>{value}`** if `j[key]` exists and can be converted to `T` using `nlohmann::json::get<T>()`.

---

## Exceptions / Errors

Although `json_try_get` guards against missing keys and non-object values, it does **not** catch exceptions thrown by the underlying [`nlohmann::json::get<T>()`](https://json.nlohmann.me/api/basic_json/get/) conversion. In particular:

| Exception Type                             | When It May Be Thrown                                            |
|:-------------------------------------------|:-----------------------------------------------------------------|
| `nlohmann::json::out_of_range`             | If `j.at(key)` is called on a key that does not exist.           |
| `nlohmann::json::type_error`               | If the value cannot be converted to `T` (type mismatch).         |

> **Note:** In normal operation, `j.at(key)` should never throw `out_of_range`, because `contains(key)` is checked first.  
> However, callers should still be prepared to catch and handle `nlohmann::json` exceptions if they pass in invalid or unexpected JSON structures.

---

## Examples

### Example 1: Extracting a primitive value

```cpp
#include <iostream>
#include <optional>
#include <nlohmann/json.hpp>

// Assume json_try_get is defined as above.

int main() {
    nlohmann::json j = R"(
        {
            "id":    42,
            "name": "Alice",
            "age":   30
        }
    )"_json;

    // Try to get an integer. On success, print it; otherwise, print "N/A".
    if (auto id_opt = json_try_get<int>(j, "id")) {
        std::cout << "ID: " << *id_opt << "\n";
    } else {
        std::cout << "ID: N/A\n";
    }

    // Use value_or() to supply a default
    std::string name = json_try_get<std::string>(j, "name").value_or("Unknown");
    std::cout << "Name: " << name << "\n";

    return 0;
}
```

**Output:**
```
ID: 42
Name: Alice
```

---

### Example 2: Extracting a container (e.g., `std::vector<int>`)

```cpp
#include <iostream>
#include <vector>
#include <nlohmann/json.hpp>

// json_try_get definition goes here...

int main() {
    nlohmann::json j = R"(
        {
            "scores": [ 85, 92, 78, 100 ]
        }
    )"_json;

    auto scores_opt = json_try_get<std::vector<int>>(j, "scores");
    if (scores_opt) {
        std::cout << "Scores:";
        for (int s : *scores_opt) {
            std::cout << " " << s;
        }
        std::cout << "\n";
    } else {
        std::cout << "No scores available or wrong type.\n";
    }

    return 0;
}
```

**Output:**
```
Scores: 85 92 78 100
```

---

## Notes

- **Function Template**: This is a function template (`template<typename T>`) and can be used to extract any type `T` for which `nlohmann::json::get<T>()` is supported (built‑in types, STL containers, or user-defined types with appropriate `to_json`/`from_json`).
- **No Key Throws**: By checking `j.is_object()` and `j.contains(key)`, we avoid exceptions for missing keys or non-object JSON values.
- **Type Safety**: If the JSON value exists but cannot be converted to `T`, `get<T>()` will throw `nlohmann::json::type_error`. You may want to wrap calls in a `try`/`catch` block if you need to suppress or handle conversion errors.
- **Performance**:
  - `contains(key)` and `at(key)` perform at most one lookup (depending on the library version, the implementation may cache the lookup result).
  - Overall, complexity is typically *O(1)* or *O(log N)*, depending on the underlying map implementation used by nlohmann::json.
- **Alternative Approaches**: If you prefer to avoid all exceptions, you may catch `nlohmann::json::exception` around the `get<T>()` call and return `std::nullopt` on error.

---

*End of `json_try_get` documentation.*

# listAvailableThemes

```markdown
# `ThemeManager::listAvailableThemes`

## Overview
`ThemeManager::listAvailableThemes` scans the configured theme directories, validates each JSON theme file, and returns a collection of metadata for every theme that passes validation. It ensures the expected directories exist (attempting to create them if missing) and filters every `.json` file through `checkTheme`, thereby exposing only properly formatted themes.

This function is typically used to populate UI theme selectors, log available themes, or offer multiple styling options to end users.

## Parameters
This function takes **no parameters**.

## Returns
| Type | Description |
| --- | --- |
| `std::vector<ThemeMeta>` | A vector containing metadata for every valid theme discovered in the configured directories. Each `ThemeMeta` represents a theme’s `name` and the filesystem `path` to its JSON definition. If no themes are found or if validation fails for every file, the vector will be empty. |

## Exceptions / Errors
- **No exceptions are propagated**.  
- If creating the directories fails, a warning is logged via `geode::log::warn`, and that directory is skipped.
- If iterating a directory fails, a warning is logged and that directory is skipped.
- Only files with the `.json` extension are inspected; invalid or malformed themes are silently ignored, relying on `checkTheme` to filter them out.

## Examples

### 1. Listing Theme Names for UI Presentation
```cpp
#include <iostream>
#include "ThemeManager.hpp"

int main() {
    auto themes = ThemeManager::get()->listAvailableThemes();
    if (themes.empty()) {
        std::cout << "No themes available.\n";
    } else {
        std::cout << "Available themes:\n";
        for (auto const& theme : themes) {
            std::cout << " - " << theme.name << " (" << theme.path << ")\n";
        }
    }
    return 0;
}
```
This example fetches all validated themes and prints their names and locations, e.g., for populating a dropdown menu.

### 2. Fallback Handling When No Themes Are Present
```cpp
#include "ThemeManager.hpp"

void ensureThemeIsAvailable() {
    auto themes = ThemeManager::get()->listAvailableThemes();
    if (themes.empty()) {
        geode::log::warn("No valid themes found; falling back to default styling.");
        // Apply default theme or prompt the user to install one.
        return;
    }

    // Use the first validated theme as a default choice.
    applyTheme(themes.front());
}
```
This snippet reacts to an empty result by logging a warning and falling back to a default theme.

## Notes
- **Directories Scanned**:
  - The mod’s resource directory via `Mod::get()->getResourcesDir()`.
  - The `themes/` subdirectory inside the config directory (`Mod::get()->getConfigDir() / "themes"`).
- **Directory Creation**: Each directory is created on demand using `std::filesystem::create_directories` with `std::error_code`, so the function gracefully handles missing directories.
- **Theme Validation**: Every `.json` file found is validated through `checkTheme`, which performs no-throw JSON parsing and ensures the presence of the `details.name` field.
- **Logging**: Failures to create directories or list entries are recorded with `geode::log::warn`, helping diagnose filesystem permission issues without crashing the application.
- **Return Guarantees**: Only verified themes are included; invalid files are never exposed.
- **Performance**: The function performs two directory traversals and relies on `checkTheme`, so caching the result is recommended if called frequently.

Use `listAvailableThemes` whenever you need an up-to-date list of safe, validated theme definitions from the standard directories.

# loadTheme

```markdown
# `ThemeManager::loadTheme`

## Overview
`loadTheme` loads a theme configuration from a JSON file and applies it to the `ThemeManager`. It validates the file’s existence, verifies the schema version, updates metadata (name, author, description), configures renderer/layout/theme, applies UI metrics and blur overrides, imports custom colors, and finally propagates the values into the running UI (including triggering an ImGui reload if applicable). This method is typically used when the application starts or when the user selects a new theme file.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `path` | `std::filesystem::path const&` | Filesystem path to the JSON file that contains the theme definition. The file must exist, be readable, and contain a valid structure that matches the expected theme schema. |

## Returns
- `bool` – Returns `true` if the theme was successfully loaded and applied; returns `false` on any failure (missing file, unreadable file, invalid JSON, schema mismatch, etc.).

## Exceptions / Errors
- The method itself avoids throwing by checking the JSON parsing result (`json.is_discarded()`). However, it depends on `std::filesystem` and `std::ifstream`, which may throw if there are severe system errors (e.g., permissions issues) unless compiled with exception handling disabled. In practice, failures are indicated by returning `false`.
- `json_try_get`, `try_assign`, and other helper functions are expected to gracefully handle missing keys; no additional errors are expected from them if the JSON structure deviates (keys are simply skipped).

## Examples

### Example 1: Load a theme at startup
```cpp
ThemeManager themeManager;
std::filesystem::path themeFile = "themes/darkmode/theme.json";

if (!themeManager.loadTheme(themeFile)) {
    std::cerr << "Failed to load theme: " << themeFile << std::endl;
    // Fallback logic: keep defaults or load another theme
}
```

### Example 2: Switch theme from a user-selected file
```cpp
void onUserSelectsTheme(const std::filesystem::path& selectedPath) {
    if (themeManager.loadTheme(selectedPath)) {
        showNotification("Theme applied successfully.");
    } else {
        showAlert("Unable to load the selected theme. Please choose a different file.");
    }
}
```

## Notes
- Before loading new values, `loadTheme` calls `setDefaults()` to reset all theme parameters to their default state, ensuring incremental changes do not persist between loads.
- The method requires the JSON’s `"details"` block to include a `"schema"` key that must match `THEME_SCHEMA_VERSION`; otherwise, the load is rejected.
- Theme metadata (`name`, `description`, `author`) are optional but, when present, update the corresponding member variables.
- Renderer, layout, and component theme IDs are loaded from `"details"` and set via `setRenderer`, `setLayoutMode`, and `setComponentTheme`. On mobile debug builds (`ECLIPSE_DEBUG_BUILD` + `GEODE_IS_MOBILE`), the renderer is forced to `RendererType::Cocos2d`.
- UI scaling, font selection, spacing, padding, and blur settings are read from the `"other"` and `"blur"` sections and applied through dedicated setters.
- All color overrides come from the `"colors"` section; missing keys are ignored, leaving current color values unchanged.
- After applying all field updates, the method calls `applyValues(config::getTempStorage(), true)` to capture the current configuration in temporary storage, then requests an ImGui reload if the renderer exists.
- Since the method already updates ImGui and stores configuration, callers do not need to manually refresh or persist the theme unless additional custom handling is required.
```

# reloadTheme

```markdown
# `ThemeManager::reloadTheme`

## Overview
`reloadTheme` refreshes the current UI styling by re-reading the available theme definitions and re-applying the one selected via the configuration. It is designed to be called during startup, after a user switches themes, or when a theme might have been added/removed on disk. The method ensures that a valid theme is loaded whenever possible; otherwise it restores the default look by serializing the current defaults into temporary storage and invoking `setDefaults()`.

## Parameters
This method takes **no parameters**.

## Returns
- `void` – The method updates the `ThemeManager`’s state in-place and does not return a value.

## Exceptions / Errors
- This method itself does not throw exceptions.  
- If no themes are available, it falls back to defaults without indicating an error, but you can observe this by checking whether `listAvailableThemes()` returns an empty vector.  
- Any filesystem-related warnings (for example, when listing theme directories) originate from `listAvailableThemes()` and are logged via `geode::log::warn`.  
- There is no bounds checking beyond what `listAvailableThemes()` guarantees, so an out-of-range `"themeIndex"` configuration entry could cause undefined behavior unless corrected elsewhere.

## Examples

### Example 1: Ensure the user’s chosen theme is active at startup
```cpp
void onApplicationStart() {
    auto themeManager = ThemeManager::get();
    themeManager->reloadTheme();
}
```
This ensures that once the application is started, the theme specified in `config::get<int>("themeIndex", 0)` is loaded if available. If no themes exist, the defaults are saved into the temporary config and applied.

### Example 2: Refresh styling after installing a new theme
```cpp
void onNewThemeInstalled() {
    ThemeManager::get()->reloadTheme();
    // After reloadTheme runs, UI components will either show the newly detected theme
    // (if the config index points to it) or fall back to defaults if no themes exist.
}
```
Calling `reloadTheme()` after modifying the themes directory procures an up-to-date selection without manually specifying a file path.

## Notes
- The method begins by calling `listAvailableThemes()` to discover all validated theme files in the standard directories (`Mod::get()->getResourcesDir()` and `<config>/themes/`).  
- When no themes are present, `applyValues(config::getTempStorage(), true)` dumps the current (default) values into the temporary configuration so that a future `loadTheme()` call can restore them, and `setDefaults()` resets the manager to default settings.  
- If at least one theme is available, it loads the theme pointed to by `themes[config::get<int>("themeIndex", 0)].path`. The default index is `0`, but this value can come from persistent configuration.  
- This method indirectly depends on `loadTheme`, so any validation, schema enforcement, or ImGui reload behavior provided by `loadTheme` is preserved.  
- Because it always uses the configured `themeIndex`, you should ensure that index tracks the desired theme (e.g., by updating it when a user selects a different entry).

# saveTheme

```markdown
# `ThemeManager::saveTheme`

## Overview
`saveTheme` serializes the current theme configuration managed by `ThemeManager` into JSON format and writes it to the file system at the specified path. This allows persistent storage of theme customizations for later reuse or distribution.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `path` | `std::filesystem::path const&` | Filesystem path where the theme file should be saved. If the file already exists, it is overwritten with the new JSON data. |

## Returns
- `void` — This method does not return a value. It performs the save operation as a side effect.

## Exceptions / Errors
- The method does **not throw** exceptions itself, but it logs errors if the file write operation fails (for example, due to insufficient permissions, invalid path, disk full, etc.). Check the application log for entries like:  
  `Failed to save theme file: <error message>`  
  The error details are provided by the `geode::utils::file::writeString` result.

## Examples

### Example 1: Saving the default theme
```cpp
ThemeManager manager;
manager.saveTheme("themes/default_theme.json");
```
Saves the current (possibly default) theme to `themes/default_theme.json`, creating the directory if it already exists.

### Example 2: Exporting a customized theme
```cpp
ThemeManager customManager;
customManager.setBackgroundColor("#112233");
customManager.setAccentColor("#CCDDFF");
customManager.saveTheme(std::filesystem::current_path() / "exports" / "custom_theme.json");
```
After configuring theme colors, the customized theme is exported to `exports/custom_theme.json` for sharing with teammates or backing up.

## Notes
- The method internally calls `applyValues` to populate a `nlohmann::json` object with the current theme data before dumping it to a formatted string (`json.dump(4)`).
- Formatting uses an indentation level of 4 spaces to keep the JSON human-readable.
- File I/O is performed via `geode::utils::file::writeString`, which returns a Result-like object; failures are logged and do not propagate via exceptions.
- Ensure that the target directory exists and the application has write permissions to avoid logged errors during the save operation.
```

# saveTheme

```markdown
# `ThemeManager::saveTheme() const`

## Overview
`ThemeManager::saveTheme()` persists the currently configured theme to disk using the default location defined by the active Geode mod. Internally, it resolves the mod’s save directory and writes the serialized theme data to a file named `theme.json`. This ensures that any runtime theme adjustments are stored in the mod’s data folder so they can be reloaded on subsequent launches.

## Parameters
This overload takes **no parameters**. It always writes to the mod’s save directory (`geode::Mod::get()->getSaveDir()`) and saves the theme under `theme.json`.

| Name | Type | Description |
| --- | --- | --- |
| — | — | This method has no user-specified parameters. |

## Returns
- `void` — Performs the save operation as a side effect without returning a value.

## Exceptions / Errors
- The method itself does not throw exceptions, but it logs errors if the underlying file write fails (e.g., due to missing permissions, invalid path, or insufficient disk space). Look for log entries such as:
  ```
  Failed to save theme file: <error message>
  ```
  These errors originate from `geode::utils::file::writeString`, whose `Result` is inspected by the underlying implementation.

## Examples

### Example 1: Persisting the default theme
```cpp
ThemeManager manager;
manager.saveTheme(); // Saves the active theme to <mod save dir>/theme.json
```
Call this after modifying themes at runtime to ensure the current configuration survives application restarts.

### Example 2: Persisting a customized theme before exit
```cpp
ThemeManager manager;
manager.setPrimaryColor("#101820");
manager.setAccentColor("#F5F5DC");
manager.saveTheme(); // Updates the theme file in the mod’s save directory
```
After customizing colors, save them so the changes are retained in the mod-specific `theme.json`.

## Notes
- This overload delegates to `ThemeManager::saveTheme(std::filesystem::path const&)`, providing `geode::Mod::get()->getSaveDir() / "theme.json"` as the target path.
- The target file is overwritten with the newly serialized JSON each time this method is called.
- Serialization uses `nlohmann::json` with 4-space indentation for readability, and writing is handled by `geode::utils::file::writeString`.
- Make sure the mod’s save directory exists and is writable to avoid logged errors from the file I/O step.
```

# setBlurEnabled

# `ThemeManager::setBlurEnabled`

## Overview

`ThemeManager::setBlurEnabled` enables or disables a global blur effect managed by the application’s theme engine. Internally, it updates the `ThemeManager`’s blur-enabled flag and delegates the actual blur toggle operation to the `blur::toggle` subsystem. This function allows clients to turn on or off the window/background blur effect at runtime.

---

## Syntax

```cpp
void ThemeManager::setBlurEnabled(bool value);
```

---

## Parameters

| Parameter | Type  | Description                                       |
| --------- | ----- | ------------------------------------------------- |
| `value`   | bool  | Pass `true` to enable blur; `false` to disable it. |

---

## Return Value

| Type | Description                              |
| ---- | ---------------------------------------- |
| void | This function does not return a value.  |

---

## Exceptions / Error Handling

- **This function itself does _not_ throw any exceptions.**
- However, the underlying call to `blur::toggle(value)` **may** throw (for example, `std::runtime_error`) if the blur subsystem fails to initialize or if the platform does not support blur effects.
- If you require robust error handling, wrap calls to `setBlurEnabled` in a `try`/`catch` block:

  ```cpp
  try {
      themeManager.setBlurEnabled(true);
  }
  catch (const std::exception& ex) {
      // Handle initialization or platform-support errors here
      std::cerr << "Failed to enable blur: " << ex.what() << std::endl;
  }
  ```

---

## Examples

### Example 1: Toggling Blur from a Settings Dialog

```cpp
#include "ThemeManager.h"
#include <QCheckBox>
#include <QDialog>

class SettingsDialog : public QDialog
{
    Q_OBJECT

public:
    SettingsDialog(ThemeManager& themeMgr, QWidget* parent = nullptr)
        : QDialog(parent), m_themeManager(themeMgr)
    {
        m_blurCheckBox = new QCheckBox("Enable Blur Effect", this);
        m_blurCheckBox->setChecked(m_themeManager.isBlurEnabled());
        connect(m_blurCheckBox, &QCheckBox::toggled, this, &SettingsDialog::onBlurToggled);
    }

private slots:
    void onBlurToggled(bool checked)
    {
        // Propagate user choice to the ThemeManager
        m_themeManager.setBlurEnabled(checked);
    }

private:
    ThemeManager& m_themeManager;
    QCheckBox*    m_blurCheckBox;
};
```

### Example 2: Applying User Preferences at Startup

```cpp
#include "ThemeManager.h"
#include "UserPrefs.h"

int main(int argc, char* argv[])
{
    QApplication app(argc, argv);

    // Load persisted user preferences
    UserPrefs prefs;
    prefs.load();  // may throw on I/O errors

    ThemeManager themeManager;
    
    // Apply the blur setting from user preferences
    themeManager.setBlurEnabled(prefs.isBlurEnabled());

    // Continue with application initialization...
    MainWindow mainWindow;
    mainWindow.show();

    return app.exec();
}
```

---

## Notes

- **State Tracking**  
  Internally, `setBlurEnabled` stores the new setting in the private member `m_enableBlur`. You can query this state via a corresponding accessor (e.g., `isBlurEnabled()`).

- **Underlying Implementation**  
  The actual blur effect is managed by the `blur::toggle(value)` call, which interfaces with platform-specific APIs (e.g., Windows Acrylic, macOS Vibrancy, or compositing managers on Linux). On platforms where blur is unsupported, `blur::toggle` may be a no-op or fallback to a simple translucent background.

- **Thread Safety**  
  This function is **not** guaranteed to be thread-safe. It should be invoked from the main/UI thread to avoid race conditions with the theme or UI rendering subsystem.

- **Idempotence**  
  Calling `setBlurEnabled` multiple times with the same `value` has no additional side effects beyond the first invocation.

- **Performance Consideration**  
  Toggling blur may incur a small performance cost (e.g., re-compositing windows). For best user experience, batch multiple theme changes together when possible.

---

*Document Version: 1.0  
Last Updated: 2023-11-14*

# setComponentTheme

```markdown
# `ThemeManager::setComponentTheme`

---

## Overview

`ThemeManager::setComponentTheme` configures the visual theme for GUI components by updating both the internal theme state and (if available) the ImGui renderer. This function ensures that any subsequent UI rendering operations use the specified `ComponentTheme`.

---

## Declaration

```cpp
void ThemeManager::setComponentTheme(imgui::ComponentTheme theme);
```

---

## Parameters

| Name   | Type                          | Description                                                                                     |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------------------- |
| `theme`| `imgui::ComponentTheme`       | An enumeration value representing the desired component theme (e.g., `Dark`, `Light`, `Classic`). |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- If the ImGui renderer (`ImGuiRenderer`) subsystem is not yet initialized or cannot be retrieved, the call to `ImGuiRenderer::get()->setComponentTheme(...)` is simply skipped. In that case, only the internal member `m_componentTheme` is updated; the renderer will pick up the new theme on its next initialization or update cycle.

---

## Examples

### Example 1: Basic Theme Switch

```cpp
#include "ThemeManager.h"
#include "ImGuiRenderer.h"

int main() {
    // Create or access the global theme manager
    ThemeManager themeManager;

    // Set the application to use the 'Dark' component theme
    themeManager.setComponentTheme(imgui::ComponentTheme::Dark);

    // ... proceed with application initialization and rendering loop
    return 0;
}
```

### Example 2: Dynamically Switching Themes in an Options Menu

```cpp
#include "ThemeManager.h"
#include "ImGuiRenderer.h"

// Assume this is inside your UI update loop
void showOptionsMenu(ThemeManager& themeManager) {
    static imgui::ComponentTheme currentTheme = imgui::ComponentTheme::Light;

    if (ImGui::Begin("Appearance Settings")) {
        if (ImGui::RadioButton("Light Theme", currentTheme == imgui::ComponentTheme::Light)) {
            currentTheme = imgui::ComponentTheme::Light;
            themeManager.setComponentTheme(currentTheme);
        }
        if (ImGui::RadioButton("Dark Theme", currentTheme == imgui::ComponentTheme::Dark)) {
            currentTheme = imgui::ComponentTheme::Dark;
            themeManager.setComponentTheme(currentTheme);
        }
        if (ImGui::RadioButton("Classic Theme", currentTheme == imgui::ComponentTheme::Classic)) {
            currentTheme = imgui::ComponentTheme::Classic;
            themeManager.setComponentTheme(currentTheme);
        }
    }
    ImGui::End();
}
```

---

## Notes

- **Renderer Integration**  
  The method checks for a valid `ImGuiRenderer` instance (`ImGuiRenderer::get()`). If it exists, it immediately applies the theme there. This ensures that all ImGui-based widgets render according to the new style right away.
  
- **Deferred Application**  
  If the renderer is not yet initialized (for example, early in startup), the theme change is recorded in `m_componentTheme`. When the renderer later initializes or calls back into the `ThemeManager`, it can apply the pending theme.
  
- **Thread Safety**  
  This function is **not** inherently thread-safe. It should be called from the main/UI thread where ImGui rendering is performed.
  
- **Customization**  
  The `imgui::ComponentTheme` enum can be extended to include custom themes. Make sure to handle new enum values in both the renderer and any serialization/load routines.

---

*Last reviewed: 2023‑11‑29*  
```

# setDefaults

# `ThemeManager::setDefaults`

## Overview
`ThemeManager::setDefaults` initializes the theme manager’s internal state to a set of predefined values. It assigns default rendering and layout behaviors depending on the target platform (desktop vs. mobile), selects a baseline UI component theme, defines schema compatibility, and sets foundational UI metrics such as scale, border/frame/window rounding, margins, and blur properties. This ensures a consistent look and feel before any user-specific customization is applied.

## Parameters
This method takes no parameters.

## Returns
This method returns nothing (`void`). It operates by mutating the member variables of the `ThemeManager` instance.

## Exceptions/Errors
`setDefaults` does not throw exceptions and does not report errors. It performs deterministic assignments.

## Examples

### Example 1: Resetting to Base Theme in Initialization
```cpp
void MyApp::initializeTheme() {
    auto themeManager = std::make_shared<ThemeManager>();
    themeManager->setDefaults();
    themeManager->apply();
}
```
This snippet demonstrates creating a theme manager, reverting it to the default state, and applying it to the application during startup.

### Example 2: Restoring Defaults Before Applying Custom Overrides
```cpp
void ThemeConfigurator::resetToDefaults() {
    m_themeManager.setDefaults();
    m_themeManager.configureCustomSchema();
    m_themeManager.apply();
}
```
Here, `setDefaults` is invoked before layering on custom schema modifications so that overrides always start from a known baseline.

## Notes
- Platform-specific defaults are applied via `#ifdef GEODE_IS_DESKTOP`: desktop builds use an ImGui renderer with tabbed layouts, while other platforms default to the Cocos2d renderer and panel layouts.
- Component theme defaults to `imgui::ComponentTheme::MegaHack`, which must align with `THEME_SCHEMA_VERSION` for compatibility.
- The method configures foundational UI metrics such as:
  - `m_uiScale = 1.0f`
  - `m_borderSize = 1.0f`
  - `m_windowRounding = 0.0f`
  - `m_frameRounding = 4.0f`
  - `m_windowMargin = 4.0f`
  - Blur is enabled (`m_enableBlur = true`) with a speed of `0.3f` and radius `1.0f`.
  - Searched item highlight color defaults to bright red (`Color{255, 0, 0, 255}`).
- There is a placeholder comment indicating additional properties may be populated once all theme-related properties are defined, suggesting this method may expand over time to cover future defaults.

# setFontSize

```markdown
# ThemeManager::setFontSize

---

## Overview

`ThemeManager::setFontSize` updates the font size used by the `ThemeManager` for rendering UI text elements. By calling this method, you instruct the theme engine to apply a new base font size across all UI components that rely on the theme’s typography settings.

---

## Prototype

```cpp
void ThemeManager::setFontSize(float value);
```

---

## Parameters

| Name  | Type   | Description                                                                 |
|-------|--------|-----------------------------------------------------------------------------|
| value | float  | The new font size to apply (in points or device‑independent pixels, depending on the platform). Must be a positive, non-zero value. |

---

## Returns

This method does not return a value.

```cpp
void
```

---

## Exceptions / Errors

- **No built-in exception** is thrown by this method.
- **Invalid values**:  
  - Values less than or equal to zero are not explicitly checked in the current implementation.  
  - Passing zero or a negative value may lead to unexpected rendering results. It is recommended to validate the input before calling this method.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "ThemeManager.h"

int main() {
    ThemeManager themeMgr;
    // Set the font size to 14 points
    themeMgr.setFontSize(14.0f);

    // ... proceed to render UI with the updated theme
    return 0;
}
```

### Example 2: Dynamically Switching Font Sizes

```cpp
#include "ThemeManager.h"

// Simulate a user settings panel where font size can be adjusted at runtime
void onUserFontSizeSliderChanged(ThemeManager& themeMgr, float sliderValue) {
    // Clamp slider value between 8 and 32 for readability
    float newSize = std::clamp(sliderValue, 8.0f, 32.0f);
    themeMgr.setFontSize(newSize);

    // Trigger a UI refresh so text elements redraw with the new size
    themeMgr.refreshAllWidgets();
}

int main() {
    ThemeManager themeMgr;
    onUserFontSizeSliderChanged(themeMgr, 18.5f);
    // ...
    return 0;
}
```

---

## Notes

- **No internal clamping**: This setter does not enforce any min/max constraints by itself. If your application requires boundaries (e.g., to prevent unreadably small or excessively large text), implement clamping or validation prior to invoking `setFontSize`.
- **Unit consistency**: Ensure that the unit of `value` (points, dp, px, etc.) matches the rest of your rendering pipeline or style definitions.
- **Deferred application**: Changing the font size alone may not immediately redraw existing UI widgets. Use a method such as `refreshAllWidgets()` (or your framework’s equivalent) to propagate the new font size throughout the UI.
- **Thread safety**: This method is not inherently thread-safe. If multiple threads can modify theme settings, protect calls to this setter (and related getters) with your synchronization mechanism (e.g., a mutex).
```

# setLayoutMode

```markdown
## `ThemeManager::setLayoutMode`

### Overview
`setLayoutMode` updates the current layout mode used by the theme manager and propagates the change to the underlying ImGui renderer (if available). This ensures that the renderer and the theme manager remain synchronized when switching between different layout configurations.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `mode` | `imgui::LayoutMode` | The desired layout mode to be applied. This typically controls how UI elements are arranged (e.g., docking, classic, etc.) within the ImGui renderer and theme system. |

### Returns
This function does not return a value (`void`).

### Exceptions / Errors
- No exceptions are explicitly thrown.
- If `imgui::ImGuiRenderer::get()` returns `nullptr`, the layout change is still recorded in `ThemeManager` but is not applied to the renderer. This scenario is silently handled.

### Examples
```cpp
// Switch the theme manager and renderer to a docking-aware layout.
themeManager.setLayoutMode(imgui::LayoutMode::Docking);
```

```cpp
// Revert to the classic ImGui layout while keeping internal state updated.
themeManager.setLayoutMode(imgui::LayoutMode::Classic);
```

### Notes
- The function logs a debug message every time a layout change is attempted, aiding troubleshooting and debugging when layout transitions occur.
- Regardless of whether the ImGui renderer instance exists, `m_layoutMode` is always updated so that the theme manager retains the intended state.
- The renderer is only updated if `imgui::ImGuiRenderer::get()` returns a valid instance; otherwise, the layout change will take effect the next time a renderer becomes available.
```

# setRenderer

```markdown
# `ThemeManager::setRenderer`

## Overview
Sets the desired rendering backend both in the `ThemeManager` and, if the graphics engine is already initialized, immediately applies it to the engine. This allows you to switch between different renderer implementations (e.g. OpenGL, DirectX, Vulkan, Software) at runtime or prepare the setting before the engine starts.

---

## Declaration
```cpp
void ThemeManager::setRenderer(RendererType renderer);
```

---

## Parameters

| Name      | Type          | Description                                                                    |
|:---------:|:-------------:|:-------------------------------------------------------------------------------|
| renderer  | `RendererType`| The rendering backend to use. Typical values include `RendererType::OpenGL`, `RendererType::DirectX`, `RendererType::Vulkan`, `RendererType::Software`, etc. |

---

## Returns
**Return Type:** `void`

This function does not return a value.

---

## Exceptions / Errors

- **None thrown directly by `setRenderer`.**  
- Underlying calls may throw if the engine singleton is in an invalid state or if an unsupported renderer is requested:
  - `Engine::get()` can throw (e.g. if the engine has not been constructed).
  - `engine.setRenderer(renderer)` may throw (e.g. `std::runtime_error` or `std::invalid_argument`) if `renderer` is unsupported or initialization fails.

> **Note:**  You should handle or document these exceptions according to your application’s error‐handling policy.

---

## Examples

### Example 1: Setting renderer before engine initialization
```cpp
#include "ThemeManager.h"
#include "Engine.h"

int main() {
    // Prepare ThemeManager and set renderer before Engine::get().initialize()
    ThemeManager& themeMgr = ThemeManager::instance();
    themeMgr.setRenderer(RendererType::Vulkan);

    // Later, you initialize the engine; it will pick up the Vulkan renderer.
    Engine::get().initialize();
    // ... run application ...
    return 0;
}
```

### Example 2: Switching renderer at runtime
```cpp
#include "ThemeManager.h"
#include "Engine.h"

int main() {
    // Initialize engine first (defaults to some renderer internally).
    Engine::get().initialize();

    // At runtime, switch to OpenGL renderer.
    ThemeManager::instance().setRenderer(RendererType::OpenGL);

    // The engine has been reconfigured to use OpenGL immediately.
    // Continue with rendering loop under the new backend.
    // ...
    return 0;
}
```

---

## Notes

- **Engine synchronization**  
  If the engine is already initialized (`engine.isInitialized()` returns `true`), calling `setRenderer` triggers an immediate reconfiguration via `engine.setRenderer(renderer)`. If the engine is not yet initialized, this call purely updates `ThemeManager`’s internal state (`m_renderer`) so that the chosen renderer will be applied once `Engine::initialize()` is called.

- **Thread safety**  
  This method is **not** inherently thread-safe. Ensure that renderer changes and engine initialization happen on the same thread or are properly synchronized.

- **RendererType enum**  
  ```cpp
  enum class RendererType {
      OpenGL,
      DirectX,
      Vulkan,
      Software
      // ... add other backends as needed
  };
  ```

- **Persistence**  
  If you store or serialize the user’s renderer preference (e.g. in a config file), call `setRenderer` early in your startup code so the chosen backend is used from the very beginning.

---
```

# setSelectedFont

```markdown
# `ThemeManager::setSelectedFont`

---

## Overview

`ThemeManager::setSelectedFont` updates the currently selected font for the application's theme. Internally, if an ImGui renderer is active, it also instructs ImGui’s font manager to switch to the specified font immediately. Finally, it records the font choice in the `ThemeManager` instance for future reference (e.g., persistence or UI updates).

---

## Syntax

```cpp
void ThemeManager::setSelectedFont(std::string value);
```

---

## Parameters

| Parameter | Type          | Description                                                                                   |
|-----------|---------------|-----------------------------------------------------------------------------------------------|
| `value`   | `std::string` | The name or path identifier of the font to select. This string is moved into the manager.    |

---

## Return Value

| Type | Description                                                               |
|------|---------------------------------------------------------------------------|
| `void` | This method does not return a value.                                     |

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  - Can be thrown by the `std::string` move/copy constructor if memory allocation fails.
- **No explicit error**  
  - If no ImGui renderer is available (`ImGuiRenderer::get()` returns `nullptr`), the method simply skips the runtime font switch, but still updates `m_selectedFont`.

---

## Examples

### Example 1: Basic Font Selection

```cpp
#include "ThemeManager.h"

int main() {
    ThemeManager themeMgr;

    // Switch to the "Roboto-Regular" font for the entire UI.
    themeMgr.setSelectedFont("Roboto-Regular");

    // ... proceed with application startup / rendering loop ...
    return 0;
}
```

### Example 2: Dynamically Changing Font in a Settings Menu

```cpp
#include "ThemeManager.h"
#include "SettingsPanel.h"

void SettingsPanel::onFontComboChanged(const std::string& newFont) {
    // User selected a different font from the combo box.
    // Update both the theme manager and ImGui’s font manager in one call.
    themeManager.setSelectedFont(newFont);

    // Persist the choice to disk or preferences file.
    userPrefs.set("ui.font", newFont);
    userPrefs.save();
}
```

---

## Notes

1. **Move Semantics**  
   - The method signature takes the font name by value (`std::string value`), then moves it into the internal member `m_selectedFont`. This idiom avoids an extra copy if the caller uses `std::move()` when appropriate.
2. **ImGui Integration**  
   - Before storing the new font name, the code checks if an `ImGuiRenderer` instance exists:
     ```cpp
     if (auto imgui = imgui::ImGuiRenderer::get()) {
         imgui->getFontManager().setFont(value);
     }
     ```
     If the renderer is not yet initialized (or has been destroyed), the font change is deferred but still recorded in `m_selectedFont`.
3. **Thread Safety**  
   - This method is **not** inherently thread-safe. Make sure font changes are performed on the main (UI) thread or otherwise synchronized with your rendering loop.
4. **Persistence**  
   - While `setSelectedFont` updates the in-memory theme state, it does **not** automatically serialize the font choice to disk. Handle persistence (e.g., via a settings manager or configuration file) in your higher‑level application logic.
5. **Valid Font Names**  
   - The valid strings for `value` depend on how your application or ImGui font manager resolves font names/paths. Ensure the specified font is registered/available before calling this method.

---
```

# setSelectedFont

# `ThemeManager::setSelectedFont`

---

## Overview

`ThemeManager::setSelectedFont(int index)` provides an index-based way to change the active font used by the theme/UI. It fetches the current list of available font names via `getFontNames()`, validates that the provided index lies within bounds, and delegates the actual font change to the string-based `setSelectedFont(std::string)`, ensuring that both the theme state and any ImGui renderer are updated consistently. If the supplied index is out of range, the method exits early without modifying the current font.

---

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `index`   | `int` | Zero-based index into the vector returned by `getFontNames()`. Determines which font to select from the available font list. |

---

## Returns

| Type | Description |
|------|-------------|
| `void` | No return value. The operation either updates the selected font or becomes a no-op if the index is invalid. |

---

## Exceptions / Errors

- **None explicitly thrown**  
  The method performs bounds checking before accessing the list, so it never throws due to an invalid index. It relies on `getFontNames()` and `setSelectedFont(std::string)`, so any exceptions those functions might throw (e.g., `std::bad_alloc` during string manipulation) can propagate. There is no exception for out-of-range indices; such calls are silently ignored.

---

## Examples

### Example 1: Using a Combo Box Selection

```cpp
ThemeManager themeManager;
auto fontNames = themeManager.getFontNames();

// Assume user selects the third item in the combo box
int selectedIndex = 2;

themeManager.setSelectedFont(selectedIndex);
```

In this scenario, the combo box passes the selected index to `setSelectedFont(int)`, which looks up the correct font name and applies it. If the combo box index becomes invalid (e.g., fonts change and the list shrinks), the method safely no-ops.

---

### Example 2: Cycling Through Available Fonts

```cpp
ThemeManager themeManager;
auto fontNames = themeManager.getFontNames();

static int currentIndex = 0;
currentIndex = (currentIndex + 1) % static_cast<int>(fontNames.size());

themeManager.setSelectedFont(currentIndex);
```

This demonstrates how to iterate through all available fonts by index, ensuring the selection wraps around. Calling `setSelectedFont(int)` handles fetching the name for you, so you don't need to manage strings directly.

---

## Notes

1. **Dependency on `getFontNames()`**  
   Every invocation fetches the latest list of fonts using `getFontNames()`. While this stays in sync with the font manager, it does imply the method performs dynamic allocation every time, so avoid calling it in tight loops.

2. **Graceful Handling of Invalid Indices**  
   The method checks whether `index` is within range before dereferencing. If the index is invalid, the function returns immediately without changing the selected font or triggering any side effects.

3. **Delegation to String-based Overload**  
   After validating the index, the method simply forwards the chosen font name to `setSelectedFont(std::string)`, which is responsible for communicating with ImGui and storing the selection.

4. **Thread Assumptions**  
   Similar to the string overload, this method is not inherently thread-safe. Perform font switches on the main/UI thread or synchronize externally.

5. **Font Availability**  
   Since the list is sourced from the ImGui font manager, make sure the renderer and font subsystem are initialized before calling this method if you rely on non-default fonts.

# try_assign

# `try_assign`

A helper template function that attempts to extract a value of type `T` from a JSON object and assign it to a provided variable. If the key is missing or the conversion fails, it logs a warning rather than throwing an exception.

---

## Overview

```cpp
template <class T>
void try_assign(T& v, nlohmann::json const& j, std::string_view key);
```

`try_assign` uses an underlying helper `json_try_get<T>` to look up and convert a JSON value at the given key.  
- If the lookup/conversion succeeds, the result is assigned to `v`.  
- If it fails (e.g. key not found, wrong type), a warning is emitted via `geode::log::warn`, and `v` is left unchanged.

This function is useful in situations where you want a non‑throwing, best‑effort extraction from JSON, with a clear warning when something goes wrong.

---

## Template Parameters

| Name | Description |
|:-----|:------------|
| `T`  | The desired type to extract from the JSON value. Must be supported by `json_try_get<T>`. |

---

## Parameters

| Name     | Type                                | Description                                                                 |
|:---------|:------------------------------------|:----------------------------------------------------------------------------|
| `v`      | `T&`                                | Reference to the variable into which the JSON value will be assigned.       |
| `j`      | `nlohmann::json const&`             | The JSON object to query.                                                   |
| `key`    | `std::string_view`                  | The key under which the value is expected in the JSON object.               |

---

## Return Value

```cpp
void
```

This function does **not** return a value. On successful extraction, `v` is updated; on failure, a warning is logged and `v` remains unchanged.

---

## Exceptions / Errors

- **Exceptions**:  
  - `try_assign` itself does **not** throw exceptions.
  - It delegates JSON parsing/conversion to `json_try_get<T>`, which should also not throw but return an empty optional (or equivalent) on failure.
- **Logging**:  
  - If extraction fails (missing key or conversion error), a warning is emitted:
    ```cpp
    geode::log::warn("Failed to read \"{}\" from theme", key);
    ```

---

## Examples

### Example 1: Basic Type Extraction

```cpp
#include <nlohmann/json.hpp>
#include <Geode/Logging.hpp>

// Imagine json_try_get<int> returns std::optional<int>
template <typename T>
std::optional<T> json_try_get(nlohmann::json const& j, std::string_view key);

int main() {
    nlohmann::json theme = R"({
        "width": 800,
        "height": 600
    })"_json;

    int width  = 0;
    int height = 0;

    // Succeeds: width becomes 800
    try_assign(width, theme, "width");

    // Succeeds: height becomes 600
    try_assign(height, theme, "height");

    // Fails: logs warning, height stays 600
    try_assign(height, theme, "depth");

    geode::log::info("Final dimensions: {} x {}", width, height);
    return 0;
}
```

### Example 2: Custom Struct Extraction

```cpp
#include <nlohmann/json.hpp>
#include <Geode/Logging.hpp>

// A simple Color struct
struct Color {
    float r, g, b, a;
};

// Provide a json_try_get specialization for Color
template <>
std::optional<Color> json_try_get<Color>(nlohmann::json const& j, std::string_view key) {
    if (j.contains(key) && j[key].is_array() && j[key].size() == 4) {
        auto arr = j[key];
        return Color{ arr[0].get<float>(), arr[1].get<float>(),
                      arr[2].get<float>(), arr[3].get<float>() };
    }
    return std::nullopt;
}

int main() {
    nlohmann::json theme = R"({
        "background": [0.1, 0.2, 0.3, 1.0]
    })"_json;

    Color bg{0, 0, 0, 1};

    // Succeeds: bg becomes {0.1, 0.2, 0.3, 1.0}
    try_assign(bg, theme, "background");

    // Attempting to read a non-existent or malformed key logs a warning
    try_assign(bg, theme, "foreground");

    geode::log::info(
        "Background color - r:{}, g:{}, b:{}, a:{}",
        bg.r, bg.g, bg.b, bg.a
    );
    return 0;
}
```

---

## Notes

- **Dependencies**:  
  - `nlohmann::json` for JSON parsing.  
  - A logging facility (`geode::log::warn`) to produce warnings.  
  - A `json_try_get<T>(json, key)` helper that returns an optional-like result.
- **Thread Safety**:  
  - `try_assign` itself is thread‑safe provided that `json_try_get<T>` and the logging backend are thread‑safe.
- **C++ Version**:  
  - Requires C++17 or later for `std::string_view` and structured bindings.
- **Behavior**:  
  - Does *not* modify the original JSON object.  
  - Does *not* throw; use logs or check your variable after calling to detect failures.
- **Extensibility**:  
  - You can extend support to custom types by specializing or overloading `json_try_get<T>`.  

---

By using `try_assign`, you get concise, error‑tolerant JSON value extraction with automatic warning logging—ideal for configuration or theme loading where missing or malformed fields should not crash your application.