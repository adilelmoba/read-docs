# create

```markdown
# `DownloadPopup::create`

---

## Overview

The `create` method is a static factory function for the `DownloadPopup` class. It allocates and initializes a new download‐progress popup window with a fixed size of 240×120 points, using the specified character set (charset) for text rendering. If initialization succeeds, the newly created popup is returned (and placed into the Cocos2d-X autorelease pool); otherwise, the method cleans up and returns `nullptr`.

---

## Syntax

```cpp
static DownloadPopup* DownloadPopup::create(const std::string& charset);
```

---

## Parameters

| Name     | Type                      | Description                                                                                 |
|:---------|:--------------------------|:--------------------------------------------------------------------------------------------|
| `charset`| `const std::string&`      | A text encoding identifier (e.g. `"UTF-8"`, `"ISO-8859-1"`) that determines the glyph/font resources used in the popup. |

---

## Return Value

| Type                | Description                                                                                                  |
|:--------------------|:-------------------------------------------------------------------------------------------------------------|
| `DownloadPopup*`    | A pointer to a newly created and autoreleased `DownloadPopup` instance if initialization was successful. <br>Returns `nullptr` if initialization (via `initAnchored`) fails. |

---

## Errors / Exceptions

- **Allocation Failure**  
  If memory allocation for the new `DownloadPopup` instance fails, `operator new` may throw `std::bad_alloc`.

- **Initialization Failure**  
  If `initAnchored(240.f, 120.f, charset)` returns `false` (for example, due to missing UI assets, unsupported charset, or resource-loading errors), the method will delete the newly allocated object and return `nullptr`.

---

## Examples

### Example 1: Basic UTF-8 Download Popup

```cpp
// Attempt to create a download popup using UTF-8 encoding
DownloadPopup* popup = DownloadPopup::create("UTF-8");

if (popup) {
    // Add to the current scene or layer (Cocos2d-X)
    this->addChild(popup);

    // Show the popup and set initial progress to 0%
    popup->showWithProgress(0.0f);
} else {
    CCLOG("Error: Failed to initialize DownloadPopup with UTF-8 charset.");
}
```

### Example 2: Handling Initialization Failure for ISO-8859-1

```cpp
try {
    auto popupLatin1 = DownloadPopup::create("ISO-8859-1");
    if (!popupLatin1) {
        // Initialization failed — handle gracefully
        throw std::runtime_error("DownloadPopup initialization failed for ISO-8859-1.");
    }

    // On success, attach to parent node and start a download
    parentNode->addChild(popupLatin1);
    popupLatin1->startDownload("https://example.com/file.zip");
}
catch (const std::exception& e) {
    CCLOG("Exception caught: %s", e.what());
    // Fallback logic (e.g., show error dialog, retry with default charset, etc.)
}
```

---

## Notes

- **Fixed Dimensions**: The popup is anchored at a width of 240 points and a height of 120 points. If you need a different size or layout, subclass `DownloadPopup` or modify `initAnchored`.
- **Autorelease Ownership**: After successful initialization, `ret->autorelease()` is called. The caller does **not** need to manually release or delete the object—Cocos2d-X’s autorelease pool handles its lifetime.
- **Charset Support**: The `charset` parameter must match one of your preloaded font or text‐rendering resources. Passing an unsupported charset will cause `initAnchored` to return `false`.
- **Thread Safety**: This factory method is not thread‐safe if called outside the main (render) thread, because Cocos2d-X UI initialization routines typically require the main loop.
- **Failure Handling**: Always check the return pointer for `nullptr` before using the popup to avoid dereferencing invalid memory.

---
```

# handleError

# `DownloadPopup::handleError`

## Overview
`handleError` is responsible for updating the download dialog when an error occurs. It displays an error message showing the provided error code, adjusts the layout of the progress label, hides the progress bar, and presents an "OK" button for the user to dismiss the popup. This method ensures that the UI immediately reflects the failure state and provides a clear recovery path.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `code` | `int` | Numeric error code representing the failure reason. This code is interpolated into a localized error string displayed to the user. |

## Returns
`void`  
The method does not return any value. It performs UI updates directly.

## Exceptions / Errors
This method does not throw exceptions. However, it assumes that all referenced UI elements (`m_progressLabel`, `m_progressBarBG`, `m_mainLayer`) are valid and initialized. Calling this method when these pointers are null will lead to undefined behavior, typically a crash.

## Examples

### Example 1: Handling a network timeout
```cpp
void DownloadPopup::onDownloadTimeout() {
    int timeoutErrorCode = 504;
    handleError(timeoutErrorCode);
}
```
In this scenario, when a download operation times out, the popup is updated to inform the user of the timeout error code and disables further progress interaction.

### Example 2: Handling a resource not found error
```cpp
void DownloadPopup::onResourceNotFound() {
    const int resourceMissingCode = 404;
    handleError(resourceMissingCode);
}
```
If a required asset is missing, `handleError` is invoked with the specific code so that the dialog reflects the failure and allows the user to dismiss the popup.

## Notes
- The method relies on `i18n::format` to produce a localized string using the key `"interface.font-download-fail"` and the provided error code.
- `m_progressLabel` has its width constrained to 200 pixels and is moved down slightly to accommodate the new layout.
- The progress bar background (`m_progressBarBG`) is hidden to avoid misleading progress indicators.
- A new `CCMenu` with a single `OK` button is created and anchored at the bottom of the popup; the button triggers `DownloadPopup::onClose`.
- This UI update should run on the main (UI) thread to avoid concurrency issues.
- The method assumes that `ButtonSprite::create` and `CCMenuItemSpriteExtra::create` succeed. If these factory methods fail (return `nullptr`), additional null checks would be needed for robustness.

# handleFileDownloaded

```markdown
# `handleFileDownloaded`

## Overview
`handleFileDownloaded` is a helper method used internally by the `DownloadPopup` class to manage the sequential download of bitmap font files. Each time a downloaded file is processed, this function checks whether the download queue is finished. If additional files remain, it updates the download progress indicator, constructs the expected local path and remote URL for the next bitmap font file, and initiates the next download request.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `void`
- **Description:** This method does not return a value. It either triggers the next download or closes the popup when all files have been downloaded.

## Exceptions / Errors
- **Busy division or invalid state:** If `m_totalFiles` is zero, calling this method would result in a division by zero when computing progress. The method assumes `m_totalFiles > 0`.
- **File system errors:** If constructing the path or writing to the filesystem fails (e.g., due to permissions), those errors propagate from the underlying download routines (such as `startDownloadFile` or the filesystem library) and should be handled by the caller or surrounding infrastructure.
- **Network errors:** Any network issues encountered while fetching a file from the remote URL are managed by `startDownloadFile`, so developers should ensure that method propagates or handles errors appropriately.

## Examples

### Example 1: Sequential download during initialization
```cpp
void DownloadPopup::onShow() {
    m_totalFiles = BitmapFontsExtensions.size();
    m_filesDownloaded = 0;
    this->handleFileDownloaded(); // Starts downloading the first file
}
```
This example triggers the download process when the popup is shown. `handleFileDownloaded` immediately either closes the popup (if no files are needed) or starts downloading the first font file.

### Example 2: Triggering next download after a success callback
```cpp
void DownloadPopup::onFileDownloadedSuccess(const std::filesystem::path& file) {
    ++m_filesDownloaded;
    this->handleFileDownloaded();
}
```
After successfully saving a downloaded font file, this callback increments the completed count and calls `handleFileDownloaded` to continue with the next font.

## Notes
- The method relies on `m_filesDownloaded` and `m_totalFiles` being maintained properly elsewhere in the class. It expects `m_totalFiles` to be non-zero and positive when downloads are pending.
- Progress is reported as a fraction (`m_filesDownloaded / m_totalFiles`) and passed to `setProgress`, which typically updates the UI.
- The path for the next font is generated using `geode::Mod::get()->getConfigDir()` together with the current charset and a predefined extension list (`BitmapFontsExtensions`). This ensures fonts are stored per-mod and per-charset.
- Remote font resources are fetched from a hardcoded GitHub URL, which concatenates the filename derived from the local path.
- `startDownloadFile` is responsible for the actual download logic and must handle callbacks, retries, and error reporting.
- Calling this method when all files are already downloaded will invoke `onClose(nullptr)`, ensuring the popup closes automatically.
```

# setProgress

```markdown
# `setProgress`

## Overview
`setProgress` updates the visual progress indicators within a `DownloadPopup` instance. It refreshes both the textual progress label, showing a percentage and file counts, and the graphical progress bar width, based on the provided completion ratio. This keeps the user interface synchronized with the current download status.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `progress` | `float` | Normalized completion ratio between `0.0f` and `1.0f`. A value of `0.0f` represents no progress, while `1.0f` represents full completion. Values outside this range will directly influence the displayed percentage and progress bar width accordingly, so callers should clamp or validate as needed before calling. |

## Returns
`void` – This method performs UI updates and does not return a value.

## Exceptions/Errors
This method does not throw exceptions by itself. However, callers should ensure that:
- `m_progressLabel`, `m_progressBar`, and `m_progressBarBG` are valid, initialized UI nodes.
- `m_totalFiles` is non-zero to avoid misleading percentages when dividing file counts (the text formatting is safe, but semantic correctness depends on valid counts).

## Examples
```cpp
// Example 1: Update progress to halfway once 5 of 10 files are downloaded.
downloadPopup->m_filesDownloaded = 5;
downloadPopup->m_totalFiles = 10;
downloadPopup->setProgress(0.5f); // Displays "50.00% (5/10)" and fills half of the bar.
```

```cpp
// Example 2: Mark download as complete.
downloadPopup->m_filesDownloaded = downloadPopup->m_totalFiles;
downloadPopup->setProgress(1.0f); // Displays "100.00% (10/10)" and fully fills the progress bar.
```

## Notes
- The textual label uses `fmt::format` to display the percentage with two decimal places and the file count, so formatting depends on `m_filesDownloaded` and `m_totalFiles`.
- The progress bar width is computed using the background width minus a 4-pixel padding, multiplied by the `progress` ratio. Ensure the background node's width is up to date before calling if it can change dynamically.
- Because the method manipulates UI elements directly, it should be called on the UI/main thread to avoid graphical inconsistencies.
```

# setup

```markdown
# `DownloadPopup::setup`

---

## Overview

Initializes and configures the download popup UI for a specified character set. This method:

- Assigns a unique ID to the popup.
- Hides the close button until all downloads complete.
- Stores the target character set for later download operations.
- Creates and positions a localized title label.
- Creates and positions a progress label (e.g. `0% (0/6)`).
- Builds a progress bar (background + fill sprite) with repeat‑clamp texture parameters.
- Computes the total number of font files to download.
- Triggers the first progress update via `handleFileDownloaded()`.

This setup must be called once, on the main Cocos2d-x thread, after the popup’s layers and buttons have been created.

---

## Signature

```cpp
bool setup(std::string const& charset);
```

---

## Parameters

| Name      | Type                         | Description                                                  |
| :-------- | :--------------------------- | :----------------------------------------------------------- |
| `charset` | `const std::string&`         | The character set identifier (e.g. `"latin"`, `"cyrillic"`) for which font files will be downloaded and shown in this popup. |

---

## Return Value

| Type   | Description                                                                                       |
| :----- | :------------------------------------------------------------------------------------------------ |
| `bool` | Returns `true` if the UI components were successfully initialized and the initial progress kick‑off succeeded. Returns `false` in case of a failure to allocate or create one of the required elements. |

---

## Exceptions / Errors

Although this function does not explicitly throw, be aware that:

- If any of the `create(...)` calls (e.g. for sprites or labels) fail, they may return `nullptr`. Accessing a null pointer will lead to a runtime crash.
- Missing texture files (`"slidergroove_02.png"`, `"sliderBar.png"`) will cause sprite creation to fail.
- Always check the return value if you add additional safety checks in your own code.

---

## Usage Examples

### Example 1: Basic Setup for Latin Charset

```cpp
#include "DownloadPopup.hpp"

// ...

auto popup = DownloadPopup::create();
if (popup && popup->setup("latin")) {
    popup->show();  // Show the popup on screen
} else {
    CCLOG("Failed to initialize download popup for Latin charset.");
}
```

### Example 2: Setup with Completion Callback for Cyrillic Charset

```cpp
#include "DownloadPopup.hpp"

// ...

auto popup = DownloadPopup::create();
if (!popup) return;

// Assign a callback when all files finish downloading.
popup->onAllDownloadsComplete = []() {
    CCLOG("All Cyrillic fonts downloaded successfully!");
    // You could enable a 'Close' button here, or trigger another action.
};

// Initialize popup UI and start downloads
if (popup->setup("cyrillic")) {
    popup->show();
} else {
    CCLOG("Error setting up Cyrillic download popup.");
}
```

---

## Notes & Implementation Details

1. **UI Layer Dependencies**  
   - `m_mainLayer` and `m_closeBtn` **must** be valid (non-null) before calling `setup()`.  
   - `m_closeBtn` is hidden (`setVisible(false)`) here; it should be shown in your download‐complete logic.

2. **Texture Parameters**  
   - The progress bar fill sprite uses:
     ```cpp
     cocos2d::ccTexParams params = { 
       GL_LINEAR,        // min filter
       GL_LINEAR,        // mag filter
       GL_REPEAT,        // wrapS
       GL_CLAMP_TO_EDGE  // wrapT
     };
     m_progressBar->getTexture()->setTexParameters(&params);
     ```
   - This allows the bar’s texture to tile horizontally as the download progresses, preserving edge clarity.

3. **Anchors & Positioning**  
   - Title label is anchored to `Top` (offset `{0, -20}`).
   - Progress label is centered.
   - Progress bar background is anchored to `Bottom` (offset `{0, 20}`) and contains the fill sprite at `{2.0f, 1.5f}` with an anchor point of `{0,0}` to expand rightward.

4. **Progress Initialization**  
   - `m_totalFiles` is set to the size of `BitmapFontsExtensions`, the list of files to download.  
   - Immediately calling `handleFileDownloaded()` sets the initial progress to `0% (0/N)` and readies the download loop.

5. **Threading**  
   - Must be invoked on the main (UI) thread in Cocos2d-x. Any cross‑thread calls to Cocos2d-x rendering APIs can cause undefined behavior.

---

_End of Documentation_  
```

# startDownloadFile

```markdown
# `startDownloadFile`

## Overview
`startDownloadFile` is responsible for orchestrating the download of a single file from a remote URL into a specific filesystem path. It attaches a listener to the underlying web request machinery, handles both final responses and progress updates, manages error scenarios, writes the retrieved bytes to disk, and tracks the overall download progress for all files involved in a multi-file download operation.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `path` | `std::filesystem::path const&` | The destination path on the local filesystem where the downloaded file will be stored. |
| `url` | `std::string const&` | The remote URL from which the file should be downloaded. |

## Returns
**Type:** `void`  
This method does not return a value. Outcomes are propagated through side effects such as listener callbacks (`handleError`, `handleFileDownloaded`) and progress updates (`setProgress`).

## Exceptions / Errors
- If the HTTP response is not successful (`web::WebResponse::ok()` returns `false`), `handleError` is invoked with the response code.
- If writing the downloaded binary data to disk fails (`file::writeBinary` returns an error), `handleError` is called with `-1`.
- All network and I/O errors are handled internally via the listener callbacks; no exceptions are thrown directly from `startDownloadFile`.

## Examples

### Example 1: Downloading a configuration file
```cpp
std::filesystem::path configPath = "/var/app/config/settings.json";
std::string configUrl = "https://example.com/config/settings.json";
downloadPopup.startDownloadFile(configPath, configUrl);
```
Downloads the remote configuration file and, upon successful completion, updates the download counter and progress UI before invoking the next download.

### Example 2: Batch download initiated from a download queue
```cpp
for (const auto& entry : downloadQueue) {
    downloadPopup.startDownloadFile(entry.destinationPath, entry.fileUrl);
    // DownloadPopup internally tracks m_filesDownloaded/m_totalFiles for progress updates.
}
```
Iterates over a queue of files to download, letting `DownloadPopup` manage each download’s lifecycle—from network progress to file persistence and error handling.

## Notes
- The method uses a listener bound to `m_listener` which reacts to `web::WebTask::Event`s; it distinguishes between final responses (`getValue()`) and progress updates (`getProgress()`).
- Progress is normalized based on `m_totalFiles` and `m_filesDownloaded` to provide a smooth progress meter even when downloading multiple files sequentially.
- On successful file write, `m_filesDownloaded` increments and `handleFileDownloaded()` is triggered to either start the next download or complete the operation.
- Error scenarios (network failures, bad HTTP responses, disk write failures) are centrally managed through `handleError`, keeping the download workflow resilient and centralized.
- The listener is configured via `setFilter`, ensuring the request is executed only after the handler is in place, preventing race conditions between download completion and event binding.
```