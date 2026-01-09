# Engine

```markdown
# `Engine::Engine()`

## Overview
The default constructor for the `Engine` class. It initializes internal state and pre‑allocates space for the tab container (`m_tabs`) to avoid repeated reallocations during runtime. By reserving an initial capacity of 16 slots, the `Engine` is primed for typical use cases where up to 16 tabs are required, improving performance and memory management.

## Syntax
```cpp
Engine::Engine();
```

## Parameters
This constructor takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

## Returns
This is a constructor; it does not return a value. It constructs an instance of `Engine`.

## Exceptions / Errors
| Exception Type          | Condition                                                                 |
|-------------------------|---------------------------------------------------------------------------|
| `std::bad_alloc`        | Thrown if the call to `m_tabs.reserve(16)` fails due to insufficient memory. |
| —                       | —                                                                         |

> **Note:** If your application must never throw on allocation failure, consider using a custom allocator or handling exceptions at a higher level.

## Examples

### Example 1: Basic Instantiation
```cpp
#include "Engine.h"

int main() {
    // Create an Engine instance with an initial capacity for 16 tabs.
    Engine engine;

    // At this point, engine.m_tabs.capacity() == 16 (internally).
    // You can now safely add up to 16 tabs without triggering reallocations.
    return 0;
}
```

### Example 2: Using Engine in a GUI Application
```cpp
#include "Engine.h"
#include "Tab.h"

void setupApplication() {
    // Construct the engine
    Engine engine;

    // Simulate adding tabs to the engine
    for (int i = 0; i < 10; ++i) {
        Tab newTab("Document " + std::to_string(i + 1));
        engine.addTab(std::move(newTab));
    }

    // The engine now manages 10 tabs efficiently, well under its initial reserve.
    engine.renderAllTabs();
}
```

## Notes
- **Initial Capacity**: The call to `m_tabs.reserve(16)` sets aside memory for 16 elements of the internal tab container. This avoids repeated dynamic allocations up to that threshold.
- **Performance**: Reserving memory in advance is a common optimization when the approximate size is known, especially in UI frameworks or tab-based engines.
- **Custom Capacity**: If you need a different initial capacity, you may extend or overload this constructor, or call `m_tabs.reserve(customSize)` after construction.
- **Thread Safety**: This constructor is not inherently thread‑safe. Ensure proper synchronization if multiple threads construct or modify the same `Engine` instance concurrently.
- **Exception Safety**: If `reserve(16)` throws, the constructor does not complete and no `Engine` object is created. All used resources (if any) will be cleaned up as part of the C++ exception unwinding process.
```

---
*Document generated on:* 2023‑10‑05  
*Author:* Engine Team Documentation Generator  
```

# MenuTab

```markdown
# `MenuTab` Constructor

---

## Overview

The `MenuTab` constructor initializes a menu-tab object with a display title and a flag indicating whether the tab matches (or should be highlighted by) the current search/filter criteria. Internally, it takes ownership of the title string via move semantics to avoid unnecessary copies and sets an internal boolean to track the search-matched state.

---

## Declaration

```cpp
// MenuTab.h
class MenuTab
{
public:
    /// Constructs a MenuTab with the given title and search-match flag.
    MenuTab(std::string title, bool isSearchedFor);

    // ... other members ...

private:
    std::string m_title;
    bool        m_isSearchedFor;
};
```

```cpp
// MenuTab.cpp
MenuTab::MenuTab(std::string title, bool isSearchedFor)
    : m_title(std::move(title))
    , m_isSearchedFor(isSearchedFor)
{}
```

---

## Parameters

| Name            | Type           | Description                                                                 |
| --------------- | -------------- | --------------------------------------------------------------------------- |
| `title`         | `std::string`  | The text to display on this tab. This string is moved into the internal storage (`m_title`). |
| `isSearchedFor` | `bool`         | Flag indicating whether this tab matches the active search/filter criteria. If `true`, the tab can be rendered in a highlighted or expanded state. |

---

## Return Value

Constructors do not return a value. This constructor produces a fully initialized `MenuTab` instance.

---

## Exceptions / Error Handling

| Exception Type      | Condition                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `std::bad_alloc`    | Thrown if memory allocation fails while storing or moving the `title` string.             |

> **Guarantee:** If an exception is thrown during string allocation, no `MenuTab` object is created (strong exception guarantee).

---

## Examples

### Example 1: Basic Tab Creation

```cpp
#include "MenuTab.h"
#include <vector>

int main()
{
    // Create a simple "File" tab that is not part of the current search.
    MenuTab fileTab("File", false);

    // Store it in a collection of tabs.
    std::vector<MenuTab> tabs;
    tabs.push_back(std::move(fileTab));

    // ... later, render or inspect tabs ...
    return 0;
}
```

### Example 2: Creating Tabs with Search Highlight

```cpp
#include "MenuTab.h"
#include <iostream>
#include <string>

void printTabInfo(const MenuTab& tab);

int main()
{
    std::string userQuery = "Settings";

    // Tab titles
    MenuTab settingsTab("Settings", userQuery == "Settings");
    MenuTab helpTab("Help",      userQuery == "Help");

    printTabInfo(settingsTab);
    printTabInfo(helpTab);

    return 0;
}

void printTabInfo(const MenuTab& tab)
{
    // Hypothetical API to show how you might query the internal state
    std::cout << "Tab Title: " << tab.title()
              << "  | Searched: " << std::boolalpha << tab.isSearchedFor()
              << std::endl;
}
```

### Example 3: Bulk Initialization from a List

```cpp
#include "MenuTab.h"
#include <vector>
#include <string>

std::vector<MenuTab> buildTabs(const std::vector<std::string>& labels,
                               const std::string&                     filter)
{
    std::vector<MenuTab> tabs;
    tabs.reserve(labels.size());

    for (const auto& label : labels)
    {
        bool match = (label.find(filter) != std::string::npos);
        tabs.emplace_back(label, match);
    }
    return tabs;
}
```

---

## Notes & Implementation Details

- **Move Semantics**  
  The constructor takes the `title` parameter by value and immediately moves it into `m_title`. This idiom ensures a single allocation when the caller uses either an lvalue or rvalue string:
  ```cpp
  MenuTab tab1("Home", false);         // rvalue → direct construct + move
  std::string s = "Home";
  MenuTab tab2(s, false);              // lvalue → copy into parameter, then move
  ```
- **Exception Safety**  
  No partial state is exposed if the string allocation fails; the strong exception guarantee holds because the constructor either completes or throws without side effects.
- **No `noexcept` Specifier**  
  Because `std::string` allocations may throw `std::bad_alloc`, this constructor is intentionally _not_ marked `noexcept`.
- **Encapsulation**  
  Internally, `m_title` and `m_isSearchedFor` are private. To retrieve these values, the class should expose appropriate accessors, e.g., `const std::string& title() const;` and `bool isSearchedFor() const;`.

---

*Document version: 1.0 — Generated on 2023‑XX‑XX*  
```

# addButton

# `MenuTab::addButton`

## Overview
Creates a new `ButtonComponent` with the specified title, adds it to the `MenuTab`’s internal component list, and returns a raw pointer to the newly added button. This convenience method encapsulates the allocation and registration of the button in one call, leveraging move semantics for efficient string handling.

---

## Function Signature
```cpp
ButtonComponent* MenuTab::addButton(std::string title);
```

---

## Parameters

| Name    | Type           | Description                                                                 |
|:--------|:---------------|:----------------------------------------------------------------------------|
| `title` | `std::string`  | The text label to display on the button. This string is moved into the new `ButtonComponent` to avoid an extra copy. |

---

## Returns

| Type                  | Description                                                                                                          |
|:----------------------|:---------------------------------------------------------------------------------------------------------------------|
| `ButtonComponent*`    | A raw pointer to the newly created `ButtonComponent`. The returned pointer is owned by the `MenuTab` and remains valid until the `MenuTab` is destroyed or the component is explicitly removed. |

---

## Exceptions / Error Handling

| Exception                         | Condition                                                                                                                        |
|:----------------------------------|:---------------------------------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`                  | Thrown if memory allocation fails (e.g., in `std::make_unique` or during `std::string` reallocation when moving the title).    |
| *(Possible framework-specific)*   | If `addComponent` performs internal checks (e.g., duplicate IDs or locked container), it may throw an exception defined by the UI framework. |

> **Note:** If `addComponent(...)` returns `nullptr` rather than throwing on failure, `addButton` will also return `nullptr`. Clients should verify the return value before dereferencing.

---

## Detailed Description
Internally, `addButton`:

1. Constructs a `std::unique_ptr<ButtonComponent>` with the provided `title` (using `std::move` to leverage move semantics).
2. Calls the base method `addComponent`, passing ownership of the new button.
3. Performs a `static_cast<ButtonComponent*>` on the returned base pointer to restore the derived type.
4. Returns the typed pointer for immediate use (e.g., configuring callbacks, styling, layout).

This pattern eliminates boilerplate code in client code and centralizes component-management logic in `MenuTab`.

---

## Examples

### 1. Basic Usage
```cpp
#include "MenuTab.h"
#include "ButtonComponent.h"

// ...
MenuTab mainMenu;
ButtonComponent* playButton = mainMenu.addButton("Play");

// Configure the button (e.g., position, style, callback)
playButton->setPosition(100, 50);
playButton->onClick([]() {
    std::cout << "Play button clicked!\n";
});
```

### 2. Fluent-Style Chaining
```cpp
#include "MenuTab.h"
#include "ButtonComponent.h"

// ...
MenuTab settingsTab;
settingsTab
    .addButton("Graphics")
    ->setSize(200, 40)
    ->onClick([&]() {
        openGraphicsSettings();
    });

settingsTab
    .addButton("Audio")
    ->setSize(200, 40)
    ->onClick([&]() {
        openAudioSettings();
    });
```

---

## Notes & Considerations

- **Move Semantics**: The `title` parameter is taken by value and then moved into the `ButtonComponent` constructor. This approach ensures a single allocation/move when the caller provides an rvalue or when the string is small.
- **Ownership Model**: `MenuTab` retains ownership of all added components. The caller must not delete the returned pointer. Components are cleaned up automatically when the parent `MenuTab` is destroyed or when `removeComponent()` is explicitly called.
- **Type Safety**: We use `static_cast<ButtonComponent*>` because `addComponent()` returns a pointer to the base `Component` class. This cast is safe under the assumption that the passed-in pointer truly points to a `ButtonComponent`.
- **Error Checking**: Always check for exceptions from memory allocation or framework-specific errors. If the framework’s `addComponent` can fail silently (returning `nullptr`), verify the result before further use.
- **Thread Safety**: If your UI framework allows concurrent modification of tabs/components, ensure external synchronization around calls to `addButton`.
- **Customization**: After creation, clients can further customize the button (styles, colors, fonts, animations) via the returned `ButtonComponent*`.

---

*End of documentation.*

# addColorComponent

# `addColorComponent`

## Overview

The `addColorComponent` method is a convenience function of the `MenuTab` class that creates, configures, and adds a `ColorComponent` (a color picker widget) to the tab. It constructs a new `ColorComponent` with the specified title, unique identifier, and opacity flag, registers it with the underlying UI system, and returns a raw pointer for further customization (e.g., setting callbacks).

---

## Prototype

```cpp
ColorComponent* MenuTab::addColorComponent(
    std::string title,
    std::string id,
    bool hasOpacity
);
```

---

## Parameters

| Name        | Type          | Description                                                                                                                                       |
|-------------|---------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `title`     | `std::string` | The visible label of the color picker in the UI. Moved into the `ColorComponent`, so passing an l‑value will incur a move if possible.             |
| `id`        | `std::string` | A unique string identifier for the component (used for internal lookup, serialization, and callback registration). Also moved into the component. |
| `hasOpacity`| `bool`        | If `true`, the color picker will include an alpha (opacity) slider; if `false`, only RGB channels are shown.                                      |

---

## Returns

| Type              | Description                                                                                                                      |
|-------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `ColorComponent*` | A non-owning pointer to the newly created `ColorComponent`. Ownership remains with the `MenuTab` (via its internal container).<br>**Note:** Do **not** delete this pointer manually. |

---

## Exceptions / Errors

| Exception Type      | Condition                                                                                                                    |
|---------------------|------------------------------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`    | If memory allocation for the `ColorComponent` or its internal data fails.                                                   |
| Any exception thrown by the `ColorComponent` constructor | If the constructor of `ColorComponent` throws (e.g., invalid title/id assertions or resource loading failures). |
| —                   | The method does **not** throw on duplicate `id`. Handling duplicates is the caller’s responsibility if required.             |

---

## Usage Examples

### Example 1: Basic Color Picker (RGB only)

```cpp
#include "MenuTab.h"
#include "ColorComponent.h"

// Create a new menu tab somewhere in your GUI setup
MenuTab* tab = gui.createTab("Appearance");

// Add an RGB-only color picker with title "Background Color" and id "bg_color"
ColorComponent* bgColorPicker = tab->addColorComponent("Background Color", "bg_color", false);

// Optionally, set a callback to react when the user picks a color
bgColorPicker->setOnColorChanged(
    [](const Color& newColor) {
        std::cout << "Background color changed to: "
                  << newColor.r << ", "
                  << newColor.g << ", "
                  << newColor.b << "\n";
    }
);
```

### Example 2: Color Picker with Opacity and Method Chaining

```cpp
#include "MenuTab.h"
#include "ColorComponent.h"

// Assume `settingsTab` is an existing MenuTab*
ColorComponent* textColorPicker = settingsTab
    ->addColorComponent("Text Color", "txt_color", true)   // Add with alpha channel
    ->setDefaultValue(Color(255, 255, 255, 200))           // Predefine a semi-transparent white
    ->setOnColorChanged([](const Color& c) {
        // Update GUI text color in real time
        GUI::Instance().setTextColor(c);
    });
```

---

## Notes

1. **Lifetime Management**  
   - The returned `ColorComponent*` is owned by the `MenuTab` (via its internal `std::unique_ptr` container). Do **not** delete it manually. The pointer becomes invalid once the parent `MenuTab` or overall GUI is destroyed.

2. **Move Semantics**  
   - Both `title` and `id` parameters are passed by value and then moved into the `ColorComponent`. This allows callers to supply string literals, temporaries, or existing `std::string` instances efficiently.

3. **Static Cast Safety**  
   - Internally, the method calls `addComponent(...)`, which returns a `Component*`. Since we know we just added a `ColorComponent`, we `static_cast` it back to `ColorComponent*`. Incorrect use or subclassing of `addComponent` may break this assumption.

4. **Threading**  
   - UI component creation and modification should occur on the main (UI) thread. This method is **not** inherently thread-safe.

5. **Duplicate IDs**  
   - This method does not check for duplicate `id` values. If your system requires unique identifiers (e.g., for serialization or event routing), ensure you enforce uniqueness at a higher level.

6. **Error Handling**  
   - No special error codes are returned. Handle exceptions from memory allocation or component construction as appropriate for your application’s error strategy.

---

*Document generated on* — *YYYY-MM-DD*  
*Author* — *Your Name / Team*

# addColorComponent

# `MenuTab::addColorComponent`

```cpp
ColorComponent* MenuTab::addColorComponent(std::string id, bool hasOpacity);
```

---

## Overview

A convenience overload that adds a color‐picker component to this `MenuTab`. This version uses the given **`id`** both as the unique identifier and as the default display title. If `hasOpacity` is set to `true`, the resulting color component will include an opacity (alpha) slider. Internally, it delegates to the more general overload:

```cpp
ColorComponent* MenuTab::addColorComponent(std::string title,
                                           std::string id,
                                           bool hasOpacity);
```

and transfers ownership of the strings via move semantics to avoid unnecessary copies.

---

## Parameters

| Name         | Type           | Description                                                                                   |
| ------------ | -------------- | --------------------------------------------------------------------------------------------- |
| `id`         | `std::string`  | Unique identifier for the color component. Also used as the default display title.            |
| `hasOpacity` | `bool`         | If `true`, the color picker will include an opacity (alpha) slider; otherwise, it will not.  |

---

## Returns

`ColorComponent*`

- **Success:** A pointer to the newly created `ColorComponent`.
- **Failure:** Returns `nullptr` if creation fails (e.g., due to resource allocation issues or a duplicate `id`).

---

## Exceptions / Errors

Although this overload itself does not explicitly throw, the underlying implementation **may** raise exceptions such as:

| Exception Type         | Condition                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| `std::bad_alloc`       | Memory allocation failure when creating the component or copying/moving strings.              |
| `std::invalid_argument`| If the underlying overload enforces constraints (e.g., empty `id` or duplicate identifier).    |

> **Note:** Refer to the documentation of `addColorComponent(std::string title, std::string id, bool hasOpacity)` for full details on error handling.

---

## Examples

### 1. Basic Color Picker (No Opacity)

```cpp
#include "MenuTab.h"
#include "ColorComponent.h"

int main() {
    MenuTab settingsTab("Settings");

    // Add a simple color picker for background color (no alpha channel).
    ColorComponent* bgColor = settingsTab.addColorComponent("backgroundColor", false);
    if (bgColor) {
        // Initialize to solid white
        bgColor->setColor(255, 255, 255);
    }
    return 0;
}
```

### 2. Color Picker with Opacity Slider

```cpp
#include "MenuTab.h"
#include "ColorComponent.h"

int main() {
    MenuTab advancedTab("Advanced Options");

    // Add a color picker that includes an alpha slider for transparency control.
    ColorComponent* overlayColor = advancedTab.addColorComponent("overlayColor", true);
    if (overlayColor) {
        // Initialize to semi-transparent black (alpha = 128).
        overlayColor->setColor(0, 0, 0, 128);
    }
    return 0;
}
```

---

## Notes & Considerations

- **Delegation & Move Semantics**  
  This overload simply creates a local copy of `id` as `title` and then calls the three‑parameter overload using `std::move` on both strings. This avoids redundant string allocations and copies.

- **Default Title**  
  Since `id` doubles as the display title here, it’s best used when your identifier is already user‑friendly. For a custom title (e.g., with spaces or different capitalization), use the overload that accepts a separate `title` parameter.

- **Identifier Uniqueness**  
  Each `MenuTab` must maintain unique component identifiers. Attempting to add a component with an `id` that already exists may lead to an exception or a no‑op, depending on the framework’s policy.

- **Thread Safety**  
  In most GUI frameworks, UI modifications should occur on the main (UI) thread. Ensure that calls to `addColorComponent` are properly synchronized if invoked from worker threads.

# addCombo

```markdown
# `MenuTab::addCombo`

## Overview
`addCombo` is a helper used within the `MenuTab` class to instantiate and attach a `ComboComponent` to the tab. It accepts configuration data specifying the combo box’s label, identifier, available options, and the currently selected index. After creating the component using a `std::unique_ptr`, it delegates ownership to `MenuTab::addComponent` and returns the newly added component so callers can further configure or query it.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `title` | `std::string` | Human-readable label that appears next to the combo box in the UI. |
| `id` | `std::string` | Unique identifier used internally to refer to this combo component (e.g., for state management or callbacks). |
| `items` | `std::vector<std::string>` | Text for each selectable item in the combo box. The order of strings defines the ordering shown in the UI. |
| `value` | `int` | Initial selected index (zero-based) within `items`. If it is outside the valid range, the combo component itself is expected to clamp or ignore it. |

## Returns
`ComboComponent*`  
Pointer to the newly created `ComboComponent`. Ownership is retained by the `MenuTab` (via `addComponent`), so the caller should not delete it. The pointer allows further configuration (e.g., registering callbacks or adjusting properties after creation).

## Exceptions / Errors
- May propagate `std::bad_alloc` if memory allocation fails while creating the `ComboComponent` or storing it inside `MenuTab`.
- Any validation or error handling regarding `value` being out of range is deferred to `ComboComponent` (not handled here). Ensure `items` is not empty or handle the behavior of `ComboComponent` when it receives an empty list.

## Examples

```cpp
// Example 1: Add a simple combo with three choices and default selection.
auto* combo = menuTab.addCombo(
    "Graphics Quality",
    "graphicsQuality",
    std::vector<std::string>{"Low", "Medium", "High"},
    1
);
combo->onValueChanged([](int newValue) {
    // Respond to selection changes (1 = Medium)
});
```

```cpp
// Example 2: Add a combo for selecting a theme, starting with the first option.
std::vector<std::string> themes = {"Light", "Dark", "Solarized"};
auto* themeCombo = menuTab.addCombo(
    "Theme",
    "uiTheme",
    themes,
    0
);
themeCombo->setTooltip("Select the application theme.");
```

## Notes
- Uses `std::move` to efficiently transfer ownership of `title`, `id`, and `items` into the `ComboComponent`.
- The method relies on `MenuTab::addComponent` returning a pointer to the stored component. It downcasts the result to `ComboComponent*`, so the base class must actually hold a `ComboComponent`.
- Since `addComponent` takes a `std::unique_ptr`, `MenuTab` manages the lifecycle of the component, ensuring it is cleaned up when the tab is destroyed.
- Callers should ensure that `id` values are unique within a tab to avoid conflicts in state tracking or event routing.
- No direct input validation is performed here; input correctness should be enforced by calling code before invoking `addCombo`.
```

# addCombo

# `MenuTab::addCombo(std::string id, std::vector<std::string> items, int value)`

---

## Overview

Convenience overload for adding a combo‑box (drop‑down list) UI component to a `MenuTab`.  
This method uses the passed-in **`id`** both as the combo’s unique identifier **and** its initial displayed label (title), then forwards all parameters to the more general overload:

```cpp
ComboComponent* MenuTab::addCombo(
    std::string title,
    std::string id,
    std::vector<std::string> items,
    int value
);
```

---

## Parameters

| Name   | Type                         | Description                                                                                      |
|:-------|:-----------------------------|:-------------------------------------------------------------------------------------------------|
| `id`   | `std::string`                | Unique identifier for the combo component. Also used as its displayed label/title.               |
| `items`| `std::vector<std::string>`   | List of options to display in the combo‑box. Each entry becomes a selectable item in the drop‑down. |
| `value`| `int`                        | Zero‑based index of the initially selected item in `items`. Must satisfy:  
&nbsp;&nbsp;&nbsp;&nbsp; `0 <= value < items.size()`                                              |

---

## Returns

```cpp
ComboComponent*
```

Pointer to the newly created `ComboComponent`. You can use this pointer to further configure the combo (e.g., set tooltips, change appearance, attach callbacks).

---

## Exceptions / Errors

This wrapper does not explicitly throw its own exceptions, but exceptions may propagate from:

| Exception Type         | Cause                                                                                       |
|:-----------------------|:---------------------------------------------------------------------------------------------|
| `std::bad_alloc`       | Memory allocation failure when copying/moving strings or vector.                             |
| `std::out_of_range`    | (Potential) if `value` is outside the valid range `[0, items.size() - 1]` in the underlying overload. |
| `std::invalid_argument`| (Implementation‑defined) if `id` (or derived `title`) is empty, or if `items` is empty.       |

> **Note:** Always ensure `items` is non-empty and `value` is within bounds to avoid undefined behavior or runtime assertions.

---

## Examples

### 1. Basic Usage

```cpp
#include "MenuTab.h"
#include "ComboComponent.h"

void setupMenu(MenuTab* tab) {
    // Create a combo box for selecting a color theme.
    // The combo's label and ID will both be "themeSelector".
    std::vector<std::string> themes = { "Light", "Dark", "Solarized" };
    int defaultIndex = 1; // Pre‑select "Dark"

    ComboComponent* themeCombo = tab->addCombo("themeSelector", themes, defaultIndex);

    // Attach a callback to react when the selection changes.
    themeCombo->onChange([](int newIndex) {
        std::cout << "New theme selected: " << newIndex << std::endl;
    });
}
```

### 2. Further Configuration

```cpp
#include "MenuTab.h"
#include "ComboComponent.h"

void buildSettingsTab(MenuTab* settingsTab) {
    // Prepare list of languages for a "Favorite Language" setting
    std::vector<std::string> languages = {
        "C++", "Python", "JavaScript", "Rust", "Go"
    };
    int initial = 0; // Default to "C++"

    // Use the simple overload; the displayed title will also be "favLang"
    ComboComponent* langCombo = settingsTab->addCombo("favLang", languages, initial);

    // Add a tooltip to guide the user
    langCombo->setTooltip("Select your favorite programming language");

    // Disable the combo until prerequisites are met
    langCombo->setEnabled(false);

    // Later in code...
    // langCombo->setEnabled(true);
}
```

---

## Notes

- **Move Semantics**:  
  This overload takes its parameters **by value** (i.e. `std::string` and `std::vector<std::string>`), then uses `std::move` to forward them to the primary overload. This avoids unnecessary copies when the caller passes temporaries.

- **Title vs. ID**:  
  If you need a display title *different* from the component’s unique ID, use the full overload:
  ```cpp
  tab->addCombo("Display Title", "uniqueId", items, defaultValue);
  ```
  instead of this convenience method.

- **Exception Safety**:  
  The function offers the **strong guarantee**: if an exception is thrown during combo construction (e.g., allocation failure or parameter validation), no state is modified on the `MenuTab`.

- **Validation**:  
  - The method does **not** internally clamp `value`.  
  - Supplying an out‑of‑range index or an empty `items` vector may result in `std::out_of_range`, `std::invalid_argument`, or an assertion failure—depending on build configuration.

---

*End of documentation.*

# addComponent

# `MenuTab::addComponent`

Adds a new UI/component object to the tab’s internal container and returns a raw pointer to the newly inserted component.

---

## Overview

The `addComponent` method appends a given `ComponentPtr` (typically a `std::unique_ptr<Component>`) to the `MenuTab`’s internal list of components (`m_components`). After insertion, it returns a raw pointer to the newly added component, allowing callers to further configure or query the component.

---

## Signature

```cpp
Component* MenuTab::addComponent(ComponentPtr component);
```

---

## Parameters

| Name      | Type         | Description                                                                 |
|:----------|:-------------|:----------------------------------------------------------------------------|
| `component` | `ComponentPtr` | A smart pointer (e.g., `std::unique_ptr<Component>`) that owns the component to be added. Ownership is transferred into the tab. |

---

## Returns

| Type           | Description                                                            |
|:---------------|:-----------------------------------------------------------------------|
| `Component*`   | A raw pointer to the appended component stored inside `m_components`.  |

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  May be thrown if the underlying container (`std::vector`) needs to reallocate its storage and the allocation fails.
- **Undefined Behavior**  
  - If the returned raw pointer is used after the `MenuTab` object is destroyed, or after the `m_components` vector is modified in a way that invalidates pointers (e.g., a reallocation), behavior is undefined.
  - Passing a null or invalid `ComponentPtr` is not checked; ensure `component` is valid.

---

## Usage Examples

### Example 1: Basic Component Addition

```cpp
#include "MenuTab.hpp"
#include "Button.hpp"

// Assume Button is derived from Component.
MenuTab mainTab;

// Create a Button component and add it to the tab.
// Ownership is transferred, and we receive a raw pointer to configure it.
auto btnPtr = std::make_unique<Button>("OK");
Component* addedButton = mainTab.addComponent(std::move(btnPtr));

if (addedButton) {
    // Cast back to Button (polymorphic) to access specific methods:
    static_cast<Button*>(addedButton)->setPosition(50, 100);
    static_cast<Button*>(addedButton)->setSize(120, 30);
}
```

### Example 2: Chaining Configuration Immediately

```cpp
#include "MenuTab.hpp"
#include "Slider.hpp"

// Create a MenuTab and immediately configure the slider:
MenuTab settingsTab;

settingsTab.addComponent(std::make_unique<Slider>("Volume"))
           ->setRange(0, 100)
           .setValue(75)
           .setPosition(10, 20);
```

### Example 3: Storing Returned Pointer for Later Use

```cpp
#include "MenuTab.hpp"
#include "Checkbox.hpp"

MenuTab optionsTab;

// Add a checkbox and keep the pointer around for toggling later.
Checkbox* soundToggle =
    static_cast<Checkbox*>(optionsTab.addComponent(std::make_unique<Checkbox>("Sound")));

if (soundToggle) {
    // Later in your code:
    soundToggle->setChecked(true);
    soundToggle->onToggle([](bool checked){
        std::cout << "Sound toggled: " << (checked ? "On" : "Off") << std::endl;
    });
}
```

---

## Notes

- **Ownership Transfer**  
  The method takes ownership of the passed-in `ComponentPtr`. After calling `addComponent`, do **not** use the original smart pointer (it becomes null).
- **Pointer Stability**  
  The raw pointer returned is stable **only** until the next reallocation of `m_components`. If you add many components and force a reallocation, previously obtained pointers may be invalidated.
- **Container Type**  
  `m_components` is typically a `std::vector<ComponentPtr>`. The use of `emplace_back(std::move(component))` directly constructs the smart pointer in-place without an additional copy.
- **Thread Safety**  
  This method is **not** thread-safe. Concurrent calls to `addComponent` must be externally synchronized.
- **Performance**  
  - Insertion at the end of a `std::vector` is amortized constant time (`O(1)`), but may occasionally be `O(n)` due to reallocation.
  - Avoid holding raw pointers across operations that may reallocate the container if you require pointer stability.

---

*End of Documentation*

# addFilesystemCombo

# `addFilesystemCombo`

---

## Overview

The `addFilesystemCombo` member function of `MenuTab` creates and registers a `FilesystemComboComponent`—a UI control that presents a filesystem-based dropdown (combo box)—and returns a pointer to it. Internally, it constructs the component with a unique identifier, a display title, and a target directory path. This method enables users to browse and select files or subdirectories within the specified directory directly from the application’s menu tab.

---

## Function Signature

```cpp
FilesystemComboComponent* MenuTab::addFilesystemCombo(
    std::string title,
    std::string id,
    std::filesystem::path directory
);
```

---

## Parameters

| Name       | Type                        | Description                                                                                                                      |
|:-----------|:----------------------------|:---------------------------------------------------------------------------------------------------------------------------------|
| `title`    | `std::string`               | The human-readable label shown next to or above the combo box in the UI.                                                         |
| `id`       | `std::string`               | A unique identifier for the component (used internally for lookup, event handling, and state management).                        |
| `directory`| `std::filesystem::path`     | The filesystem path that the combo box will scan. All entries (files and/or subdirectories) under this directory are listed.    |

---

## Returns

`FilesystemComboComponent*`  
: A pointer to the newly created `FilesystemComboComponent`. The returned pointer is managed by the `MenuTab` (i.e., it is owned by the tab and will be destroyed when the tab or component is destroyed/removed).

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  Thrown if memory allocation for the new component fails.
- **`std::filesystem`-related exceptions**  
  If the provided `directory` does not exist, is inaccessible, or there are permission issues, operations within `FilesystemComboComponent` (e.g., scanning the directory) may throw `std::filesystem` exceptions at runtime.
- **Note:** This method itself does not catch or translate exceptions; they propagate to the caller.

---

## Usage Examples

### Example 1: Configuration File Selector

```cpp
#include <filesystem>
#include "MenuTab.h"
#include "FilesystemComboComponent.h"

void setupConfigTab(MenuTab& tab)
{
    // Create a combo box to select .cfg files in /etc/myapp/config
    auto* configCombo = tab.addFilesystemCombo(
        "Select Config File",            // UI label
        "config-file-selector",          // internal ID
        std::filesystem::path("/etc/myapp/config")
    );

    // Optionally, filter the entries to only show .cfg files
    configCombo->setFilter([](const std::filesystem::directory_entry& entry) {
        return entry.path().extension() == ".cfg";
    });
}
```

### Example 2: Wallpaper Directory Browser

```cpp
#include <filesystem>
#include "MenuTab.h"
#include "FilesystemComboComponent.h"

void setupWallpaperTab(MenuTab& tab)
{
    // Create a combo box to browse images in the wallpapers folder
    auto* wallpaperCombo = tab.addFilesystemCombo(
        "Wallpaper Selector",            // displayed title
        "wallpaper-combo",               // unique component ID
        std::filesystem::path("/usr/share/wallpapers")
    );

    // Include directories in the listing so users can navigate subfolders
    wallpaperCombo->setIncludeDirectories(true);

    // Restrict to common image file extensions
    wallpaperCombo->setFilter([](const std::filesystem::directory_entry& entry) {
        static const std::vector<std::string> validExt = {".jpg", ".png", ".bmp"};
        const auto ext = entry.path().extension().string();
        return entry.is_regular_file() &&
               std::find(validExt.begin(), validExt.end(), ext) != validExt.end();
    });
}
```

---

## Notes & Implementation Details

- **Parameter Moves:**  
  The method uses `std::move` on `id`, `title`, and `directory` when constructing the `FilesystemComboComponent`. After the call, any of these variables in the caller should be considered in a valid but unspecified state.
- **Ownership & Lifetime:**  
  The returned raw pointer is owned by the `MenuTab`. You do **not** need to (and should not) delete it manually. It will be cleaned up when the tab is destroyed or if you explicitly remove the component.
- **Component Constructor Order:**  
  Internally, the arguments are forwarded as `(std::move(id), std::move(title), std::move(directory))`, matching the `FilesystemComboComponent` constructor signature.
- **Threading Considerations:**  
  Scanning a large directory may incur noticeable latency. If your UI framework is single-threaded, consider preloading or asynchronously scanning directories to keep the UI responsive.

---

*End of documentation for `MenuTab::addFilesystemCombo`.*


# addFilesystemCombo

# `MenuTab::addFilesystemCombo`

---

## Overview

Creates and adds a **filesystem browser combo‐box** (`FilesystemComboComponent`) to this `MenuTab`. This convenience overload uses a single string **`id`** both as the internal identifier **and** as the visible title of the combo‐box. The combo‐box entries are populated from the specified filesystem directory, allowing end users to navigate and select files or subdirectories directly within the UI.

---

## Declaration

```cpp
FilesystemComboComponent* MenuTab::addFilesystemCombo(
    std::string          id,
    std::filesystem::path directory
);
```

---

## Parameters

| Parameter   | Type                     | Description                                                                                   |
|-------------|--------------------------|-----------------------------------------------------------------------------------------------|
| `id`        | `std::string`            | Unique identifier for the combo‐box component. Also used verbatim as the visible title.       |
| `directory` | `std::filesystem::path`  | Path to the directory whose contents will populate the combo‐box entries.                     |

---

## Returns

**`FilesystemComboComponent*`**  
A pointer to the newly created `FilesystemComboComponent`.  
- The `MenuTab` takes ownership of this pointer and will manage its lifetime (e.g., destruction when the tab is destroyed or the component is explicitly removed).  
- Returns `nullptr` only in low‑memory conditions or if construction/allocation fails.

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  Thrown if memory allocation for the new component fails.
- **`std::filesystem` exceptions**  
  May propagate if the provided `directory` path is malformed.  
- **Empty Directory / Access Denied**  
  If the target directory does not exist or cannot be accessed (permissions issue), the combo‐box will still be created but will appear empty or show an error state, depending on the UI theme/implementation.

---

## Examples

### Example 1: Simple Directory Browser

```cpp
#include <MenuTab.h>
#include <filesystem>
#include <iostream>

void createConfigBrowser(MenuTab* tab)
{
    // Create a combo‑box titled "config" that browses the "./configs" folder.
    auto* configCombo = tab->addFilesystemCombo(
        "config",
        std::filesystem::path("./configs")
    );

    if (!configCombo)
        std::cerr << "Failed to create filesystem combo for configs\n";
    else
        configCombo->setPlaceholderText("Select a config file...");
}
```

### Example 2: Theme Selector with Callback

```cpp
#include <MenuTab.h>
#include <filesystem>
#include <iostream>

void setupThemeSelector(MenuTab* settingsTab)
{
    // Let users pick from the system themes directory.
    auto* themePicker = settingsTab->addFilesystemCombo(
        "ThemePicker",
        std::filesystem::path("/usr/local/share/app/themes")
    );

    // Customize placeholder text
    themePicker->setPlaceholderText("Choose your theme...");

    // React when the user selects a new theme
    themePicker->onSelectionChanged([](const std::filesystem::path& selectedPath) {
        std::cout << "Theme selected: " << selectedPath << std::endl;
        // …load/apply the theme…
    });
}
```

---

## Notes

1. **Convenience Overload**  
   This method forwards internally to an overload that takes separate `title` and `id` parameters. Here, we use the same string for both:
   ```cpp
   // Internally does:
   std::string title = id;
   return this->addFilesystemCombo(std::move(title),
                                   std::move(id),
                                   std::move(directory));
   ```
2. **Move Semantics**  
   By using `std::move` on `id`, `title`, and `directory`, we minimize unnecessary copies when calling the full‐signature overload.
3. **Ownership & Lifetime**  
   The returned raw pointer is owned by `MenuTab`. Do not delete it manually; use the tab’s component‑removal APIs if needed.
4. **Permissions & Visibility**  
   Ensure the specified directory exists and is readable by the application process—otherwise the combo‐box may show up empty or in an error state.
5. **Threading**  
   UI components typically must be created and manipulated on the main/UI thread. Avoid calling this method from worker threads unless your framework expressly supports it.

# addFloatToggle

# `addFloatToggle`

## Overview
Adds a float toggle component to the current `MenuTab`. The method constructs a `FloatToggleComponent` with the provided metadata and configuration, registers it with the tab, and returns a pointer to the newly created component. This is useful for exposing configurable float values in a UI-style menu where the user can toggle between discrete float settings.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `title` | `std::string` | Display title of the toggle component shown in the menu. Passed by value but moved into the component. |
| `id` | `std::string` | Unique identifier used internally for the component (e.g., serialization, lookup). Moved into the component to avoid copies. |
| `min` | `float` | Minimum permissible float value the toggle can represent. |
| `max` | `float` | Maximum permissible float value. |
| `format` | `std::string` | Formatting string that dictates how the float value is rendered (e.g., precision, suffix). Moved into the component. |

## Returns
`FloatToggleComponent*` — Pointer to the newly added `FloatToggleComponent`. The caller retains ownership via the menu system and can use this pointer for further configuration or querying.

## Exceptions/Errors
- No explicit exception handling is present in this method. Any exceptions would originate from:
  - Memory allocation failures (e.g., `std::bad_alloc` when creating the `FloatToggleComponent`).
  - Errors inside `FloatToggleComponent`’s constructor or `addComponent`.
- The method assumes valid range parameters (`min <= max`). Passing an invalid range may yield undefined behavior depending on component internals.

## Examples

### Example 1: Simple Float Toggle
```cpp
auto* floatToggle = menuTab->addFloatToggle(
    "Brightness",
    "settings_display_brightness",
    0.0f,
    1.0f,
    "%.2f"
);
floatToggle->setValue(0.5f);
```
Creates a float toggle for adjusting brightness between 0.0 and 1.0, formatted to two decimal places, and sets an initial value.

### Example 2: Slider with Custom Formatting
```cpp
auto* speedToggle = menuTab->addFloatToggle(
    "Game Speed",
    "gameplay_speed",
    0.25f,
    4.00f,
    "%.2fx"
);
speedToggle->setValue(1.0f);
```
Adds a game speed toggle that shows a multiplier (e.g., "1.00x"), ranging from 0.25x to 4.00x.

## Notes
- The method uses `std::move` for title, ID, and format to avoid unnecessary copies, so it expects these strings to be valid even after being moved from.
- The returned component is managed by the parent `MenuTab`—external code should not delete it manually.
- `addComponent` likely handles registration, layout, and ownership; the method merely forwards the newly created component.
- Range enforcement, step sizes, and input validation are handled by `FloatToggleComponent`, not this helper wrapper.

# addFloatToggle

# `MenuTab::addFloatToggle`

---

## Overview

Creates and adds a floating-point toggle (slider/spinner) component to a `MenuTab`. The component allows the user to select and display a value within a specified range. This overload uses the same string for both the component’s title (label) and its internal identifier.

---

## Signature

```cpp
FloatToggleComponent* MenuTab::addFloatToggle(
    std::string id,
    float       min,
    float       max,
    std::string format
);
```

---

## Parameters

| Name     | Type           | Description                                                                                  |
|:---------|:---------------|:---------------------------------------------------------------------------------------------|
| `id`     | `std::string`  | Unique identifier **and** default title for the new component.                              |
| `min`    | `float`        | The lower bound of the allowed value range.                                                 |
| `max`    | `float`        | The upper bound of the allowed value range.                                                 |
| `format` | `std::string`  | A `printf`-style format string (e.g., `"%.2f"`) used to display the current float value.    |

---

## Returns

`FloatToggleComponent*`  
: Pointer to the newly created `FloatToggleComponent`. Ownership and lifetime of the component are managed by the parent `MenuTab`.

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if `min > max` or if the `format` string is empty/invalid.
- **`std::runtime_error`**  
  Thrown if a component with the same `id` already exists in this `MenuTab`.
- **`std::bad_alloc`** (or other STL exceptions)  
  May propagate on memory allocation failure or during string operations.

---

## Examples

### Example 1: Basic Brightness Control

```cpp
// Add a slider labeled "brightness" ranging from 0.0 to 1.0,
// displayed with two decimal places.
auto* brightnessSlider = myTab.addFloatToggle("brightness", 0.0f, 1.0f, "%.2f");

// React to user changes by updating the application’s brightness setting.
brightnessSlider->setOnValueChanged([](float newValue) {
    graphicsEngine.setBrightness(newValue);
});
```

### Example 2: Custom Formatting for Timer Duration

```cpp
// Add a toggle labeled "session_time" from 0.0 to 120.0,
// with one decimal place and an " s" suffix for seconds.
auto* sessionTime = myTab.addFloatToggle("session_time", 0.0f, 120.0f, "%.1f s");

// Update the internal timer whenever the user adjusts the control.
sessionTime->setOnValueChanged([](float seconds) {
    timer.setDuration(seconds);
});
```

---

## Notes

- **Internal Forwarding**  
  This overload simply forwards to the more general:
  ```cpp
  addFloatToggle(std::move(title), std::move(id), min, max, std::move(format));
  ```
  where `title == id` initially.
- **Move Semantics**  
  Uses `std::move` to efficiently transfer ownership of strings, minimizing copies.
- **Identifier Uniqueness**  
  Ensure each component’s `id` is unique within the same `MenuTab` to avoid runtime errors.
- **Formatting Semantics**  
  The `format` string is passed to the underlying formatting routine (e.g., `snprintf`) for display. Invalid or mismatched format specifiers can cause undefined formatting results.

# addInputFloat

# `addInputFloat`

Adds a floating‑point input component to the current menu tab. This method constructs an `InputFloatComponent` with a title, identifier, minimum/maximum range, and display format, then attaches it to the tab’s component list.

---

## Syntax

```cpp
InputFloatComponent* MenuTab::addInputFloat(
    std::string title,
    std::string id,
    float min,
    float max,
    std::string format
);
```

---

## Parameters

| Name    | Type           | Description                                                                                 |
|---------|----------------|---------------------------------------------------------------------------------------------|
| `title` | `std::string`  | The human‑readable label shown next to the input field.                                     |
| `id`    | `std::string`  | A unique identifier for this component (used for callbacks, state lookups, serialization). |
| `min`   | `float`        | The minimum allowable value for the float input.                                           |
| `max`   | `float`        | The maximum allowable value for the float input.                                           |
| `format`| `std::string`  | `printf`-style formatting string (e.g., `"%.2f"`) to control how the value is displayed.   |

---

## Return Value

**Type:** `InputFloatComponent*`

A pointer to the newly created `InputFloatComponent`. This allows further configuration (e.g., setting callbacks or default values) after creation.

---

## Exceptions / Error Handling

- **Memory Allocation Failure**  
  If `std::make_unique` fails to allocate memory, a `std::bad_alloc` exception may be thrown.
- **Duplicate ID**  
  The behavior is implementation‑specific if an existing component with the same `id` already exists. Typical implementations may assert or overwrite the old component—check your menu system’s policies.

---

## Examples

### Example 1: Basic Usage

```cpp
// Create a tab for audio settings
MenuTab* audioTab = menu.addTab("Audio Settings");

// Add a volume control from 0.0f to 1.0f, displaying two decimal places
InputFloatComponent* volumeInput = audioTab->addInputFloat(
    "Master Volume",    // title
    "master_volume",    // id
    0.0f,               // min
    1.0f,               // max
    "%.2f"              // format
);

// Optional: set a callback when the value changes
volumeInput->onValueChanged([](float newVolume) {
    audioSystem.setMasterVolume(newVolume);
});
```

### Example 2: Advanced Configuration

```cpp
// Create a tab for game settings
MenuTab* gameTab = menu.addTab("Game Settings");

// Add an input field for mouse sensitivity
InputFloatComponent* sensInput = gameTab->addInputFloat(
    "Mouse Sensitivity", // title
    "mouse_sens",        // id
    0.1f,                // min
    10.0f,               // max
    "%.3f"               // format with three decimal places
);

// Initialize to a custom default value
sensInput->setValue(1.234f);

// Bind to settings manager for persistence
sensInput->bindValue(settingsManager, "mouse_sensitivity");
```

---

## Notes

- **Ownership & Lifetime**  
  The newly created `InputFloatComponent` is managed internally by the `MenuTab`. You should **not** delete it manually.
- **Move Semantics**  
  `title`, `id`, and `format` are passed by value and moved into the component to minimize copies.
- **Type Safety**  
  The use of `static_cast<InputFloatComponent*>` relies on `addComponent` returning a pointer to the correct base class. Ensure that `addComponent` indeed returns an `InputFloatComponent` in this context.
- **Formatting**  
  The `format` string follows `printf` conventions. Invalid format specifiers may lead to undefined behavior at runtime.

---

*End of `addInputFloat` documentation.*

# addInputFloat

# `MenuTab::addInputFloat`

---

## Overview

The `addInputFloat` method is a convenience overload for adding a floating-point input component to a `MenuTab`. Internally, it uses the provided identifier string (`id`) as both the display title and the unique control ID, then delegates to a more flexible overload. This function is typically used in GUI frameworks (e.g., ImGui-based menus) to let the user enter or adjust a floating‑point value within a specified range.

---

## Prototype

```cpp
InputFloatComponent* MenuTab::addInputFloat(
    std::string id,
    float       min,
    float       max,
    std::string format
);
```

---

## Parameters

| Name    | Type           | Description                                                                                       |
|:-------:|:--------------:|:--------------------------------------------------------------------------------------------------|
| `id`    | `std::string`  | A unique identifier for the control <br> • Also used as the display title. <br> • Must be non-empty. |
| `min`   | `float`        | The lower bound of the valid input range. <br> Values entered or adjusted below this will be clamped (or rejected) by the underlying component. |
| `max`   | `float`        | The upper bound of the valid input range. <br> Values entered or adjusted above this will be clamped (or rejected) by the underlying component. |
| `format`| `std::string`  | A printf-style format string for displaying the float value (e.g., `"%.2f"`, `"%0.3f"`). |

---

## Return Value

| Type                          | Description                                                                                                           |
|:-----------------------------:|:----------------------------------------------------------------------------------------------------------------------|
| `InputFloatComponent*`        | A pointer to the newly created `InputFloatComponent`. <br> This represents the GUI control, allowing further customization (e.g., callbacks, styling). |

---

## Exceptions / Error Handling

| Exception Type                | Condition                                                                                      |
|:-----------------------------:|:-----------------------------------------------------------------------------------------------|
| `std::invalid_argument`       | If the `format` string is invalid or contains incompatible specifiers for floating‑point values. |
| *Undefined Behavior*           | If `id` is empty or not unique within the same `MenuTab`, behavior depends on the underlying GUI system. |
| *Implementation-specific*      | If `min > max`, the underlying component may clamp, swap, or assert.                            |

> **Note:** This overload does **not** perform explicit range checks or uniqueness checks on `id`. Those validations are deferred to the underlying `addInputFloat(std::string title, std::string id, float min, float max, std::string format)` overload or the GUI framework itself.

---

## Examples

### Example 1: Simple Volume Slider

```cpp
// Add a float input for volume between 0.0 and 1.0, displayed with two decimal places.
// The control will show "volume" as both its label and internal identifier.
InputFloatComponent* volumeSlider = menuTab.addInputFloat(
    "volume",   // id & title
    0.0f,       // min value
    1.0f,       // max value
    "%.2f"      // format string (e.g., "0.00" -> "1.00")
);

// Optionally, register a callback for when the value changes:
volumeSlider->onValueChanged([](float newValue) {
    audioSystem.setVolume(newValue);
});
```

### Example 2: Player Speed Configuration

```cpp
// Add a float input for player speed (0 to 120 units), showing one decimal place.
// Uses the same string as display title and control ID.
auto speedInput = menuTab.addInputFloat(
    "Player Speed",
    0.0f,
    120.0f,
    "%0.1f"
);

// Customize the component style or attach tooltip:
speedInput->setTooltip("Adjust the player's maximum running speed.");
speedInput->setColor({ 0, 120, 215 });  // e.g., set a custom accent color
```

---

## Notes

1. **Moving Parameters**  
   Internally, this overload constructs a temporary `title` from `id` and then calls:
   ```cpp
   return this->addInputFloat(
       std::move(title),
       std::move(id),
       min,
       max,
       std::move(format)
   );
   ```
   This avoids double copies of the strings and hands off ownership to the more general overload.

2. **Title vs. ID**  
   - **Title**: What the user sees in the UI (label).  
   - **ID**: A hidden, unique identifier used for event wiring and internal lookup.  
   In this overload, both are identical by design.

3. **Range Behavior**  
   The method does not explicitly swap or correct `min`/`max` if they are inverted; the behavior is determined by the primary overload or underlying GUI framework.

4. **Format String**  
   Use standard `printf`-style specifiers for floating‑point formatting:
   - `"%.0f"` – no decimal places  
   - `"%.2f"` – two decimal places  
   - `"%6.3f"` – width of 6 characters, three decimal places  

5. **Threading & Lifetime**  
   Ensure that the `MenuTab` outlives the returned `InputFloatComponent*`. Deleting or disposing of the tab will invalidate the pointer.

---

*Document generated by OpenAI ChatGPT.*/

# addInputInt

```markdown
# `MenuTab::addInputInt`

## Overview
`MenuTab::addInputInt` creates and attaches a new `InputIntComponent` to the `MenuTab`. This helper simplifies adding an integer input field to the UI by forwarding ownership of the component to the menu tab while encapsulating the component creation, title/identifier assignment, and minimum/maximum constraints.

## Parameters

| Name   | Type        | Description |
|--------|-------------|-------------|
| `title` | `std::string` | The display label for the integer input control. This is presented to the user in the UI. |
| `id`    | `std::string` | The unique identifier for the component. Used for referencing the component programmatically (e.g., retrieving values or binding callbacks). |
| `min`   | `int`        | The minimum acceptable value for the input. The component enforces this lower bound. |
| `max`   | `int`        | The maximum acceptable value for the input. The component enforces this upper bound. |

Both `title` and `id` are moved into the `InputIntComponent`, avoiding unnecessary copies.

## Returns
`InputIntComponent*` – A raw pointer to the newly created `InputIntComponent`. Ownership is transferred to the `MenuTab` via `addComponent`, so the caller should not delete the pointer manually. Use this pointer for further configuration (e.g., setting callbacks or retrieving the current value).

## Exceptions / Errors
- May throw exceptions propagated from `std::make_unique` or `InputIntComponent` constructor, such as `std::bad_alloc`.
- Any validation performed within `InputIntComponent` (e.g., ensuring `min <= max`) could also throw or assert; consult that component’s documentation for specifics.

## Examples

### Example 1: Simple integer input for volume control
```cpp
MenuTab* audioTab = menu->addTab("Audio Settings");
InputIntComponent* volumeInput = audioTab->addInputInt("Master Volume", "volume_master", 0, 100);
volumeInput->setValue(75);
```
This creates a slider or numeric control labeled “Master Volume” that accepts values between 0 and 100. The current value is initialized to 75.

### Example 2: Setting up an input bound listener
```cpp
MenuTab* gameplayTab = menu->addTab("Gameplay");
InputIntComponent* difficultyInput = gameplayTab->addInputInt("Difficulty Level", "difficulty", 1, 10);
difficultyInput->onValueChanged([](int newValue) {
    gameSettings.setDifficulty(newValue);
});
```
Here, the difficulty setting is constrained between 1 and 10, and a callback keeps game settings synchronized whenever the user adjusts the level.

## Notes
- The method uses `std::move` to avoid copying the `title` and `id` strings when constructing the `InputIntComponent`.
- The returned pointer is cast from the generic `addComponent` result; this assumes the component creation flow always succeeds and returns a pointer to the newly created `InputIntComponent`.
- `InputIntComponent` owns the validation logic for `min`/`max` values; ensure these bounds make sense for your application to avoid unexpected user experience.
- Since ownership is transferred to `MenuTab`, be mindful of the tab’s lifecycle when interacting with the pointer afterward.
```

# addInputInt

```markdown
# `MenuTab::addInputInt`

---

## Overview

Creates and registers a new integer‐only input component within a `MenuTab`.  
This convenience overload uses the provided identifier (`id`) as both the component’s internal ID and its on‐screen title (label). Internally, it forwards to the more general overload that accepts separate `title` and `id` parameters.

---

## Prototype

```cpp
InputIntComponent* MenuTab::addInputInt(std::string id, int min, int max);
```

---

## Parameters

| Name | Type           | Description                                                                                 |
|:----:|:--------------:|:--------------------------------------------------------------------------------------------|
| `id` | `std::string`  | A unique identifier for this input component. Also used as the displayed title/label.      |
| `min`| `int`          | The inclusive minimum value the user is allowed to enter.                                   |
| `max`| `int`          | The inclusive maximum value the user is allowed to enter.                                   |

---

## Returns

| Type                          | Description                                                     |
|:-----------------------------:|:----------------------------------------------------------------|
| `InputIntComponent*`          | Pointer to the newly created integer‐input component.            |

---

## Exceptions & Error Conditions

| Exception Type                  | Condition / Reason                                                          |
|:--------------------------------|:-----------------------------------------------------------------------------|
| `std::bad_alloc`                | Memory allocation failed while creating the component.                       |
| `std::invalid_argument`         | Thrown if `min` is greater than `max`.                                       |
| *Implementation‐specific errors* | The underlying overload may throw if `id` is empty, a duplicate, or invalid. |

> **Note:** The exact exception behavior for duplicate or empty `id` depends on the target implementation of `MenuTab::addInputInt(std::string, std::string, int, int)`.

---

## Examples

### Example 1: Basic Volume Control

```cpp
#include "MenuTab.h"
#include "InputIntComponent.h"

void setupAudioMenu(MenuTab& audioTab) {
    // Create a "volume" control ranging from 0 to 100.
    InputIntComponent* volumeInput = audioTab.addInputInt("volume", 0, 100);
    volumeInput->onValueChanged([](int newValue) {
        std::cout << "Volume set to " << newValue << "%\n";
        // …apply volume change to audio system…
    });
}
```

### Example 2: Number of Player Lives

```cpp
#include "MenuTab.h"
#include "InputIntComponent.h"

void setupGameSettings(MenuTab& settingsTab) {
    // Let the player choose between 1 and 5 lives.
    InputIntComponent* livesInput = settingsTab.addInputInt("playerLives", 1, 5);
    livesInput->setDefaultValue(3);
    livesInput->onValueChanged([](int lives){
        std::cout << "Player will start with " << lives << " lives.\n";
    });
}
```

---

## Notes

- **Convenience Overload**  
  This method simply sets both `title` and `id` from the same string and delegates to:
  ```cpp
  addInputInt(std::move(title), std::move(id), min, max);
  ```
- **String Moves**  
  Both `title` and `id` parameters are `std::move`‐ed into the underlying implementation, avoiding unnecessary copies.
- **Custom Title**  
  If you need a display title different from the internal identifier, use the full overload:
  ```cpp
  addInputInt(std::string title, std::string id, int min, int max);
  ```
- **Range Validation**  
  Ensure `min <= max` before calling. Otherwise, an `std::invalid_argument` may be thrown.
- **Thread Safety**  
  Not inherently thread‐safe. Only call this from your UI/main thread unless `MenuTab` documentation states otherwise.

---

*End of documentation for `MenuTab::addInputInt`.*
```

# addInputText

```markdown
# `MenuTab::addInputText`

---

## Overview

The `addInputText` method is a convenience function on the `MenuTab` class that creates, configures, and attaches a new `InputTextComponent` to the tab. Internally, it constructs an `InputTextComponent` with the provided title and identifier, transfers ownership into the tab’s component list, and returns a raw pointer to the newly created component for further customization.

---

## Declaration

```cpp
InputTextComponent* MenuTab::addInputText(std::string title,
                                          std::string id);
```

---

## Parameters

| Name   | Type            | Description                                                                                 |
|:-------|:----------------|:--------------------------------------------------------------------------------------------|
| `title`| `std::string`   | The visible label or placeholder text for the input field. Typically displayed above or inside the text box. |
| `id`   | `std::string`   | A unique identifier for this input component. Used to retrieve or reference the component later (e.g., via `getComponent(id)`). |

---

## Returns

**Type:** `InputTextComponent*`  
**Description:**  
A raw pointer to the newly created `InputTextComponent`. Ownership is held by the `MenuTab` (via an internal `std::unique_ptr`), so the caller should **not** delete this pointer. Use it to configure callbacks, styles, or to query user input.

---

## Exceptions / Error Conditions

| Exception Type            | Condition                                                                                   |
|:--------------------------|:--------------------------------------------------------------------------------------------|
| `std::bad_alloc`          | Memory allocation failure when creating the component or its internal buffers.             |
| `std::exception` (or derived) | Any exception thrown by the `InputTextComponent` constructor (e.g., invalid arguments) or by `MenuTab::addComponent`. |

> **Note:** The function does not itself catch exceptions. Callers should be prepared to handle allocation or constructor errors if operating in exception‑safe or low‑memory environments.

---

## Usage Examples

### Example 1: Basic Text Input

```cpp
#include "MenuTab.h"
#include "InputTextComponent.h"

// ... assume `settingsTab` is a valid MenuTab pointer

// Add a simple text input for the user’s name.
InputTextComponent* nameInput = settingsTab->addInputText("Name", "name_input");

// Customize placeholder and maximum length
nameInput->setPlaceholder("Enter your full name");
nameInput->setMaxLength(64);
```

---

### Example 2: Password Field with Change Callback

```cpp
#include "MenuTab.h"
#include "InputTextComponent.h"

// Create a password input and attach a text-changed callback.
InputTextComponent* passInput = settingsTab->addInputText("Password", "password_input");

// Mask the input characters (e.g., show asterisks)
passInput->setPasswordMode(true);

// Register a lambda to react whenever the user types
passInput->onTextChanged = [](const std::string& newText) {
    // For example, enable/disable a “Submit” button based on length
    bool valid = newText.length() >= 8;
    // ... update UI accordingly ...
};
```

---

## Notes

- **Ownership & Lifetime**  
  The newly created `InputTextComponent` is owned by the `MenuTab` instance. Do **not** delete the returned pointer manually. If the `MenuTab` is destroyed, all its child components—including this input—will be cleaned up automatically.

- **Type Safety**  
  Internally, `addComponent` returns a base `Component*`. The `static_cast<InputTextComponent*>` is safe here because we just created an instance of `InputTextComponent`.

- **Move Semantics**  
  The method uses `std::move` on both `title` and `id` to avoid unnecessary string copies. After calling `addInputText`, the original `title` and `id` variables (in the caller’s scope) may be left in a valid but unspecified state.

- **Identifier Uniqueness**  
  Ensure that each component’s `id` is unique within the same `MenuTab`. Conflicting IDs may lead to undefined behavior when retrieving components by ID.

- **Thread Safety**  
  `MenuTab::addInputText` is **not** thread‑safe. All UI component creations/updates should occur on the main/UI thread (or the designated GUI thread) as per your application’s architecture.

---

> _Generated by an expert engineer – complete with usage patterns, error information, and implementation notes to facilitate easy integration and maintenance._
```

# addInputText

```markdown
# `MenuTab::addInputText`

Adds a text‐input control to the current menu tab, using the same string for both the component’s label (title) and its unique identifier (ID). This is a convenience overload that forwards to the two‑parameter version of `addInputText`.

---

## Declaration

```cpp
// Convenience overload: uses `id` as both the display title and the internal identifier.
InputTextComponent* MenuTab::addInputText(std::string id);
```

---

## Overview

When building a GUI or in‐game menu using `MenuTab`, you often need to create text‐input fields.  
This single‑parameter overload saves you the step of specifying the title separately—whatever you pass in as `id` becomes both the visible label and the internal component ID. Internally, it simply moves its argument into both parameters of the two‑parameter `addInputText` overload:

```cpp
InputTextComponent* MenuTab::addInputText(std::string id) {
    std::string title = id;
    return this->addInputText(std::move(title), std::move(id));
}
```

---

## Parameters

| Name | Type          | Description                                                                 |
| :--- | :------------ | :-------------------------------------------------------------------------- |
| `id` | `std::string` | Unique identifier for the text‐input component **and** the visible label.   |

- **`id`** must be non‐empty and unique within the same `MenuTab` or undefined behavior (ID collisions) may occur.

---

## Returns

| Type                         | Description                                                       |
| :--------------------------- | :---------------------------------------------------------------- |
| `InputTextComponent*`        | Pointer to the newly created `InputTextComponent`.                |

- The returned pointer is owned by the `MenuTab`; do **not** delete it manually.
- It is valid for as long as the parent `MenuTab` exists (or until you explicitly remove the component).

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  Thrown if memory allocation fails during component creation.
- **Any exceptions** propagated by the underlying two‑parameter `addInputText(std::string title, std::string id)`  
  (for example, if it enforces additional validation on `title` or `id`).

---

## Examples

### Example 1: Basic usage with a simple ID

```cpp
MenuTab settingsTab("Settings");

// Creates an input box labeled "Username" and internally identified as "Username"
InputTextComponent* usernameInput = settingsTab.addInputText("Username");
usernameInput->setMaxLength(32);
```

### Example 2: Chaining calls to configure the component

```cpp
MenuTab userTab("User Profile");

userTab
    .addInputText("EmailAddress")     // Label & ID both "EmailAddress"
    ->setPlaceholder("you@example.com")
     .setMaxLength(64)
     .setTooltip("Enter a valid email address");

// Later, retrieve the value:
std::string email = userTab.getComponent<InputTextComponent>("EmailAddress")->getText();
```

---

## Notes

- **Performance**:  
  Uses `std::move` on both `title` and `id` to eliminate unnecessary string copies.
- **Uniqueness**:  
  Ensure that `id` is unique across the same `MenuTab` to avoid collisions in component lookups.
- **Label vs. ID**:  
  If you need a label different from the internal ID, use the two-parameter overload:
  ```cpp
  addInputText(std::string title, std::string id);
  ```
- **Ownership**:  
  The `MenuTab` instance retains ownership of the created `InputTextComponent`; you should **not** delete it manually.

---
```

# addIntToggle

### `addIntToggle`

#### Overview
`addIntToggle` is a convenience helper defined on `MenuTab` that creates a new `IntToggleComponent` with the given label, identifier, and integer bounds. It adds the component to the menu tab’s component collection and returns it so callers can further configure or interact with it.

#### Parameters

| Name   | Type     | Description |
|--------|----------|-------------|
| `title` | `std::string` | The human-readable label displayed for the toggle. |
| `id`    | `std::string` | A unique identifier for the component within the menu system. |
| `min`   | `int`       | The minimum integer value the toggle is allowed to select. |
| `max`   | `int`       | The maximum integer value the toggle is allowed to select. |

*Note*: `title` and `id` are moved into the new component, so the caller relinquishes ownership.

#### Returns
`IntToggleComponent*` — Pointer to the newly created and stored `IntToggleComponent`, allowing the caller to retain a reference for further configuration (e.g., setting callbacks or retrieving value).

#### Exceptions/Errors
- Any exceptions thrown by `std::make_unique<IntToggleComponent>` or its constructor (e.g., `std::bad_alloc` or domain-specific validation failures if the component enforces bounds).
- Exceptions propagated by `MenuTab::addComponent` (for example, if adding the component to the internal collection fails).

#### Examples

```cpp
// Example 1: Create a volume control toggle between 0 and 100
auto volumeToggle = menuTab.addIntToggle("Volume", "audio.volume", 0, 100);
volumeToggle->setValue(75); // Set a default value after creation
volumeToggle->onChange([](int value) {
    audioSystem.setVolume(value);
});
```

```cpp
// Example 2: Configure a difficulty slider with a narrow range
auto difficultyToggle = menuTab.addIntToggle("Difficulty", "gameplay.difficulty", 1, 5);
difficultyToggle->setValue(3);
difficultyToggle->onChange([](int value) {
    gameplaySettings.setDifficulty(value);
});
```

#### Notes
- The `std::move` on `title` and `id` ensures efficient transfer of ownership into the component; after calling this method, the original strings should not be relied upon for retaining their contents.
- The method relies on the polymorphic `addComponent` infrastructure of `MenuTab`; the returned pointer is safe to use as long as the component remains part of the tab.
- Boundaries (`min` and `max`) are enforced by the `IntToggleComponent`; ensure callers respect these when interacting with the component (e.g., not setting values outside the allowed range).

# addIntToggle

# `MenuTab::addIntToggle`

---

## Overview

The `addIntToggle` method is a convenience overload that creates and adds an integer-based toggle control (an `IntToggleComponent`) to a `MenuTab`. This version uses the same string for both the toggle’s **title** (the user‑visible text) and its **internal identifier**.

---

## Prototype

```cpp
IntToggleComponent* MenuTab::addIntToggle(std::string id, int min, int max);
```

---

## Parameters

| Name | Type          | Description                                                                 |
| ---- | ------------- | --------------------------------------------------------------------------- |
| `id` | `std::string` | A unique identifier for the toggle. This string is also used verbatim as the toggle’s displayed title. |
| `min`| `int`         | The minimum integer value that the toggle can take.                         |
| `max`| `int`         | The maximum integer value that the toggle can take.                         |

---

## Returns

**Type:** `IntToggleComponent*`  
**Description:**  
Pointer to the newly created `IntToggleComponent`. This pointer can be used to further customize the toggle (e.g., attaching callbacks, setting default values, etc.).

---

## Exceptions / Errors

| Exception Type         | Condition                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `std::invalid_argument`| If `min` is greater than `max`.                                                                 |
| `std::bad_alloc`       | If memory allocation fails while creating the internal data structures or component instance.   |
| Implementation‑specific| If `id` is empty or duplicates an existing component ID, behavior depends on the broader UI framework (may assert or throw). |

> **Note:** The exact error behavior for duplicate or empty `id` values depends on the overall menu framework’s validation rules.

---

## Examples

### Example 1: Basic Usage

Create a simple “Volume” toggle ranging from 0 to 100:

```cpp
#include "MenuTab.h"
#include "IntToggleComponent.h"

// Assume menuTab is a valid, existing MenuTab instance
MenuTab* menuTab = /* ... */;

// Adds a toggle titled "Volume" with an internal ID "Volume" and range [0, 100]
IntToggleComponent* volumeToggle = menuTab->addIntToggle("Volume", 0, 100);

// Customize initial value and attach a callback
volumeToggle->setValue(50);
volumeToggle->onValueChanged([](int newVal) {
    std::cout << "Volume set to: " << newVal << std::endl;
});
```

### Example 2: Using the Toggle for Difficulty Levels

Add a “Difficulty” toggle with levels 1 through 5:

```cpp
#include "MenuTab.h"
#include "IntToggleComponent.h"

// Create the toggle
auto difficultyToggle = menuTab->addIntToggle("Difficulty", 1, 5);

// Set a default and print changes
difficultyToggle->setValue(3);
difficultyToggle->onValueChanged([](int difficulty) {
    // Update game logic based on difficulty
    GameSettings::SetDifficulty(difficulty);
    std::cout << "Game difficulty set to level " << difficulty << std::endl;
});
```

---

## Notes

1. **Forwarding Overload**  
   Internally, this overload simply forwards to the more general signature:
   ```cpp
   IntToggleComponent* MenuTab::addIntToggle(
       std::string title,
       std::string id,
       int min,
       int max
   );
   ```
   using the same string for both `title` and `id`.

2. **Move Semantics**  
   The implementation uses `std::move` on both `title` and `id` to efficiently pass them to the underlying function:
   ```cpp
   std::string title = id;
   return this->addIntToggle(std::move(title), std::move(id), min, max);
   ```
   After this call, both local strings will be in a valid but unspecified (moved-from) state.

3. **Validation**  
   - Ensure `min <= max` to avoid runtime errors.
   - Provide a non-empty, unique `id` to prevent conflicts within the same `MenuTab`.

4. **Thread Safety**  
   Typically, menu modifications should happen on the UI/main thread. Concurrent calls from multiple threads are not guaranteed to be safe unless the surrounding framework explicitly documents thread‑safe behavior.

---

*End of documentation for `MenuTab::addIntToggle`.*

# addKeybind

```markdown
# `MenuTab::addKeybind`

## Overview
Creates and registers a `KeybindComponent` within the current `MenuTab`. This helper sets up a new keybind entry, allowing the menu to display and manage a user-configurable keybinding. The component is constructed with the provided title, identifier, and deletability flag, then stored as part of the tab’s component hierarchy.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `title` | `std::string` | Human-readable label for the keybind. This is displayed in the UI and is moved into the new component. |
| `id` | `std::string` | Unique identifier that represents the action or command the keybind controls. This value is also moved into the component to avoid copies. |
| `canDelete` | `bool` | Flag indicating whether the keybind can be removed by the user. Setting this to `false` makes the keybind persistent, while `true` allows deletion via the UI. |

## Returns
`KeybindComponent*` – Pointer to the newly created `KeybindComponent`. The pointer references the owned component within the tab’s component list, so it should not be deleted manually.

## Exceptions/Errors
- **None explicitly thrown** by `addKeybind`. However, if memory allocation fails during component creation, it may propagate standard allocation exceptions (e.g., `std::bad_alloc`).
- The function assumes `addComponent` successfully stores the component; if `MenuTab`'s internal management is invalid, undefined behavior may occur.

## Examples

### Example 1: Creating a persistent keybind
```cpp
menuTab.addKeybind("Open Inventory", "open_inventory", false);
```
Adds a non-removable keybinding that opens the inventory screen. The menu always displays this action, and the player cannot delete it.

### Example 2: Adding a user-editable shortcut
```cpp
auto customBind = menuTab.addKeybind("Quick Heal", "quick_heal", true);
customBind->setDefaultKeybind(KeyCode::F);
```
Creates a deletable keybind allowing players to assign a key manually. The returned pointer is used to configure the default key directly.

## Notes
- Uses `std::move` for `title` and `id`, transferring ownership into the `KeybindComponent` and avoiding unnecessary copies.
- `addComponent` is responsible for managing the component’s lifecycle; returned pointer references that managed storage.
- The function assumes `MenuTab` maintains its component collection correctly, so ensure the `MenuTab` instance is valid when calling this method.
```

# addLabel

```markdown
# `MenuTab::addLabel`

---

## Overview

`MenuTab::addLabel` is a convenience method that creates a new `LabelComponent` with a given text title, adds it to the current `MenuTab`’s component hierarchy, and returns a pointer to the newly created label. This method encapsulates the common pattern of instantiating a `LabelComponent` and registering it with the tab in a single call.

---

## Prototype

```cpp
LabelComponent* MenuTab::addLabel(std::string title);
```

---

## Parameters

| Name    | Type          | Description                                                     |
|---------|---------------|-----------------------------------------------------------------|
| `title` | `std::string` | The text to display in the label. This string is moved into the new `LabelComponent`, so the original `title` argument may be left in a valid but unspecified state. |

---

## Returns

`LabelComponent*`  
: A raw pointer to the newly created `LabelComponent`. The returned pointer is owned and managed by the `MenuTab` instance—clients **should not** delete it manually.

---

## Exceptions / Errors

| Exception Type    | Condition                                                                                              |
|-------------------|--------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`  | If memory allocation for the new `LabelComponent` or the internal container in `addComponent` fails.  |
| Any exception thrown by `MenuTab::addComponent` | If `addComponent(...)` has additional failure modes (e.g., invalid component state, duplicate IDs). |

> **Note:** Always ensure exception safety if you wrap this call in your own code. In a typical UI framework, failure to add a component may leave your UI in an inconsistent state.

---

## Usage Examples

### Example 1: Basic Label Addition

```cpp
#include "MenuTab.h"
#include "LabelComponent.h"

void buildSettingsTab(MenuTab& settingsTab) {
    // Add a simple "Username" label to the settings tab
    LabelComponent* usernameLabel = settingsTab.addLabel("Username:");
    // Optionally customize alignment/font/color via LabelComponent API
    usernameLabel->setColor(Color::White);
    usernameLabel->setAlignment(LabelComponent::Alignment::Left);
}
```

### Example 2: Adding Multiple Labels Dynamically

```cpp
#include <vector>
#include "MenuTab.h"
#include "LabelComponent.h"

void buildGameOptions(MenuTab& gameOptionsTab, const std::vector<std::string>& options) {
    for (const auto& optionName : options) {
        LabelComponent* optLabel = gameOptionsTab.addLabel(optionName);
        // Offset each label downward by 20px from the previous one
        optLabel->setPosition(10, static_cast<int>(20 * (&optionName - &options[0])));
    }
}
```

---

## Notes & Implementation Details

1. **Move Semantics**  
   The `title` parameter is passed by value and then moved into the `LabelComponent` constructor (`std::move(title)`). This avoids an extra string copy.

2. **Ownership Model**  
   Internally, `addComponent(std::unique_ptr<Component>)` takes ownership of the newly created component. Clients receive a non-owning raw pointer, but the `MenuTab` (or its underlying container) manages its lifetime.

3. **Type Safety**  
   A `static_cast<LabelComponent*>` is used to downcast from the base `Component*` returned by `addComponent`. This is safe as long as `addComponent` does not alter the actual component type.

4. **Thread Safety**  
   This method is **not** guaranteed to be thread‑safe. All UI modifications (including adding labels) should typically occur on the main/UI thread.

5. **Error Handling**  
   - If adding the component fails (e.g., due to memory exhaustion), an exception propagates.
   - After a failed call, the `MenuTab`’s internal state may be unchanged or partially updated—consult your framework’s exception-safety guarantees.

6. **Further Customization**  
   Once you obtain the `LabelComponent*`, you can adjust its properties (font size, color, alignment, tooltip, etc.) using the `LabelComponent` API.

---

*End of documentation for `MenuTab::addLabel`*
```

# addLabelSetting

# `addLabelSetting`

## Overview

The `addLabelSetting` method of the `MenuTab` class creates and registers a new `LabelSettingsComponent` using the supplied `LabelSettings` object. It encapsulates the creation of the component and its addition to the menu tab’s internal component list, returning a typed pointer for further configuration or use.

---

## Syntax

```cpp
LabelSettingsComponent* MenuTab::addLabelSetting(labels::LabelSettings* settings);
```

---

## Parameters

| Name      | Type                                 | Description                                                                                  |
|-----------|--------------------------------------|----------------------------------------------------------------------------------------------|
| `settings`| `labels::LabelSettings*`             | Non-null pointer to an existing `LabelSettings` instance. Defines the properties for the new label component (e.g., font, color, alignment). |

---

## Returns

**Type:** `LabelSettingsComponent*`  
A raw pointer to the newly created `LabelSettingsComponent`. This pointer is owned by the `MenuTab` instance; do **not** delete it manually. Use it to adjust or query component-specific behavior after creation.

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  Thrown if memory allocation fails during the creation of `LabelSettingsComponent`.
- **Undefined Behavior**  
  If `settings` is a null pointer, behavior is undefined. Always pass a valid `LabelSettings*`.

---

## Examples

### Example 1: Basic Addition

```cpp
#include "MenuTab.h"
#include "LabelSettingsComponent.h"
#include "LabelSettings.h"

void createSimpleLabel(MenuTab& menu) {
    // Prepare label settings
    auto settings = std::make_unique<labels::LabelSettings>();
    settings->fontName    = "Arial";
    settings->fontSize    = 14;
    settings->textColor   = {255, 255, 255, 255}; // white
    
    // Add label to menu and retain the raw pointer
    LabelSettingsComponent* labelComp = menu.addLabelSetting(settings.get());

    // Additional configuration (if needed)
    labelComp->setPosition({10, 20});
    labelComp->setText("Hello, World!");
}
```

### Example 2: Storing the Component for Later Use

```cpp
#include "MenuTab.h"
#include "LabelSettingsComponent.h"
#include "LabelSettings.h"
#include <vector>

void populateMenu(MenuTab& menu) {
    std::vector<LabelSettingsComponent*> labels;
    
    // Create multiple label settings and components
    for (int i = 0; i < 3; ++i) {
        auto settings = new labels::LabelSettings();
        settings->fontName  = "Verdana";
        settings->fontSize  = 12 + i * 2;  // different sizes
        settings->textColor = {0, 128, 0, 255}; // green
        
        LabelSettingsComponent* comp = menu.addLabelSetting(settings);
        comp->setText("Option " + std::to_string(i + 1));
        comp->setPosition({5, 30 * i});
        
        labels.push_back(comp);
        // Note: `menu` now owns `settings`, so we should not delete it here.
    }

    // e.g. change the second label later
    labels[1]->setText("Selected Option");
}
```

---

## Notes

- **Ownership**  
  - `MenuTab` takes ownership of the newly created `LabelSettingsComponent` and the underlying `LabelSettings` pointer. Do **not** delete either manually.
  - The caller retains ownership of the `labels::LabelSettings*` passed in. If you allocated it dynamically (e.g., via `new`), it should only be freed if your design dictates, but typically ownership is transferred to the component.
- **Thread Safety**  
  - Not thread-safe. All UI component additions should occur on the main (UI) thread.
- **Polymorphic Casting**  
  - Internally uses `static_cast<LabelSettingsComponent*>` on the result of `addComponent()`. Ensure that `addComponent()` is only used with component types actually derived from the generic component base.
- **Performance**  
  - Avoid calling in tight loops without batching, as each invocation may re-layout or re-render parts of the menu.

---

*End of Documentation*

# addRadioButton

# `MenuTab::addRadioButton`

---

## Overview

The `addRadioButton` member function provides a convenient way to create and add a `RadioButtonComponent` to a `MenuTab`. Internally, it constructs a new `RadioButtonComponent` with the given identifier, display title, and integer value, wraps it in a `std::unique_ptr`, and delegates ownership to the tab’s component list via `addComponent()`. The function returns a raw pointer to the newly created radio button for immediate configuration or event‐binding.

---

## Signature

```cpp
RadioButtonComponent* MenuTab::addRadioButton(
    std::string title,
    std::string id,
    int value
);
```

---

## Parameters

| Name    | Type           | Description                                                                 |
|---------|----------------|-----------------------------------------------------------------------------|
| `title` | `std::string`  | The visible label text that appears next to the radio button.               |
| `id`    | `std::string`  | A unique identifier for this radio button in the menu. Used for lookups.    |
| `value` | `int`          | The integer value associated with this radio button (e.g., group or state). |

---

## Return Value

| Type                     | Description                                                                                           |
|--------------------------|-------------------------------------------------------------------------------------------------------|
| `RadioButtonComponent*`  | A pointer to the newly created `RadioButtonComponent`. Ownership is held by the `MenuTab`; do **not** delete this pointer manually. |

---

## Exceptions

| Exception Type      | Condition                                                                                                        |
|---------------------|------------------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`    | Thrown if memory allocation fails during construction of the radio button or internal container resizing.       |
| `std::invalid_argument` | Potentially thrown by `RadioButtonComponent` constructor if `id` or `title` violate internal constraints (e.g., empty or duplicate id). |

> **Note:** The exact exception behavior for invalid identifiers or titles depends on the implementation of `RadioButtonComponent`. Always consult its documentation for more details.

---

## Examples

### Example 1: Basic Radio Button Addition

```cpp
#include "MenuTab.h"
#include "RadioButtonComponent.h"

void buildGraphicsTab(MenuTab& graphicsTab)
{
    // Add a single radio button to toggle vsync ON
    RadioButtonComponent* vsyncOn = graphicsTab.addRadioButton(
        "VSync On",      // display text
        "vsync_on",      // unique id
        1                // associated value
    );

    // Optionally configure callbacks or style
    vsyncOn->onSelected([](){
        std::cout << "VSync has been turned ON." << std::endl;
    });
}
```

### Example 2: Creating a Group of Radio Buttons

```cpp
#include "MenuTab.h"
#include "RadioButtonComponent.h"

void buildDifficultyTab(MenuTab& difficultyTab)
{
    // Radio buttons: Easy (0), Medium (1), Hard (2)
    auto* easyBtn   = difficultyTab.addRadioButton("Easy",   "diff_easy",   0);
    auto* mediumBtn = difficultyTab.addRadioButton("Medium", "diff_medium", 1);
    auto* hardBtn   = difficultyTab.addRadioButton("Hard",   "diff_hard",   2);

    // Group them so only one can be selected at a time
    RadioButtonComponent::Group difficultyGroup = { easyBtn, mediumBtn, hardBtn };
    RadioButtonComponent::setGroup(difficultyGroup);

    // Initialize default selection
    mediumBtn->setSelected(true);
}
```

---

## Notes

- **Ownership**  
  The `MenuTab` takes ownership of the newly created `RadioButtonComponent`. The returned raw pointer is valid for as long as the parent tab exists or until the component is explicitly removed.

- **Move Semantics**  
  Both `title` and `id` are passed by value and then moved into the `RadioButtonComponent`. After the call, the original strings you passed are in a valid but unspecified state.

- **Type Safety**  
  The function uses `static_cast<RadioButtonComponent*>` on the result of `addComponent()`. This cast is safe provided `addComponent()` stores and returns the same object type (`RadioButtonComponent`).

- **Error Handling**  
  - Ensure that each radio button’s `id` is unique within the same `MenuTab` to avoid conflicts when retrieving or manipulating components by ID.  
  - Monitor for `std::bad_alloc` in low‐memory conditions if you require strong exception guarantees.

- **Customization**  
  After creation, you can further configure the radio button (e.g., visual style, tooltip, callbacks) using the methods provided by `RadioButtonComponent`.

---

*End of Documentation*

# addSlider

# `MenuTab::addSlider`

## Overview

`MenuTab::addSlider` is a convenience overload that creates and adds a slider component to a menu tab. It uses the provided **id** both as the unique identifier and as the default display title for the slider. Internally, it forwards its arguments (with efficient `std::move` semantics) to a more general overload that also accepts an explicit title.

---

## Signature

```cpp
SliderComponent* MenuTab::addSlider(
    std::string id,
    float       min,
    float       max,
    std::string format
);
```

---

## Parameters

| Name     | Type           | Description                                                                                   |
|:---------|:---------------|:----------------------------------------------------------------------------------------------|
| `id`     | `std::string`  | Unique identifier for the slider. Also used as the slider’s display title by default.        |
| `min`    | `float`        | Minimum value of the slider’s range.                                                         |
| `max`    | `float`        | Maximum value of the slider’s range.                                                         |
| `format` | `std::string`  | `printf`-style format string used to render the slider’s value (e.g. `"%0.2f"` or `"%.0f"`). |

---

## Returns

**Type:** `SliderComponent*`  
**Description:**  
Pointer to the newly created `SliderComponent`. This pointer becomes owned by the `MenuTab` (or its parent container), which manages the slider’s lifetime.

---

## Exceptions / Error Conditions

- **`std::invalid_argument`**  
  Thrown if `min` is greater than `max` (depending on checks in the underlying overload).  
- **`std::bad_alloc`**  
  Thrown if memory allocation fails while creating the slider component or its internal strings.  
- **Other `std::exception`**  
  May propagate exceptions from deeper layers (e.g., custom validation in the more general `addSlider` overload).

> **Note:** Callers should ensure that `min <= max` and that the format string is valid for floating-point display.

---

## Examples

### Example 1: Simple Volume Slider
```cpp
MenuTab* audioTab = /* assume this is a valid, initialized MenuTab* */;

// Create a slider named "volume" ranging from 0.0 to 100.0,
// displaying its value with one decimal place (e.g. "75.5").
SliderComponent* volumeSlider = audioTab->addSlider(
    "volume",
    0.0f,
    100.0f,
    "%0.1f"
);

// The slider’s title will appear as "volume" by default.
```

### Example 2: Integer-Only Resolution Width
```cpp
MenuTab* graphicsTab = /* assume this is a valid, initialized MenuTab* */;

// Create a slider for screen width from 800 to 1920,
// formatting values as integers (e.g. "1280").
SliderComponent* resWidthSlider = graphicsTab->addSlider(
    "resolutionWidth",
    800.0f,
    1920.0f,
    "%.0f"
);

// Internally, title == "resolutionWidth", id == "resolutionWidth".
```

---

## Notes

- **Title Derivation**  
  This overload sets the slider’s title to be identical to `id`. If you require a different display name (e.g. `"Volume Level"` instead of `"volume"`), use the overload that accepts an explicit `title` parameter:
  ```cpp
  SliderComponent* MenuTab::addSlider(
      std::string title,
      std::string id,
      float       min,
      float       max,
      std::string format
  );
  ```
- **`std::move` Usage**  
  To minimize copies, `id` and `format` (and the internally created `title`) are moved into the final call. After invocation, these strings are in a valid but unspecified (moved-from) state.
- **Range Validation**  
  Ensure `min <= max` before calling; otherwise, the underlying logic may throw an exception or produce undefined behavior.
- **Ownership**  
  The returned `SliderComponent*` is owned by the menu system; do **not** delete it manually.

---

*End of `MenuTab::addSlider` documentation.*

# addSlider

# `addSlider`

Create and attach a slider component to the current menu tab. This helper method constructs a new `SliderComponent` with the specified properties and registers it via the tab’s `addComponent` mechanism. The returned pointer may be used to further configure the slider or query its value.

---

## Overview

The `addSlider` method simplifies adding a slider UI element to a `MenuTab`. It takes a human-readable title, a unique identifier, a minimum/maximum range, and a format string to control how the value is displayed. Internally, it forwards these arguments to the `SliderComponent` constructor, wraps it in a `std::unique_ptr`, and registers it through the tab’s generic `addComponent` interface.

---

## Function Signature

```cpp
SliderComponent* MenuTab::addSlider(
    std::string title,
    std::string id,
    float min,
    float max,
    std::string format
);
```

---

## Parameters

| Name    | Type          | Description                                                                                 |
| :------ | :------------ | :------------------------------------------------------------------------------------------ |
| `title` | `std::string` | The display name shown next to the slider in the UI.                                        |
| `id`    | `std::string` | A unique identifier for this slider (used for saving/loading state or programmatic lookup). |
| `min`   | `float`       | The minimum allowable value of the slider.                                                  |
| `max`   | `float`       | The maximum allowable value of the slider.                                                  |
| `format`| `std::string` | A printf‐style or custom format string (e.g., `"%.1f%%"`) to render the slider’s value.    |

---

## Returns

```cpp
SliderComponent*
```

A pointer to the newly created `SliderComponent`. This pointer remains owned by the `MenuTab` (via its component list), so you should **not** attempt to `delete` it yourself. Use this pointer to:

- Adjust slider properties (step size, snapping, etc.).
- Query or set the current value programmatically.
- Attach event callbacks.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if memory allocation for the `SliderComponent` or underlying data structures fails.
- **Component registration failure**  
  If `addComponent(...)` rejects the component (e.g., duplicate ID or invalid internal state), it may throw or return a null pointer depending on the `MenuTab` implementation.
- **Invalid range**  
  Defining `min > max` is logically incorrect; behavior is undefined unless the `SliderComponent` constructor explicitly checks and throws an exception (e.g., `std::invalid_argument`).

---

## Examples

### Example 1 – Simple Volume Slider

```cpp
#include "MenuTab.h"
#include "SliderComponent.h"

// Create a settings tab and add a volume slider from 0.0 to 1.0, formatted as a percentage.
MenuTab settingsTab("Audio Settings");
SliderComponent* volumeSlider = settingsTab.addSlider(
    "Volume",       // Title shown in UI
    "audio.volume", // Unique ID for saving/loading
    0.0f,           // Minimum value
    1.0f,           // Maximum value
    "%.0f%%"        // Format: display value as whole percent
);

// Optional: set an event callback to react when the slider changes.
volumeSlider->onValueChanged([](float newValue) {
    AudioSystem::get().setMasterVolume(newValue);
});
```

### Example 2 – Brightness Control with Decimal Precision

```cpp
#include "MenuTab.h"
#include "SliderComponent.h"

// Add a brightness slider to a display settings tab.
MenuTab displayTab("Display Settings");
SliderComponent* brightnessSlider = displayTab.addSlider(
    "Brightness",
    "display.brightness",
    0.5f,
    1.5f,
    "%.2f"  // Show two decimal places (e.g., 0.75)
);

// Pre‐set the slider to a default mid‐range value of 1.0.
brightnessSlider->setValue(1.0f);
```

---

## Notes

1. **Ownership & Lifetime**  
   - The `MenuTab` retains ownership of all components added via `addComponent`. Do not delete the returned pointer yourself.
   - Components are typically destroyed when the parent `MenuTab` is destroyed or when explicitly removed.

2. **String Parameters & `std::move`**  
   - The method uses `std::move` on `title`, `id`, and `format` to efficiently transfer ownership into the `SliderComponent`. After calling `addSlider`, the original strings should be considered in a valid but unspecified state.

3. **Range Validation**  
   - It’s recommended to ensure `min <= max` before calling `addSlider`. If invalid, behavior depends on how `SliderComponent` handles it (often an assertion or exception).

4. **Format String Semantics**  
   - The `format` parameter typically follows `printf`-style rules (e.g., `"%.1f"`). Check the `SliderComponent` docs for any custom formatting features or locale considerations.

5. **Extensibility**  
   - You can further customize the slider (e.g., step increments, tick marks) by calling additional methods on the returned `SliderComponent` instance.

---

*End of Documentation*

# addToggle

# `MenuTab::addToggle(std::string id)`

---

## Overview

`MenuTab::addToggle(std::string id)` is a convenience overload that registers a new toggle component on the menu tab, using the same string for both its internal **name** and its unique **identifier**. Internally, it forwards the call to the two‑parameter version of `addToggle` by moving both parameters to avoid unnecessary copies.

---

## Signature

```cpp
ToggleComponent* MenuTab::addToggle(std::string id);
```

---

## Parameters

| Name | Type             | Description                                                                 |
|:----:|:-----------------|:----------------------------------------------------------------------------|
| id   | `std::string`    | A string used **both** as the toggle’s human-readable name and as its unique identifier. |

---

## Returns

| Type                  | Description                                                                                       |
|:--------------------- |:-------------------------------------------------------------------------------------------------|
| `ToggleComponent*`    | Pointer to the newly created `ToggleComponent`. Returns `nullptr` if allocation or creation fails. |

---

## Exceptions / Error Conditions

| Condition                                                                                                 | Behavior / Exception                      |
|-----------------------------------------------------------------------------------------------------------|-------------------------------------------|
| Memory allocation failure (e.g., when creating the toggle)                                                | Throws `std::bad_alloc`                   |
| Empty `id` string (if not permitted by the two-parameter overload)                                        | Undefined behavior or assertion failure*  |
| Calling on a null or invalid `MenuTab` instance                                                           | Undefined behavior (likely a crash)       |

\* _The exact response to an empty `id` depends on the implementation details of the underlying two‑parameter `addToggle`._

---

## Examples

Below are two typical usage scenarios demonstrating how to add toggles to a `MenuTab`.

### Example 1: Simple Inline Toggle

```cpp
#include "MenuTab.h"
#include "ToggleComponent.h"

void setupMenu(MenuTab& settingsTab) {
    // Creates a toggle identified by "fullscreen" and also named "fullscreen".
    ToggleComponent* fullscreenToggle = settingsTab.addToggle("fullscreen");
    
    // Configure the toggle (e.g., set default state)
    if (fullscreenToggle) {
        fullscreenToggle->setDefaultState(true);
    }
}
```

### Example 2: Using a Variable and Further Configuration

```cpp
#include <string>
#include "MenuTab.h"
#include "ToggleComponent.h"

void initializeVideoOptions(MenuTab& videoTab) {
    std::string toggleId = "vsync_enabled";
    
    // The same string is used as both the ID and the visible name.
    ToggleComponent* vsyncToggle = videoTab.addToggle(toggleId);
    
    // Customize label, tooltip, etc.
    if (vsyncToggle) {
        vsyncToggle->setTooltip("Enable or disable vertical synchronization");
        vsyncToggle->setDefaultState(false);
    }
    
    // Note: 'toggleId' is safe to reuse after this call, 
    // as it was passed by value and locally moved.
}
```

---

## Notes

- **Forwarding overload**: This single‑parameter overload simply constructs a local copy of `id` named `name` and then forwards both to `addToggle(std::string name, std::string id)` via `std::move`.  
- **Move semantics**: Both `name` and `id` are moved into the two‑parameter function to minimize heap allocations and string copying.  
- **Thread safety**: This method is **not** thread‑safe. Concurrent calls to `addToggle` (or other mutating methods on the same `MenuTab` instance) must be externally synchronized.  
- **Identifier constraints**: The exact restrictions on `id` (e.g., non-empty, character set limitations) are enforced by the underlying implementation in the two‑parameter overload.  
- **Return value**: Always check the returned pointer for null before dereferencing to guard against allocation or creation failures.

---

*End of Documentation*

# addToggle

# `MenuTab::addToggle`

---

## Overview

Creates and adds a new **toggle** (a boolean on/off switch) to the menu tab. Internally, this method constructs a `ToggleComponent` with the specified identifier and display title, registers it with the parent `MenuTab`, and returns a raw pointer to the newly created component. This allows callers to further configure the toggle (e.g. attach callbacks, set default state, etc.).

---

## Syntax

```cpp
ToggleComponent* MenuTab::addToggle(std::string title,
                                    std::string id);
```

---

## Parameters

| Name    | Type           | Description                                                                                 |
|:--------|:---------------|:--------------------------------------------------------------------------------------------|
| `title` | `std::string`  | The human‐readable text displayed next to the toggle.                                        |
| `id`    | `std::string`  | A unique identifier for this toggle. Used internally to distinguish components in the menu. |

> **Note**: Although the signature lists `title` first and `id` second, the constructor of `ToggleComponent` expects `(id, title)`. Both strings are **moved** into the new component for efficiency.

---

## Returns

| Type                   | Description                                                                                              |
|:-----------------------|:---------------------------------------------------------------------------------------------------------|
| `ToggleComponent*`     | Pointer to the newly added toggle component. The menu tab retains ownership; do **not** delete it manually. |

---

## Exceptions / Errors

| Exception              | Condition                                                                                                                |
|------------------------|--------------------------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`       | Thrown if memory allocation for the `ToggleComponent` or underlying strings fails.                                       |
| (Any exceptions thrown by `addComponent` or the `ToggleComponent` constructor) | Depends on your implementation. If you perform validation inside `ToggleComponent`’s constructor (e.g. empty-ID checks), those exceptions may propagate here. |

---

## Usage Examples

### Example 1: Basic Toggle for Graphics Settings

```cpp
#include "MenuTab.h"
#include "ToggleComponent.h"

void setupGraphicsMenu(MenuTab& graphicsTab) {
    // Add a toggle to enable/disable shadows in-game
    ToggleComponent* shadowsToggle = 
        graphicsTab.addToggle("Enable Shadows", "enable_shadows");

    // Set default state to ON
    shadowsToggle->setToggled(true);

    // Attach a callback to apply setting when user toggles it
    shadowsToggle->setCallback([](bool isOn){
        GraphicsEngine::getInstance().enableShadows(isOn);
    });
}
```

### Example 2: Debug Menu with Verbose Logging

```cpp
#include "MenuTab.h"
#include "ToggleComponent.h"

void setupDebugMenu(MenuTab& debugTab) {
    // Create a verbose logging toggle (off by default)
    ToggleComponent* verboseToggle = 
        debugTab.addToggle("Verbose Logging", "verbose_logging");

    // Query current state at run-time
    if (verboseToggle->isToggled()) {
        Logger::getInstance().setLevel(Logger::Level::Debug);
    }

    // Listen for runtime changes
    verboseToggle->setCallback([](bool enabled){
        Logger::getInstance().setLevel(
            enabled ? Logger::Level::Debug : Logger::Level::Info
        );
    });
}
```

---

## Notes

- **Ownership & Lifetime**  
  The `MenuTab` retains ownership of the toggle component. The returned raw pointer is valid until the `MenuTab` is destroyed or the component is explicitly removed.

- **String Moves**  
  Both `title` and `id` parameters are moved into the new `ToggleComponent`. After calling `addToggle`, the caller’s variables (if named) are left in a valid but unspecified state.

- **Identifier Uniqueness**  
  It is the caller’s responsibility to ensure that each toggle’s `id` is unique within the same menu tab to avoid conflicts when querying or removing components.

- **Type Safety**  
  Internally uses `static_cast<ToggleComponent*>` on the result of `addComponent(...)`. Because the component is constructed explicitly as a `ToggleComponent`, this cast is safe. Do **not** use `addComponent` with mismatched component types.

- **Thread Safety**  
  `MenuTab` (and thus `addToggle`) is **not** guaranteed to be thread-safe. All component additions/removals should happen on the main/UI thread (or a single-threaded context) unless otherwise synchronized.

---

*End of documentation for `MenuTab::addToggle`.*

# find

```markdown
# `MenuTab::find`

---

## Overview

Retrieves a pointer to a named menu tab managed by the global `Engine` instance.  
This convenience function forwards the lookup request to `Engine::get().findTab(name)` and returns the address of the resulting `MenuTab` object.

---

## Signature

```cpp
static MenuTab* MenuTab::find(std::string_view name);
```

---

## Parameters

| Name   | Type                  | Description                                                           |
| ------ | --------------------- | --------------------------------------------------------------------- |
| `name` | `std::string_view`    | The unique identifier or name of the tab to locate within the engine. |

---

## Returns

| Type         | Description                                                                                   |
| ------------ | --------------------------------------------------------------------------------------------- |
| `MenuTab*`   | Pointer to the requested `MenuTab` object.                                                    |
|              | - If the tab exists, returns a valid, non-null pointer.                                       |
|              | - If the tab does **not** exist, behavior depends on `Engine::findTab` (see **Exceptions**). |

---

## Exceptions / Errors

This function itself does not catch any errors. Any exceptional behavior is determined by the underlying call to `Engine::findTab(name)`:

| Exception Type        | Conditions                                                                 |
| --------------------- | -------------------------------------------------------------------------- |
| `std::out_of_range`   | Thrown if no tab with the specified `name` exists.                         |
| `std::runtime_error`  | Thrown for general lookup failures inside the engine (e.g., invalid state).|

> **Note:** Check your engine’s documentation or source code for exact exception types if you need more precise handling.

---

## Examples

### Example 1: Simple lookup and use

```cpp
#include "MenuTab.hpp"
#include "Engine.hpp"

void toggleSettingsTab()
{
    // Retrieve the "Settings" tab from the global Engine
    MenuTab* settingsTab = MenuTab::find("Settings");
    if (settingsTab)
    {
        settingsTab->toggleVisibility();
    }
    else
    {
        std::cerr << "Settings tab not found!" << std::endl;
    }
}
```

### Example 2: Exception-safe retrieval

```cpp
#include <iostream>
#include "MenuTab.hpp"
#include "Engine.hpp"

void activateProfileTab()
{
    try
    {
        // Throws if "Profile" tab does not exist
        MenuTab* profileTab = MenuTab::find("Profile");
        profileTab->activate();
        std::cout << "Profile tab activated successfully." << std::endl;
    }
    catch (const std::out_of_range& e)
    {
        std::cerr << "Error: Profile tab not found (" 
                  << e.what() << ")." << std::endl;
    }
    catch (const std::exception& e)
    {
        std::cerr << "Unexpected error retrieving tab: " << e.what() << std::endl;
    }
}
```

---

## Notes

- **Static Method**: `MenuTab::find` is a static convenience wrapper and does **not** require an existing `MenuTab` instance.
- **Lifetime Guarantee**: The returned pointer remains valid as long as the global `Engine` and its internal tab storage remain alive.
- **String View**: Accepting a `std::string_view` minimizes allocations—both narrow string literals and `std::string` can be passed without overhead.
- **Underlying Call**: Internally, this is simply:
  ```cpp
  return &Engine::get().findTab(name);
  ```
  For full control over error handling or tab creation policies, consult `Engine::findTab`.
- **Thread Safety**: Ensure that your application’s concurrency model allows safe access to the engine’s tab registry if calling from multiple threads.

---

*See also*:  
- `Engine::get()`  
- `Engine::findTab(std::string_view name)`  
- `MenuTab` (class reference)
```

# findTab

# `Engine::findTab`

```cpp
MenuTab& Engine::findTab(std::string_view name);
```

---

## Overview

`Engine::findTab` looks up a tab by its title within the engine’s internal tab list (`m_tabs`). If the tab already exists, it returns a reference to it. Otherwise, it:

1. Creates a new `MenuTab` with the given name (defaulting its enabled/visible state to `false`).
2. Re-sorts **all** tabs so that the predefined built‑in tabs appear first (in a fixed order) and any custom tabs follow in alphabetical order.
3. Notifies the renderer (if initialization is complete) to refresh its tab display.
4. Recursively re-invokes itself to return a reference to the newly created (and now sorted) tab.

This method ensures that tabs are always uniquely named, consistently ordered, and that the UI remains in sync when new tabs are added after initialization.

---

## Parameters

| Name  | Type                         | Description                                    |
|-------|------------------------------|------------------------------------------------|
| name  | `std::string_view`           | The title of the tab to find or create.        |

---

## Returns

| Type         | Description                                                                                    |
|--------------|------------------------------------------------------------------------------------------------|
| `MenuTab&`   | Reference to the existing or newly created `MenuTab` matching the given `name`.                |

---

## Exceptions / Errors

| Condition                                           | Exception Thrown       | Notes                                                                                           |
|-----------------------------------------------------|------------------------|-------------------------------------------------------------------------------------------------|
| Memory allocation fails during `emplace_back`       | `std::bad_alloc`       | Thrown by the underlying container or string constructor.                                       |
| Any exception thrown by `std::ranges::sort`         | Varies                 | Typically none unless a comparator throws.                                                      |
| Any exception thrown by `m_renderer->updateTabs()`  | Varies                 | Depends on the renderer implementation.                                                         |
| Infinite recursion (theoretically)                  | Stack overflow         | Should not occur unless the comparator or lookup logic is severely corrupted.                   |

---

## Examples

### Example 1: Retrieving an Existing Built‑in Tab

```cpp
#include "Engine.h"
#include "MenuTab.h"

int main() {
    Engine engine;
    engine.initialize(); 
    // ... other initialization code ...

    // Retrieve the global tab (one of the built-in tabs).
    MenuTab& globalTab = engine.findTab("tab.global");
    globalTab.setEnabled(true);
    globalTab.addOption("Show FPS", true);

    return 0;
}
```

### Example 2: Creating and Using a Custom Tab

```cpp
#include "Engine.h"
#include "MenuTab.h"

void setupCustomTools(Engine& engine) {
    // "MyCustomTools" does not exist yet, so findTab will create it.
    MenuTab& toolsTab = engine.findTab("MyCustomTools");
    toolsTab.setEnabled(true);

    // Add custom options to the newly created tab.
    toolsTab.addOption("Auto-Align", false);
    toolsTab.addOption("Color Picker", true);

    // The tab order is automatically updated, and the renderer
    // is notified if the engine is already initialized.
}

int main() {
    Engine engine;
    engine.initialize();
    setupCustomTools(engine);
    // ...
    return 0;
}
```

---

## Notes

- **Built‑in Tab Order**  
  A fixed array of 11 built‑in tab titles is defined in the implementation:
  ```cpp
  static constexpr std::array<std::string_view, 11> builtInTabs = {
      "tab.global", "tab.level", "tab.bypass", "tab.player", "tab.bot", "tab.creator",
      "tab.labels", "tab.shortcuts", "tab.keybinds", "tab.interface", "tab.recorder"
  };
  ```
  When a new tab is added, all tabs (built‑in + custom) are re-sorted so that:
  1. Built‑in tabs appear **first** in the order specified above.
  2. Custom tabs appear **afterwards**, sorted lexicographically by title.

- **Recursive Lookup**  
  After insertion and sorting, the method calls itself (`return findTab(name);`) to return the correct reference. This recursion is guaranteed to terminate immediately since the tab now exists.

- **Renderer Notification**  
  If `Engine::m_initialized` is `true` and `Engine::m_renderer` is non-null, `m_renderer->updateTabs()` is invoked to refresh the UI. This ensures that any tab additions after startup are immediately visible.

- **Thread Safety**  
  This method is **not** inherently thread‑safe. Concurrent calls that modify `m_tabs` may lead to data races. Synchronize externally if accessing from multiple threads.

- **Performance Considerations**  
  - Adding a new tab entails a sort of the entire `m_tabs` collection. If you add many tabs at once, consider batching or temporarily disabling automatic updates.
  - Lookup of existing tabs is a linear search (`O(n)`).

---

*End of Documentation*

# get

# `Engine::get()`

Retrieves the singleton instance of the `Engine` class, ensuring that only one instance ever exists throughout the program’s lifetime.

---

## Overview

The `Engine::get()` function implements the Meyers’ Singleton pattern. On the first call, it creates a single, unique `Engine` object and returns a reference to it. Subsequent calls return the same instance. Because the instance is a function-local `static` variable, it is initialized in a thread-safe manner in C++11 (and later) and automatically destroyed when the program terminates.

---

## Declaration

```cpp
Engine& Engine::get();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description         |
|:---------:|:----:|---------------------|
| —         | —    | —                   |

---

## Returns

| Return Type | Description                                                                 |
|:-----------:|-----------------------------------------------------------------------------|
| `Engine&`   | A reference to the singleton `Engine` instance.                              |

---

## Exceptions / Errors

- **Construction Exceptions**  
  If the `Engine` constructor throws an exception on first access, the static initialization will fail, and subsequent calls to `Engine::get()` may attempt initialization again (per C++ standard behavior on function-local statics).  
- **Thread Safety**  
  In C++11 and newer standards, initialization of a function-local `static` variable is guaranteed to be thread-safe. No additional synchronization is required.

---

## Examples

Below are two practical examples demonstrating how to retrieve and use the singleton `Engine` instance.

### Example 1: Basic Usage

```cpp
#include <iostream>
#include "Engine.h"  // Assume this header declares Engine and Engine::get()

int main() {
    // Retrieve the singleton engine instance
    Engine& engine = Engine::get();

    // Call a method on the engine
    engine.initialize();
    std::cout << "Engine initialized successfully.\n";

    return 0;
}
```

### Example 2: Accessing Across Modules

```cpp
// Renderer.cpp
#include "Engine.h"

void renderFrame() {
    Engine& engine = Engine::get();
    engine.render();
}

// Physics.cpp
#include "Engine.h"

void simulatePhysics() {
    Engine& engine = Engine::get();
    engine.updatePhysics();
}

// main.cpp
#include <thread>
#include "Engine.h"

int main() {
    // Initialize engine once
    Engine::get().initialize();

    // Launch rendering and physics in separate threads
    std::thread t1(renderFrame);
    std::thread t2(simulatePhysics);

    t1.join();
    t2.join();

    return 0;
}
```

---

## Notes

- **Meyers’ Singleton**  
  The pattern used here is often called the “Meyers’ Singleton.” It leverages a function-local `static` variable to ensure lazy initialization and a single instance.
- **Thread Safety**  
  Starting with C++11, the standard guarantees that the initialization of function-local `static` variables is thread-safe. No additional locks or synchronization primitives are needed for `Engine::get()`.
- **Lifetime**  
  The singleton instance is destroyed automatically when the program exits. Destruction order for function-local statics is the reverse order of their construction, but interacting with other singletons during shutdown can lead to the static‐deinitialization order fiasco.
- **No Copying or Assignment**  
  Ensure that the `Engine` class deletes or disables its copy constructor and copy-assignment operator to maintain the singleton invariant:
  ```cpp
  class Engine {
  public:
      static Engine& get();
  
      // Other public members...

  private:
      Engine() = default;
      ~Engine() = default;
      Engine(const Engine&) = delete;
      Engine& operator=(const Engine&) = delete;
  };
  ```

---

*End of Documentation*

# getRendererType

# `Engine::getRendererType`

Retrieves the current renderer type used by the engine, or `RendererType::None` if the engine has not been initialized or no renderer is attached.

---

## Overview

`Engine::getRendererType()` is an easy-to-use query function that returns what rendering backend (API) the engine is currently using. Internally, it fetches the singleton `Engine` instance, verifies that the engine is initialized and that a renderer object exists, and finally returns the renderer’s type. If the engine is uninitialized or no renderer is set up, it returns `RendererType::None`.

---

## Signature

```cpp
RendererType Engine::getRendererType();
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type    | Description                                                                                           |
|----------------|-------------------------------------------------------------------------------------------------------|
| `RendererType` | An enum value indicating the current renderer. Returns `RendererType::None` if uninitialized or null. |

Typical values of the `RendererType` enum might include (but are not limited to):

| Enumerator                | Description                                                       |
|---------------------------|-------------------------------------------------------------------|
| `RendererType::None`      | No renderer is initialized or attached.                           |
| `RendererType::OpenGL`    | The OpenGL rendering backend is in use.                           |
| `RendererType::Direct3D11`| The Direct3D 11 rendering backend is in use.                      |
| `RendererType::Vulkan`    | The Vulkan rendering backend is in use.                           |
| `RendererType::Metal`     | The Metal rendering backend is in use (macOS / iOS).              |

---

## Exceptions / Error Handling

This function is guaranteed **not** to throw. It performs the following safety checks:

1. If the engine singleton is not yet initialized, returns `RendererType::None`.  
2. If the internal renderer pointer is null, returns `RendererType::None`.  

No other error conditions or exceptions are raised.

---

## Examples

### Example 1 – Simple query and conditional logic

```cpp
#include "Engine.h"
#include "RendererType.h"

int main() {
    // Initialize the engine (pseudo-code)
    Engine::get().initialize(windowHandle, width, height);

    // Determine which renderer is active
    RendererType type = Engine::getRendererType();
    if (type == RendererType::Vulkan) {
        std::cout << "Vulkan renderer is active.\n";
    } else if (type == RendererType::OpenGL) {
        std::cout << "OpenGL renderer is active.\n";
    } else {
        std::cout << "No renderer has been initialized.\n";
    }

    // ...
    return 0;
}
```

### Example 2 – Switching code paths based on renderer

```cpp
void loadShadersForCurrentRenderer() {
    switch (Engine::getRendererType()) {
        case RendererType::Direct3D11:
            loadShader("shaders/hlsl_basic.hlsl");
            break;
        case RendererType::Vulkan:
            loadShader("shaders/vk_basic.spv");
            break;
        case RendererType::OpenGL:
            loadShader("shaders/glsl_basic.glsl");
            break;
        default:
            throw std::runtime_error("Unsupported or uninitialized renderer.");
    }
}
```

### Example 3 – Logging at startup

```cpp
void logRendererInfo() {
    RendererType type = Engine::getRendererType();
    std::string name = rendererTypeToString(type);
    Logger::info("Engine started with renderer: {}", name);
}
```

---

## Notes

- **Singleton Access**  
  `getRendererType()` uses `Engine::get()` to retrieve the global engine instance.

- **Initialization Check**  
  Always returns `RendererType::None` if `Engine::isInitialized()` is false. Call this only after you have performed the engine initialization step to get meaningful results.

- **Null Renderer Guard**  
  Protects against dereferencing a null `m_renderer` pointer. If no renderer has been created/attached, it again returns `RendererType::None`.

- **Thread Safety**  
  This accessor itself is lightweight and does not modify state. However, ensure your engine initialization and renderer setup routines are thread-safe if you plan to call this from multiple threads.

- **Performance**  
  Constant-time operation (O(1)). Ideal for frequent checks (e.g., in debug logging or feature toggles).

---

*End of documentation for `Engine::getRendererType()`.*

# init

# `Engine::init`

Initializes the `Engine` instance by marking it as initialized and configuring its renderer according to the active theme.

---

## Overview

The `init` method is responsible for performing the minimal startup steps required to bring an `Engine` instance into a ready state. Specifically, it:

1. Sets the internal flag `m_initialized` to `true`.
2. Retrieves the current renderer from the `ThemeManager`.
3. Applies that renderer to the engine via `setRenderer()`.

Calling this method is a prerequisite for most other engine operations (e.g., loading assets, creating windows, processing the render loop).

---

## Declaration

```cpp
// Engine.h (or appropriate header)
class Engine {
public:
    /// Initialize the engine. Must be called before using any other Engine methods.
    void init();
    
    // ...
};
```

```cpp
// Engine.cpp
void Engine::init() {
    m_initialized = true;
    setRenderer(ThemeManager::get()->getRenderer());
}
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | No parameters. |

---

## Returns

| Return Type | Description                          |
|-------------|--------------------------------------|
| `void`      | Does not return a value.             |

---

## Exceptions / Error Handling

This function itself does not throw any C++ exceptions. However, you should be aware of the following potential side‑effects:

- If `ThemeManager::get()` has not been properly initialized, it may assert or behave unpredictably.
- If `getRenderer()` returns a null or invalid renderer pointer/reference, `setRenderer(...)` may trigger an assertion or runtime error depending on its implementation.
- Calling `init()` more than once typically has no effect other than re-applying the renderer. Double‑initialization guards are not provided internally.

---

## Examples

### Example 1: Basic Engine Initialization

```cpp
#include "Engine.h"
#include "ThemeManager.h"

int main() {
    // Initialize the theme system (if required by your application)
    ThemeManager::get()->loadDefaultTheme();

    // Create and initialize the engine
    Engine engine;
    engine.init();

    // Now the engine is ready to create windows, load resources, etc.
    engine.createWindow("My Application", 800, 600);
    engine.mainLoop();

    return 0;
}
```

### Example 2: Initialization with Custom Theme

```cpp
#include "Engine.h"
#include "ThemeManager.h"
#include "CustomRenderer.h"

int main() {
    // Create or configure a custom renderer
    auto customRenderer = std::make_shared<CustomRenderer>();
    ThemeManager::get()->registerRenderer("CustomTheme", customRenderer);
    ThemeManager::get()->applyTheme("CustomTheme");

    // Initialize the engine (will pick up the CustomRenderer)
    Engine engine;
    engine.init();

    // Proceed with further engine usage
    engine.loadScene("Level1.scene");
    engine.run();

    return 0;
}
```

---

## Notes

- **Initialization Flag**  
  The private member `m_initialized` is set to `true` to indicate that startup procedures have been executed. Other engine subsystems may check this flag to verify proper initialization.
  
- **Renderer Setup**  
  `ThemeManager::get()->getRenderer()` provides a pointer or reference to the active renderer (e.g., OpenGL, DirectX, Vulkan). The call to `setRenderer(...)` binds this renderer to the engine’s rendering pipeline.
  
- **Idempotency**  
  Calling `init()` multiple times generally re-applies the renderer but does not reinitialize subsystems. If you need a full engine reset, you must call the corresponding shutdown or cleanup routines (typically something like `Engine::shutdown()` or `Engine::destroy()`), then re‑call `init()`.
  
- **Thread Safety**  
  Make sure `ThemeManager` and any renderer creation/loading have been done on the main (or designated) thread before invoking `Engine::init()`. Concurrent access to the theme system or renderer during initialization may lead to race conditions.
  
- **Order of Operations**  
  Always load or register the desired theme/renderer **before** calling `init()` if you want the engine to adopt a non-default renderer.

---

*End of Documentation*

# removeComponent

```markdown
# `MenuTab::removeComponent`

## Overview
The `removeComponent` method removes one or more child `Component` instances from a `MenuTab` by raw‐pointer identity. Internally, it scans the private `m_components` container (a `std::vector<std::unique_ptr<Component>>`) and erases any element whose stored pointer matches the provided `Component*`. Erased components are destroyed (via the `unique_ptr`), and the container is compacted.

---

## Signature
```cpp
void MenuTab::removeComponent(Component* component);
```

---

## Parameters

| Name         | Type         | Description                                                                                               |
|--------------|--------------|-----------------------------------------------------------------------------------------------------------|
| `component`  | `Component*` | Raw pointer to the component to remove. All occurrences in the tab whose underlying pointer matches this will be erased. |

---

## Returns
**Type:** `void`  
**Description:** This function does not return a value. It directly modifies the `MenuTab`’s internal component list.

---

## Exceptions / Errors

- This function is **no‑throw** under normal conditions (uses `std::erase_if`, which does not throw on removal).
- If `component` is `nullptr`, any null entries in `m_components` (if present) will be removed.
- If the pointer does not exist in the tab, the call has no effect.
- Passing a dangling pointer (one that has already been deleted or never owned by this `MenuTab`) leads to **undefined behavior**. Always ensure the pointer is valid and was retrieved from or managed by this `MenuTab`.

---

## Examples

### Example 1: Basic removal of a button
```cpp
// Assume Button derives from Component.
MenuTab settingsTab;

// Create a new Button, add it, then remove it by raw pointer.
auto btn = std::make_unique<Button>("Apply");
Button* btnPtr = btn.get();
settingsTab.addComponent(std::move(btn));

// ... later on ...
settingsTab.removeComponent(btnPtr);
// 'btnPtr' is now deleted and removed from settingsTab.
```

### Example 2: No-op when component isn’t present
```cpp
MenuTab mainTab;

// Create a standalone component that is never added.
Component* stray = new TextField("Orphan");

// Attempt to remove it—nothing happens, no crash.
mainTab.removeComponent(stray);

// Clean up manually since removeComponent did not own this pointer.
delete stray;
```

### Example 3: Removing multiple entries with the same pointer
```cpp
MenuTab multiTab;

// Add two unique_ptrs but with the same raw pointer (for demonstration).
auto lbl1 = std::make_unique<Label>("Score");
Label* sharedPtr = lbl1.get();
multiTab.addComponent(std::move(lbl1));

// (In real usage you wouldn't add the same raw pointer twice,
// but this demonstrates that all matching entries are erased.)
auto lbl2 = std::make_unique<Label>("Lives");
lbl2.reset(sharedPtr);
multiTab.addComponent(std::move(lbl2));

// This call removes *both* entries whose raw pointer == sharedPtr.
multiTab.removeComponent(sharedPtr);
```

---

## Notes

- **Implementation detail**: Relies on C++20’s `std::erase_if` for a concise removal:
  ```cpp
  void MenuTab::removeComponent(Component* component) {
      std::erase_if(m_components, [component](auto& ptr) {
          return ptr.get() == component;
      });
  }
  ```
- **Time complexity**: O(n) in the number of components.
- **Ownership semantics**: After removal, the `unique_ptr` destructor runs and deletes the component. Do not use the raw pointer afterward.
- **Multiple matches**: All elements matching the given raw pointer are removed in a single call.
- **Thread safety**: Not thread‑safe. Concurrent modifications require external synchronization.
- **Null pointers**: Passing `nullptr` removes any null entries (rare in typical usage).

---
```

# setRenderer

```markdown
# `Engine::setRenderer`

## Overview
`Engine::setRenderer` selects and initializes the appropriate rendering backend for the engine. It determines the renderer based on a combination of the explicit `RendererType` argument and dynamic user settings (`menu-style`), gracefully handles renderer switching by shutting down the current renderer when needed, and keeps visual effects (such as blur) in sync with the active renderer.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `type` | `RendererType` | Requested renderer type. This value is overridden if the user has configured the menu style to use ImGui, ensuring the renderer choice respects user preferences stored in the mod settings. |

## Returns
This method does not return a value (`void`). It applies side effects by updating the engine’s renderer and visual state.

## Exceptions / Errors
- No explicit exceptions are thrown by this function. However, if renderer initialization (`m_renderer->init()`), shutdown (`m_renderer->shutdown()`), or renderer construction (e.g., `std::make_unique<...>`) fails, standard C++ exceptions (such as `std::bad_alloc` or other runtime errors) may propagate, depending on the implementation details of the renderer classes.

## Examples
### Example 1: Switch based on stored preferences
```cpp
// Assume the user has set "menu-style" to "ImGui" in the configuration.
// Regardless of the requested renderer type, ImGuiRenderer will be chosen.

engine.setRenderer(RendererType::Cocos2d);
// Internally, the function will override the type to RendererType::ImGui
// and initialize the ImGui renderer.
```

### Example 2: Force Cocos2d renderer when ImGui is not preferred
```cpp
// Suppose the user has not enabled ImGui in settings (or set it to a value
// other than "ImGui"). Calling setRenderer with Cocos renderer will
// instantiate and initialize the cocos renderer.

engine.setRenderer(RendererType::Cocos2d);
```

## Notes
- The method always checks the mod setting `menu-style`; if it equals `"ImGui"`, the renderer is forced to `RendererType::ImGui` regardless of the input value.
- If the requested renderer matches the currently active renderer, the function exits early to avoid redundant shutdown/init cycles.
- When a renderer switch is needed, the method shuts down the existing renderer to ensure a clean transition.
- After creating the new renderer instance, it calls `m_renderer->init()` to prepare the rendering context.
- The blur effect state is updated via `blur::toggle`, enabling blur only when `blurEnabled` is true in temporary config and the new renderer is not `RendererType::Cocos2d`.
- There is a TODO-style comment indicating technical debt around renderer-switch handling, suggesting further improvements may be needed in the future.
```

# toggle

# Engine::toggle

```cpp
void Engine::toggle() const;
```

---

## Overview

`Engine::toggle()` provides a simple way to flip the internal renderer’s state (for example, turning rendering on or off, switching between rendering modes, etc.).  
If the engine has no renderer attached (`m_renderer` is null), this function does nothing (early no‑op), ensuring safety against null‑pointer dereferencing.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method does not accept any arguments. |

---

## Returns

| Return Type | Description                        |
|-------------|------------------------------------|
| `void`      | No return value (side‑effect only). |

---

## Exceptions / Error Handling

- **No exceptions thrown by `Engine::toggle()` itself.**  
- If an underlying renderer’s `toggle()` implementation throws, that exception will propagate through `Engine::toggle()`.  
- Safe‑guard: if `m_renderer` is `nullptr`, the method returns immediately, preventing any null‑pointer access.

---

## Examples

### Example 1: Basic Toggle

```cpp
#include "Engine.h"
#include "Renderer.h"

int main() {
    // Assume OpenGLRenderer derives from Renderer
    Renderer* glRenderer = new OpenGLRenderer();
    Engine engine(glRenderer);

    // First call: turns rendering on (or switches to default mode)
    engine.toggle();

    // Second call: turns rendering off (or switches mode)
    engine.toggle();

    delete glRenderer;
    return 0;
}
```

### Example 2: Toggling in an Event Loop

```cpp
#include <iostream>
#include "Engine.h"
#include "InputManager.h"

int main() {
    Renderer* vulkanRenderer = new VulkanRenderer();
    Engine engine(vulkanRenderer);
    InputManager input;

    std::cout << "Press 'T' to toggle renderer, 'Q' to quit.\n";

    bool running = true;
    while (running) {
        InputEvent ev = input.pollEvent();
        switch (ev.type) {
            case InputEvent::KeyPress:
                if (ev.key == Key::T) {
                    // Toggle renderer on each T-press
                    engine.toggle();
                }
                else if (ev.key == Key::Q) {
                    running = false; // Exit loop
                }
                break;
            default:
                break;
        }
        // ... other update/render logic ...
    }

    delete vulkanRenderer;
    return 0;
}
```

---

## Notes

- **Const‑correctness**  
  `toggle()` is marked `const` because it does not modify the logical state of the `Engine` object itself; it only invokes a method on the renderer.

- **Null‑pointer safety**  
  Before calling `m_renderer->toggle()`, the method checks `if (!m_renderer) return;`. This protects against dereferencing an uninitialized or missing renderer.

- **Renderer implementation**  
  The actual effect of `toggle()` depends entirely on the concrete `Renderer` subclass. It might:
  - Enable/disable rendering.
  - Switch between wireframe and solid fill modes.
  - Toggle debug overlays (bounding boxes, FPS counter, etc.).
  - Perform any other custom “flip‑state” behavior.

- **Threading considerations**  
  If your renderer is not thread‑safe, ensure `Engine::toggle()` is only called from the rendering (main) thread or protected by appropriate synchronization.

- **Exception safety**  
  While `Engine::toggle()` itself does not throw, any exception from the underlying renderer will bubble up. Wrap calls in try‑catch blocks if you need to guarantee strong exception safety in your application.

# queueAfterDrawing

```markdown
# `queueAfterDrawing`

Schedules a callback to be executed immediately after the next render/draw pass.  
Depending on the active renderer type, the callback is either invoked right away (Cocos2d or no renderer) or enqueued for deferred execution by the renderer.

---

## Synopsis

```cpp
template <typename Func>
static void queueAfterDrawing(Func&& func);
```

### Template Parameters

| Name | Description                                                             |
| ---- | ----------------------------------------------------------------------- |
| `Func` | A callable type (function, lambda, functor) that can be invoked with no arguments. |

---

## Overview

`queueAfterDrawing` is a utility for deferring work until after the frame‑drawing phase. It inspects the current renderer:

- **Cocos2d renderer** → invokes the callback immediately.
- **Other renderer** → forwards the callback to `renderer->queueAfterDrawing(...)` so it runs right after drawing completes.
- **No renderer available** → falls back to immediate invocation.

This ensures that UI updates, resource swaps, or other render‑related tasks happen at a safe point in the render loop without requiring the caller to know the underlying renderer’s queuing semantics.

---

## Parameters

| Name   | Type           | Description                                                                                                                                      |
| ------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `func` | `Func&&`       | A zero‑argument callable (function pointer, lambda, `std::function`, or functor). This is the callback to run after the draw pass. It will be moved or copied into the renderer’s queue for deferred execution if needed. |

---

## Returns

`void`

This function does not return a value. The supplied callback will be executed either immediately or later by the renderer, depending on the renderer type or availability.

---

## Exceptions

| Exception Type        | Condition                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Any thrown by `func`  | If `func()` throws when invoked immediately (Cocos2d path or fallback).                                             |
| Any thrown by `func`  | If `func()` throws when eventually executed by the renderer (other‑renderer path).                                  |
| Any thrown by renderer methods or forwarding operations | If `renderer->queueAfterDrawing(...)` or `std::forward<Func>(func)` throws (e.g., allocation or move/copy failure). |

> **Note:** Exception propagation depends on when `func` is invoked: immediately for Cocos2d or fallback, or deferred for other renderers. Ensure your callback handles errors appropriately.

---

## Examples

### Example 1: Simple Lambda Update

Schedule a UI label update after the next draw pass. This works uniformly whether you’re using Cocos2d or a custom renderer.

```cpp
#include "RendererScheduler.h"

// ... somewhere in your update loop or UI event handler:
RendererScheduler::queueAfterDrawing([](){
    // This code runs after the current frame has been drawn.
    inventoryLabel->setString("Items: " + std::to_string(player.getItemCount()));
});
```

### Example 2: Capturing State for Deferred Execution

Capture local variables safely in a lambda to perform work later. Even if the renderer is not yet initialized (fallback path), the lambda executes immediately:

```cpp
#include "RendererScheduler.h"

void someFunction(int valueToProcess) {
    std::shared_ptr<MyResource> resource = getResource();
    RendererScheduler::queueAfterDrawing(
        [resource, valueToProcess]() {
            // This will either run immediately or be queued:
            resource->processValue(valueToProcess);
        }
    );
    // Continue doing other work...
}
```

---

## Notes

- **Invocation Guarantee**  
  - Cocos2d renderer or absent renderer → immediate invocation of `func()`.  
  - Other renderers → callback is enqueued and invoked exactly once after the draw phase.

- **Callable Requirements**  
  - `Func` must be MoveConstructible or CopyConstructible so it can be forwarded or stored by the renderer.  
  - Must be invocable with no arguments (`void()` signature).

- **Threading Considerations**  
  - Typically this is intended for the main/render thread. Behavior is undefined if you call from arbitrary threads unless your renderer implementation documents thread‑safety.

- **Performance**  
  - Immediate execution path has negligible overhead.  
  - Deferred path adds amortized O(1) queue insertion cost and eventual invocation overhead.

- **Error Handling**  
  - Exceptions thrown by `func` will propagate out of `queueAfterDrawing` for immediate paths, or surface later when the renderer invokes the callback.  
  - Ensure your callback is exception‑safe if you rely on deferred execution.

---

*End of `queueAfterDrawing` documentation.*
```