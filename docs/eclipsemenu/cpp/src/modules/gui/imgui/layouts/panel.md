# draw

# `PanelLayout::draw`

---

## Overview

The `PanelLayout::draw` method is responsible for rendering the main application panel (menu) using Dear ImGui. It arranges the interface into two primary columns—on the left, a logo/title area, a set of tab buttons, and a user/info block; on the right, the content area for the selected tab. The method consults the application’s `Engine` toggle state and theme manager to apply appropriate styling (e.g., rounding, colors, scaling) before laying out and drawing all ImGui widgets.

---

## Signature

```cpp
void PanelLayout::draw();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type | Description                      |
|:----:|:--------------------------------:|
| void | Does not return any value.       |

---

## Exceptions / Errors

This function does **not** throw exceptions, nor does it report errors explicitly. Internally, it performs an early return if the engine’s GUI toggle is disabled:

```cpp
if (!Engine::get().isToggled())
    return;
```

---

## Examples

### Example 1: Basic Integration in the Main Render Loop

```cpp
#include "PanelLayout.hpp"
#include "Engine.hpp"

int main()
{
    // Initialize application & ImGui context
    Engine::get().initialize();
    PanelLayout panelLayout;

    // Main application loop
    while (Engine::get().isRunning())
    {
        Engine::get().newFrame();    // ImGui::NewFrame() and other setup
        panelLayout.draw();          // Draw the panel & all tabs

        // Your rendering code, e.g. ImGui::Render()
        Engine::get().renderFrame(); 
    }

    Engine::get().shutdown();
    return 0;
}
```

### Example 2: High‑DPI Scaling and Theme Customization

```cpp
#include "PanelLayout.hpp"
#include "ThemeManager.hpp"
#include "Engine.hpp"

int main()
{
    // Initialize engine & theme
    Engine::get().initialize();
    auto theme = ThemeManager::get();
    
    // Increase global UI scale for high-DPI displays
    theme->setGlobalScale(1.5f);
    
    PanelLayout panelLayout;
    
    while (Engine::get().isRunning())
    {
        Engine::get().newFrame();

        // Optionally force open/close the main panel via the engine
        Engine::get().setToggled(true);

        // Draw the styled, high-DPI-scaled panel
        panelLayout.draw();

        Engine::get().renderFrame();
    }

    Engine::get().shutdown();
    return 0;
}
```

---

## Notes & Implementation Details

### 1. Engine Toggle Check
The method immediately returns if the engine’s GUI is toggled off:
```cpp
if (!Engine::get().isToggled())
    return;
```
This allows global show/hide control of the panel.

### 2. Theme & Scaling
- Retrieves the current `ThemeManager` instance to get `scale` and color settings.
- Adjusts `ImGuiStyle` properties (e.g., `WindowRounding`, `WindowShadowSize`) to match the scaled theme.

### 3. ImGui Window Flags
Uses a combination of flags to create a fixed, non-resizable, non-collapsible, and non-movable window without a title bar:
```cpp
ImGui::Begin(" ", nullptr,
    ImGuiWindowFlags_NoScrollbar |
    ImGuiWindowFlags_NoScrollWithMouse |
    ImGuiWindowFlags_NoResize |
    ImGuiWindowFlags_NoCollapse |
    ImGuiWindowFlags_NoTitleBar |
    ImGuiWindowFlags_NoMove
);
```

### 4. Two‑Column Layout
- Calls `recalculateSize()` to adjust the window size based on content needs.
- Splits the panel into two columns: left (tabs and logo) and right (module content).
- Uses `ImGui::SetColumnOffset(1, 183 * scale)` to fix the left column width.

### 5. Logo / Title Area
- Wrapped in an `ImGui::BeginChild("Logo", ...)` to isolate its drawing region.
- Displays a simple text “Eclipse Menu” (placeholder for a real logo or image).

### 6. Tab Buttons
- Child region `"tabs"` contains a vertical stack of buttons, one per tab.
- The `m_selectedTab` index controls which tab’s button is highlighted.
- Text for each tab is localized via `i18n::get_()` and color-adjusted if “searched for.”

### 7. User Block
- A fixed-height child region (`"User"`) reserved for user information or controls at the bottom of the left column.

### 8. Module Content Area
- The right column child (`"modules-wrapper"`) hosts the currently selected tab’s content via:
  ```cpp
  m_tabs[m_selectedTab].draw();
  ```

### 9. ImGui Style State Management
- Style colors and variables (`PushStyleColor`, `PushStyleVar`) are pushed and popped in a balanced manner to avoid leaking state.
- Always ensure `PopStyleColor`/`PopStyleVar` match the corresponding pushes.

### 10. Child Window IDs
Be careful with static string IDs (`"Logo"`, `"tabs"`, `"User"`, `"modules-wrapper"`). If multiple instances of `PanelLayout` exist, you may need to namespace or uniquely suffix these IDs.

---

*End of Documentation*

# init

# `PanelLayout::init`

---

## Overview

The `init` method of `PanelLayout` is responsible for rebuilding the internal list of GUI tabs (panels) based on the current state of the application’s `Engine`. It clears any previously stored tabs, fetches the latest tabs from `Engine::get().getTabs()`, reserves the necessary capacity, and then populates the internal `m_tabs` container with a series of title-and-callback pairs. Each callback, when invoked during rendering, will iterate through that tab’s components and render them via the `ImGuiRenderer`, skipping any component flagged with `ComponentFlags::DisablePanel`.

---

## Signature

```cpp
void PanelLayout::init();
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This function does not accept any parameters. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | This function does not return a value. |

---

## Exceptions / Error Conditions

`PanelLayout::init()` is designed to be noexcept under normal usage. However, the following error conditions may arise depending on your application’s setup:

| Condition | Description |
|:---------:|:-----------:|
| `std::bad_alloc` | If the allocation for `m_tabs.reserve(...)` or `m_tabs.emplace_back(...)` fails due to insufficient memory. |
| Uninitialized Engine | If `Engine::get()` has not been set up prior to calling `init()`, dereferencing may lead to undefined behavior. |

> **Note:** The function itself does not explicitly throw; these conditions are inherited from underlying operations (memory allocation, engine access).

---

## Examples

### Example 1: Basic Initialization

```cpp
#include "PanelLayout.h"
#include "Engine.h"

// Somewhere in your application initialization:
PanelLayout panelLayout;

// Initialize the panel layout once after Engine has created its tabs
Engine::get().initialize();  // Set up engine, load tabs, etc.
panelLayout.init();

// Later in your rendering loop:
panelLayout.render();  // Renders all tabs and their components via ImGuiRenderer
```

### Example 2: Dynamic Tab Refresh

If your application allows tabs to be added or removed at runtime, you can re-call `init()` whenever the tab list changes:

```cpp
void onUserAddsNewDocumentTab(const std::string& docTitle) {
    // Engine updates its internal tab list
    Engine::get().createDocumentTab(docTitle);

    // Re-initialize PanelLayout to pick up the new tab
    panelLayout.init();
}

// In the main loop:
while (!appShouldClose) {
    // Possibly user actions can add/remove tabs...
    panelLayout.init();    // Safe to call every frame or only on-change
    panelLayout.render();  // Draws updated tab set
}
```

---

## Notes & Implementation Details

- **Clearing State**  
  `m_tabs.clear()` ensures that any leftover state or stale callbacks are removed before rebuilding.

- **Performance Considerations**  
  - We reserve the exact number of tabs (`m_tabs.reserve(tabs.size())`) to avoid repetitive reallocations.
  - Invoking `init()` only when the underlying tab list changes (instead of every frame) can reduce overhead.

- **Lambda Capture**  
  Each tab’s callback captures a raw pointer (`tab = &tab`) to the underlying tab object. This assumes that:
  1. The lifetime of the entries in `Engine::get().getTabs()` outlives the `PanelLayout`.
  2. Tabs are not invalidated (erased or reallocated) without a corresponding call to `init()`.

- **Component Filtering**  
  The loop inside each callback checks the component’s flags:
  ```cpp
  if (component->getFlags() & ComponentFlags::DisablePanel)
      continue;
  ```
  Components marked with `DisablePanel` are skipped (not rendered in the side-panel).

- **Renderer Hook**  
  `ImGuiRenderer::get()->visitComponent(...)` is called for each enabled component. Ensure that your `ImGuiRenderer` is properly initialized before panels invoke their callbacks.

- **Thread Safety**  
  - This method is **not** inherently thread-safe. It should be called from the main (GUI) thread, in concert with your application’s rendering or UI update cycle.
  - Concurrent modification of `Engine::get().getTabs()` and calling `init()` from another thread may result in data races.

---

### See Also

- `Engine::get().getTabs()`
- `ImGuiRenderer::visitComponent()`
- `ComponentFlags::DisablePanel`

# recalculateSize

# `PanelLayout::recalculateSize`

---
  
## Overview
`recalculateSize` is a helper method that dynamically resizes and repositions the current ImGui window so that it maintains a consistent aspect ratio and is centered on the screen. It uses a fixed “design-time” size of **800×600** pixels against a baseline resolution of **1280×720** to compute a uniform scaling factor. The window is then scaled, centered, and applied immediately via ImGui’s API.

---

## Signature
```cpp
void PanelLayout::recalculateSize();
```

---

## Parameters
This method takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| — | — | — |

---

## Returns
| Return Type | Description |
|:-----------:|:-----------:|
| `void`     | This function does not return a value. It directly adjusts the ImGui window size and position. |

---

## Exceptions / Errors
This function does **not** throw C++ exceptions by itself. However,  
- **ImGui context requirements**: It **must** be called only after a valid ImGui context has been created (e.g., after `ImGui::CreateContext()` and before `ImGui::DestroyContext()`).  
- **DisplaySize availability**: If `ImGui::GetIO().DisplaySize` is not properly initialized (for example, if called before setting up your platform/renderer bindings), the window size/position may be undefined.

---

## Examples

### Example 1: Basic Usage in your Render Loop
Call `recalculateSize()` once per frame to ensure the panel stays centered and scaled when the user resizes the application window.

```cpp
// Assume `panelLayout` is a valid instance of PanelLayout.
while (!glfwWindowShouldClose(window))
{
    // 1. Start the Dear ImGui frame
    ImGui_ImplOpenGL3_NewFrame();
    ImGui_ImplGlfw_NewFrame();
    ImGui::NewFrame();

    // 2. Recalculate and apply panel size & position
    panelLayout.recalculateSize();

    // 3. Render your UI inside the current ImGui window
    ImGui::Begin("Main Panel");
    ImGui::Text("Hello, world!");
    ImGui::End();

    // 4. Render ImGui to screen
    ImGui::Render();
    ImGui_ImplOpenGL3_RenderDrawData(ImGui::GetDrawData());

    // 5. Swap buffers, poll IO events, etc.
    glfwSwapBuffers(window);
    glfwPollEvents();
}
```

### Example 2: Triggering Resize on Window–Resize Callback
If you prefer to recalculate only when the OS window size changes, hook into your windowing library’s resize callback:

```cpp
// Global or member variable
PanelLayout panelLayout;

// GLFW window resize callback
void framebuffer_size_callback(GLFWwindow* window, int width, int height)
{
    // Update ImGui’s DisplaySize (if you’re manually overriding it)
    ImGuiIO& io = ImGui::GetIO();
    io.DisplaySize = ImVec2(static_cast<float>(width), static_cast<float>(height));

    // Recalculate panel size & position based on the new window dimensions
    panelLayout.recalculateSize();
}

// Somewhere in your initialization code:
glfwSetFramebufferSizeCallback(window, framebuffer_size_callback);
```

---

## Notes
- **Design-time vs. runtime baseline**  
  The function uses a **hard‑coded** initial size (800×600) and a baseline resolution (1280×720). You can adapt these values if your UI design changes.
- **Aspect Ratio Preservation**  
  It takes the minimum of the horizontal and vertical scale ratios (`min(xRatio, yRatio)`) to ensure the panel does not exceed screen bounds and retains its original aspect ratio.
- **Centering Logic**  
  After scaling, the panel is centered by computing:
  ```cpp
  ImVec2 position = {
      (screenSize.x - scaledSize.x) * 0.5f,
      (screenSize.y - scaledSize.y) * 0.5f
  };
  ```
- **ImGui Integration**  
  Relies on:
  ```cpp
  ImGui::GetIO().DisplaySize;       // Current window dimensions
  ImGui::SetWindowSize(...);        // Apply new panel size
  ImGui::SetWindowPos(...);         // Apply centering offset
  ```
- **Threading**  
  Ensure calls to this method (and any ImGui calls) occur on the main thread or the thread where your ImGui context is active.

---

*End of documentation.*

# toggle

```markdown
# `PanelLayout::toggle`

---

## Overview

The `toggle` method of the `PanelLayout` class enables you to switch a panel’s layout state on or off (for example, expanded vs. collapsed). Calling this method updates the internal layout flags and triggers a refresh or redraw of the panel. This is useful in user interfaces where panels need to be shown, hidden, expanded, or minimized based on user actions or programmatic events.

---

## Declaration

```cpp
// In PanelLayout.h
class PanelLayout {
public:
    /// Toggle the panel’s active (expanded) state.
    void toggle(bool state);
};
```

---

## Parameters

| Name    | Type  | Description                                                                 |
|---------|-------|-----------------------------------------------------------------------------|
| `state` | bool  | Desired toggle state:<br>– `true` to activate (expand/show) the panel.<br>– `false` to deactivate (collapse/hide) the panel. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **Exceptions**: This function does *not* throw exceptions.
- **Preconditions**:
  - The `PanelLayout` instance must be properly constructed and initialized before calling `toggle`.
  - Calling `toggle` on an uninitialized or destroyed panel may result in undefined behavior.

---

## Examples

### Example 1: Basic Show/Hide Toggle

```cpp
#include "PanelLayout.h"

int main() {
    PanelLayout sideBar;

    // Expand or show the sidebar panel
    sideBar.toggle(true);

    // ... later, collapse or hide the sidebar panel
    sideBar.toggle(false);

    return 0;
}
```

### Example 2: Responding to a Button Click in a GUI

```cpp
#include "PanelLayout.h"
#include "Button.h"
#include "Application.h"

class MyApp : public Application {
public:
    MyApp() {
        // Initially, the details panel is collapsed
        detailsPanel.toggle(false);

        // When the toggle button is pressed, flip the panel state
        toggleButton.onClick().connect([this]() {
            expanded = !expanded;
            detailsPanel.toggle(expanded);
        });
    }

private:
    PanelLayout   detailsPanel;
    Button        toggleButton;
    bool          expanded = false;
};
```

---

## Notes

- **Idempotency**: If the panel is already in the requested state, calling `toggle(state)` again should have no visible effect.
- **Thread Safety**: This method is **not** thread‑safe. All UI updates should be performed on the main (UI) thread.
- **Repainting**: Internally, `toggle` typically marks the layout as dirty and schedules a repaint or reflow of the UI. Avoid calling it in tight loops to prevent redundant redraws.
- **Subclassing**: Derived classes can override `toggle(bool)` to perform additional actions (e.g., animations, callbacks) but should call the base implementation to maintain core behavior:

  ```cpp
  void CustomPanelLayout::toggle(bool state) {
      // Custom pre‑toggle logic
      animateTransition(state);

      // Base logic: sets layout flags and schedules repaint
      PanelLayout::toggle(state);

      // Custom post‑toggle logic
      onToggled(state);
  }
  ```

---

*End of documentation.*  
```