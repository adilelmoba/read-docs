# Window

```markdown
# `Window` Constructor Documentation

## Overview
The `Window` constructor initializes a new GUI window instance with the provided title and draw callback. It sets up the initial internal state, including position, size, and open flag, making the window ready for rendering and interaction within an immediate-mode UI system.

## Parameters

| Name       | Type                      | Description |
|------------|---------------------------|-------------|
| `title`    | `std::string`             | Human-readable title displayed in the window header or used for identification. The string is moved into the window instance to avoid extra copies. |
| `onDraw`   | `Function<void()>&&`      | Move-only callback invoked whenever the window needs to redraw its contents. Typically encapsulates user-defined drawing logic. |

## Returns
This constructor does not return a value. It constructs a `Window` instance in-place.

## Exceptions / Errors
- No explicit exceptions are thrown by this constructor.
- However, move operations (`std::move`) and callback management may rethrow exceptions if `std::string` move or the `Function` wrapper throws (e.g., during allocation). Users should ensure exception safety in callbacks and when providing large strings.

## Examples

### Example 1 – Basic window with simple draw logic
```cpp
Window myWindow("Hello World", Function<void()>([]() {
    ImGui::Text("This is a basic window");
}));
```
This creates a window titled “Hello World” whose draw callback renders a text label every frame.

### Example 2 – Window with dynamic content
```cpp
int counter = 0;
Window statsWindow("Stats", Function<void()>([&]() {
    ImGui::Text("Frame count: %d", counter);
}));
```
Here, the draw callback captures external state (`counter`) and renders dynamic information each frame, allowing real-time monitoring.

## Notes
- Internal state initialized:
  - `m_position` and `m_drawPosition` start at `{0, 0}` (top-left origin).
  - `m_size` is set to `ImVec2(MIN_SIZE)` to enforce minimum dimensions defined elsewhere.
  - `m_isOpen` is set to `true`, meaning the window is visible upon construction.
- Uses `std::move` to transfer ownership of `title` and `onDraw`, avoiding unnecessary copies and supporting move-only callback types.
- `Function<void()>` is assumed to be a lightweight callable wrapper (similar to `std::function`) suitable for short-lived UI callbacks.
- Users should ensure the callback remains valid for the lifetime of the `Window` instance since it is stored internally.
```

# animateTo

## `Window::animateTo`

### Overview
`animateTo` initiates a move animation for the window by interpolating its draw position (`m_drawPosition`) toward the specified `target` coordinates over a given `duration`. It generates and returns an `animation::MoveAction` that performs the interpolation using the supplied easing function. Optionally, the window’s logical position (`m_position`) can be updated immediately when the animation uses the real position (e.g., if the window should immediately occupy the new coordinates while the animation plays).

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `target` | `ImVec2 const&` | The destination position to animate the window toward, expressed as an `ImVec2` (typically representing `(x, y)` coordinates). |
| `duration` | `double` | Duration of the animation in seconds. Determines how long it takes to transition from the current draw position to `target`. |
| `easing` | `animation::EasingFunction` | The easing function that defines the interpolation curve for the animation (e.g., linear, ease-in, ease-out). |
| `useRealPosition` | `bool` | If `true`, immediately updates the window’s logical position (`m_position`) to `target`. If `false`, only the draw position is animated. |

### Returns
- `std::unique_ptr<animation::MoveAction>` – A unique pointer to the `MoveAction` that carries out the animation. Ownership is transferred to the caller, who is responsible for managing the action’s lifetime.

### Exceptions/Errors
- No explicit exceptions/errors are thrown by this function.
- Any errors would originate from `animation::MoveAction::create`, such as allocation failures, but those depend on the implementation of the animation subsystem.

### Examples

#### Example 1: Simple move with easing over two seconds
```cpp
ImVec2 newPosition = ImVec2(400.0f, 300.0f);
auto moveAction = window.animateTo(newPosition, 2.0, animation::EasingFunction::EaseInOut, false);
// The returned moveAction can now be submitted to the animation scheduler/system.
```

#### Example 2: Instant logical move with animation for draw updates
```cpp
ImVec2 centerScreen = ImVec2(640.0f, 360.0f);
auto moveAction = window.animateTo(centerScreen, 1.5, animation::EasingFunction::Linear, true);
// m_position is updated immediately to centerScreen; the draw position will smoothly animate there.
```

### Notes
- The animation operates on `m_drawPosition`, which typically represents the rendered position of the window. The actual logical position (`m_position`) is only updated when `useRealPosition` is `true` to avoid prematurely altering layout calculations.
- The returned `MoveAction` should be managed by the caller (e.g., added to an animation manager) since the function hands over ownership via `std::unique_ptr`.
- The function does not block; it merely constructs the action that will perform the animation over time.

# draw

## Overview
`Window::draw` renders the encapsulated ImGui window, handling positioning, sizing, and interaction logic to ensure the control remains visible, fits within the display bounds, and updates its state (open/collapsed, dragging) accordingly.

## Parameters
This method does not accept any parameters.

## Returns
- **Type**: `void`
- **Description**: No value is returned. The method updates internal state (position, size, open/collapsed flag) and issues ImGui draw calls as a side effect.

## Exceptions/Errors
- **None**: The method does not throw exceptions. It includes safeguarded behavior such as:
  - Early return if `isOnScreen()` is `false`, preventing rendering attempts for off-screen windows.
  - ImGui size constraints automatically adjust to avoid drawing outside the display boundaries.

## Examples

### Example 1: Basic window rendering loop
```cpp
// Within your rendering loop
Window myWindow("Properties");
myWindow.draw();
```
This ensures the `Properties` window is drawn every frame, maintaining its constraints and letting ImGui manage the actual rendering.

### Example 2: Custom draw callback registration
```cpp
Window settings("Settings");
settings.setDrawCallback([&]() {
    ImGui::Text("Volume");
    ImGui::SliderFloat("Music", &volume, 0.0f, 1.0f);
});
settings.draw();
```
The custom callback renders ImGui widgets inside the window, while `draw()` handles layout, sizing, and interaction.

## Notes
- The method consults `ThemeManager` for scaling factors and margins; it uses scaled minimum/maximum sizes alongside a dynamically adjusted maximum height so the window never extends beyond the bottom of the display (`screenSize.y - bottomMargin`).
- `ImGui::SetNextWindowSizeConstraints` ensures the window respects the minimum and (adjusted) maximum bounds before it is created.
- Window visibility is tracked via `m_isOpen`, which mirrors ImGui’s collapsed state through `ImGui::IsWindowCollapsed`.
- When the window is being dragged (mouse button 0 and window hovered), the method captures the new cursor position via `ImGui::GetWindowPos` and persists it in `m_position` and `m_drawPosition`, also toggling a temporary config flag `draggingWindow`.
- After drawing, `m_size` is synchronized with `ImGui::GetWindowSize`, and `ImGui::SetWindowPos` is invoked with `m_drawPosition` to keep the window in sync with stored positions.
- Rendering is performed through `ImGuiRenderer::get()->beginWindow` / `endWindow`, ensuring centralized handling of ImGui context and styling.

# from_json

```markdown
# `from_json`

## Overview
The `from_json` function deserializes a JSON representation into a `Window` object. It reads the embedded `"pos"`, `"open"`, and `"title"` fields and uses them to configure the target `Window` instance via its setter methods. This function enables automatic population of a `Window` instance from structured JSON, which is particularly useful when loading UI layouts or state from configuration files.

## Parameters
- **`nlohmann::json const& j`**  
  The source JSON object containing the serialized window state. It must include:
  - `"pos"`: an object with `"x"` and `"y"` float coordinates.
  - `"open"`: a boolean value indicating whether the window should start open.
  - `"title"`: a string representing the window’s title.

- **`Window& e`**  
  Reference to the `Window` instance that will be populated. The function applies the parsed position, open state, and title to this object via its `setPosition`, `setOpen`, and `setTitle` methods.

## Returns
- **`void`**  
  This function does not return a value; it modifies the provided `Window` instance in place.

## Exceptions / Errors
The function may throw exceptions originating from `nlohmann::json` when:
- Required fields (`"pos"`, `"open"`, `"title"`, `"x"`, `"y"`) are missing: `nlohmann::json::out_of_range`.
- Field types are incompatible with expected targets (e.g., `"x"` is not convertible to `float`): `nlohmann::json::type_error`.

Callers should either ensure the JSON structure is valid or guard against these exceptions.

## Examples

### Example 1: Simple deserialization
```cpp
#include <nlohmann/json.hpp>

int main() {
    nlohmann::json j = {
        {"pos", {{"x", 100.0f}, {"y", 200.0f}}},
        {"open", true},
        {"title", "Main Window"}
    };
    Window mainWindow;
    from_json(j, mainWindow);
    // mainWindow is now positioned at (100, 200), open, titled "Main Window"
}
```

### Example 2: Loading from configuration file
```cpp
#include <fstream>
#include <nlohmann/json.hpp>

void loadWindowFromFile(const std::string& path, Window& window) {
    std::ifstream file(path);
    nlohmann::json config;
    file >> config;
    from_json(config["window"], window);
    // Assumes config has a "window" object matching the expected format
}
```

## Notes
- The function relies on the `Window` class exposing `setPosition`, `setOpen`, and `setTitle`. Ensure these setters accept the supplied value types.
- Position is expected to be a simple struct or type that can be constructed from two `float` values (e.g., `sf::Vector2f`, `glm::vec2`, etc.). Adjust the initializer list if the `Window` class uses a different type.
- Because `from_json` is intended to be used with the `nlohmann::json` library, it follows the library’s conventions for custom deserialization. This makes it compatible with automatic parsing techniques, such as `json.get<Window>()`, provided the appropriate specialization is visible.
- Validation is not performed beyond what `nlohmann::json` does; ensure upstream JSON sources are trusted or validated before calling `from_json`.
```

# getDrawPosition

# `getDrawPosition` Method Documentation

## Overview

Retrieves the current draw position of the window in ImGui coordinate space.  
The draw position represents the top-left corner (origin) where all subsequent drawing commands for this window will be offset. This is commonly used when you need to align or offset custom drawing primitives relative to the window’s origin.

```cpp
ImVec2 const& Window::getDrawPosition() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type         | Description                                                                                       |
|---------------------|---------------------------------------------------------------------------------------------------|
| `ImVec2 const&`     | A constant reference to the `ImVec2` object representing the window’s draw position (x, y).       |

---

## Exceptions / Errors

This method does **not** throw any exceptions and has no error conditions under normal operation. However, please note:

- Accessing the returned reference after the `Window` object has been destroyed (or invalidated) will result in undefined behavior.
- This method is **not** thread-safe; ensure you call it from the same thread that manages the ImGui context (typically the main GUI thread).

---

## Usage Examples

### Example 1: Offset Custom Shape Drawing

```cpp
// Assume `window` is a valid pointer/reference to your Window instance
ImVec2 drawPos = window->getDrawPosition();

// Draw a custom rectangle at (10, 20) relative to the window's origin
ImVec2 topLeft     = ImVec2(drawPos.x + 10, drawPos.y + 20);
ImVec2 bottomRight = ImVec2(drawPos.x + 110, drawPos.y + 70);

ImGui::GetWindowDrawList()->AddRect(topLeft, bottomRight, IM_COL32(255, 0, 0, 255));
```

### Example 2: Aligning Text in a Child Region

```cpp
// Create a child region 200×100
ImGui::BeginChild("ChildRegion", ImVec2(200, 100), true);

// Retrieve draw offset so we can center text manually
ImVec2 drawPos = ImGui::GetCurrentWindow()->getDrawPosition();
ImVec2 regionSize = ImGui::GetContentRegionAvail();

// Compute centered text position
ImVec2 textSize = ImGui::CalcTextSize("Centered Text");
float textX = drawPos.x + (regionSize.x - textSize.x) * 0.5f;
float textY = drawPos.y + (regionSize.y - textSize.y) * 0.5f;

// Draw the text directly using the draw list
ImGui::GetWindowDrawList()->AddText(
    ImGui::GetFont(), ImGui::GetFontSize(), 
    ImVec2(textX, textY), IM_COL32(0, 255, 0, 255), 
    "Centered Text"
);

ImGui::EndChild();
```

---

## Notes

- **ImGui Context**: This method relies on the internal ImGui window state (`m_drawPosition`). Always call it when the window is active or “current” (e.g., inside `Begin()`/`End()`).
- **const Correctness**: The method is marked `const`, ensuring it does not modify any member variables.
- **Performance**: Returning a reference avoids a copy of the `ImVec2` struct. Since `ImVec2` is only two floats in size, the performance benefit is minimal but still avoids any unnecessary overhead.
- **Coordinate Space**: The returned `ImVec2` is in **screen space**, not local widget space. Use `ImGui::ScreenPosToLocal()` or manual subtraction if you need local coordinates.
- **Lifetime**: The reference remains valid as long as the `Window` instance exists and its draw position is not recalculated (which happens every frame). Do **not** cache this reference across frames.

# getPosition

# `Window::getPosition`

Retrieves the current position of the window’s top‑left corner in its parent coordinate space.

---

## Overview

The `getPosition` method provides read‑only access to the internal 2D vector representing a window’s position. It returns a constant reference to an `ImVec2` structure (`m_position`), which holds the X (horizontal) and Y (vertical) coordinates of the window relative to its parent or the application’s origin.

---

## Signature

```cpp
ImVec2 const& Window::getPosition() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type               | Name         | Description                                           |
| ------------------ | ------------ | ----------------------------------------------------- |
| `ImVec2 const &`   | (return value) | A constant reference to the window’s position vector (`m_position`). |

- **ImVec2.x** — The horizontal coordinate (typically in pixels).
- **ImVec2.y** — The vertical coordinate (typically in pixels).

---

## Exceptions / Errors

This method is guaranteed not to throw any exceptions. It simply returns a reference to an existing member variable.

---

## Examples

### Example 1: Querying and logging a window’s position

```cpp
#include "imgui.h"
#include "Window.h"
#include <iostream>

void logWindowPosition(const Window& wnd) {
    ImVec2 pos = wnd.getPosition();
    std::cout << "Window position: ("
              << pos.x << ", " << pos.y << ")\n";
}

int main() {
    Window myWindow;
    // ... (window is created and potentially moved)
    logWindowPosition(myWindow);
    return 0;
}
```

### Example 2: Conditional logic based on window position

```cpp
#include "imgui.h"
#include "Window.h"

void enforceOnScreen(Window& wnd) {
    ImVec2 pos = wnd.getPosition();

    // If the window is off-screen to the left, move it to x = 0
    if (pos.x < 0.0f) {
        wnd.setPosition({0.0f, pos.y});
    }
    // If the window is off-screen above, move it to y = 0
    if (pos.y < 0.0f) {
        wnd.setPosition({pos.x, 0.0f});
    }
}
```

---

## Notes

- **Performance**: This is an inline, constant‑time accessor (`O(1)`). No copying of the `ImVec2` data is performed beyond returning a reference.
- **Safety**: The returned reference remains valid as long as the `Window` instance exists and its `m_position` member is not reallocated or invalidated. Do **not** store the reference if the window may be destroyed or reconfigured.
- **Threading**: Typically, GUI operations (including position queries) should occur on the main/UI thread. Concurrent access from multiple threads without synchronization may lead to data races.
- **ImGui Integration**: In an Dear ImGui‑based environment, `ImVec2` coordinates are usually pixel positions relative to the application’s display or a parent group. Ensure coordinate units match any other ImGui calls you make.

# getSize

# `Window::getSize`

## Overview  
Retrieves the current size of the `Window` object as a 2D vector. Internally, the window size is stored in `m_size`, an `ImVec2` (from Dear ImGui) that holds the width (`x`) and height (`y`) in pixels. This method provides a safe, const-qualified reference to that vector without copying.

---

## Prototype  
```cpp
ImVec2 const& getSize() const;
```

| Specifier       | Description                         |
|-----------------|-------------------------------------|
| `ImVec2 const&` | Return type; const reference to the size vector |
| `getSize`       | Method name                         |
| `const`         | Guarantees no modification of the `Window` |

---

## Parameters  
This method takes **no** parameters.

---

## Returns  
| Type            | Name    | Description                                               |
|-----------------|---------|-----------------------------------------------------------|
| `ImVec2 const&` | —       | Const reference to the window’s current size (`x`, `y`). |

---

## Exceptions / Errors  
This function is `noexcept`-safe in the sense that it does not perform any dynamic allocation, I/O, or other operations that would throw exceptions. There are **no** error states or exceptions thrown by this accessor.

---

## Examples  

### 1. Simple size retrieval and printing  
```cpp
#include <imgui.h>
#include "Window.h"  // Assume this header declares Window

void PrintWindowSize(const Window& win) {
    ImVec2 sz = win.getSize();
    printf("Window dimensions: width=%.0f px, height=%.0f px\n", sz.x, sz.y);
}
```

### 2. Conditional layout logic based on width and height  
```cpp
#include <imgui.h>
#include "Window.h"

void AdjustLayout(Window& win) {
    // Get a const reference to avoid copying
    ImVec2 const& sz = win.getSize();

    if (sz.x > 800.0f && sz.y > 600.0f) {
        // For large windows, use a multi-column layout
        ImGui::Columns(3, "LargeWindowColumns");
    } else {
        // Fallback to single column for smaller windows
        ImGui::Columns(1, "SmallWindowColumns");
    }
}
```

---

## Notes  
- **Lifetime**: The returned reference is valid as long as the `Window` instance remains alive and its size member (`m_size`) is not reallocated or destroyed.  
- **Const-Correctness**: As a `const` member function returning a `const&`, callers cannot modify the internal `m_size` through this accessor.  
- **Performance**: Returning a reference avoids copying the `ImVec2` struct. Since `ImVec2` is typically just two `float`s, the copy cost is minimal; however, returning a reference is still a common pattern for getters in performance-sensitive code.  
- **Thread Safety**: If your application updates window sizes from multiple threads, ensure external synchronization. This method itself does not impose any thread-safety guarantees.  
- **Dear ImGui Dependency**: `ImVec2` is part of the Dear ImGui library. Make sure you include `<imgui.h>` (or the appropriate header) when using this accessor.  

---

*Document generated for `Window::getSize`.*

# getTitle

# `Window::getTitle`

Retrieves the current title of a `Window` instance as a constant reference.

---

## Overview

The `getTitle` member function provides read-only access to the internally stored window title (`m_title`). It does **not** modify the object’s state and returns a constant reference to avoid unnecessary string copies. This is useful whenever you need to display, log, or otherwise inspect the window’s title without altering it.

---

## Syntax

```cpp
// Header: Window.hpp
class Window {
public:
    // ...
    std::string const& getTitle() const;
    // ...
};
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type               | Description                                                |
|--------------------|------------------------------------------------------------|
| `std::string const&` | A constant reference to the internal `m_title` string. <br>Valid as long as the `Window` object remains alive and `m_title` is not modified. |

---

## Exceptions / Errors

This function is not expected to throw any exceptions:

- It does not allocate new memory.
- It does not perform any operations that may fail in standard library contexts.
- It simply returns a reference to an existing member.

---

## Examples

### Example 1: Printing the title to standard output

```cpp
#include <iostream>
#include "Window.hpp"

int main() {
    Window win;
    win.setTitle("Main Application");     // Assume setTitle() exists
    std::cout << "Current window title: " 
              << win.getTitle() << std::endl;
    return 0;
}
```

### Example 2: Storing and comparing the title

```cpp
#include <string>
#include "Window.hpp"

void checkWindowTitle(const Window& win) {
    const std::string& title = win.getTitle();
    if (title == "Settings") {
        // Perform some settings‑specific logic…
    }
}

// Elsewhere in code:
Window settingsWindow;
settingsWindow.setTitle("Settings");
checkWindowTitle(settingsWindow);
```

---

## Notes

- **Efficiency**: By returning a `const&` rather than a copy, `getTitle()` avoids the overhead of constructing a new `std::string`.  
- **Lifetime**: The returned reference remains valid only while the original `Window` object (and its `m_title` member) exists and is not mutated.  
- **Thread Safety**: Calling `getTitle()` concurrently with other non-const member functions (e.g., `setTitle`) is **not** thread-safe unless externally synchronized.  
- **Alternatives**: In C++17 and later, you may consider returning `std::string_view` to further clarify that no ownership is transferred and to allow seamless usage with string literals or substrings.  
- **Usage**: If you need to modify the window title, use the corresponding setter (e.g., `Window::setTitle`) rather than modifying the returned reference.  

---

*End of `Window::getTitle` documentation.*

# isOnScreen

## Overview
`Window::isOnScreen` determines whether any portion of the window is currently visible within the bounds of the active ImGui display area. It compares the window’s position and size against the display dimensions reported by ImGui’s IO system, returning `true` if the window intersects the screen and `false` otherwise.

## Parameters
This member function has no parameters.

Inferred internal data:
- `m_position` (`ImVec2`): The top-left corner of the window in screen coordinates.
- `m_size` (`ImVec2`): The size of the window along the x (width) and y (height) axes.

## Returns
- **Type**: `bool`
- **Description**: 
  - `true` if any part of the window lies within the visible display bounds.
  - `false` if the window is completely outside the display area (e.g., entirely off-screen to the left, right, top, or bottom).

## Exceptions/Errors
- This function does not throw exceptions.
- It depends on a valid ImGui context; calling it before `ImGui::CreateContext()` or without a current context may result in undefined behavior or invalid display size data.

## Examples

### Example 1: Skip rendering off-screen windows
```cpp
Window myWindow = ...;

if (myWindow.isOnScreen()) {
    myWindow.render();
} else {
    // Optionally reposition or hide the window.
}
```
This ensures rendering cost is only incurred when at least part of the window is visible.

### Example 2: Re-center window if fully off-screen
```cpp
Window myWindow = ...;

if (!myWindow.isOnScreen()) {
    ImVec2 screenSize = ImGui::GetIO().DisplaySize;
    myWindow.setPosition({screenSize.x * 0.5f, screenSize.y * 0.5f});
}
```
If the window wanders completely off-screen, this repositions it back to the center of the display.

## Notes
- The check is axis-aligned and assumes `m_position` represents the top-left corner, while `m_size` contains width and height.
- This function only detects intersection with the display rectangle; it does not consider occlusion by other windows or widgets.
- It relies on `ImGui::GetIO().DisplaySize`, which typically reflects the current application window size or framebuffer dimensions.
- Because it’s a `const` method, it can be used in read-only contexts without modifying `Window` state.

# isOpen

```markdown
# `Window::isOpen`

---

## Overview

`Window::isOpen` is a simple accessor method that lets you check whether a `Window` instance is currently open. It does not modify the internal state and simply returns the value of the private member `m_isOpen`. This method is typically used to drive event loops or to guard rendering logic by ensuring that operations are only performed while the window remains active.

---

## Signature

```cpp
bool isOpen() const;
```

---

## Parameters

This method takes **no** arguments.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This method does not accept any parameters. |

---

## Returns

| Type | Description                                                  |
|:----:|:-------------------------------------------------------------|
| bool | `true` if the window is still open; `false` if it has been closed. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions. It performs a simple member access and returns a boolean flag.

---

## Examples

### Example 1: Main Event Loop

This example shows how you can use `isOpen()` to drive a typical window event loop. The loop continues until the user closes the window.

```cpp
#include "Window.hpp"
#include <iostream>

int main() {
    Window window("My Application", 800, 600);

    // Main loop: keep running while the window is open
    while (window.isOpen()) {
        window.pollEvents();   // Process user input, OS events, etc.
        window.clear();        // Clear the window to draw new frame

        // ... perform drawing operations here ...

        window.display();      // Present the frame on screen
    }

    std::cout << "Window has been closed, exiting program." << std::endl;
    return 0;
}
```

---

### Example 2: Conditional Rendering

In this scenario, you might have multiple windows or contexts and only want to render to those that remain open.

```cpp
#include "Window.hpp"
#include <vector>

void renderAll(std::vector<Window*>& windows) {
    for (Window* win : windows) {
        if (!win->isOpen()) {
            continue;  // Skip any windows that have been closed
        }
        win->clear();
        // ... drawing logic for this window ...
        win->display();
    }
}

int main() {
    Window winA("First Window", 400, 300);
    Window winB("Second Window", 640, 480);
    std::vector<Window*> windows = { &winA, &winB };

    while (winA.isOpen() || winB.isOpen()) {
        winA.pollEvents();
        winB.pollEvents();
        renderAll(windows);
    }
    return 0;
}
```

---

## Notes

- **`const`‑qualified**: The method is marked `const`, guaranteeing that calling it will not modify any member variables of the `Window` object.
- **Thread Safety**: This method simply returns a boolean flag (`m_isOpen`). If you plan to call it from multiple threads, ensure that any writes to `m_isOpen` (e.g., closing the window) are properly synchronized to avoid data races.
- **Performance**: Because it only reads a primitive member and returns it, calling `isOpen()` is extremely cheap (constant time).
- **State Management**: The state of `m_isOpen` is typically managed internally by the `Window` class (for example, when the user clicks the close button or when `close()` is invoked explicitly). You should not modify `m_isOpen` directly from outside the class; always use the provided API (`close()`, event callbacks, etc.) to change window state.

---
```

# setDrawPosition

```markdown
# `Window::setDrawPosition`

---

## Overview

`Window::setDrawPosition` is a simple setter function that updates the drawing origin (top‑left corner) of a `Window` object in screen or parent‐relative coordinates. By calling this method, you inform the GUI system where subsequent rendering for this window should begin. This is especially useful for custom window management, dragging, or anchoring behavior in an application using Dear ImGui or a similar immediate‐mode GUI framework.

---

## Signature

```cpp
void Window::setDrawPosition(const ImVec2& position);
```

---

## Parameters

| Name       | Type           | Description                                                                 |
|:----------:|:--------------:|:----------------------------------------------------------------------------|
| `position` | `ImVec2 const&` | The new draw position for the window. Components represent the x and y offset in pixels relative to the parent container or the screen (depending on your GUI setup). |

---

## Return Value

```cpp
void
```

This function does not return a value. It only updates the internal `m_drawPosition` field.

---

## Exceptions / Errors

- **Exceptions**: This method does **not** throw exceptions.
- **Error Conditions**:
  - Supplying extremely large or small (negative) coordinates may push the window completely off-screen. It is the caller’s responsibility to clamp or validate coordinates if necessary.
  - Thread safety is **not** guaranteed. Make sure to call this method from the main (GUI) thread or synchronize access to `Window` objects if used in a multithreaded context.

---

## Usage Examples

### Example 1: Centering a Window on Screen

```cpp
#include "Window.h"
#include <imgui.h>

// Assume screenWidth and screenHeight have been queried earlier:
float screenWidth  = ImGui::GetIO().DisplaySize.x;
float screenHeight = ImGui::GetIO().DisplaySize.y;

// Window instance
Window myWindow;

// Determine window size (for example, a 300×200 dialog)
ImVec2 windowSize(300.0f, 200.0f);

// Calculate top-left so the window is centered
ImVec2 centeredPos(
    (screenWidth  - windowSize.x) * 0.5f,
    (screenHeight - windowSize.y) * 0.5f
);

// Apply draw position
myWindow.setDrawPosition(centeredPos);

// Later in render loop
myWindow.render();
```

### Example 2: Dragging to Reposition a Window

```cpp
#include "Window.h"
#include <imgui.h>

static bool isDragging = false;
static ImVec2 dragOffset;

// In your main loop:
if (ImGui::IsMouseDown(0) && ImGui::IsWindowHovered())
{
    if (!isDragging)
    {
        isDragging = true;
        // Record the offset between the mouse and the window’s current origin
        dragOffset = ImGui::GetMousePos() - myWindow.getDrawPosition();
    }

    // While dragging, update the draw position
    ImVec2 newPos = ImGui::GetMousePos() - dragOffset;
    myWindow.setDrawPosition(newPos);
}
else
{
    isDragging = false;
}
```

---

## Notes

- **Internal Storage**:  
  Internally, the function simply assigns the passed `ImVec2` to a member variable:
  ```cpp
  void Window::setDrawPosition(const ImVec2& position) { 
      m_drawPosition = position; 
  }
  ```
- **Coordinate Space**:  
  The meaning of `position` (screen vs. parent‐relative) depends on how your windowing system is architected. Ensure consistency across your application.
- **No Clamping/Validation**:  
  This setter does not clamp or enforce any bounding rules. If you need to keep the window fully visible, perform explicit checks before or after calling this method.
- **Thread Safety**:  
  Typical immediate‐mode GUI libraries (e.g., ImGui) must be driven from a single (main) thread. If you attempt to call this method from worker threads, synchronize access appropriately.
- **Performance**:  
  The operation is O(1) and negligible in cost. Use freely in per-frame updates (e.g., drag logic or animations).

---

*End of Documentation*  
```

# setOpen

# `Window::setOpen`

---

## Overview

The `setOpen` method is a simple setter that updates the internal “open” state of a `Window` instance. Internally, it flips the `m_isOpen` flag to indicate whether the window should be considered open (`true`) or closed (`false`). This flag can then be queried (e.g., via `Window::isOpen()`) or used by other parts of your application (render loop, event handling, etc.) to determine if the window remains active.

---

## Syntax

```cpp
void Window::setOpen(bool open);
```

---

## Parameters

| Name | Type  | Description                                               |
|:----:|:------|:----------------------------------------------------------|
| open | bool  | If `true`, marks the window as open; if `false`, closes it.|

---

## Returns

**Type:** `void`  
**Description:** This function does not return a value.

---

## Exceptions / Errors

This method does **not** throw any exceptions and does not perform error checking. It merely updates an internal flag. Any error handling related to creating or destroying the underlying OS window resources should be handled elsewhere (e.g., in `Window::create()`, `Window::destroy()`, or higher‑level application logic).

---

## Examples

### Example 1: Opening a Window

```cpp
#include <iostream>
#include "Window.hpp"

int main() {
    Window myWindow;

    // Mark the window as "open"
    myWindow.setOpen(true);

    // Later in the loop or logic, we can check if it is open
    if (myWindow.isOpen()) {
        std::cout << "The window is now open and ready for rendering.\n";
    }

    return 0;
}
```

### Example 2: Closing a Window Gracefully

```cpp
#include "Window.hpp"

void handleUserInput(Window& win, bool userRequestsExit) {
    if (userRequestsExit) {
        // Request the window to close
        win.setOpen(false);
    }
}

int main() {
    Window gameWindow;
    gameWindow.setOpen(true);

    while (gameWindow.isOpen()) {
        bool exitKeyPressed = /* ... poll input ... */;
        handleUserInput(gameWindow, exitKeyPressed);

        // ... render, update, etc. ...
    }

    // At this point, window.isOpen() == false
    // Clean‑up and resource deallocation can follow.
    return 0;
}
```

---

## Notes

- **Internal Flag Only**  
  `setOpen` only flips the private member `m_isOpen`. It does *not* allocate or free any OS or graphics resources.  
  For actual system‐level window creation/destruction, refer to methods such as `Window::create()` or `Window::destroy()`.
  
- **Thread Safety**  
  This setter is **not** inherently thread-safe. If multiple threads may call `setOpen` or read `m_isOpen`, external synchronization (e.g., mutexes) is required.

- **Consistent State**  
  Pair this call with corresponding checks or callbacks in your application’s main loop to ensure a graceful shutdown when the user closes the window.

---

*Last updated: [YYYY-MM-DD]*

# setTitle

# `Window::setTitle`

---

## Overview

The `setTitle` method assigns a new title to a `Window` instance. It takes ownership of the provided string—utilizing move semantics—to efficiently update the internal title storage (`m_title`). This is typically used in GUI applications or any windowing system to reflect the current window’s title text.

---

## Declaration

```cpp
void setTitle(std::string title);
```

---

## Parameters

| Name   | Type           | Description                                                                 |
|:-------|:---------------|:----------------------------------------------------------------------------|
| `title`| `std::string`  | The new window title. Passed by value to leverage move semantics.            |

---

## Returns

| Type | Description                                    |
|:-----|:-----------------------------------------------|
| `void` | This function does not return a value.       |

---

## Exceptions / Errors

Although `setTitle` itself does not explicitly throw, the underlying string assignment can throw exceptions originating from the C++ Standard Library:

| Exception Type      | Condition                                                                 |
|:--------------------|:--------------------------------------------------------------------------|
| `std::bad_alloc`    | Allocation failure during move or any reallocation of the internal buffer.|

> **Note:** In most small-string-optimization (SSO) implementations, moving a small string does not allocate memory. However, if the string is larger than the SSO buffer or the library implementation requires allocation, a `std::bad_alloc` may propagate.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "Window.h"      // Assume this header declares class Window

int main() {
    Window mainWindow;
    mainWindow.setTitle("My Application");  // Sets the title to "My Application"
    mainWindow.show();                      // Hypothetical method to display the window
    return 0;
}
```

### Example 2: Updating Title at Runtime

```cpp
#include "Window.h"
#include <thread>
#include <chrono>

int main() {
    Window statusWindow;
    statusWindow.setTitle("Initializing...");
    statusWindow.show();

    // Simulate some work and update title dynamically
    std::this_thread::sleep_for(std::chrono::seconds(2));
    statusWindow.setTitle("Loading Modules...");
    
    std::this_thread::sleep_for(std::chrono::seconds(2));
    statusWindow.setTitle("Ready");
    
    // Continue with application logic...
    return 0;
}
```

---

## Notes

- **Pass-by-Value + Move**  
  The signature takes `std::string title` by value, then uses `std::move` to assign it to `m_title`. This idiom allows callers to either:
  - Pass an lvalue `std::string` (copy into the parameter, then moved internally).
  - Pass an rvalue / literal (constructed directly into the parameter, then moved internally).
  
- **Efficiency Considerations**  
  - For small strings, many standard libraries implement the Small String Optimization (SSO), so neither the copy nor move will incur dynamic memory allocation until the string grows beyond the SSO buffer.
  - If maximum efficiency is critical and you want to avoid the potential extra copy when passing a large lvalue string, consider calling with `std::move(myString)` or overloading with a `const std::string&` version.

- **Thread Safety**  
  - This method is **not** thread-safe if multiple threads may call `setTitle` (or other mutators) concurrently on the same `Window` instance. Synchronization (e.g., via mutex) is the caller’s responsibility.

- **Integration**  
  - After calling `setTitle`, most windowing frameworks require an explicit refresh or redraw (e.g., `update()`, `invalidate()`, or `repaint()`) to visually reflect the new title, depending on how `Window` is implemented.

---

*Document Version: 1.0*  
*Last Updated: 2023-11-29*

# to_json

## `to_json`

### Overview
Serializes a `Window` object into a `nlohmann::json` representation. This helper function is intended for use with the [Json for Modern C++](https://github.com/nlohmann/json) library, enabling seamless conversion of window state (position, visibility, and title) into JSON for persistence, logging, or interprocess communication.

### Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `j` | `nlohmann::json&` | Output JSON object that will be populated with the serialized window data. After invocation, `j` contains keys for `"pos"`, `"open"`, and `"title"`. |
| `e` | `Window const&` | Immutable reference to the `Window` instance being serialized. The function queries the window’s current position, open state, and title. |

### Returns
- **Type**: `void`  
- The function does not return a value. The result is written into the provided JSON reference `j`.

### Exceptions/Errors
- The function itself does not throw explicitly. However, depending on the `Window` implementation and `nlohmann::json` usage:
  - Accessors such as `getPosition()`, `isOpen()`, or `getTitle()` might throw if the underlying window state is invalid or uninitialized.
  - Assignments into `nlohmann::json` could throw `nlohmann::json::type_error` or `nlohmann::json::other_error` if the JSON object cannot be modified (e.g., due to allocator issues). These are propagated from the JSON library.

### Examples

#### Example 1: Serialize a window for configuration saving
```cpp
#include <nlohmann/json.hpp>

void save_window_state(Window const& window) {
    nlohmann::json state;
    to_json(state, window);
    std::ofstream file("window_state.json");
    file << state.dump(4);
}
```
This example captures the current window position, visibility status, and title, then writes it to a file in a human-readable format.

#### Example 2: Embed window metadata in a larger payload
```cpp
#include <nlohmann/json.hpp>

nlohmann::json make_status_payload(Window const& window) {
    nlohmann::json payload;
    payload["timestamp"] = std::chrono::system_clock::now().time_since_epoch().count();
    payload["window"] = nlohmann::json{};
    to_json(payload["window"], window);
    return payload;
}
```
Here, the serialized window description is nested inside a more complex status payload, which might be sent over the network or used for diagnostics.

### Notes
- This function relies on the `Window` class exposing the methods `getPosition()`, `isOpen()`, and `getTitle()`. The returned position is assumed to have accessible `x` and `y` members.
- The function constructs an intermediate `pos` JSON object and moves it into the final object to avoid unnecessary copies.
- When integrating with `nlohmann::json`, ensure that the `to_json` overload is declared in the same namespace as `Window` or that the appropriate ADL (Argument-Dependent Lookup) rules allow the conversion to be found when calling `nlohmann::json j = window;`.
- You can extend the serialization table to include additional properties (e.g., size, z-order) by updating both the `Window` interface and this function.