# init

# `FilesystemComboComponentNode::init`

Initializes the filesystem combo component node, sets up its layout, interactive controls, and synchronizes it with the underlying component’s data and theme. This method must be called (and succeed) before the node is added to a scene graph.

---

## Function Signature

```cpp
bool FilesystemComboComponentNode::init(float width);
```

---

## Overview

The `init` method performs the following steps:

1. Invokes the base `CCMenu::init()`.
2. Retrieves the global theme manager for color and styling.
3. Updates the underlying component’s state (`m_component->onUpdate()`).
4. Assigns a unique node ID and sets the bounding size of the menu.
5. Optionally adds an “info” button if the component has a description.
6. Creates and positions:
   - A title label (`TranslatedLabel`)
   - A scalable background (`CCScale9Sprite`)
   - Two arrow buttons for scrolling through file paths
   - A value label to display the current file or directory name
7. Initializes the current index based on the component’s available items.
8. Calls `updateLabel()` to render the initial selection.

---

## Parameters

| Name  | Type   | Description                                            |
|-------|--------|--------------------------------------------------------|
| width | `float`| The total width (in points) allocated for this control. |

---

## Returns

| Return Type | Meaning                                                           |
|-------------|-------------------------------------------------------------------|
| `bool`      | `true` if initialization succeeds;<br>`false` if the base `CCMenu::init()` fails. |

---

## Errors & Exceptions

This function does **not** throw C++ exceptions. However, the following error conditions may occur:

- **Base initialization failure**  
  If `CCMenu::init()` returns `false`, `init` immediately returns `false`.
- **Null or invalid `m_component`**  
  An uninitialized or null `m_component` pointer will lead to undefined behavior (crash).  
- **Missing sprite frames**  
  If required sprite frames (e.g., `"info.png"`, `"edit_rightBtn_001.png"`, `"square02b_001.png"`) are not loaded, the corresponding nodes will not render correctly.
- **Out‑of‑range indexing**  
  If the current component value is not found in `m_component->getItems()`, computing `m_index` may yield an invalid index. (In practice, ensure `value` always exists in the returned item list.)

---

## Examples

### Example 1: Basic Initialization

```cpp
auto filesystemNode = FilesystemComboComponentNode::create(someFSComponent);
if (filesystemNode && filesystemNode->init(300.0f)) {
    parentNode->addChild(filesystemNode);
} else {
    CCLOG("Failed to initialize FilesystemComboComponentNode");
}
```

### Example 2: Dynamic Width Based on Parent

```cpp
// Suppose you want the control to occupy 70% of the parent’s width
float parentWidth = 800.0f;
float dynamicWidth = parentWidth * 0.7f;

auto fsNode = FilesystemComboComponentNode::create(configComponent);
if (fsNode->init(dynamicWidth)) {
    // Center the node horizontally at y = 200
    fsNode->setPosition({ parentWidth / 2.0f, 200.0f });
    scene->addChild(fsNode);
}
```

### Example 3: Handling Components With a Description

```cpp
// Components that include a non-empty description will automatically
// display an info button that opens a popup on click.
auto describedComponent = getComponentWithDescription();
auto describedNode = FilesystemComboComponentNode::create(describedComponent);
if (describedNode->init(250.0f)) {
    // The info (“i”) button appears on the right side.
    uiLayer->addChild(describedNode);
}
```

---

## Notes

- **Theming & Colors**  
  All colors (foreground, background, checkmark) are fetched from the global `ThemeManager`. Changes in theme propagate down to existing controls upon re-themeing.
- **Layout Anchors**  
  The code uses `geode::Anchor::Left`/`Right` helpers to place child nodes relative to the component’s left/right edges with specified offsets.
- **Scalable Background**  
  Utilizes a `CCScale9Sprite` (`"square02b_001.png"`) to render a stretchable frame behind the value label and arrow buttons.
- **Arrow Buttons & Scrolling**  
  Two `CCMenuItemSpriteExtra` nodes with tags `+1` and `-1` call `scroll(int)` on click to advance or retreat through the filesystem entries.
- **Label Width Capping**  
  The title label’s width is clamped via `limitLabelWidth` to avoid overflow, taking into account the optional info button.
- **Index Initialization**  
  - If `m_component->getItems()` is empty, the implementation skips index calculation and simply updates the label.
  - Otherwise, it finds the position of the current component value and stores it in `m_index`.
- **Preconditions**  
  - `m_component` must be valid and properly configured prior to calling `init`.
  - Required sprite frames must be loaded into the Cocos2d-x `CCSpriteFrameCache`.

---

*End of documentation*

# scroll

# `scroll`

## Overview
The `scroll` method manages the current selection index within an associated component, allowing cyclic navigation through available items. It updates the component’s value, triggers callbacks, and refreshes the display. This is typically used in UI controls such as list selectors or menu widgets that wrap around when the end or beginning of the list is reached.

## Parameters

| Name     | Type       | Description |
|----------|------------|-------------|
| `sender` | `CCObject*`| Pointer to the control invoking the scroll action. The method reads the sender’s tag to determine the direction/offset of the scroll (e.g., -1 for previous, +1 for next). |

## Returns
- **Type:** `void`  
- **Description:** This method does not return a value; it directly modifies the component’s state and triggers associated side effects.

## Exceptions/Errors
- **Empty Item List:** If `m_component->getItems()` returns an empty collection, the method exits early, avoiding out-of-bounds access. No exception is thrown.
- **Null Components or Sender:** The method assumes `m_component` and `sender` are valid pointers. Passing `nullptr` for either may lead to undefined behavior; callers must ensure both are initialized.

## Examples

### Example 1: Advanced List Navigation
```cpp
// Scroll to the next item when the "next" button is pressed.
void onNextButtonPressed(CCObject* sender) {
    sender->setTag(+1);
    scroll(sender);
}
```
This example advances the selection to the next item in the list, wrapping to the beginning if the end is reached.

### Example 2: Reverse Navigation with Input
```cpp
// Scroll to the previous item using keyboard input
void onKeyPressed(CCObject* sender) {
    if (key == KEY_LEFT) {
        sender->setTag(-1);
        scroll(sender);
    }
}
```
Here, pressing the left arrow key causes the method to move to the previous element, wrapping to the last item when the start of the list is reached.

## Notes
- The method enforces wrap-around behavior by clamping `value` within valid bounds: moving before the first item jumps to the last item, and moving past the last item resets to the first.
- After updating `m_index`, the component’s value is synced (`setValue`), and the registered callback is executed (`triggerCallback`) before refreshing the UI label via `updateLabel()`.
- The method assumes that `m_component` exposes `getItems()`, `setValue(int)`, and `triggerCallback(int)`, and that `m_component`’s items are maintained in a contiguous collection (e.g., `std::vector`).
- Thread-safety and reentrancy are not addressed; callers should ensure that `scroll` is invoked from the appropriate UI/main thread context.

# init

# `FilesystemComboComponentNode::init`

```cpp
/// Initializes the filesystem combo‐box node, laying out all UI elements
/// (title label, info button, background, scroll arrows, value label),
/// applies theming, and synchronizes with the underlying component’s state.
///
/// @param width  The total width (in points) allocated for the combo‐box node.
/// @return       `true` if initialization succeeds; `false` if the base `CCMenu::init()` fails.
bool init(float width);
```

---

## Overview

The `init(float width)` method sets up the visual and interactive components of a filesystem‐selection combo box within the UI. It performs the following tasks:

1. Calls `CCMenu::init()` to initialize the menu base class.
2. Retrieves the current theme (`ThemeManager`) for consistent colors.
3. Updates the underlying component state.
4. Configures the node’s size and identifier.
5. Optionally adds an **info** button if the component has a non‑empty description.
6. Creates and positions the **title label**.
7. Builds a 9‑slice **background** panel.
8. Adds **left/right arrow** buttons for scrolling through available file entries.
9. Displays the **current file name**.
10. Initializes the internal index to match the component’s current value and updates the displayed label.

---

## Parameters

| Name  | Type   | Description                                                                                 |
|:-----:|:------:|:--------------------------------------------------------------------------------------------|
| width | `float`| The total horizontal space (in points) to allocate for this combo‐box node and its children. |

---

## Returns

| Return Type | Description                                                                                         |
|:-----------:|:----------------------------------------------------------------------------------------------------|
| `bool`      | `true` if initialization completes successfully; `false` if the underlying `CCMenu::init()` fails.   |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- If `CCMenu::init()` fails (e.g., due to internal allocation errors), `init()` will immediately return `false`. Calling code **must** check the return value and handle initialization failure (cleanup, logging, fallback UI, etc.).

---

## Examples

### Example 1: Basic Creation & Initialization

```cpp
#include "FilesystemComboComponentNode.hpp"

// Assume 'component' is a valid FilesystemComboComponent* already configured.
auto comboNode = FilesystemComboComponentNode::create(component);
if (comboNode && comboNode->init(280.0f)) {
    comboNode->setPosition({ 120.0f, 200.0f });
    this->addChild(comboNode);
} else {
    CCLOG("Error: Failed to initialize filesystem combo component node.");
}
```

### Example 2: Dynamic Width Based on Parent Container

```cpp
// In a responsive layout, reserve 75% of the parent container width.
float parentWidth     = parent->getContentSize().width;
float reservedWidth   = parentWidth * 0.75f;

auto fsCombo = FilesystemComboComponentNode::create(myFsComponent);
if (!fsCombo || !fsCombo->init(reservedWidth)) {
    throw std::runtime_error("FilesystemComboComponentNode initialization failed");
}
fsCombo->setPosition({ 20.f, -40.f });
parent->addChild(fsCombo);
```

---

## Notes & Implementation Details

- **ThemeManager**  
  Retrieves colors for text (`getForegroundColor()`), checkmarks (`getCheckboxCheckmarkColor()`), and backgrounds (`getFrameBackground()`).

- **Info Button**  
  Added only if `m_component->getDescription()` is non‑empty. Tapping it invokes `BaseComponentNode::openDescriptionPopup`.

- **Title Label Sizing**  
  - Initial available width: `width * 0.6f - 35.f`  
  - If the info button exists, subtract an extra 15 points to avoid overlap.

- **Background Panel**  
  Uses `CCScale9Sprite("square02b_001.png")` scaled to 30%, with fixed size `365×80` points. Positioned at the right with a −70 pt horizontal offset.

- **Scroll Arrows**  
  Two `CCMenuItemSpriteExtra` instances using `edit_rightBtn_001.png`:
  - **Next** button: tag `+1`, no rotation, positioned at −25 pt from the right anchor.
  - **Previous** button: tag `−1`, rotated 180°, positioned at −115 pt from the right anchor.  
  Both call `FilesystemComboComponentNode::scroll(int direction)` on click.

- **Value Label**  
  Displays only the filename portion (no full path) via `TranslatedLabel::createRaw`. Positioned at −70 pt from the right anchor.

- **Item Index Synchronization**  
  If `m_component->getItems()` is non‑empty, finds the current value’s index in the vector:
  ```cpp
  m_index = std::ranges::find(items, value) - items.begin();
  ```
  Then calls `updateLabel()` to ensure the UI reflects the correct item. If the items list is empty, it simply calls `updateLabel()` and exits.

- **Chaining & Pattern**  
  Due to the `bool` return type, you cannot directly chain `init()` off of `create()`. Recommended pattern:
  ```cpp
  auto node = FilesystemComboComponentNode::create(comp);
  if (!node || !node->init(width)) {
      // handle error
  }
  ```

- **Memory Management**  
  All child nodes and sprites are added to the Cocos2d‐x scene graph and managed via the autorelease pool—no manual `retain()` calls are needed.

---

By following this initialization routine, the `FilesystemComboComponentNode` will be fully set up and ready for user interaction, displaying the correct theme, and mirroring the underlying component’s filesystem choices.

# scroll

```markdown
# `scroll`

## Overview
`scroll` advances or reverses the current selection within a UI component (likely a picker or carousel) based on an input from a `CCObject` sender. This method safely wraps around to the start or end of the item list when the computed index falls outside the valid range, updates the component’s internal index, propagates the change through the component’s value setter and callback, and refreshes any associated label(s).

## Parameters
| Name     | Type         | Description |
|----------|--------------|-------------|
| `sender` | `CCObject*`  | The UI element that triggered the scroll action. Its tag (`sender->getTag()`) is interpreted as the relative offset (positive or negative) to apply to the current selection index.

## Returns
This method returns `void`.

## Exceptions/Errors
- No exceptions are thrown explicitly. When the component has no items, the method returns immediately without modifying state.
- Ensure that `sender` and `m_component` are valid (non-null) before invoking this method to avoid undefined behavior from dereferencing null pointers.

## Examples

### Example 1: Advancing to the Next Item
```cpp
CCObject* nextButton = ...;
nextButton->setTag(1); // Tag of +1 indicates next item
scroll(nextButton);
// Advances m_index by 1, wraps to 0 if we were at the last item,
// updates the component value, triggers callbacks, and updates the label.
```

### Example 2: Moving to the Previous Item
```cpp
CCObject* prevButton = ...;
prevButton->setTag(-1); // Tag of -1 indicates previous item
scroll(prevButton);
// Decrements m_index, wraps to the last item if we were at index 0,
// and keeps UI state in sync via the component callbacks and label.
```

## Notes
- The component’s items are treated cyclically. If the computed index is negative, it wraps to the last index. If it exceeds the last index, it wraps back to zero.
- The method guards against empty item lists, so no scrolling occurs when there are no selectable items.
- After updating `m_index`, the method synchronizes the UI by calling `setValue`, triggering any registered callbacks through `triggerCallback`, and refreshing text/display elements via `updateLabel`.
- The tagging mechanism allows the same method to support both forward and backward navigation (and potentially larger jumps) depending on the sender’s tag value.
- Thread safety is not addressed; ensure this method is called from the main/UI thread consistent with most UI frameworks.
```