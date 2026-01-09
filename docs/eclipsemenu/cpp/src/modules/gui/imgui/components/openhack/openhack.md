# ModernCheckbox

```markdown
# `ModernCheckbox`

## Overview
`ModernCheckbox` renders a modern-looking checkbox button using ImGui styling overrides. It draws a full-width button whose color reflects the checkbox state, handles optional search/highlight and settings space, and toggles the provided boolean value when clicked. This helper centralizes consistent theming for checkbox-like toggles within the UI.

## Parameters
| Name          | Type                              | Description |
| ------------- | --------------------------------- | ----------- |
| `label`       | `std::string const&`              | The visible text label that appears on the button. |
| `value`       | `bool&`                           | Reference to the boolean state that the checkbox reflects and toggles. |
| `isSearchedFor` | `bool`                          | Whether the checkbox matches a current search/filter, which applies a highlighted text color. |
| `hasSettings` | `bool`                            | Indicates if the checkbox row includes an adjacent settings widget, which reduces the button’s available width. |
| `postDraw`    | `FunctionRef<void()>`             | Callback invoked immediately after drawing the button; used to render additional UI elements that should align with the checkbox row. |

## Returns
- `bool` – `true` if the checkbox button was clicked (i.e., the user toggled the value); otherwise `false`.

## Exceptions/Errors
- This function does not throw exceptions or report errors; it relies on ImGui state and assumes valid styling contexts.

## Examples
```cpp
bool showFeature = false;
ModernCheckbox("Enable Feature", showFeature, false, false, []() {
    ImGui::SameLine();
    ImGui::TextDisabled("(requires restart)");
});
```

```cpp
bool autoUpdate = true;
const bool isSearchMatch = SearchUtils::IsMatch("Auto Update");
ModernCheckbox("Auto Update", autoUpdate, isSearchMatch, true, []() {
    ImGui::SameLine();
    ImGui::PushStyleColor(ImGuiCol_Text, ImColor(255, 165, 0));
    ImGui::Text("Settings");
    ImGui::PopStyleColor();
});
```

## Notes
- The checkbox appearance is implemented as a styled button to achieve a flat, modern look; the text color switches between a checkmark color, a disabled color, or a search-highlight color depending on state.
- Width is based on the available content region. When `hasSettings` is `true`, the width is reduced by 13% to make room for additional controls rendered in the `postDraw` callback.
- Style pushes (`PushStyleColor`/`PushStyleVar`) are balanced with corresponding pops to avoid leaking ImGui state.
- `postDraw` gives callers flexibility to render inline controls (like settings icons or helper text) immediately after the checkbox without breaking the layout.

# button

```markdown
# `button`

## Overview
Creates and renders a flexible, themed button that adapts to the current UI context. The method centralizes styling (text color, background, hover, and active states) using the shared theme manager while honoring search state to highlight relevant entries. It returns whether the button was pressed, allowing UI logic to react accordingly.

## Parameters
| Name            | Type                                | Description |
|-----------------|-------------------------------------|-------------|
| `text`          | `const std::string&`                | The label displayed on the button. Supports any string suitable for rendering via ImGui. |
| `isSearchedFor` | `bool`                              | Indicates if the button corresponds to a currently searched/filtered item. When `true`, the text color switches to the search highlight color defined in the theme. |

## Returns
| Type     | Description |
|----------|-------------|
| `bool`   | `true` if the button was pressed during the current frame; otherwise `false`. |

## Exceptions/Errors
- This function does not explicitly throw exceptions.
- It assumes the underlying `ThemeManager` and ImGui context are properly initialized. Calling it before either would result in undefined behavior (typically runtime errors or crashes within ImGui).

## Examples

### Example 1: Standard Themed Button
```cpp
if (OpenHack::button("Refresh Data", false)) {
    reloadData();
}
```
Renders a standard themed button. When clicked, `reloadData()` is invoked to refresh application content.

### Example 2: Highlighted Search Result
```cpp
bool isMatch = (item.name == currentSearch);
if (OpenHack::button(item.name, isMatch)) {
    selectItem(item);
}
```
Displays each item as a button. If the item matches the current search term, it uses the search highlight color to distinguish it.

## Notes
- Leverages `ImGui::PushStyleColor`/`PopStyleColor` to temporarily override button colors without affecting other widgets.
- Adjusts alpha channels on button background colors (`0.4` for normal, `0.5` for hover, `0.6` for active) to ensure subtle visual feedback.
- Sets item width to fill available horizontal space via `ImGui::PushItemWidth(-1)`, making the button responsive to layout constraints.
- Assumes the global `ThemeManager` returns colors convertible to `ImVec4`; it casts theme colors to `ImVec4` before pushing them to ImGui.
- Must be called within a valid ImGui frame/context; improper use can cause ImGui assertions or rendering issues.
```

# checkbox

## Overview
`OpenHack::checkbox` is a convenience wrapper that renders a modern, full-width checkbox-style button by delegating to `ModernCheckbox`. It wires up a label, bound boolean state, optional search highlighting, and a post-draw hook while enforcing that there is no adjacent settings widget for this specific usage.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `label` | `std::string const&` | The text label displayed on the checkbox button. |
| `value` | `bool&` | Reference to the boolean that represents the checkbox’s current state; toggled when the checkbox is clicked. |
| `isSearchedFor` | `bool` | Indicates whether this checkbox matches the current search/filter, which can change its visual styling. |
| `postDraw` | `FunctionRef<void()>` | Optional callback invoked just after drawing the checkbox, allowing inline rendering of supplementary controls or text aligned with the checkbox row. |

## Returns
- `bool` – Returns `true` when the checkbox button was clicked (i.e., the bound boolean was toggled); otherwise `false`.

## Exceptions/Errors
- This function does not throw exceptions or report errors. It assumes a valid ImGui context and styling state managed by `ModernCheckbox`.

## Examples
```cpp
bool enableLogging = false;
bool wasClicked = OpenHack::checkbox(
    "Enable Detailed Logging",
    enableLogging,
    false,
    []() {
        ImGui::SameLine();
        ImGui::TextDisabled("(requires restart)");
    }
);
if (wasClicked) {
    OpenHack::ApplyLoggingConfig(enableLogging);
}
```

```cpp
bool showAdvanced = true;
const bool isSearchMatch = SearchUtils::IsMatch("Advanced");
OpenHack::checkbox(
    "Show Advanced Options",
    showAdvanced,
    isSearchMatch,
    []() {
        ImGui::SameLine();
        ImGui::TextColored(ImGui::GetStyleColorVec4(ImGuiCol_TextDisabled), "Ctrl+Shift+A");
    }
);
```

## Notes
- Internally forwards all arguments to `ModernCheckbox` with `hasSettings` fixed to `false`, ensuring the checkbox occupies the full width of its row.
- The `postDraw` callback remains available for inline helpers (icons, hotkey hints, etc.) while maintaining consistent alignment with the checkbox.
- Since this is a thin wrapper focused on common checkbox usage, styling and width handling are delegated entirely to `ModernCheckbox`.
- No additional ImGui state management (push/pop) is performed here; it relies on `ModernCheckbox` to keep ImGui styling balanced.

# checkboxWithSettings

# `checkboxWithSettings`

---

## Overview

`checkboxWithSettings` renders a modern‐styled, full‑width checkbox (via `ModernCheckbox`) with an adjacent “settings” arrow that opens a configurable popup. It combines consistent theming for toggles with inline controls (via `postDraw`) and a collapsible settings panel (via `callback`). Internally, it leverages ImGui styling overrides, a `ThemeManager` for colors, and ImGui popups to deliver a compact, reusable UI pattern.

---

## Syntax

```cpp
bool OpenHack::checkboxWithSettings(
    std::string const&      label,
    bool&                   value,
    bool                    isSearchedFor,
    FunctionRef<void()>     callback,
    FunctionRef<void()>     postDraw,
    std::string const&      popupId
) const;
```

---

## Parameters

| Name            | Type                          | Description                                                                                                                                         |
| --------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`         | `std::string const&`          | The visible text label displayed next to the checkbox.                                                                                              |
| `value`         | `bool&`                       | Reference to the boolean state that the checkbox reflects and toggles.                                                                              |
| `isSearchedFor` | `bool`                        | If `true`, applies a “search‐match” highlight color to the label (useful when filtering UI elements).                                               |
| `callback`      | `FunctionRef<void()>`         | Invoked inside the popup window when the settings arrow is clicked. Use this to draw detailed controls or configuration options in the dropdown.    |
| `postDraw`      | `FunctionRef<void()>`         | Invoked immediately after drawing the main checkbox/button but before the settings arrow. Ideal for inline widgets (icons, helper text, etc.).     |
| `popupId`       | `std::string const&`          | Optional override for the popup’s ImGui ID. If empty, the function falls back to `##<label>` as the identifier.                                     |

---

## Returns

| Type    | Description                                                                                   |
| ------- | --------------------------------------------------------------------------------------------- |
| `bool`  | Returns the same boolean flag from `ModernCheckbox`: `true` if the user clicked/toggled the checkbox, otherwise `false`. |

---

## Exceptions / Error Handling

- **No exceptions thrown** by this function itself.
- Relies on a valid ImGui context and a properly initialized `ThemeManager`.  
- Misuse (e.g., duplicate popup IDs, invalid ImGui calls) can break the ImGui state but will not generate C++ exceptions.

---

## Examples

### Example 1: Simple checkbox with inline settings icon and a popup color picker

```cpp
bool enableLighting = false;
OpenHack openHack;

openHack.checkboxWithSettings(
    "Enable Lighting",
    enableLighting,
    false,  // Not in search highlight
    // callback: Draw contents inside the popup
    [&](){
        static ImColor lightColor = ImColor(255, 255, 200);
        ImGui::Text("Light Color:");
        ImGui::SameLine();
        ImGui::ColorEdit3("##light_color", reinterpret_cast<float*>(&lightColor));
    },
    // postDraw: Draw a small gear icon next to the checkbox
    [&](){
        ImGui::SameLine();
        ImGui::TextDisabled(ICON_FA_COG);
    },
    // popupId: optional custom ID (can be empty to default to "##Enable Lighting")
    ""
);
```

### Example 2: Checkbox with search highlight and custom popup ID

```cpp
bool autoSave = true;
bool isMatch = SearchUtils::isMatch("Auto Save");

openHack.checkboxWithSettings(
    "Auto Save",
    autoSave,
    isMatch,
    // callback: show autosave interval slider
    [&](){
        ImGui::Text("Interval (sec):");
        static int interval = 60;
        ImGui::SliderInt("##autosave_interval", &interval, 10, 300);
    },
    // postDraw: display current interval inline
    [&](){
        ImGui::SameLine();
        ImGui::TextColored(ImVec4(0.7f, 0.7f, 0.2f, 1.0f), "(%d s)", interval);
    },
    // popupId: enforce a unique popup name
    "autosave_settings_popup"
);
```

---

## Notes

1. **ModernCheckbox Integration**  
   The function delegates the main toggle rendering to `ModernCheckbox(label, value, isSearchedFor, true, postDraw)`, where the `true` flag indicates that a settings arrow (and reduced button width) will follow.

2. **Styling & Theming**  
   - Obtains colors from `ThemeManager::get()`:  
     - Checkmark color when enabled  
     - Disabled color when unchecked  
     - Search‐highlight color when `isSearchedFor == true`  
   - Pushes/Pops four ImGui style colors (`Text`, `Button`, `ButtonHovered`, `ButtonActive`) around the arrow button to ensure consistent theming without leaking state.

3. **Popup Mechanics**  
   - Calculates an arrow button width based on 18% of the available content region (`availWidth * 0.18f`).  
   - Opens the popup with `ImGui::OpenPopup(popupName)` when the arrow is clicked.  
   - Uses `ImGui::BeginPopup`/`EndPopup` with size constraints to render the `callback()` content inside a resizable panel.

4. **Popup ID Resolution**  
   - If `popupId` is non‐empty, that string is used verbatim.  
   - Otherwise, uses `##<label>` as a unique identifier to avoid interfering with other UI elements that share the same visual label.

5. **Size Constraints**  
   - Enforces a minimum popup width of `240 * globalScale` (height unconstrained) and no upper bound, ensuring usability across different DPI scales.

6. **Thread Safety**  
   - This function must be called from the main/UI thread within an active ImGui frame. It does not handle thread‐crossing.

---

*End of `checkboxWithSettings` documentation.*

# init

# `OpenHack::init()`

---

## Overview

`OpenHack::init()` is a convenience initializer that configures a couple of global styling options in Dear ImGui. Specifically, it:

- Left-aligns the window title text (`WindowTitleAlign.x = 0.0f`) while vertically centering it (`WindowTitleAlign.y = 0.5f`).
- Moves the window menu button to the right side of the title bar (`WindowMenuButtonPosition = ImGuiDir_Right`).

Use this method once—after creating an ImGui context but before your first frame—to apply these style tweaks application‑wide.

---

## Signature

```cpp
void OpenHack::init() const;
```

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | This method takes no parameters. |

---

## Returns

| Return Type | Description            |
|:-----------:|:----------------------:|
| `void`      | No return value.       |

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by this method.
- **Precondition**: An active ImGui context must exist when calling this function.  
  If no context has been created (via `ImGui::CreateContext()`), calling `ImGui::GetStyle()` results in undefined behavior.

---

## Examples

### Example 1: Basic Application Initialization

```cpp
#include "OpenHack.h"
#include <imgui.h>

int main()
{
    // 1) Setup ImGui context
    ImGui::CreateContext();

    // 2) Configure global ImGui style via OpenHack
    OpenHack hack;
    hack.init();

    // 3) (Optional) Initialize your renderer/platform bindings…
    //    ImGui_ImplGlfw_InitForOpenGL(window, true);
    //    ImGui_ImplOpenGL3_Init("#version 130");

    // 4) Main loop
    while (!glfwWindowShouldClose(window))
    {
        ImGui_ImplOpenGL3_NewFrame();
        ImGui_ImplGlfw_NewFrame();
        ImGui::NewFrame();

        // Your ImGui windows go here
        ImGui::Begin("Demo Window");
        ImGui::Text("Hello, world!");
        ImGui::End();

        ImGui::Render();
        ImGui_ImplOpenGL3_RenderDrawData(ImGui::GetDrawData());
        glfwSwapBuffers(window);
        glfwPollEvents();
    }

    // Cleanup
    ImGui_ImplOpenGL3_Shutdown();
    ImGui_ImplGlfw_Shutdown();
    ImGui::DestroyContext();
    return 0;
}
```

### Example 2: Customizing Style Mid‑Flight

You might want to reset or reapply the `OpenHack` style at runtime (for example, after the user switches a theme):

```cpp
#include "OpenHack.h"
#include <imgui.h>

// Somewhere in your UI code:
void onUserSwitchesTheme(bool darkMode)
{
    // (Re)create or update your ImGui context or theme
    ImGui::StyleColorsDark();  // or StyleColorsLight()

    // Reapply the OpenHack style overrides
    static OpenHack hack;
    hack.init();
}

// Then later in your render loop…
ImGui::NewFrame();
onUserSwitchesTheme(userChoseDarkMode);
ImGui::Begin("Settings");
ImGui::Text("Current theme is %s.", userChoseDarkMode ? "Dark" : "Light");
ImGui::End();
ImGui::Render();
```

---

## Notes

- **Global State**: ImGui’s style is global per context. Calling this method will affect _all_ subsequent windows until you change the style again.
- **Normalized Alignment**:  
  `WindowTitleAlign` uses normalized coordinates in the range `[0.0f, 1.0f]`.  
  - `x = 0.0f` → left‑aligned, `x = 1.0f` → right‑aligned.  
  - `y = 0.0f` → top, `y = 0.5f` → vertically centered (as used here), `y = 1.0f` → bottom.
- **Menu Button Position**:  
  `WindowMenuButtonPosition = ImGuiDir_Right` moves the collapse/close button to the right of the title bar.  
- **Idempotence**: It is safe to call `init()` multiple times; style settings will simply be overwritten with the same values.
- **Context Management**:  
  If you use multiple ImGui contexts, ensure you call `OpenHack::init()` on the correct (active) context by switching contexts with `ImGui::SetCurrentContext()` before initialization.  

---

*End of Documentation*

# prepareInput

# `prepareInput`

---

A utility function for customizing the appearance of ImGui input widgets by removing their default frame background and drawing a subtle bottom border. This creates a clean, “line-only” style input field that integrates smoothly with custom themes.

---

## Overview

`prepareInput` pushes transparent frame styles and draws a single horizontal line at the bottom of the input region. It is intended to be called immediately before you invoke an ImGui input widget (e.g., `ImGui::InputText`, `ImGui::InputFloat`, etc.). The resulting effect is a flat, border-bottom–only input field whose width can be scaled relative to the available content region.

---

## Function Signature

```cpp
static void prepareInput(float widthFactor);
```

---

## Parameters

| Name         | Type    | Description |
|--------------|---------|-------------|
| `widthFactor`| `float` | A multiplier for the horizontal length of the bottom border line. Typical values are in the range `[0.0f, 1.0f]`, where:<br> - `0.0f` = no line at all<br> - `1.0f` = line spans the entire available content width<br> - Values >1.0f draw beyond the content region; values <0.0f invert the direction. |

---

## Returns

This function does **not** return a value.

```cpp
// Return type
void
```

---

## Exceptions / Errors

- **ImGui Context:** Calling this function requires a valid ImGui context (`ImGui::Begin()` / `ImGui::End()` must bracket your calls).  
- **ThemeManager:** Internally, the function fetches the global scale and button background color via `ThemeManager::get()`. Ensure your `ThemeManager` singleton is initialized and returns valid values; otherwise, you may encounter null-pointer dereferences or invalid color data.  
- **No Error Throwing:** The function itself does not throw C++ exceptions.

---

## Usage Examples

Below are two practical examples demonstrating how to integrate `prepareInput` with common ImGui input widgets. Notice that after drawing the input, you must balance the three style color pushes with a matching `ImGui::PopStyleColor(3)`.

---

### Example 1: Full-Width Text Input Field

```cpp
// Somewhere in your render loop:
ImGui::Begin("User Settings");

// Prepare a full-width input (100% of content region)
MyGuiUtils::prepareInput(1.0f);

// Optionally set next item width to match the same widthFactor
ImGui::SetNextItemWidth(ImGui::GetContentRegionAvail().x);

// Actual input widget
static char username[64] = "";
ImGui::InputText("##username", username, IM_ARRAYSIZE(username));

// Pop the 3 style colors we pushed in prepareInput
ImGui::PopStyleColor(3);

ImGui::End();
```

---

### Example 2: Half-Width Float Input Field

```cpp
// In your options pane:
ImGui::Begin("Performance Tuner");

// Prepare a half-width input (50% of content region)
MyGuiUtils::prepareInput(0.5f);

// Force the item width to half available width
ImGui::SetNextItemWidth(ImGui::GetContentRegionAvail().x * 0.5f);

// Numeric input widget
static float refreshRate = 60.0f;
ImGui::InputFloat("##refreshRate", &refreshRate, 0.1f, 1.0f, "%.1f Hz");

// Restore the previous style colors
ImGui::PopStyleColor(3);

ImGui::End();
```

---

## Notes & Implementation Details

1. **Style Push/Pop Balance**  
   - `prepareInput` internally calls:
     ```cpp
     ImGui::PushStyleColor(ImGuiCol_FrameBg,        ImVec4(0, 0, 0, 0));
     ImGui::PushStyleColor(ImGuiCol_FrameBgHovered, ImVec4(0, 0, 0, 0));
     ImGui::PushStyleColor(ImGuiCol_FrameBgActive,  ImVec4(0, 0, 0, 0));
     ```
   - **You must** call `ImGui::PopStyleColor(3)` after your input widget to restore the previous style state.

2. **Bottom Border Line**  
   - Drawn at vertical offset of `24 * globalScale` pixels from the current cursor Y position:
     ```cpp
     auto scale = ThemeManager::get()->getGlobalScale();
     drawList->AddLine(
         ImVec2(cursorPos.x, cursorPos.y + 24 * scale),
         ImVec2(cursorPos.x + width, cursorPos.y + 24 * scale),
         borderColor
     );
     ```
   - `borderColor` is derived from your button background color with 40% opacity.

3. **Width Calculation**  
   - `float width = ImGui::GetContentRegionAvail().x * widthFactor;`  
   - If you require pixel-precise width or want to clamp the factor to `[0,1]`, handle that in calling code.

4. **Z-Ordering**  
   - The line is rendered immediately, behind subsequent widgets (so the input text and caret remain on top).

5. **Customization**  
   - You can easily modify the line thickness, color alpha, or vertical offset by adjusting this function (or by forking and extending it).

---

By following this pattern, you’ll achieve a sleek, modern input field that relies solely on a thin underline—ideal for minimalistic or material-inspired UIs.

# visitFloatToggle

```markdown
# `prepareInput`

A utility function for customizing the appearance of Dear ImGui input widgets by removing their default frame background and drawing a subtle bottom border. The result is a clean, “underline-only” input field that integrates seamlessly with custom themes.

---

## Function Signature

```cpp
static void prepareInput(float widthFactor);
```

---

## Overview

Calling `prepareInput` immediately before an ImGui input widget (e.g. `ImGui::InputText`, `ImGui::InputFloat`, etc.) will:

1. Push three transparent frame‐background style colors (normal, hovered, active).
2. Draw a single horizontal line (bottom border) of configurable length beneath the input region.

This produces a flat, material‑inspired input field with only an underline, ideal for minimalistic or custom‐themed UIs.

---

## Parameters

| Name          | Type  | Description                                                                                                                                                                              |
|---------------|-------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `widthFactor` | `float` | A multiplier for the horizontal length of the underline relative to the available content width.<br>• `0.0f` = no line drawn<br>• `1.0f` = spans the full content width<br>• `<0.0f` or `>1.0f` will invert or extend beyond the region |

---

## Return Value

This function does **not** return a value.

```cpp
void prepareInput(float widthFactor);
```

---

## Exceptions / Errors

- **ImGui Context Required**  
  Must be called between `ImGui::Begin()` and `ImGui::End()`. Calling it outside an active ImGui context leads to undefined behavior.

- **ThemeManager Initialization**  
  Internally fetches `ThemeManager::get()->getGlobalScale()` and the button background color. If your `ThemeManager` singleton is not initialized, you may experience null‐pointer dereferences or invalid color data.

- **No C++ Exceptions**  
  This function does not throw any C++ exceptions.

---

## Usage Examples

### Example 1: Full‑Width Text Input Field

```cpp
ImGui::Begin("User Settings");

// 1. Prepare a full‑width underline (100% of available width)
MyGuiUtils::prepareInput(1.0f);
// 2. Optionally force the next item width to match
ImGui::SetNextItemWidth(ImGui::GetContentRegionAvail().x);

// 3. Draw your input widget
static char username[64] = "";
ImGui::InputText("##username", username, IM_ARRAYSIZE(username));

// 4. Pop the three style colors pushed in prepareInput
ImGui::PopStyleColor(3);

ImGui::End();
```

### Example 2: Half‑Width Float Input Field

```cpp
ImGui::Begin("Performance Tuner");

// 1. Prepare a half‑width underline (50% of available width)
MyGuiUtils::prepareInput(0.5f);
// 2. Force the item width to half the content region
ImGui::SetNextItemWidth(ImGui::GetContentRegionAvail().x * 0.5f);

// 3. Draw a float input
static float refreshRate = 60.0f;
ImGui::InputFloat("##refreshRate", &refreshRate, 0.1f, 1.0f, "%.1f Hz");

// 4. Restore the previous style colors
ImGui::PopStyleColor(3);

ImGui::End();
```

---

## Notes & Implementation Details

1. **Style Push/Pop Balance**  
   Internally, `prepareInput` does:
   ```cpp
   ImGui::PushStyleColor(ImGuiCol_FrameBg,        ImVec4(0, 0, 0, 0));
   ImGui::PushStyleColor(ImGuiCol_FrameBgHovered, ImVec4(0, 0, 0, 0));
   ImGui::PushStyleColor(ImGuiCol_FrameBgActive,  ImVec4(0, 0, 0, 0));
   ```
   You **must** call `ImGui::PopStyleColor(3)` after your input widget to restore the prior style state.

2. **Drawing the Underline**  
   A horizontal line is added at a fixed vertical offset beneath the input:
   ```cpp
   auto drawList   = ImGui::GetWindowDrawList();
   auto cursorPos  = ImGui::GetCursorScreenPos();
   float scale     = ThemeManager::get()->getGlobalScale();
   float width     = ImGui::GetContentRegionAvail().x * widthFactor;
   ImU32 borderCol = ImGui::GetColorU32(buttonBgColor * ImVec4(1,1,1,0.4f));

   drawList->AddLine(
       { cursorPos.x,           cursorPos.y + 24.0f * scale },
       { cursorPos.x + width,   cursorPos.y + 24.0f * scale },
       borderCol
   );
   ```
   - **Vertical Offset:** `24 * globalScale` pixels below the current cursor Y-position.  
   - **Opacity:** Border color uses 40% alpha of the button background color.

3. **Z‑Ordering**  
   The line is drawn immediately to the window’s background draw list, ensuring the input text and caret render on top.

4. **Width Computation**  
   ```cpp
   float width = ImGui::GetContentRegionAvail().x * widthFactor;
   ```
   If you need to clamp, snap to pixels, or apply other constraints, do so in your calling code.

5. **Customization**  
   You can fork or modify `prepareInput` to adjust:
   - Line thickness  
   - Vertical offset  
   - Color alpha  
   - Width clamping or snapping  
   - Any other aesthetic details to match your theme

---

By following this pattern, you’ll achieve a sleek, modern input style with only an underline—perfect for minimalistic or material-inspired interfaces.
```


# visitInputFloat

# `OpenHack::visitInputFloat`

Customize the styling and rendering of an ImGui float‐input widget within the OpenHack theme. This override applies a “line-only” underline style (35% width of the available region), delegates the actual widget rendering to the base `Theme::visitInputFloat`, and then restores the pushed style colors.

---

## Overview

`visitInputFloat` is a theme hook that:

1. **Prepares** the input widget for a flat, underline‐only appearance by calling `prepareInput(0.35f)`.
2. **Delegates** the rendering of the float input to `Theme::visitInputFloat`, preserving all standard behavior (value editing, step buttons, tooltip, etc.).
3. **Restores** the ImGui style stack by popping the three style colors pushed by `prepareInput`.

This ensures a consistent, minimalist input field—ideal for property inspectors, settings panels, or any UI that requires a clean, material‑inspired look.

---

## Function Signature

```cpp
void OpenHack::visitInputFloat(InputFloatComponent* inputFloat) const;
```

---

## Parameters

| Name         | Type                        | Description                                                                          |
|--------------|-----------------------------|--------------------------------------------------------------------------------------|
| `inputFloat` | `InputFloatComponent*`      | Pointer to the float‐input component to render. Must be non-null and properly initialized. |

---

## Returns

This function does **not** return a value.

```cpp
// Return type
void
```

---

## Exceptions / Errors

- **ImGui Context Required:** Must be called between `ImGui::Begin()` and `ImGui::End()`.  
- **Valid ThemeManager:** Internally, `prepareInput` queries `ThemeManager::get()`. Ensure your `ThemeManager` singleton is initialized before any UI rendering to avoid null-pointer dereferences.  
- **Null Pointer:** Passing a `nullptr` for `inputFloat` will lead to undefined behavior.  
- **No C++ Exceptions:** This method does not throw C++ exceptions itself.

---

## Usage Examples

Below are two examples illustrating how to integrate `visitInputFloat` into your rendering loop. Note that you **do not** need to manually call `ImGui::PopStyleColor(3)` here—`visitInputFloat` handles the pop internally.

### Example 1: Rendering a “Refresh Rate” Field in a Settings Window

```cpp
#include "OpenHackTheme.h"
#include "InputFloatComponent.h"

// Somewhere in your UI rendering code:
void ShowPerformancePanel(OpenHack& openHackTheme)
{
    ImGui::Begin("Performance Settings");

    static float refreshRate = 60.0f;
    // Create an InputFloatComponent (label, pointer, step, stepFast, format)
    InputFloatComponent refreshRateInput(
        "Refresh Rate (Hz)", &refreshRate, 0.1f, 1.0f, "%.1f"
    );

    // Let the OpenHack theme style & draw the input
    openHackTheme.visitInputFloat(&refreshRateInput);

    ImGui::End();
}
```

### Example 2: Editing Player Speed in a Gameplay Panel

```cpp
#include "OpenHackTheme.h"
#include "InputFloatComponent.h"

void ShowGameplayPanel(OpenHack& openHackTheme)
{
    ImGui::Begin("Gameplay Settings");

    static float playerSpeed = 5.0f;
    InputFloatComponent speedInput(
        "Player Speed", &playerSpeed, 0.5f, 2.0f, "%.2f units/s"
    );

    // Optionally, force the widget width to half the content region:
    ImGui::SetNextItemWidth(ImGui::GetContentRegionAvail().x * 0.5f);

    // Apply the OpenHack underline style (35% width) and render the input
    openHackTheme.visitInputFloat(&speedInput);

    ImGui::End();
}
```

---

## Notes & Implementation Details

1. **Underlying Style Setup**  
   The call to `prepareInput(0.35f)` (see [prepareInput documentation](#prepareinput)) internally does:
   ```cpp
   ImGui::PushStyleColor(ImGuiCol_FrameBg,        ImVec4(0, 0, 0, 0));
   ImGui::PushStyleColor(ImGuiCol_FrameBgHovered, ImVec4(0, 0, 0, 0));
   ImGui::PushStyleColor(ImGuiCol_FrameBgActive,  ImVec4(0, 0, 0, 0));
   // ...draw underline at 24*globalScale px below the input region...
   ```
   Using a **widthFactor** of `0.35f` means the underline spans 35% of the available content width.

2. **Style Restoration**  
   Immediately after delegating to `Theme::visitInputFloat`, this method calls:
   ```cpp
   ImGui::PopStyleColor(3);
   ```
   to restore the previous style-colors. **Do not** call `PopStyleColor` again for these three pushes.

3. **Underline Position & Appearance**  
   - **Vertical Offset:** The bottom border (underline) is drawn at `cursorPos.y + 24 * globalScale`.  
   - **Color:** A 40%‑alpha version of your button‐background color.  
   - **Z‑Ordering:** The line is rendered behind the widget (so the text and caret remain fully visible on top).

4. **Width Considerations**  
   - The underline uses `GetContentRegionAvail().x * 0.35f`.  
   - If you need a different visible input‑box width (e.g., to fit labels or align fields), use `ImGui::SetNextItemWidth(...)` before calling this method.

5. **Extensibility**  
   Feel free to fork or extend `prepareInput` (and thus this method) to adjust the underline thickness, color alpha, or vertical offset to suit your UI style.

---

By using `OpenHack::visitInputFloat`, you get a sleek, underlined float-input field that seamlessly integrates with the rest of the OpenHack theme, without manual style‐pushing or popping in your UI code. Happy coding!

# visitInputInt

```markdown
# `OpenHack::visitInputInt`

## Overview

`visitInputInt` is a rendering hook tailored for `InputIntComponent` widgets within the OpenHack UI theme. It customizes the ImGui input field to align with the OpenHack visual style by first applying a minimalist “underline-only” appearance (via `prepareInput`) and then delegating the actual draw call to the base `Theme::visitInputInt`. After the widget is rendered, it restores the modified style colors to keep ImGui’s state balanced.

This method ensures that all integer inputs rendered through the OpenHack theme consistently exhibit a clean, modern look with a subtle bottom border instead of the default framed background.

## Parameters

| Name       | Type                     | Description |
|------------|--------------------------|-------------|
| `inputInt` | `InputIntComponent*`     | Pointer to the `InputIntComponent` instance that should be rendered using the OpenHack style. This component contains the integer value, formatting, and ImGui label that need to be drawn. |

## Returns

This function does **not** return a value.

```cpp
void
```

## Exceptions / Errors

- **ImGui Context:** The function must be called while an ImGui frame is active (i.e., between `ImGui::Begin()` and `ImGui::End()`). Calling it outside of this context may trigger assertion failures inside ImGui.
- **Style Stack Balance:** `prepareInput` pushes three style colors. This method pops them immediately after drawing, but any modifications to this flow (e.g., early returns or exceptions thrown within `Theme::visitInputInt`) could leave the ImGui style stack unbalanced.
- **Null Component:** Passing a null `InputIntComponent*` results in undefined behavior; ensure the pointer is valid before invoking the method.

## Examples

### Example 1: Rendering a Standard Integer Input

```cpp
void renderSettings() {
    ImGui::Begin("Settings");

    // Assume inputIntComponent is a valid pointer obtained from your UI system
    OpenHack::visitInputInt(inputIntComponent);

    ImGui::End();
}
```

In this example, OpenHack’s styling is applied automatically: the thin underline is drawn, the component’s text input is rendered, and the style colors are popped to restore ImGui’s previous theme state.

### Example 2: Embedding the Component in a Custom Panel

```cpp
void renderPanel() {
    ImGui::Begin("Control Panel");

    ImGui::Text("Set refresh interval:");
    OpenHack::visitInputInt(inputIntComponent);

    ImGui::End();
}
```

Here, the integer input is placed alongside descriptive text. `visitInputInt` still manages the preparation and cleanup, allowing the panel author to focus on layout.

## Notes

1. **`prepareInput` Interaction**  
   - The first call inside `visitInputInt` is `prepareInput(0.35f)`, which removes the default frame background and draws a bottom border that spans 35% of the available width. This contributes to the OpenHack minimalist aesthetic.
   - `prepareInput` pushes three transparent colors (`FrameBg`, `FrameBgHovered`, and `FrameBgActive`), so the subsequent `ImGui::PopStyleColor(3)` is essential to avoid corrupting ImGui’s style stack.
  
2. **Delegation to Base Theme**  
   - After preparing the input field, the method calls `Theme::visitInputInt(inputInt)`, letting the base theme handle the actual ImGui draw logic (label, input widget, value handling). This ensures consistent behavior while overriding only the visual styling.

3. **Style Restoration**  
   - The `ImGui::PopStyleColor(3)` call runs immediately after the base theme renders the widget. If `Theme::visitInputInt` were to throw or change control flow unexpectedly, consider wrapping the call in RAII-style helpers or try/catch to guarantee the pop always executes.

4. **Width Factor Selection**  
   - The `0.35f` factor used here is chosen to align with OpenHack’s design language. Adjusting this value in subclasses or derived themes allows wider or narrower underline treatments should the design evolve.

By following this pattern, OpenHack ensures all integer input widgets look polished, consistent, and aligned with the overarching UI theme.
```

# visitInputText

```markdown
# `visitInputText`

## Overview
`OpenHack::visitInputText` is a themed wrapper around ImGui’s text-input rendering. Before delegating to the base `Theme::visitInputText`, it prepares a custom “underline-only” input appearance by calling `prepareInput(0.5f)` (which removes the default frame and draws a thin bottom line) and, after the input has been rendered, restores the ImGui style colors with `ImGui::PopStyleColor(3)`. This method enforces a consistent 50% width underline style for all themed input text components within the `OpenHack` UI.

## Parameters

| Name        | Type                     | Description |
|-------------|--------------------------|-------------|
| `inputText` | `InputTextComponent*`    | Pointer to the text-input component to be rendered. It is passed through to the base theme implementation after the input styling has been configured. |

## Returns

| Type | Description |
|------|-------------|
| `void` | This function does not return a value. It performs side effects by preparing styles, rendering the input text, and cleaning up the ImGui style stack. |

## Exceptions / Errors

- **ImGui Context Required:** This function must be called between a valid `ImGui::Begin()`/`ImGui::End()` block. If ImGui is not initialized or the context is invalid, behavior is undefined.
- **Style Stack Balance:** `prepareInput` pushes three style colors; failing to execute this method within the matching scope (and missing the `ImGui::PopStyleColor(3)` call) can corrupt ImGui’s style stack and lead to visual glitches or crashes.

## Examples

### Example 1: Theme-Driven Input Rendering
```cpp
// Within the themed render pass:
InputTextComponent* input = ...;
openHackWidget.visitInputText(input);
// Internally, prepareInput(0.5f) is called before drawing, and PopStyleColor is called afterward.
// No additional cleanup is required here.
```

### Example 2: Combining with Custom Layout
```cpp
ImGui::Begin("User Panel");

static InputTextComponent myComponent{};
OpenHack openHackTheme;

// Before you reach this point, custom layout and width calculations can be performed.
// Calling visitInputText will internally configure the 50%-width underline style.
openHackTheme.visitInputText(&myComponent);

ImGui::End();
```

## Notes

1. **Width Factor Fixed to 0.5:** `visitInputText` hardcodes a call to `prepareInput(0.5f)`, meaning the underline width will always span 50% of the available content region. Adjust `prepareInput` manually if a different width is desired.
2. **Style Push/Pop Discipline:** `prepareInput` pushes three `ImGuiCol_FrameBg*` style colors to make the input frame transparent. `visitInputText` ensures these are popped immediately after the input is drawn, so callers do not need to manage the stack themselves.
3. **Extensibility:** If additional styling (such as icons, labels, or tooltips) is required, wrap the call to `visitInputText` with your own layout logic, but avoid pushing/popping style colors that could conflict with the internal calls.

# visitIntToggle

```markdown
# `OpenHack::visitIntToggle`

## Overview
`visitIntToggle` is OpenHack’s custom renderer for `IntToggleComponent` instances. It wraps the base theme drawing logic with a minimalist input styling by invoking `prepareInput(0.35f)` before delegating rendering to `Theme::visitIntToggle`. This produces an IntToggle widget that adopts the flat, “underline-only” input appearance defined by `prepareInput`, while still leveraging the shared theming logic. After the widget is drawn, the method restores ImGui’s style stack with `ImGui::PopStyleColor(3)` to avoid leaking the pushed transparent frame colors.

## Parameters

| Name            | Type                   | Description |
|-----------------|------------------------|-------------|
| `intToggle`     | `IntToggleComponent*`  | Pointer to the toggle component being rendered. Must be a valid, initialized component owned by the current UI context. The method assumes this pointer is not `nullptr` and that it is safe to pass to `Theme::visitIntToggle`. |

## Returns
`void`  
This method does not return a value; it operates entirely through side effects on the ImGui context.

## Exceptions / Errors
- **Valid ImGui Context Required:** Calling this method requires that an ImGui frame is active (i.e., between `ImGui::Begin()`/`ImGui::End()`). Failing to do so will trigger ImGui assertions or undefined behavior.
- **ThemeManager and Globals:** Since `prepareInput` queries the global scale and button background color via `ThemeManager::get()`, ensure the theme system is initialized before calling this method. A missing ThemeManager instance would lead to null dereferences inside `prepareInput`.
- **`intToggle` Validity:** Passing a null or invalid `IntToggleComponent*` will likely crash when the pointer is dereferenced in the base `Theme::visitIntToggle`.

## Examples

### Example 1: Rendering an Int Toggle Inside a Settings Panel
```cpp
void OpenHack::renderSettingsPanel() {
    ImGui::Begin("Gameplay Settings");

    // Render the experience rate toggle with OpenHack’s custom styling
    visitIntToggle(&experienceRateToggleComponent);

    ImGui::End();
}
```
Here, the custom underline-style input is applied automatically before the toggle is forwarded to the shared theme logic.

### Example 2: Wrapping Additional Content Before/After the Toggle
```cpp
ImGui::Begin("Advanced Tweaks");

ImGui::Text("Set the automation intensity:");
visitIntToggle(&automationIntensityToggle);

ImGui::Text("Lower values emphasize manual control.");
ImGui::End();
```
The call to `visitIntToggle` ensures the IntToggle inherits the minimalistic underline input effect without requiring manual ImGui style manipulation in every caller.

## Notes
1. `prepareInput(0.35f)` is responsible for pushing three transparent frame colors and drawing the subdued bottom border of the input widget. This must be balanced with `ImGui::PopStyleColor(3)`, which `visitIntToggle` handles internally after delegating to the theme renderer.
2. The width factor `0.35f` ensures the underline spans 35% of the available content width, giving a compact feel suitable for inline numeric toggles. If you need a different width, consider overriding this method or providing a configurable width factor.
3. `Theme::visitIntToggle(intToggle)` is responsible for the actual widget drawing. `OpenHack::visitIntToggle` merely sets up the visual scaffolding; it does not duplicate the toggle rendering logic.
4. Because the underline is drawn before the widget, the input’s text and cursor remain on top, ensuring the line never obstructs interaction states.
5. Maintain the ImGui style stack discipline: if other callers push style colors before invoking `visitIntToggle`, ensure their pops remain balanced relative to this method’s own `PopStyleColor(3)` call.