# getSelectedTab

# `CocosRenderer::getSelectedTab`

Retrieves the title of the currently selected tab in the popup menu, if one is active and the index is valid. Otherwise, returns an empty string.

---

## Overview

`getSelectedTab` checks whether the popup menu (`m_popup`) is open, reads the configured current-tab index, validates it against the available tabs, and then returns the title of that tab. If no popup is open or the index is out of range, it returns an empty string.

---

## Prototype

```cpp
std::string_view CocosRenderer::getSelectedTab() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Return Value

| Type             | Description                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `std::string_view` | A view into the title of the currently selected tab, or an empty string view on failure. |

- **Empty string view** is returned if:
  - The popup menu is not active (`m_popup == false`).
  - The stored tab index is out of bounds (negative or ≥ number of tabs).

---

## Exceptions / Error Handling

This function does **not** throw exceptions. All invalid or error conditions are handled internally by returning an empty string view.

---

## Usage Examples

### Example 1: Basic Retrieval

```cpp
CocosRenderer renderer;
// ... somewhere earlier, popup was opened and tabs were populated ...
std::string_view title = renderer.getSelectedTab();
if (title.empty()) {
    std::cout << "No tab is currently selected or popup is closed.\n";
} else {
    std::cout << "Current tab title: " << title << "\n";
}
```

### Example 2: Integrating with a UI Loop

```cpp
void updateUI(CocosRenderer& renderer) {
    // Poll the selected tab each frame
    std::string_view selected = renderer.getSelectedTab();
    if (!selected.empty()) {
        // Highlight the corresponding UI element
        highlightTabInUI(selected);
    } else {
        // Fallback behavior if no valid tab is selected
        showDefaultPanel();
    }
}
```

---

## Notes

- **Lifetime**: The returned `std::string_view` refers directly to the memory owned by the tab object (`tabs[idx].getTitle()`). Ensure the underlying tab list (and its titles) remain alive and unchanged while using the view.
- **Configuration Key**: This method uses `config::get<int>("menu.current_tab", 0)` to fetch the index. The default index is `0` if the key is not set or cannot be converted.
- **Bounds Checking**: Negative indices or indices beyond the current tab count produce an empty result, preventing out‑of‑range access.
- **Popup State**: If `m_popup` is `false`, no tab title will be returned, reflecting that the menu is not currently open.

# init

# CocosRenderer::init

## Overview

`CocosRenderer::init` verifies that a bitmap font matching the current localization’s required glyph ranges is available. If no suitable font is found for the selected language, it logs a warning and falls back to the default language (English). This ensures that all UI text can be rendered correctly even when a localized bitmap font is missing.

---

## Declaration

```cpp
namespace geode {
    class CocosRenderer {
    public:
        /**
         * Checks for the existence of a bitmap font for the current i18n language.
         * If it is missing, logs a warning and resets the language to the default (English).
         */
        void init();
    };
}
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **Does not throw** any C++ exceptions.
- If the bitmap font for the current language is missing, it issues a warning via `geode::log::warn` and performs a fallback to the default language.

---

## Examples

### Example 1: Basic Renderer Initialization

```cpp
#include <Geode/loader/CocosRenderer.hpp>

int main() {
    geode::CocosRenderer renderer;
    // Ensure that the proper bitmap font is loaded or fallback to English
    renderer.init();

    // Proceed with the rest of your application…
    return 0;
}
```

### Example 2: Custom Language Selection Before Initialization

```cpp
#include <Geode/utils/i18n.hpp>
#include <Geode/loader/CocosRenderer.hpp>

void Application::start() {
    // Attempt to switch to French
    i18n::setLanguage("fr");

    // Initialize the renderer; if French font is missing, it will fallback to English
    geode::CocosRenderer::get()->init();

    // Continue with scene loading, UI creation, etc.
    this->loadMainMenuScene();
}
```

---

## Notes

- **i18n Integration**  
  - Uses `i18n::hasBitmapFont(i18n::getRequiredGlyphRangesString())` to check font availability.  
  - On failure, resets language via `i18n::setLanguage(i18n::DEFAULT_LANGUAGE)`.
- **Configuration Persistence**  
  - Updates persistent config key `"language"` using `config::set<std::string_view>("language", i18n::DEFAULT_LANGUAGE)`.
- **Logging**  
  - Emits a warning with `geode::log::warn` if fallback occurs.
- **Default Language Constant**  
  - `i18n::DEFAULT_LANGUAGE` is typically set to `"en"`.
- **Usage Recommendation**  
  - Call `init()` early in the application or engine startup—**before** creating any UI components that depend on bitmap fonts—to avoid missing‐glyph rendering issues.

# isPartOfPopup

# `CocosRenderer::isPartOfPopup`

---

## Overview

The `isPartOfPopup` method determines whether a given Cocos2d-x node (`CCNode`) is part of the current popup hierarchy managed by the `CocosRenderer`. In other words, it checks if the supplied node is a descendant of the active popup root node (`m_popup`). If there is no active popup, the method immediately returns `false`.

---

## Method Signature

```cpp
bool CocosRenderer::isPartOfPopup(cocos2d::CCNode* node) const;
```

---

## Parameters

| Name   | Type                      | Description                                                                                  |
|--------|---------------------------|----------------------------------------------------------------------------------------------|
| `node` | `cocos2d::CCNode*`        | A pointer to the node to test for membership in the active popup. May be `nullptr`.         |

---

## Returns

| Type   | Description                                                                                                      |
|--------|------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if there is an active popup (`m_popup != nullptr`) and the provided `node` is a descendant of `m_popup`;  |
|        | otherwise, `false`.                                                                                              |

---

## Exceptions / Errors

This method does **not** throw C++ exceptions. However, be mindful of:

- **Null Root Popup (`m_popup`)**  
  If no popup is active (i.e., `m_popup == nullptr`), the method simply returns `false`.

- **Null `node` pointer**  
  If `node` is `nullptr`, the underlying call to `isAncestorOf` (on the popup) may vary in behavior depending on its implementation. It's best practice to check for `nullptr` before calling:
  ```cpp
  if (someNode == nullptr) {
      // Handle null node case explicitly.
  }
  ```

---

## Examples

Below are two practical usage scenarios illustrating how to use `isPartOfPopup` in a typical Cocos2d-x project.

---

### Example 1: Checking a Button Inside a Popup Menu

```cpp
// Assume CocosRenderer has already created and displayed a popup menu
// and stored its root in m_popup.

auto myButton = popupMenu->getChildByName<cocos2d::CCMenuItemImage*>("play_button");

// Check if 'myButton' belongs to the currently active popup
if (renderer.isPartOfPopup(myButton)) {
    CCLOG("The play button is part of the active popup.");
} else {
    CCLOG("The play button is NOT part of the active popup.");
}
```

**Explanation:**  
This snippet retrieves a button named `"play_button"` from the popup menu and uses `isPartOfPopup` to confirm that the button is indeed part of the active popup hierarchy.

---

### Example 2: Validating Touch Events Against the Popup

```cpp
bool CocosRenderer::ccTouchBegan(CCTouch* touch, CCEvent* event) {
    // Convert the touch location to a node in the scene
    auto touchLocation = touch->getLocation();
    cocos2d::CCNode* targetNode = this->getScene()->getChildAtPoint(touchLocation);

    // If the user touches outside of the popup, dismiss the popup
    if (!isPartOfPopup(targetNode)) {
        dismissCurrentPopup();
        return false; // propagate the touch further if needed
    }

    // Otherwise, consume the touch inside the popup
    return true;
}
```

**Explanation:**  
When handling touch events, this code checks whether the user tapped on a node that belongs to the active popup. If not, it dismisses the popup.

---

## Notes

1. **Underlying Implementation**  
   The method relies on Cocos2d-x’s `CCNode::isAncestorOf` to perform the descendant check:
   ```cpp
   // Implementation snippet
   bool CocosRenderer::isPartOfPopup(cocos2d::CCNode* node) const {
       if (!m_popup) return false;
       return m_popup->isAncestorOf(node);
   }
   ```

2. **Performance Consideration**  
   - `isAncestorOf` traverses up the node hierarchy, which is generally an O(depth) operation. In deeply nested scenes, avoid calling this in tight loops or per-frame updates unless necessary.

3. **Null Checks**  
   - Always verify that pointers (both `m_popup` and `node`) are non-null in your own code logic if you need to handle those cases explicitly (e.g., logging, fallback behaviors).

4. **Thread Safety**  
   - Cocos2d-x scene graph manipulations (including queries like `isAncestorOf`) are not thread-safe. Ensure calls to `isPartOfPopup` happen on the main thread where the director/scene graph lives.

---

*End of Documentation*

# isToggled

```markdown
# CocosRenderer::isToggled

```cpp
bool CocosRenderer::isToggled() const;
```

---

## Overview

The `isToggled` method is a simple query function in the `CocosRenderer` class that indicates whether a popup UI component is currently active (toggled on). Internally, it checks whether the private member pointer `m_popup` is non-null to determine the popup’s state.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| `bool`      | `true` if a popup is currently active (i.e. `m_popup != nullptr`), otherwise `false`. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions. It performs a single, safe pointer comparison.

---

## Examples

### Example 1 – Conditional Rendering Based on Popup State

```cpp
// Assume renderer is a valid CocosRenderer instance
if (renderer.isToggled()) {
    // A popup is active—skip drawing the main scene or draw behind the popup
    renderer.drawDimmedBackground();
    renderer.drawPopup();
} else {
    // No popup is active—draw the full scene
    renderer.drawScene();
}
```

### Example 2 – Toggling a Popup on User Input

```cpp
// Toggle the popup when the user presses the 'P' key
void onKeyPress(char key, CocosRenderer& renderer) {
    if (key == 'P') {
        if (renderer.isToggled()) {
            renderer.hidePopup();
        } else {
            renderer.showPopup("Settings", popupWidth, popupHeight);
        }
    }
}
```

---

## Notes

- **Const correctness**: The method is marked `const`, guaranteeing that calling it does not modify the state of the `CocosRenderer` object.
- **Implementation detail**: It simply checks whether `m_popup` is a valid (non-null) pointer. No additional logic or state mutation occurs.
- **C++11 (or later)**: Uses `nullptr` for pointer comparison, ensuring clarity over legacy `NULL`.
- **Thread safety**: If `CocosRenderer` is accessed concurrently from multiple threads, ensure proper synchronization around popup creation/destruction to avoid race conditions when calling `isToggled()`.
```

# queueAfterDrawing

```markdown
# `CocosRenderer::queueAfterDrawing`

---

## Overview

The `queueAfterDrawing` method provides a hook for scheduling a callback to be executed immediately after the renderer completes its drawing operations. In its current implementation, the callback is invoked synchronously at the point of the call. This mechanism is typically used for post-render tasks such as cleanup, state-resetting, or enqueuing further rendering work.

---

## Function Signature

```cpp
void CocosRenderer::queueAfterDrawing(Function<void()>&& func);
```

---

## Parameters

| Name  | Type                       | Description                                                                                   |
|-------|----------------------------|-----------------------------------------------------------------------------------------------|
| `func`| `Function<void()>&&`       | A callable object (lambda, `std::function`, or similar) that accepts no arguments and returns nothing. This function will be executed immediately after the current drawing pass. |

---

## Returns

| Type | Description                                            |
|------|--------------------------------------------------------|
| `void` | This method does not return a value.                  |

---

## Exceptions / Errors

- **Exceptions thrown by the callback**  
  Any exception thrown within the user-supplied `func` will propagate up the call stack unless caught inside the callback itself.  
- **Invalid functor state**  
  Passing in an empty or moved-from `Function<void()>` may result in undefined behavior when invoked. It is the caller’s responsibility to ensure the functor is valid.

---

## Usage Examples

### Example 1: Simple Logging After Draw

```cpp
#include "CocosRenderer.h"
#include <iostream>

void renderScene(CocosRenderer& renderer) {
    // ... perform drawing operations ...

    // Queue a log message immediately after drawing
    renderer.queueAfterDrawing([]() {
        std::cout << "[PostDraw] Scene rendering complete." << std::endl;
    });
}

// Somewhere in application loop:
CocosRenderer renderer;
renderScene(renderer);
```

### Example 2: Resetting a Temporary State

```cpp
#include "CocosRenderer.h"
#include <vector>

void drawCustomShapes(CocosRenderer& renderer, std::vector<int>& tempData) {
    // Use tempData to generate draw calls
    // ... drawing code ...

    // Clear temporary buffer after drawing
    renderer.queueAfterDrawing([&tempData]() {
        tempData.clear();
    });
}

// Usage in code:
std::vector<int> scratch;
CocosRenderer renderer;
// populate scratch...
drawCustomShapes(renderer, scratch);
// After drawing, scratch will be automatically cleared.
```

---

## Notes

1. **Synchronous Invocation**  
   The current implementation directly calls `func()` (i.e., `func();`) within `queueAfterDrawing`. As a result, there is no actual queuing or deferred scheduling—execution is immediate. Future engine updates may alter this behavior to defer work to a dedicated post-render queue or a separate thread.

2. **Thread Context**  
   Since this method invokes the callback immediately on the calling thread, ensure that any renderer state accessed or modified within `func` is safe to use at that moment. If you need true asynchronous or thread-safe post-processing, you should implement your own queuing mechanism on top of this hook.

3. **Function Object Lifetime**  
   The method takes an rvalue reference (`&&`), which means you must pass a temporary or explicitly `std::move` an existing `Function<void()>`. Do **not** reuse the moved-from functor after invoking `queueAfterDrawing`.

4. **Error Handling**  
   To prevent exceptions from unwinding through rendering logic, wrap your callback body in a `try/catch` block if the posted function could throw:

   ```cpp
   renderer.queueAfterDrawing([]() {
       try {
           // risky operations
       } catch (const std::exception& e) {
           // handle or log
       }
   });
   ```

---

*End of Documentation for `CocosRenderer::queueAfterDrawing`*
```

# refreshPage

# CocosRenderer::refreshPage

```cpp
void CocosRenderer::refreshPage() const;
```

---

## Overview

The `refreshPage` method of **CocosRenderer** acts as a thin wrapper that delegates a page‑refresh request to an active popup (if one exists). In UI‑driven applications—such as those built on Cocos2d-x—calling this function ensures that the popup’s content is re‑rendered to reflect any recent data or layout changes.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| –    | –    | –           |

---

## Returns

| Return Type | Description                |
|-------------|----------------------------|
| `void`      | No return value; it is a no‑op if no popup is set. |

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by `CocosRenderer::refreshPage()` itself.
- If the underlying popup’s `refreshPage()` throws (e.g., due to resource loading failures), that exception will propagate to the caller.
- **Safety check**: Internally, the method tests `if (m_popup)` before calling into the popup, preventing null‑pointer dereferences.

---

## Examples

### Example 1: Refreshing a popup after updating the data model

```cpp
// Assume cocosRenderer is a valid, initialized pointer to CocosRenderer.
// After modifying the game’s high-score table, force the popup UI to re-render.
gameData.updateHighScores(newScores);
cocosRenderer->refreshPage();
// The popup will now display the updated high-score list.
```

### Example 2: Invoking refreshPage in an event callback

```cpp
void SettingsScene::onThemeChanged(const std::string& newTheme)
{
    // Apply the new theme to all UI elements,
    // then refresh the active popup to reflect the change immediately.
    m_renderer->applyTheme(newTheme);
    m_renderer->refreshPage();
}
```

### Example 3: Safe no‑op when no popup is active

```cpp
// If no popup has been created (m_popup == nullptr),
// refreshPage() simply returns without side effects.
CocosRenderer rendererWithoutPopup;
rendererWithoutPopup.refreshPage(); // Safe call – nothing happens.
```

---

## Notes

- **Const‑correctness**  
  Declared as `const`, this method does not modify any member variable of `CocosRenderer` itself.
  
- **Delegation**  
  All actual rendering logic lives inside the popup’s own `refreshPage()` implementation. This function merely forwards the call if a popup instance is present.
  
- **No‑Op Behavior**  
  A null check on `m_popup` guarantees that calling `refreshPage()` when no popup exists will be silently ignored.
  
- **Threading**  
  For most Cocos2d-x renderers, UI updates must occur on the main (render) thread. Ensure `refreshPage()` is invoked from the correct thread context to avoid race conditions.
  
- **Subclassing**  
  If you derive from `CocosRenderer`, you may override `refreshPage()` to invalidate additional layers or log diagnostic information—just remember to call the base implementation to preserve popup‑refresh behavior:

  ```cpp
  void MyRenderer::refreshPage() const
  {
      // Custom pre-refresh logic...
      CocosRenderer::refreshPage();
      // Custom post-refresh logic...
  }
  ```
---

*End of documentation for `CocosRenderer::refreshPage()`*

# showPopup

# `CocosRenderer::showPopup`

```cpp
void CocosRenderer::showPopup(eclipse::Popup&& popup);
```

---

## Overview

`showPopup` is a convenience method in `CocosRenderer` that takes ownership of a configured `eclipse::Popup` object, wraps it in a `ModalPopup`, displays it on screen, and retains a reference to it for the lifetime of the renderer. This allows you to present custom modals (alerts, confirmation dialogs, etc.) seamlessly within the Cocos2d-x rendering framework.

---

## Parameters

| Name    | Type                   | Description                                                                                                                                                 |
|:--------|:-----------------------|:------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `popup` | `eclipse::Popup&&`     | An rvalue reference to a fully configured `eclipse::Popup` instance. Ownership is transferred into the renderer; after calling this method, the caller must not use the original `popup`. |

---

## Returns

| Return Type | Description                     |
|:------------|:--------------------------------|
| `void`      | This method does not return a value. It performs side effects (creating and showing the popup). |

---

## Exceptions / Errors

- **Allocation Failures**: If memory allocation fails during `ModalPopup::create()`, a `std::bad_alloc` exception may be thrown.
- **Popup Creation Errors**: Any exceptions thrown by `ModalPopup::create(...)` or `modal->show()` (e.g., invalid configuration in `popup`) will propagate unless caught by the caller or a higher-level exception handler.
- **Note**: This method does **not** perform its own exception handling; callers should ensure that the `eclipse::Popup` is valid and be prepared to catch exceptions if needed.

---

## Examples

### Example 1: Simple Alert Dialog

```cpp
#include "CocosRenderer.h"
#include "eclipse/Popup.h"

void showSimpleAlert(CocosRenderer* renderer)
{
    // Build a basic popup with title, message, and an OK button
    eclipse::Popup popup;
    popup.setTitle("Network Error");
    popup.setMessage("Unable to connect to the server.\nPlease try again later.");
    popup.addButton("OK", []() {
        // OK button callback (optional)
        cocos2d::log("User acknowledged the network error.");
    });

    // Display the popup
    renderer->showPopup(std::move(popup));
}
```

### Example 2: Confirmation Dialog with Custom Callbacks

```cpp
#include "CocosRenderer.h"
#include "eclipse/PopupBuilder.h"

void showDeletionConfirmation(CocosRenderer* renderer, const std::function<void()>& onConfirm)
{
    // Use PopupBuilder for a fluent API
    eclipse::Popup deletePopup = eclipse::PopupBuilder()
        .setTitle("Delete Item")
        .setMessage("Are you sure you want to delete this item? This action cannot be undone.")
        .addButton("Cancel", []() {
            cocos2d::log("Deletion cancelled.");
        })
        .addButton("Delete", onConfirm)
        .build();

    // Hand over the newly built popup to the renderer
    renderer->showPopup(std::move(deletePopup));
}
```

---

## Notes

- **Ownership Transfer**: Passing `eclipse::Popup` as an rvalue (`std::move(popup)`) ensures that all internal resources are transferred into the `ModalPopup` instance without additional copies.
- **Lifecycle Management**:  
  The created `ModalPopup` is stored in the `m_extraPopups` container. This prevents premature deallocation and ensures the popup remains visible and responsive until explicitly dismissed or until the renderer is destroyed.
- **Threading**:  
  This method should be invoked on the main (UI) thread of the Cocos2d-x engine. Calling it from a background thread may lead to race conditions or rendering glitches.
- **Customization**:  
  All styling (fonts, colors, animations) must be configured on the `eclipse::Popup` before passing it to `showPopup`. Once moved, the original `popup` object is in a valid but unspecified state.
- **Cleanup**:  
  Popups stored in `m_extraPopups` are typically cleaned up when they are dismissed (either by user action or programmatically). Ensure that any custom cleanup logic (e.g., releasing resources in callbacks) is handled in the popup’s button callbacks or dismissal handlers.

---

*End of documentation for `CocosRenderer::showPopup`.*

# shutdown

# `CocosRenderer::shutdown`

Gracefully shuts down the Cocos rendering subsystem by delegating to the internal shutdown routine with a non‑forcible stop.

---

## Overview

The parameterless `shutdown()` method is a convenience wrapper that invokes the internal shutdown implementation using a “graceful” approach (i.e. non‑forcible). Use this to cleanly tear down the renderer, flush pending commands, and release all graphics resources in a controlled manner. This is typically called during application exit or when switching rendering contexts.

---

## Declaration

```cpp
namespace cocos2d {
class CocosRenderer {
public:
    /**
     * Gracefully shutdown the renderer.
     */
    void shutdown();
    // ...
private:
    void shutdown(bool forceImmediate);
};
}
```

---

## Parameters

This overload takes **no parameters**. It internally calls the private `shutdown(bool forceImmediate)` method with `forceImmediate = false`.

| Parameter | Type | Description |
|-----------|:----:|-------------|
| —         | —    | —           |

---

## Returns

| Type | Description                               |
|------|-------------------------------------------|
| void | This function does not return a value.    |

---

## Exceptions / Error Handling

- **No exceptions** are thrown directly by this overload.
- Errors or failures occurring during the internal shutdown procedure (e.g., GPU resource release failures) should be handled or logged by the private `shutdown(bool)` implementation.
- If the underlying graphics API or driver encounters a fatal error, it may log errors to the engine’s diagnostic output but will not propagate exceptions through this interface.

---

## Examples

### Example 1: Basic Renderer Shutdown at Application Exit

```cpp
#include "CocosRenderer.h"

int main() {
    // Initialize your application and renderer here...
    cocos2d::CocosRenderer renderer;
    renderer.initialize();

    // ... run your game loop or rendering tasks ...

    // Gracefully shut down when done:
    renderer.shutdown();  // Calls shutdown(false) internally

    return 0;
}
```

### Example 2: Switching Rendering Contexts

```cpp
void onGraphicsContextReset() {
    static cocos2d::CocosRenderer renderer;

    // Tear down the current renderer before recreating:
    renderer.shutdown();

    // Re-initialize or switch to a new context:
    renderer.initialize(/* new context parameters */);
    
    // Continue with rendering setup...
}
```

---

## Notes

1. **Delegation to Private Overload**  
   The public `shutdown()` simply delegates to `shutdown(false)`, meaning it will attempt a graceful teardown rather than an immediate abort.  
2. **Force‑Immediate Shutdown**  
   If you require an immediate, forceful cleanup (skipping certain safety checks or flushes), use the private `shutdown(bool forceImmediate)` API with `forceImmediate = true`.  
3. **Resource Lifetime**  
   Ensure that no rendering commands are in flight and that all user code has finished interacting with the renderer before invoking `shutdown()`. Failing to do so may lead to undefined behavior or driver errors.  
4. **Threading Considerations**  
   Call this function on the same thread that performed initialization (usually the main or rendering thread). Invoking from a different thread may cause race conditions in resource deallocation.

---

*Document generated on – YYYY‑MM‑DD*

# shutdown

```markdown
# CocosRenderer::shutdown

```cpp
void CocosRenderer::shutdown(bool noCleanup);
```

---

## Overview

The `shutdown` method gracefully tears down any active popup UI elements managed by the `CocosRenderer`. It handles two main responsibilities:

1. **Saving configuration** (if required).  
2. **Removing popups** (both extra popups and the main popup) from the scene graph and cleaning up their resources.  
3. **Updating the cursor state** to reflect whether any popup remains active.

This method is typically called when the renderer is being closed, when the user explicitly closes a popup window, or right before application exit to ensure proper cleanup and state persistence.

---

## Parameters

| Name         | Type    | Description                                                                                                                                      |
|:-------------|:--------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `noCleanup`  | `bool`  | If `true`, only the configuration is saved and the main popup is _not_ removed; extra popups are still cleaned up.                              |
|              |         | If `false`, the main popup is removed from the scene and cleaned up along with any extra popups.                                                 |

---

## Returns

| Return Type | Description           |
|:------------|:----------------------|
| `void`      | This function returns nothing. |

---

## Exceptions / Errors

This method does **not** throw any exceptions. Internally it performs pointer checks and calls engine‑provided cleanup routines, all of which are exception‑safe.

---

## Examples

### Example 1 – Normal Shutdown (remove main popup and extra popups)

```cpp
// Suppose the user pressed the 'Escape' key to close the settings popup
// and we want to fully remove it from the scene.
renderer.shutdown(false);

// At this point:
// - config::save() is NOT called.
// - All extra popups and the main popup are removed and cleaned up.
// - The cursor state is updated according to isToggled() (should be false).
```

### Example 2 – Save Configuration Only (keep main popup open)

```cpp
// The user closed the popup via window frame (user clicked the 'X'),
// but the hotkey logic did not fire. We still want to persist settings changes
// without destroying the popup instance (it may be reused).
renderer.shutdown(true);

// At this point:
// - config::save() is invoked to persist current settings.
// - All extra popups are removed and cleaned up.
// - The main popup remains attached (no cleanup).
// - Cursor state is updated if a main popup still exists.
```

### Example 3 – Application Exit Cleanup

```cpp
// On application shutdown, ensure everything is torn down properly:
void onApplicationExit(CocosRenderer &renderer) {
    // Force full cleanup of all popups before quitting:
    renderer.shutdown(false);
    // Now safe to terminate the rendering loop and free other resources.
}
```

---

## Notes

- **Extra vs. Main Popup**  
  - *Extra popups* (`m_extraPopups`) are always removed and cleaned up regardless of the `noCleanup` flag.  
  - The *main popup* (`m_popup`) is removed only when `noCleanup` is `false`.  

- **Configuration Saving**  
  - When `noCleanup == true`, a call to `config::save()` is issued **before** any cleanup. This ensures that user preferences or settings modified within a popup are persisted, even if the rest of the UI remains intact.

- **Early Exit**  
  - If there is no main popup (`m_popup == nullptr`), the method will return immediately after cleaning up extra popups and will **not** update the cursor state.

- **Cursor State Update**  
  - The final call to `utils::updateCursorState(isToggled())` ensures that mouse cursor visibility and locking behavior reflect whether any popup remains active.

- **Thread Safety**  
  - If `CocosRenderer` is accessed concurrently from multiple threads (e.g., main thread vs. UI thread), external synchronization is required around calls to `shutdown()`, popup creation, or popup destruction to avoid race conditions.

- **Const-Correctness and Exception Safety**  
  - This function is `void` and does not throw exceptions. It relies on engine‑provided cleanup calls (`removeFromParentAndCleanup`) that are themselves exception‑safe, assuming the underlying Cocos2d-x engine is configured accordingly.
```

# toggle

# CocosRenderer::toggle

```cpp
void CocosRenderer::toggle();
```

## Overview

The `toggle()` method in the `CocosRenderer` class flips the visibility state of the internal popup UI component. If a popup is already active, this call will gracefully shut down the renderer (and thus close the popup). Otherwise, it will create and display a new popup, then update the cursor state to reflect the toggled-on UI mode.

---

## Declaration

```cpp
namespace cocos2d {
class CocosRenderer {
public:
    /**
     * Toggle the popup UI on or off.  
     * - If a popup is currently shown, shuts down the renderer (closing the popup).  
     * - If no popup is active, creates, shows a new popup, and updates the cursor state.
     */
    void toggle();
    // ...
};
}
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                         |
|:-----------:|-------------------------------------|
| `void`      | This method does not return a value |

---

## Exceptions / Error Handling

- This method itself does **not** throw exceptions.
- Any errors arising during popup creation (e.g., from `Popup::create`) or during the shutdown sequence are expected to be handled internally or logged by those respective routines.
- Ensure that any resource‐deallocation errors from `shutdown()` are monitored via the engine’s diagnostic or logging facilities.

---

## Examples

### Example 1 – Toggle on Key Press

```cpp
// In your input-handling code, toggle the popup when the user presses 'P'.
void onKeyPress(char key, cocos2d::CocosRenderer& renderer) {
    if (key == 'P') {
        renderer.toggle();
    }
}

// Elsewhere in your application loop:
if (userPressedKey) {
    onKeyPress(userKey, renderer);
}
```

### Example 2 – Toolbar Button Callback

```cpp
// Suppose you have a UI button that should open/close a settings popup.
void onSettingsButtonClicked(cocos2d::CocosRenderer& renderer) {
    renderer.toggle();
}

// Wiring up the button (pseudo‑code):
settingsButton->setClickHandler(
    [&renderer]() { onSettingsButtonClicked(renderer); }
);
```

---

## Notes

- **Popup existence check**: Internally, `toggle()` tests whether `m_popup` is non-null (equivalent to `isToggled()`).  
- **Graceful shutdown**: If `m_popup` is active, `toggle()` calls `shutdown()`, which delegates to `shutdown(false)` to cleanly tear down rendering and close the popup.  
- **Popup creation**: When no popup is active, it invokes `Popup::create(Engine::get().getTabs())`, then `Popup::show()` to display the UI.  
- **Cursor management**: After showing the popup, it calls `utils::updateCursorState(isToggled())`, ensuring the mouse cursor or input mode matches the UI overlay state.  
- **Threading**: Call `toggle()` on the main/rendering thread to avoid race conditions around popup creation/destruction.  
- **See also**:  
  - [`CocosRenderer::isToggled()`](#) — Query whether a popup is currently active.  
  - [`CocosRenderer::shutdown()`](#) — Gracefully shut down the renderer (used internally by `toggle()`).

---

*Document generated on YYYY‑MM‑DD*