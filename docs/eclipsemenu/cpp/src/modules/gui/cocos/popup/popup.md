# create

# `Popup::create`

---

## Overview

`Popup::create` is a static factory method that constructs and initializes a `Popup` instance with a tabbed interface. Under the hood, it:

1. Allocates a new `Popup` object.
2. Calls `initAnchored` to set up the popup’s size (480×280 points), anchor point, and tabs.
3. On success, puts the object into the autorelease pool and returns it.
4. On failure, safely deletes the object and returns `nullptr`.

This method follows the typical Cocos2d-x memory-management pattern and ensures that callers receive a ready-to-use, autoreleased `Popup` or `nullptr` if initialization fails.

---

## Prototype

```cpp
static Popup* Popup::create(Tabs const& tabs);
```

---

## Parameters

| Name  | Type            | Description                                                                                     |
|-------|-----------------|-------------------------------------------------------------------------------------------------|
| tabs  | `Tabs const&`   | A collection of tabs (labels, callbacks, icons, etc.) that will be displayed in the popup.      |

- **Tabs Ownership Note**  
  Although the parameter is a `const&`, the implementation calls `std::move(tabs)` internally. This effectively transfers the contents of `tabs` into the popup. After calling this function, the original `tabs` object should be considered in a valid but unspecified state.

---

## Returns

| Return Type | Description                                                                                                              |
|-------------|--------------------------------------------------------------------------------------------------------------------------|
| `Popup*`    | Pointer to an autoreleased, fully initialized `Popup`.                                                                   |
| `nullptr`   | Returned if the `Popup` could not be initialized (e.g., `initAnchored` returned `false`).                                |

---

## Exceptions & Error Handling

| Condition                                                      | Behavior                                                                                               |
|----------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| Allocation failure (operator new)                              | May throw `std::bad_alloc` if memory cannot be allocated.                                              |
| `initAnchored` returns `false`                                 | The new `Popup` instance is deleted and the method returns `nullptr`.                                   |
| Any other exceptions thrown during initialization (e.g., inside `initAnchored`) | Will propagate out; the partially constructed `Popup` will not be deleted here (consider wrapping calls if needed). |

---

## Usage Examples

Below are two practical examples showing how to use `Popup::create` in a typical Cocos2d-x scene.

### Example 1: Simple Tabbed Popup

```cpp
#include "Popup.h"
#include "Tabs.h"

// Prepare a Tabs container
Tabs mainTabs;
mainTabs.addTab("Home", [](){
    CCLOG("Home tab selected");
});
mainTabs.addTab("Settings", [](){
    CCLOG("Settings tab selected");
});

// Create the Popup
Popup* popup = Popup::create(mainTabs);
if (popup) {
    // Position it in the center of the screen
    popup->setPosition(Director::getInstance()->getVisibleSize() / 2);
    // Add to the running scene (autorelease pool handles cleanup)
    Director::getInstance()->getRunningScene()->addChild(popup);
} else {
    CCLOG("Failed to create Popup");
}
```

### Example 2: Inline-Rvalue Tabs & Custom Scene Integration

```cpp
#include "Popup.h"
#include "Tabs.h"

auto myScene = MyCustomScene::create();
Director::getInstance()->replaceScene(myScene);

// Create and immediately move a temporary Tabs object
if (auto popup = Popup::create(Tabs{
        { "Tab A", [](){ CCLOG("A"); } },
        { "Tab B", [](){ CCLOG("B"); } },
    }))
{
    // Set a custom anchor & position for a different layout
    popup->setAnchorPoint(Vec2(0.5f, 1.0f));  // Top-center anchored
    popup->setPosition(Vec2(visibleSize.width * 0.5f, visibleSize.height - 20));
    myScene->addChild(popup);
} else {
    CCLOGERROR("Popup creation failed in Example 2");
}
```

---

## Notes & Implementation Details

- **Fixed Size & Anchoring**  
  The popup is hard-coded to 480×280 points and uses the default anchor point provided by `initAnchored`. If you need a different size or anchor, consider subclassing `Popup` or overloading `initAnchored`.
  
- **Autorelease Pool**  
  This method calls `autorelease()` on the returned object. Ensure you have an active autorelease pool (typical in Cocos2d-x apps) on the calling thread.
  
- **Move Semantics Quirk**  
  Despite taking `tabs` by `const&`, the implementation does `std::move(tabs)`. The caller’s original `tabs` instance should not be used afterward except to be destroyed or reassigned.
  
- **Thread Safety**  
  Like most Cocos2d-x UI calls, `Popup::create` is **not** thread-safe. Invoke it only on the main (render) thread.
  
- **Error Recovery**  
  If initialization fails (`initAnchored` returns `false`), the method cleans up and returns `nullptr`. Always check for a non-null return before using the popup.

---

By following the above documentation, you should have a clear understanding of how to instantiate and integrate a tabbed `Popup` into your Cocos2d-x application. Adjust tabs, positioning, and scene hierarchy as needed for your specific UI design.

# isAncestorOf

# `Popup::isAncestorOf`

Determines whether the current `Popup` instance is an ancestor of a given `CCNode` (i.e., whether the popup appears anywhere in the node’s parent chain).

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax](#syntax)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

In a scene graph or node hierarchy, a “parent” node can have children, grandchildren, etc.  
`Popup::isAncestorOf` traverses the parent pointers of a target node all the way to the root. If it encounters `this` popup during that traversal, it returns `true`. Otherwise, once it reaches the top (a `nullptr` parent), it returns `false`.

This method is useful for:

- Determining if a popup is currently in the ancestry chain of a given UI element or game object.
- Avoiding duplicate additions of the same popup in a node’s hierarchy.
- Ensuring that certain operations (animations, event handling, z‑ordering) only occur if the popup is indeed an ancestor.

---

## Syntax

```cpp
bool Popup::isAncestorOf(CCNode* node) const;
```

---

## Parameters

| Name   | Type       | Description                                                              |
|--------|------------|--------------------------------------------------------------------------|
| `node` | `CCNode*`  | Pointer to the node whose ancestry you want to check against this popup. |

---

## Return Value

| Type    | Description                                                                                             |
|---------|---------------------------------------------------------------------------------------------------------|
| `bool`  | - **`true`** if the `Popup` instance (`this`) is found in the parent chain of `node`. <br> - **`false`** otherwise (including the case where `node` is `nullptr`). |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- Passing a `nullptr` for `node` is safely handled and will result in `false` being returned.
- No runtime errors occur unless `node->getParent()` has side‑effects; in typical Cocos2d‑x usage `getParent()` simply returns a pointer or `nullptr`.

---

## Examples

### Example 1: Direct Parent Case

```cpp
// Assume we have a Popup instance and a child node
Popup* popup = Popup::create();
CCNode* child = CCNode::create();

// Add popup as parent of child
popup->addChild(child);

// Should be true: popup is the direct parent of child
bool directParentCheck = popup->isAncestorOf(child);
CCLOG("Is popup a direct parent? %s", directParentCheck ? "Yes" : "No");
// Output: "Is popup a direct parent? Yes"
```

### Example 2: Multi‑Level Hierarchy and Self‑Check

```cpp
// Create nodes
Popup* rootPopup   = Popup::create();
CCNode* midNode    = CCNode::create();
CCNode* leafNode   = CCNode::create();

// Build hierarchy: rootPopup -> midNode -> leafNode
rootPopup->addChild(midNode);
midNode->addChild(leafNode);

// 1. Check ancestor relationship through multiple levels
bool isAncestor = rootPopup->isAncestorOf(leafNode);
CCLOG("rootPopup is ancestor of leafNode? %s", isAncestor ? "Yes" : "No");
// Output: "rootPopup is ancestor of leafNode? Yes"

// 2. A popup is considered its own ancestor by definition in this method
bool selfCheck = rootPopup->isAncestorOf(rootPopup);
CCLOG("rootPopup is ancestor of itself? %s", selfCheck ? "Yes" : "No");
// Output: "rootPopup is ancestor of itself? Yes"

// 3. Unrelated node returns false
CCNode* unrelated = CCNode::create();
bool unrelatedCheck = rootPopup->isAncestorOf(unrelated);
CCLOG("rootPopup is ancestor of unrelated? %s", unrelatedCheck ? "Yes" : "No");
// Output: "rootPopup is ancestor of unrelated? No"
```

---

## Notes

- **Time Complexity**: O(_h_), where _h_ is the height (depth) of the node hierarchy. The method walks up the chain one parent at a time.
- **Iteration vs. Recursion**: Implemented with a simple `while` loop to avoid potential stack overflows in extremely deep hierarchies.
- **Self‑Inclusion**: Because the loop checks `if (node == this)`, calling `isAncestorOf(this)` immediately returns `true`. This behavior may be desirable for some use cases but should be documented in your API contract.
- **Thread Safety**: Not inherently thread‑safe; ensure node hierarchy modifications and ancestor checks are done on the same (typically main) thread.
- **Null Safety**: Passing `nullptr` for `node` is explicitly handled—no crash, just returns `false`.

---

## Implementation Reference

```cpp
bool Popup::isAncestorOf(CCNode* node) const {
    while (node) {
        if (node == this) return true;
        node = node->getParent();
    }
    return false;
}
```

---

*Document generated on [YYYY-MM-DD]*

# refreshPage

# `Popup::refreshPage()`

> **Namespace/Class:** `Popup`  
> **Signature:**  
> ```cpp
> void Popup::refreshPage() const;
> ```

---

## Overview

The `refreshPage` method updates the content of a popup window (or dialog) to reflect the currently selected tab in the application’s configuration. Internally, it:

1. Retrieves the list of available tabs from the global `Engine`.  
2. Reads the current tab index from the configuration (key: `"menu.current_tab"`, defaulting to `0` if unset).  
3. Checks that the index is within bounds.  
4. If valid, instructs the popup’s content menu to display the new tab; otherwise, it silently returns without side effects.

This is typically called whenever the UI needs to synchronize its displayed page with an external tab‐selection state.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | This method does not accept any arguments. |

---

## Returns

| Return Type | Description |
|:-----------:|:------------|
| `void`      | Does not return a value. On invalid tab index, it simply returns early without modifying the popup. |

---

## Exceptions / Error Handling

- **No exceptions thrown.**  
- **Bounds checking:** If the retrieved index is negative or exceeds the number of tabs, the method returns immediately.  
- **Preconditions:**  
  - `Engine::get().getTabs()` must return a valid container (e.g., `std::vector` or similar).  
  - `m_contentMenu` must be a properly initialized (non-null) pointer to a content‐menu handling object; otherwise, dereferencing it will lead to undefined behavior.

---

## Usage Examples

### Example 1: Simple refresh after changing the tab index

```cpp
#include "Popup.h"
#include "config.h"

// ... somewhere in your application logic:
config::set<int>("menu.current_tab", 2);   // Switch to tab #2
popup.refreshPage();                       // Popup now shows the content of tab index 2
```

### Example 2: Hooking into a user‐driven tab change event

```cpp
#include "Popup.h"
#include "EventLoop.h"

// Assume Popup popup; has already been initialized.

// Register an event handler for when the user clicks a “Next Tab” button:
EventLoop::on("nextTabClicked", [&popup]() {
    int current = config::get<int>("menu.current_tab", 0);
    config::set<int>("menu.current_tab", current + 1);
    popup.refreshPage();  // Automatically updates the popup’s display
});
```

---

## Notes

- **Const‑qualified:** Although marked `const`, this method mutates the UI by calling `m_contentMenu->setContent(...)`; it does not modify observable state of the `Popup` object itself.
- **Default index:** Uses `config::get<int>("menu.current_tab", 0)`—if no configuration exists, `0` is assumed.
- **Silent no‑op on invalid index:** Out‑of‑range indices (negative or ≥ number of tabs) result in an early return; no error is logged or thrown.
- **Dependency on `Engine` and `config`:**  
  - `Engine::get().getTabs()` must remain valid throughout the program’s lifetime.  
  - Configuration storage (`config::get`/`config::set`) must be thread‑safe if `refreshPage()` is invoked from multiple threads.
- **Performance:** This method performs in constant time (O(1)) for index validation and menu‐update call, assuming `setContent` is also O(1).
- **Threading consideration:** If your UI framework is single-threaded (e.g., most GUI toolkits), ensure `refreshPage()` is called from the main/UI thread to avoid race conditions.

---

*End of documentation for `Popup::refreshPage()`*

# setActiveTab

```markdown
# `Popup::setActiveTab`

---

## Overview

`Popup::setActiveTab` is a member function of the `Popup` class that changes the currently active tab in a popup UI. Given a zero‑based index, it validates the index against the number of available tabs. If the index is valid, it persists the new tab selection into the application configuration and updates the popup’s content menu to display the selected tab.

---

## Function Signature

```cpp
void Popup::setActiveTab(int idx) const;
```

---

## Parameters

| Name  | Type | Description                                                                                           |
| :---: | :---:| :----------------------------------------------------------------------------------------------------|
| `idx` | `int`| The zero‑based index of the tab to activate. Must be between 0 and `tabs.size() - 1`.                 |

---

## Return Value

| Type | Description                       |
| :--: | :-------------------------------- |
| `void` | This function does not return a value. |

---

## Behavior & Side Effects

- **Index Validation**  
  If `idx` is negative or greater than or equal to the number of tabs, the function does **nothing** (no-op).
- **Configuration Persistence**  
  On successful validation, the current tab index is written to the application configuration key `"menu.current_tab"`.  
- **UI Update**  
  After persisting the index, `m_contentMenu->setContent(tabs[idx])` is invoked to update the displayed content in the popup.

---

## Exceptions / Error Handling

This function does not throw exceptions. Instead of throwing, it silently returns without side effects when an invalid index is provided.

---

## Examples

### Example 1: Basic Tab Switch

```cpp
#include "Popup.h"

void openSettingsPopup() {
    Popup settingsPopup;
    
    // Show the settings popup, then switch to the second tab (index = 1).
    settingsPopup.show();
    settingsPopup.setActiveTab(1);
    
    // Now the content menu inside the popup will display the second tab's content.
}
```

### Example 2: Guarding Against Invalid Indices

```cpp
#include "Popup.h"
#include <iostream>

void trySwitchTab(Popup& popup, int desiredIdx) {
    // Attempt to switch to a tab index that may be out-of-range.
    popup.setActiveTab(desiredIdx);

    // Because setActiveTab does not throw, we can check the config to see what was set.
    int currentTab = config::get<int>("menu.current_tab", /*default=*/0);

    if (currentTab != desiredIdx) {
        std::cout << "Requested tab index " << desiredIdx 
                  << " is out of range. Staying on tab " 
                  << currentTab << ".\n";
    } else {
        std::cout << "Successfully switched to tab " << currentTab << ".\n";
    }
}
```

### Example 3: Restoring Previous Tab on Startup

```cpp
#include "Engine.h"
#include "Popup.h"

void showMainMenuPopup() {
    Popup mainMenu;
    
    // Read the last active tab from config (default to 0 if missing).
    int lastTab = config::get<int>("menu.current_tab", /*default=*/0);
    
    mainMenu.show();
    mainMenu.setActiveTab(lastTab);
}
```

---

## Notes

- **Thread Safety**  
  This function is not inherently thread‑safe. Ensure calls to `setActiveTab` are made on the UI thread (or with proper synchronization) if your application uses multiple threads.
- **Configuration Side‑Effect**  
  Persisting the tab index to `config::set("menu.current_tab", idx)` means that the new tab selection survives application restarts. If you need a transient tab switch (one that is not saved), consider managing the menu content directly instead of using this helper.
- **Lazy Tab Retrieval**  
  The function fetches the tab list via `Engine::get().getTabs()` on each call. If tab enumeration is expensive, you may cache the tab count or references in a higher-level class.

---

### See Also

- `Engine::getTabs()` – Retrieves the list of all available tabs.
- `config::set` / `config::get` – API for reading/writing persistent configuration.
- `ContentMenu::setContent` – Updates the displayed content of a menu widget.
```

# setup

```markdown
# `Popup::setup`

## Overview
Initializes and prepares a `Popup` instance with the provided tab configuration. This includes styling the window elements based on the current theme, positioning and sizing the primary layers, and creating the tab and content views that compose the popup interface. The function is typically called during popup creation to ensure all visual components adhere to the current UI theme and are ready to receive user input.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `tabs` | `Tabs const&` | A reference to a collection of tab definitions (`Tabs`). Each entry typically contains metadata and content providers for individual popup tabs. The function uses this list to populate the tab menu and the initial content view. It is assumed that `tabs` is not empty; otherwise, accessing `tabs[currentTab]` is invalid.

## Returns
| Type | Description |
| --- | --- |
| `bool` | Returns `true` upon successful setup of all popup components. (The current implementation always returns `true` after completing setup.)

## Exceptions / Errors
- Accessing `tabs[currentTab]` assumes `tabs` is non-empty. If `tabs` were empty, the behavior would be undefined (likely resulting in an out-of-range access). Callers should ensure `tabs` contains at least one entry before invoking `setup`.
- No explicit exceptions are thrown within this function, but underlying operations (such as sprite creation) could fail silently if assets are missing or memory is insufficient. In such cases, the popup may not render correctly.

## Examples

### Example 1: Creating a Popup for Tools
```cpp
Tabs toolTabs = {
    { "General", createGeneralTabContent() },
    { "Advanced", createAdvancedTabContent() }
};
auto toolPopup = Popup::create();
if (toolPopup->setup(toolTabs)) {
    toolPopup->show();
}
```
> Initializes a popup with two tabs ("General" and "Advanced"), respecting the current theme for borders, backgrounds, and tab styling.

### Example 2: Displaying Settings Panel
```cpp
Tabs settingsTabs = loadSettingsTabs(); // returns at least one tab
auto settingsPopup = Popup::create();
settingsPopup->setup(settingsTabs);
settingsPopup->setCloseAction([](){ saveSettings(); });
settingsPopup->show();
```
> Sets up a settings dialog popup, ensuring the active tab persists from configuration and the appropriate content view is visible.

## Notes
- **Theme Integration**: The setup routine heavily relies on `ThemeManager` to apply theming (border size/color, title background, general background). If the theme changes, `setup` should be rerun or additional update logic should be provided.
- **Layout Details**: Several sprite layers (`bgBehind`, `m_bgSprite`, `m_contentBG`, `bgTab`) are stacked and sized relative to `m_mainLayer`. The function explicitly sets anchor points, positions, and colors to create a consistent popup frame.
- **Tab Selection Persistence**: The current tab index is read from configuration (`config::get<int>("menu.current_tab", 0)`) and clamped to the available range. The chosen tab is activated after `TabMenu::create`, and the corresponding `ContentView` is initialized with the selected tab.
- **Content and Tab View Placement**: Content and tab menus share positioning (e.g., `125.f, 270.f` for the content area). Custom TAB sizes or popup scales may require updates to these hard-coded values.
- **Child Hierarchy**: Sprite nodes are added using `addChildAtPosition` with anchors (e.g., `geode::Anchor::Center`) to maintain consistent ordering and layering.
- **Assumed Lifetime**: The function assumes `m_mainLayer`, `m_buttonMenu`, `m_closeBtn`, and other member widgets are already initialized before `setup` is invoked.