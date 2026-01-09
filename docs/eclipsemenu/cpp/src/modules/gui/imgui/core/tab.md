# Tab

# `Tab` Constructor

---

## Overview

The `Tab` constructor initializes a new tab with a given title and a drawing callback. Once constructed, the tab is initially closed (`m_isOpen == false`) and will invoke the provided callback whenever its contents need to be rendered.

---

## Prototype

```cpp
Tab::Tab(std::string title, Function<void()> &&onDraw);
```

---

## Parameters

| Parameter       | Type                          | Description                                                                                 |
|-----------------|-------------------------------|---------------------------------------------------------------------------------------------|
| `title`         | `std::string`                 | The text label displayed on the tab. This string is moved into the tab’s internal storage. |
| `onDraw`        | `Function<void()>&&`          | An rvalue reference to a callback invoked when the tab’s contents should be drawn.          |

---

## Returns

This is a constructor and does **not** return a value.

---

## Exceptions

- **`std::bad_alloc`**  
  Thrown if allocating memory for the `title` or for internal structures of `Function<void()>` fails.
- **Any exception thrown by moving the `Function<void()>`**  
  If the move constructor or move-assignment of your callback object can throw, it may propagate out of this constructor.

---

## Examples

### Example 1: Simple Tab with a Lambda Callback

```cpp
#include "Tab.hpp"

// Create a settings tab that draws a few widgets.
auto settingsTab = Tab(
    "Settings",
    []() {
        // In your UI framework, this might draw sliders, toggles, etc.
        ImGui::Text("Volume");
        ImGui::SliderFloat("##volume", &volumeLevel, 0.0f, 1.0f);
        ImGui::Checkbox("Enable Shadows", &enableShadows);
    }
);

// Later in your UI loop:
if (settingsTab.IsOpen()) {
    settingsTab.Draw();
}
```

### Example 2: Member Function Callback

```cpp
#include "Tab.hpp"

class DebugWindow {
public:
    void DrawMetrics() {
        ImGui::Text("Frame Time: %.2f ms", GetFrameTimeMs());
        ImGui::Text("FPS: %d", GetFPS());
    }
};

DebugWindow debugWin;

// Construct a "Debug" tab that calls DebugWindow::DrawMetrics()
auto debugTab = Tab(
    "Debug",
    // Bind the member function to our debugWin instance
    Function<void()>([&debugWin]() {
        debugWin.DrawMetrics();
    })
);

// In the render loop:
if (debugTab.IsOpen()) {
    debugTab.Draw();
}
```

---

## Notes

1. **Move Semantics**  
   - The `title` and `onDraw` arguments are **moved** into internal members (`m_title` and `m_drawCallback`). After construction, the caller’s `title` and `onDraw` variables are in a valid but unspecified (moved-from) state.
2. **Initial State**  
   - The tab’s open state (`m_isOpen`) is set to `false`. You must explicitly call `Open()` (or toggle via your UI) to display the tab.
3. **Thread Safety**  
   - This constructor is **not** inherently thread-safe. If multiple threads construct or modify tabs concurrently, you must synchronize externally.
4. **Callback Lifetime**  
   - Ensure any captures in `onDraw` (e.g. pointers or references) outlive the `Tab` object to avoid dangling references when the callback is eventually invoked.

---

*Document generated on* YYYY‑MM‑DD. *End of documentation.*

# draw

```markdown
# `Tab::draw`

---

## Overview

The `Tab::draw` method encapsulates the setup and rendering of a tab’s contents inside an [Dear ImGui](https://github.com/ocornut/imgui) child region. It resets any leftover column state, pushes a custom child‑border style, begins an ImGui child window sized to the available content region, invokes a user‑provided draw callback, and finally closes the child window. This ensures each tab’s contents are isolated, scrollable if needed, and styled consistently.

---

## Header & Signature

```cpp
// Tab.h
#pragma once
#include <string>
#include <functional>

class Tab
{
public:
    Tab(std::string title, std::function<void()> drawCallback);
    ~Tab();

    /// Renders this tab’s contents. Must be called inside an active ImGui window.
    void draw();

private:
    std::string         m_title;        // Unique title for this tab
    std::function<void()> m_drawCallback; // User‐provided draw routine
};
```

---

## Parameters

This method takes **no** runtime parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| _(none)_ | _–_ | No parameters; uses the member variables `m_title` and `m_drawCallback`. |

---

## Returns

| Type | Description |
|:----:|:-----------:|
| `void` | Does not return a value. Renders UI directly via ImGui calls. |

---

## Exceptions / Error Conditions

- **Invalid or empty callback**  
  If `m_drawCallback` is not set (i.e. a null `std::function`), calling `m_drawCallback()` inside `draw()` will throw a `std::bad_function_call` exception.  
- **ImGui context requirements**  
  Must be invoked between `ImGui::Begin(...)` and `ImGui::End()`. Calling it outside a valid ImGui frame or window context leads to undefined behavior (crashes or invisible UI).

---

## Detailed Behavior

1. **Reset columns**  
   ```cpp
   ImGui::Columns(1, nullptr, false);
   ```
   Ensures any previously used column layout is reset to a single column for this tab.

2. **Customize child‐border style**  
   ```cpp
   ImGui::PushStyleVar(ImGuiStyleVar_ChildBorderSize, 15.0f);
   ```
   (The code uses the raw index `7` for `ImGuiStyleVar_ChildBorderSize`.)

3. **Begin child window**  
   ```cpp
   ImGui::BeginChild(
       (m_title + "-tab").c_str(),
       ImVec2(ImGui::GetContentRegionAvail().x, ImGui::GetContentRegionAvail().y),
       false
   );
   ```
   - **ID**: `"<tab_title>-tab"` to guarantee uniqueness.
   - **Size**: Occupies the full remaining content region.
   - **Border**: Disabled (`false`), but border thickness is still controlled by the style var.

4. **Pop style var**  
   ```cpp
   ImGui::PopStyleVar();
   ```
   Reverts the `ChildBorderSize` change to avoid affecting other UI.

5. **Invoke user callback**  
   ```cpp
   m_drawCallback();
   ```
   Executes the registered drawing logic inside this child region.

6. **End child window**  
   ```cpp
   ImGui::EndChild();
   ```

---

## Examples

### Example 1: Basic Information Tab

```cpp
#include "Tab.h"
#include <imgui.h>

// 1) Create a Tab instance with a simple text callback
Tab infoTab("Info", [](){
    ImGui::TextWrapped("This is a basic information tab. "
                       "It automatically sizes to the available area.");
});

// 2) Inside your ImGui frame:
if (ImGui::Begin("Main Window")) {
    if (ImGui::BeginTabBar("MainTabBar")) {
        if (ImGui::BeginTabItem("Info")) {
            infoTab.draw();          // Renders the child region + callback
            ImGui::EndTabItem();
        }
        ImGui::EndTabBar();
    }
}
ImGui::End();
```

---

### Example 2: Interactive Settings Tab

```cpp
#include "Tab.h"
#include <imgui.h>

// Application state
static float g_volumeLevel = 0.5f;
static bool  g_enableShadows = true;

// 1) Create a Tab instance for audio/graphics settings
Tab settingsTab("Settings", [](){
    ImGui::Text("Audio Settings");
    ImGui::SliderFloat("Volume", &g_volumeLevel, 0.0f, 1.0f);

    ImGui::Separator();

    ImGui::Text("Graphics Settings");
    ImGui::Checkbox("Enable Shadows", &g_enableShadows);
});

// 2) Inside your ImGui frame:
if (ImGui::Begin("Application Window")) {
    if (ImGui::BeginTabBar("SettingsTabBar")) {
        if (ImGui::BeginTabItem("Settings")) {
            settingsTab.draw();
            ImGui::EndTabItem();
        }
        ImGui::EndTabBar();
    }
}
ImGui::End();
```

---

## Notes & Considerations

- **Numeric Style Var**  
  The code uses `ImGui::PushStyleVar(7, 15.f);` which corresponds to `ImGuiStyleVar_ChildBorderSize`. For clarity and future compatibility, prefer the named enum:
  ```cpp
  ImGui::PushStyleVar(ImGuiStyleVar_ChildBorderSize, 15.0f);
  ```
- **Callback Validity**  
  Always initialize `m_drawCallback` in your `Tab` constructor. Uninitialized or empty callbacks will trigger `std::bad_function_call` when invoked.
- **ImGui Context**  
  `Tab::draw()` must run within an active ImGui frame (`ImGui::NewFrame()` … `ImGui::Render()`) and an open window (`ImGui::Begin()`/`ImGui::End()`).  
- **Scrolling Behavior**  
  By default, `BeginChild` uses the entire available region. You can add flags (e.g. `ImGuiWindowFlags_AlwaysVerticalScrollbar`) by overloading `Tab::draw` or modifying the implementation if you need persistent scrollbars.
- **Performance**  
  Child windows incur an additional draw call. If you have dozens of tabs with static content, consider caching or minimizing state changes.

---

_End of documentation._
```

# getTitle

# `Tab::getTitle`

---

## Overview

Retrieves the title of a `Tab` instance as a constant reference. This member function provides read‑only, efficient access to the internal `std::string` (`m_title`) that represents the tab’s title, avoiding unnecessary copies.

---

## Declaration

```cpp
std::string const& Tab::getTitle() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| –    | –    | –           |

---

## Returns

| Type                  | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `std::string const&`  | A constant reference to the internal `m_title` member of the tab. |

---

## Exceptions / Errors

This function does not throw exceptions. It simply returns a reference to an existing member variable.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include <iostream>
#include "Tab.h"

int main() {
    Tab tab("Home");
    // Efficiently retrieve the title without copying
    const std::string& title = tab.getTitle();
    std::cout << "Current tab title: " << title << std::endl;
    return 0;
}
```

### Example 2: Searching in a Collection of Tabs

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
#include "Tab.h"

int main() {
    std::vector<Tab> tabs = {
        Tab("Home"),
        Tab("Settings"),
        Tab("Profile")
    };

    // Find the tab whose title is "Settings"
    auto it = std::find_if(
        tabs.begin(),
        tabs.end(),
        [](const Tab& t) {
            return t.getTitle() == "Settings";
        }
    );

    if (it != tabs.end()) {
        std::cout << "Found tab: " << it->getTitle() << std::endl;
    } else {
        std::cout << "\"Settings\" tab not found." << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Performance**:  
  Returning a `const&` avoids a copy of the string, making the call O(1).

- **Const-Correctness**:  
  Marking the method `const` ensures that calling `getTitle()` does not modify the state of the `Tab` object.

- **Lifetime**:  
  The reference returned by `getTitle()` remains valid as long as the original `Tab` object is alive and its title is not changed (or the object destroyed).

- **Thread Safety**:  
  Concurrent read-only calls to `getTitle()` are safe, but if another thread modifies the same `Tab` instance (e.g., via a non-const setter), you may encounter data races.

- **Implementation Detail**:  
  ```cpp
  std::string const& Tab::getTitle() const {
      return m_title;
  }
  ```
  This direct member reference makes the implementation trivial and efficient.

# isOpen

```markdown
# `Tab::isOpen`

Returns whether the tab is currently open.

---

## Overview

The `isOpen` member function is a simple accessor that reports the open/closed state of a `Tab` instance. It allows client code to query whether the tab is open without modifying the object.

```cpp
bool Tab::isOpen() const { return m_isOpen; }
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                        |
|-------------|----------------------------------------------------|
| `bool`      | `true` if the tab is open; `false` otherwise.      |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply returns the internal boolean flag.

---

## Examples

### Example 1: Basic Open-State Check

```cpp
#include "Tab.hpp"
#include <iostream>

int main() {
    Tab myTab;
    // Assume myTab starts closed.
    myTab.open();  // Opens the tab.
    
    if (myTab.isOpen()) {
        std::cout << "The tab is now open.\n";
    } else {
        std::cout << "The tab is still closed.\n";
    }
    
    return 0;
}
```

### Example 2: Guarding Actions Based on Tab State

```cpp
#include "Tab.hpp"
#include <vector>

void processTabs(std::vector<Tab>& tabs) {
    for (auto& tab : tabs) {
        if (!tab.isOpen()) {
            tab.open();
            // Perform initialization only when first opened
            initializeTabContent(tab);
        }
        renderTab(tab);
    }
}
```

---

## Notes

- **Constant-time accessor**: This method simply reads a boolean member variable (`m_isOpen`) and returns it in O(1) time.
- **`const` correctness**: Marked as `const`, it guarantees no modification of the `Tab` object’s state.
- **Thread-safety**: The method itself is thread-safe so long as no other thread is concurrently modifying `m_isOpen`. If your application requires concurrent access, ensure proper synchronization when opening or closing tabs.
- **State management**: The internal flag `m_isOpen` is typically managed by companion methods such as `open()`, `close()`, or other state-transition functions in the `Tab` class.

---

*Document generated on YYYY‑MM‑DD*
```

# setOpen

# `Tab::setOpen`

```cpp
void Tab::setOpen(bool open);
```

---

## Overview

Sets the open/closed state of a `Tab` instance. Internally, this method updates the `m_isOpen` flag to reflect whether the tab’s content (e.g., a UI panel, document view, etc.) should be displayed (`true`) or hidden (`false`).  

---

## Declaration

```cpp
void Tab::setOpen(bool open);
```

---

## Parameters

| Name   | Type   | Description                                             |
| ------ | ------ | ------------------------------------------------------- |
| open   | bool   | `true` to open (show) the tab; `false` to close (hide) it. |

---

## Return Value

This method returns no value (`void`).

---

## Exceptions / Errors

- **Exceptions:** This function does **not** throw exceptions.
- **Undefined Behavior:** Calling `setOpen(...)` on an invalid or uninitialized `Tab` object may lead to undefined behavior. Ensure the `Tab` instance is properly constructed before usage.

---

## Examples

### Example 1: Basic Open and Close

```cpp
#include "Tab.h"

int main() {
    Tab settingsTab;
    
    // Initially ensure the tab is closed
    settingsTab.setOpen(false);
    
    // Open the settings tab
    settingsTab.setOpen(true);
    
    // ... user interacts with the tab ...
    
    // Close the settings tab again
    settingsTab.setOpen(false);

    return 0;
}
```

### Example 2: Toggling State on User Action

```cpp
#include "Tab.h"

// Simulated callback for a button click that toggles the tab's state
void onUserClick(Tab &tab) {
    bool currentlyOpen = tab.isOpen();
    tab.setOpen(!currentlyOpen);
}

int main() {
    Tab helpTab;
    helpTab.setOpen(false);  // Start with the Help tab closed

    // User clicks the Help button
    onUserClick(helpTab);    // helpTab is now open
    onUserClick(helpTab);    // helpTab is now closed again

    return 0;
}
```

---

## Notes

- **Internal Behavior:**  
  `setOpen` performs a simple assignment to the member variable `m_isOpen`. It **does not** automatically perform UI updates, resource loading, or event notifications. If your application requires these side‐effects, call the appropriate methods (e.g., a renderer refresh or event dispatcher) after changing the tab state.
  
- **Thread Safety:**  
  There is no built‑in synchronization around `m_isOpen`. If multiple threads may read/write the tab’s state concurrently, external locking or atomic operations should be used to prevent data races.
  
- **Related Methods:**  
  - `bool Tab::isOpen() const;`  
  - `void Tab::toggleOpen();` (if provided)  

---  
*Document generated on $(Date)*

# setTitle

# `Tab::setTitle`

## Overview

Sets or updates the title of a `Tab` object. This method takes ownership of the provided string (via move semantics) and assigns it to the tab’s internal `m_title` member.

---

## Syntax

```cpp
void Tab::setTitle(std::string title);
```

---

## Parameters

| Parameter | Type           | Description                                 |
|:---------:|:--------------:|:--------------------------------------------|
| `title`   | `std::string`  | The new title for the tab. Passed by value to leverage move semantics for efficient assignment. |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  May be thrown if the underlying `std::string` allocation fails (e.g., insufficient memory).

> **Note**: No other exceptions are thrown by this method itself.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include "Tab.h"

int main() {
    Tab myTab;
    myTab.setTitle("Home");  // Set the title to a string literal
    std::cout << "Tab title: " << myTab.title() << std::endl;
    return 0;
}
```

**Output:**
```
Tab title: Home
```

---

### Example 2: Using Move Semantics to Avoid Extra Copy

```cpp
#include <iostream>
#include "Tab.h"

std::string makeDynamicTitle() {
    // Suppose this string is expensive to construct
    std::string s = "Dashboard - User Settings";
    return s;  // RVO or move will apply
}

int main() {
    Tab settingsTab;
    std::string dynamicTitle = makeDynamicTitle();
    
    // Pass dynamicTitle by value; the assignment inside setTitle
    // will move from this local, avoiding an extra copy.
    settingsTab.setTitle(std::move(dynamicTitle));
    
    std::cout << "New title: " << settingsTab.title() << std::endl;
    // dynamicTitle is now in a valid but unspecified state.
    return 0;
}
```

**Output:**
```
New title: Dashboard - User Settings
```

---

## Notes

- **Pass-By-Value + `std::move` Idiom**  
  The function signature takes `title` by value and then uses `std::move(title)` to assign into `m_title`. This approach:
  - Unifies copy and move assignment into a single implementation.
  - Leverages the compiler’s copy-elision/RVO when the argument is a temporary.
  - Ensures strong exception safety: if allocation for the new string fails, `m_title` remains unchanged.

- **State of Moved-From Argument**  
  After calling `setTitle(std::move(someString))`, the source string (`someString`) is left in a valid but unspecified state. Do not rely on its content afterward.

- **Thread Safety**  
  Not thread-safe. Concurrent calls to `setTitle` (or other mutating methods) on the same `Tab` instance must be externally synchronized.

- **No Validation or Trimming**  
  This method does not perform any validation (e.g., length check) or automatic trimming of whitespace. The caller is responsible for ensuring the title meets any application-specific requirements (e.g., maximum length, allowed characters).

---

*End of `setTitle` documentation.*