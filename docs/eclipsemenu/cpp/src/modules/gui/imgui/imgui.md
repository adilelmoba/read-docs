# TextCentered

## `TextCentered`

### Overview
`TextCentered` is a helper function that renders a string centered horizontally within the current ImGui window. It dynamically computes the necessary indentation so the text appears centered regardless of the window padding settings, and applies word wrapping to keep the text within the window’s bounds.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `text` | `std::string const&` | The string to be rendered centered inside the active ImGui window. |

### Returns
`void`  
This function does not return any value; it performs rendering commands directly in the current ImGui context.

### Exceptions / Errors
This function does not throw exceptions. However, it assumes that an ImGui window is currently active and that ImGui has been properly initialized; invoking it outside of an active window will have undefined visual results.

### Examples

#### Example 1: Centered Title in a Window
```cpp
ImGui::Begin("Status Window");
TextCentered("System Status");
ImGui::Separator();
ImGui::Text("All systems operational.");
ImGui::End();
```
This example displays “System Status” centered at the top of the window before drawing a separator and additional content.

#### Example 2: Centered Multiline Description
```cpp
ImGui::Begin("About");
TextCentered("Welcome to the overlay tool.\nUse the options below to customize your experience.");
ImGui::Spacing();
ImGui::Button("OK");
ImGui::End();
```
Here, a multiline description is centered, and wrapping is applied automatically to keep the text within the window width.

### Notes
- The function calculates the indentation as half of the remaining horizontal space after subtracting the text width from the window width. A minimum indentation of 20 pixels is enforced to avoid overly tight placement when the text width approaches the window width.
- `ImGui::SameLine` is used to offset the cursor before rendering the text, and `ImGui::PushTextWrapPos`/`PopTextWrapPos` ensure that the string is wrapped at the right edge defined by the remaining window width after indentation.
- This utility is ideal for titles, descriptions, or any UI text that should appear centered in a panel without manually computing offsets each time.

# beginWindow

# `ImGuiRenderer::beginWindow`

```cpp
bool ImGuiRenderer::beginWindow(std::string const& title) const;
```

---

## Overview

Starts a new ImGui window using the currently applied theme. This method is a thin wrapper around the theme’s `beginWindow()` call, providing a consistent look‑and‑feel for all windows in your application. It also guards against uninitialized themes by logging an error and returning `false` if the renderer’s theme has not been set.

---

## Parameters

| Name    | Type                          | Description                                           |
|:--------|:------------------------------|:------------------------------------------------------|
| `title` | `const std::string&`          | The title (display label) of the window being created.|

---

## Return Value

- **Type:** `bool`
- **Description:**  
  - Returns `true` if the window was successfully begun (i.e. the underlying theme’s `beginWindow()` returned `true`).  
  - Returns `false` if no theme has been initialized _or_ if the theme’s own `beginWindow()` call failed/was skipped.

---

## Errors & Logging

- **Missing Theme:**  
  If `m_theme` is a null pointer, this method emits an error log via `geode::log::error("beginWindow called without initialized theme")` and returns `false`.  
- **Underlying Theme Failure:**  
  Any failure indicated by the theme’s `beginWindow()` will be propagated as a `false` return value.

> **Note:** This function does **not** throw exceptions. All failure modes are signaled via the return value and log messages.

---

## Usage Examples

### Example 1: Basic ImGui Window in Render Loop

```cpp
// In your rendering loop:
if (renderer.beginWindow("Settings")) {
    // Add ImGui widgets here.
    ImGui::SliderFloat("Volume", &volumeLevel, 0.0f, 1.0f);
    ImGui::Checkbox("Fullscreen", &isFullscreen);
    // End the window only if beginWindow() succeeded.
    renderer.endWindow();
}
```

### Example 2: Dynamic Window Title

```cpp
// Generate a dynamic title with the current FPS:
std::string fpsTitle = "Performance (FPS: " + std::to_string(currentFPS) + ")";
if (renderer.beginWindow(fpsTitle)) {
    ImGui::Text("Frame Time: %.3f ms", frameTimeMs);
    renderer.endWindow();
}
```

### Example 3: Guarding Against an Uninitialized Theme

```cpp
// Forget to set a theme? beginWindow() will log an error and return false.
if (!renderer.beginWindow("Error Demo")) {
    // Handle missing theme case (e.g., early return or fallback UI).
    return;
}
// This code will not execute if theme was never set.
renderer.endWindow();
```

---

## Notes & Implementation Details

- **Theme Initialization Required:**  
  Before calling `beginWindow()`, ensure you have called `renderer.setTheme(...)` (or equivalent) so that `m_theme` is non-null.
- **Matching `endWindow()`:**  
  Every successful `beginWindow()` _must_ be paired with a corresponding `endWindow()` to properly close the ImGui window context.
- **Thread Safety:**  
  ImGui (and thus this renderer wrapper) is not thread‑safe. All UI calls should occur on the main (GUI) thread.
- **Lightweight Wrapper:**  
  This method does not perform any layout or drawing itself—it solely forwards to the theme’s implementation after a null check.
- **Error Logging Framework:**  
  Uses `geode::log::error(...)` for consistency with the rest of the engine’s logging system.

---

*End of Documentation for `ImGuiRenderer::beginWindow`*

# draw

## `draw`

### Overview
`ImGuiRenderer::draw` orchestrates the per-frame rendering pass of the ImGui-based UI. It recalculates the UI scale based on the current display width, updates any active theme, renders the layout and popups, and performs housekeeping such as handling tracing/debug overlays (in debug builds) and resetting the layout mode state.

### Parameters
This method takes no parameters.

### Returns
`void`

This method does not return a value.

### Exceptions/Errors
This method does not throw exceptions explicitly. However, ensure that any pointers such as `m_theme` or `m_layout` are valid to avoid dereferencing null pointers. Any failures in the invoked methods (`update`, `draw`, `renderPopups`, etc.) should be handled within those implementations.

### Examples

```cpp
// In the main render loop of the application
void Application::renderFrame() {
    ImGui::NewFrame();
    m_renderer.draw();  // Rebuilds the UI frame with current layout/theme
    ImGui::Render();
    m_graphicsDevice.submit(ImGui::GetDrawData());
}
```

```cpp
// During runtime when toggling UI elements or modifying layout mode
void UIManager::update() {
    if (userRequestsLayoutChange) {
        m_renderer.setQueuedMode(LayoutMode::Advanced);
    }
    m_renderer.draw();  // Ensure layout mode change is applied after rendering
}
```

### Notes
- The UI scale factor is recalculated every frame using the current display width relative to a 1920px baseline and stored temporarily via `config::setTemp("ui.scale", scale)`.
- The boolean `wantVisible` tracks whether the UI is currently opened (`m_isOpened`), though it is unused in this implementation; it may exist for future visibility logic.
- `m_insideDraw` is set to `true` at the start and reset to `false` after all rendering steps, which can help prevent re-entrant drawing or signal drawing state to other systems.
- Conditional compilation (`#ifdef ECLIPSE_DEBUG_BUILD`) enables a tracing popup for debug builds—make sure this macro matches your build configuration.
- After rendering completes, `setLayoutMode(m_queuedMode)` ensures any deferred layout mode changes are applied consistently at the end of the draw pass.

# drawFinished

# `ImGuiRenderer::drawFinished`

---

## Overview

The `drawFinished` method marks the end of a rendering pass for the ImGui-based renderer. It executes any deferred callbacks that were queued to run after drawing, clears the queue, and then updates the display state to reflect the newly rendered frame. This ensures that any post-render tasks (e.g., resource cleanup, one‑off UI updates, logging) are reliably invoked and the renderer’s internal state is consistent for the next frame.

---

## Declaration

```cpp
namespace YourEngine {
class ImGuiRenderer {
public:
    /// Executes all queued post-draw callbacks, clears the queue, and refreshes display state.
    void drawFinished();
    
    // ... other members ...
private:
    std::vector<std::function<void()>> m_runAfterDrawingQueue;
    void refreshDisplayState();
};
}
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

`drawFinished` itself does **not** throw exceptions. However, any callback function stored in `m_runAfterDrawingQueue` **may** throw if its own implementation throws. It is **strongly recommended** that queued callbacks handle their own exceptions to avoid unwinding the stack in the rendering loop.

---

## Examples

### Example 1: Basic End‑of‑Frame Invocation

```cpp
#include "ImGuiRenderer.h"

// In your main loop or frame‐end handler:
void renderFrame(ImGuiRenderer& renderer)
{
    // ... perform ImGui drawing commands here ...
    ImGui::Render();

    // Indicate that drawing is finished, run callbacks, and refresh state
    renderer.drawFinished();
}
```

### Example 2: Scheduling a One‑Off Post‑Draw Task

```cpp
#include "ImGuiRenderer.h"
#include <iostream>

int main()
{
    YourEngine::ImGuiRenderer renderer;

    // Queue up a callback to run immediately after the next draw pass
    renderer.queuePostDrawCallback([]() {
        std::cout << "Frame rendered at timestamp: " 
                  << std::chrono::duration_cast<std::chrono::milliseconds>(
                         std::chrono::steady_clock::now().time_since_epoch()
                     ).count()
                  << " ms\n";
    });

    // Perform rendering...
    // (ImGui drawing commands would go here.)

    // End of frame: invoke queued callbacks and refresh internal state
    renderer.drawFinished();

    return 0;
}
```

> **Note:** The `queuePostDrawCallback` method used above is a hypothetical utility that pushes a `std::function<void()>` onto `m_runAfterDrawingQueue`. Your actual API may differ; adjust accordingly.

---

## Notes

- **Callback Execution Order:** Callbacks are executed in the order they were added to `m_runAfterDrawingQueue`.
- **Queue Clearing:** After invoking all callbacks, the queue is cleared to ensure callbacks run exactly once per frame (unless re‑queued subsequently).
- **Display State Refresh:** `refreshDisplayState()` typically updates internal flags, swaps buffers (if double‑buffered), or performs any backend‐specific housekeeping required before the next draw pass.
- **Threading Considerations:** `drawFinished` should be called on the rendering thread. If callbacks enqueue work for other threads, ensure proper synchronization.
- **Exception Safety:** To avoid breaking the rendering loop, wrap callback bodies in try/catch if they may throw. This prevents one failing callback from skipping the rest or leaving the queue uncleared.
- **Performance Impact:** Calling many heavy callbacks in `drawFinished` can stall frame time. For high‐frequency or expensive tasks, consider deferring to a separate worker thread or batching them across multiple frames.

---

*Documented by Your Name · Last updated: YYYY‑MM‑DD*

# endWindow

```markdown
# `ImGuiRenderer::endWindow`

---

## Overview

`ImGuiRenderer::endWindow` is a convenience wrapper around your current GUI theme’s `endWindow()` call. It signals the end of a window definition in your immediate‐mode GUI (ImGui) layout. If no theme is set on the renderer, this function becomes a no‐op (i.e. it simply returns without doing anything).

---

## Syntax

```cpp
void ImGuiRenderer::endWindow() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method does not accept any parameters. |

---

## Return Value

| Return Type | Description                                 |
|-------------|---------------------------------------------|
| `void`      | This function does not return a value.      |

---

## Exceptions / Error Handling

- **No exceptions thrown.**  
- If the internal theme pointer (`m_theme`) is null, `endWindow()` simply returns early; no window‐ending call is made and no crash occurs.

---

## Examples

### Example 1: Basic Window Lifecycle

```cpp
// Assume `renderer` is a properly initialized ImGuiRenderer 
// with a valid theme already set (m_theme != nullptr).

// Begin a new window with the current theme
renderer.beginWindow("Settings", nullptr, ImGuiWindowFlags_None);

// ... add widgets here ...
ImGui::Text("Volume:");
ImGui::SliderFloat("##VolumeSlider", &volume, 0.0f, 1.0f);

// End the window
renderer.endWindow();
```

### Example 2: Guarding Against Missing Theme

```cpp
// Suppose we created a renderer but forgot to set a theme:
ImGuiRenderer rendererWithoutTheme;

// beginWindow() will also be a no-op internally if m_theme == nullptr
rendererWithoutTheme.beginWindow("UnusedWindow", nullptr, 0);
ImGui::Text("This text will be added, but theming calls are skipped.");
rendererWithoutTheme.endWindow();

// No crash occurs even though we never assigned a theme.
```

---

## Notes

- **Order Matters**  
  Always call `endWindow()` exactly once for every `beginWindow()` call to maintain a balanced window stack in ImGui. Mismatched pairs may lead to undefined UI behavior.
- **Theme Dependency**  
  Internally, this method simply checks `m_theme` and then forwards the call:
  ```cpp
  void ImGuiRenderer::endWindow() const {
      if (!m_theme) return;      // no theme → no-op
      m_theme->endWindow();      // delegate to the theme
  }
  ```
- **Threading**  
  As with all ImGui calls, window creation and rendering calls should occur on the main/UI thread unless you have specifically configured ImGui for multithreading.
- **Extensibility**  
  If you extend `ImGuiRenderer` or your own theme class, you can override or hook into `endWindow()` to perform additional cleanup, logging, or profiling around window teardown.
```

# fetchAvailableFonts

```markdown
# `FontManager::fetchAvailableFonts`

## Overview
`fetchAvailableFonts` scans the current Geode mod’s resource and configuration directories for available TrueType (`.ttf`) font files. It collects metadata for every discovered font (name and path) and returns them as a list of `FontMetadata` objects that can be used by other systems for font selection, enumeration, or dynamic loading.

## Parameters
This method does not take any parameters.

## Returns
- **Type**: `std::vector<FontManager::FontMetadata>`
- **Description**: A vector containing metadata entries for every `.ttf` file found in the mod’s resource directory and the `fonts` subdirectory within the mod’s config directory. Each `FontMetadata` includes the font name (inferred from the file stem) and the full filesystem path.

## Exceptions / Errors
- The method does not throw exceptions directly but uses `std::error_code` to capture filesystem errors.
- If directory creation fails (for example, due to permissions issues), it logs a warning:  
  `Failed to create fonts directory <path>: <message>`
- If enumerating a directory fails, it logs a warning:  
  `Failed to list fonts in <path>: <message>`
- All filesystem interactions are guarded so that execution continues even if one directory is inaccessible.

## Examples

### 1. Listing Fonts for a UI Dropdown
```cpp
auto fonts = FontManager::get()->fetchAvailableFonts();
for (auto const& font : fonts) {
    uiDropdown->addOption(font.name, font.path.string());
}
```
This example populates a UI dropdown with every available font, using the metadata for display text and selection.

### 2. Finding a Specific Font
```cpp
auto fonts = FontManager::get()->fetchAvailableFonts();
auto it = std::find_if(fonts.begin(), fonts.end(), [](auto const& font) {
    return font.name == "SuperClean";
});
if (it != fonts.end()) {
    renderer->setFont(it->path);
}
```
Here, the application searches the fetched fonts for a specific name and applies it to a renderer if found.

## Notes
- Internally, a helper lambda `globFonts` handles directory preparation (`create_directories`) and iteration. It ensures the directory exists before scanning it.
- Both the resource directory and `config/fonts` directory are scanned, which allows bundled fonts plus user-provided overrides to be discovered.
- Only files with the `.ttf` extension are considered.
- Font names are derived from the filename stem (i.e., filename without directory or extension).
- Filesystem errors do not stop the method; failures are logged through `geode::log::warn`, ensuring availability of any fonts that were successfully enumerated.
- The result vector preserves the order of discovery: resource fonts first, then configuration fonts.
```

# fetchFonts

```markdown
# `FontManager::fetchFonts`

## Overview
`fetchFonts` refreshes the `FontManager`’s cache of available TrueType fonts by scanning the mod’s resource and configuration directories. It invokes `fetchAvailableFonts` internally and stores the resulting metadata list in `m_availableFonts`, ensuring that subsequent font enumerations or selections reflect the latest on-disk fonts (including any newly added user fonts).

## Parameters
This method does not accept any parameters.

## Returns
- **Type**: `void`
- **Description**: The method does not return a value, but it updates the manager’s internal cache of available fonts (`m_availableFonts`) based on the current filesystem state.

## Exceptions / Errors
`fetchFonts` does not throw exceptions itself. Any filesystem issues arise from `fetchAvailableFonts`, which handles errors via `std::error_code` and logs warnings such as `Failed to create fonts directory <path>: <message>` or `Failed to list fonts in <path>: <message>`. Execution continues even when some directories are inaccessible.

## Examples

### 1. Reloading Fonts After Installation
```cpp
auto fontManager = FontManager::get();
fontManager->fetchFonts(); // Refresh the cache to include newly installed fonts
auto fonts = fontManager->getAvailableFonts();
uiDropdown->setOptionsFromMetadata(fonts);
```
After installing additional `.ttf` files, call `fetchFonts` so the next call to `getAvailableFonts` returns the updated list.

### 2. Ensuring the Renderer Has Up-to-Date Font Choices
```cpp
FontManager::get()->fetchFonts();
auto fonts = FontManager::get()->getAvailableFonts();
if (!fonts.empty()) {
    renderer->setFont(fonts.front().path);
}
```
This guarantees the renderer uses a font that is actually present on disk, especially after fonts have been added or removed.

## Notes
- Internally, `fetchFonts` relies on `fetchAvailableFonts` to perform the actual filesystem scanning, directory creation, and `.ttf` filtering.
- The cached `m_availableFonts` list retains the discovery order: resource fonts are listed before user-provided configuration fonts.
- Since the method has no parameters or return value, it is primarily used for its side effect of updating the internal font metadata cache.
- Logging from `fetchAvailableFonts` ensures that any filesystem problems are recorded without interrupting program flow.
```

# file

# `file`

Constructs and returns an input file stream opened in binary mode for the specified filesystem path.

---

## Overview

The `file` function encapsulates the creation and opening of an `std::ifstream` in binary mode. Given a file path, it initializes an input stream (`std::ifstream`) with the `std::ios::binary` flag, allowing callers to read raw bytes without any newline or character‐set translation. If the file cannot be opened, the returned stream’s fail state will be set (and, if enabled, may throw an exception).

---

## Syntax

```cpp
std::ifstream file(const std::string& m_path);
```

---

## Parameters

| Name    | Type                      | Description                                 |
|:--------|:--------------------------|:--------------------------------------------|
| `m_path`| `const std::string &`     | The filesystem path to the file to open.    |

---

## Returns

**Type:** `std::ifstream`  
An input file stream that has been opened in binary mode against the given path.  
- If the file cannot be opened (e.g. it does not exist or permissions are insufficient), the stream’s **failbit** will be set.  
- By default, no exception is thrown; to receive exceptions on failure, the caller must enable them on the returned stream.

---

## Exceptions / Errors

| Condition                                           | Behavior                                                                                              |
|:----------------------------------------------------|:------------------------------------------------------------------------------------------------------|
| File not found or cannot be opened                   | The returned stream’s **failbit** is set. No exception is thrown unless exception masks are enabled.    |
| Underlying I/O error (e.g. disk error)               | The returned stream’s **badbit** is set. Again, no exception by default.                                |
| Exceptions enabled via `std::ifstream::exceptions()` | A `std::ios_base::failure` is thrown if **failbit** or **badbit** is set during opening or I/O.       |

---

## Examples

### Example 1: Basic Read of an Entire Binary File

```cpp
#include <iostream>
#include <fstream>
#include <vector>
#include <string>

// Opens the file at 'm_path' in binary mode.
std::ifstream file(const std::string& m_path) {
    std::ifstream file(m_path, std::ios::binary);
    return file;
}

int main() {
    const std::string path = "image.png";
    std::ifstream in = file(path);

    if (!in) {
        std::cerr << "Error: Failed to open file \"" << path << "\"\n";
        return 1;
    }

    // Determine file size
    in.seekg(0, std::ios::end);
    std::streamsize size = in.tellg();
    in.seekg(0, std::ios::beg);

    // Read entire file into a buffer
    std::vector<char> buffer(static_cast<size_t>(size));
    if (in.read(buffer.data(), size)) {
        std::cout << "Successfully read " << size << " bytes from " << path << "\n";
        // …process buffer…
    }

    return 0;
}
```

---

### Example 2: Enabling Exceptions for Robust Error Handling

```cpp
#include <iostream>
#include <fstream>
#include <string>
#include <stdexcept>

// Opens the file and enables exceptions on failbit and badbit.
std::ifstream file(const std::string& m_path) {
    std::ifstream in(m_path, std::ios::binary);
    in.exceptions(std::ifstream::failbit | std::ifstream::badbit);
    return in;
}

int main() {
    try {
        auto in = file("config.dat");
        // Perform reads; any failure throws std::ios_base::failure
        char header[16];
        in.read(header, sizeof(header));
        std::cout << "Read header successfully.\n";
    }
    catch (const std::ios_base::failure& e) {
        std::cerr << "I/O exception: " << e.what() << "\n";
        return 1;
    }

    return 0;
}
```

---

## Notes

- **Binary mode (`std::ios::binary`)** prevents any platform-dependent newline translation (e.g., CR↔LF on Windows) and disables character‐set transformations.
- Returning an `std::ifstream` by value is safe and efficient in C++11 and later due to guaranteed move semantics.
- If you only need to read text (and want automatic newline handling), omit the `std::ios::binary` flag.
- To detect errors programmatically without exceptions, check the stream state via `if (!stream)` or `stream.fail()`.
- For finer control (e.g. appending, truncation), combine other `std::ios_base::openmode` flags (such as `std::ios::ate`, `std::ios::in`, etc.).

# get

```markdown
# `FontManager::get`

Retrieve the global `FontManager` instance from the current ImGui rendering context. This convenience method returns a pointer to the `FontManager` maintained by the active `ImGuiRenderer`. If no renderer is active, the call will return `nullptr`.

---

## Overview

`FontManager::get()` is a static accessor that bridges your application code with the font‐loading and management subsystem of the active ImGui renderer. Under the hood, it queries `ImGuiRenderer::get()`, and if an `ImGuiRenderer` instance exists, it returns the address of its internal `FontManager`. Otherwise, it returns `nullptr`.

---

## Syntax

```cpp
static FontManager* FontManager::get();
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type            | Description                                                                 |
|-----------------|-----------------------------------------------------------------------------|
| `FontManager*`  | Pointer to the singleton `FontManager` if an `ImGuiRenderer` is initialized. <br>Returns `nullptr` if no renderer (and thus no font manager) is available. |

---

## Exceptions / Errors

- **Exceptions:** This function does **not** throw any C++ exceptions.
- **Error Handling:**  
  - If `ImGuiRenderer::get()` returns `nullptr`, then no valid rendering context exists—common if you call this before initializing your ImGui renderer or after shutting it down.  
  - Always check the return value before dereferencing.

---

## Examples

### Example 1: Basic Null‐Check Usage

```cpp
#include "FontManager.h"
#include "ImGuiRenderer.h"

void loadFonts()
{
    // Attempt to retrieve the font manager
    FontManager* fm = FontManager::get();
    if (!fm) {
        // ImGuiRenderer has not been initialized (or was shut down)
        std::cerr << "Error: FontManager unavailable. Did you initialize ImGuiRenderer?\n";
        return;
    }

    // Load or configure fonts
    fm->addFont("Roboto-Regular.ttf", 18.0f);
    fm->addFont("OpenSans-Bold.ttf", 24.0f);
}
```

### Example 2: Inline Usage in a Rendering Loop

```cpp
#include "FontManager.h"
#include "ImGuiRenderer.h"

void renderUI()
{
    // Begin ImGui frame (application-specific)
    ImGuiRenderer::get()->beginFrame();

    // Directly fetch the FontManager and set a fallback font
    if (auto fm = FontManager::get()) {
        fm->setFallbackFont("NotoSans-Regular.ttf");
    }

    // Build your UI...
    ImGui::Begin("Settings");
    ImGui::Text("Adjust your application settings here.");
    ImGui::End();

    // End ImGui frame and present
    ImGuiRenderer::get()->endFrame();
}
```

---

## Notes

- **Dependency on `ImGuiRenderer`:**  
  `FontManager::get()` simply wraps `ImGuiRenderer::get()->getFontManager()`. If you call this before creating or initializing your `ImGuiRenderer`, you will receive `nullptr`.
- **Thread Safety:**  
  Typically, ImGui (and by extension `ImGuiRenderer` and its `FontManager`) is not thread-safe. Access fonts only on the main/UI thread or ensure proper synchronization.
- **Lifetime:**  
  The `FontManager` returned by this call is owned by `ImGuiRenderer`. Do **not** delete the pointer; it will be cleaned up when `ImGuiRenderer` shuts down.
- **Performance:**  
  This accessor is lightweight (essentially one pointer check), so it can be used freely in your rendering loops or setup code.
- **Extensibility:**  
  If you need custom font loading logic, derive from `FontManager` and override the relevant methods—then supply your custom manager to the `ImGuiRenderer` before calling this accessor.

---

## See Also

- `ImGuiRenderer::get()`
- `ImGuiRenderer::getFontManager()`
- `FontManager::addFont()`
- `FontManager::setFallbackFont()`
```

# getAvailableFonts

# `FontManager::getAvailableFonts`

Retrieves the complete list of fonts that have been registered or discovered by the `FontManager`. This method provides read‑only access to the internal container of font metadata, enabling callers to enumerate and inspect available fonts without incurring the cost of copying the entire list.

---

## Overview

```cpp
std::vector<FontManager::FontMetadata> const& FontManager::getAvailableFonts();
```

- **Purpose**: Expose all currently available fonts (their names, styles, metrics, etc.) as a constant reference to an internal `std::vector`.
- **Use Cases**:
  - Displaying a font-selection dropdown in a UI.
  - Validating whether a specific font is installed.
  - Caching font metadata for layout, rendering, or print pipelines.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No input parameters. |

---

## Returns

| Return Type                                                | Description                                                                                   |
|:-----------------------------------------------------------|:----------------------------------------------------------------------------------------------|
| `const std::vector<FontManager::FontMetadata>&`            | A constant reference to the internal list of font metadata (`m_availableFonts`).              |

- **Lifetime**: The returned reference remains valid so long as the `FontManager` instance is alive and no non‑const operations mutate the underlying container.
- **Cost**: O(1) – only a reference is returned; no deep copy is performed.

---

## Exceptions / Error Handling

This method is guaranteed **not** to throw exceptions under normal operation.

| Condition                                  | Behavior                                            |
|:-------------------------------------------|:----------------------------------------------------|
| FontManager uninitialized or empty         | Returns an empty vector reference (size 0).         |
| Internal reallocation by another thread¹   | Potential data race if not externally synchronized. |

> ¹ **Thread‑Safety Warning**: This method itself does not lock or synchronize. If one thread is modifying (inserting/removing) fonts while another thread is calling `getAvailableFonts()`, you may encounter undefined behavior. Protect concurrent access externally (e.g., via mutexes) if your application is multithreaded.

---

## Examples

### Example 1: Listing all available fonts

```cpp
#include <iostream>
#include "FontManager.h"

int main() {
    // Assume FontManager is a singleton or globally accessible.
    FontManager& fm = FontManager::instance();
    const auto& fonts = fm.getAvailableFonts();

    std::cout << "Available fonts (" << fonts.size() << "):\n";
    for (const auto& meta : fonts) {
        std::cout << " - " << meta.familyName
                  << " [" << meta.styleName << "]\n";
    }

    return 0;
}
```

### Example 2: Searching for a specific font by family name

```cpp
#include <algorithm>
#include <iostream>
#include "FontManager.h"

bool isFontAvailable(const std::string& targetFamily) {
    const auto& fonts = FontManager::instance().getAvailableFonts();
    auto it = std::find_if(
        fonts.begin(),
        fonts.end(),
        [&](const FontManager::FontMetadata& fm) {
            return fm.familyName == targetFamily;
        }
    );
    return (it != fonts.end());
}

int main() {
    std::string query = "Arial";
    if (isFontAvailable(query)) {
        std::cout << query << " is available on this system.\n";
    } else {
        std::cout << query << " is NOT available.\n";
    }
    return 0;
}
```

---

## Notes

- **Const‑Correctness**: Because the return type is a `const&`, callers cannot modify the underlying vector or its elements via this reference. If you do need a mutable copy (e.g., to sort or filter), explicitly copy it:
  ```cpp
  auto fontCopy = fm.getAvailableFonts(); // makes a copy
  std::sort(fontCopy.begin(), fontCopy.end(), /* custom comparator */);
  ```

- **Lifetime & Ownership**: The returned reference is tied to the `FontManager` instance. Do not store this reference beyond the lifetime of the manager (e.g., across destruction).

- **Performance**: Constant-time access ensures minimal overhead when querying available fonts. Avoid unnecessary copies if you only need read‑access.

- **Threading**: This accessor does *not* perform internal locking. In multithreaded contexts where fonts may be registered or deregistered at runtime, coordinate access with external synchronization primitives (e.g., `std::mutex`).

- **Extensibility**: `FontMetadata` typically contains fields such as `familyName`, `styleName`, `postScriptName`, `weight`, `stretch`, `italicAngle`, and platform‑specific handles. Consult `FontManager.h` for the complete structure definition.

---

*End of documentation for `FontManager::getAvailableFonts()`.*

# getDefaultRange

# `getDefaultRange`

## Overview

The `getDefaultRange` function provides a predefined set of Unicode code‐point pairs that specify the default glyph ranges for basic Latin and Latin Supplement plus Latin Extended‑A character sets. It is commonly used in conjunction with Dear ImGui’s font API to load only essential glyphs, reducing memory usage and improving loading performance when full Unicode coverage is not required.

---

## Function Signature

```cpp
ImWchar const* getDefaultRange();
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|-------------|
| —    | —    | —           |

---

## Returns

| Type                | Description |
|:--------------------|:-------------|
| `ImWchar const*`    | Pointer to an array of `ImWchar` pairs (start/end), terminated by `0`. Each pair identifies an inclusive Unicode range. |

The returned array is declared `static constexpr` inside the function, guaranteeing that it lives for the duration of the program and does not need to be freed by the caller.

---

## Exceptions / Errors

This function never throws exceptions and does not produce errors. It always returns a valid pointer to a statically allocated array.

---

## Usage Examples

### Example 1: Loading a Font with Default Latin Ranges

```cpp
#include "imgui.h"

// Retrieve the default Latin glyph ranges:
ImWchar const* ranges = getDefaultRange();

// Add a font from TTF file, specifying only the default ranges.
// This helps reduce memory usage compared to loading the full Unicode set.
ImGuiIO& io = ImGui::GetIO();
io.Fonts->AddFontFromFileTTF("fonts/Roboto-Regular.ttf", 16.0f, nullptr, ranges);

// Build fonts atlas and use in your ImGui application as normal.
```

### Example 2: Merging Icons into the Default Latin Range

```cpp
#include "imgui.h"
#include "imgui_internal.h"

// Step 1: Load the base font with the default Latin ranges.
ImGuiIO& io = ImGui::GetIO();
ImFont* fontBase = io.Fonts->AddFontFromFileTTF(
    "fonts/SourceSansPro-Regular.ttf", 18.0f, nullptr, getDefaultRange());

// Step 2: Merge an icon font (e.g., Font Awesome) into the already loaded font.
//         We assume FontAwesomeRanges() returns an ImWchar const* describing icon glyphs.
static ImFontConfig iconConfig;
iconConfig.MergeMode = true;
io.Fonts->AddFontFromFileTTF(
    "fonts/fa-solid-900.ttf", 18.0f, &iconConfig, FontAwesomeRanges());

// After Build(), ImGui will render both Latin characters and icons seamlessly.
```

---

## Notes

- **Static lifetime**:  
  The `ranges` array is defined as `static constexpr` within the function. This ensures the memory remains valid for the entire application lifetime, and no manual memory management (allocation or deallocation) is required by the caller.

- **Array format**:  
  The array is structured as pairs of start/end codepoints, with a terminating `0`:
  ```cpp
  static constexpr ImWchar ranges[] = {
      0x0020, 0x00FF, // Basic Latin + Latin Supplement
      0x0100, 0x017F, // Latin Extended-A
      0               // Terminator
  };
  ```
- **Extensibility**:  
  If you need additional or different Unicode ranges, you can either:
  1. Copy and modify `getDefaultRange` to suit your needs.
  2. Build a custom glyph range using `ImFontGlyphRangesBuilder`.

- **ImWchar type**:  
  On most platforms, `ImWchar` is defined as `unsigned short`. It is used by Dear ImGui to represent Unicode codepoints for fonts.

---

## See Also

- `ImFontAtlas::AddFontFromFileTTF`
- `ImFontGlyphRangesBuilder`
- Demo code in `imgui_demo.cpp` under _“Font Loading”_ section.

# getGlyphRange

# `getGlyphRange`

## Overview

`getGlyphRange` is a convenience function that returns a pointer to a built‑in set of Unicode code‑point ranges (glyph ranges) for various international scripts. Internally, it delegates to Dear ImGui’s font atlas helper methods (`GetGlyphRangesGreek()`, `GetGlyphRangesCyrillic()`, etc.) or falls back to a default Latin range set if the specified range is not recognized. This allows you to easily load only the glyphs you need for a given language, reducing memory footprint and improving font‑loading performance.

---

## Function Signature

```cpp
ImWchar const* getGlyphRange(i18n::GlyphRange range);
```

---

## Parameters

| Name    | Type                      | Description                                                                                                    |
|:-------:|:-------------------------:|:---------------------------------------------------------------------------------------------------------------|
| `range` | `i18n::GlyphRange`        | Enumeration value specifying which script’s glyph ranges to retrieve. If the value does not match any case, the function returns the default Latin ranges via `getDefaultRange()`. |

The `i18n::GlyphRange` enum typically includes values such as:

| Enumerator                          | Description                               |
|:-----------------------------------:|:------------------------------------------|
| `i18n::GlyphRange::Greek`           | Greek and Coptic                           |
| `i18n::GlyphRange::Korean`          | Hangul (Korean)                            |
| `i18n::GlyphRange::Japanese`        | Hiragana, Katakana, Kanji (Japanese)       |
| `i18n::GlyphRange::ChineseFull`     | Full set of Chinese (Traditional & Simplified)  |
| `i18n::GlyphRange::ChineseSimplified` | Common Simplified Chinese                  |
| `i18n::GlyphRange::Cyrillic`        | Cyrillic (Russian, Ukrainian, etc.)        |
| `i18n::GlyphRange::Thai`            | Thai                                       |
| `i18n::GlyphRange::Vietnamese`      | Vietnamese                                 |

---

## Returns

| Type               | Description                                                                                                                           |
|:------------------:|:--------------------------------------------------------------------------------------------------------------------------------------|
| `ImWchar const*`   | A pointer to an array of `ImWchar` ranges (pairs of inclusive start/end codepoints), terminated by a zero.                          |

The returned pointer refers to statically allocated data owned by Dear ImGui (or by `getDefaultRange()` when using the default). You **must not** free or modify it.

---

## Exceptions / Errors

This function is `noexcept` in practice:

- **Does not throw exceptions.**
- **Never returns `nullptr`**; unrecognized or unsupported `GlyphRange` values simply fall back to the default Latin ranges (the same as `getDefaultRange()`).

---

## Usage Examples

### Example 1: Loading a Font with Japanese Glyph Ranges

```cpp
#include "imgui.h"
#include "i18n_glyphranges.h"   // hypothetical header for getGlyphRange & i18n::GlyphRange

// Retrieve the Japanese glyph ranges using our helper:
ImWchar const* japaneseRanges = getGlyphRange(i18n::GlyphRange::Japanese);

// Add a font with only the Japanese glyphs and basic Latin:
ImGuiIO& io = ImGui::GetIO();
io.Fonts->AddFontFromFileTTF(
    "fonts/SourceHanSansJP-Regular.otf",   // Example Japanese font
    18.0f,
    nullptr,
    japaneseRanges
);

// Build the font atlas before starting your UI:
io.Fonts->Build();
```

### Example 2: Dynamically Selecting a Language at Runtime

```cpp
#include "imgui.h"
#include "i18n_glyphranges.h"

// Suppose userChoice is obtained from a settings menu:
i18n::GlyphRange userChoice = /* e.g. i18n::GlyphRange::Cyrillic */;

// Retrieve the appropriate glyph ranges:
ImWchar const* ranges = getGlyphRange(userChoice);

// Load or reload your font atlas with the selected language:
ImGuiIO& io = ImGui::GetIO();
io.Fonts->Clear();  // Clear previously loaded fonts (if reloading)
io.Fonts->AddFontFromFileTTF(
    "fonts/Roboto-Regular.ttf",
    16.0f,
    nullptr,
    ranges
);
io.Fonts->Build();
```

### Example 3: Merging Icon Font into a Language‑Specific Font

```cpp
#include "imgui.h"
#include "i18n_glyphranges.h"
#include "icons/IconsFontAwesome5.h"

// 1. Load the base font for Greek + Latin:
ImWchar const* greekRanges = getGlyphRange(i18n::GlyphRange::Greek);
ImGuiIO& io = ImGui::GetIO();
ImFont* baseFont = io.Fonts->AddFontFromFileTTF(
    "fonts/Roboto-Regular.ttf", 16.0f, nullptr, greekRanges
);

// 2. Merge FontAwesome icons into the same atlas:
static ImFontConfig iconConfig;
iconConfig.MergeMode = true;
iconConfig.PixelSnapH = true;
io.Fonts->AddFontFromFileTTF(
    "fonts/fa-solid-900.ttf", 16.0f, &iconConfig, ICON_MIN_FA, ICON_MAX_FA, ICON_FONT_GLYPH_RANGES_FA
);

// 3. Build once and use both text and icons seamlessly:
io.Fonts->Build();
```

---

## Notes

- **Default Fallback**  
  If an unsupported or `i18n::GlyphRange` value is passed, `getGlyphRange` returns the default Latin ranges by calling `getDefaultRange()`. See [getDefaultRange documentation](#getdefaultrange) for details on which code‑points are included.

- **Static Lifetime**  
  All returned arrays are either owned by Dear ImGui’s font atlas or declared `static constexpr` in `getDefaultRange()`. There is **no** dynamic allocation or deallocation required on the caller side.

- **Reducing Font Atlas Size**  
  Loading a full Unicode font atlas can be memory intensive. By selecting only the ranges you actually need, you keep your application’s memory usage lower and speed up font baking.

- **Combining Multiple Ranges**  
  If you need to load multiple language ranges (e.g., Latin + Cyrillic + Vietnamese), consider using `ImFontGlyphRangesBuilder` to merge them into a single custom range array, then pass that array to `AddFontFromFileTTF()`.

---

## See Also

- [`getDefaultRange()`](#getdefaultrange) — Provides the default Latin + Latin‑Supplement + Latin‑Extended‑A ranges.  
- [`ImFontAtlas::AddFontFromFileTTF()`](https://github.com/ocornut/imgui/blob/master/docs/FONTS.md) — Dear ImGui’s font‑loading API.  
- [`ImFontGlyphRangesBuilder`](https://github.com/ocornut/imgui/blob/master/docs/FONTS.md) — Helper to programmatically build custom glyph ranges.  

---

## Appendix

### `getDefaultRange`

For reference, here is the signature of the fallback function:

```cpp
ImWchar const* getDefaultRange();
```

It returns a static array:

```cpp
static constexpr ImWchar ranges[] = {
    0x0020, 0x00FF, // Basic Latin + Latin Supplement
    0x0100, 0x017F, // Latin Extended-A
    0                // Terminator
};
```
  
This covers the most common Western‑European character sets without loading the entire Unicode table.

# getLayout

```markdown
# `ImGuiRenderer::getLayout`

```cpp
std::unique_ptr<Layout> const& ImGuiRenderer::getLayout() const;
```

---

## Overview

Retrieves a constant reference to the internal `Layout` object managed by the `ImGuiRenderer`. This method gives read‐only access to the current UI layout structure so you can inspect its contents, query properties, or pass it along to other subsystems that need to render or analyze your layout.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type                                | Description                                                                                  |
|-------------------------------------|----------------------------------------------------------------------------------------------|
| `const std::unique_ptr<Layout>&`    | A constant reference to the internal `std::unique_ptr<Layout>` (`m_layout`).                |

- **Const reference**: You cannot reassign or reset the pointer via this reference.
- **Pointer nullity**: If no layout has been set up yet, the returned pointer may be `nullptr`. Always perform a null check before dereferencing.

---

## Exceptions / Errors

This function is `noexcept`-equivalent (i.e., it does not throw). However, callers should be aware of:

- **Null pointer**: If `m_layout` has not been initialized, the unique pointer will be `nullptr`. Dereferencing without a null check can lead to undefined behavior.

---

## Usage Examples

### Example 1: Inspecting the Current Layout

```cpp
#include "ImGuiRenderer.hpp"
#include "Layout.hpp"

void debugLayout(ImGuiRenderer& renderer) {
    // Retrieve layout pointer
    const auto& layoutPtr = renderer.getLayout();
    
    if (!layoutPtr) {
        std::cout << "No layout is currently set.\n";
        return;
    }

    // Print the number of top‐level widgets
    std::cout << "Widget count: " << layoutPtr->getWidgetCount() << "\n";

    // Iterate over child widgets
    for (auto& widget : layoutPtr->getWidgets()) {
        std::cout << " - Widget ID: " << widget->getId()
                  << ", Type: " << widget->getTypeName() << "\n";
    }
}
```

### Example 2: Passing Layout to a Renderer Subsystem

```cpp
#include "ImGuiRenderer.hpp"
#include "CustomLayoutAnalyzer.hpp"

void analyzeLayout(const ImGuiRenderer& renderer) {
    // Acquire the layout (read-only)
    const auto& layoutPtr = renderer.getLayout();
    if (!layoutPtr) {
        throw std::runtime_error("Layout not initialized in ImGuiRenderer.");
    }

    CustomLayoutAnalyzer analyzer;
    // Feed the layout into an external analysis pipeline
    analyzer.processLayout(*layoutPtr);
}
```

---

## Notes

- **Lifetime**  
  The returned reference remains valid as long as the original `ImGuiRenderer` instance is alive and its `m_layout` member is not reassigned or destroyed.

- **Ownership Semantics**  
  `ImGuiRenderer` retains ownership of the `Layout` via `std::unique_ptr`. Callers may read or traverse the layout, but cannot transfer or reset ownership through this interface.

- **Thread Safety**  
  Access to `getLayout()` is not inherently thread‐safe. If the renderer’s layout may be modified on another thread, synchronize externally (e.g., via mutex) before calling `getLayout()`.

- **Null Checks**  
  Since `m_layout` can be null until explicitly initialized, always guard against dereferencing a null pointer.

---

*Document version: 1.0.0*  
*Last updated: YYYY-MM-DD*
```

# init

```markdown
# `FontManager::init`

---

## Overview

Initializes the application's font subsystem by:

1. **Fetching** all available font files (via `fetchFonts()`).
2. **Loading** each discovered font into memory.
3. **Selecting** and applying the current font based on the user’s theme preferences (via `ThemeManager`).

This method should be called once (or anytime you need to completely refresh your font list) before any UI elements render text.

---

## Prototype

```cpp
void FontManager::init();
```

---

## Parameters

This method does not take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | No return value. |

---

## Exceptions / Error Handling

`FontManager::init()` can propagate exceptions thrown by its internal calls:

| Source                   | Exception Type         | When Thrown                                                                                               |
|--------------------------|------------------------|-----------------------------------------------------------------------------------------------------------|
| `fetchFonts()`           | `std::runtime_error`   | If the font directory cannot be read or contains invalid entries.                                         |
| `Font::load()`           | `std::runtime_error`   | If a particular font file fails to load (e.g., corrupted file, unsupported format, out-of-memory).         |
| `ThemeManager::get()`    | `std::runtime_error`   | If the `ThemeManager` singleton is not initialized when calling `getSelectedFont()`.                       |
| `setFont(...)`           | `std::invalid_argument`| If `getSelectedFont()` returns a font name not present in the loaded font list.                           |

> **Tip:** Wrap calls to `init()` in a try/catch block if you need to recover gracefully from missing or corrupt fonts.

---

## Examples

### 1. Basic Initialization at Startup

```cpp
#include "FontManager.h"
#include "ThemeManager.h"

int main() {
    try {
        // Initialize theme manager first (if required)
        ThemeManager::get()->loadThemes("config/themes/");

        // Initialize font manager: fetch, load, and set the current font.
        FontManager::get()->init();
    }
    catch (const std::exception& e) {
        std::cerr << "Failed to initialize fonts: " << e.what() << std::endl;
        return EXIT_FAILURE;
    }

    // Proceed with application startup...
    // e.g., create windows, render UI, etc.
    return Application::run();
}
```

### 2. Reloading Fonts at Runtime

```cpp
// Suppose the user has installed new fonts in the watched directory,
// or changed the theme which selects a different font.
// We can re-initialize the FontManager to pick up the changes.

void onUserRequestedFontRefresh() {
    try {
        // This will re-scan the font directory, re-load fonts,
        // and apply the newly selected theme font.
        FontManager::get()->init();
        UIManager::get()->refreshAllTextElements();
    }
    catch (const std::exception& ex) {
        Logger::error("Font reload failed: {}", ex.what());
        // Notify user or fallback to default font
    }
}
```

---

## Notes

- **Order of Operations**  
  1. `fetchFonts()` populates the internal `m_availableFonts` container by scanning configured font paths.  
  2. Each `Font` object in `m_availableFonts` is then loaded into memory via `Font::load()`.  
  3. Finally, `setFont(...)` picks the current font from the `ThemeManager`’s selected font name, ensuring your UI uses the correct typeface.

- **Thread Safety**  
  This method is **not** thread-safe. Call `init()` from your main/UI thread before spawning worker threads that may render or measure text.

- **Performance**  
  Loading all fonts can be I/O and memory intensive. Avoid calling `init()` too frequently in performance-critical paths.

- **Fallback Behavior**  
  If `ThemeManager::getSelectedFont()` returns a name not in `m_availableFonts`, `setFont()` should fallback to a default font (implementation-defined). Ensure you handle this case to prevent missing-text failures.

- **Customization Hooks**  
  If your application allows end-users to add custom font directories, make sure those paths are registered with `FontManager` (or `ThemeManager`) before calling `init()` so that new fonts will be discovered.

---

*Document generated by the software engineering documentation standard.*  
```

# init

# `ImGuiRenderer::init`

---

## Overview

Initializes the `ImGuiRenderer` by configuring its layout and theme, setting up Dear ImGui I/O/style flags, registering both **setup** and **draw** callbacks with the `ImGuiCocos` subsystem, and initializing any theme‐ and font‐related resources. This method is **idempotent**—only the first call performs work; subsequent calls immediately return.

---

## Header & Signature

```cpp
// ImGuiRenderer.h
#pragma once

namespace YourEngine {

class ImGuiRenderer {
public:
    /// One‑time initialization for the ImGui renderer: applies layout/theme,
    /// configures I/O/style flags, and registers setup & draw callbacks.
    void init();

private:
    static bool s_initialized;
    // ... other members (m_theme, m_fontManager, etc.) ...
};

} // namespace YourEngine
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No input parameters; uses internal state (`s_initialized`, `m_theme`, `m_fontManager`, etc.). |

---

## Returns

| Return Type | Description                 |
|:-----------:|:----------------------------|
| `void`      | Does not return a value.    |

---

## Exceptions / Error Conditions

- **Idempotent Guard**  
  If `s_initialized` is already `true`, the call returns immediately with no side effects.
- **Dependency Failures**  
  - If `ThemeManager::get()` returns `nullptr`, calls to `setLayoutMode` or `setComponentTheme` will lead to undefined behavior (no built‑in exception).  
  - If `m_theme->init()` or `m_fontManager.init()` throw exceptions, they will propagate out of `init()`.
- **ImGui Context Requirements**  
  Must be invoked after a valid Dear ImGui context (`ImGui::CreateContext()`) is created and after the `ImGuiCocos` backend is initialized.
- **Threading**  
  All calls—including the lambdas registered via `ImGuiCocos::setup`/`.draw`—must occur on the rendering thread.

---

## Detailed Behavior

1. **Early‑exit if already initialized**  
   ```cpp
   if (s_initialized) return;
   ```
2. **Apply layout mode & component theme**  
   ```cpp
   setLayoutMode(ThemeManager::get()->getLayoutMode());
   setComponentTheme(ThemeManager::get()->getComponentTheme());
   ```
3. **Register the setup callback with ImGuiCocos**  
   ```cpp
   ImGuiCocos::get()
       .setup([this] {
           auto& io    = ImGui::GetIO();
           auto& style = ImGui::GetStyle();
           io.IniFilename                       = nullptr;  // disable .ini saving
           io.ConfigErrorRecoveryEnableTooltip = false;    // disable error tooltips
           io.ConfigErrorRecoveryEnableDebugLog = false;   // disable error logs
           style.DisplaySafeAreaPadding        = ImVec2(0, 0); // remove safe‑area padding
           if (m_theme) m_theme->init();                    // initialize theme resources
           m_fontManager.init();                            // load/apply font atlas
       })
   ```
4. **Register the draw callback with ImGuiCocos**  
   ```cpp
       .draw([this] {
           if (!s_initialized) return;
           ImGuiCocos::get().setInputMode(ImGuiCocos::InputMode::Default);
           draw();         // ImGuiRenderer::draw()
           drawFinished(); // ImGuiRenderer::drawFinished()
       });
   ```
5. **Mark initialization complete**  
   ```cpp
   s_initialized = true;
   ```

---

## Examples

### Example 1: Basic One‑Time Initialization

```cpp
#include "ImGuiRenderer.h"

int main()
{
    // 1) Create ImGui context and initialize Cocos/ImGui bridge
    ImGui::CreateContext();
    ImGuiCocos::init();

    // 2) Perform the one‑time initialization of the ImGuiRenderer
    YourEngine::ImGuiRenderer renderer;
    renderer.init();

    // 3) Enter the main loop
    while (applicationIsRunning)
    {
        ImGui::NewFrame();
        // … your ImGui UI calls …
        ImGui::Render();
    }

    return 0;
}
```

### Example 2: Safe Idempotent Calls

```cpp
#include "ImGuiRenderer.h"

void ensureInit(YourEngine::ImGuiRenderer& r)
{
    // Only the first call actually does work; later calls are no‑ops.
    r.init();
    r.init();
    r.init();
}

int main()
{
    ImGui::CreateContext();
    ImGuiCocos::init();

    YourEngine::ImGuiRenderer renderer;
    ensureInit(renderer);

    // … continue with your app …
}
```

---

## Notes & Considerations

- **Idempotency**  
  Uses a static flag (`s_initialized`) to prevent multiple registrations of callbacks and redundant setup.
- **ImGuiCocos Integration**  
  Hooks into `ImGuiCocos::setup(...)` for pre‑frame configuration and `ImGuiCocos::draw(...)` for per‑frame rendering.
- **Theme & Font Initialization**  
  - `m_theme->init()` is called only if a theme is assigned.  
  - `m_fontManager.init()` may be expensive; preload or cache fonts as needed.
- **Error‑Recovery Disabled**  
  Disables ImGui’s built‑in error tooltips and logs. This is often desirable in release builds but may make debugging harder in development.
- **Display Safe‑Area**  
  Clears any built‑in padding (`DisplaySafeAreaPadding = {0,0}`) so content may render flush to the edges on devices with notches/rounded corners.
- **Threading**  
  All callbacks and `init()` must run on the same rendering thread to avoid race conditions.
- **Exception Safety**  
  Any exception thrown inside the setup lambdas will propagate through ImGuiCocos’s dispatch mechanism. Wrap theme/font code in `try`/`catch` if you need to isolate failures.

---

*Documented by Your Name · Last updated: YYYY‑MM‑DD*

# isToggled

# `isToggled`

## Overview
`isToggled` is a simple accessor method of the `ImGuiRenderer` class. It reports whether the ImGui interface (or overlay) controlled by this renderer is currently opened (toggled on) or closed (toggled off). This function allows client code to make rendering or input‑handling decisions based on the open/closed state of the ImGui UI.

---

## Declaration

```cpp
class ImGuiRenderer {
public:
    /// Returns true if the ImGui UI is currently opened (toggled on).
    bool isToggled() const;
    
    // … other members …
    
private:
    bool m_isOpened; ///< Internal flag indicating the open/closed state.
};
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| `bool`      | `true` if the ImGui UI is currently opened (toggled on); `false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions. It simply returns the value of an internal member variable.

---

## Examples

### Example 1: Conditional Rendering
Toggle ImGui rendering only when the UI is open.

```cpp
ImGuiRenderer renderer;

// … elsewhere in your rendering loop …
if (renderer.isToggled()) {
    // Perform ImGui drawing calls
    ImGui::Begin("Control Panel");
    // ... widgets, controls, etc. ...
    ImGui::End();
}
```

### Example 2: User Input Handling
Skip processing ImGui input when the UI is closed.

```cpp
void processInput(const InputEvent& event, ImGuiRenderer& renderer) {
    if (renderer.isToggled()) {
        // Send event to ImGui for widget interaction
        ImGui::GetIO().AddInputEvent(event);
    } else {
        // Handle game-world input instead
        handleGameInput(event);
    }
}
```

---

## Notes

- **Inline Getter**  
  The implementation is trivial (one-line) and is typically inlined by the compiler:
  ```cpp
  bool ImGuiRenderer::isToggled() const {
      return m_isOpened;
  }
  ```
- **Const-Correctness**  
  This method is marked `const`, guaranteeing that calling it does not modify the internal state of `ImGuiRenderer`.
- **Thread Safety**  
  Reading a simple `bool` is usually atomic on most platforms. If `m_isOpened` can be modified from another thread, ensure proper synchronization (e.g., mutex or atomic flag) around writes/reads to avoid data races.
- **Performance**  
  This is an O(1) operation with negligible overhead, suitable for per-frame queries in a real‑time rendering loop.

---

*End of documentation for `ImGuiRenderer::isToggled`.*

# queueAfterDrawing

# `ImGuiRenderer::queueAfterDrawing`

Enqueue a callback to be invoked immediately after the next ImGui drawing pass. This allows you to defer one-off tasks—such as resource cleanup, state updates, or scheduling further rendering logic—until all ImGui draw calls for the current frame have been submitted.

---

## Table of Contents

1. [Overview](#overview)  
2. [Prototype](#prototype)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`queueAfterDrawing` lets you register a zero-argument callback (`Function<void()>`) to an internal queue. After the ImGuiRenderer finishes its drawing routine for the current frame, it will invoke all enqueued callbacks in the order they were added. This is especially useful for:

- Deferring resource destruction (textures, buffers) until after ImGui has finished using them.  
- Scheduling one-off GUI state changes or logging that must occur after rendering.  
- Chaining multiple rendering- or GUI-related tasks without blocking the main render loop.

---

## Prototype

```cpp
// In ImGuiRenderer.h
void queueAfterDrawing(Function<void()>&& func);
```

---

## Parameters

| Name | Type                   | Description                                                                 |
| ---- | ---------------------- | --------------------------------------------------------------------------- |
| `func` | `Function<void()>&&` | A callable object (functor, lambda, `std::function`, etc.) receiving no arguments and returning void. The callback will be invoked once, after the current ImGui drawing pass. |

---

## Return Value

This function returns `void`. It merely enqueues the provided callback for later execution and does not produce a direct return value.

---

## Exceptions / Errors

- **`std::bad_alloc`**:  
  May be thrown if the internal queue (`std::vector`) cannot allocate more memory.  
- **Exceptions from the `Function` move constructor**:  
  If moving the callable into the queue fails (e.g., due to an exception in the user-provided functor’s move constructor), this exception will propagate.

> **Note:** The queued callbacks themselves are invoked later—any exceptions thrown during their execution will depend on how `ImGuiRenderer` handles post-draw callback execution. Ensure you guard against unexpected exceptions within your callbacks if stability is critical.

---

## Examples

### Example 1: Deferring Texture Deletion

```cpp
// Assume loadTexture() returns some handle that ImGui is using immediately.
auto textureHandle = loadTexture("my_ui_background.png");

// Schedule cleanup after ImGui has drawn with the texture.
renderer.queueAfterDrawing([textureHandle]() {
    destroyTexture(textureHandle);
    std::cout << "Deleted texture after ImGui draw pass\n";
});

// ... later in your render loop ...
renderer.renderImGui();  // Will draw UI, then delete the texture.
```

### Example 2: Logging and GUI State Update

```cpp
bool showPopup = false;

// Somewhere in your GUI code
if (ImGui::Button("Trigger Popup")) {
    // Defer pop-up display until after all other ImGui elements are drawn
    renderer.queueAfterDrawing([&showPopup]() {
        showPopup = true;
        std::cout << "Popup state set. Ready to open!\n";
    });
}

// Render the popup if flagged
if (showPopup) {
    ImGui::OpenPopup("DeferredPopup");
    showPopup = false;
}

if (ImGui::BeginPopup("DeferredPopup")) {
    ImGui::Text("This popup was queued after drawing!");
    ImGui::EndPopup();
}
```

### Example 3: Chaining Multiple Tasks

```cpp
// Task A: print a message
renderer.queueAfterDrawing([]() {
    std::cout << "Task A completed\n";
});

// Task B: toggle a debug overlay
renderer.queueAfterDrawing([]() {
    toggleDebugOverlay();
});

// Both tasks will run in order once the current frame's ImGui draw calls finish.
renderer.renderImGui();
```

---

## Notes

- **Ownership & Lifetime**  
  The provided callback (`func`) must remain valid until it is moved into the queue. After enqueueing, the caller relinquishes ownership, and the callback will be destroyed once it has been executed.

- **Threading**  
  This API is not thread-safe by default. Only call `queueAfterDrawing` from the same thread that drives the `ImGuiRenderer` (typically your main GUI/render thread).

- **Execution Order**  
  Callbacks are executed in FIFO (first-in, first-out) order immediately after the run of ImGui draw calls for that frame completes. Ensure any dependencies between callbacks respect this ordering.

- **Performance**  
  Pushing many small lambdas into the queue each frame can cause allocations. If you enqueue frequently, consider pre-allocating capacity on the internal queue or reusing a single callback object when possible.

- **Integration**  
  Make sure your main render loop invokes the internal method that drains the queue after drawing:
  ```cpp
  void ImGuiRenderer::renderImGui() {
      // ... ImGui NewFrame, UI code, ImGui::Render() ...
      drawImGuiCommandList();
      // Execute all queued callbacks
      for (auto& cb : m_runAfterDrawingQueue) {
          cb();
      }
      m_runAfterDrawingQueue.clear();
  }
  ```
  
This mechanism cleanly decouples immediate UI setup from follow‑up tasks, improving code organization and safety when working with ImGui and GPU resources.

# refreshDisplayState

# ImGuiRenderer::refreshDisplayState

```cpp
void ImGuiRenderer::refreshDisplayState() const;
```

---

## Overview

`refreshDisplayState` recalculates and applies the visibility of the ImGui overlay within the Cocos2d integration. It inspects several internal flags—whether the GUI is explicitly opened, whether the current layout requests to remain visible, if any pop‑up windows are active, and (in debug builds) whether a tracing pop‑up is open—and then updates the renderer’s visibility accordingly.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. It updates internal state by calling `ImGuiCocos::get().setVisible(...)`. |

---

## Exceptions / Errors

This function is exception‐safe and does not throw. Under normal operation it has no error conditions.  

---

## Examples

### Example 1: Calling from your main render/update loop

Call `refreshDisplayState` once per frame, after you have updated your UI‑related flags (e.g. `m_isOpened`, pop‑ups, layout state):

```cpp
void GameScene::update(float dt) {
    // ... game logic update ...

    // Update ImGuiRenderer state (visibility depends on open flags or popups)
    ImGuiRenderer::getInstance().refreshDisplayState();
}
```

### Example 2: Toggling visibility in response to input

When the user presses a key (e.g. F1), you may toggle your GUI’s open state and immediately refresh the display:

```cpp
void InputHandler::onKeyPressed(EventKeyboard::KeyCode keyCode, Event* event) {
    if (keyCode == EventKeyboard::KeyCode::KEY_F1) {
        // Toggle the ImGui window open flag
        ImGuiRenderer& renderer = ImGuiRenderer::getInstance();
        renderer.setIsOpened(!renderer.isOpened());

        // Immediately recompute and apply visibility
        renderer.refreshDisplayState();
    }
}
```

---

## Notes

- **Visibility logic**:  
  1. `m_isOpened` — Whether the main ImGui window has been explicitly opened.  
  2. `m_layout->wantStayVisible()` — If a custom layout manager desires to keep the overlay visible.  
  3. `!m_popups.empty()` — At least one modal/pop‑up window is active.  
  4. `(ECLIPSE_DEBUG_BUILD) isTracingPopupOpen` — In debug builds only, keep visible if a trace popup is open.

- **Thread safety**:  
  This method reads only internal flags and calls `ImGuiCocos::get().setVisible(...)`. Ensure callers handle any required synchronization if flags may be modified from multiple threads.

- **Performance**:  
  The cost is minimal (a few boolean checks and a single setter call). It is safe to invoke each frame or on every relevant state change.

- **Const correctness**:  
  Although `refreshDisplayState` is marked `const`, it still mutates the ImGui/Cocos rendering state by way of `ImGuiCocos::get().setVisible(...)`.

- **Null‐layout check**:  
  The code guards against null `m_layout`—only calls `wantStayVisible()` if `m_layout` is non‑null.

---

*Document last updated on YYYY‑MM‑DD.*

# reload

# `ImGuiRenderer::reload` Documentation

---

## Overview

`ImGuiRenderer::reload` is a convenience method that triggers a full resource and state reload of the underlying ImGui–Cocos integration layer. Internally, it forwards the call to the singleton instance of `ImGuiCocos`, ensuring that shaders, textures, fonts, and any other ImGui-related assets are reloaded without tearing down or recreating the entire `ImGuiRenderer` object.

> **Use case:**  
> Call this method whenever you’ve changed ImGui styles, fonts, shaders, or texture atlases at runtime (e.g. for hot‑reloading during development or responding to dynamic configuration changes).

---

## Declaration

```cpp
void ImGuiRenderer::reload() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|-------------|
| —         | —    | No parameters required. |

---

## Returns

| Return Type | Description               |
|:-----------:|---------------------------|
| `void`      | No return value. Always succeeds (see note on error propagation below). |

---

## Exceptions / Error Handling

`ImGuiRenderer::reload()` itself does not throw any exceptions. However, it calls into:

```cpp
ImGuiCocos::get().reload();
```

If `ImGuiCocos::reload()` is implemented to throw errors (for example, on file I/O failure or GPU resource allocation failure), those exceptions will propagate back to the caller of `ImGuiRenderer::reload()`. Be prepared to catch and handle any such exceptions if your application demands robust error handling:

```cpp
try {
    myImGuiRenderer.reload();
}
catch (const std::exception& e) {
    // Handle logging, fallback assets, user notification, etc.
}
```

---

## Examples

### Example 1: Hot‑Reloading ImGui Assets in a Debug Build

In a debug workflow, you may want to modify shader files or tweak font settings on disk and see the changes immediately without restarting the application.

```cpp
// Somewhere in your debug menu or key‑binding handler
if (isKeyPressed(KEY_R) && debugMenuOpen) {
    // Reload all ImGui resources on the fly
    myImGuiRenderer.reload();
    CCLOG("ImGui assets reloaded.");
}
```

### Example 2: Responding to a Runtime Configuration Change

Suppose your application lets the user pick a different font or theme at runtime via a settings dialog. After updating your configuration, call `reload()` to apply those changes immediately:

```cpp
void SettingsScene::applyTheme(const ThemeConfig& cfg) {
    // Update internal config data
    themeConfig = cfg;
    
    // Tell ImGuiRenderer to reload fonts, textures, etc.
    _imguiRenderer.reload();
    
    // Redraw or re‑layout UI as needed
    refreshUI();
}
```

---

## Notes

- **Singleton Forwarding:**  
  `reload()` simply forwards to `ImGuiCocos::get().reload()`. It does *not* reconstruct the `ImGuiRenderer` instance itself, so any user‑level pointers to the renderer remain valid.

- **Threading Considerations:**  
  ImGui and many graphics APIs are not fully thread‑safe. Invoke `reload()` on the same thread that owns your graphics context (typically the main/render thread) to avoid race conditions or GPU resource conflicts.

- **Performance Impact:**  
  Reloading shaders, textures, and fonts can be relatively expensive operations. It is recommended to restrict usage of this method to development/debug scenarios or low‑frequency runtime configuration changes.

- **State Preservation:**  
  The method strives to preserve as much ImGui internal state as possible (e.g. active windows, input focus). However, style or font changes may result in small shifts in layout; be prepared to handle minor UI reflow.

---

*End of `ImGuiRenderer::reload` documentation.*

# renderPopups

# `ImGuiRenderer::renderPopups`

## Overview
`renderPopups` is responsible for displaying and managing all queued modal pop‑up dialogs within an ImGui-based UI. Each popup can be a simple confirmation dialog (with one or two buttons) or a text‑input prompt. This method will:

- Open each popup by a unique name (title + ID)  
- Enforce size constraints (width/height scaled by the global UI scale)  
- Render the popup’s message, buttons, and optional input field  
- Invoke user‑provided callbacks when buttons are pressed  
- Automatically close and remove popups once they are handled or dismissed  

Typically, you call `renderPopups()` once per frame (inside your ImGui rendering loop) to ensure any pending modals are drawn and managed correctly.

---

## Signature
```cpp
void ImGuiRenderer::renderPopups();
```

---

## Parameters
This method takes **no parameters**. It operates on the internal list of popups (`m_popups`) that have been previously scheduled or added to the `ImGuiRenderer` instance.

---

## Returns
`void`  
No return value; the function’s job is to perform rendering and side‑effects (callbacks, popup removal) directly.

---

## Exceptions / Errors
- **No exceptions are thrown** by this function.
- **Preconditions**:  
  - ImGui must be initialized and a valid ImGui frame must be active (between `ImGui::NewFrame()` and `ImGui::Render()`).  
  - `m_theme` and the underlying `Popup` objects must be properly configured; otherwise, undefined visual behavior may occur.

---

## Examples

### Example 1: Confirmation Dialog
```cpp
// Somewhere in your application, schedule a confirmation popup:
renderer.schedulePopup(Popup{
    /* title */    "Delete File",
    /* message */  "Are you sure you want to delete \"important.docx\"?",
    /* button1 */  "Yes",
    /* button2 */  "No",
    /* callback */ [](bool confirmed) {
        if (confirmed) {
            FileManager::remove("important.docx");
        }
    }
});

// In your main render loop:
ImGui::NewFrame();
renderer.renderPopups();
// … render other UI …
ImGui::Render();
```

### Example 2: Text Input Prompt
```cpp
// Schedule a prompt popup to rename a user profile:
renderer.schedulePopup(Popup::createPrompt(
    "Rename Profile",                   // title
    "Enter the new profile name:",      // message
    "OK",                               // confirm button
    "Cancel",                           // cancel button
    [](bool ok, const std::string& v){  // prompt callback
        if (ok && !v.empty()) {
            ProfileManager::renameCurrent(v);
        }
    }
));

// In your render loop:
ImGui::NewFrame();
renderer.renderPopups();
// … rest of your UI drawing …
ImGui::Render();
```

---

## Notes
- **Unique Popup Name**  
  Uses `fmt::format("{title}##{id}")` to ensure each popup has a distinct ImGui identifier even if titles are duplicated.
- **Size Constraints**  
  Applies minimum/maximum width and height constants (`400–600px` width, `1–800px` height) multiplied by the global UI scale (`ThemeManager::get()->getGlobalScale()`).
- **Centered Text**  
  Leverages the helper function `TextCentered()` to horizontally center the popup message. Make sure to review [TextCentered documentation](#TextCentered) for details on word‑wrapping and indentation logic.
- **Button Styling**  
  All buttons are drawn via the current theme (`m_theme->button(...)`).  
- **Prompt Input**  
  For prompt popups (`popup.isPrompt() == true`), an `ImGui::InputText` field is pushed with a width of the window minus 20px padding.
- **Cleanup Logic**  
  Popups are closed and queued for removal in two cases:
  1. A button press triggers `ImGui::CloseCurrentPopup()` and adds the popup to `toRemove`.  
  2. The modal is not open on the next frame (`isOpen == false`), in which case it’s also removed.
- **Escape Key Handling (Optional)**  
  There is commented-out code showing how one might close the popup on `Escape` key press. This can be customized or enabled as needed.
- **Threading & Concurrency**  
  This method is not thread‑safe. All popup scheduling and rendering should happen on the main (UI) thread within a valid ImGui context.

---

_End of `ImGuiRenderer::renderPopups` documentation._

# setComponentTheme

```markdown
# `ImGuiRenderer::setComponentTheme`

## Overview
`setComponentTheme` configures the visual theme used by the `ImGuiRenderer`. It updates the internal theme pointer (`m_theme`) to one of the predefined theme instances based on the `ComponentTheme` enumeration. If the renderer is already initialized (`s_initialized == true`), the newly selected theme is immediately initialized via its `init()` method.

---

## Prototype
```cpp
void ImGuiRenderer::setComponentTheme(ComponentTheme theme);
```

---

## Parameters

| Name   | Type             | Description                                                                           |
|--------|------------------|---------------------------------------------------------------------------------------|
| theme  | `ComponentTheme` | The desired UI theme to apply. Supported values are:<br>- `ComponentTheme::ImGui`<br>- `ComponentTheme::MegaHack`<br>- `ComponentTheme::MegaOverlay`<br>- `ComponentTheme::Gruvbox`<br>- `ComponentTheme::OpenHack` |

---

## Returns
`void`  
This function does not return a value.

---

## Exceptions / Errors
This function does **not** throw exceptions. However, keep in mind:

- If `m_theme` is already set and matches the requested `theme`, the function returns immediately (no reinitialization).
- Any error or misuse should be handled by the caller (e.g., ensuring `themes::…_THEME` objects are valid).

---

## Examples

### Example 1: Set the Gruvbox Theme Before Renderer Initialization
```cpp
// Instantiate or retrieve your ImGuiRenderer
ImGuiRenderer renderer;

// Switch to the Gruvbox theme.
// Since renderer is not yet initialized, init() will be deferred until initialization.
renderer.setComponentTheme(ComponentTheme::Gruvbox);

// ... later on, when you call renderer.initialize():
// if (s_initialized) theme.init() will be called internally.
renderer.initialize();
```

### Example 2: Dynamically Change Theme at Runtime
```cpp
// Assume renderer is already initialized and running
renderer.setComponentTheme(ComponentTheme::ImGui);
// The above call will immediately invoke DEFAULT_THEME.init()

// Switch to MegaOverlay theme on the fly
renderer.setComponentTheme(ComponentTheme::MegaOverlay);
// MEGAOVERLAY_THEME.init() is invoked right away 
// because s_initialized == true.
```

---

## Notes

- **Early out optimization**:  
  If `m_theme` is already non-null and the requested `theme` matches the current theme (`m_theme->getTheme()`), the function returns immediately without performing any work.

- **Theme fallback**:  
  The `default` case in the `switch` statement falls back to `themes::MEGAHACK_THEME`. This ensures there is always a valid theme even if a new or unexpected `ComponentTheme` value is passed.

- **Initialization guard**:  
  The static flag `s_initialized` guards whether `m_theme->init()` is called immediately. If the renderer is not yet fully initialized, the theme initialization is deferred until after the renderer’s own setup.

- **Dependency on `ThemeManager`**:  
  Although `ThemeManager::get()` is called at the start, in the current implementation its return value (`tm`) is unused. Retain this call only if future logic requires the global theme manager.

- **Thread safety**:  
  This method is not thread‑safe. All theme changes should be performed on the main/UI thread or synchronized externally.

---

*End of documentation.*
```


# setFont

```markdown
# `FontManager::setFont`

## Overview
Sets the active font that will be used by the UI layer managed through `FontManager`. This method searches the list of available fonts, updates the selected font index, updates ImGui’s default font, and persists the selection temporarily. If the requested font is not registered, a warning is emitted and the current font remains unchanged.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `name` | `std::string_view` | The name of the font to select. This name must match the name returned by `Font::getName()` for one of the fonts stored in `m_availableFonts`. |

## Returns
`void` – There is no return value. The function exits early if no matching font is found.

## Exceptions / Errors
- If `m_availableFonts` is empty, a warning is logged via `geode::log::warn` indicating that a font selection was attempted without any available fonts.
- If no font matching `name` is found among the available fonts, the function returns without changing the selected font and no additional warning is emitted beyond the possibility that the desired font was simply not registered.

## Examples

### Example 1: Selecting a Font by Name
```cpp
FontManager fontManager;
fontManager.setFont("OpenSans");
```
If the font `"OpenSans"` exists in `m_availableFonts`, it becomes the active font, ImGui’s default font is updated, and the temporary configuration key `"fontIndex"` is set to the index of that font.

### Example 2: Handling an Invalid Font Name
```cpp
FontManager fontManager;
fontManager.setFont("NonExistentFont");
```
When `"NonExistentFont"` does not exist, the method logs a warning (if no fonts are registered) or simply returns after checking all available fonts, leaving the previously selected font active.

## Notes
- The method relies on `Font::getName()` to match the provided `name` string with an existing font in `m_availableFonts`.
- Upon selecting a font, the method updates `ImGui::GetIO().FontDefault` to ensure ImGui uses the newly selected font immediately.
- The temporary configuration key `fontIndex` is updated via `config::setTemp`, making the new selection available for other parts of the application without committing it to persistent storage.
- No exception is thrown even if the font is not found; instead, the method quietly returns after optionally logging a warning if there are no fonts available at all.
```

# setLayoutMode

## Overview
`setLayoutMode` changes the current UI layout of the ImGui renderer to the requested `LayoutMode`. The method avoids redundant switches, respects in-flight rendering by deferring layout changes until it is safe, and reinitialises and configures the new layout before it becomes active.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `mode` | `LayoutMode` | Desired layout mode to apply. Supported values typically include `LayoutMode::Tabbed`, `LayoutMode::Panel`, and `LayoutMode::Sidebar`. |

## Returns
- **Type**: `void`  
- **Description**: This method does not return a value. It updates the renderer’s internal layout state.

## Exceptions/Errors
- No exceptions are thrown by this method.
- If called while rendering (`m_insideDraw` is `true`), the layout switch is deferred rather than applied immediately. This avoids corrupting the current frame.

## Examples

```cpp
ImGuiRenderer renderer;
// Switch to the tabbed layout before rendering begins.
renderer.setLayoutMode(LayoutMode::Tabbed);
```

```cpp
// During rendering, a layout toggle request will be queued and applied after the frame.
// This prevents replacing the layout while ImGui is drawing.
if (shouldUseSidebar) {
    renderer.setLayoutMode(LayoutMode::Sidebar);
}
```

## Notes
- If the renderer already uses the requested mode (`m_layout->getMode() == mode`), the method returns early to avoid unnecessary work.
- When `m_insideDraw` is `true`, the method stores the requested mode in `m_queuedMode` and returns, ensuring layout changes only happen once the ongoing frame finishes.
- After creating the new layout instance (e.g., `TabbedLayout`, `PanelLayout`, `SidebarLayout`), `init()` is called to set it up.
- If the GUI subsystem has already been initialised (`s_initialized` is `true`), the new layout’s visibility is synchronized with the current open/close state via `toggle(m_isOpened)`.
- The requested mode is recorded in `m_queuedMode` every time, ensuring consistent state tracking even when the change is queued.

# showPopup

# `ImGuiRenderer::showPopup`

```cpp
void ImGuiRenderer::showPopup(Popup&& popup) {
    m_popups.push_back(std::move(popup));
    refreshDisplayState();
}
```

---

## Overview

`showPopup` enqueues a new modal/pop‑up window into the ImGui overlay and immediately updates the renderer’s visibility state. It takes ownership of the provided `Popup` via move semantics, stores it internally, and then calls `refreshDisplayState()` to ensure the overlay remains visible while the pop‑up is active.

---

## Parameters

| Name  | Type      | Description                                                                                  |
|:-----:|:---------:|:---------------------------------------------------------------------------------------------|
| popup | `Popup&&` | An rvalue reference to the `Popup` instance you want to display. The function takes ownership via move. |

---

## Returns

| Type | Description                           |
|:----:|:--------------------------------------|
| `void` | This function does not return a value. |

---

## Exceptions / Errors

- **Strong exception guarantee**:  
  If `m_popups.push_back(...)` throws (e.g. due to allocation failure), the internal pop‑up list remains unmodified and no state change (including visibility refresh) occurs.
- **No other errors**:  
  Under normal operation, no additional error conditions are expected.

---

## Examples

### Example 1: Showing a simple confirmation dialog

```cpp
// Construct a Popup on the fly and show it.
// The Popup constructor takes a title and a lambda for rendering its contents.
ImGuiRenderer::getInstance().showPopup(
    Popup("Confirm Exit", []() {
        ImGui::Text("Are you sure you want to quit?");
        if (ImGui::Button("Yes")) {
            Application::getInstance()->end();
            ImGui::CloseCurrentPopup();
        }
        ImGui::SameLine();
        if (ImGui::Button("No")) {
            ImGui::CloseCurrentPopup();
        }
    })
);
```

### Example 2: Deferring popup creation and reusing a Popup object

```cpp
// Prepare a Popup in advance.
Popup settingsPopup("Settings", []() {
    ImGui::Text("Audio Volume");
    ImGui::SliderFloat("##volume", &g_audioVolume, 0.0f, 1.0f);
    if (ImGui::Button("Close")) {
        ImGui::CloseCurrentPopup();
    }
});

// Later in response to user input:
if (userPressedSettingsKey) {
    // Move the preconfigured Popup into the renderer.
    ImGuiRenderer::getInstance().showPopup(std::move(settingsPopup));
}
```

---

## Notes

- **Immediate visibility update**  
  After pushing the new popup, `showPopup` calls `refreshDisplayState()` so that the ImGui overlay is guaranteed to remain visible while any modal window is active.
  
- **Move semantics**  
  The function signature takes `Popup&&` to avoid unnecessary copies. You must pass an rvalue or explicitly `std::move` an existing `Popup` instance.
  
- **Internal storage**  
  Pop‑ups are stored in an internal container (`m_popups`), typically processed and rendered each frame in the main render loop.
  
- **Thread safety**  
  `showPopup` mutates internal state (`m_popups`). If you invoke it from multiple threads, protect calls with your own synchronization primitives.
  
- **Integration with `refreshDisplayState`**  
  See [ImGuiRenderer::refreshDisplayState](#) for details on how pop‑up presence, GUI open flags, layout requests, and debug‑only tracing pop‑ups influence overall overlay visibility.

---

*Document last updated on 2023‑10‑04.*

# showTracingPopup

```markdown
# `showTracingPopup`

## Overview
`showTracingPopup` is a helper routine that integrates with the in-game GUI to expose a per-function tracing visualization for the built-in profiler. It installs a one-time key binding (F3) that toggles the pop-up window and, when open, displays a tab for each profiled function detailing recent invocation timings and averages. This allows developers to inspect the tracing history without leaving the running application.

## Parameters
This function takes no parameters.

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value. It is intended to be invoked each frame to ensure the toggle behavior and UI rendering occur when requested.

## Exceptions / Errors
- The function does not throw exceptions explicitly. However, it assumes that `ImGui` and the profiler subsystem (`debug::Profiler`, `gui::imgui::ImGuiRenderer`, etc.) have been initialized. Calling it before those systems are ready may result in undefined behavior from the underlying libraries.

## Examples
### Example 1: Frame rendering loop
```cpp
void renderFrame() {
    // Other rendering logic...
    showTracingPopup();
    // Continue rendering other UI...
}
```
Call `showTracingPopup` every frame (e.g., near the end of your render loop) so the toggle key (F3) and the profiler UI are responsive whenever the GUI is active.

### Example 2: Conditional UI update
```cpp
void updateAndRenderUI() {
    if (gui::isVisible()) {
        showTracingPopup();
        // Render additional debug windows…
    }
}
```
Only call the function when your GUI layer is visible. This keeps the profiler window synchronized with the rest of your UI stack.

## Notes
- The key binding supporting the popup is added only once via a static lambda. Pressing F3 toggles the `isTracingPopupOpen` flag, and the ImGui renderer is prompted to refresh.
- When the profiler window is open, `ImGui::Begin` / `ImGui::End` wrap the contents. `ImGui::BeginTabBar` is used to display a tab for each path recorded by `debug::Profiler::getTimes()`.
- Each tab uses the substring after the first `)` as the display name and shows the source filename preceding that character. Timing samples are visualized with `ImGui::PlotLines`, scaled between the minimum and maximum sample in the data set.
- Average timing in microseconds (µs) is shown using `debug::Profiler::averageTimeFor(tab)` divided by `1000.f`.
- If no samples are available for a tab, a "No data available." message is shown.
- The UI relies on the global `isTracingPopupOpen` flag, so ensure this state exists in your debug/GUI subsystem.

# shutdown

# ImGuiRenderer::shutdown

## Overview
`shutdown` deinitializes the ImGui rendering subsystem for Cocos2d-x. It tears down the underlying ImGuiCocos integration and marks the renderer as uninitialized. Call this method when your application or scene no longer needs ImGui—typically at shutdown or before reinitializing ImGui in a new context.

---

## Declaration
```cpp
void ImGuiRenderer::shutdown();
```

---

## Parameters
This function does **not** accept any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters. |

---

## Returns
```cpp
void
```
This method does not return a value.

---

## Exceptions / Errors
`shutdown` is exception‑safe and does not throw. However:

- **Uninitialized state**  
  If you call `shutdown()` before an `initialize()` (or equivalent) has been performed, the internal call to `ImGuiCocos::get().destroy()` may be a no‑op or emit a debug warning, depending on build settings.
- **Thread safety**  
  This method is **not** thread‑safe. Ensure you call it from the main (render) thread or otherwise synchronize shutdown sequences yourself.

---

## Examples

### Example 1: Application-Level Shutdown
Shut down ImGuiRenderer as part of the application teardown sequence.
```cpp
#include "ImGuiRenderer.h"

void MyApp::onTerminate() {
    // Other cleanup logic...
    ImGuiRenderer::shutdown();
    // Now ImGuiRenderer is fully torn down.
}
```

### Example 2: Reloading a Scene with ImGui Reset
Ensure a clean ImGui state when unloading and reloading a scene.
```cpp
#include "ImGuiRenderer.h"

void SceneManager::reloadCurrentScene() {
    // Tear down ImGui before destroying the old scene
    ImGuiRenderer::shutdown();
    
    // Destroy/cleanup scene resources...
    unloadScene(_currentScene);
    loadScene(_currentScene);

    // Reinitialize ImGui for the new scene
    ImGuiRenderer::initialize();  // Hypothetical initialization method
}
```

---

## Notes
- **Internal mechanics**  
  Internally, this method calls:
  ```cpp
  ImGuiCocos::get().destroy();
  s_initialized = false;
  ```
  Where `s_initialized` is a static flag tracking whether ImGuiRenderer is active.
- **Idempotence**  
  Although you can invoke `shutdown()` multiple times, best practice is to match each shutdown with a prior successful initialization.
- **Resource cleanup**  
  All GPU resources, textures, and platform bindings created by the ImGuiCocos layer are released by the `destroy()` call.
- **Reinitialization**  
  After shutdown, you can safely call your initialization routine again to bring ImGuiRenderer back to a usable state.

# toggle

```markdown
# `ImGuiRenderer::toggle`

## Overview
`toggle` flips the visibility state of the ImGui overlay within the Cocos2d integration. It inverts the internal `m_isOpened` flag, propagates cursor visibility changes through `utils::updateCursorState`, notifies the current layout of the new state, and then recalculates the renderer’s visibility via `refreshDisplayState`. This makes it suitable for responding to user input (e.g., pressing a hotkey) that should show or hide the UI overlay while keeping internal state and cursor behavior in sync.

## Parameters
This method does not take any parameters.

| Name | Type | Description |
| :--: | :--: | :----------: |
| — | — | — |

## Returns

| Type | Description |
| :--: | :----------: |
| `void` | Updates internal renderer state; no value is returned. |

## Exceptions / Errors
No exceptions are thrown. The method only toggles internal state and calls helper routines (`updateCursorState`, `Layout::toggle`, `refreshDisplayState`), all of which are expected to be exception-safe.

## Examples

### Example 1: Responding to a hotkey to show/hide the UI
```cpp
void InputHandler::onKeyPressed(EventKeyboard::KeyCode keyCode, Event* event) {
    if (keyCode == EventKeyboard::KeyCode::KEY_F1) {
        ImGuiRenderer::getInstance().toggle();
    }
}
```
Pressing F1 flips the open state, updates cursor handling, informs the layout, and ensures visibility is recalculated immediately.

### Example 2: Synchronizing multiple UI widgets
```cpp
void DebugConsole::onShowHideButtonClicked() {
    ImGuiRenderer& renderer = ImGuiRenderer::getInstance();
    renderer.toggle();
    // Additional widgets that depend on renderer visibility can react here
    updateConsoleWidgets(renderer.isOpened());
}
```
This allows UI buttons or other controls to toggle the same overlay state without manually calling each individual helper.

## Notes
- Uses `m_isOpened` as the master flag for whether the overlay is considered open.
- `utils::updateCursorState` keeps the cursor in the appropriate mode when the overlay opens/closes.
- Calls `m_layout->toggle(m_isOpened)` to let the active layout react to visibility changes.
- Invokes `refreshDisplayState()` to apply final visibility decisions based on layout requests, popups, and other internal flags.
- Safe to call from any place that controls whether the ImGui overlay should be visible (e.g., input handlers, UI controls, game logic updates).
- No parameters or return values; entirely relies on internal member state.
```

# updateTabs

# `updateTabs`

Reinitializes and recreates all tabs in the ImGui-based renderer’s layout. This function delegates to the underlying layout manager’s `init()` method (if one is present), ensuring that any changes to the tab configuration (additions, removals, or ordering) are applied before the next frame is rendered.

---

## Overview

The `updateTabs` method is part of the `ImGuiRenderer` class. Calling this function causes the renderer to re-create all tabs by calling the `init()` routine on its internal layout manager (`m_layout`). This is useful any time the set of visible tabs or their ordering has changed, and you want to apply those changes immediately.

---

## Declaration

```cpp
// ImGuiRenderer.h

class ImGuiRenderer {
public:
    /// Reinitializes the tab layout by calling init() on the layout manager.
    void updateTabs();
    
private:
    std::unique_ptr<LayoutManager> m_layout;
};
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type | Description |
| ---- | ----------- |
| `void` | This function does not return a value. |

---

## Exceptions / Errors

| Exception Type | Condition | Description |
| -------------- | --------- | ----------- |
| Any exception thrown by `m_layout->init()` | If the layout manager’s `init()` method encounters an error (e.g., invalid configuration, out‑of‑memory, etc.) | These exceptions will propagate directly to the caller of `updateTabs()`, as they are **not** caught within this method. |

> **Note:** If `m_layout` is a null pointer, this call is simply skipped. No exception is thrown in that case.

---

## Usage Examples

### Example 1: Basic Tab Refresh After Configuration Change

```cpp
#include "ImGuiRenderer.h"

// Assume renderer is already constructed and has a valid layout manager.
ImGuiRenderer renderer;

// ... some code that modifies the tab configuration:
renderer.getLayoutManager()->addTab("NewTab", []() {
    ImGui::Text("This is a newly added tab!");
});

// Immediately update tabs so the new tab appears on the next frame:
renderer.updateTabs();
```

### Example 2: Dynamically Reloading Tabs on User Input

```cpp
#include "ImGuiRenderer.h"

// Function to handle a key event that reloads the entire UI layout.
void onKeyPress(int key, ImGuiRenderer& renderer) {
    if (key == IMGUI_KEY_R) {
        // The layout manager reads from disk or network to rebuild its tab list.
        renderer.getLayoutManager()->loadFromConfigurationFile("tabs.json");

        // Re-create all tabs in the ImGui UI
        renderer.updateTabs();
    }
}

// In your main loop:
ImGuiRenderer renderer;
while (appIsRunning) {
    int key = pollKey();
    onKeyPress(key, renderer);

    renderer.beginFrame();
    renderer.render();    // Renders tabs and other UI elements.
    renderer.endFrame();
}
```

---

## Notes

- **Thread Safety**:  
  `updateTabs()` is **not** thread-safe. Always call it on the main GUI thread (the same thread on which you call other ImGui functions).

- **Layout Reinitialization**:  
  Internally, calling `init()` on the layout manager typically clears any existing tab data structures and rebuilds them from scratch. Any state you maintained in the old tabs (e.g., scroll positions, selection indexes) may be lost unless you explicitly preserve and restore it.

- **Performance Consideration**:  
  Recreating tabs can be a moderately expensive operation if you have a large number of tabs or complex tab contents. Only call `updateTabs()` when the tab set has actually changed to avoid unnecessary work each frame.

- **Null‐check Behavior**:  
  If `m_layout` is null, `updateTabs()` does nothing. Ensure your `ImGuiRenderer` is properly initialized with a valid layout manager before relying on this function.

---

*End of documentation for `ImGuiRenderer::updateTabs()`.*

# visitComponent

```markdown
# `ImGuiRenderer::visitComponent`

## Overview
The `visitComponent` method integrates a UI component into the ImGui rendering pipeline. It performs two main steps in sequence:

1. **Update** – Calls the component’s `onUpdate()` method to bring its internal state up to date (e.g., handling input, animations, or data changes).  
2. **Render/Style** – Delegates the actual rendering or styling to the current theme by invoking `m_theme->visit(component)`.

This ensures that each component is both up‑to‑date and rendered consistently according to the active theme.

---

## Function Signature
```cpp
// ImGuiRenderer.h
class ImGuiRenderer {
public:
    // ...
    void visitComponent(Component* component) const;
    // ...
};
```

---

## Parameters

| Parameter   | Type         | Description                                                                 |
|-------------|--------------|-----------------------------------------------------------------------------|
| component   | `Component*` | Pointer to the UI component to update and render. Must not be `nullptr`.     |

---

## Return Value
```cpp
void
```
This function does **not** return any value. If the renderer’s theme (`m_theme`) is not set, the method returns immediately without side effects.

---

## Exceptions / Errors

- **Preconditions**  
  - `m_theme` must be non‑null in order to render/stylize the component.  
  - `component` must not be `nullptr`; passing a null pointer results in undefined behavior (likely a segmentation fault).

- **Exception Safety**  
  - The function itself does not throw, but the calls to `component->onUpdate()` or `m_theme->visit(...)` **may** throw if their implementations are exception‑safe or explicitly throw.

---

## Usage Examples

### Example 1: Basic Usage with Default Theme
```cpp
#include "ImGuiRenderer.h"
#include "ButtonComponent.h"
#include "DefaultTheme.h"

int main() {
    // 1. Instantiate renderer and set a default theme.
    ImGuiRenderer renderer;
    auto theme = std::make_shared<DefaultTheme>();
    renderer.setTheme(theme);

    // 2. Create a button component.
    auto* button = new ButtonComponent("Click Me!");

    // 3. In the render loop, update & render the button.
    while (ImGui::Begin("Demo Window")) {
        renderer.visitComponent(button);
        ImGui::End();
    }

    delete button;
    return 0;
}
```

### Example 2: Rendering Multiple Components with a Custom Theme
```cpp
#include "ImGuiRenderer.h"
#include "SliderComponent.h"
#include "CheckboxComponent.h"
#include "MyCustomTheme.h"

void renderSettings(ImGuiRenderer& renderer) {
    SliderComponent volume("Volume", 0.0f, 1.0f);
    CheckboxComponent fullscreen("Fullscreen");

    renderer.visitComponent(&volume);
    renderer.visitComponent(&fullscreen);
}

int main() {
    ImGuiRenderer renderer;
    auto customTheme = std::make_shared<MyCustomTheme>();
    renderer.setTheme(customTheme);

    // Main application loop
    while (applicationIsRunning()) {
        ImGui::NewFrame();
        renderSettings(renderer);
        ImGui::Render();
    }
    return 0;
}
```

---

## Notes

- **Theme Attachment**  
  Always call `setTheme(...)` on your `ImGuiRenderer` before invoking `visitComponent` to avoid no‑ops.
  
- **Component Lifecycle**  
  Ensure the `Component*` remains valid throughout the render call. Deleting or reusing the pointer prematurely leads to undefined behavior.

- **Update vs. Render**  
  `component->onUpdate()` is intended for state changes (input handling, animations) and runs **before** any theming or drawing.

- **Thread Safety**  
  ImGui itself is generally not thread‑safe. Call `visitComponent` from your main (GUI) thread or guard it with appropriate synchronization.

- **Extensibility**  
  You can subclass `Theme` and override its `visit(Component*)` overloads to implement custom rendering rules for different component types.

---
*Documentation generated on [YYYY‑MM‑DD]*
```