# downloadLanguage

# `downloadLanguage`

```cpp
void downloadLanguage(std::string const& code);
```

---

## Overview

The `downloadLanguage` function asynchronously downloads a language translation file (JSON) for a given language code from the EclipseMenu translations repository on GitHub and stores it in the mod’s save directory under a dedicated `languages/` folder. It handles all network and file‐I/O operations internally and logs any warnings or errors encountered during the process.

---

## Parameters

| Name  | Type                                  | Description                                                                            |
|:------|:--------------------------------------|:---------------------------------------------------------------------------------------|
| `code`| `std::string const &`                 | The ISO language code (e.g., `"en"`, `"fr"`, `"es"`) corresponding to the translation file to download. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. All operations are performed asynchronously, and any errors are logged internally.

---

## Errors & Logging

All error conditions are handled in the internal callback and reported via the Geode logging system at the `warn` or `debug` level. The function itself never throws exceptions. Possible failure points include:

| Failure Point                              | Logged Message                                         |
|:--------------------------------------------|:--------------------------------------------------------|
| HTTP request failure (non-OK status)        | *(silently aborts; no specific warn message for status)*|
| Empty response body                         | `Failed to download language file: {code}`              |
| Unable to create `languages/` directory     | `Failed to create languages directory: {error message}` |
| Unable to write the JSON file to disk       | `Failed to save language file: {full path}`             |

On successful download and save, a debug message is emitted:

```
Downloaded language file: {code}
```

---

## Examples

### Example 1: Download English (`en`) translation

```cpp
#include <geode/utils/web/WebRequest.hpp>
#include <geode/log/Log.hpp>

// ...

int main() {
    // Attempts to download "en.lang.json" from the translations repo
    downloadLanguage("en");

    // Further application logic...
    return 0;
}
```

### Example 2: Download Spanish (`es`) translation and verify file existence

```cpp
#include <geode/utils/file.hpp>
#include <geode/log/Log.hpp>
#include <filesystem>

// ...

std::string code = "es";
downloadLanguage(code);

// ...later, after asynchronous callback has run:

auto langsDir = geode::Mod::get()->getSaveDir() / "languages";
auto langFile = langsDir / fmt::format("{}.lang.json", code);

if (std::filesystem::exists(langFile)) {
    geode::log::info("Spanish translation available at: {}", langFile.string());
} else {
    geode::log::error("Spanish translation was not downloaded.");
}
```

---

## Notes

- **Asynchronous Operation**: The HTTP GET request and file writing happen in a non‐blocking listener callback. The function call returns immediately; success or failure is only known via log output.
- **Directory Initialization**: A `static` variable `langsPath` holds the path to `<saveDir>/languages`. This directory is created on demand (first download attempt), and errors during creation are caught and logged.
- **Dependency Summary**:
  - **HTTP Layer**: `geode::utils::web::WebRequest`
  - **String Formatting**: `fmt::format`
  - **Filesystem API**: `std::filesystem::create_directories`, `std::filesystem::path`
  - **File I/O**: `geode::utils::file::writeString`
  - **Logging**: `geode::log::{warn, debug}`
- **Permission & Disk Space**: Ensure the application has write permissions for the mod’s save directory and sufficient disk space. Failures in directory creation or file writing will be logged.
- **No JSON Validation**: This utility only downloads and writes the raw JSON file. Any subsequent parsing or validation of the JSON content must be handled elsewhere.

---

*End of documentation for `downloadLanguage`.*


# downloadLanguages

```markdown
# `downloadLanguages`

## Overview
`downloadLanguages` ensures that the local language packs are in sync with the latest translation metadata. It automatically removes outdated language files when the build timestamp is more recent than the last successful check, and otherwise performs a once-per-day network check to download updated metadata from the Eclipse translations repository. This helps keep localization resources up to date without requiring manual intervention.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `void`
- **Description:** This function performs side effects (filesystem cleanup, timestamp management, and asynchronous web requests) and does not return a value.

## Exceptions/Errors
`downloadLanguages` never throws exceptions directly, but it handles and logs several failure conditions:
- Fails to remove the `languages` directory: logged as a warning, but execution continues.
- Network request failure (e.g., offline or unreachable server): silently ignored, as the response is checked for success before further processing.
- Failed JSON parsing of the metadata: logged as a warning.
Any errors encountered while removing files or parsing metadata are logged through `geode::log`, and the function gracefully aborts that step.

## Examples

### Example 1: Regular update cycle
```cpp
// During the mod initialization phase, trigger a language update check.
void onModLoad() {
    downloadLanguages(); // This will remove outdated translations or check for new metadata if enough time has passed.
}
```

### Example 2: Manual re-check after debugging
```cpp
void onUserRequest() {
    geode::log::info("User requested a language metadata refresh");
    downloadLanguages(); // Manually force a refresh attempt; the function handles throttling internally.
}
```

## Notes
- The function tracks the last successful metadata check using `getLastCheckTimestamp()` and updates it via `setLastCheckTimestamp()`.
- If the build's translation timestamp (`ECLIPSE_TRANSLATION_TIMESTAMP`) is newer than the recorded timestamp, it assumes the local language files are stale, deletes the `languages` directory, and updates the timestamp immediately.
- Outside of that cleanup, it only performs the metadata check if at least one day (`24 * 60 * 60` seconds) has elapsed since the last check to avoid excessive network usage.
- Metadata is fetched from `https://raw.githubusercontent.com/EclipseMenu/translations/refs/heads/metadata/metadata.json`. The response is parsed as JSON, and `handleLanguageMetadata` is invoked asynchronously to process it.
- The method relies on the `geode::Mod` environment for save paths and logging facilities, and on `geode::utils::web::WebRequest` for the asynchronous metadata fetch.
```

# fetchAvailableLanguages

# `fetchAvailableLanguages`

```cpp
std::vector<LanguageMetadata> fetchAvailableLanguages();
```

---

## Overview

`fetchAvailableLanguages` scans both the user’s save directory and the built‑in resources directory for all available language packs (`*.lang.json` files), parses each valid file’s metadata, filters out duplicate language codes, and returns a list of language metadata entries.  
This allows end users to override or add custom language files in their save directory while still falling back to the bundled (built‑in) languages.

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

| Type                                          | Description                                                                                  |
|-----------------------------------------------|----------------------------------------------------------------------------------------------|
| `std::vector<LanguageMetadata>`               | A list of detected languages. Each element contains the language code and its display name. |

**LanguageMetadata** (for reference) is typically a simple struct similar to:

```cpp
struct LanguageMetadata {
    std::string code;   // Language code (e.g. "en", "es", "fr")
    std::string name;   // Human‑readable language name (e.g. "English", "Español", "Français")
};
```

---

## Error Handling

All filesystem operations inside `fetchAvailableLanguages` use `std::error_code` to avoid throwing exceptions. Instead of propagating errors, the function logs warnings via `geode::log::warn`. In particular:

| Situation                                               | Behavior                                                                                           |
|:--------------------------------------------------------|:---------------------------------------------------------------------------------------------------|
| Fails to create the user save directory (`languages/`)  | Logs a warning:  
  ```
  Failed to create languages directory <path>: <error_message>
  ```  
  Skips scanning that directory. |
| Fails to iterate (list) one of the directories          | Logs a warning:  
  ```
  Failed to list languages in <path>: <error_message>
  ```  
  Completes the other scan if possible. |
| Invalid or malformed `*.lang.json` file (missing name)  | Silently ignored (no entry is added).                                                               |

> **Note:** Underlying functions such as `getLanguageName()` or string utilities _could_ throw if implemented that way. However, by design, core filesystem operations in this function do **not** throw.

---

## Usage Examples

### Example 1: Print Available Languages to `stdout`

```cpp
#include <iostream>
#include "LanguageMetadata.hpp"  // Assumed header for LanguageMetadata
#include "fetchAvailableLanguages.hpp"

int main() {
    auto languages = fetchAvailableLanguages();
    if (languages.empty()) {
        std::cout << "No language packs found.\n";
        return 0;
    }

    std::cout << "Detected languages:\n";
    for (auto const& lang : languages) {
        std::cout 
            << "  Code: " << lang.code 
            << ", Name: " << lang.name 
            << "\n";
    }
    return 0;
}
```

### Example 2: Populate a UI Dropdown / ComboBox

```cpp
#include "UIComboBox.hpp"
#include "fetchAvailableLanguages.hpp"

void populateLanguageSelector(UIComboBox& combo) {
    combo.clearItems();

    auto languages = fetchAvailableLanguages();
    for (auto const& lang : languages) {
        // Add display name as visible text, code as an underlying ID
        combo.addItem(lang.name, lang.code);
    }

    // Optionally select the first entry by default
    if (!languages.empty()) {
        combo.selectItemByData(languages.front().code);
    }
}
```

### Example 3: Fallback to English If Desired Language Is Unavailable

```cpp
#include <algorithm>
#include "SettingsManager.hpp"
#include "fetchAvailableLanguages.hpp"

void applyUserLanguagePreference(std::string desiredCode) {
    auto languages = fetchAvailableLanguages();
    bool found = std::any_of(
        languages.begin(), languages.end(),
        [&](auto const& lang) { return lang.code == desiredCode; }
    );

    if (!found) {
        geode::log::warn("Desired language '{}' not found, falling back to 'en'.", desiredCode);
        desiredCode = "en";
    }

    SettingsManager::get().set("ui.language", desiredCode);
}
```

---

## Notes & Implementation Details

1. **Directory Structure**  
   - **User directory**:  
     `<ModSaveDir>/languages/`  
     (created if missing; allows user‑provided/custom language packs to override built‑in ones)
   - **Fallback directory**:  
     `<ModResourcesDir>/`  
     (bundled language packs shipped with the mod or application)

2. **File Pattern**  
   Only files whose names end with `.lang.json` are considered. The substring before `.lang.json` is treated as the language **code**.

3. **Duplicate Filtering**  
   If two files (across user vs. fallback directories) share the same code, only the first one encountered is included in the result. By design, user‑provided files are scanned first to take precedence.

4. **`getLanguageName` Dependency**  
   The helper function `getLanguageName(const std::filesystem::path&)` is responsible for parsing the JSON file and returning an `std::optional<LanguageMetadata>`. If it fails (invalid JSON, missing fields, etc.), the language pack is silently skipped.

5. **Performance Considerations**  
   - Directory iteration can be moderately expensive if there are many files—consider caching the result if this function is called repeatedly without changes to the directories.
   - The function uses C++17 features (`std::filesystem`, `std::error_code`) and C++20’s range‑based utilities (`std::ranges::find_if`). Ensure your build environment is configured accordingly.

6. **Thread Safety**  
   The function is **not** inherently thread‑safe if simultaneous scans are performed on the same directories. If you plan to call it from multiple threads, synchronize access to underlying directories or wrap calls in a mutex.

---

*End of `fetchAvailableLanguages` documentation.*

# file

# `file`

```cpp
std::ifstream file(const std::string& path);
```

## Overview
The `file` function is a simple utility that opens an input file stream (`std::ifstream`) for the given filesystem path. It encapsulates the common pattern of constructing an input stream, allowing callers to immediately work with a ready-to-read `std::ifstream`. On failure to open the file, the returned stream will have its failbit/badbit set (and can optionally throw exceptions if configured).

---

## Parameters

| Name | Type                         | Description                                                                              |
|------|------------------------------|------------------------------------------------------------------------------------------|
| path | `const std::string&`         | The path to the file to open. Both relative and absolute paths are supported.           |

---

## Returns

| Type                 | Description                                                                                   |
|----------------------|-----------------------------------------------------------------------------------------------|
| `std::ifstream`      | A fresh input file stream. If the file was opened successfully, the stream is ready to read. <br>On failure, `stream.fail()` will return `true`. |

---

## Exceptions / Errors

- **Stream State Bits**  
  By default, `std::ifstream` does **not** throw on open failure. Instead, the stream’s internal state bits (`failbit` / `badbit`) are set. You can test with `if (!stream)` or `if (stream.fail())`.
- **Enabling Exceptions**  
  If you subsequently call  
  ```cpp
  stream.exceptions(std::ifstream::failbit | std::ifstream::badbit);
  ```  
  then I/O errors (including open failures) will throw `std::ios_base::failure`.
- **Memory Allocation**  
  `std::bad_alloc` may be thrown if the C++ runtime fails to allocate internal buffers.
- **Platform Errors**  
  Low‐level errors (disk errors, permission issues, etc.) can set `badbit` or—if exceptions are enabled—throw `std::ios_base::failure`.

---

## Examples

### 1. Basic Text File Reading  

```cpp
#include <iostream>
#include <fstream>
#include <string>

// Wrapper function
std::ifstream file(const std::string& path) {
    return std::ifstream(path);
}

int main() {
    auto inFile = file("example.txt");
    if (!inFile) {
        std::cerr << "Error: Could not open example.txt for reading\n";
        return 1;
    }

    std::string line;
    while (std::getline(inFile, line)) {
        std::cout << line << '\n';
    }

    // inFile is automatically closed when it goes out of scope
    return 0;
}
```

### 2. Binary File Reading with Exceptions Enabled  

```cpp
#include <iostream>
#include <fstream>
#include <vector>

// Enhanced wrapper that enables exceptions
std::ifstream file(const std::string& path) {
    std::ifstream in(path, std::ios::binary);
    in.exceptions(std::ifstream::failbit | std::ifstream::badbit);
    return in;
}

int main() {
    try {
        auto binFile = file("image.png");

        // Determine file size
        binFile.seekg(0, std::ios::end);
        auto size = binFile.tellg();
        binFile.seekg(0, std::ios::beg);

        // Read data into buffer
        std::vector<char> buffer(size);
        binFile.read(buffer.data(), size);

        std::cout << "Read " << size << " bytes from image.png\n";
    }
    catch (const std::ios_base::failure& e) {
        std::cerr << "I/O exception: " << e.what() << '\n';
    }
    return 0;
}
```

---

## Notes

- **RAII**: `std::ifstream` uses RAII. The file is automatically closed when the stream object goes out of scope.  
- **No Implicit Exception**: Unless you explicitly call `stream.exceptions(...)`, opening failures set error bits but do _not_ throw.  
- **Text vs. Binary**:  
  - For text files, the default mode (`std::ios::in`) is sufficient.  
  - For binary files, always include `std::ios::binary` to prevent unwanted transformations of newline characters on some platforms.  
- **`std::filesystem::path`**: In C++17 and above, consider accepting a `const std::filesystem::path&` for stronger type safety and better cross‐platform semantics.  
- **Thread Safety**: Opening multiple file streams to the same path from different threads is platform‐dependent. Coordinate access if you share filenames across threads.  

---

*End of documentation.*

# get

```markdown
# `get`

Retrieves a translated (or fallback) string for a given key from the global translation tables.

---

## Overview

The `get` function looks up a translation for the provided key in the primary translation map (`g_translations`).  
If the key is **not** present in `g_translations`, it attempts to retrieve a fallback value from a secondary map (`g_fallback`).  
If the key is missing in both maps, it returns the original key unchanged.

This allows your application to always display something meaningful for a missing translation, either via a configured fallback or simply echoing the lookup key.

---

## Function Signature

```cpp
std::string_view get(std::string_view key);
```

---

## Parameters

| Name | Type                     | Description                                                     |
|:----:|:------------------------:|:----------------------------------------------------------------|
| key  | `std::string_view`       | The lookup key for which to retrieve a translation or fallback. |

---

## Return Value

**Type:** `std::string_view`

**Description:**  
- If `key` exists in `g_translations`, returns the corresponding translated string.  
- Otherwise, if `key` exists in `g_fallback`, returns the fallback string.  
- If neither map contains `key`, returns `key` itself.

---

## Exceptions / Errors

This function does **not** throw any exceptions on lookup failure.  
All missing-key scenarios are gracefully handled by returning a default value.  

> **Note:** Potential exceptions may arise indirectly if the underlying data structures (`g_translations` or `g_fallback`) throw (e.g., out‑of‑memory). However, the lookup logic itself is exception‑safe.

---

## Examples

### Example 1: Basic Translation & Fallback

```cpp
#include <iostream>
#include <string_view>

// (Assume g_translations and g_fallback are already populated somewhere globally.)
extern YourMapType<std::string, std::string> g_translations;
extern YourMapType<std::string, std::string> g_fallback;

// The get() function as implemented above.
std::string_view get(std::string_view key);

int main() {
    // Populate primary translations and fallback tables
    g_translations["hello"] = "Hola";
    g_fallback["goodbye"]     = "Adiós (fallback)";

    // Key found in primary map
    std::string_view t1 = get("hello");
    std::cout << t1 << "\n";  // Output: Hola

    // Key not in primary, but in fallback
    std::string_view t2 = get("goodbye");
    std::cout << t2 << "\n";  // Output: Adiós (fallback)

    // Key in neither map → returns the key itself
    std::string_view t3 = get("unknown_key");
    std::cout << t3 << "\n";  // Output: unknown_key

    return 0;
}
```

### Example 2: Using Custom Fallback Defaults

```cpp
#include <iostream>
#include <string_view>

// Example: fallback.value(key, defaultValue) can be used for inline defaults
// if g_fallback is another map-like container.
extern YourMapType<std::string, std::string> g_translations;
extern YourMapType<std::string, std::string> g_fallback;

std::string_view get(std::string_view key);

int main() {
    // Only populating some entries
    g_translations["morning"] = "Good morning!";
    // g_fallback left empty → fallback.value(key, key) returns `key`.

    // Found in translations
    std::cout << get("morning") << "\n";   // Good morning!

    // Not found anywhere → prints "evening"
    std::cout << get("evening") << "\n";   // evening

    return 0;
}
```

---

## Notes

1. **Data Structures**  
   - It is assumed that `g_translations` and `g_fallback` implement:
     - `bool contains(std::string_view key) const`
     - `std::string_view value(std::string_view key, std::string_view defaultValue) const`
   - You can back them with any associative container (e.g., `std::unordered_map`, `boost::flat_map`, or Folly’s F14 maps).

2. **Lifetime & Validity**  
   - The returned `std::string_view` references data owned by either `g_translations` or `g_fallback`.  
   - Ensure those global maps live at least as long as any use of the returned view.

3. **Thread Safety**  
   - This function does **not** perform internal synchronization.  
   - Concurrent reads are typically safe, but concurrent writes to `g_translations` or `g_fallback` require external locking.

4. **Performance**  
   - Average‑case lookup is O(1) for hash‑based maps; O(log n) for tree‑based maps.  
   - Two lookups are performed in the worst case (one in each map).

5. **C++ Standard**  
   - Uses `std::string_view` and requires at least C++17.
```

---

#### Implementation Reference

```cpp
std::string_view get(std::string_view key) {
    if (!g_translations.contains(key)) {
        return g_fallback.value(key, key);
    }
    return g_translations.value(key, key);
}
```
```

# getAvailableLanguages

# `getAvailableLanguages`

## Overview
`getAvailableLanguages` returns a formatted list of available language names that can be displayed to the user, such as in a settings menu or UI dropdown. It gathers all detected language metadata via `fetchAvailableLanguages()`, determines the currently selected language via `getCurrentLanguage()`, and formats each entry as `"<display name> (<code>)"`. The currently active language is specially formatted to show its native name.

## Parameters
This function does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

## Returns
| Type | Description |
|------|-------------|
| `std::vector<std::string>` | A list of human-readable strings representing each available language. Each string is formatted as `"Name (code)"`, with the current language showing its native name (`i18n::get("language-native")`). |

## Exceptions / Errors
- `getAvailableLanguages` itself does not throw exceptions.  
- Potential errors from `fetchAvailableLanguages()` (such as filesystem access issues or malformed language files) are handled internally; they result in warnings via `geode::log::warn` and do not propagate to the caller.

## Examples

### Example 1: Populate a UI dropdown for language selection
```cpp
UIComboBox langSelector;
langSelector.clearItems();

for (const auto& langLabel : getAvailableLanguages()) {
    langSelector.addItem(langLabel);
}

langSelector.selectItemByIndex(0);
```
This example fills a combo box with formatted language strings and selects the first entry by default.

### Example 2: Log available languages for debugging
```cpp
auto languages = getAvailableLanguages();
if (languages.empty()) {
    geode::log::info("No languages found.");
} else {
    for (const auto& lang : languages) {
        geode::log::info("Available language: {}", lang);
    }
}
```
Here, the result is printed to the log to verify which language packs were detected and how they are presented to the user.

## Notes
- The function relies on `fetchAvailableLanguages()` to discover and parse language files (both built-in and user-provided). Any scan errors are already handled by that dependency.
- The current language (as returned by `getCurrentLanguage()`) replaces the human-readable name with the native translation retrieved through `i18n::get("language-native")`.
- Formatting is done with `fmt::format`, so make sure the `fmt` library is included in your build.
- Since the function returns formatted strings rather than raw `LanguageMetadata`, it is ideal for UI display code and uses a consistent `name (code)` pattern.
- If you require the raw metadata (code and display name separately), call `fetchAvailableLanguages()` directly instead.

# getCurrentLanguage

```markdown
# `getCurrentLanguage`

Retrieves the current language code from the global translation table. If no language code has been set, it will fall back to a compile‐time default.

---

## Overview

`getCurrentLanguage` checks the global translation map (`g_translations`) for the key `"language-code"`.  
- If the key is present, it returns the corresponding value (the currently set language code).  
- If the key is missing, it returns the predefined `DEFAULT_LANGUAGE`.

This is useful in applications that support multiple localized resources and need to know which language pack to load or display.

---

## Declaration

```cpp
#include <string>
// g_translations and DEFAULT_LANGUAGE are assumed to be declared/defined elsewhere:
extern std::unordered_map<std::string, std::string> g_translations;
extern const std::string DEFAULT_LANGUAGE;

std::string getCurrentLanguage();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

| Type           | Description                                                                                  |
|----------------|----------------------------------------------------------------------------------------------|
| `std::string`  | The language code string stored under `"language-code"` in `g_translations`, or `DEFAULT_LANGUAGE` if not set. |

---

## Exceptions / Errors

This function itself does not explicitly throw any custom exceptions. However:

| Exception              | Condition                                                                                      |
|------------------------|------------------------------------------------------------------------------------------------|
| `std::bad_alloc`       | If memory allocation fails while accessing the map or constructing the return `std::string`.    |
| (Undefined Behavior)   | If `g_translations` or `DEFAULT_LANGUAGE` is not properly initialized before calling.          |

---

## Examples

### Example 1 – Key is present

```cpp
#include <iostream>
#include <unordered_map>
#include <string>

// Global definitions (for illustration)
std::unordered_map<std::string, std::string> g_translations;
const std::string DEFAULT_LANGUAGE = "en";

std::string getCurrentLanguage() {
    if (!g_translations.contains("language-code")) {
        return DEFAULT_LANGUAGE;
    }
    return g_translations["language-code"];
}

int main() {
    // Set the current language code
    g_translations["language-code"] = "fr-CA";

    std::string lang = getCurrentLanguage();
    std::cout << "Current language: " << lang << '\n';
    // Output: Current language: fr-CA

    return 0;
}
```

### Example 2 – Key is missing (fall back to default)

```cpp
#include <iostream>
#include <unordered_map>
#include <string>

// Global definitions (for illustration)
std::unordered_map<std::string, std::string> g_translations;
const std::string DEFAULT_LANGUAGE = "en";

std::string getCurrentLanguage() {
    if (!g_translations.contains("language-code")) {
        return DEFAULT_LANGUAGE;
    }
    return g_translations["language-code"];
}

int main() {
    // Ensure no language-code has been set
    g_translations.erase("language-code");

    std::string lang = getCurrentLanguage();
    std::cout << "Current language: " << lang << '\n';
    // Output: Current language: en

    return 0;
}
```

---

## Notes

- **C++ Standard**  
  - Uses `std::unordered_map::contains` which is available since C++20.  
  - If you must support pre‑C++20, replace
    ```cpp
    if (!g_translations.contains("language-code")) { … }
    ```
    with
    ```cpp
    if (g_translations.find("language-code") == g_translations.end()) { … }
    ```
- **Thread Safety**  
  - Access to `g_translations` must be synchronized if your application is multi‑threaded.
- **Performance**  
  - Average‑case lookup in `std::unordered_map` is O(1).  
- **Global State**  
  - Relies on `g_translations` and `DEFAULT_LANGUAGE` being declared and initialized before use.  
- **Fallback Behavior**  
  - Ensures user-facing code always has a valid language code to work with, preventing null or empty strings.

---

*End of Documentation*
```

# getLanguageIndex

# `getLanguageIndex`

Returns the zero‑based index of the currently configured language in the list of available languages, or `0` if the configured language code is not found.

---

## Signature

```cpp
/// Retrieves the index of the user‑selected language within the vector
/// returned by fetchAvailableLanguages(). If the configured language
/// is not found, returns 0 (the first entry).
size_t getLanguageIndex();
```

---

## Overview

`getLanguageIndex` helps you map the user’s preferred language (as stored in the application’s configuration) to its position in the list of all detected language packs. Internally, it:

1. Calls `fetchAvailableLanguages()` to obtain a `std::vector<LanguageMetadata>` containing all valid language packs found in the user and resource directories.
2. Reads the current language code from the configuration using  
   `config::get<std::string>("language", DEFAULT_LANGUAGE)` (where `DEFAULT_LANGUAGE` is a compile‑time fallback, commonly `"en"`).
3. Searches the vector for a matching `LanguageMetadata::code`.
4. Returns the zero‑based index of the match, or `0` if none is found.

This index is especially useful for pre‑selecting items in UI controls (e.g. combo boxes) or for indexing into parallel arrays/vectors of locale‑specific resources.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type     | Description                                                                 |
|:--------:|:-----------------------------------------------------------------------------|
| `size_t` | Zero‑based index of the language in the vector from `fetchAvailableLanguages()`. Returns `0` if the configured language code is not present. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by `getLanguageIndex()` itself.
  - `fetchAvailableLanguages()` handles all filesystem errors internally (logging warnings and skipping invalid files).
  - `std::ranges::find_if`, `std::distance` and `config::get<>()` (with a default value) do not throw in this context.
- If the configuration key `"language"` is absent or set to an unrecognized code, `getLanguageIndex()` gracefully falls back to index `0`.

---

## Dependencies

| Component                                | Description                                                                                                                                     |
|:-----------------------------------------|:------------------------------------------------------------------------------------------------------------------------------------------------|
| `fetchAvailableLanguages()`              | Returns a `std::vector<LanguageMetadata>` by scanning user & resource directories for `*.lang.json` files, parsing their metadata, and filtering duplicates. |
| `config::get<std::string>(key, default)` | Reads a configuration setting (here, `"language"`), returning the stored value or `DEFAULT_LANGUAGE` if the key is not found.                    |
| `LanguageMetadata`                       | Struct typically defined as:<br>```cpp<br>struct LanguageMetadata {<br>  std::string code;   // e.g. "en", "es"<br>  std::string name;   // e.g. "English"<br>};<br>``` |

---

## Examples

### Example 1: Pre‑selecting a Language in a UI ComboBox

```cpp
#include "UIComboBox.hpp"

// Suppose populateLanguageSelector fills `combo` with items in the same order
// as fetchAvailableLanguages(), using lang.name for display.
UIComboBox combo;
populateLanguageSelector(combo);

size_t index = getLanguageIndex();
combo.selectItem(index);
```

### Example 2: Loading/Activating the Current Language Pack

```cpp
#include "LocalizationManager.hpp"

void applyCurrentLanguage() {
    auto languages = fetchAvailableLanguages();
    size_t idx = getLanguageIndex();
    const auto& langMeta = languages[idx];

    // Load the JSON strings or resources for this language code
    LocalizationManager::get().loadLanguage(langMeta.code);
    std::cout << "Active language: " << langMeta.name
              << " (code: " << langMeta.code << ")\n";
}
```

---

## Notes & Implementation Details

- **Default Fallback**  
  If the configured language code isn’t found, the function returns `0`, effectively selecting the first language in the list. By convention, the first built‑in language is often English (`"en"`).

- **Ordering & Overrides**  
  `fetchAvailableLanguages()` scans the **user** directory first (allowing custom overrides) and then the **resources** directory. Duplicate codes are filtered so that user‑provided packs take precedence.

- **Performance**  
  Scanning directories and parsing metadata can be moderately expensive. If you call `getLanguageIndex()` frequently, consider caching the result (or caching the vector from `fetchAvailableLanguages()`) until the language files actually change.

- **Thread Safety**  
  Neither `getLanguageIndex()` nor `fetchAvailableLanguages()` is inherently thread‑safe if run concurrently against the same directories. Synchronize externally if using from multiple threads.

- **C++ Version**  
  Relies on C++17 (`<filesystem>`, `std::error_code`) and C++20 (`std::ranges::find_if`). Ensure your build environment is configured for at least C++20.

---

*End of `getLanguageIndex` documentation.*

# getLanguageName

```markdown
## `getLanguageName`

### Overview
`getLanguageName` attempts to read a language description from a JSON file located at the provided filesystem path. It parses the file to build a `LanguageMetadata` structure containing the language’s display name, the file format extension, a fallback language identifier, character set information, and the source path. If any step fails (missing file, invalid JSON, missing required fields), the function returns `std::nullopt`.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `path` | `std::filesystem::path const&` | Path to the JSON file that defines the language metadata. The file is expected to contain at least `language-name` and `language-native` keys, but may optionally define `language-fallback` and `language-charset`. |

### Returns
`std::optional<LanguageMetadata>` – Returns a populated `LanguageMetadata` object when parsing succeeds; otherwise returns `std::nullopt`. The metadata includes:
- The language name extracted from `language-name`.
- The file extension derived from the provided path.
- The fallback language identifier (`language-fallback` or a default value).
- The character set (`language-charset` or `"default"` if unspecified).
- The original path.

### Exceptions / Errors
- The function does **not throw** exceptions. Instead, it gracefully handles all failures by returning `std::nullopt`.
- Returns `std::nullopt` if:
  - The file cannot be opened.
  - The file contents are not valid JSON.
  - Required keys (`language-name`, `language-native`) are missing.

### Examples
```cpp
auto metadata = getLanguageName("/opt/langs/spanish.json");
if (metadata) {
    std::cout << "Loaded language: " << metadata->name << " (charset: " << metadata->charset << ")\n";
} else {
    std::cerr << "Failed to load language metadata; is the JSON valid?\n";
}
```

```cpp
std::filesystem::path path = userSelectedLanguageFile();
auto metadata = getLanguageName(path);
if (metadata) {
    applyLocalization(metadata->language);
} else {
    applyLocalization(DEFAULT_LANGUAGE);
}
```

### Notes
- The implementation relies on `nlohmann::json` for parsing; invalid JSON will set `json.is_discarded()`, triggering a fallback via `std::nullopt`.
- `language-fallback` and `language-charset` are optional in the JSON and default to `DEFAULT_LANGUAGE` and `"default"`, respectively.
- The function returns `std::nullopt` instead of throwing exceptions, making it easy to handle missing or malformed files in calling code.
- The `LanguageMetadata` structure is instantiated directly with data extracted from the JSON and the provided path, so ensure the structure’s members match the order used here.
- The `stringExtension` helper is used to extract the extension from `path.filename()`; ensure this helper is available and returns a `std::string`.

# getLastCheckTimestamp

# `getLastCheckTimestamp`

Retrieves the timestamp of the last time the mod checked for a new language (translation) update. If no previous check timestamp is stored, a compile‐time default is returned.

---

## Overview

```cpp
inline time_t getLastCheckTimestamp() {
    return geode::Mod::get()->getSavedValue<int64_t>(
        "last-language-check",
        ECLIPSE_TRANSLATION_TIMESTAMP
    );
}
```

The `getLastCheckTimestamp` function is a thin wrapper around the Geode mod‐storage API, pulling an `int64_t` value (representing seconds since the Unix epoch) out of persistent storage and returning it as a standard `time_t`. It is typically used to decide whether or not enough time has elapsed since the last language update check.

---

## Parameters

This function takes **no** parameters.

---

## Returns

| Type    | Description                                                                                                                                          |
|---------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `time_t` | The stored timestamp (in seconds since the Unix epoch) of the last language‐check event. If no value was previously saved, returns the fallback constant `ECLIPSE_TRANSLATION_TIMESTAMP`. |

---

## Exceptions / Errors

- **`std::bad_alloc` or other exceptions from Geode’s storage layer**  
  If `geode::Mod::get()` fails internally (e.g. out‑of‑memory) or if the underlying storage API throws, those exceptions will propagate.

- **Undefined behavior if Geode runtime is not initialized**  
  Calling this function before the Geode mod instance is fully up and running may lead to a null‐dereference or other runtime errors.

---

## Examples

### 1. Printing the Last Check Time to Console

```cpp
#include <iostream>
#include <ctime>

// ... (other includes and setup)

void printLastLanguageCheck() {
    time_t lastCheck = getLastCheckTimestamp();
    std::cout << "Last language check: " << std::ctime(&lastCheck);
}
```

### 2. Conditional Update Based on Elapsed Time

```cpp
#include <chrono>

// ... (other includes and setup)

void maybeCheckForNewTranslations() {
    using namespace std::chrono;
    
    // Get the last check timestamp
    time_t lastCheck = getLastCheckTimestamp();
    
    // If more than 24 hours have passed, trigger a check
    auto now = system_clock::to_time_t(system_clock::now());
    if (difftime(now, lastCheck) > 24 * 3600) {
        // ... perform translation update check ...
        // After a successful check, remember to save the new timestamp:
        geode::Mod::get()->setSavedValue<int64_t>(
            "last-language-check",
            static_cast<int64_t>(now)
        );
    }
}
```

---

## Notes

- **Storage Key**:  
  The string literal `"last-language-check"` is used as the unique storage key in Geode’s mod settings.

- **Default Value**:  
  `ECLIPSE_TRANSLATION_TIMESTAMP` is a compile‐time constant (usually defined elsewhere in your codebase) that represents the fallback timestamp for translation checks. It should be set to a sensible epoch value (e.g. `0` or the install date).

- **Type Conversion**:  
  Internally, the value is stored as a 64‑bit integer (`int64_t`) but returned as `time_t` for ease of interoperability with standard C/C++ time utilities.

- **Inline Implementation**:  
  Being `inline` encourages the compiler to substitute calls directly, minimizing overhead. Ensure that this function’s definition is visible to every translation unit that calls it (e.g. place it in a commonly included header).

- **Thread Safety**:  
  Geode’s storage methods are generally thread‑safe, but if your application accesses mod storage from multiple threads, review Geode’s documentation to avoid race conditions.

---

*Document generated on ⏱️ by your friendly neighborhood Software Engineer.*

# getRequiredGlyphRanges

```markdown
# `getRequiredGlyphRanges`

## Overview
`getRequiredGlyphRanges` determines which glyph range should be used based on the current language charset setting. It inspects the global `g_translations` map for the `"language-charset"` entry and returns the corresponding `GlyphRange` enumerator. If the charset is missing or unrecognized, it falls back to `GlyphRange::Default`. This aids in selecting the appropriate font glyph subset for localization purposes.

## Parameters
This function takes **no explicit parameters**. It relies on the global `g_translations` state:
- `g_translations`: A dictionary-like container (`std::unordered_map` or similar) mapping translation keys to values (via `nlohmann::json` or comparable). It must include the `"language-charset"` key when a non-default glyph range is required.

## Returns
- **Type**: `GlyphRange`
- **Description**: An enumeration value indicating the glyph range required by the current language charset. Possible return values include:
  - `GlyphRange::Default`
  - `GlyphRange::Greek`
  - `GlyphRange::Korean`
  - `GlyphRange::Japanese`
  - `GlyphRange::ChineseFull`
  - `GlyphRange::ChineseSimplified`
  - `GlyphRange::Cyrillic`
  - `GlyphRange::Thai`
  - `GlyphRange::Vietnamese`

## Exceptions / Errors
- **None thrown explicitly**: This function does not throw exceptions. However, it assumes that:
  - `g_translations` is accessible and properly initialized.
  - Accessing `g_translations["language-charset"]` yields a value convertible to `std::string`. If the key exists but contains an incompatible type, this could throw (e.g., if `get<std::string>()` fails). Ensure translations values are valid.
  - If the `"language-charset"` key is missing, the function safely returns `GlyphRange::Default`.

## Examples

```cpp
// Example 1: Language configured to Korean
g_translations["language-charset"] = "korean";
GlyphRange glyphRange = getRequiredGlyphRanges();
// glyphRange == GlyphRange::Korean
```

```cpp
// Example 2: Language charset not specified or unsupported
g_translations.erase("language-charset");
GlyphRange glyphRange = getRequiredGlyphRanges();
// glyphRange == GlyphRange::Default
```

## Notes
- The function uses a series of string comparisons to map charset identifiers to glyph ranges. If additional charsets are introduced, extend the function accordingly.
- The global `g_translations` resource must be thread-safe (if used in multithreaded contexts) since this function reads from it without synchronization.
- This helper is useful in UI frameworks to conditionally load fonts with the glyph subsets required for the active localization, reducing memory usage by avoiding unnecessary glyphs.
```

# getRequiredGlyphRangesString

# `getRequiredGlyphRangesString`

Retrieves the glyph‐range identifier string for the currently selected language from a global translations map. If no language‐specific charset is registered, this function falls back to the `"default"` glyph range.

---

## Overview

```cpp
std::string_view getRequiredGlyphRangesString();
```

The function checks a global translation/container object (`g_translations`) for an entry under the key `"language-charset"`. If that key is present, it returns the associated string (as a `std::string_view`). Otherwise, it returns the literal string `"default"`. This is commonly used to tell a text‐rendering or font‐loading subsystem which glyph ranges to load for the active language.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

| Type               | Description                                                                                             |
|:------------------:|:-------------------------------------------------------------------------------------------------------:|
| `std::string_view` | The key/name of the glyph range to use:<br>– `"default"` if no language‐charset is defined.<br>– otherwise the value stored in `g_translations["language-charset"]`. |

---

## Exceptions / Error Handling

- **`nlohmann::json::type_error`** (or equivalent error from your JSON library)  
  Thrown if the `"language-charset"` entry exists in `g_translations` but is not actually a string or not convertible to `std::string_view`.

> **Note:** If you are using a different translation container (not `nlohmann::json`), substitute the appropriate exception type(s) your library emits for type‐mismatch or lookup failures.

---

## Examples

### Example 1: Fallback to Default

```cpp
#include <iostream>
#include <nlohmann/json.hpp>

// Simulated global translation container
nlohmann::json g_translations;

std::string_view getRequiredGlyphRangesString() {
    if (!g_translations.contains("language-charset")) {
        return "default";
    }
    return g_translations["language-charset"].get<std::string_view>();
}

int main() {
    // g_translations is empty → no "language-charset" key
    std::string_view ranges = getRequiredGlyphRangesString();
    std::cout << "Glyph ranges: " << ranges << '\n';  // Outputs: Glyph ranges: default
    return 0;
}
```

### Example 2: Custom Language Charset

```cpp
#include <iostream>
#include <nlohmann/json.hpp>

// Simulated global translation container
nlohmann::json g_translations;

std::string_view getRequiredGlyphRangesString() {
    if (!g_translations.contains("language-charset")) {
        return "default";
    }
    return g_translations["language-charset"].get<std::string_view>();
}

int main() {
    // User has selected a language that requires Cyrillic glyphs
    g_translations["language-charset"] = "cyrillic";

    std::string_view ranges = getRequiredGlyphRangesString();
    std::cout << "Glyph ranges: " << ranges << '\n';  // Outputs: Glyph ranges: cyrillic
    return 0;
}
```

---

## Notes & Implementation Details

- **Lifetime Considerations**  
  The returned `std::string_view` refers directly to the string data stored inside `g_translations`. Ensure that `g_translations` remains in scope and unmodified for as long as you intend to use the returned view.
  
- **Performance**  
  Using `std::string_view` avoids copying the string buffer, making this lookup lightweight. However, it trades off safety if the underlying storage is invalidated.

- **Thread Safety**  
  If your application is multithreaded and multiple threads read/write `g_translations`, you must synchronize access (e.g., via mutexes). The function itself does not perform any locking.

- **Extensibility**  
  - You can easily extend this pattern for other per-language configuration keys (e.g., `"language-font"`, `"language-direction"`, etc.).  
  - Consider defining a small wrapper or accessor class if you have many language‐specific settings to centralize validation and default‐handling logic.

---

*End of documentation for `getRequiredGlyphRangesString`*

# get_

```markdown
# `get_`

Retrieves the stored value for a given key as an `std::string`.  
This is a thin wrapper over the underlying `get` functionality that returns a caller‑provided default; it infers the return type (`std::string`) and converts the result into a stand‑alone `std::string`.

---

## Signature

```cpp
std::string get_(std::string_view key);
```

---

## Overview

`get_` is a convenience helper to fetch text‑based properties without having to spell out the template parameter or provide a default value yourself. Internally, it forwards to the single‑argument `get(key)` overload and then constructs an `std::string` from whatever that returns (typically a `std::string_view` or `std::string`).

---

## Parameters

| Name  | Type                 | Description                              |
|:-----:|:--------------------:|:-----------------------------------------|
| key   | `std::string_view`   | The lookup key whose associated value will be returned. |

---

## Return Value

**Type:** `std::string`  
**Description:**  
- If an entry for `key` exists, returns the stored value converted into an `std::string`.  
- If the key is not present (and the underlying `get(key)` overload returns a default‑empty value), returns an empty string (`""`).

---

## Exceptions / Errors

`get_` may throw under the following conditions:

| Exception Type            | Condition                                                                                                          |
|:--------------------------:|:--------------------------------------------------------------------------------------------------------------------|
| `std::out_of_range`        | The underlying `get(key)` performed a `has(key)` check but the key vanished (e.g., due to concurrent modification).   |
| Any exception from `get`   | Errors during type conversion or other logic inside the underlying `get` template (e.g., type mismatch).             |
| `std::bad_alloc`           | Memory allocation failure when constructing the returned `std::string`.                                               |

---

## Examples

### Example 1: Retrieving existing and missing keys

```cpp
#include <iostream>
#include <string>

// Assume Properties implements get_ as shown
Properties cfg;
cfg.set("hostname", "localhost");
cfg.set("port",     "8080");

// Key present → returns stored value
std::string host = cfg.get_("hostname");  // host == "localhost"
std::string port = cfg.get_("port");      // port == "8080"

// Key absent → returns empty string
std::string user = cfg.get_("username");  // user == ""
std::cout << "Host=" << host
          << ", Port=" << port
          << ", User=" << (user.empty() ? "<none>" : user)
          << "\n";
```

### Example 2: Parsing a numeric setting with fallback

```cpp
#include <iostream>
#include <string>

Properties props;
props.set("timeout_ms", "1500");
props.set("mode",       "fast");

// Fetch as string and then convert to int
std::string timeoutStr = props.get_("timeout_ms");
int timeout = 0;
if (!timeoutStr.empty()) {
    timeout = std::stoi(timeoutStr);     // convert to int
} else {
    timeout = 500;                       // fallback default
}

// Use the mode directly
std::string mode = props.get_("mode");
if (mode != "fast" && mode != "slow") {
    throw std::runtime_error("Invalid mode: " + mode);
}

std::cout << "Timeout: " << timeout
          << " ms, Mode: " << mode
          << std::endl;
```

---

## Notes

- **Delegation:** Internally calls the one‑argument `get(key)` overload, so all lookup semantics (default‑value behavior, exception guarantees, complexity) mirror that function.  
- **Allocation cost:** Constructing the returned `std::string` involves allocating and copying memory; a `std::bad_alloc` may be thrown on memory exhaustion.  
- **Strong exception guarantee:** On error (e.g., lookup or allocation failure), no program state is modified; exceptions propagate out.  
- **Use case:** Simplifies retrieval of text‑based settings or properties when you don’t need a custom default value or explicit template arguments.
```

# handleLanguageMetadata

# `handleLanguageMetadata`

Processes a JSON metadata payload describing available language translations, compares its timestamp against the last‐known check, and—if newer—downloads any listed language files and updates the last‐check timestamp.

---

## Overview

```cpp
geode::Result<> handleLanguageMetadata(matjson::Value metadata);
```

The `handleLanguageMetadata` function examines a JSON object (`metadata`) containing:

- A **`timestamp`** field (Unix epoch seconds), indicating when the metadata was generated.
- A **`languages`** field (an array of ISO language codes, e.g. `"en"`, `"fr"`, `"es"`).

If the metadata’s timestamp is _greater_ than the locally stored “last language check” timestamp, the function will iterate through the language codes and invoke `downloadLanguage(code)` for each entry. Finally, it updates the stored timestamp so that subsequent calls will only download newer translations.

This mechanism ensures that translation files are fetched only when the remote metadata has been updated since the last download.

---

## Parameters

| Name       | Type                 | Description                                                                                          |
|:-----------|:---------------------|:-----------------------------------------------------------------------------------------------------|
| `metadata` | `matjson::Value`     | A JSON object containing translation‐metadata with two expected members:                              |
|            |                      | - **`timestamp`**: A numeric value (seconds since Unix epoch) representing metadata generation time. |
|            |                      | - **`languages`**: An array of strings, each an ISO language code to download.                       |

---

## Returns

| Type                      | Description                                                                                                 |
|:--------------------------|:------------------------------------------------------------------------------------------------------------|
| `geode::Result<>`         | - Returns `geode::Ok()` on success (including the “no‐op” case when metadata is not newer).                 |
|                           | - Returns an error `geode::Result<>` if JSON extraction fails or if any of the `GEODE_UNWRAP_INTO` macros fail. |

---

## Errors & Exceptions

`handleLanguageMetadata` uses the `GEODE_UNWRAP_INTO` macros to extract JSON fields. If any of these extractions fail (e.g., missing or wrong‐typed `timestamp` or `languages` field, or a non‐string entry in the `languages` array), the function will immediately return a corresponding error result. No exceptions are thrown directly by this function.

Additionally, errors that occur inside `downloadLanguage` (network failures, file I/O issues) are handled and logged internally by that function and do **not** propagate as exceptions or error results here.

---

## Examples

### Example 1: Basic Metadata Handling

```cpp
#include <geode/utils/web/WebRequest.hpp>
#include <geode/log/Log.hpp>

// Assume fetchMetadata() populates a matjson::Value from a remote URL.
void onMetadataReceived(matjson::Value metadata) {
    auto result = handleLanguageMetadata(metadata);
    if (!result) {
        geode::log::warn(
            "[Translations] Failed to handle language metadata: {}",
            result.error() // error message provided by GEODE_UNWRAP_INTO
        );
    }
}
```

### Example 2: Periodic Update Check in a Mod

```cpp
#include <geode/utils/scheduler/Scheduler.hpp>
#include <geode/log/Log.hpp>

void schedulePeriodicLanguageCheck() {
    // Every 12 hours, fetch metadata and process language updates
    geode::Scheduler::runEvery(
        std::chrono::hours(12),
        []() {
            geode::utils::web::WebRequest::get(
                "https://raw.githubusercontent.com/EclipseMenu/translations/main/metadata.json"
            )
            .onSuccess([](std::string const& responseBody) {
                auto metadata = matjson::fromString(responseBody);
                auto res = handleLanguageMetadata(metadata);
                if (!res) {
                    geode::log::warn(
                        "[Translations] Metadata processing failed: {}",
                        res.error()
                    );
                } else {
                    geode::log::debug("[Translations] Metadata processed successfully.");
                }
            })
            .onError([](std::string const& err) {
                geode::log::warn("[Translations] Failed to fetch metadata: {}", err);
            })
            .send();
        }
    );
}
```

---

## Notes

- **Time Comparison**  
  Uses `getLastCheckTimestamp()` to retrieve the last‐saved Unix timestamp (in seconds) of the previous check. The default fallback value is defined by `ECLIPSE_TRANSLATION_TIMESTAMP`.

- **Atomic Update**  
  Only when the incoming `metadata["timestamp"]` is strictly greater than the stored timestamp does the function proceed to download. After dispatching all downloads, `setLastCheckTimestamp()` is called to record the new check time.

- **Asynchronous Downloads**  
  Calls to `downloadLanguage(code)` are non‐blocking. Any networking or file‐I/O errors during the download are handled and logged within `downloadLanguage` itself.

- **JSON Validation**  
  Minimal validation is performed here; malformed or missing JSON fields cause early exit with an error `geode::Result<>`. Further validation (e.g. schema checks) should be done upstream if needed.

- **Thread Safety**  
  If `handleLanguageMetadata` is invoked from multiple threads, ensure proper synchronization around shared resources (e.g., the Geode mod storage used by `setLastCheckTimestamp`).

- **Dependencies**  
  - `getLastCheckTimestamp()` / `setLastCheckTimestamp()`: Manage persisted timestamps in the Geode mod settings.  
  - `downloadLanguage(std::string const&)`: Handles fetching and saving individual language JSON files.  
  - `GEODE_UNWRAP_INTO`: Macro to extract values from `matjson::Value` or return an error `geode::Result<>`.

---

*End of documentation for `handleLanguageMetadata`.*


# hasBitmapFont

```markdown
# `hasBitmapFont`

## Overview
`hasBitmapFont` determines whether a bitmap font resource is available for use. It checks either the built-in `"default"` font or the presence of a corresponding `.fnt` file under the configured `bmfonts/<MOD_ID>` directory for the mod. This helper ensures that font loading routines can safely proceed only when the required bitmap asset exists.

## Parameters

| Name   | Type                 | Description |
|--------|----------------------|-------------|
| `font` | `std::string_view`   | The identifier of the bitmap font to check. If the value is `"default"`, the function immediately reports availability without disk access. Other values are treated as font names that correspond to `font_<name>.fnt` files.

## Returns
| Type    | Description |
|---------|-------------|
| `bool`  | `true` if the specified font is available (`"default"` is always available, or a `font_<name>.fnt` file exists); `false` otherwise.

## Exceptions/Errors
The function protects against filesystem errors by using `std::error_code` with `std::filesystem::exists`. As a result, it never throws exceptions due to missing directories or permission issues—such failures simply result in a `false` return. No other exceptions are expected under normal usage.

## Examples

### Example 1: Checking for a Default Font
```cpp
if (hasBitmapFont("default")) {
    // Safe to proceed with rendering text using the default bitmap font
    renderText("Hello World!", "default");
}
```

### Example 2: Verifying a Custom Font Before Use
```cpp
std::string_view customFont = "fancy-header";
if (!hasBitmapFont(customFont)) {
    spdlog::warn("Bitmap font '{}' is missing. Falling back to default font.", customFont);
    customFont = "default";
}
renderText("Level Complete!", customFont);
```

## Notes
- The function relies on the Geode mod configuration directory (`Mod::get()->getConfigDir()`) and assumes the bitmap fonts are stored in `<config>/bmfonts/<MOD_ID>/font_<name>.fnt`.
- Since it uses `std::filesystem::exists` with an `std::error_code`, any filesystem errors (e.g., missing directories or permission issues) are handled gracefully without throwing, but they will cause the function to return `false`.
- Be aware that the environment must have access to the filesystem, and the required bitmap font files must be placed according to the expected naming convention for detection to succeed.
```

# init

# `init`

## Overview
`init` prepares the localization system when the mod loads. It reads the configured language preference, attempts to apply it, and falls back to the default language (`DEFAULT_LANGUAGE`) if the requested locale cannot be loaded. After the active language is settled, it triggers `downloadLanguages` to synchronize local language packs with the latest translation metadata.

## Parameters
This function does not accept any parameters.

## Returns
- **Type:** `void`
- **Description:** Applies the configured language (with fallback logic) and initiates the download/refresh of language metadata. All work is performed through side effects; nothing is returned.

## Exceptions/Errors
- `init` itself does not throw exceptions.
- Language loading failures are handled internally by `setLanguage`; if the requested locale cannot be applied, the function silently falls back to `DEFAULT_LANGUAGE`.
- Any errors encountered during language metadata synchronization (filesystem cleanup, network failures, JSON parsing issues) are managed and logged by `downloadLanguages`.

## Examples

### Example 1: Standard mod startup
```cpp
void onModInitialize() {
    init(); // Applies the user-configured language and ensures translation files are up to date.
}
```

### Example 2: Reinitializing after configuration change
```cpp
void onSettingsReload() {
    geode::log::debug("Reinitializing localization after settings change");
    init(); // Re-applies the updated language preference and refreshes metadata if needed.
}
```

## Notes
- The configured language is retrieved via `config::get<std::string_view>("language", DEFAULT_LANGUAGE)`.
- `setLanguage` is invoked twice when the requested locale fails to load: first with the user choice, then again with the hardcoded default to ensure localization remains functional.
- After language selection, `downloadLanguages` keeps translation files synchronized with remote metadata, abstracting retry/backoff, filesystem cleanup, and asynchronous network handling.
- Because language synchronization is deferred to `downloadLanguages`, `init` remains focused on establishing the active locale and triggering the broader update mechanism.

# loadFallback

```markdown
# `loadFallback`

```cpp
void loadFallback(std::string_view code);
```

---

## Overview

`loadFallback` attempts to load a fallback translation pack for the specified language code. Internally, it:

1. Queries all available language packs via `fetchAvailableLanguages()`.
2. Finds the first pack whose metadata `code` matches the requested code.
3. Opens and parses the corresponding `.lang.json` file into a global JSON object (`g_fallback`).
4. Calls `updateLanguageCode` to synchronize the `"code"` field inside the loaded JSON.

If any step fails (no matching code, file I/O error, JSON parse error), the function returns immediately without modifying `g_fallback` or throwing an exception.

---

## Parameters

| Name | Type               | Description                                               |
|:----:|:------------------:|:----------------------------------------------------------|
| code | `std::string_view` | ISO language code to load fallback strings for (e.g. `"en"`, `"es"`, `"fr"`) |

---

## Returns

This function does **not** return a value.  
On **success**, the global JSON variable `g_fallback` is populated with the parsed contents of the chosen language file.  
On **failure**, `g_fallback` remains unchanged.

---

## Exceptions / Error Handling

- **No exceptions are thrown** by `loadFallback` itself:
  - It performs an early return if no matching language pack is found.
  - It silently returns on file-open failure (`std::ifstream` check).
  - It disables exceptions in `nlohmann::json::parse` (`allow_exceptions = false`) and returns if the JSON is discarded.
- **No logging** is performed inside `loadFallback`. If you require diagnostics, wrap your call in custom logging (see Example 3).

---

## Examples

### Example 1: Basic Usage at Startup

```cpp
#include "LocalizationManager.hpp"

// Load English fallback pack during initialization.
loadFallback("en");

// Now g_fallback can provide default strings when a lookup is missing.
std::string_view label = getLocalizedString("menu.file");
```

### Example 2: Honor User Preference with Fallback to English

```cpp
#include "SettingsManager.hpp"
#include "LocalizationManager.hpp"

void initializeLocalization() {
    // Read the user’s preferred language code
    auto userLang = SettingsManager::get().getString("ui.language");

    // If the user’s choice is empty or unavailable, default to "en"
    if (userLang.empty()) {
        userLang = "en";
    }

    loadFallback(userLang);
}
```

### Example 3: Logging on Failure

```cpp
#include "LocalizationManager.hpp"
#include <iostream>

void safeLoadFallback(const std::string& code) {
    // Keep a backup in case loading fails
    auto backup = g_fallback;

    loadFallback(code);

    if (g_fallback.is_null()) {
        std::cerr << "⚠️ Failed to load fallback for '" 
                  << code << "'. Reverting to previous fallback.\n";
        g_fallback = std::move(backup);
    }
}
```

---

## Notes & Implementation Details

1. **Dependency on `fetchAvailableLanguages()`**  
   - Returns a `std::vector<LanguageMetadata>` where each entry contains at least:
     - `code`: the language identifier (e.g. `"en"`, `"ja"`).  
     - `path`: the filesystem path to the `.lang.json` file.
   - By convention, user‑supplied packs (in the save directory) are scanned first and take precedence over built‑in packs.

2. **Global State**  
   - `g_fallback` is expected to be a global `nlohmann::json` used by the localization subsystem.  
   - `updateLanguageCode(g_fallback, it->path.filename())` inserts or updates a `"code"` field inside the loaded JSON so that downstream code knows which language pack was loaded.

3. **Silent Failure Strategy**  
   - Designed to quietly fall back (no pun intended) if anything goes wrong.  
   - If you need verbosity (e.g. for debugging), wrap calls to `loadFallback` in your own logging or assertions.

4. **Thread Safety**  
   - **Not** inherently thread‑safe. Concurrent invocations that read/write `g_fallback` or scan the same directories should be synchronized externally.

5. **Performance Considerations**  
   - `fetchAvailableLanguages()` performs a filesystem scan. If you call `loadFallback` frequently, consider caching the language list or the parsed JSON objects yourself.

---

*End of `loadFallback` documentation.*
```

# refreshStaticArrays

# `refreshStaticArrays`

## Overview
`refreshStaticArrays` repopulates the static label arrays used throughout the UI with the most recent localized strings stored in the configuration/properties system. It reads the values for alignment descriptors, font alignment options, event type names, and visibility labels and caches their `std::string_view` pointers in the corresponding static arrays (`labels::alignmentNames`, `labels::fontAlignmentNames`, `labels::eventNames`, `labels::visibleNames`). This ensures that any UI element referencing these constants reflects the current localization/state every time this method is run.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `void`  
- **Description:** Updates the internal static arrays in-place; no value is returned.

## Exceptions/Errors
- Exceptions propagated from the underlying `get()` function:
  - `std::out_of_range` if a key is reported present but missing due to concurrent modification.
  - Any exception thrown during conversion of the stored value to `std::string`, such as a type mismatch.
  - Any exception thrown while copying the default value.
- Because `get()` is invoked repeatedly, any issue with configuration access (e.g., missing entries, access violations) may manifest here.

## Examples

### Example 1: Refresh after locale change
```cpp
// After the user switches the application language, the labels must be refreshed:
void onLocaleChanged() {
    properties.loadLocale(currentLocale);
    refreshStaticArrays(); // Ensures all alignment/event labels show the new locale strings

    ui::RedrawAll();
}
```

### Example 2: Initialization flow
```cpp
int main() {
    Configuration cfg;
    cfg.load("config.json");

    refreshStaticArrays(); // Populate static strings before constructing UI

    MainWindow window;
    window.show();
    return runEventLoop();
}
```

## Notes
- The method assumes the arrays `labels::alignmentNames`, `labels::fontAlignmentNames`, `labels::eventNames`, and `labels::visibleNames` have already been sized appropriately; it writes via direct indexing and iterates based on their `.size()`.
- Alignment labels are hard-coded to nine entries representing each grid position; font alignments have three entries for left/center/right.
- Event and visibility labels are filled by looping through the current array sizes, allowing the configuration to control how many entries exist.
- This function should be called whenever the underlying configuration changes (e.g., locale updates) to keep UI labels in sync.
- Each stored string is obtained as `std::string_view`, so the underlying string storage must remain valid for the lifetime of the views (i.e., configuration must retain the string data).

# setLanguage

# `setLanguage`

## Overview
`setLanguage` switches the active localization by selecting the requested language pack, loading its translations, updating global state, and ensuring UI labels reflect the new locale. It scans the list of available languages, validates the chosen language, parses the corresponding `.lang.json` file, updates temporary configuration, refreshes fallback translations if necessary, and repopulates static label arrays. This ensures both runtime UI strings and fallback strings stay in sync with the selected language.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `code` | `std::string_view` | ISO language code to activate (e.g., `"en"`, `"es"`). |

## Returns

| Type | Description |
| --- | --- |
| `bool` | `true` if the language was successfully activated; `false` if the language pack could not be found, its file could not be opened, or the JSON parsing failed. |

## Exceptions / Errors
`setLanguage` handles errors through early returns and **does not throw exceptions** itself. The following failure modes result in `false`:

1. **Language code not found**  
   `fetchAvailableLanguages()` is consulted and if no entry matches `code`, the method returns `false`.

2. **File I/O failure**  
   Opening the selected `.lang.json` file may fail (e.g., missing file, permissions). Failure to open the file causes `false`.

3. **JSON parsing failure**  
   `nlohmann::json::parse` is called with exceptions disabled (`allow_exceptions = false`); if parsing fails, `json.is_discarded()` becomes `true` and the function returns `false`.

4. **Fallback load failure**  
   If the new language uses a different fallback than the current one, `loadFallback` is invoked. `loadFallback` itself is silent on failure, but `setLanguage` proceeds regardless—subsequent localization lookups may continue to rely on whatever fallback was last successfully loaded.

## Examples

### Example 1: Switching language from user interaction
```cpp
void onUserSelectsLanguage(std::string selectedCode) {
    if (!setLanguage(selectedCode)) {
        geode::log::warn("Failed to set language '{}'. Keeping current locale.", selectedCode);
        return;
    }

    // Refresh any UI components that cache localized strings manually
    rebuildMainMenu();
    ui::RedrawAll();
}
```

### Example 2: Initialize localization during startup
```cpp
void initializeLocalization() {
    auto available = fetchAvailableLanguages();
    std::string desired = config::get<std::string>("language.code", "en");

    if (!setLanguage(desired)) {
        geode::log::warn("Desired language '{}' unavailable; defaulting to 'en'.", desired);
        setLanguage("en");
    }

    // Persist the actually applied language index for quick restore on next launch
    // (setLanguage already writes to "language.index")
}
```

## Notes
- **Dependency on `fetchAvailableLanguages()`**: The method relies on this function to obtain metadata (code, path, fallback). User-provided packs in the save directory are favored over built-in packs thanks to the ordering in `fetchAvailableLanguages()`.

- **Global state updates**:
  - `g_translations` is set to the parsed JSON of the selected language.
  - `updateLanguageCode(g_translations, it->path.filename())` ensures the JSON contains a `"code"` entry so downstream components know which pack was loaded.
  - `config::setTemp<uint64_t>("language.index", std::distance(...))` caches the index of the chosen language for fast access.

- **Fallback synchronization**: If the fallback code stored in the newly selected language differs from the currently loaded fallback (`g_fallback["language-code"]`), `loadFallback` is called to keep fallback strings aligned.

- **Static label refresh**: After applying the new language, `refreshStaticArrays()` repopulates statically stored `std::string_view` arrays so UI widgets (alignment names, event names, visibility labels) immediately reflect localized values.

- **Thread safety**: Not inherently thread-safe. If multiple threads might switch languages concurrently, external synchronization is required.

- **Side effects**: Besides returning whether the operation succeeded, the function mutates several global resources (`g_translations`, `g_fallback`, configuration state, and label arrays). Ensure no other part of the system assumes these objects remain unchanged during the transition.

# stringExtension

```markdown
## `stringExtension`

### Overview
`stringExtension` extracts the portion of a filename that precedes the first dot (`.`). It is useful when you need the base name of a file without any extensions or qualifiers that follow the first dot (for example, converting `"en_US.lang.json"` into `"en_US"`). Internally, it converts a `std::filesystem::path` to a string and then returns the substring from the beginning of the string up to (but not including) the first dot.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `filename` | `std::filesystem::path const&` | The filesystem path whose filename is to be processed. This can represent a file path of any depth; only the filename portion and the substring preceding the first dot are used.

### Returns
`std::string` – The segment of the filename up to the first dot. If the filename does not contain a dot, the entire filename is returned.

### Exceptions/Errors
- Throws whatever exceptions `geode::utils::string::pathToString` might throw (commonly `std::filesystem::filesystem_error` if the path cannot be converted or contains invalid characters).
- The use of `std::string::substr` with `std::string::npos` is safe, so no additional exceptions are expected from this function itself.

### Examples
```cpp
std::filesystem::path langFile = "en_US.lang.json";
auto locale = stringExtension(langFile); // returns "en_US"

std::filesystem::path configFile = "/etc/app/config";
auto base = stringExtension(configFile); // returns "config" (no dot present)
```

### Notes
- The function only considers the first dot encountered in the filename; any subsequent dots are ignored. This makes it suitable for filenames that embed versioning or file type hints after the primary identifier (e.g., `module.dev.log`).
- It relies on `geode::utils::string::pathToString` for path-to-string conversion, so the behavior depends on that helper’s handling of platform-specific path formats.
- Because the conversion happens before the substring operation, only the filename component as interpreted by the helper is processed, not the full path (directories are preserved only insofar as they contribute to the filename string).

# updateLanguageCode

```markdown
## `updateLanguageCode`

### Overview
`updateLanguageCode` ensures that a JSON object carries the correct `"language-code"` metadata derived from a filesystem path. It extracts the locale identifier or base filename (everything before the first dot) using `stringExtension` and stores it in the provided JSON document under the `"language-code"` key. This is especially useful when migrating language-specific assets or translating filenames into a structured metadata format.

### Parameters
| Name      | Type                                  | Description |
|-----------|---------------------------------------|-------------|
| `json`     | `nlohmann::json&`                     | Reference to the JSON object that will receive the `"language-code"` entry. The object is modified in-place. |
| `filename` | `std::filesystem::path const&`       | The path whose filename is inspected. The portion before the first dot is extracted and stored in the JSON object. |

### Returns
`void` – The function does not return a value; it mutates the provided `json` object directly.

### Exceptions/Errors
- Propagates any exceptions thrown by `stringExtension`, such as those originating from `geode::utils::string::pathToString` (e.g., `std::filesystem::filesystem_error` when the path contains invalid characters or cannot be converted).
- No additional exceptions are introduced by this helper itself.

### Examples
```cpp
nlohmann::json metadata = { {"name", "UI Labels"} };
std::filesystem::path langFile = "en_US.lang.json";
updateLanguageCode(metadata, langFile);
// After invocation, metadata["language-code"] == "en_US"
```

```cpp
nlohmann::json metadata;
std::filesystem::path fallback = "/resources/locales/ja_JP";
updateLanguageCode(metadata, fallback);
// metadata now contains { "language-code": "ja_JP" }
```

### Notes
- The helper relies on `stringExtension` to derive the `"language-code"` from the filename only; directory components of the path are ignored beyond their contribution to the filename string returned by `stringExtension`.
- Because the method only considers the portion of the filename before the first dot, files such as `fr_FR.lang.json` yield `"fr_FR"`, while files without dots (e.g., `es_ES`) yield the full filename.
- The method is declared `static`, suggesting use within a namespace or class where direct instantiation is unnecessary; it can be called wherever the JSON object and path are available.
```

# format

```markdown
## Overview

`format` is a convenience wrapper that retrieves a format string from the internal storage by `key` and then formats it with the provided arguments using [`fmt::format`](https://fmt.dev/latest/api.html#format). This allows you to centralize message templates (e.g., log formats, user-visible strings, localization entries) in your property store and format them on demand without hardcoding the template in multiple places.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `key` | `std::string_view` | Lookup key identifying the stored format string. Must match an entry previously set via the configuration/property store. |
| `args` | `Args&&...` | Variadic arguments forwarded to `fmt::format`. These populate the placeholders in the format string retrieved via `get(key)`. |

## Returns

- **Type:** `std::string`  
- **Description:** The formatted string produced by applying `args...` to the format template associated with `key`.

## Exceptions / Errors

- `std::out_of_range` – Propagated from `get(key)` if the key was reported present but disappeared (e.g., due to concurrent modification) when accessing the underlying container.
- Any exception thrown by `get<T>` when converting the stored value to `std::string` (e.g., type mismatch or conversion failure).
- Any exception thrown while copying/moving the default value stored in `get`.
- `fmt::format_error` – Thrown if the retrieved format string is syntactically invalid or if the arguments do not match the format string’s placeholders.
- Any exceptions thrown during formatting (for example, from custom formatters for user-defined types).

## Examples

### Example 1: Formatting a log message template

```cpp
Properties props;
props.set("log_entry", "[{level}] {message}");

std::string formatted = formatter.format("log_entry", "INFO", "Initialization complete");
// formatted == "[INFO] Initialization complete"
```

### Example 2: Localized user notification

```cpp
Properties props;
props.set("welcome", "Hello, {user}! You have {count} unread messages.");

auto message = formatter.format("welcome", "Charlie", 5);
// message == "Hello, Charlie! You have 5 unread messages."
```

## Notes

- The function uses `fmt::runtime(get(key))` to defer format-string parsing until runtime. This allows format strings to be stored externally (e.g., in configuration or localization bundles) but still be safely formatted without compile-time checking.
- Because the format string comes from user-controlled storage, ensure that the stored template is well-formed to avoid `fmt::format_error`.
- If the key does not exist, `get(key)` must handle the missing entry (e.g., by providing a default value) before `fmt::format` is invoked; otherwise the lookup error propagates.
- Arguments are perfect-forwarded to avoid unnecessary copies, so the function works efficiently with movable-only types.
- This helper provides a convenient bridge between configuration storage and the `fmt` formatting engine, minimizing boilerplate for common templating scenarios.
```