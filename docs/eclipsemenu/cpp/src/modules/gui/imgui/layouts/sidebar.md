# draw

# `SidebarLayout::draw`

---

## Overview
`SidebarLayout::draw` is responsible for rendering the entire ImGui interface for the sidebar layout of the application’s menu. It wires up the left navigation pane ("tabs"), the logo header, the user widget placeholder, and the right-hand content area that hosts the currently selected tab. The method enforces application state (e.g., toggled on/off) and theme-based scaling, while delegating layout sizing to `recalculateSize` for both the sidebar and module panels.

---

## Parameters
This method takes **no parameters**.

| Parameter | Type | Description |
|---------|------|-------------|
| —       | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | No return value. The function performs immediate mode rendering via ImGui calls. |

---

## Exceptions / Errors
- This function does **not** throw C++ exceptions explicitly.
- **ImGui context requirements**: All ImGui calls in `draw` require a valid ImGui context. Make sure the context is created (e.g., `ImGui::CreateContext()`) before calling this method and destroyed afterward.
- **Engine toggling**: The entire draw routine is skipped if `Engine::get().isToggled()` returns `false`. If you rely on the sidebar being rendered, ensure the engine is toggled on before calling `draw`.

---

## Examples

### Example 1: Rendering a Frame Inside the Application Loop
Call `SidebarLayout::draw` once per frame after setting up a new ImGui frame. This produces the sidebar UI, including tabs, logo, and currently selected content.

```cpp
SidebarLayout sidebar;

while (!glfwWindowShouldClose(window)) {
    ImGui_ImplOpenGL3_NewFrame();
    ImGui_ImplGlfw_NewFrame();
    ImGui::NewFrame();

    // Draw the sidebar/menu overlay
    sidebar.draw();

    ImGui::Render();
    ImGui_ImplOpenGL3_RenderDrawData(ImGui::GetDrawData());

    glfwSwapBuffers(window);
    glfwPollEvents();
}
```

### Example 2: Toggling the Overlay via Input
Integrate the `SidebarLayout` draw call into an input-driven UI toggle (e.g., pressing a key to open the menu). Ensure the `Engine` toggle state is updated before drawing.

```cpp
SidebarLayout sidebar;

void onToggleMenu() {
    Engine::get().toggleMenu(); // flips internally tracked toggle state
}

void renderFrame() {
    ImGui_ImplOpenGL3_NewFrame();
    ImGui_ImplGlfw_NewFrame();
    ImGui::NewFrame();

    sidebar.draw(); // will early exit if Engine reports menu is closed

    ImGui::Render();
    ImGui_ImplOpenGL3_RenderDrawData(ImGui::GetDrawData());
}
```

---

## Notes
- **Early Exit on Engine State**: `draw()` immediately returns if `Engine::get().isToggled()` is `false`, preventing the sidebar from rendering when the overlay is hidden.
- **Theme & Scaling**:
  - Retrieves the global UI scale from `ThemeManager` to adjust window rounding, button rounding, and other stylistic properties.
  - Adjusts ImGui style properties such as `WindowRounding`, `WindowShadowSize`, and custom color pushes to match the theme.
- **Layout Composition**:
  - Left column: “Eclipse Menu” header, tab list rendered via buttons, and a placeholder user widget at the bottom.
  - Right column: Separate ImGui window that hosts child tabs (`m_tabs`) and renders only the selected one.
- **Tab Rendering**:
  - Button background is transparent unless the tab is selected.
  - Tab text color changes when a tab matches the current search state (`isSearchedFor()`).
  - Each tab’s label is localized through `i18n::get_`.
- **Size Recalculation**:
  - `recalculateSize(true)` and `recalculateSize(false)` are called before drawing each window to ensure both the sidebar and module panel remain correctly sized and centered.
- **ImGui Requirements**:
  - Must be called between `ImGui::NewFrame()` and `ImGui::Render()` for correct behavior.
  - Assumes the ImGui context and renderer bindings (e.g., OpenGL, DirectX) are active.
- **Styling Push/Pop Discipline**: Ensure ImGui style/color pushes are balanced (the method already pops each push after use).

---

*End of documentation.*

# init

## `SidebarLayout::init`

### Overview
Initializes the sidebar layout by populating the internal tab collection with entries corresponding to the currently available tabs managed by the engine. For each tab, it registers a callback that renders the tab’s visible components via the ImGui renderer. Components flagged to disable sidebar rendering are skipped.

### Parameters
This method takes no parameters.

### Returns
- `void`: No return value.

### Exceptions / Errors
- None. The method assumes that `Engine::get().getTabs()` is always valid and that the tab components can safely be iterated. Any runtime errors would originate from those dependencies (e.g., exceptions thrown from `getTabs()` or component access), but `SidebarLayout::init` does not explicitly throw or handle them.

### Examples

#### Example 1: Initializing the sidebar during UI setup
```cpp
// Assuming sidebarLayout is a member of the UI system
sidebarLayout.init();
// After init, sidebarLayout contains callbacks for each tab.
// The sidebar rendering loop can now safely call stored callbacks.
sidebarLayout.render();
```

#### Example 2: Rebuilding sidebar after dynamic tab changes
```cpp
// Tabs have been added or removed elsewhere in the application
Engine::get().refreshTabs();
sidebarLayout.init(); // Re-initialize to reflect the updated tabs
// Now the sidebar will render the new set of tabs/components
```

### Notes
- The method clears any previously stored tab entries (`m_tabs.clear()`) and reserves space to avoid reallocations based on the current number of engine tabs.
- Each tab’s callback captures a pointer to the tab, iterating through its components and forwarding them to the `ImGuiRenderer`, unless a component is marked with `ComponentFlags::DisableSidebar`.
- `ImGuiRenderer::visitComponent` is used to render components, ensuring the sidebar mirrors the active tab’s UI elements.
- There is no thread safety or locking within `init`; it should be invoked from the main UI thread or when no concurrent modifications to engine tabs/components occur.

# recalculateSize

```markdown
# `SidebarLayout::recalculateSize`

## Overview
`recalculateSize` recalculates and applies the size and position of the sidebar window within an ImGui-based UI. It takes into account the current display resolution, a global scale factor (for initial sizing), and whether the sidebar is in its first (initial) state. The method ensures the sidebar scales uniformly with the screen while maintaining consistent margins and vertical centering.

## Parameters

| Name   | Type | Description |
| ------ | ---- | ----------- |
| `first` | `bool` | Indicates whether the sidebar is being laid out for the first time. When `true`, the width is determined with a scaling factor taken from the theme manager; otherwise, a larger fixed width is used. |

## Returns
- **Type:** `void`  
- **Description:** The method directly applies the recalculated size and position to the active ImGui window. It does not return a value.

## Exceptions/Errors
- This method does not throw exceptions. However, it relies on valid ImGui context and an accessible `ThemeManager`. If either subsystem is uninitialized, the behavior is undefined within ImGui (and may lead to rendering issues).

## Examples

### Example 1: Initial Sidebar Layout
```cpp
// Called once when the sidebar is first displayed.
sidebarLayout.recalculateSize(true);
```
This call uses the global UI scale from `ThemeManager` to determine a compact width appropriate for an initial launch, then centers the sidebar vertically on the left side of the screen.

### Example 2: Subsequent Sidebar Resizing
```cpp
// Called whenever the window is resized or the sidebar needs to reflow.
sidebarLayout.recalculateSize(false);
```
Once the UI is initialized, passing `false` keeps the sidebar using a fixed width (250px before scaling) and repositions it on the right-hand side centered vertically.

## Notes
- The screen ratios are computed relative to a 1280x720 reference resolution to maintain consistent proportions across different display sizes.
- `scaledSize` combines the initial computed dimensions with the minimum of horizontal and vertical ratios to preserve aspect ratio.
- The sidebar is horizontally positioned either 10 pixels from the left (when `first` is `true`) or 10 pixels from the right edge via `screenSize.x - scaledSize.x - 10`.
- Vertical centering is achieved by offsetting the window position by half the screen height minus half the sidebar height.
- Ensure there is a valid ImGui context before calling this method; otherwise, `ImGui::SetWindowSize` and `ImGui::SetWindowPos` have no effect.
```

# toggle

```markdown
# SidebarLayout::toggle

```cpp
void SidebarLayout::toggle(bool state);
```

---

## Overview

Toggles the visibility (open/closed state) of the sidebar section within a `SidebarLayout`.  
When `state` is `true`, the sidebar is expanded (shown). When `state` is `false`, the sidebar is collapsed (hidden). This method ensures the layout is updated appropriately and any associated animations or events are fired.

---

## Parameters

| Name  | Type  | Description                                                         |
| ----- | ----- | ------------------------------------------------------------------- |
| state | bool  | Desired sidebar state:  
|       |       | • `true`  → Expand/show the sidebar                                |
|       |       | • `false` → Collapse/hide the sidebar                              |

---

## Returns

**void**  
This function does not return a value.

---

## Exceptions / Errors

- **No exceptions thrown by design.**  
- Calling `toggle` before the layout is fully initialized or from a non-UI thread may lead to undefined behavior. Ensure that the `SidebarLayout` instance is properly set up and invoked on the UI/main thread.

---

## Examples

### Example 1: Basic Show/Hide

```cpp
#include "SidebarLayout.h"

int main()
{
    SidebarLayout sidebar;
    sidebar.initialize();      // Assume an explicit init step, if required

    // Show the sidebar
    sidebar.toggle(true);

    // ... later, hide the sidebar ...
    sidebar.toggle(false);

    return 0;
}
```

### Example 2: Toggling in Response to a Button Click

```cpp
#include "SidebarLayout.h"
#include <iostream>

// A hypothetical UI framework callback registration
void onToggleButtonClicked(SidebarLayout& layout)
{
    static bool isSidebarOpen = false;
    isSidebarOpen = !isSidebarOpen;

    layout.toggle(isSidebarOpen);
    std::cout << "Sidebar is now " 
              << (isSidebarOpen ? "open" : "closed") 
              << std::endl;
}

int main()
{
    SidebarLayout sidebar;
    sidebar.initialize();  // Ensure layout is ready

    // Register the onclick handler (pseudo‑API)
    registerClickHandler("toggleSidebarButton", [&]() {
        onToggleButtonClicked(sidebar);
    });

    // Run the application loop...
    runAppLoop();
    return 0;
}
```

---

## Notes

- **Layout update**: Internally, `toggle()` should trigger any necessary relayout or redraw operations so that the rest of the UI adjusts to the sidebar’s new size.
- **Animations**: If your implementation supports animated transitions, calling `toggle()` may start/cancel an in‑flight animation. Decide whether to queue or interrupt animations according to your UX requirements.
- **Thread safety**: Always invoke `toggle()` on the UI/main thread. Accessing UI components from background threads can lead to race conditions or undefined behavior.
- **Preconditions**:  
  - The `SidebarLayout` must be fully constructed and, if your framework requires it, explicitly initialized before toggling.  
  - Avoid calling `toggle()` during destruction or while the layout is being torn down.
- **Event callbacks**: If you need to react to the change, consider exposing a signal or callback such as:
  ```cpp
  void SidebarLayout::onSidebarToggled(bool isOpen);
  ```
  and emit it at the end of `toggle()`.

---

*End of `SidebarLayout::toggle` documentation.*  
```