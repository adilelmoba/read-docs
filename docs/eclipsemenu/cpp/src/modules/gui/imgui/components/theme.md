# beginWindow

```markdown
# `Theme::beginWindow`

## Overview
`Theme::beginWindow` sets up and begins an ImGui window using the current theme settings. It configures the window to always auto-resize, disables resizing and scrollbars, applies the themed title text color, and overrides the font with the theme’s primary font before calling `ImGui::Begin` with the localized title. The method returns whether the window should continue rendering (the return value from `ImGui::Begin`), allowing callers to guard rendering of window contents.

## Parameters

| Name   | Type                     | Description |
|--------|--------------------------|-------------|
| `title` | `const std::string&`      | The identifier key for the window’s title text. The title is passed through `i18n::get` to support localization before rendering. |

## Returns
- **Type:** `bool`
- **Description:** Mirrors the return value of `ImGui::Begin`. `true` indicates that the window is open and its contents should be rendered. `false` means ImGui has marked the window as collapsed/closed, so content rendering should be skipped.

## Exceptions / Errors
- This function does not throw exceptions. It assumes a valid ImGui context is active and that the theme and font manager instances are available.
- If `ThemeManager::get()` or the `FontManager` return `nullptr`, undefined behavior may occur, so ensure the theme subsystem is initialized before calling this method.

## Examples

### Example 1: Rendering a Themed Status Window
```cpp
Theme theme;
if (theme.beginWindow("status_window_title")) {
    ImGui::Text("Connection: %s", connection.isConnected() ? "Online" : "Offline");
    ImGui::Text("Latency: %d ms", connection.getLatency());
    ImGui::End();
}
```
In this example, a status window titled via the `"status_window_title"` localization key is created using the theme colors and font. Rendering only occurs if `beginWindow` reports the window is open.

### Example 2: Themed Debug Overlay
```cpp
Theme theme;
if (theme.beginWindow("debug_overlay")) {
    ImGui::TextColored(ImVec4(1, 0, 0, 1), "Frame Time: %.2f ms", timing.frameTime());
    ImGui::Separator();
    ImGui::Text("FPS: %.1f", timing.fps());
    ImGui::End();
}
```
This debug overlay demonstrates using the themed window to display diagnostic information with consistent styling. Separator and additional widgets can be placed inside because `beginWindow` ensures the proper font and color context is active.

## Notes
- The window uses `ImGuiWindowFlags_AlwaysAutoResize` so it adjusts its size automatically based on content, `ImGuiWindowFlags_NoResize` to prevent manual resizing, and `ImGuiWindowFlags_NoScrollbar` to hide scrollbars.
- The themed title text color is applied via `ImGui::PushStyleColor` (and popped immediately after beginning the window), ensuring only the window title uses the theme’s color.
- The theme’s primary font is pushed onto the ImGui stack before calling `ImGui::Begin`, so all text in the window uses the correct typography. Since the font is not popped inside this method, ensure `ImGui::End()` or additional ImGui state pops happen in the calling scope as needed.
- Localization is handled through `i18n::get(title)`, so pass keys that exist in the localization catalog.
- Always match `ImGui::Begin`/`ImGui::End` pairs in the calling scope; this method only starts the window.
```

# button

# `Theme::button`

Renders a full-width, theme-styled button in Dear ImGui with optional “searched” text highlighting.

---

## Overview

The `Theme::button` method is a convenience wrapper around **ImGui**’s `Button()` call. It applies your application’s theme colors (via a global `ThemeManager`) for normal, hovered, and active states—and conditionally highlights the button’s text if it matches a “searched” item. Finally, it restores the ImGui style stack and returns whether the button was clicked.

---

## Declaration

```cpp
namespace YourAppNamespace {

class Theme {
public:
    /// Renders a themed, full-width button.
    /// @param text The label to display on the button.
    /// @param isSearchedFor If true, use the theme’s “searched” text color instead of the normal button text color.
    /// @return true if the button was clicked (pressed) this frame; false otherwise.
    bool button(std::string const& text, bool isSearchedFor) const;
};

} // namespace YourAppNamespace
```

---

## Parameters

| Name            | Type                         | Description                                                                                               |
|-----------------|------------------------------|-----------------------------------------------------------------------------------------------------------|
| `text`          | `const std::string&`         | The text label to display on the button.                                                                  |
| `isSearchedFor` | `bool`                       | If `true`, the button’s text color is set to the “searched” highlight color from the `ThemeManager`.     |

---

## Returns

| Type   | Description                                                                                       |
|--------|---------------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if the button was clicked (i.e., pressed) during this frame; otherwise `false`.     |

---

## Exceptions / Errors

This function does **not** throw exceptions by itself. However, it assumes:

- A valid `ThemeManager` instance is available via `ThemeManager::get()`.
- Underlying ImGui calls (`PushStyleColor`, `Button`, etc.) have been properly initialized in the application (e.g., `ImGui::NewFrame()` has been called).

---

## Usage Examples

### Example 1: Basic Themed Button

```cpp
#include "Theme.h"
#include "ThemeManager.h"

// Somewhere in your ImGui rendering loop:
void renderSettingsPanel() {
    auto& theme = ThemeManager::get()->currentTheme();
    if (theme.button("Apply Settings", /*isSearchedFor=*/false)) {
        applySettings();
    }
}
```

### Example 2: Highlighting a Searched Item

```cpp
#include "Theme.h"
#include "ThemeManager.h"

// Suppose you have a search-filtered list of items:
void renderSearchResults(const std::vector<std::string>& items, const std::string& query) {
    auto& theme = ThemeManager::get()->currentTheme();
    for (auto const& item : items) {
        bool match = !query.empty() && (item.find(query) != std::string::npos);
        // Buttons for matched items will use the "searched" text color.
        if (theme.button(item, match)) {
            selectItem(item);
        }
    }
}
```

---

## Notes & Implementation Details

1. **Full-Width Button**  
   The method calls `ImGui::PushItemWidth(-1)` to make the button span the entire available content region width.

2. **Style Color Stack Management**  
   ```cpp
   // 1 color for text, 3 colors for button states = 4 total pushes
   ImGui::PushStyleColor(ImGuiCol_Text, ...);
   ImGui::PushStyleColor(ImGuiCol_Button, ...);
   ImGui::PushStyleColor(ImGuiCol_ButtonHovered, ...);
   ImGui::PushStyleColor(ImGuiCol_ButtonActive, ...);
   // ...
   ImGui::PopStyleColor(4);
   ```
   Always ensure that the same number of `PopStyleColor()` calls match the pushes to avoid corrupting the style stack.

3. **Theme Colors Source**  
   All colors are fetched from the global `ThemeManager` singleton:
   ```cpp
   auto tm = ThemeManager::get();
   tm->getButtonForegroundColor();
   tm->getButtonBackgroundColor();
   tm->getButtonHoveredBackground();
   tm->getButtonActivatedBackground();
   tm->getSearchedColor();
   ```

4. **Zero Height Parameter**  
   Passing `0` for the height in `ImGui::Button(text, ImVec2(width, 0))` lets ImGui use the default frame height, ensuring consistency across UI elements.

5. **Const-Correctness**  
   The method is marked `const` because it does not modify the `Theme` object—it only reads colors and drives ImGui calls.

---

*End of Documentation*

# checkbox

# `Theme::checkbox`

## Overview
The `Theme::checkbox` method renders a themed checkbox UI element using ImGui, applying custom colors defined by the active `Theme`. It allows you to display a labeled checkbox that can toggle a boolean state while integrating with theme-specific colors for text, checkmarks, and the checkbox background. An optional callback is executed immediately after drawing, enabling additional rendering or side effects.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `label` | `std::string const&` | The text label displayed next to the checkbox. |
| `value` | `bool&` | Reference to the boolean state controlled by the checkbox. Clicking the checkbox will toggle this value. |
| `isSearchedFor` | `bool` | Determines whether the checkbox label should be rendered using the “searched” text color, usually to highlight matched search results. |
| `postDraw` | `FunctionRef<void()>` | Callback invoked immediately after the checkbox is drawn. This can be used to render additional overlays, tooltips, or to perform side-effects tied to the checkbox rendering. |

## Returns
| Type | Description |
| --- | --- |
| `bool` | Returns `true` if the checkbox state changed (i.e., the user toggled it), otherwise `false`. This mirrors the behavior of `ImGui::Checkbox`. |

## Exceptions/Errors
- This function does not throw C++ exceptions.
- It assumes that `ThemeManager::get()` and the `Theme` instance are valid; undefined behavior may occur if theme data is unavailable.
- The `postDraw` callback is executed unconditionally; ensure it is safe to call even if the UI interaction resulted in no change.

## Examples

### Example 1: Standard checkbox with tooltip
```cpp
bool isEnabled = false;

theme.checkbox("Enable Feature", isEnabled, false, [&]() {
    if (ImGui::IsItemHovered()) {
        ImGui::SetTooltip("Toggle to enable the feature.");
    }
});
```
This example draws a checkbox with the label “Enable Feature” and displays a tooltip when the user hovers over it. The checkbox adopts the current theme colors.

### Example 2: Highlighted checkbox in search results
```cpp
bool showAdvanced = true;
std::string filter = "advanced";

bool isSearched = filter == "advanced";

theme.checkbox("Show Advanced Options", showAdvanced, isSearched, [&]() {
    if (isSearched) {
        ImGui::SameLine();
        ImGui::TextDisabled("(match)");
    }
});
```
Here, the checkbox label uses the “searched” text color when `isSearched` is `true`, drawing extra attention as part of search result highlighting.

## Notes
- The method temporarily overrides ImGui’s text, checkmark, and frame background colors to the values provided by the active `Theme`. After drawing the checkbox, it restores the previous colors using `ImGui::PopStyleColor(3)`.
- The `postDraw` callback is executed even if the checkbox was not interacted with, making it suitable for rendering supplementary UI elements or annotations tied to the checkbox.
- Because the checkbox state is passed by reference, the caller is responsible for maintaining the toggled value beyond the scope of the call.
- The use of `FunctionRef<void()>` allows you to pass lightweight callbacks without heap allocations; ensure the lifetime of any referenced data lasts at least until the callback runs.

# checkboxWithSettings

# `Theme::checkboxWithSettings`

Renders a labeled checkbox with an attached “settings” arrow button. When the arrow is clicked, a popup window opens and your custom rendering callback is invoked to draw additional controls or options.

---

## Overview

`Theme::checkboxWithSettings` combines a standard checkbox (with optional post‐draw logic) and an inline arrow button that, when pressed, opens an ImGui popup. Inside that popup, you can render arbitrary widgets via the provided `callback`. This is ideal for exposing advanced or “power‐user” settings related to a single boolean toggle.

---

## Parameters

| Name            | Type                               | Description                                                                                                                                                   |
|:---------------:|:----------------------------------:|:--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `label`         | `std::string const&`               | The visible text label for the checkbox. Also used to generate a fallback popup ID (prefixed with “##”) if `popupId` is empty.                                 |
| `value`         | `bool&`                            | Reference to the boolean value controlled by the checkbox. Toggling the checkbox will update this variable.                                                    |
| `isSearchedFor` | `bool`                             | If `true`, the checkbox is rendered in a “highlighted” or “focused” style (e.g. to indicate a search‐match).                                                  |
| `callback`      | `FunctionRef<void()>`              | Invoked **inside** the popup when the user clicks the arrow. Implement this to render your custom settings UI (sliders, additional checkboxes, etc.).        |
| `postDraw`      | `FunctionRef<void()>`              | Invoked **immediately after** drawing the checkbox (but before the arrow button and popup logic). Useful for inline icons, tooltips, or status indicators.    |
| `popupId`       | `std::string const&`               | _(Optional)_ Explicit ImGui ID for the popup. If empty, an ID is auto‐generated from `label` (prefixed with “##”). Must be unique within the current window. |

---

## Returns

```cpp
bool
```

- **`true`** if the checkbox state (`value`) was changed (toggled) during this call.  
- **`false`** otherwise.

---

## Exceptions / Error Handling

`checkboxWithSettings` itself does not perform explicit error checks or throw exceptions. However, be aware of the following potential issues in underlying calls:

| Source                                       | Potential Issue                                                       |
|----------------------------------------------|------------------------------------------------------------------------|
| `fmt::format("##open_{}", label)`            | May throw `fmt::FormatError` if the format string is invalid.          |
| `ThemeManager::get()`                        | May throw or assert if the theme subsystem is not initialized.         |
| ImGui calls (`ArrowButton`, `OpenPopup`, etc.) | Behavior is undefined if called outside a valid ImGui frame/context.   |

---

## Examples

### Example 1: Basic Checkbox with Settings Popup

```cpp
bool enableFeature = false;
float threshold      = 0.5f;
bool useHighQuality  = true;

theme.checkboxWithSettings(
    "Enable Feature",        // label
    enableFeature,           // value
    false,                   // isSearchedFor
    [&]() {                  // callback → contents of the popup
        ImGui::Text("Advanced Settings:");
        ImGui::SliderFloat("Threshold", &threshold, 0.0f, 1.0f);
        ImGui::Checkbox("High Quality", &useHighQuality);
    },
    []() {                   // postDraw → no extra inline UI needed
        // empty
    }
);
```

### Example 2: Highlighted (Search) Checkbox with Custom Popup ID

```cpp
bool showDebugInfo      = false;
bool showFPS            = true;
bool showMemoryUsage    = false;
bool isCurrentlyFiltered = true; // e.g. matched by a search filter

theme.checkboxWithSettings(
    "Show Debug Info",     // label
    showDebugInfo,         // value
    isCurrentlyFiltered,   // isSearchedFor → render highlighted if true
    [&]() {                // callback → debug‐info options
        ImGui::Checkbox("Show FPS", &showFPS);
        ImGui::Checkbox("Show Memory Usage", &showMemoryUsage);
    },
    nullptr,               // postDraw → use default (empty) if nullptr is accepted, or use [](){}
    "debug_info_popup"     // popupId → explicit unique ID
);
```

---

## Notes

- **Popup ID Uniqueness**  
  If you omit `popupId` (pass an empty string), the method auto‐generates one using your `label` (prefixed with “##”). For repeated or dynamic labels, it’s safer to supply your own unique `popupId` to avoid ImGui ID collisions.
  
- **Sizing & Scaling**  
  The popup’s **minimum** width is set to `240 * globalScale` (via `ThemeManager::get()->getGlobalScale()`). Height is unconstrained.
  
- **Arrow Button Layout**  
  The arrow button reserves ~18% of the available content width and is right‐aligned on the same line as the checkbox.
  
- **Inline `postDraw`**  
  Use `postDraw` to append inline elements (icons, tooltips, extra text) immediately after the checkbox but before the arrow button. Pass an empty lambda if you don’t need it.
  
- **ImGui Context Requirement**  
  All ImGui calls within this method require a valid ImGui frame/context. Calling it outside of an active frame (e.g., before `ImGui::NewFrame()`) will result in undefined behavior.
  
- **Threading**  
  This method must be invoked on the main/UI thread. ImGui is not thread‐safe for most operations.  

---

*End of `Theme::checkboxWithSettings` documentation.*

# endWindow

# `Theme::endWindow`

---

## Overview

The `Theme::endWindow` method completes the styling and layout process for a themed ImGui window. It restores the font stack to its previous state and signals the end of the current ImGui window. This function is intended to be paired with `Theme::beginWindow` (or `ImGui::Begin`) to ensure that any custom font pushed onto the stack is correctly popped and that the window is properly closed.

---

## Signature

```cpp
void Theme::endWindow() const;
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                     |
|-------------|-------------------------------------------------|
| `void`      | This function does not return a value.          |

---

## Exceptions / Errors

This function does not throw exceptions. However, improper usage can lead to ImGui assertions or undefined behavior:

- **ImGui Assertion Failure**  
  If `ImGui::End()` is called without a matching `ImGui::Begin()`, ImGui will trigger an assertion.
- **Font Stack Imbalance**  
  Calling `Theme::endWindow()` more times than `Theme::beginWindow()` (or mismatched pushes/pops) may lead to a corrupted font stack.

---

## Usage Examples

### Example 1: Basic Themed Window

```cpp
// Assume 'theme' is a valid Theme instance,
// and ImGui context has been properly initialized.

theme.beginWindow("My Themed Window");
// ... place widgets here, e.g. ImGui::Text("Hello, world!");
theme.endWindow();
```

### Example 2: Themed Window with Custom Widgets

```cpp
void ShowSettingsDialog(Theme& theme)
{
    // Start a themed settings window
    theme.beginWindow("Settings");

    // Custom content
    if (ImGui::CollapsingHeader("Graphics")) {
        ImGui::Text("Resolution:");
        static int width = 1920, height = 1080;
        ImGui::SliderInt("Width", &width, 800, 3840);
        ImGui::SliderInt("Height", &height, 600, 2160);
    }

    if (ImGui::Button("Apply")) {
        // Apply settings...
    }

    // Always end the themed window
    theme.endWindow();
}
```

---

## Notes

- **Paired Calls**  
  Always ensure that each `Theme::beginWindow(...)` call is matched with a single `Theme::endWindow()`. Failure to do so causes ImGui state inconsistencies.
  
- **Font Management**  
  `Theme::beginWindow` typically pushes a custom font via `ImGui::PushFont()`. The call to `ImGui::PopFont()` in `endWindow()` restores the previous font. Do not call `ImGui::PopFont()` manually if using `Theme::endWindow()`.

- **Thread Safety**  
  ImGui is generally not thread-safe. These calls must occur on the main thread where the ImGui context is active.

- **Context Requirements**  
  Before invoking `Theme::endWindow()`, a valid ImGui frame must be in progress (i.e., after `ImGui::NewFrame()` and at least one `ImGui::Begin()` or `Theme::beginWindow()` call).

---

*End of documentation for `Theme::endWindow`.*

# handleKeybindMenu

```markdown
# `Theme::handleKeybindMenu`

## Overview
`Theme::handleKeybindMenu` is responsible for rendering and managing a contextual menu that allows users to assign or remove keybinds for a specific action. Triggered on a right-click (or Shift + left-click) on an ImGui item, it opens a popup menu that presents the appropriate action ("Add" / "Remove") based on whether the keybind already exists for the supplied identifier. This method integrates with the shared `keybinds::Manager` and ensures the UI styling is consistent while the menu is active.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `id` | `std::string_view` | Identifier of the action/item whose keybind menu is being handled. This string is used to open the popup and look up the corresponding keybind in the `keybinds::Manager`. |

## Returns
- **Type**: `void`
- **Description**: This function does not return a value. It performs UI handling directly and relies on side effects (opening popups, updating keybind state).

## Exceptions / Errors
- This function does not throw exceptions explicitly.
- Implicitly depends on ImGui operations. If ImGui context is invalid (e.g., called outside of a valid frame) the behavior is undefined but typically results in no popup being shown.

## Examples

### Example 1: Enable Keybind Context Menu for a Theme Button
```cpp
// Inside your ImGui render loop
if (ImGui::Button("Toggle Theme")) {
    // handle theme toggle
}
theme.handleKeybindMenu("theme.toggle");

// Right-clicking or Shift+left-clicking the button opens keybind menu
```

### Example 2: Attach Keybind Menu to a Slider Label
```cpp
ImGui::Text("Brightness");
ImGui::SameLine();
ImGui::SliderFloat("##brightness", &brightness, 0.0f, 1.0f);
theme.handleKeybindMenu("theme.brightness");

// Allows binding a shortcut to adjust brightness quickly
```

## Notes
- The popup identifier is formatted as `##context-menu-<id>` to guarantee uniqueness within ImGui.
- The menu is triggered by either a right mouse click or a Shift + left mouse click (`ImGui::IsItemClicked(1)` or `ImGui::IsItemClicked(0) && Shift`).
- Uses `keybinds::Manager` to query and modify the keybind state via `getKeybind` and `setKeybindState`.
- The menu shows either "Add" or "Remove" options (localized via `i18n::get`) based on whether a keybind exists and is initialized.
- While the popup is open, the text color is forced to white (`ImGuiCol_Text`, `ImVec4(1,1,1,1)`) for consistency with the theme’s appearance.
- This method should be called after the ImGui item it is associated with; otherwise, `ImGui::IsItemClicked` will not detect interactions.
```

# handleTooltip

```markdown
# `Theme::handleTooltip`

## Overview
`Theme::handleTooltip` provides a contextual tooltip for the currently hovered UI element within an ImGui-based interface. It calculates a tooltip position that respects display boundaries, adjusts for the current theme scale, and renders localized text with the theme’s foreground color while the mouse hovers over the relevant ImGui item.

## Parameters

- `text` (`const std::string&`):  
  The localization key or raw string to display inside the tooltip. If empty, the method exits without displaying anything.

## Returns
- `void`: No value is returned.

## Exceptions/Errors
- None. The method performs safe checks (e.g., skipping empty text) and relies on ImGui state; it does not throw exceptions or report errors.

## Examples

### Example 1: Displaying a tooltip for a disabled button
```cpp
if (ImGui::Button("Save")) {
    // save logic
}
Theme::getInstance().handleTooltip("tooltip.save_button");
```
When the button is hovered—even if disabled—a localized tooltip appears beside the cursor using the theme’s foreground color.

### Example 2: Showing contextual info for a checkbox
```cpp
ImGui::Checkbox("Enable Feature", &featureEnabled);
Theme::getInstance().handleTooltip("tooltip.feature_toggle");
```
As the user hovers over the checkbox label or control, a nicely positioned tooltip with translated text explains the feature.

## Notes
- The tooltip position offsets the cursor by a configurable constant padding (10 pixels) and ensures the tooltip never extends beyond the screen bounds.
- Tooltip width is scaled according to the global theme scale so that text layout remains consistent with the rest of the UI.
- Localization is handled via `i18n::get(text)`, so the provided string should be a valid localization key or already localized content.
- Tooltip coloring uses the current theme’s foreground color to maintain visual consistency.
- Tooltips are only shown when `ImGui::IsItemHovered(ImGuiHoveredFlags_AllowWhenDisabled)` returns `true`, so they also appear for disabled items if hovered.
```

# init

```markdown
# `Theme::init()`

Initializes the ImGui style parameters for a consistent application-wide theme.  
This method tweaks two key style settings—menu button placement and title alignment—to center window titles and move the menu button to the left.

---

## Overview

```cpp
void Theme::init() const;
```

The `init()` method retrieves the global ImGui style object and applies two specific style customizations:

1. **WindowMenuButtonPosition** → `ImGuiDir_Left`  
2. **WindowTitleAlign**        → `(0.5f, 0.5f)`

These settings together center the window title text both horizontally and vertically, and move the window menu button to the left side.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type | Description             |
|:-----------:|:-----------------------:|
| `void`      | No return value / side-effects only. |

---

## Exceptions / Errors

- **No ImGui Context**  
  If there is no valid ImGui context active (i.e. `ImGui::CreateContext()` has not been called), `ImGui::GetStyle()` may assert or lead to undefined behavior.  
- **Thread Safety**  
  ImGui style modifications are **not** thread-safe. Always call this from the main GUI/render thread.

---

## Examples

### Example 1: Basic Theme Initialization

Initialize your custom theme right after creating the ImGui context (typically during application startup).

```cpp
#include "imgui.h"
#include "Theme.h"

int main()
{
    // 1. Create and set up ImGui context
    ImGui::CreateContext();
    
    // 2. Initialize your Theme
    Theme theme;
    theme.init();

    // 3. Continue with the rest of your application...
    //    e.g. ImGui_ImplXXXX_Init(), main loop, etc.

    return 0;
}
```

### Example 2: Extending the Theme with Additional Styling

You can call `init()` and then tweak other style properties to build on top of the base theme:

```cpp
#include "imgui.h"
#include "Theme.h"

void SetupCustomImGuiStyle()
{
    // Base theme initialization
    static Theme baseTheme;
    baseTheme.init();

    // Further customize the style
    ImGuiStyle& style = ImGui::GetStyle();
    style.WindowRounding        = 6.0f;
    style.FrameRounding         = 4.0f;
    style.Colors[ImGuiCol_Button]         = ImVec4(0.2f, 0.52f, 0.9f, 1.0f);
    style.Colors[ImGuiCol_ButtonHovered]  = ImVec4(0.25f, 0.57f, 0.95f, 1.0f);
    style.Colors[ImGuiCol_ButtonActive]   = ImVec4(0.15f, 0.47f, 0.85f, 1.0f);
}
```

---

## Notes

- **Const Qualification**  
  The `const` qualifier on `Theme::init()` indicates that calling this method does not modify any member variables of the `Theme` object itself. All changes apply to the global ImGui style.

- **Idempotence**  
  Calling `init()` multiple times has the same effect as calling it once (it simply re-applies the same style settings).

- **Context Requirement**  
  Always ensure an ImGui context is active before calling `init()`. Typically, this means calling `ImGui::CreateContext()` prior to `theme.init()`.

- **Further Customization**  
  Feel free to combine this with other style tweaks (colors, rounding, padding, etc.) by retrieving `ImGui::GetStyle()` again after `init()`.

---

## Implementation

```cpp
void Theme::init() const {
    auto& style = ImGui::GetStyle();
    style.WindowMenuButtonPosition = ImGuiDir_Left;
    style.WindowTitleAlign        = ImVec2(0.5f, 0.5f);
}
```

- **`ImGui::GetStyle()`** returns a reference to the global `ImGuiStyle` struct.  
- **`ImGuiDir_Left`** moves the native window–menu button (e.g. close/minimize) to the left side of the title bar.  
- **`ImVec2(0.5f, 0.5f)`** centers the title both horizontally (x = 0.5) and vertically (y = 0.5).

```cpp
// In your Theme.h
class Theme {
public:
    /// Applies base ImGui style tweaks for window menu and title alignment.
    void init() const;
};
```

---  
*Document generated by the Development Team – ensures consistent, centered titles and left-aligned menu buttons across all ImGui windows.*  
```

# truncateString

```markdown
# `truncateString`

## Overview
`truncateString` evaluates whether a string fits within a constrained width and, if not, produces a truncated version with an ellipsis suffix. This helper is particularly useful in GUI contexts (e.g., ImGui) where labels must be visually clipped while still indicating omitted content. It also communicates the effective width used for the label so callers can align related UI elements consistently.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `str` | `std::string_view` | The original text that may need truncation. Only the beginning portion is preserved if truncation occurs. |
| `availWidth` | `float` | The horizontal space (typically in pixels) available to render the label before truncation. |
| `canDelete` | `bool` | Optional flag (defaults to `false`). When `true`, the effective label width is halved (multiplied by 0.5) to make room for delete controls; otherwise, 60% of the available width is used for the label. |

## Returns
`std::pair<std::optional<std::string>, float>`  
- The first element is either `std::nullopt` (if the original text fits) or a truncated string suffixed with `"..."`.
- The second element is the computed label width (`labelMaxWidth`), reflecting the width allocation after accounting for `canDelete`.

## Exceptions/Errors
- No exceptions are thrown explicitly by this function. It relies on ImGui's `CalcTextSize` and `fmt::format`, which are expected to behave correctly in typical GUI environments.
- It assumes `ImGui::CalcTextSize` is accessible and behaves deterministically; any failure in ImGui or fmt formatting would propagate as usual (e.g., runtime errors from those libraries).

## Examples

### Example 1: Basic truncation
```cpp
auto [truncated, width] = truncateString("This is a very long label that won’t fit", 200.0f);
// If truncation occurred:
// truncated -> std::optional containing something like "This is a very..."
// width -> 120.0f (60% of 200)
```
Use the returned string to render the label and align subsequent widgets using `width`.

### Example 2: Truncation when a delete button is present
```cpp
auto [truncated, width] = truncateString("Item with delete icon", 250.0f, true);
// With canDelete == true, labelMaxWidth == 125.0f
```
This ensures text is clipped earlier so a delete icon or button has room in the same row.

## Notes
- The function relies on `ImGui::CalcTextSize` to measure text width. It progressively extends a substring until adding another character would exceed `labelMaxWidth - 20`, ensuring a margin for the ellipsis.
- The ellipsis (`"..."`) is appended manually in every truncated output, giving users a clear indicator that the string was shortened.
- `labelMaxWidth` is set to either 60% or 50% of `availWidth` based on `canDelete`, which keeps the layout consistent whether additional controls (like delete buttons) are present.
- Always check the returned `std::optional<std::string>` before using it; if it contains a value, use the truncated string; otherwise, render the original text.
- The function does not mutate the input `str`, so it can safely be used with view-like string references.
```

# update

```markdown
# `Theme::update`

## Overview
`Theme::update` synchronizes the current ImGui style and color settings with the values provided by the active `ThemeManager`. It applies size parameters (padding, rounding, spacing, borders, etc.), scales them according to the configured global scale, and sets the base color palette (background, buttons, borders, text, etc.). This method ensures that ImGui widgets render consistently with the selected theme.

## Parameters
This method takes no parameters.

## Returns
- **Type**: `void`  
- **Description**: This method does not return a value. It mutates the global ImGui style state directly.

## Exceptions / Errors
- This method does not throw exceptions. It assumes that `ThemeManager::get()` returns a valid pointer/reference to the currently active theme manager.

## Examples

### Example 1: Apply theme right after initialization
```cpp
void initializeUI() {
    // Load or configure theme settings beforehand
    ThemeManager::get()->loadTheme("DarkMode");

    // Update ImGui style to match theme
    Theme::getInstance().update();
}
```
In this example, a theme is loaded first, then `Theme::update` applies the associated styling to ImGui before rendering.

### Example 2: Reapply theme after runtime settings change
```cpp
void onThemeSettingsChanged() {
    ThemeManager::get()->setGlobalScale(1.25f);
    ThemeManager::get()->setWindowPadding(12.0f);
    // Update ImGui to reflect the new settings immediately
    Theme::getInstance().update();
}
```
This shows how to reconfigure visual parameters at runtime and immediately propagate them to the ImGui style.

## Notes
- The method queries the singleton `ThemeManager` to fetch the current scale, spacing, padding, rounding, border, and color values.
- `ImGui::GetIO().FontGlobalScale` is updated using the inverse of the default scale to keep typography consistent with theme scaling.
- After assigning the size values, `style.ScaleAllSizes` is called with the global scale to uniformly adjust all dimensions.
- Color assignments cover background, button, border, text, title, checkbox, and frame colors to keep the UI cohesive.
- Certain hardcoded style values like `ScrollbarSize`, `ScrollbarRounding`, `GrabMinSize`, and `GrabRounding` are used to maintain standard usability characteristics regardless of theme.

# visit

# `Theme::visit`

---

## Overview

The `Theme::visit` method is responsible for dispatching a given GUI `Component` to its corresponding themed-drawing routine. Internally, it:

1. Pushes a unique ImGui ID based on the component’s identifier.
2. Switches on the component’s runtime type.
3. Invokes the specialized `visitXxx` overload (e.g., `visitLabel`, `visitToggle`) for that type.
4. Pops the ImGui ID to restore the previous ID scope.

This mechanism centralizes theme-specific rendering logic in one place, making it easy to add or modify how each component type is drawn.

---

## Signature

```cpp
void Theme::visit(Component* component) const;
```

---

## Parameters

| Name        | Type         | Description                                                                                   |
|-------------|--------------|-----------------------------------------------------------------------------------------------|
| `component` | `Component*` | Pointer to the base-class GUI component to render. Must point to a valid, non-null object.   |

---

## Returns

| Type | Description                                              |
|------|----------------------------------------------------------|
| `void` | No return value. The method performs drawing operations. |

---

## Exceptions / Errors

- **Null pointer dereference**  
  If `component` is `nullptr`, behavior is undefined. It will most likely result in a crash.
- **Unsupported component type**  
  If `component->getType()` returns a value not handled in the switch (i.e., a newly added `ComponentType` without a corresponding `visitXxx` overload), the method silently does nothing for that component.

---

## Examples

### Example 1: Rendering a Label Component

```cpp
#include "Theme.h"
#include "LabelComponent.h"
#include "ImGui.h"

void drawSettings(Theme const& theme) {
    // Create a label component
    auto labelComp = std::make_unique<LabelComponent>("greetingLabel", "Hello, World!");

    // Render the label with the current theme
    theme.visit(labelComp.get());
}
```

### Example 2: Rendering Multiple Component Types

```cpp
#include "Theme.h"
#include "ToggleComponent.h"
#include "SliderComponent.h"
#include "ImGui.h"

void drawControls(Theme const& theme) {
    auto toggleComp = std::make_unique<ToggleComponent>("fullscreenToggle", true);
    auto sliderComp = std::make_unique<SliderComponent>("volumeSlider", 0.5f, 0.0f, 1.0f);

    // Render both components with the theme’s styling
    theme.visit(toggleComp.get());
    theme.visit(sliderComp.get());
}
```

---

## Notes

- **ImGui ID Stack**:  
  The call to `ImGui::PushID(component->getId().c_str())` ensures that each component’s widgets have unique IDs, preventing collisions when multiple instances of the same type are rendered. `ImGui::PopID()` restores the previous ID scope after drawing.

- **Macro-driven Dispatch**:  
  ```cpp
  #define CASE(x) case ComponentType::x: \
      this->visit##x(static_cast<x##Component*>(component)); break
  ```
  This macro simplifies the switch statement by pairing each enum value in `ComponentType` with a corresponding `visitXxx` overload. When adding a new component type:
  1. Extend `ComponentType` enum.
  2. Implement `visitNewType(NewTypeComponent*)` in `Theme`.
  3. Add `CASE(NewType);` in the switch block.

- **Extensibility**:  
  Centralizing the dispatch logic here makes it straightforward to introduce new component types or to override theme behaviors for existing ones. Every new type only requires a new `visitXxx` method and a single `CASE` entry.

- **Safety Considerations**:  
  - Always ensure `component` is non-null before calling `Theme::visit`.  
  - Maintain parity between the `ComponentType` enum and the `visitXxx` overloads to avoid silent no-ops.

---

*End of `Theme::visit` documentation.*

# visitButton

# `Theme::visitButton`

## Overview
`Theme::visitButton` is responsible for rendering, interacting with, and providing contextual affordances for a themed UI button represented by a `ButtonComponent`. It delegates to the theme’s button drawing helper, handles tooltips, and, if applicable, exposes the contextual keybind menu that allows users to add or remove shortcuts for the button’s action. When the button is activated, the method ensures the button’s registered callback is invoked.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `button` | `ButtonComponent*` | Pointer to the button component that is being visited. The method uses this component to retrieve display text, flags (e.g., whether it was searched for), the description for the tooltip, optional keybind state, and the callback to trigger when pressed. |

## Returns
- **Type**: `void`  
- **Description**: This method does not return a value; it performs UI rendering, tooltip handling, and callback invocation via side effects.

## Exceptions / Errors
- This method does not throw exceptions explicitly.
- Implicitly depends on a valid ImGui frame/context; invoking it outside an active frame may result in undefined behavior or the UI not updating correctly.
- Relies on `ButtonComponent` being non-null and valid; passing a null pointer will dereference null data and crash.

## Examples

### Example 1: Rendering a standard themed button in a panel
```cpp
void renderSettingsPanel(Theme& theme, ButtonComponent* applyButton) {
    theme.visitButton(applyButton);
}
```
In this example, `visitButton` draws the Apply button with localized text, shows a tooltip when hovered, and allows the user to bind a shortcut by right-clicking or Shift + clicking the button.

### Example 2: Triggering the button callback via keyboard or mouse interaction
```cpp
ButtonComponent saveButton("Save", []() { saveSettings(); });
saveButton.setDescription("tooltip.save_button");
theme.visitButton(&saveButton);
```
Here `visitButton` renders the Save button, wires up the tooltip from the localized key, and ensures that clicking the button invokes `saveSettings()`. If the button already has a keybind, the contextual menu appears to let the user modify it.

## Notes
- The method calls `this->button(...)` to render the button using the theme’s standard widget styling. The result determines whether the button was activated (clicked) and whether the button’s callback should run.
- The button’s flags are masked with `ComponentFlags::SearchedFor` to preserve search-related state when rendering.
- `handleTooltip` is invoked with the button’s description (if any) after rendering. This ensures tooltips are rendered for hovered items—even when the button is disabled.
- If the button has an associated keybind (`button->hasKeybind()`), `handleKeybindMenu` is called with `button.<id>` (prefixed identifier) to open the contextual keybind menu for binding/removing shortcuts. This menu expects to be called immediately after rendering the ImGui item for the button.
- The button callback is triggered only when the theme’s button helper reports that the item was activated, allowing the UI and tooltip/keybind handling to remain in sync with ImGui’s item lifecycle.

# visitColor

# `Theme::visitColor`

## Overview
`visitColor` renders and handles interactions for a single themed color component within the ImGui-based theme editor UI. It displays either a three-component RGB or four-component RGBA color picker, depending on the color’s opacity support, tracks whether the user changed the value, and propagates updates to the underlying `ColorComponent`. Localized titles and contextual tooltips ensure a consistent, accessible experience for theme customization.

## Parameters

- `color` (`ColorComponent*`):  
  Pointer to the color component being edited. The component exposes the current color value, title, description, opacity capability, and flags that influence rendering (for example, highlighting when searched).

## Returns

- `void`:  
  The method performs UI rendering and state updates but does not return a value.

## Exceptions/Errors

- None. The function relies on ImGui state and the provided component but does not throw exceptions or return error codes.

## Examples

### Example 1: Adding a color editor for a primary accent
```cpp
Theme theme;
ColorComponent* primaryAccent = theme.getComponent("primary_accent");
theme.visitColor(primaryAccent);
```
When `primaryAccent` supports opacity, the user sees an RGBA picker; otherwise, an RGB picker. Changes immediately update the component’s stored value and fire any registered callbacks.

### Example 2: Highlighting a searched-for color
```cpp
ColorComponent* searchedColor = theme.findComponent("highlighted_button");
searchedColor->addFlag(ComponentFlags::SearchedFor); // hypothetical helper
theme.visitColor(searchedColor);
```
If the component is marked as searched for, its label renders in the “searched” text color (provided by `ThemeManager::get()->getSearchedColor()`), making it easier for users to locate while still showing a tooltip via `handleTooltip`.

## Notes

- The localized title displayed next to the color picker is retrieved using `i18n::get(color->getTitle())`, and the tooltip text is shown via `handleTooltip(color->getDescription())`.
- Depending on `color->hasOpacity()`, the method uses `ImGui::ColorEdit4` (with alpha) or `ImGui::ColorEdit3` (without alpha), both invoked with `ImGuiColorEditFlags_NoInputs` to hide textual RGB fields and rely on the color swatch UI.
- `ImGui::SameLine()` ensures the title renders inline with the color picker, and `ImGui::PushStyleColor`/`PopStyleColor` highlight the title if the component is being searched for.
- If the ImGui color editor reports a change (returning `true`), the component’s stored value is updated via `setValue`, and any registered callbacks are triggered (`triggerCallback`), keeping downstream systems synchronized with the new color.
- Tooltips are shown only when the mouse hovers over the associated UI item, leveraging the `handleTooltip` helper to correctly position, scale, and color the tooltip text in the current theme.

# visitCombo

## `Theme::visitCombo`

### Overview
`visitCombo` renders a themed combo-box UI element using ImGui, synchronizing the combo's current selection state and ensuring consistent styling with the rest of the UI. It displays the localized title, handles item selection, highlights searched entries, and keeps the component’s width proportional to available content space.

### Parameters
| Name   | Type             | Description |
|--------|------------------|-------------|
| `combo` | `ComboComponent*` | Pointer to the `ComboComponent` to display. The component provides the list of selectable items, the current value, title text, and any flags (such as `ComponentFlags::SearchedFor`) that affect rendering or behavior. Must not be `nullptr`. |

### Returns
`void` – This function directly renders ImGui widgets and does not return a value.

### Exceptions/Errors
- No explicit exceptions are thrown. However, ensure that `combo` is a valid pointer, as dereferencing a null pointer would result in undefined behavior.
- If the combo’s value is out-of-range compared to the items list, it is clamped internally to a valid index: `0` to `items.size() - 1`.

### Examples

#### Example 1: Basic Combo Rendering
```cpp
auto combo = new ComboComponent("graphics_quality");
combo->setItems({ "Low", "Medium", "High" });
combo->setValue(1); // default to Medium
theme.visitCombo(combo);
```
This renders a combo box titled with the localized `"graphics_quality"` text and pre-selects `"Medium"`.

#### Example 2: Highlight Searched Combo Item
```cpp
auto combo = new ComboComponent("language_selector");
combo->setItems({ "English", "Spanish", "Japanese" });
combo->setFlags(ComponentFlags::SearchedFor | combo->getFlags());
theme.visitCombo(combo);
```
When the user searches for this component, it is rendered with the searched text color pulled from `ThemeManager`.

### Notes
- The available text region width is dynamically calculated. If the `title` is empty, the combo-box occupies 90% of the available width; otherwise, it takes 50%, leaving space for the title text on the same line.
- The combo preview displays the currently selected item (with bounds-checked clamping). When a new item is selected, the component updates its value and triggers any registered callbacks.
- The localized string for the title is fetched through `i18n::get`, and the combo’s label is rendered with an invisible ImGui identifier (`"##"` prefix ensures the title does not appear twice).
- If the `ComponentFlags::SearchedFor` flag is set, the title text is rendered using the “searched” color from `ThemeManager`, providing visual feedback that the component matches a search query.
- Item selection ensures the selected entry receives focus (`ImGui::SetItemDefaultFocus()`), improving keyboard navigation.

# visitFilesystemCombo

```markdown
# `Theme::visitFilesystemCombo`

## Overview
`Theme::visitFilesystemCombo` renders a themed filesystem combo box using ImGui for selecting a filesystem path from a provided list. It leverages the `FilesystemComboComponent` interface to obtain the selectable options, current selection, title text, and search buffer, then displays an interactive combo box with search filtering, dynamic sizing, and optional highlight styling for searched items.

This method is typically invoked during the UI rendering loop to ensure the combo box respects current theme settings while providing a responsive user experience.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `combo` | `FilesystemComboComponent*` | Pointer to the combo component containing: the list of filesystem entries (`getItems()`), the currently selected value (`getValue()`), display title (`getTitle()`), search buffer (`getSearchBuffer()`), selection flags (`getFlags()`), and callback handling (`setValue()` / `triggerCallback()`). The method assumes this pointer is valid (non-null). |

## Returns
- **Type:** `void`  
- **Description:** This method does not return a value; it produces side effects by drawing UI elements and updating the combo component’s state when the user selects a different filesystem entry.

## Exceptions / Errors
- This method does not explicitly throw exceptions. However, it assumes:
  - The provided `combo` pointer is valid and points to a properly initialized `FilesystemComboComponent`.
  - The ImGui context is active when called.
  - Invalid filesystem paths or empty items lists are handled gracefully by ImGui (e.g., showing "None" when no selection exists).

## Examples

### Example 1: Rendering a themed filesystem combo for level selection
```cpp
void LevelManager::renderLevelSelector() {
    auto component = m_levelComboComponent.get();
    Theme::get()->visitFilesystemCombo(component);
}
```
In this example, the level selector’s combo component encapsulates level files. The theme renders the searchable combo box so players can quickly choose a level file by name.

### Example 2: Using the combo in an options menu with search highlighting
```cpp
Theme::get()->visitFilesystemCombo(m_profileComboComponent.get());
if (m_profileComboComponent->getFlags() & ComponentFlags::SearchedFor) {
    // Additional UI updates for searched items, if needed.
}
```
This example demonstrates the combo in a profile selection menu. The combo highlights its title when it is marked as being searched, leveraging the internal styling logic.

## Notes
- **Dynamic size calculation:** The width of the combo input field is adjusted based on whether the title is present: 90% of available width when no title, otherwise 50%.
- **Search functionality:** An `ImGui::InputText` field is rendered within the combo to filter the displayed filesystem entries by substring matching of the file stem.
- **Item selection:** Selecting an entry updates the combo via `setValue(n)` and triggers a callback with `triggerCallback(n)` so the owning system can respond to the change.
- **Theming:** When the combo has the `ComponentFlags::SearchedFor` flag, the title text is rendered using the “searched” color from `ThemeManager`, ensuring visual consistency with other themed controls.
- **Path display:** Filesystem paths are normalized by taking each entry’s filename stem, converting it to a string for display.
- **ImGui identifiers:** The widget uses a hidden label pattern (`"##" + title`) to avoid label collisions while still associating unique IDs with ImGui elements.

This method is designed for use within a themed UI framework; it expects the theme to be active and ImGui interactions to be handled in the main render loop.

# visitFloatToggle

# `Theme::visitFloatToggle`

## Overview
`Theme::visitFloatToggle` renders and manages a composite UI control composed of a numeric input field and an associated toggle checkbox. This method is designed to work with `FloatToggleComponent`, exposing both a precise float input (respecting formatting, bounds, and localization) and a checkbox that enables or disables the associated behavior. It handles value clamping, callback execution, tooltip display, and optional keybind menu integration, ensuring the UI stays synchronized with the component’s internal state.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `floatToggle` | `FloatToggleComponent*` | Pointer to the component that stores the float value, state, formatting metadata, and related callbacks. Must remain valid for the duration of the call. |

## Returns
- **Type**: `void`  
- **Description**: This function performs UI rendering and side effects (updating the component, triggering callbacks, showing tooltips/keybind menus) but does not return a value.

## Exceptions / Errors
- There are no explicit exceptions thrown by this function.
- It relies on ImGui being in a valid frame context; invoking it outside of a render loop results in undefined behavior typical of ImGui misuse.
- Assumes `floatToggle` is a non-null pointer with valid getters/setters; passing `nullptr` would lead to undefined behavior (not guarded within the method).

## Examples

### Example 1: Rendering a float toggle for a configurable animation speed
```cpp
auto animSpeedToggle = dynamic_cast<FloatToggleComponent*>(componentManager->get("animation.speed"));
theme.visitFloatToggle(animSpeedToggle);
```
- The input field allows precise control over animation speed within the component’s min/max range.
- The checkbox toggles whether the animation responds to runtime updates.
- Hovering the label displays the component’s description tooltip, and right-clicking the label opens the keybind menu if a keybind is defined.

### Example 2: Using the float toggle inside a settings panel
```cpp
ImGui::Begin("Gameplay Settings");
theme.visitFloatToggle(gameplaySettings->getFloatToggle("camera.reactivity"));
ImGui::End();
```
- Localized title/formatting is automatically applied (`i18n::get_`), so “Camera Reactivity” is shown appropriately for the current locale.
- Any manual edit clamps the value and triggers the component’s callback immediately.
- The checkbox also reflects and stores the toggle state for enabling/disabling the camera reactivity feature.

## Notes
- The numeric input’s width is limited to 35% of the available content region to keep the label/checkbox properly aligned.
- `ImGui::InputFloat` uses the component’s `getFormat()` string for display and editing precision, and both step buttons (set to 0) are disabled so only direct edits are allowed.
- Input values are clamped between `floatToggle->getMin()` and `floatToggle->getMax()` before being stored and before callbacks are invoked.
- After the input widget, the method calls `ImGui::SameLine` to place the checkbox immediately beside the float field, creating a compact control.
- The checkbox label uses the localized title, and if the component has the `ComponentFlags::SearchedFor` flag, the checkbox call honors that to signal matched search results (e.g., highlighting).
- The inline lambda passed to `checkbox` ensures tooltips (`handleTooltip`) and keybind menus (`handleKeybindMenu`) are handled only when the checkbox label is interacted with.
- When either value or state changes, `floatToggle->triggerCallback` is invoked with the current float value, allowing listeners to react immediately.
- This method is intended to be called during an ImGui frame; it relies on ImGui’s item tracking for tooltips and contextual menus.

# visitInputFloat

# `Theme::visitInputFloat`

## Overview
`Theme::visitInputFloat` renders and manages an editable floating-point input field using ImGui, tied to an `InputFloatComponent`. It respects component configuration for formatting, bounds, localized titles, tooltip description, and search highlighting. When the value changes in the UI, it clamps the input to the configured range, updates the component, and triggers its callback. The method also handles tooltip display via `Theme::handleTooltip` and applies theming adjustments (such as item width and searched-state coloring).

## Parameters

- `inputFloat` (`InputFloatComponent*`):  
  Pointer to the component representing the floating-point input field. The component provides metadata such as title, description, current value, formatting, bounds, flags, and the callback to invoke when the value changes.

## Returns

- `void`:  
  No return value. The function updates UI state and the underlying component directly.

## Exceptions/Errors

- None. The method safely interacts with ImGui and component getters/setters without throwing exceptions. Value clamping ensures inputs stay within the configured bounds.

## Examples

### Example 1: Rendering a configurable float slider input

```cpp
InputFloatComponent* volumeInput = componentFactory.createInputFloat(
    "audio.volume",
    0.75f,
    0.0f,
    1.0f,
    "%.2f"
);
volumeInput->setDescription("tooltip.audio_volume");
theme->visitInputFloat(volumeInput);
```

In this example, the floating-point input displays the localized title (e.g., “Volume”), uses a two-decimal format, clamps entries between 0.0 and 1.0, and shows a tooltip when hovered.

### Example 2: Highlighting a searched component

```cpp
auto settings = getSettingsComponent();
settings->getInput("brightness")->addFlag(ComponentFlags::SearchedFor);
theme->visitInputFloat(settings->getInput("brightness"));
```

With the `SearchedFor` flag set, the input’s label text renders in the theme’s “searched” color, aiding users in locating search results within a settings panel.

## Notes

- A localized title is fetched via `i18n::get`, and the ImGui input field uses a hidden label (`"##title"`) so the visible text only appears beside the control.
- `ImGui::PushItemWidth` reserves 35% of the available region width before drawing the control, ensuring consistent layout.
- Value editing is detected through `ImGui::InputFloat`; after editing, the new value is clamped between `getMin()` and `getMax()` to respect component limits before updating and triggering callbacks.
- The component’s `ComponentFlags::SearchedFor` flag temporarily changes the label color to aid in search result highlighting and is reverted after drawing.
- Tooltips are shown for the component description via `Theme::handleTooltip`, which ensures consistent positioning and styling.
- The method assumes ImGui context is active; it should be invoked while rendering the appropriate UI frame.

# visitInputInt

```markdown
# `Theme::visitInputInt`

## Overview
`Theme::visitInputInt` renders a localized integer input field (with label) for a provided `InputIntComponent` inside the themed ImGui window. The method manages the input field width, stateful value clamping, callback triggering, optional search highlighting, and tooltip display, allowing UI components to remain consistent with the current theme and localization settings.

## Parameters

- `inputInt` (`InputIntComponent*`):  
  Pointer to the integer input component that supplies the current value, limits, label/title, description, and component flags for rendering and interaction.

## Returns

- `void`: This method does not return a value.

## Exceptions/Errors

- None. The method relies on ImGui’s immediate mode and safely checks component data; no exceptions are thrown, and invalid pointers should be guarded by the caller.

## Examples

### Example 1: Render a bounded integer input for volume control
```cpp
auto volumeControl = std::make_unique<InputIntComponent>(
    "ui.volume", 50, 0, 100, "tooltip.volume", ComponentFlags::None);
theme->visitInputInt(volumeControl.get());
```
This renders a localized slider-like input on the left, clamps the entered value between 0 and 100, and triggers any registered callback whenever the user presses Enter or the value changes.

### Example 2: Highlight a searched component with tooltip
```cpp
auto searchResultInput = InputIntComponent::Builder()
    .setTitle("ui.search_result_limit")
    .setValue(10)
    .setMin(1)
    .setMax(256)
    .setDescription("tooltip.search_result_limit")
    .setFlags(ComponentFlags::SearchedFor)
    .build();

theme->visitInputInt(searchResultInput.get());
```
When rendering this component, its label text is colored using the theme’s “searched” color, and hovering over the input or label displays the localized tooltip even if the input is disabled.

## Notes

- The input field width is set to 35% of the available content region to align with other controls.
- The ImGui input is identified by a localized label (`"##<title>"`), ensuring the label text displays next to the field without being part of the ImGui ID.
- After user input, the value is clamped within the component’s min/max range before updating the component’s state and triggering any attached callbacks.
- If the component has the `ComponentFlags::SearchedFor` flag, the accompanying text label adopts the theme’s “searched” text color for emphasis; the color state is restored afterward.
- The localized tooltip for the component’s description is displayed via `handleTooltip`, providing contextual help when the user hovers over the widget.
- ImGui pushes and pops item width to avoid affecting sibling widgets.

# visitInputText

```markdown
# `Theme::visitInputText`

## Overview
`Theme::visitInputText` is responsible for rendering and managing an `InputTextComponent` inside an ImGui-based UI, using the current theme’s styling conventions. It handles:

- Fetching and localizing the component’s title.
- Displaying a single-line text input with a hidden label (for unique ImGui ID).
- Committing changes back to the component and firing its callback when the user edits the text.
- Optionally forcing keyboard focus on the input when required.
- Rendering the localized title to the right of the input field.
- Highlighting the title if the component is currently “searched for.”
- Showing a contextual tooltip if the component supplies a description.

---

## Parameters

| Name       | Type                        | Description                                                                                 |
|------------|-----------------------------|---------------------------------------------------------------------------------------------|
| `inputText`| `InputTextComponent*`       | Pointer to the `InputTextComponent` that holds the current value, title key, flags, and description. |

---

## Returns

```cpp
void
```
This method does not return a value. It directly renders UI elements and updates the underlying component state.

---

## Exceptions/Errors

This function does not throw exceptions nor return error codes. It relies on ImGui’s state machine and performs safe checks on component flags. Any invalid pointers or internal ImGui errors will manifest as typical application crashes or assertions, but the method itself contains no explicit error handling or exception logic.

---

## Examples

### Example 1: Basic Input Text Rendering
```cpp
// Assume inputTextComp is a valid pointer to an InputTextComponent
// whose title key is "settings.username" and initial value is "Player1".
Theme theme;

// Inside your rendering loop:
theme.visitInputText(inputTextComp);
// If the user edits the text, inputTextComp->setValue(...) and
// inputTextComp->triggerCallback(...) will be called automatically.
```

### Example 2: Forcing Keyboard Focus & Highlighting Search Matches
```cpp
// Create and configure the component elsewhere:
auto inputTextComp = std::make_unique<InputTextComponent>("search.query");
inputTextComp->setValue("");
inputTextComp->setFlags(ComponentFlags::StartWithKeyboardFocus | ComponentFlags::SearchedFor);
inputTextComp->setDescription("tooltip.search_query");

// In your UI code:
Theme::getInstance().visitInputText(inputTextComp.get());
// Because of StartWithKeyboardFocus, the input will receive focus on first render.
// Because of SearchedFor, the title text is drawn using the theme’s “search highlight” color.
// Hovering the widget will display the localized tooltip for "tooltip.search_query".
```

---

## Notes

1. **Item Width**  
   - The input box width is set to half of the available content region:  
     ```cpp
     ImGui::PushItemWidth(ImGui::GetContentRegionAvail().x * 0.5f);
     ```
   - After calling `ImGui::InputText`, the width setting is popped with `ImGui::PopItemWidth()`.

2. **Hidden Label for ImGui IDs**  
   - The actual ImGui widget label is prefixed with `##` so that it does not render text but still provides a unique ID:
     ```cpp
     fmt::format("##{}", inputText->getTitle()).c_str()
     ```

3. **Value Commit & Callback**  
   - When the user finishes editing (presses Enter or the field loses focus), `ImGui::InputText` returns `true`. The new value is then:
     ```cpp
     inputText->setValue(value);
     inputText->triggerCallback(value);
     ```

4. **Keyboard Focus**  
   - If the `ComponentFlags::StartWithKeyboardFocus` flag is set and the renderer layout allows forcing focus, `ImGui::SetKeyboardFocusHere(-1)` is invoked to place the text cursor in the input field on the next frame.

5. **Same Line & Title Rendering**  
   - The title is drawn on the same line as the input. If `ComponentFlags::SearchedFor` is set, the title text color is temporarily changed to the theme’s “searched” highlight color.

6. **Localization**  
   - The raw component title key is passed through the localization system:
     ```cpp
     auto title = i18n::get(inputText->getTitle());
     ```

7. **Tooltip Handling**  
   - After rendering the input and title, `handleTooltip(inputText->getDescription())` is called to show a contextual tooltip if the description is non‑empty. See [`Theme::handleTooltip`] for details on positioning, styling, and localization.

---
```

# visitIntToggle

# `Theme::visitIntToggle`

## Overview
`Theme::visitIntToggle` renders a combined integer input field and checkbox, enabling users to adjust a numeric setting alongside its enabled/disabled state within the themed ImGui interface. It synchronizes the UI with the provided `IntToggleComponent`, clamping values to the allowed range, and triggers the component’s callback when either field changes. It also wires up contextual help through tooltips and optional keybind menus.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `intToggle` | `IntToggleComponent*` | Pointer to the component that stores the integer value, enabled state, bounds, flags, title, tooltip description, and optional keybind identifier. The component is queried for current values and updated based on the user interaction. |

## Returns
- **Type**: `void`  
- **Description**: This method performs immediate ImGui rendering and interaction handling. There is no return value; state is modified directly on the provided component and through side effects such as callbacks.

## Exceptions / Errors
- This function does not throw exceptions explicitly.  
- Behavior implicitly depends on a valid ImGui context; calling it outside of an active frame results in no rendering or updates.  
- Assumes `intToggle` is non-null; passing a null pointer would result in undefined behavior.

## Examples

### Example 1: Integer toggle for minimizing enemy AI difficulty
```cpp
auto* difficultyToggle = getDifficultyComponent();
theme.visitIntToggle(difficultyToggle);
```
This renders an input for the AI difficulty level and a checkbox to enable or disable the difficulty adjustment. Changes clamp to `[min, max]` and immediately trigger the component’s callback.

### Example 2: Binding a hotkey to a recommendation toggle
```cpp
auto* recommendationToggle = getRecommendationComponent();
theme.visitIntToggle(recommendationToggle);
```
When the user hovers over the checkbox, a localized tooltip describing the recommendation toggle appears. Right-clicking (or Shift+clicking) the checkbox invokes `Theme::handleKeybindMenu` for the component’s ID, allowing a shortcut to toggle the feature.

## Notes
- The integer input field width is constrained to 35% of the available content width for compact layout, while the checkbox appears immediately adjacent via `ImGui::SameLine`.
- Input values are clamped to `intToggle->getMin()`/`getMax()` before being applied to ensure valid ranges.
- Whenever the input value or checkbox state changes, `intToggle->triggerCallback(value)` fires so downstream systems can react.
- Tooltip handling is delegated to `Theme::handleTooltip`, using the component’s localized description text, and only fires when the item is hovered.
- If the component has an associated keybind, `Theme::handleKeybindMenu` is invoked after rendering the checkbox to allow inline shortcut management.
- The checkbox rendering respects the component’s search flag (`ComponentFlags::SearchedFor`) so matched items retain highlight behavior.

# visitKeybind

# `Theme::visitKeybind`

## Overview

`Theme::visitKeybind` renders a single key‑binding entry (`KeybindComponent`) within an ImGui‑based settings or options panel. It displays:

1. A localized, optionally truncated **action title** (e.g. “Jump”, “Open Map”), with support for search highlighting and tooltips for overflowed text.
2. A **key‑selection button** showing the currently bound key. Clicking it opens a popup to remap the key by pressing a new key or Esc to cancel.
3. An optional **delete (“X”) button** that clears the binding if `KeybindComponent::canDelete()` returns `true`.

Under the hood, it leverages the theme’s style settings (spacing, colors, alignment), the helper functions [`truncateString`](#truncateString) and [`Theme::handleTooltip`](#themekeyhandletooltip), and the project’s configuration system (`config::get`/`config::set`) to persist changes and invoke callbacks.

---

## Function Signature

```cpp
void Theme::visitKeybind(KeybindComponent* keybind) const;
```

---

## Parameters

| Name      | Type                    | Description |
| --------- | ----------------------- | ----------- |
| `keybind` | `KeybindComponent*`     | Pointer to the key‑binding component to render. Must not be `nullptr`. The component provides:<br>- A unique ID (`getId()`) used for ImGui IDs and configuration lookup.<br>- A localization key for the title (`getTitle()`).<br>- A flag indicating whether the binding may be deleted (`canDelete()`).<br>- Search flags (`getFlags()`) to highlight matches.<br>- A callback to invoke when the key changes (`triggerCallback`). |

---

## Returns

`void` — This function renders UI elements directly via ImGui and does not return a value.

---

## Exceptions / Errors

- **Implicit exceptions** may arise from underlying libraries:  
  - `fmt::format` (for popup naming)  
  - `i18n::get` (if a localization key is missing or malformed)  
  - ImGui internals (rare—typically due to misbalanced Push/Pop calls)  
- The function itself does not perform explicit error handling or throw its own exceptions.

---

## Examples

### Example 1: Rendering All Keybinds in an Options Panel

```cpp
// Assume `keybindComponents` is a vector<KeybindComponent*> from your keybind manager:
if (ImGui::CollapsingHeader(i18n::get("settings.keybindings").c_str())) {
    Theme& theme = ThemeManager::get()->getCurrentTheme();
    for (auto* kbComponent : keybindComponents) {
        theme.visitKeybind(kbComponent);
        ImGui::Separator();
    }
}
```

This loop will display each action’s title, its bound key (and open a remapping popup when clicked), plus a delete button for entries that allow deletion.

---

### Example 2: Single Keybind Widget in a Custom Window

```cpp
// Create or retrieve a KeybindComponent for the “Jump” action:
KeybindComponent jumpBinding(
    /* id: */      "action.jump",
    /* title: */   "action.jump.title",
    /* callback: */[](keybinds::Keys newKey) {
        std::cout << "Jump action rebounded to " << keybinds::keyToString(newKey) << "\n";
    },
    /* canDelete: */ true
);

ImGui::Begin("Gameplay Controls");
Theme::getInstance().visitKeybind(&jumpBinding);
ImGui::End();
```

Here, the “Jump” binding will appear with delete support. Clicking on the key label enters a blocking mode to capture a new key or cancel with Esc.

---

## Notes

- **ImGui State Management**  
  The method uses multiple `PushStyleVar` / `PopStyleVar` and `PushStyleColor` / `PopStyleColor` calls. It is critical that these are correctly balanced to avoid style leaks or rendering glitches.

- **Search Highlighting**  
  If the component’s flags include `ComponentFlags::SearchedFor`, the action title is rendered in the “searched” color from `ThemeManager`. This visually highlights matching entries during a search filter.

- **Label Truncation & Tooltip**  
  - Calls [`truncateString`](#truncateString) with the available width (`ImGui::GetContentRegionAvail().x`) and `canDelete`.  
  - If truncation occurs, the shortened label is drawn and [`Theme::handleTooltip`](#themekeyhandletooltip) displays the full, localized title on hover.

- **Width Allocation**  
  - The title area consumes 60% of the available width (50% if `canDelete == true`), per `truncateString` logic.  
  - The key‑button is given ~38% of the width.  
  - The delete‑button (when present) uses ~10%.

- **Key‑Remapping Popup**  
  - Uses `fmt::format("##{}-popup", keybind->getId())` to generate a unique ImGui popup ID.  
  - On opening, switches input mode to blocking (`ImGuiCocos::get().setInputMode(...)`), then listens for any key press or Esc.  
  - On valid key press, persists via `config::set(...)`, calls `keybind->triggerCallback(...)`, and closes the popup.

- **Deletion**  
  - When `canDelete` is true, an “X” button clears the binding (sets the key to `None`), triggers the callback, and closes any open popup.

- **Localization**  
  All UI strings (`getTitle()`, `"keybinds.press-key"`, `"keybinds.press-esc"`) are routed through the project’s `i18n::get(...)` to support multiple languages.

---

## See Also

### `truncateString`
A helper to measure and truncate labels to fit within a given width, appending “…” and returning the truncated text plus the effective width.

### `Theme::handleTooltip`
Renders a localized tooltip when the preceding ImGui item is hovered, ensuring correct positioning, scaling, and theming.

# visitLabel

```markdown
# `Theme::visitLabel`

## Overview
`Theme::visitLabel` is a helper method used internally by the theming system to render a single `LabelComponent` with the correct themed text color. It checks whether the label has any title text; if so, it chooses either the searched-for color or the default foreground color before rendering the localized string with `ImGui::TextWrapped`. This keeps the UI consistent with the current theme and search state.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `label` | `LabelComponent*` | Pointer to the label component that should be rendered. The method reads the label’s title and flags to determine what text to show and which color to use. The pointer is expected to be valid (non-null) when passed in.` |

## Returns
This method returns `void`. It performs rendering side effects through ImGui and does not produce a return value.

## Exceptions / Errors
- This method does not throw exceptions.
- The caller must ensure `label` is a valid pointer before invoking `visitLabel`; passing a null pointer will result in undefined behavior.

## Examples

### Example 1: Rendering labels in a themed inspector
```cpp
void Theme::renderInspector(const std::vector<Component*>& components) const {
    for (auto* comp : components) {
        if (auto* label = dynamic_cast<LabelComponent*>(comp)) {
            visitLabel(label);
        }
    }
}
```
This example shows how `visitLabel` can be used while iterating through a collection of components to render all label components using the current theme colors.

### Example 2: Handling search highlighting
```cpp
if (labelComponent->getFlags() & ComponentFlags::SearchedFor) {
    theme.visitLabel(labelComponent);
    // Additional logic for search results can go here.
}
```
When a label is marked as part of a search result, this snippet ensures `visitLabel` renders it with the “searched-for” highlight color before applying any other UI logic.

## Notes
- The method uses `i18n::get` to fetch the localized string for the label’s title, so the `LabelComponent` title should be a key suitable for the localization system.
- Color selection is determined using the label’s flags: if the label is flagged as `ComponentFlags::SearchedFor`, it uses the theme’s searched color; otherwise it falls back to the foreground color.
- `ImGui::PushStyleColor`/`ImGui::PopStyleColor` ensure that only this label’s text color is affected and that the ImGui style stack remains balanced.
- Empty label titles are skipped entirely, preventing unnecessary ImGui calls and ensuring no empty text placeholders appear.

# visitLabelSettings

```markdown
# `Theme::visitLabelSettings`

## Overview
`Theme::visitLabelSettings` renders and manages the full ImGui settings UI for a single label within the theme editor. It handles all interactive controls related to the label’s appearance, text, behavior, events, and auxiliary actions (move, delete, export). The function also integrates search filtration, keybind handling, and change callbacks so the UI remains responsive and any changes propagate through the application.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `labelSettings` | `LabelSettingsComponent*` | Pointer to the label settings component whose UI should be rendered. The component exposes the underlying label data (`LabelSettings`) plus helper methods for flags, callbacks, and popup behavior. |

## Returns
- **Type**: `void`
- **Description**: The function performs UI rendering and side effects; it does not return a value.

## Exceptions / Errors
- This function does not throw exceptions explicitly.
- It relies on a valid ImGui context and assumes that `labelSettings` is non-null. Calling it with an invalid pointer or outside of an ImGui frame may result in undefined behavior.

## Examples

### Example 1: Rendering Settings for a Specific Label
```cpp
if (themeComponent->isLabelComponentVisible()) {
    theme.visitLabelSettings(themeComponent->getLabelSettingsComponent());
}
```
This triggers the detailed settings UI for a label, allowing the user to edit text, adjust fonts, tweak events, and manage the label.

### Example 2: Automatically Triggering Keybind Menu Support
```cpp
auto* labelSettings = themeComponent->getFocusedLabelSettings();
if (labelSettings != nullptr) {
    theme.visitLabelSettings(labelSettings);
}
```
When the settings UI is displayed, right-clicking (or Shift + left-clicking) on the controls will open the keybind menu (via `handleKeybindMenu`) with the identifier `label.<label_id>`.

## Notes
- The function wraps its UI inside a custom checkbox-with-settings helper that handles visibility toggling, search highlights, and unique ImGui IDs.
- Text editing includes a single-line name editor and a multiline code editor for label content, supporting variable replacement previews and live formatting.
- Each property change (text, font, scale, color, alignment, absolute positioning, offset) triggers `labelSettings->triggerEditCallback()`, ensuring the label gets updated immediately.
- Event configuration supports enabling/disabling multiple override properties (visible, scale, color, opacity, font) and includes add/delete controls; edits also trigger the edit callback.
- The function exposes buttons to delete, move, and export the label, calling `triggerDeleteCallback`, `triggerMoveCallback`, and `triggerExportCallback` respectively.
- `handleKeybindMenu` is invoked whenever the component has an associated keybind, using the formatted identifier `label.<label_id>`.
- ImGui widgets used include `InputText`, `InputFloat`, `ColorEdit`, `Combo`, `CollapsingHeader`, and others to provide a comprehensive editor experience.
```

# visitRadioButton

```markdown
# `Theme::visitRadioButton`

## Overview
`Theme::visitRadioButton` renders a themed radio button within the ImGui UI using the provided `RadioButtonComponent`. It applies the current theme’s styling (including searched/highlight states and checkbox checkmark colors), updates the component state when the user selects a choice, and ensures supporting UI affordances (tooltips and optional keybind menus) are handled in a consistent manner.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `radio` | `RadioButtonComponent*` | Pointer to the component describing the radio button (its label, value, flags, description, keybind data, etc.). This component exposes getters/setters that are used to query/display the current state and propagate changes triggered by user interaction. |

## Returns
- **Type**: `void`
- **Description**: This method produces UI side effects only. It does not compute or return any tangible value.

## Exceptions / Errors
- This function does not throw exceptions.
- It relies on a valid ImGui frame/context. Calling it outside of a frame or before ImGui is initialized results in undefined behavior determined by ImGui (typically nothing is rendered).

## Examples

### Example 1: Rendering a simple themed radio button
```cpp
RadioButtonComponent* themeSelector = getThemeSelectorComponent();
theme.visitRadioButton(themeSelector);
```
This will render the radio button with the appropriate text, colorized checkmark, tooltip, and selection handling. If the item was flagged as “searched for,” the label text is tinted with the search highlight color.

### Example 2: Radio button with keybind support
```cpp
auto* soundModeRadio = getSoundModeComponent();
// Later, inside the ImGui render loop:
theme.visitRadioButton(soundModeRadio);
```
If `soundModeRadio` has a keybind attached (or is eligible for one), `Theme::visitRadioButton` will automatically invoke `Theme::handleKeybindMenu` using a unique identifier formatted from the component’s ID and choice, allowing users to bind shortcuts via the contextual menu after interacting with the rendered radio button.

## Notes
- The method temporarily pushes ImGui style colors to align the text and checkmark with the theme. It respects the `ComponentFlags::SearchedFor` flag to highlight matching components during search results.
- Upon a selection change, it updates the `RadioButtonComponent`’s stored value and invokes `triggerCallback` so higher-level logic can react to the new choice.
- Tooltips are shown for the component description whenever the mouse hovers over the radio button, utilizing the same tooltip handling that other themed widgets rely on.
- If the component exposes a keybind (via `hasKeybind()`), `Theme::handleKeybindMenu` is called immediately after rendering so that right-click or Shift+click interactions open the keybind context menu seamlessly.
- Because `visitRadioButton` directly interacts with ImGui items, it must be called within an active ImGui frame and after the surrounding layout/UI has been constructed to ensure mouse/hover states are detected properly.
```

# visitSlider

# `Theme::visitSlider`

## Overview
`Theme::visitSlider` renders a themed slider control for a given `SliderComponent` within an ImGui-based UI. It respects component flags (e.g., highlighting searched components), uses localized titles/text, enforces width constraints based on the current layout, updates the component value when the slider is interacted with, triggers any attached callbacks, and displays a contextual tooltip if one is provided.

## Parameters

- `slider` (`SliderComponent*`):  
  Pointer to the slider component to render. The component exposes metadata such as current/value range, formatting, description, flags, and callbacks.

## Returns

- `void`:  
  No return value. The method operates directly on the provided component, updating its state and invoking callbacks as needed.

## Exceptions/Errors

- None. The method uses ImGui APIs and safely checks component state. It does not throw exceptions or perform error reporting.

## Examples

### Example 1: Rendering a slider with search highlighting
```cpp
Theme::get()->visitSlider(mySearchableSlider);
```
If `mySearchableSlider` was flagged as `ComponentFlags::SearchedFor`, its label is temporarily rendered using the theme’s “searched” color while the slider is drawn. Manipulating the slider updates the component’s value and fires any listeners.

### Example 2: Slider with tooltip and localization
```cpp
Theme::get()->visitSlider(configComponent->getVolumeSlider());
```
This renders the localized slider label through `i18n::get(...)`, constrains its width to 35% of the available region, shows a tooltip from `getDescription()` when hovered, and applies formatting from `getFormat()`. User adjustments are applied back to the component and trigger callbacks automatically.

## Notes

- The slider’s label is localized via `i18n::get(slider->getTitle()).data()` before rendering.
- Width is explicitly set to 35% of the current content area to ensure consistent layout.
- When the component carries the `ComponentFlags::SearchedFor` flag, the label color is temporarily overridden with the theme’s search highlight color using `ImGui::PushStyleColor`/`PopStyleColor`.
- The current slider value is retrieved, passed by reference to `ImGui::SliderFloat`, and written back to the component if the user changes it. `triggerCallback` is invoked with the new value to notify any observers.
- After rendering the control, `handleTooltip` is called with the component’s description, allowing for localized and themed tooltips even for disabled items.
- Item width changes pushed via `ImGui::PushItemWidth` are always balanced with a corresponding `ImGui::PopItemWidth`, ensuring ImGui state remains consistent.

# visitToggle

# `Theme::visitToggle`

## Overview
`Theme::visitToggle` renders and manages a `ToggleComponent` within the current theme’s UI. It chooses between a plain checkbox and a checkbox with expandable settings based on whether the toggle exposes additional option components. The function handles localization of the toggle’s title, displays contextual tooltips and keybind menus, tracks user interaction, and applies changes via the toggle’s callback when the state is flipped.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `toggle` | `ToggleComponent*` | Pointer to the toggle component that should be rendered. The method queries the toggle for its current value, title, flags, description, keybind metadata, and any nested components that should be visited/child-rendered when expanded. Must not be `nullptr`. |

## Returns
- **Type**: `void`
- **Description**: The function performs rendering and side-effectual updates but does not return a value.

## Exceptions/Errors
- None. The method relies on ImGui state and component data but does not throw exceptions. If `toggle` is `nullptr`, behavior is undefined (caller responsibility).

## Examples

### Example 1: Rendering a simple toggle
```cpp
auto* myToggle = /* obtain ToggleComponent */;
Theme theme;

theme.visitToggle(myToggle);
// Renders a localized checkbox with tooltip + keybind handling.
// If the user clicks it, the toggle's value and callback are updated.
```

### Example 2: Rendering a toggle with collapsible settings
```cpp
auto* advancedToggle = /* ToggleComponent with options */;
Theme theme;

theme.visitToggle(advancedToggle);
// Renders a checkbox that can be expanded to reveal child components.
// Each nested component is also visited to draw its controls in the current theme.
```

## Notes
- The method retrieves a localized title via `i18n::get_` before rendering, ensuring proper language support.
- It inspects `toggle->getOptions()` to determine whether to render a standard checkbox (`checkbox`) or a checkbox with additional settings (`checkboxWithSettings`), allowing for nested UI hierarchies.
- Tooltip and keybind handlers are invoked from the checkbox callbacks so that hovering and right-click (or Shift+click) interactions remain consistent regardless of the render path.
- When the toggle state changes (`toggled` becomes `true`), the new value is written back to the component via `setValue`, and `triggerCallback` is executed to propagate the change.
- The checkbox rendering respects `ComponentFlags::SearchedFor`, preserving search/highlight behavior.
- This method should be called within a valid ImGui frame, just after the checkbox (or toggle) is drawn, so `handleTooltip` and `handleKeybindMenu` can correctly detect hovered/clicked items.