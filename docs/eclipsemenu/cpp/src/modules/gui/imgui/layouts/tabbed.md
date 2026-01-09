# draw

# `TabbedLayout::draw`

## Overview

`TabbedLayout::draw` is the main rendering/update routine for the tabbed UI layout. It orchestrates the preload phase (to establish window sizes and restore saved states), manages animated transitions (e.g., moving windows into view), updates ongoing layout actions, and finally renders the windows. Throughout this process it also handles auxiliary behaviors such as stacking windows when there are no active drag actions and resetting temporary dragging state.

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | — |

## Returns

This method returns `void`. It performs side-effects by rendering windows, updating internal state, and modifying configuration entries.

## Exceptions / Errors

`TabbedLayout::draw` itself does not throw exceptions. However, it interacts with:

- `config::get` / `config::setTemp`: may throw if configuration access fails (depending on their implementation).
- `window.draw()`: any exceptions thrown by window rendering are propagated.
- `from_json(...)`: thrown if saved window state parsing encounters invalid JSON or missing fields.
- Standard library operations, such as `std::ranges::find_if`, can throw if underlying comparisons throw.

Note: The actual exception behaviour depends on the implementations of `Window::draw`, `from_json`, and the configuration utilities.

## Examples

### Example 1: Calling `draw` in the Main Loop

```cpp
TabbedLayout layout;

// In your main loop:
while (running) {
    ImGui::NewFrame();

    layout.draw(); // renders windows, processes actions, resets state

    ImGui::Render();
    renderFrame();
}
```

This ensures the layout handles preload initialization, animation updates, and window rendering every frame.

### Example 2: Integrating with Animation Actions

```cpp
auto moveAction = std::make_unique<MoveAction>(targetPosition);
layout.addAction(std::move(moveAction));

// Within the render loop
layout.draw(); // updates the action via delta time and removes it when finished
```

Here, `draw` is responsible for calling `update` on registered actions, keeping animation state synchronized with the UI frame rate.

## Notes

- **Preload Phase**:  
  - `m_preloadStep == 0`: Windows are first rendered invisibly (`Alpha = 0`, `WindowShadowSize = 0`) to establish sizes. Saved window positions and properties are restored via JSON deserialization (`from_json`).  
  - `m_preloadStep == 1`: Windows are rendered and moved off-screen to prepare for entrance animations. The UI is made visible again (`Alpha = 1`), then the layout proceeds to steady-state rendering.

- **Action Handling**:  
  - Every call to `draw` updates registered actions with the current `ImGui` delta time and removes actions whose `isFinished()` returns `true`.

- **Conditional Rendering**:  
  - If `shouldRender()` returns `false`, the method exits early after action management, avoiding unnecessary window draws.

- **Window Management**:  
  - Windows are always drawn in the default branch. When there are no active actions, no window is being dragged (`draggingWindow` flag), and stacking is enabled (`menu.stackWindows`), `stackWindows()` is invoked to auto-align windows.

- **Temporary State Reset**:  
  - Each frame, the temporary dragging flag (`config::setTemp("draggingWindow", false)`) is reset to avoid stale drag state across frames.  
  - The `m_canForceKeyboardFocus` flag is cleared when no actions remain, preventing unintended focus changes.

- **Randomized Positioning**:  
  - During preload step 1, each window is assigned a position via `randomWindowPosition(window)`, so animations have variance.

This method is central to the layout’s lifecycle and should be invoked once per frame in the GUI rendering sequence.

# getStackedPositions

# `TabbedLayout::getStackedPositions`

## Overview
`getStackedPositions` computes an optimized stacking layout for the windows managed by `TabbedLayout`, arranging them into vertical columns that minimize used space while respecting UI configuration settings. Built-in windows such as **Interface** and **Keybinds** can be locked into the first column, and the remaining windows are distributed across the available columns, taking into account global scaling, window margins, and horizontal centering.

## Parameters
This method does not take any parameters.

## Returns
- **Type**: `std::vector<std::pair<Window*, ImVec2>>`
- **Description**: A list of `(Window*, ImVec2)` pairs. Each pair consists of a pointer to a `Window` managed by `TabbedLayout` and its computed top-left position (`ImVec2`) on the screen.

## Exceptions / Errors
- This function does not throw exceptions.
- If there is insufficient screen width to host at least one column (i.e., calculated `columns <= 0`), the method returns the positions computed so far (could be empty or contain only built-in windows if `menu.lockFirstColumn` is enabled).

## Examples

### Example 1: Retrieving stacked positions for render
```cpp
TabbedLayout layout;
auto positions = layout.getStackedPositions();

for (auto const& [window, position] : positions) {
    window->setPosition(position);
    window->render();
}
```
**Explanation**: After obtaining the stacked positions, each window’s position is updated and it is rendered at the calculated location.

### Example 2: Integrating with a layout update cycle
```cpp
void updateWindowLayout() {
    auto positions = tabbedLayout.getStackedPositions();
    for (auto const& [window, position] : positions) {
        window->setPosition(position);
        window->markDirty();
    }
}
```
**Explanation**: The layout is recalculated during an update tick, and each window is marked dirty so the UI re-renders at the new positions.

## Notes
- **Built-in window handling**: When `menu.lockFirstColumn` is `true`, built-in windows (`Interface` and `Keybinds`) are placed in the first column before any other window is considered; these windows are not re-positioned in the later stacking pass.
- **Column calculation**: The number of columns is based on the screen width, the globally scaled minimum window width (`Window::MIN_SIZE.x` scaled by `ThemeManager::get()->getGlobalScale()`), and window margins.
- **Horizontal centering**: If `menu.horizontallyCenter` is enabled, the entire layout is centered horizontally by computing additional free space on the left.
- **Stacking strategy**: Windows (excluding the built-ins) are assigned to the column whose current total height is the smallest, ensuring a compact, even distribution.
- **Height tracking**: Each column’s running height includes the top margin and the cumulative heights of the windows added to that column, ensuring accurate stacking.
- **Empty results**: If no columns can fit on the screen (e.g., extremely narrow display), the function will return whatever positions were assigned prior to detecting `columns <= 0`, which may include only the built-in windows.

# heights

```markdown
# Function: heights

---

## Overview

The `heights` function constructs and returns a `std::vector<float>` of a specified size, where every element is initialized to the same margin value. This is useful when you need a fixed-length array of uniform floating‑point values (for example, when setting up column heights, padding arrays, or default measurements).

---

## Signature

```cpp
std::vector<float> heights(std::size_t columnCount, float margin);
```

---

## Parameters

| Name         | Type           | Description                                                                 |
|--------------|----------------|-----------------------------------------------------------------------------|
| `columnCount`| `std::size_t`  | The number of elements (columns) to include in the resulting vector.        |
| `margin`     | `float`        | The value with which each element in the vector will be initialized.        |

---

## Returns

**Type:** `std::vector<float>`

A vector of length `columnCount` where every entry is set to the value of `margin`.

---

## Exceptions / Errors

- Throws `std::bad_alloc` if memory allocation for the underlying array fails.
- No other exceptions are propagated by this function itself.

---

## Examples

### Example 1: Basic Usage

Initialize a vector of 5 columns, each with a margin of 2.5:

```cpp
#include <iostream>
#include <vector>

// Forward declaration
std::vector<float> heights(std::size_t columnCount, float margin);

int main() {
    auto cols = heights(5, 2.5f);
    for (float h : cols) {
        std::cout << h << " ";  // Output: 2.5 2.5 2.5 2.5 2.5
    }
    std::cout << std::endl;
    return 0;
}
```

### Example 2: Dynamic Layout Setup

Use `heights` to prepare an initial layout for three rows in a UI grid, each with a default padding of `8.0f`:

```cpp
#include <vector>

std::vector<float> heights(std::size_t columnCount, float margin);

void setupGrid() {
    std::size_t rowCount = 3;
    float defaultPadding = 8.0f;

    std::vector<float> rowHeights = heights(rowCount, defaultPadding);
    // rowHeights == {8.0f, 8.0f, 8.0f}
    // Now pass rowHeights on to a layout engine...
}
```

---

## Notes

- **Implementation Simplicity**  
  Internally, this function leverages the `std::vector` constructor that accepts a size and a value:  
  ```cpp
  std::vector<float> heights(std::size_t columnCount, float margin) {
      return std::vector<float>(columnCount, margin);
  }
  ```
- **Time Complexity**  
  O(n), where n = `columnCount`, because each element must be initialized.
- **Space Complexity**  
  O(n) additional space for storing the vector elements.
- **Use Cases**  
  - Initializing uniform padding or margins in GUI layout code.  
  - Creating default sensor-readings arrays before filling in actual data.  
  - Generating placeholder values for batch processing pipelines.

---

*End of documentation for `heights`.*
```

# init

```markdown
# `TabbedLayout::init`

## Overview
Initializes the `TabbedLayout` by rebuilding its window tabs and restoring their prior state. It clears any existing windows, creates a new `Window` entry for each registered tab from the engine, and reloads saved window-specific configuration (position, visibility, etc.) from persistent storage. Finally, it sets the animation preload step depending on the `"menu.animateWindows"` config flag, enabling smooth opening behavior when requested.

---

## Parameters
This method takes no parameters.

---

## Returns
`void` – performs initialization through side effects on the `TabbedLayout` instance (populates `m_windows`, restores saved states, sets up animation preload).

---

## Exceptions / Errors
- Throws `nlohmann::json::type_error` if the stored window states are malformed (e.g., expected JSON strings or objects are missing or of incorrect types).
- Any exception thrown by `from_json(windowState, *window)` or `window->setDrawPosition(...)` will propagate (common causes include invalid JSON structure, missing required fields, or invalid position data).
- Exceptions from `Engine::get().getTabs()` are also propagated, though the method is expected to be stable.

---

## Examples

### Example 1: Normal Initialization at Application Startup
```cpp
int main() {
    TabbedLayout layout;
    layout.init(); // Rebuild windows from tabs, restore saved state, and configure animation preload.
    layout.render(); // Proceed with rendering the layout.
}
```
This is the typical usage path during engine startup: it ensures all registered tabs become accessible windows with any previously saved customizations reapplied.

### Example 2: Reinitializing After Tab Configuration Changes
```cpp
void onTabsChanged(TabbedLayout& layout) {
    layout.init(); // Refresh windows to add new tabs and remove obsolete ones.
}
```
Use this when the set of tabs changes dynamically (e.g., plugins added/removed) so the layout reflects the current tab definitions and reapplies saved user settings.

---

## Notes
- **Tab Reconstruction**: Each window is constructed with the tab title and a lambda that renders only components not flagged with `ComponentFlags::DisableTabbed`. This keeps tabbed windows consistent with the tab’s intended UI content.
- **Saved State Restoration**: Window states are fetched from `config::get("windows", std::vector<nlohmann::json>())` and applied via `from_json`, which likely deserializes position, size, visibility, etc. The method also reassigns the stored draw position to keep windows in their last location.
- **Preload/Animation Control**: The animation step is set based on the `"menu.animateWindows"` configuration; a `true` value starts the animation (`m_preloadStep = 0`), while `false` immediately sets the preload as complete (`m_preloadStep = 2`).
- **Dependency Requirements**: Relies on `Engine::get().getTabs()` for tab metadata, `ImGuiRenderer` for drawing, and the global configuration system for persisted states.
- **Thread Safety**: Not inherently thread-safe—should be invoked from the main/UI thread to avoid concurrent access to `m_windows` and the underlying rendering/data structures.

---
```

# randomWindowPosition

# `randomWindowPosition`

Generates a random off‑screen position for a given window. The result is guaranteed to place the window completely outside one of the four edges of the display (top, bottom, left, or right), which can be used for “pop‑in” animations or initial off‑screen placement.

---

## Signature

```cpp
ImVec2 TabbedLayout::randomWindowPosition(const Window& window);
```

---

## Overview

`randomWindowPosition` computes a target 2D coordinate just beyond one of the screen’s borders so that the entire window is outside the visible region. A random side (top, bottom, left, or right) is chosen uniformly, and then a random offset along that side is calculated based on the display size and the window’s dimensions.

This is particularly useful for entry/exit animations in GUI applications built with Dear ImGui, where you want windows to “slide in” from off‑screen.

---

## Parameters

| Name     | Type                 | Description                                                                                   |
|:---------|:---------------------|:----------------------------------------------------------------------------------------------|
| `window` | `const Window&`      | Reference to the window object (or descriptor) for which an off‑screen position will be computed. |

---

## Return Value

**Type:** `ImVec2`

A 2D vector `(x, y)` specifying the pixel coordinates just outside one of the four edges of the display.  
- **Top**  → y = -window.height  
- **Bottom** → y = display.height  
- **Left** → x = -window.width  
- **Right** → x = display.width  

The other component is randomized such that the window will not overlap the visible area when placed at this position.

---

## Exceptions / Errors

This function does **not** throw directly, but it relies on `utils::random(int max)` to generate uniform random numbers in the range `[0, max]`. Potential error conditions include:

- **Invalid Range**: If `window.getSize().x > displayWidth` or `window.getSize().y > displayHeight`, then calls like  
  ```cpp
  utils::random(displayWidth - windowWidth)
  ```  
  may receive a negative argument. If `utils::random` is not designed to handle negative inputs, it may throw an exception (e.g., `std::invalid_argument`) or lead to undefined behavior.

**Recommendation**: Ensure that your windows do not exceed the display dimensions before calling this function.

---

## Usage Examples

### Example 1: Simple “Slide In” from Random Side

```cpp
// Assume `window` is a Window object that holds name & size info
Window window("Notification", ImVec2(300, 150));

// Compute a random off-screen start position
ImVec2 startPos = layout.randomWindowPosition(window);

// Tell ImGui to position the next window here
ImGui::SetNextWindowPos(startPos);

// Render the window (it will be off-screen initially)
ImGui::Begin(window.getName().c_str());
// ... window contents ...
ImGui::End();

// Later, animate/interpolate `startPos` toward the on-screen target.
```

### Example 2: Batch Positioning Multiple Windows

```cpp
// Given a vector of Window descriptors
std::vector<Window> windows = {
    Window("Chat",      ImVec2(400, 600)),
    Window("Inventory", ImVec2(500, 400)),
    Window("Map",       ImVec2(600, 450))
};

TabbedLayout layout;
for (auto& win : windows) {
    // Place each window off-screen at a random side
    ImVec2 offscreenPos = layout.randomWindowPosition(win);
    win.setPosition(offscreenPos);
    layout.addWindow(win);
}

// Now all three windows are queued for layout and will animate in sequence.
layout.apply();  // Hypothetical method to finalize layout
```

---

## Notes

- **Screen Size Retrieval**: Uses `ImGui::GetIO().DisplaySize` to fetch current display width/height.
- **Randomness**: The call `utils::random(3)` (or `utils::random(maxValue)`) should produce a uniform integer in the inclusive range `[0, maxValue]`.  
- **Sides Enumeration**:
  1. `0` → Top
  2. `1` → Bottom
  3. `2` → Left
  4. `3` → Right (handled by `default` case)
- **Edge Cases**:  
  - If the window’s size equals or exceeds the display size along an axis, the subtraction `(displaySize − windowSize)` becomes zero or negative. Guard against this to avoid invalid ranges.
- **Animation Tip**: For smooth sliding animations, interpolate the window’s position from the off‑screen `randomWindowPosition` to an on‑screen target (e.g., centered or docked) over several frames.

---

*This documentation was generated to provide a clear and concise reference for `TabbedLayout::randomWindowPosition`, helping you integrate off‑screen window placement into your Dear ImGui layouts.*

# shouldRender

# `shouldRender`

Determines whether the `TabbedLayout` component should be drawn in the current frame by evaluating the global engine toggle state or an internal “stay visible” flag.

---

## Overview

The `shouldRender` method is a `const` member function of the `TabbedLayout` class. It returns `true` if either:

- The global rendering toggle (managed by `Engine::get().isToggled()`) is active, **or**
- The layout has been marked to remain visible via its own `wantStayVisible()` method.

Otherwise, it returns `false`, indicating that the `TabbedLayout` should be skipped during rendering.

---

## Signature

```cpp
bool TabbedLayout::shouldRender() const;
```

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type | Description |
|------|-------------|
| `bool` | `true` if the layout should be rendered (i.e. the engine is toggled **or** the layout wants to stay visible), otherwise `false`. |

---

## Exceptions / Error Conditions

This function does **not** throw exceptions and does not report errors. It is a simple query that relies on two internal conditions.

---

## Examples

### Example 1: Basic rendering check

```cpp
#include "TabbedLayout.h"
#include "Engine.h"

void renderUI(TabbedLayout& tabs) {
    // If rendering is globally enabled or tabs want to stay visible,
    // proceed with the drawing routine.
    if (tabs.shouldRender()) {
        tabs.draw();
    }
}
```

### Example 2: Forcing visibility in a conditional block

```cpp
#include "TabbedLayout.h"

// Suppose user toggles a “pin” button on a specific tab to keep it open.
void onPinButtonClicked(TabbedLayout& tabs) {
    tabs.setStayVisible(true);
}

// Later in the UI loop:
void uiLoop(TabbedLayout& tabs) {
    // Even if the global Engine toggle is off, a pinned tab remains visible.
    if (tabs.shouldRender()) {
        tabs.renderTabs();
    }
}
```

---

## Notes

- **Const correctness**: `shouldRender` is marked `const`, ensuring it does not modify any member variables.
- **Engine dependency**: Internally calls `Engine::get().isToggled()`. Make sure the global `Engine` instance is initialized before invoking this method.
- **Internal flag**: Also calls `wantStayVisible()`, which typically reflects a user-driven “pin” or “lock” state on the layout.
- **Thread safety**: This method is read-only but relies on global state (`Engine`) and internal state. If your application is multi‑threaded, ensure proper synchronization when toggling the engine state or changing the “stay visible” flag.
- **Performance**: The check is lightweight (two boolean queries). It can be safely used within per-frame rendering loops.

# stackWindows

# `TabbedLayout::stackWindows`

## Overview
`stackWindows` orchestrates smooth animated transitions of every managed window into their computed stacked positions. It recalculates the layout by relying on `getStackedPositions`, retrieves the animation configuration (duration and easing), and enqueues animation actions for windows whose current position differs from the target. This method helps keep the window layout visually consistent while respecting animation preferences.

## Parameters
- This method does not accept any parameters.

## Returns
- **Type**: `void`
- **Description**: The method performs its work via side effects—queueing animations through `m_actions`—and does not return a value.

## Exceptions / Errors
- This function does not throw exceptions.
- Any issues in computing positions (e.g., insufficient screen width) are handled internally by `getStackedPositions`; `stackWindows` simply iterates over whatever positions are returned.

## Examples

### Example 1: Refreshing the layout after adding/removing windows
```cpp
void onWindowCollectionChanged(TabbedLayout& layout) {
    layout.stackWindows();
    // Later in the update loop, the queued animations in m_actions will execute
}
```
**Explanation**: After the window set changes, calling `stackWindows` recalculates target positions and enqueues animations for windows that need to move.

### Example 2: Integrating with a UI update tick
```cpp
void update(float deltaTime, TabbedLayout& layout) {
    layout.stackWindows();
    layout.processAnimations(deltaTime); // hypothetical call to process m_actions
}
```
**Explanation**: Each frame, `stackWindows` ensures windows strive for their computed stack positions while another subsystem consumes `m_actions` to drive the animations over time.

## Notes
- **Animation configuration**: Duration, easing type, and easing mode come from `config::get` defaults (0.3 seconds, quadratic easing, ease-in-out mode) and are used uniformly for all windows being animated.
- **Easing function**: The computed easing function is retrieved via `animation::getEasingFunction` and passed to `Window::animateTo` to ensure consistent motion.
- **Position check**: Windows already at their target position are skipped to avoid redundant animation actions.
- **Action queue**: The method populates `m_actions` with the results of `window->animateTo(...)` so an external system can later execute or track them.

# toggle

# `TabbedLayout::toggle`

## Overview
`TabbedLayout::toggle` controls the visibility and interaction behavior of the tabbed layout by enabling or disabling the keyboard focus override for its managed windows. When turning the layout off (state = `false`), it persists the current window states to configuration for later restoration. When animations are enabled via configuration, this method also schedules animated transitions of every managed window either to their on-screen positions (when enabling) or to randomized off-screen locations (when disabling), allowing for polished show/hide effects.

## Parameters

| Name  | Type    | Description |
|-------|---------|-------------|
| `state` | `bool` | Desired toggle state. Pass `true` to activate the layout (focus override enabled and windows animated to their current positions); pass `false` to deactivate the layout (focus override disabled, states saved, and windows animated off-screen if animations are enabled). |

## Returns
`void`  
This function performs side effects on member state, configuration, and animation queues. It does not return a value.

## Exceptions / Errors
- **`std::bad_alloc`** (or other `std::exception` variants) may propagate from:
  - `config::set` when persisting window states if the underlying JSON serialization allocates memory.
  - `animation::getEasingFunction` or `window.animateTo` if they allocate memory internally and the allocation fails.
- **`std::exception`** may be thrown if serialization via `to_json(windowState, window)` fails (for example, due to malformed window data).
  
The method itself does not throw directly, but callers should be aware that configuration access and animation scheduling rely on external systems that may throw.

## Examples

### Example 1: Turning Off the Layout with Animated Exit
```cpp
TabbedLayout layout;
// ... windows have been added to layout ...
layout.toggle(true);  // Ensure layout is active first

// Later, hide the entire layout
layout.toggle(false);
// The current states are saved via config::set("windows", windowStates)
// and each window will animate off-screen (if menu.animateWindows is true).
```

### Example 2: Respecting Configuration for Smooth Entry
```cpp
TabbedLayout layout;
// Configuration controls animation:
config::set("menu.animateWindows", true);
config::set("menu.animationDuration", 0.4);
config::set("menu.animationEasingType", animation::Easing::Cubic);
config::set("menu.animationEasingMode", animation::EasingMode::EaseOut);

layout.toggle(true);  // Animate windows to their current on-screen positions.
// Each window animates from its current position toward itself, which rapidly
// creates a smooth “pop-in” because animateTo respects the easing configuration.
```

## Notes
- When disabling (`state == false`), the current layout of each window is serialized using `to_json` and stored under the `"windows"` entry in the configuration. Make sure `to_json` for your window type is properly implemented to avoid serialization issues.
- Animation behavior is gated by the `menu.animateWindows` configuration flag. If disabled, the method simply toggles focus behavior and optionally saves state without queuing animations.
- Cached animation parameters:
  - `menu.animationDuration` (default `0.3`)
  - `menu.animationEasingType` (default `animation::Easing::Quadratic`)
  - `menu.animationEasingMode` (default `animation::EasingMode::EaseInOut`)
- During the disable flow, `randomWindowPosition(window)` is called for each window to compute a target off-screen position. That helper ensures windows slide out completely beyond one edge of the display before the animation completes.
- `m_actions` collects animation handles returned by `window.animateTo`, so ensure the caller drains or waits on these actions appropriately to keep memory and lifecycle consistent.

# wantStayVisible

```markdown
# `TabbedLayout::wantStayVisible`

---

## Overview

The `wantStayVisible` method determines whether the tabbed layout UI should remain displayed to the user. It returns `true` if there are pending actions queued for the layout or if the layout’s preload process has not yet fully completed. Otherwise, it returns `false`, indicating that the layout can safely be hidden.

---

## Signature

```cpp
bool wantStayVisible() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Return Value

| Return Type | Description |
|:-----------:|:-----------:|
| `bool`      | `true` if the layout has pending actions (`m_actions` is not empty) **or** the preload step is less than 2 (`m_preloadStep < 2`).<br>`false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw any exceptions and does not produce error codes. It simply inspects internal state and returns a boolean.

---

## Examples

Below are two usage examples illustrating common scenarios.

### Example 1: Staying Visible During Preload

```cpp
#include "TabbedLayout.h"

// Suppose we create a TabbedLayout and begin its preload sequence:
TabbedLayout layout;

// Internally, m_preloadStep starts at 0 (not shown here):
// We simulate an early state of preload:
layout.setPreloadStep(1);  // preload not yet complete

// No actions have been queued:
assert(layout.actions().empty());

// wantStayVisible() will be true because m_preloadStep < 2:
if (layout.wantStayVisible()) {
    layout.show();  // Keep the UI visible while it finishes loading
} else {
    layout.hide();
}
```

### Example 2: Hiding After Preload and No Pending Actions

```cpp
#include "TabbedLayout.h"

// Create and fully preload the layout:
TabbedLayout layout;
layout.setPreloadStep(2);   // preload complete

// No pending actions in the queue:
layout.clearActions();

// Now the layout can hide itself automatically:
if (!layout.wantStayVisible()) {
    layout.hide();  // Safe to hide; nothing left to do
}
```

### Example 3: Pending Actions Override Fully Loaded State

```cpp
#include "TabbedLayout.h"

// Create and fully preload the layout:
TabbedLayout layout;
layout.setPreloadStep(2);   // preload complete

// Queue up a follow-up action:
layout.enqueueAction([](){
    // some UI update or asynchronous task
});

// Even though preloadStep == 2, there are pending actions.
// wantStayVisible() returns true in this scenario.
if (layout.wantStayVisible()) {
    layout.show();  // Keep it visible until all actions are processed
}
```

---

## Notes

- **Internal State**  
  - `m_actions`: A container (e.g., `std::vector` or `std::deque`) holding pending UI or asynchronous actions.  
  - `m_preloadStep`: An integer counter representing how far the layout has progressed in its preload or initialization sequence. A value of `2` or greater indicates "fully preloaded."

- **Threshold Value**  
  - The hard-coded threshold `2` represents the required number of preload phases. Adjusting this constant (e.g., to support additional preload steps) requires updating both this method and any related initialization logic.

- **Complexity**  
  - Both checks (`m_actions.empty()` and `m_preloadStep < 2`) execute in **O(1)** time, making this method very lightweight.

- **Thread Safety**  
  - This method is `const` and does not modify any member variables. However, if other threads are pushing or popping from `m_actions`, proper synchronization (mutexes or lock-free containers) should be used outside this method to avoid data races.

---

*Document version: 1.0 – Generated on 2023‑10‑05*  
```