# button

# `button`

## Overview
`Megahack::button` renders a fully-styled, full-width ImGui button with custom theming, hover/active animations, and optional search highlighting. In addition to invoking `ImGui::Button`, it draws a pair of accent lines along the left and right edges of the button to match the current theme’s visual language. The button integrates with `ThemeManager` to pick background colors depending on the hovered/active state and optionally uses a searched-item text highlight color.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `text` | `std::string const&` | The label to display inside the button. It is forwarded to ImGui unchanged. |
| `isSearchedFor` | `bool` | When `true`, the text color is changed to the theme’s “searched” text color before rendering, which is useful when the button represents a search result or highlighted entry. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | Returns `true` if the button was pressed during the current ImGui frame. Equivalent to the return value of `ImGui::Button`. |

## Exceptions/Errors
- This function does not throw exceptions. 
- It assumes a valid ImGui and `ThemeManager` context; calling outside of an active ImGui frame or before the theme is initialized may result in undefined behavior (standard ImGui usage constraints apply).

## Examples

### Example 1: Rendering a simple themed button
```cpp
if (megahack.button("Refresh", false)) {
    refreshData();
}
```
This renders a full-width button labeled “Refresh” using the default theme colors. If the user clicks it, the `refreshData()` function is invoked.

### Example 2: Highlighting a searched item
```cpp
bool isResult = (item.name == searchQuery);
if (megahack.button(item.name, isResult)) {
    openItem(item.id);
}
```
Buttons representing search results are rendered with a different text color, helping users visually locate matched entries. Clicking the button opens the selected item.

## Notes
- The button always spans the available horizontal width because `ImGui::PushItemWidth(-1)` is used.
- Style colors for the button, hover, and active states are pushed explicitly to create a transparent background and subtle hover highlights before calling `ImGui::Button`.
- Two vertical lines are drawn at fixed offsets from the button’s left and right edges, using the theme’s current background color. These are scaled by the global UI scale and fade with `ImGui::GetStyle().Alpha` to keep them consistent with the overall UI opacity.
- The function uses `ThemeManager::get()` for styling. Ensure the theme manager has been initialized before calling this method.
- Because this function interacts directly with ImGui styling stacks, it must be called within an active ImGui frame, and its calls to `PushStyleColor`/`PopStyleColor` and `PushItemWidth`/`PopItemWidth` should remain balanced to avoid state corruption.

# checkbox

# `Megahack::checkbox` Documentation

---

## Overview

`Megahack::checkbox` renders a custom, full-width checkbox-like button using Dear ImGui primitives and the project’s `ThemeManager`. Internally it leverages `ImGui::Button` for interaction and draws its “check” indicator manually. When the user clicks the button, the referenced boolean state is toggled. You can also inject a lightweight callback (`postDraw`) immediately after the button is drawn (but before the manual check‐box rectangle is rendered).

---

## Function Signature

```cpp
bool Megahack::checkbox(
    std::string const&      label,
    bool&                   value,
    bool                    isSearchedFor,
    FunctionRef<void()>     postDraw
) const;
```

---

## Parameters

| Name            | Type                       | Description                                                                                                                                                    |
| --------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`         | `std::string const&`       | The text label to display on the button. It will span the full available width.                                                                                 |
| `value`         | `bool&`                    | Reference to the underlying boolean state. If the button is clicked, `value` is toggled (`true`→`false`, `false`→`true`).                                       |
| `isSearchedFor` | `bool`                     | If `true`, the label text is colored with the “searched” highlight color; otherwise it uses the normal active/disabled text color from `ThemeManager`.          |
| `postDraw`      | `FunctionRef<void()>`      | A callback invoked **after** the `ImGui::Button` call (and before drawing the check indicator). Useful for custom rendering or recording additional draw data. |

---

## Return Value

| Type   | Description                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------- |
| `bool` | Returns `true` if the button was clicked (i.e., the state was toggled), otherwise returns `false`. |

---

## Exceptions / Error Handling

- **Exceptions**: This function does **not** explicitly throw C++ exceptions.
- **ImGui Context**: Invoking outside of a valid Dear ImGui frame or window context may lead to undefined behavior or asserts within ImGui.
- **ThemeManager**: If `ThemeManager::get()` returns `nullptr` (e.g., not initialized), dereferencing will cause a crash. Ensure the theme system is initialized before calling this method.

---

## Usage Examples

### Example 1: Basic Checkbox

```cpp
#include "Megahack.h"    // for Megahack
#include <imgui.h>

void renderSettingsWindow(Megahack& megahack) {
    static bool showFeature = false;

    ImGui::Begin("Settings");

    // Render a simple checkbox; no special post-draw logic, no search highlight.
    megahack.checkbox("Enable Super Feature", showFeature, /*isSearchedFor*/ false, []() {
        // No-op postDraw
    });

    ImGui::End();
}
```

### Example 2: Highlighted (Search‐able) Checkbox with Post‐Draw

```cpp
#include "Megahack.h"
#include <imgui.h>
#include <string>

// Simulated search filter
static std::string currentFilter = "AutoSave";

void renderAdvancedSettings(Megahack& megahack) {
    static bool autoSaveEnabled = true;

    ImGui::Begin("Advanced Settings");

    // Determine if this label matches the search filter (case-insensitive substring)
    bool isMatch = 
        std::search(
            "AutoSave", "autosave",
            currentFilter.begin(), currentFilter.end(),
            [](char a, char b){ return tolower(a) == tolower(b); }
        ) != std::string::npos;

    // Render and hook into postDraw to display a tooltip on hover
    megahack.checkbox("AutoSave", autoSaveEnabled, isMatch, [&]() {
        if (ImGui::IsItemHovered()) {
            ImGui::SetTooltip("Automatically saves your work every few minutes.");
        }
    });

    ImGui::End();
}
```

---

## Notes & Implementation Details

- **Full-Width Button**:  
  The call to `ImGui::PushItemWidth(-1)` makes the button occupy the full available content width; it is popped at the end of the method.

- **Style Pushing/Popping**:  
  The function temporarily overrides four style colors (`Text`, `Button`, `ButtonHovered`, `ButtonActive`) and one style variable (`ButtonTextAlign`) to achieve the custom appearance. All pushes are balanced by corresponding pops.

- **Manual Check‐Indicator Drawing**:  
  After rendering the button and executing `postDraw()`, a small filled rectangle is drawn at the right end of the item to represent the “checked” state. Its color and alpha are derived from the theme’s checkbox foreground color (or disabled color) and multiplied by the window’s global alpha.

- **`postDraw` Callback**:  
  This is invoked **before** drawing the checkbox indicator. You can use it for side‐effects such as showing tooltips, recording draw positions, or injecting additional ImGui calls related to this item.

- **Search Highlighting**:  
  If `isSearchedFor` is `true`, the label text is rendered with the theme’s “searched color,” making it easier to spot matching items in a filtered list.

- **Performance Considerations**:  
  - Keep the `postDraw` callback lightweight.  
  - Avoid frequent dynamic allocations in the hot UI path (e.g., constructing large strings).

- **Thread Safety**:  
  Must be called on the main/UI thread where ImGui is active. `ThemeManager` is typically a singleton accessed from the same thread.

---

**End of `Megahack::checkbox` Documentation**.

# checkboxWithSettings

```markdown
# `Megahack::checkboxWithSettings`

Render a custom‐styled toggle button (checkbox) with an adjacent “settings” arrow that opens a popup for additional options. This helper encapsulates theming, layout, search‐highlighting, value toggling, post‐draw hooks, and a settings popup — all in one convenient function.

---

## Overview

`checkboxWithSettings` draws two side‑by‑side ImGui buttons:

1. **Toggle Button**  
   - Displays `label`.  
   - Toggles the referenced boolean `value` when clicked.  
   - Applies a special highlight if `isSearchedFor == true`.  

2. **Arrow Button**  
   - Renders a small triangle on the right that, when clicked, opens an ImGui popup.  
   - The popup’s contents are provided by the `callback` function.

Internally, it leverages your `ThemeManager` for colors and scaling, adjusts styles/spacing/text alignment, invokes a `postDraw` hook for custom overlay drawing, and manages unique popup identifiers to avoid ImGui ID collisions.

---

## Function Signature

```cpp
bool Megahack::checkboxWithSettings(
    std::string const&      label,
    bool&                   value,
    bool                    isSearchedFor,
    FunctionRef<void()>     callback,
    FunctionRef<void()>     postDraw,
    std::string const&      popupId = ""
) const;
```

---

## Parameters

| Name           | Type                       | Description |
|:--------------:|:--------------------------:|:------------|
| `label`        | `const std::string &`      | Text to display on the main toggle button. Also used to derive a default popup ID if none is provided. |
| `value`        | `bool &`                   | Reference to the toggle state. Clicking the main button flips this value. |
| `isSearchedFor`| `bool`                     | If `true`, renders the label in the “search highlight” color from the theme. |
| `callback`     | `FunctionRef<void()>`      | Invoked to draw the contents of the popup when the arrow button is clicked. |
| `postDraw`     | `FunctionRef<void()>`      | Invoked immediately after the main button is drawn; useful for drawing badges, tooltips, icons, etc. |
| `popupId`      | `const std::string &`      | Optional explicit ImGui popup identifier. If empty, defaults to `##<label>`. |

---

## Return Value

```cpp
bool
```

- **`true`**  if the main toggle button was clicked (and `value` was flipped).  
- **`false`** otherwise.

---

## Exceptions / Error Handling

`checkboxWithSettings` does not itself catch exceptions. Be aware that the following calls **may** throw or assert:

- **`ThemeManager::get()`** – if the theme subsystem is uninitialized.  
- **`fmt::format()`** – on formatting errors or memory allocation failures.  
- **`ImGui::`** calls – assertions or undefined behavior if used outside an active ImGui frame.  
- **User Callbacks (`callback`, `postDraw`)** – any exception thrown here will propagate outwards.

**Recommendation**:  
- Ensure you are inside a valid ImGui frame (`Begin()`/`End()` pair) before invoking this function.  
- Wrap heavy logic inside your `callback` or `postDraw` in try/catch if you want to isolate errors.

---

## Examples

### Example 1: Basic “Enable Feature” Toggle with Quality Settings Popup

```cpp
// In your settings UI code:
bool enableShadows = false;

if (megahack.checkboxWithSettings(
    "Enable Shadows",
    enableShadows,
    /* isSearchedFor */ false,
    /* callback */ [&]() {
        // Inside popup: quality selection
        static int quality = 2;
        ImGui::Text("Shadow Quality:");
        ImGui::Combo("##shadowQ", &quality,
                     "Low\0"
                     "Medium\0"
                     "High\0"
                     "Ultra\0");
    },
    /* postDraw */ []() {
        // Draw a tooltip if hovered
        if (ImGui::IsItemHovered()) {
            ImGui::SetTooltip("Toggle dynamic shadow rendering");
        }
    }
)) {
    // The value of enableShadows just flipped.
    applyShadowSetting(enableShadows);
}
```

### Example 2: Debug Overlay Toggle with “NEW” Badge and Custom Popup ID

```cpp
// Suppose we have multiple debug toggles with identical labels in different sections:
bool showMemoryStats = true;

megahack.checkboxWithSettings(
    "Show Stats",
    showMemoryStats,
    /* isSearchedFor */ true,  // highlight as a search result
    /* callback */ [&]() {
        ImGui::TextWrapped("Adjust sampling rate for memory statistics:");
        static float interval = 0.5f;
        ImGui::SliderFloat("Interval (s)", &interval, 0.1f, 2.0f);
    },
    /* postDraw */ []() {
        // Draw a small "NEW" badge on the right edge of the toggle when first exposed
        ImGui::SameLine();
        ImGui::TextColored({1, 0.5f, 0, 1}, "NEW");
    },
    /* popupId */ "##debug_memory_stats_settings"  // custom unique ID
);
```

---

## Notes

- **Theming & Scaling**  
  Uses `ThemeManager::get()` to fetch colors (`getCheckboxForegroundColor()`, `getButtonDisabledForeground()`, `getSearchedColor()`) and the global UI scale (`getGlobalScale()`).

- **Layout Adjustments**  
  - Pushes full‑width (`PushItemWidth(-1)`).  
  - Overrides `ItemSpacing` and `ButtonTextAlign` for a compact, left‑aligned look.  
  - Manually draws a filled triangle for the settings arrow to match theme colors.  

- **Unique ImGui IDs**  
  - By default, the popup ID is generated as `##<label>`.  
  - If you have multiple popups with the same label in one window, supply a unique `popupId` to avoid collisions.

- **Popup Size Constraint**  
  Sets a minimum popup width of `240 * globalScale` to ensure readability, with an unbounded maximum.

- **Return Value Semantics**  
  The return value indicates **only** whether the toggle button was clicked during this frame. It does **not** reflect whether the popup was opened. Use `value` directly to inspect the new on/off state.

---

*End of documentation for `Megahack::checkboxWithSettings`.*
```