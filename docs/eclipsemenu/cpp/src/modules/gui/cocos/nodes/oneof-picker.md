# create

# OneOfPicker::create (C‑String Span Overload)

---

## Overview

A convenience factory method that creates and initializes a `OneOfPicker` UI widget from a non‑owning span of C‑style strings (`char const*`). Internally, it converts each C‑string into a `std::string` and forwards the result to the primary vector‑based `create` overload. This overload is ideal when your option labels are naturally stored as string literals or C‑style arrays.

---

## Signature

```cpp
static OneOfPicker* 
OneOfPicker::create(
    std::span<char const*>   options,
    Function<void(int)>&&    callback,
    size_t                   index
);
```

---

## Parameters

| Name       | Type                          | Description                                                                                                                                     |
|------------|-------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `options`  | `std::span<char const*>`      | A non‑owning view of null‑terminated C strings representing each selectable option in the picker.                                               |
| `callback` | `Function<void(int)>&&`       | A movable callback invoked when the user changes the selection. The integer argument is the **zero‑based** index of the chosen option.          |
| `index`    | `size_t`                      | The initially selected option’s index (zero‑based). Must be in the range `[0, options.size())`.                                                 |

---

## Returns

| Type             | Description                                                                                                                                       |
|------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `OneOfPicker*`   | A pointer to the newly created (and autoreleased) `OneOfPicker` instance on success. <br>`nullptr` if initialization fails or if `index` is out of range. |

---

## Errors / Exceptions

- This function does **not** throw C++ exceptions.
- Returns `nullptr` if:
  - `options` is empty.
  - `index >= options.size()`.
  - The underlying initialization (in the vector‑based overload) fails.
- The caller **must** check for `nullptr` before dereferencing the returned pointer.

---

## Examples

### Example 1: Basic Usage with a C‑String Array

```cpp
#include "OneOfPicker.h"
#include <array>

// Define an array of C‑style string literals
const char* themes[] = { "Light", "Dark", "Solarized" };

void setupThemePicker(cocos2d::Node* parentLayer) {
    auto picker = OneOfPicker::create(
        std::span(themes),               // options
        [](int selectedIndex) {          // callback
            CCLOG("Theme selected: %d", selectedIndex);
        },
        0                                // start with "Light"
    );

    if (picker) {
        picker->setPosition({ 200, 150 });
        parentLayer->addChild(picker);
    } else {
        CCLOGERROR("Failed to create OneOfPicker for themes");
    }
}
```

### Example 2: Using `std::array` + Moving a Callback

```cpp
#include "OneOfPicker.h"
#include <array>

void configureDifficultyPicker(cocos2d::Node* parentLayer) {
    std::array<char const*, 4> levels = { "Easy", "Medium", "Hard", "Expert" };

    // Prepare a callback that captures nothing and can be moved
    auto onLevelChosen = [](int level) {
        startGameAtDifficulty(level);
    };

    // Create the picker, initially on "Medium" (index = 1)
    auto difficultyPicker = OneOfPicker::create(
        levels,
        std::move(onLevelChosen),
        1
    );

    if (!difficultyPicker) {
        CCLOGERROR("Difficulty picker initialization failed");
        return;
    }

    difficultyPicker->setPosition({ 100, 300 });
    parentLayer->addChild(difficultyPicker);
}
```

---

## Notes

- **Underlying Delegation**  
  This overload simply converts each `char const*` in the `options` span into a `std::string` and then calls:
  ```cpp
  create(std::move(stringVector), std::move(callback), index);
  ```
  Ensuring no duplication of business logic between overloads.

- **C++20 `std::span`**  
  `std::span` provides a lightweight, non‑owning view over a contiguous sequence (e.g., C‑arrays, `std::array`, or part of a `std::vector`).

- **Memory & Lifetime**  
  The returned `OneOfPicker*` is typically autoreleased (in a Cocos2d‑x environment). If you need to keep it beyond the current frame, call `retain()` and balance with `release()` when done.

- **Callback Ownership**  
  The callback is moved into the picker. After calling `create`, you should not assume the original `Function<void(int)>` object holds a callable target.

- **Index Range Checking**  
  Supplying an out‑of‑range `index` (i.e., `index >= options.size()`) results in an initialization failure and a `nullptr` return. Ensure your initial index is valid.

---

*End of Documentation*

# create

```markdown
# `OneOfPicker::create`

---

## Overview

`OneOfPicker::create` is a static factory method that constructs and initializes a new `OneOfPicker` instance. It takes a list of string options, a callback to invoke when the user picks one of those options, and an initial selection index. If initialization succeeds, the new instance is returned (and auto‑released); otherwise, it is destroyed and `nullptr` is returned.

This pattern follows common C++/Cocos‑style memory management: the caller does **not** need to manually `delete` the picker on success, but should check for `nullptr` to handle initialization failures.

---

## Function Signature
```cpp
static OneOfPicker* create(
    std::vector<std::string>&& options,
    Function<void(int)>&& callback,
    size_t index
);
```

---

## Parameters

| Name       | Type                                | Description                                                                                         |
|:-----------|:------------------------------------|:----------------------------------------------------------------------------------------------------|
| `options`  | `std::vector<std::string>&&`        | A moved-in vector of labels/options that the picker will display.                                   |
| `callback` | `Function<void(int)>&&`             | A moved-in callback (e.g., `std::function<void(int)>`) that is invoked whenever the selection changes. The argument is the newly selected index. |
| `index`    | `size_t`                            | The zero-based index of the option that should be selected initially. Must be within `[0, options.size())`. |

---

## Returns

- **Success**: A pointer to a newly created `OneOfPicker` instance (`OneOfPicker*`). The instance is already set up for autorelease (or equivalent reference counting).
- **Failure**: `nullptr` if the internal initialization (`init(...)`) fails (for example, due to an invalid index or resource allocation error).

---

## Exceptions / Errors

- This method itself does **not** throw exceptions.
- Failure modes:
  - **Invalid index**: If `index >= options.size()`, `init()` is expected to fail and the method returns `nullptr`.
  - **Resource allocation failure**: If the internal initialization method (`init(...)`) fails for any reason (e.g., memory allocation failure, invalid internal state), the picker is deleted and `nullptr` is returned.
- Caller should always check for `nullptr` before using the returned pointer.

---

## Usage Examples

### Example 1: Basic Usage

```cpp
#include "OneOfPicker.h"

// A simple function to handle selection changes.
void onColorSelected(int selectedIndex) {
    static const char* colorNames[] = { "Red", "Green", "Blue" };
    printf("You selected color: %s\n", colorNames[selectedIndex]);
}

void showColorPicker() {
    std::vector<std::string> colors = { "Red", "Green", "Blue" };
    size_t defaultIndex = 1; // Preselect "Green"

    OneOfPicker* picker = OneOfPicker::create(
        std::move(colors),
        std::function<void(int)>(onColorSelected),
        defaultIndex
    );

    if (picker) {
        // Add to scene or attach to UI layout...
        someLayer->addChild(picker);
    } else {
        CCLOG("Failed to create OneOfPicker for colors.");
    }
}
```

### Example 2: Using a Lambda Callback

```cpp
#include "OneOfPicker.h"

void showFruitPicker() {
    std::vector<std::string> fruits = { "Apple", "Banana", "Cherry", "Date" };

    // Capture a local variable in the lambda.
    int userId = 42;
    auto callback = [userId](int idx) {
        printf("User %d picked fruit index %d.\n", userId, idx);
    };

    // Preselect "Cherry" (index 2).
    OneOfPicker* picker = OneOfPicker::create(
        std::move(fruits),
        Function<void(int)>(std::move(callback)),
        2
    );

    if (picker) {
        // For example, center the picker on screen
        picker->setPosition(screenCenter);
        uiLayer->addChild(picker);
    } else {
        printf("Error: could not initialize fruit picker.\n");
    }
}
```

---

## Notes

- **Memory Management**  
  The `OneOfPicker` instance is created with `new` and, upon successful initialization, has `autorelease()` called on it. This is typical for Cocos‑style reference‑counted objects. The caller must ensure the picker remains in scope (e.g., by adding it to a scene or retaining it) or else it will be auto‑released later.
  
- **Rvalue References & `std::move`**  
  Both `options` and `callback` parameters are taken as rvalue references. This allows efficient transfer of resources into the `OneOfPicker` object without copying. Callers must use `std::move` to pass temporaries or locally stored containers/callbacks that they no longer need afterward.

- **Index Validation**  
  It is the caller’s responsibility to ensure that the `index` is valid (i.e., less than `options.size()`). An out-of-bounds index typically causes `init(...)` to fail and results in a `nullptr` return value.

- **Thread Safety**  
  As with most UI components, `OneOfPicker` initialization and usage should occur on the main/UI thread unless otherwise documented.

---

*End of `OneOfPicker::create` documentation.*
```

# init

# `OneOfPicker::init`

```cpp
bool OneOfPicker::init(
    std::vector<std::string>&& options,
    Function<void(int)>&& callback,
    size_t index
);
```

---

## Overview

`OneOfPicker::init` initializes a horizontal, single‐choice picker menu in a Cocos2d‑based UI. It displays a list of textual options, two arrow buttons (left/right) for cycling through them, and a central label showing the currently selected item. When the user clicks an arrow, the registered callback is invoked with the new index.

---

## Parameters

| Name       | Type                                        | Description                                                                                                                                      |
|------------|---------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `options`  | `std::vector<std::string>&&`               | **(r‑value reference)** A non‑empty list of string labels to display. The picker will cycle through these options.                                |
| `callback` | `Function<void(int)>&&`                    | **(r‑value reference)** A function or callable object that will be invoked whenever the selection changes. It receives the new selected index. |
| `index`    | `size_t`                                    | The initial selection index. Must be in the range `[0, options.size())`.                                                                         |

---

## Return Value

- **Type:** `bool`
- **Description:**  
  - Returns `true` if initialization succeeds (including the base `CCMenu::init()` and child node setup).  
  - Returns `false` if the base class initialization fails, in which case no UI elements are created.

---

## Exceptions / Error Handling

This function does **not** throw exceptions by itself, but be aware of the following potential failure modes:

1. **Base Initialization Failure**  
   - If `CCMenu::init()` returns `false`, the method returns `false` immediately.
2. **Invalid Index**  
   - Passing an `index` out of bounds (`index >= options.size()`) leads to undefined behavior when updating the label.  
   - **Recommendation:** Always validate `index` before calling.
3. **Missing Sprites/Resources**  
   - If the specified sprite frames (`"square02b_001.png"`, `"edit_rightBtn_001.png"`) are not loaded in the `CCSpriteFrameCache`, the associated pointers may be null and could crash when accessed.  
   - **Recommendation:** Ensure all required assets are preloaded.

---

## Usage Examples

### Example 1: Simple Picker with Console Output

```cpp
#include "OneOfPicker.hpp"

// Somewhere in your scene or layer initialization:
auto names = std::vector<std::string>{ "Easy", "Medium", "Hard" };

auto picker = OneOfPicker::create();
if (picker && picker->init(
        std::move(names),
        // Lambda captures nothing, prints index
        [](int newIndex) {
            CCLOG("Difficulty selected: %d", newIndex);
        },
        /* initial index */ 1
    )) {
    picker->setPosition({ 200.f, 150.f });
    this->addChild(picker);
} else {
    CCLOGERROR("Failed to initialize OneOfPicker");
}
```

### Example 2: Picker That Updates Another Label

```cpp
#include "OneOfPicker.hpp"

auto colorOptions = std::vector<std::string>{
    "Red", "Green", "Blue", "Yellow"
};

auto displayLabel = Label::createWithSystemFont("Current: Red", "Arial", 18);
displayLabel->setPosition({ 300.f, 400.f });
this->addChild(displayLabel);

auto picker = OneOfPicker::create();
if (picker && picker->init(
        std::move(colorOptions),
        // Update the displayLabel text on selection change
        [displayLabel](int newIndex) {
            static const char* colors[] = { "Red", "Green", "Blue", "Yellow" };
            displayLabel->setString(
                "Current: " + std::string(colors[newIndex])
            );
        },
        /* initial index */ 0
    )) {
    picker->setPosition({ 300.f, 350.f });
    this->addChild(picker);
}
```

---

## Notes

- **Theme Integration**  
  - The background color is fetched from `ThemeManager::get()->getButtonBackgroundColor()` to maintain a consistent look & feel.
- **Scaling & Anchors**  
  - The background sprite is scaled by `0.3f`, then its content size is adjusted so that the visual size matches the menu’s content size (100×28 points).
  - Arrow buttons are anchored at left (`geode::Anchor::Left`) and right (`geode::Anchor::Right`) with small horizontal offsets.
- **Internal Members**  
  - `m_options`: stores the list of option strings.
  - `m_selected`: current index into `m_options`.
  - `m_callback`: user-provided callback invoked on selection change.
  - `m_background`, `m_valueLabel`: CCNode children representing the UI.
- **Label Translation**  
  - Uses `TranslatedLabel::createRaw("")` so that option strings can be run through a translation/localization layer if needed.
- **Extensibility**  
  - You can subclass `OneOfPicker` or modify its arrow‐click handlers (`onArrowClick`) to change wrapping behavior (e.g., clamp at ends instead of cycling).

---

*Documentation generated on __DATE__ by the dev team.*

# onArrowClick

```markdown
# `OneOfPicker::onArrowClick`

---

## Overview

The `onArrowClick` method is an event handler that lets users cycle through a list of selectable options (e.g., in a drop‑down or spinner UI control). When an arrow button (left or right) is clicked, this function adjusts the currently selected index, wraps around at the ends of the list, updates the display label, and invokes a user‑provided callback with the new index.

---

## Function Signature

```cpp
void OneOfPicker::onArrowClick(CCObject* sender);
```

---

## Parameters

| Name     | Type          | Description                                                                                 |
| -------- | ------------- | ------------------------------------------------------------------------------------------- |
| `sender` | `CCObject*`   | The object that triggered the event. Expected to have a valid `getTag()` value indicating the direction of the navigation: typically `-1` for “previous” and `+1` for “next.” |

---

## Return Value

This function returns `void`.  
It updates internal state and UI, and then fires a callback; it does **not** return a value to the caller.

---

## Behavior

1. **Empty Options Check**  
   If no options are registered (`m_options.empty()`), the method does nothing and returns immediately.

2. **Compute New Index**  
   - Reads the navigation direction/tag from the sender (`sender->getTag()`).
   - Applies the tag as an offset to the current selection index (`m_selected`).
   - Wraps around to the last index when going below 0.
   - Wraps around to index 0 when exceeding the last option.

3. **Update State**  
   - Sets `m_selected` to the newly computed value.
   - Calls `updateValueLabel()` to refresh the visible label/UI.

4. **Invoke Callback**  
   - Calls the user‑provided callback `m_callback(value)` passing the new index.

---

## Exceptions / Error Handling

- **No Exceptions Thrown**: This method does not throw C++ exceptions.
- **Safe Guard**: If `m_options` is empty, the function returns immediately, avoiding out‑of‑bounds access.
- **Preconditions**:
  - `m_callback` must be a valid, bound function or functor before this method is called; otherwise, invoking it leads to undefined behavior.
  - `sender` should be a properly initialized `CCObject` (e.g., a `CCMenuItemImage` or similar) with a meaningful `getTag()` value (`-1` or `+1` by convention).

---

## Usage Examples

### Example 1: Wiring Up Left/Right Arrow Buttons

```cpp
// Assume `picker` is a pointer to a OneOfPicker instance:
OneOfPicker* picker = OneOfPicker::create();
picker->setOptions({"Apple", "Banana", "Cherry"});

// Configure the callback to respond to selection changes
picker->setCallback([](int newIndex) {
    CCLOG("New selection index: %d", newIndex);
});

// Create left/right arrow menu items
auto leftArrow = CCMenuItemImage::create("left.png", "left_selected.png",
    picker, menu_selector(OneOfPicker::onArrowClick));
leftArrow->setTag(-1);  // Move backward

auto rightArrow = CCMenuItemImage::create("right.png", "right_selected.png",
    picker, menu_selector(OneOfPicker::onArrowClick));
rightArrow->setTag(+1); // Move forward

// Add arrows to a menu and position them
auto menu = CCMenu::create(leftArrow, rightArrow, nullptr);
menu->alignItemsHorizontallyWithPadding(20.0f);
picker->addChild(menu);
```

---

### Example 2: Programmatic Simulation of Arrow Clicks

```cpp
// Suppose you want to simulate clicks in code (e.g., for testing)
class DummySender : public CCObject {
public:
    DummySender(int t) : tag(t) {}
    int getTag() const override { return tag; }
private:
    int tag;
};

OneOfPicker* picker = OneOfPicker::create();
picker->setOptions({"Red", "Green", "Blue", "Yellow"});

// Bind a callback that changes the background color
picker->setCallback([picker](int idx) {
    const auto& options = picker->getOptions();
    CCLOG("Picked color: %s", options[idx].c_str());
});

// Simulate “next” click
DummySender nextSender(+1);
picker->onArrowClick(&nextSender);

// Simulate “previous” click
DummySender prevSender(-1);
picker->onArrowClick(&prevSender);
```

---

## Notes & Implementation Details

- **Tag Convention**: By convention, arrow buttons should carry `getTag() == -1` for backward navigation and `+1` for forward navigation, but any integer offset can be used if your application logic demands it.
- **Wrapping Behavior**: The index wraps around at both ends:
  - Going below `0` jumps to `m_options.size() - 1`.
  - Exceeding `m_options.size() - 1` jumps back to `0`.
- **UI Update**: The call to `updateValueLabel()` is responsible for reflecting the new selection in the UI; you can override it for custom label formatting.
- **Callback Invocation**: The callback is invoked **after** the label update, ensuring the UI and the logic are always in sync.
- **Threading**: This method is designed for the Cocos2d-x main thread / UI thread. Avoid calling it from background threads.

---

*End of `onArrowClick` documentation.*
```

# setItems

# `OneOfPicker::setItems`

## Overview
The `setItems` method replaces the current list of selectable options in a `OneOfPicker` widget with a new set of strings. It uses move semantics to efficiently transfer ownership of the provided vector into the widget’s internal storage. If the previously selected index is out of range for the new list, it resets the selection to the first element. Finally, it updates the displayed label to reflect the new value.

---

## Syntax
```cpp
void OneOfPicker::setItems(std::vector<std::string>&& items);
```

---

## Parameters

| Name   | Type                              | Description                                                                                 |
|--------|-----------------------------------|---------------------------------------------------------------------------------------------|
| items  | `std::vector<std::string>&&`      | An rvalue reference to a vector of strings representing the new set of options. Ownership is transferred (moved) into the picker. |

---

## Return Value

| Type | Description          |
|------|----------------------|
| void | No return value.     |

---

## Exceptions / Error Handling

This function does not explicitly throw its own exceptions. However, the following may occur:

| Exception                  | Condition                                                                                           |
|----------------------------|-----------------------------------------------------------------------------------------------------|
| `std::bad_alloc`           | Memory allocation failure during the move operation or inside `updateValueLabel()`.                  |
| `std::exception` (or derived) | Any exception thrown by `std::string` move/assignment or by the implementation of `updateValueLabel()`. |

> **Note:** If you are operating in a low‑memory environment or your `updateValueLabel()` has custom logic that can throw, consider wrapping calls in try/catch blocks as needed.

---

## Detailed Behavior

1. **Validate Current Selection**  
   If `m_selected` (the currently selected index) is **greater than or equal** to `items.size()`, it is reset to `0`.  
2. **Move New Items In**  
   The provided `items` vector is moved into the internal member `m_options`. After this call, `items` will be in a valid but unspecified (moved‑from) state.  
3. **Refresh Display**  
   Calls `updateValueLabel()` to redraw or update the widget’s visible label based on the new options and current selection.

---

## Examples

### Example 1: Initializing with an Inline List
```cpp
#include "OneOfPicker.h"

// Create a color picker and set its options in one call.
OneOfPicker colorPicker;
colorPicker.setItems({
    "Red",
    "Green",
    "Blue",
    "Yellow"
});

// Internally, colorPicker.m_options == {"Red","Green","Blue","Yellow"}
// If the previous selection was invalid, it's now reset to 0 (i.e., "Red").
```

### Example 2: Updating Options at Runtime with std::move
```cpp
#include "OneOfPicker.h"
#include <vector>
#include <string>

OneOfPicker priorityPicker;

// Prepare a dynamic list of priorities
std::vector<std::string> priorities = {
    "Low",
    "Medium",
    "High",
    "Critical"
};

// Transfer ownership of 'priorities' into the widget
priorityPicker.setItems(std::move(priorities));

// 'priorities' is now in a valid but unspecified state.
// priorityPicker.m_options == {"Low","Medium","High","Critical"}
```

### Example 3: Resetting Selection When Out of Range
```cpp
#include "OneOfPicker.h"

// Suppose the picker had 5 items and index 4 was selected
OneOfPicker examplePicker;
examplePicker.setItems({"A", "B", "C", "D", "E"});
examplePicker.setSelectedIndex(4);  // currently points to "E"

// Now replace with just two items
examplePicker.setItems({"X", "Y"});
// Since old index (4) >= new size (2), selected index resets to 0 ("X").
```

---

## Notes

- **Move Semantics**: Because the parameter is an rvalue reference, the caller should pass an rvalue (e.g., a temporary vector or use `std::move`). After the call, the source vector is in a moved‑from state.
- **Performance**: Moving a vector of strings is generally faster than copying, but each `std::string` move may still reallocate if the small‑string optimization does not apply.
- **Thread Safety**: This method is **not** inherently thread-safe. If you invoke it from multiple threads, ensure proper synchronization.
- **UI Update**: `updateValueLabel()` is responsible for refreshing the widget’s on‑screen label. Ensure it can handle rapid successive calls if you update items frequently.

---

*End of documentation.*

# setSelected

```markdown
# OneOfPicker::setSelected

## Overview
`OneOfPicker::setSelected` updates the currently selected option of a `OneOfPicker` control by index and refreshes its displayed label. If the provided index is outside the valid range of available options, the method does nothing.

---

## Signature
```cpp
void OneOfPicker::setSelected(size_t index);
```

---

## Parameters
| Name   | Type     | Description                                                   |
| ------ | -------- | ------------------------------------------------------------- |
| index  | `size_t` | Zero‑based index of the option to select in the `m_options` list. |

---

## Returns
| Return Type | Description                      |
| ----------- | -------------------------------- |
| `void`      | No return value.                 |

---

## Exceptions / Error Handling
- **No exceptions thrown.**
- If `index >= m_options.size()`, the method returns immediately without modifying the current selection or updating the UI.

---

## Examples

### Example 1: Basic usage with valid index
```cpp
#include "OneOfPicker.h"
#include <iostream>

int main() {
    OneOfPicker picker;
    picker.addOption("Apple");
    picker.addOption("Banana");
    picker.addOption("Cherry");

    // Select the second option ("Banana"):
    picker.setSelected(1);

    // Assuming updateValueLabel() triggers a UI update or console print:
    std::cout << "Current selection: " << picker.getSelectedValue() << std::endl;
    // Output: Current selection: Banana

    return 0;
}
```

### Example 2: Ignoring an out‑of‑range index
```cpp
#include "OneOfPicker.h"
#include <cassert>

int main() {
    OneOfPicker picker;
    picker.addOption("Red");
    picker.addOption("Green");
    picker.addOption("Blue");

    // Try selecting an invalid index:
    picker.setSelected(5);  // No effect: index 5 >= options.size()

    // Selection remains at default (e.g., index 0)
    assert(picker.getSelectedIndex() == 0);
    assert(picker.getSelectedValue() == "Red");

    return 0;
}
```

---

## Notes
- **Zero‑based indexing**: `index = 0` selects the first element in `m_options`.
- **No side‑effects on invalid indices**: Out‑of‑range calls are silently ignored to avoid unnecessary exceptions or crashes.
- **UI refresh**: Internally calls `updateValueLabel()` to keep the displayed value in sync with `m_selected`. Subclasses or overrides of `updateValueLabel()` will also be triggered.
- **Thread safety**: Not thread‑safe by default. Ensure calls to `setSelected` and any UI updates occur on the appropriate thread (e.g., the GUI thread).
- **Performance**: Constant‑time operation (O(1)) for index validation and assignment, plus whatever overhead `updateValueLabel()` incurs.

---
```

# updateValueLabel

# OneOfPicker::updateValueLabel

```cpp
void OneOfPicker::updateValueLabel();
```

---

## Overview

`updateValueLabel` synchronizes the visible text of the `OneOfPicker` widget’s value label (`m_valueLabel`) with the currently selected entry in its options list (`m_options`). It ensures that:

- If there are no options, the label is cleared.
- The selected index (`m_selected`) is wrapped to a valid range if it ever exceeds the number of available options.
- The label text is constrained in width so that it fits neatly within the picker’s content area.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | N/A         |

---

## Return Value

| Type | Description            |
|:----:|:----------------------:|
| void | No return value.       |

---

## Exceptions / Errors

- **Undefined Behavior**  
  If `m_options` is empty or `m_selected` is out of range, accessing `m_options[m_selected]` via `operator[]` is undefined behavior.  
- **Null Dereference**  
  If `m_valueLabel` is not initialized (i.e. is a null pointer), calling `setString()` or `limitLabelWidth()` will result in a crash.
- **Runtime Errors**  
  The standard `operator[]` on `std::vector` does not throw exceptions on out‑of‑range accesses—it simply causes undefined behavior. Use `at()` if you require explicit `std::out_of_range` exceptions.

---

## Examples

### Example 1: Basic Picker Setup
```cpp
// 1) Create a picker and set up options
OneOfPicker* difficultyPicker = OneOfPicker::create();
difficultyPicker->setOptions({ "Easy", "Medium", "Hard" });

// 2) Select the second option (index = 1) and update the label
difficultyPicker->setSelectedIndex(1);
difficultyPicker->updateValueLabel();  
// The label will now display "Medium"
```

### Example 2: Handling an Empty Options List
```cpp
// Create a picker with no options
OneOfPicker* emptyPicker = OneOfPicker::create();
emptyPicker->setOptions({}); 

// Attempt to update the label
emptyPicker->updateValueLabel();
// Since there are no options, the label is set to an empty string.
// NOTE: With the current implementation, this will still attempt to
// access m_options[0] afterward and lead to undefined behavior.
// See Notes for a recommended fix.
```

---

## Notes

1. **Early Return to Prevent UB**  
   To avoid undefined behavior when the options list is empty, consider adding an early return:
   ```cpp
   void OneOfPicker::updateValueLabel() {
       if (m_options.empty()) {
           m_valueLabel->setString("");
           return;                       // ← Prevents out‑of‑range access
       }
       if (m_selected >= m_options.size()) {
           m_selected = 0;
       }
       // …
   }
   ```
2. **Selection Wrapping**  
   If `m_selected` is ever greater than or equal to `m_options.size()`, it’s reset to zero, effectively wrapping the selection back to the first entry.
3. **Label Width Constraint**  
   The call to  
   ```cpp
   m_valueLabel->limitLabelWidth(getContentWidth() * 0.6f, 1.f, 0.25f);
   ```
   ensures that the label text never exceeds 60% of the picker’s full width. If needed, the text will shrink (down to 25% of its original font size) to fit.
4. **Thread Safety**  
   This method is **not** thread‑safe. Always invoke UI updates on the main (UI) thread.
5. **Localization Considerations**  
   If you localize your UI strings, make sure `m_options` contains the correctly translated text **before** calling `updateValueLabel()`. Otherwise, you may inadvertently display untranslated or placeholder strings.
6. **Performance**  
   Calling `limitLabelWidth()` may trigger font rescaling or reflow. Avoid invoking `updateValueLabel()` in a tight loop without necessity.

---

*End of documentation*