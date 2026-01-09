# create

# `TabButton::create`

Creates and initializes a new `TabButton` instance with the specified label and size. If initialization succeeds, the button is returned (and scheduled for automatic memory management via Cocos2d-x’s reference counting). If initialization fails, this method cleans up and returns `nullptr`.

---

## Overview

The static `create` method is the recommended way to instantiate a `TabButton`. Internally, it allocates a fresh `TabButton`, attempts to initialize it with the provided name and size, and—on success—calls `autorelease()` so that Cocos2d-x’s memory management will handle its lifetime. If initialization fails, the method deletes the newly allocated object and returns `nullptr`.

---

## Function Signature

```cpp
static TabButton* create(std::string_view name,
                         cocos2d::CCSize const& size);
```

---

## Parameters

| Parameter                  | Type                                    | Description                                                                                         |
| :------------------------- | :-------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `name`                     | `std::string_view`                      | The text label to display on the tab button.                                                         |
| `size`                     | `const cocos2d::CCSize&`                | The desired size (width × height) of the tab button in points (Cocos2d coordinate system).          |

---

## Return Value

| Type           | Description                                                                                          |
| :------------- | :--------------------------------------------------------------------------------------------------- |
| `TabButton*`   | A pointer to a newly created and initialized `TabButton` object, or `nullptr` if initialization failed. |

---

## Errors & Exceptions

This method does **not** throw exceptions. Instead, it uses the following error-indication pattern:

- Returns a valid, autoreleased `TabButton*` on success.
- Returns `nullptr` on failure (e.g., if the internal `init(name, size)` call fails).

Ensure you always check the returned pointer before using it to avoid dereferencing `nullptr`.

---

## Examples

### Example 1: Basic Usage in a Scene

```cpp
#include "TabButton.h"
#include "cocos2d.h"

using namespace cocos2d;

class MyLayer : public Layer {
public:
    virtual bool init() override {
        // Create a tab button labeled "Home" with size 100×40 points
        TabButton* homeTab = TabButton::create("Home", CCSize(100, 40));
        if (!homeTab) {
            CCLOGERROR("Failed to create Home tab button");
            return false;
        }

        // Position and add to the layer
        homeTab->setPosition(Vec2(50, Director::getInstance()->getVisibleSize().height - 50));
        this->addChild(homeTab);
        return true;
    }

    CREATE_FUNC(MyLayer);
};
```

### Example 2: Creating Multiple Tabs in a Row

```cpp
#include "TabButton.h"
#include "cocos2d.h"

using namespace cocos2d;

void createTabRow(Layer* parent, const std::vector<std::string>& labels) {
    const float tabWidth  = 120.0f;
    const float tabHeight = 48.0f;
    const float spacing   = 10.0f;
    Vec2 startPos(20, 400);

    for (size_t i = 0; i < labels.size(); ++i) {
        auto tab = TabButton::create(labels[i], CCSize(tabWidth, tabHeight));
        if (!tab) {
            CCLOGWARN("Skipping tab '%s' (initialization failed)", labels[i].c_str());
            continue;
        }
        tab->setPosition(startPos + Vec2((tabWidth + spacing) * i, 0));
        parent->addChild(tab);
    }
}

// Usage in some layer or scene:
// createTabRow(this, {"Home", "Profile", "Settings", "About"});
```

---

## Notes

- **Memory Management**:  
  The returned `TabButton*` is autoreleased. You do **not** need to call `release()` manually unless you explicitly call `retain()`. Cocos2d-x’s autorelease pool will clean it up at the end of the current frame.
- **Initialization**:  
  The real work happens in `TabButton::init(std::string_view, CCSize const&)`. If you extend `TabButton`, ensure your overridden `init` calls the base class’s `init` and properly sets up labels, sprites, and touch/selector callbacks.
- **Threading**:  
  As with all Cocos2d-x UI objects, creation and manipulation of `TabButton` instances must happen on the main (render) thread.
- **Customization**:  
  After creation, you can adjust fonts, colors, or add icons by calling other member functions (e.g., `setTitleFontName()`, `setTitleColor()`, or subclassing for custom rendering).
- **Error Logging**:  
  It’s good practice to log failures (e.g., missing resources or invalid size) inside your `init` method to aid debugging.

---

*End of documentation*

# create

# `TabMenu::create`

A factory method that constructs, initializes, and returns a new `TabMenu` instance configured with a set of tabs and a callback function. If initialization fails, the method cleans up and returns `nullptr`.

---

## Overview

`TabMenu::create` is the preferred way to instantiate a `TabMenu`. It performs three steps:

1. **Allocation** — allocates a new `TabMenu` on the heap.  
2. **Initialization** — calls `init(tabs, callback)` to configure the menu.  
3. **Memory Management** — if initialization succeeds, the instance is placed into the autorelease pool; otherwise, it is deleted and `nullptr` is returned.

This pattern follows the common “create/init” approach in Cocos2d‑x and similar frameworks to simplify object lifetime management.

---

## Function Signature

```cpp
static TabMenu* create(
    Tabs const& tabs,
    Function<void(int)>&& callback
);
```

---

## Parameters

| Name      | Type                                | Description                                                                                   |
|:----------|:------------------------------------|:----------------------------------------------------------------------------------------------|
| `tabs`    | `Tabs const&`                       | A constant reference to your collection of tabs (e.g., vector of strings or `TabInfo` objects). Each entry describes one tab’s label, icon, etc. |
| `callback`| `Function<void(int)>&&`             | A movable/functor callback invoked when the user selects a tab. The integer parameter is the zero-based index of the selected tab.    |

---

## Return Value

```cpp
TabMenu*
```

- **Non-nullptr:** A pointer to the newly created and autoreleased `TabMenu` object (when initialization succeeds).
- **nullptr:** Indicates that `init(tabs, callback)` failed (e.g., invalid arguments, resource loading error).

---

## Exceptions & Error Handling

| Condition                           | Behavior                                   |
|:------------------------------------|:-------------------------------------------|
| `new TabMenu()` memory allocation fails | Throws `std::bad_alloc` (propagated).      |
| `init(tabs, std::move(callback))` returns `false` | Returns `nullptr` (no exception thrown).   |
| Moving or copying the callback fails (e.g., inside `Function<…>`) | May propagate exception from underlying functor or allocator. |

---

## Usage Examples

### Example 1: Simple String Tabs

```cpp
#include "TabMenu.h"

// Prepare a list of tab labels.
Tabs labels = { "Home", "Profile", "Settings" };

// Create the TabMenu with a simple callback that logs the selected index.
auto menu = TabMenu::create(
    labels,
    [](int selectedIndex) {
        CCLOG("User selected tab at index: %d", selectedIndex);
    }
);

if (menu) {
    // Position and add to scene graph (Cocos2d-x style).
    menu->setPosition(Vec2(100, 50));
    this->addChild(menu);
} else {
    CCLOGERROR("Failed to create TabMenu");
}
```

### Example 2: Structured Tabs and External State Capture

```cpp
#include "TabMenu.h"

struct TabInfo {
    std::string title;
    std::string iconPath;
};

Tabs tabInfos = {
    { "Inventory",  "icons/inventory.png" },
    { "Quests",     "icons/quests.png"    },
    { "Achievements","icons/achievements.png" }
};

int currentTab = 0;

auto menu = TabMenu::create(
    tabInfos,
    [&currentTab](int index) mutable {
        currentTab = index;
        // Update UI or game logic based on new tab selection.
        updateGameUIForTab(currentTab);
    }
);

if (menu) {
    menu->setPosition(Vec2(50, 300));
    this->addChild(menu);
}
```

---

## Notes

- **Autorelease Pool**:  
  The returned `TabMenu*` is autoreleased. In Cocos2d‑x, this means it will be released at the end of the current frame. If you need to keep it around, call `menu->retain()` or add it directly to a node (which also retains it).

- **Move Semantics for Callback**:  
  The callback parameter is accepted as an rvalue reference (`&&`) and forwarded via `std::move`. This avoids unnecessary copies when you pass a lambda or `std::function` temporary.

- **Threading**:  
  UI objects such as `TabMenu` should be created and manipulated on the main (UI) thread to avoid race conditions and rendering issues.

- **Initialization Contract**:  
  The `init(...)` method should validate the `tabs` collection (e.g., non-empty, valid icons) and return `false` on failure. In that case, `create` ensures no memory leak by deleting the uninitialized instance.

---

> **See Also:**  
> - `TabMenu::init(Tabs const&, Function<void(int)>&&)`  
> - Cocos2d‑x memory management: [Autorelease Pool](https://docs.cocos2d-x.org/)  
> - `std::function`, move semantics in C++.

# getTabIcon

```markdown
# `getTabIcon`

## Overview
`getTabIcon` provides a convenient way to retrieve the icon associated with a given tab identifier. Internally, it maps well-known tab names to their corresponding sprite frame names and creates a `cocos2d::CCSprite` from the mapped sprite. This helper simplifies the process of obtaining tab icons without manually handling sprite frame lookups.

## Parameters

| Name  | Type                 | Description |
|-------|----------------------|-------------|
| `name` | `std::string_view`   | The identifier of the tab whose icon should be retrieved (e.g., `"tab.global"` or `"tab.player"`). This function looks up the identifier in a static map of supported icons. |

## Returns
- **Type**: `cocos2d::CCSprite*`
- **Description**: Returns a newly created `CCSprite` using the sprite frame name associated with the provided tab identifier. If the identifier is not found in the map, the function returns `nullptr`.

## Exceptions / Errors
- This function does not throw exceptions directly. However, it implicitly relies on the successful creation of the sprite through `cocos2d::CCSprite::createWithSpriteFrameName`. Failure to find the sprite frame (e.g., sprite sheets not loaded) would result in `nullptr` being returned by that call, and `getTabIcon` would propagate that `nullptr`.

## Examples

### Example 1: Retrieving a Global Tab Icon
```cpp
auto globalIcon = getTabIcon("tab.global");
if (globalIcon) {
    globalIcon->setPosition(visibleSize / 2);
    this->addChild(globalIcon);
} else {
    CCLOG("Global tab icon not found.");
}
```

### Example 2: Handling Missing Icons Gracefully
```cpp
std::string_view tabName = "tab.unknown";
auto icon = getTabIcon(tabName);
if (!icon) {
    CCLOG("Tab icon for '%s' is unavailable. Using fallback sprite.", tabName.data());
    icon = cocos2d::CCSprite::createWithSpriteFrameName("tab_default.png"_spr);
}
```

## Notes
- The icon lookup map is declared as a `static const std::unordered_map<std::string_view, char const*>`, ensuring fast, read-only access and automatic lifetime management.
- Sprite names are stored as sprite frame references (e.g., `"tab_global.png"_spr`), assuming the project uses a macro or literal operator that resolves to the proper sprite frame name.
- This helper expects that the relevant sprite frames have already been loaded into the sprite cache (e.g., via a sprite sheet plist). If the sprite frames are missing, the function will return `nullptr`.
- Since the map uses `std::string_view`, ensure that the provided `name` parameter outlives any usage if it refers to temporary data (although the function only uses it within the call).
```

# init

# `TabButton::init`

## Overview
Initializes a `TabButton` instance by configuring its visual appearance and layout based on a tab identifier and desired size. This method sets up the node hierarchy, applies consistent scaling, determines an optional icon, positions all child elements, and prepares the button for display within a tabbed interface.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `name` | `std::string_view` | Identifier of the tab, used for generating a unique node ID and optionally retrieving an associated icon (`getTabIcon`). |
| `size` | `cocos2d::CCSize` | Desired width and height of the tab button. This value governs the background sprite’s content size and is used to size the control appropriately. |

## Returns
- **Type**: `bool`
- **Description**: Returns `true` if the initialization succeeds (i.e., the base `CCNode` initialization succeeds and the button is configured). Returns `false` if `CCNode::init()` fails, indicating that the button could not be initialized.

## Exceptions / Errors
- This function does not throw exceptions directly.
- Initialization fails (returns `false`) if `CCNode::init()` returns `false`, which indicates that the underlying cocos2d node could not be set up.
- `getTabIcon(name)` may return `nullptr` if the provided tab identifier does not have a registered icon or if required sprite frames are missing; this is handled gracefully by simply omitting the icon.

## Examples

### Example 1: Creating a Standard Tab Button
```cpp
auto tabButton = TabButton::create();
if (tabButton && tabButton->init("tab.global", {120.f, 40.f})) {
    tabButton->setPosition({100.f, 200.f});
    this->addChild(tabButton);
}
```

### Example 2: Initializing a Tab Without an Icon
```cpp
auto size = cocos2d::CCSize{140.f, 50.f};
auto button = TabButton::create();
if (button && button->init("tab.custom", size)) {
    // Even if "tab.custom" has no icon mapping, the label and background are created.
    scene->addChild(button);
}
```

## Notes
- After successful initialization, the button’s scale is set to `0.9f` to match the UI design.
- The node is assigned an ID using `fmt::format`, which includes the tab name; this aids in debugging and accessibility.
- If `getTabIcon(name)` returns a valid sprite, it is scaled to `0.6f`, placed slightly inset from the left (`{15.f, 0.f}`), and given a higher Z-order to ensure it renders above the background.
- The text label is created via `TranslatedLabel::create(name)` and its width is constrained based on whether an icon is present (`75` width when an icon exists, otherwise `100`). This prevents text overflow while allowing long translations.
- The background uses a `CCScale9Sprite` with a base slice of `square02b_001.png`, sized to the requested width and height plus an 8-pixel padding, and scaled vertically (`setScaleY(0.75f)`) for the desired button shape.
- Children (background, label, icon) are positioned using `addChildAtPosition` with anchors (`Center`, `Left`) to maintain consistent layout regardless of the button’s size.
- The method assumes that any required sprite frames (e.g., for icons or the nine-slice background) are preloaded into the sprite cache; missing resources may result in missing visuals but not runtime errors.

# init

# `TabMenu::init`

```cpp
bool TabMenu::init(Tabs const& tabs, Function<void(int)>&& callback);
```

---

## Overview

Initializes a `TabMenu` instance by creating up/down arrow buttons and a series of page‐tab buttons based on the provided list of tabs. The function:

1. Calls the base `CCMenu::init()` and aborts on failure.
2. Configures arrow sprites (previous/next) using the current theme’s checkmark color.
3. Creates a `CCMenuItemSpriteExtra` for each `Tab`, tagging them sequentially.
4. Hides all tab buttons and reserves space for them internally.
5. Regenerates the visible tabs via `regenTabs()`.
6. Sets up a vertical axis layout (`AxisLayout`) for pagination.
7. Selects the first tab (index `0`) as the active tab.

---

## Parameters

| Name       | Type                              | Description                                                                                      |
|:-----------|:----------------------------------|:-------------------------------------------------------------------------------------------------|
| `tabs`     | `Tabs const&`                     | A container of `Tab` objects. Each `Tab` must expose a title via `getTitle()`.                   |
| `callback` | `Function<void(int)>&&`           | A move-only callback invoked when a tab is selected or navigated. The callback receives the 0‑based index of the chosen tab. |

---

## Return Value

| Type   | Description                                                                                 |
|:-------|:--------------------------------------------------------------------------------------------|
| `bool` | `true` if initialization succeeds; `false` if the underlying `CCMenu::init()` call fails. |

---

## Errors / Exceptions

- **No exceptions thrown.**  
- The only failure mode is a `false` return value when `CCMenu::init()` cannot complete.

---

## Examples

### Example 1 – Basic Usage with Lambda Callback

```cpp
#include "TabMenu.hpp"
#include "Tab.hpp"

// Prepare a simple list of tabs
std::vector<Tab> tabs = {
    Tab("Home"),
    Tab("Settings"),
    Tab("Profile")
};

// Instantiate and initialize TabMenu
auto menu = new TabMenu();
if (menu->init(tabs, [](int index) {
    CCLOG("Selected tab index: %d", index);
})) {
    menu->setPosition({ 200.0f, 300.0f });
    menu->setScale(1.2f);
    this->addChild(menu);
} else {
    delete menu;  // Initialization failed
}
```

### Example 2 – Capturing External State

```cpp
#include "TabMenu.hpp"
#include "Tab.hpp"

class MyScene : public cocos2d::CCLayer {
public:
    void setupTabs() {
        std::vector<Tab> gameTabs = {
            Tab("Play"),
            Tab("Scores"),
            Tab("Options"),
            Tab("Quit")
        };

        // Capture 'this' to call a member function when tab changes
        auto changeCallback = [this](int idx) {
            this->onGameTabChanged(idx);
        };

        auto tabMenu = new TabMenu();
        if (tabMenu->init(gameTabs, std::move(changeCallback))) {
            tabMenu->setPosition({ visibleSize.width * 0.5f, visibleSize.height * 0.5f });
            this->addChild(tabMenu);
        } else {
            delete tabMenu;
        }
    }

    void onGameTabChanged(int index) {
        // Handle page switch logic here
    }
};
```

---

## Notes & Implementation Details

- **Theme‐driven arrows**  
  Uses `ThemeManager::get()->getCheckboxCheckmarkColor()` to tint up/down arrow sprites (`edit_upBtn_001.png` / `edit_downBtn_001.png`).
  
- **Arrow Tags**  
  - Up/Previous arrow tagged `-1`  
  - Down/Next arrow tagged `+1`  
  Both invoke `TabMenu::onArrowButton()` to shift the page window.

- **Tab Buttons**  
  - Created via `TabButton::create(title, {width, height})`.  
  - Wrapped in `CCMenuItemSpriteExtra` with tag `0, 1, 2, …`.  
  - Initially hidden (`setVisible(false)`); visibility managed by `regenTabs()`.

- **Layout**  
  - A vertical (`Column`) `geode::AxisLayout` is used with:
    - `autoScale(false)`
    - reversed axis order (`setAxisReverse(true)`)
    - fixed content height (`260.f`)
    - gap between items (`0.5f`)
    - end‐aligned primary axis and start‐aligned cross axis
  - The node’s anchor point is centered (`{0.5f, 0.5f}`).

- **Default Active Tab**  
  After layout setup, `setActiveTab(0)` is called so the first tab appears selected on presentation.

- **Failure Handling**  
  Only the base `CCMenu::init()` failure is detected; no other internal errors are propagated.

---

### See Also

- `TabMenu::onArrowButton`
- `TabMenu::onPageButton`
- `TabMenu::regenTabs`
- `TabMenu::setActiveTab`
- `TabButton::create`  
- `geode::AxisLayout`
- `ThemeManager`

# onArrowButton

```markdown
# `TabMenu::onArrowButton`

---

## Overview

`onArrowButton` is an event handler method in the `TabMenu` class that responds to left/right arrow button clicks (or taps) in a tabbed menu UI. It reads the button’s tag to determine the direction and magnitude of page navigation, updates the current page index accordingly, and then regenerates (refreshes) the visible tab buttons.

---

## Prototype

```cpp
void TabMenu::onArrowButton(CCObject* sender);
```

---

## Parameters

| Name     | Type         | Description                                                                                 |
|:---------|:-------------|:--------------------------------------------------------------------------------------------|
| `sender` | `CCObject*`  | A pointer to the arrow button object that triggered the event. The button’s tag encodes the page offset (`+1` for next page, `-1` for previous page, etc.). |

---

## Returns

| Type   | Description                         |
|:-------|:------------------------------------|
| `void` | This method does not return a value. |

---

## Exceptions / Errors

- **Null Pointer Dereference**  
  If `sender` is a null pointer, calling `sender->getTag()` will lead to undefined behavior.  
- **Out‑of‑Range Page Index**  
  If the computed `m_currentPage` goes below 0 or above the maximum page count, the class should clamp or handle it appropriately inside `regenTabs()` (see Notes).  
- **Invalid Tag Value**  
  If the button tag is not an integer offset (e.g., 0 or too large), the UI may jump by an unexpected number of pages. It’s recommended to restrict tags to `-1`, `+1` (or other documented offsets).

---

## Examples

### Example 1: Hooking Up the Left/Right Arrow Buttons

```cpp
// In TabMenu initialization (e.g., constructor or init())
auto leftButton = CCMenuItemImage::create("arrow_left.png", "arrow_left_selected.png");
leftButton->setTag(-1);  // Move one page backward
leftButton->setTarget(this, menu_selector(TabMenu::onArrowButton));

auto rightButton = CCMenuItemImage::create("arrow_right.png", "arrow_right_selected.png");
rightButton->setTag(+1); // Move one page forward
rightButton->setTarget(this, menu_selector(TabMenu::onArrowButton));

auto menu = CCMenu::create(leftButton, rightButton, nullptr);
menu->alignItemsHorizontallyWithPadding(20.0f);
this->addChild(menu);
```

### Example 2: Customizing Page Jump Size

```cpp
// Jump by two pages at a time (e.g., "fast-forward" button)
auto fastForward = CCMenuItemImage::create("fast_forward.png", "fast_forward_selected.png");
fastForward->setTag(+2); // Skip two pages forward
fastForward->setTarget(this, menu_selector(TabMenu::onArrowButton));

this->addChild(fastForward);
```

---

## Notes

1. **Internal Page Management**  
   - `m_currentPage` is an integer member that tracks which tab page is currently displayed.  
   - After updating `m_currentPage`, `regenTabs()` is called to rebuild or refresh the tab items visible to the user.

2. **Bounds Checking**  
   - It is advisable to clamp `m_currentPage` within valid bounds (`0` to `m_maxPages - 1`) either before or inside `regenTabs()`.  
   - Example clamping inside `regenTabs()`:
     ```cpp
     m_currentPage = std::max(0, std::min(m_currentPage, m_maxPages - 1));
     ```
3. **Thread Safety**  
   - This method is expected to be called on the main/game UI thread. Calling it from other threads may cause race conditions when modifying UI elements.

4. **Extensibility**  
   - You can extend the button-tag mechanism to support arbitrary jumps (e.g., next 5 pages, go to first/last page) by assigning different integer tags and handling them in `onArrowButton`.

---

*End of documentation for `TabMenu::onArrowButton`.*
```

# onPageButton

# `TabMenu::onPageButton`

---

## Overview

`onPageButton` is an event‑handler method in the `TabMenu` class. It is invoked when the user taps or clicks one of the page‑navigation buttons. The function:

1. Retrieves the integer tag (page index) from the sender object.
2. Updates the active tab/page to match that index.
3. Calls a user‑supplied callback with the new page index.
4. Sets an internal flag to record that at least one tab activation has occurred.

---

## Syntax

```cpp
void TabMenu::onPageButton(CCObject* sender);
```

---

## Parameters

| Name     | Type         | Description                                                                 |
|:--------:|:------------:|:----------------------------------------------------------------------------|
| `sender` | `CCObject*`  | Pointer to the control or node that dispatched the event. Must implement a `getTag()` method that returns an integer. The tag represents the target page index. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

While `onPageButton` itself does not explicitly throw C++ exceptions, you should be aware of the following error conditions and undefined behaviors:

| Condition                     | Behavior / Risk                                                        |
|:------------------------------|:-----------------------------------------------------------------------|
| `sender == nullptr`           | Attempting `sender->getTag()` will dereference a null pointer → crash. |
| `sender` without `getTag()`   | If the runtime type of `sender` does not implement `getTag()`, behavior is undefined. |
| `m_callback` not initialized  | Calling `m_callback(tag)` when no callback is bound may lead to a crash or no‑op, depending on your implementation. |

---

## Examples

### Example 1: Hooking up a CCMenuItem as a page button

```cpp
// Create a menu item and assign it a unique tag (page index).
auto pageButton = CCMenuItemImage::create(
    "tab_normal.png",
    "tab_selected.png",
    this,
    menu_selector(TabMenu::onPageButton)
);
pageButton->setTag(2);  // Index for the third page

// Add the button to a CCMenu (or your custom container).
auto menu = CCMenu::create(pageButton, nullptr);
menu->setPosition({ 100, 50 });
this->addChild(menu);

// Assuming 'this' is a TabMenu-derived class or has access to TabMenu instance.
```

### Example 2: Programmatically simulating a page‑switch event

```cpp
// Suppose you have a TabMenu instance:
TabMenu* tabMenu = TabMenu::create();

// Set up a callback to respond to page changes.
tabMenu->setCallback([](int pageIndex) {
    CCLOG("Switched to page %d", pageIndex);
});

// Create a dummy sender to simulate a button with tag = 1.
class DummySender : public CCObject {
public:
    DummySender(int t) : tag(t) {}
    int getTag() const { return tag; }
private:
    int tag;
};

DummySender* fakeSender = new DummySender(1);

// Invoke the handler as if the user tapped the button.
tabMenu->onPageButton(fakeSender);

// Cleanup
fakeSender->release();
```

---

## Notes

- **Callback Requirement**  
  Before using `onPageButton`, ensure that `m_callback` is set to a valid function or functor (e.g., via `TabMenu::setCallback`). Otherwise, calling `m_callback(tag)` may crash.

- **Internal State Flag**  
  The member variable `m_hasActivatedTab` is set to `true` after the first invocation. This flag can be used internally (or exposed) to detect whether the user has ever switched tabs.

- **Design Consideration**  
  The comment `// this is so dumb` suggests that the original author intended to revisit this logic. You may want to refactor the flag handling or merge it with `m_activeTab` tracking for clarity.

- **Thread Safety**  
  This method is not thread‑safe. Ensure that all UI events and state changes occur on the main/UI thread of your application.

- **Extensibility**  
  If you need more advanced behavior (e.g., animation, validation before switching), consider overriding `onPageButton` in a subclass or intercepting the callback with your custom logic.

---

*End of documentation for `TabMenu::onPageButton`*

# regenTabs

```markdown
# `TabMenu::regenTabs`

```cpp
void TabMenu::regenTabs();
```

---

## Overview

`regenTabs` recalculates and refreshes the set of visible tab items in a `TabMenu`. It performs the following steps in order:

1. **Hide all tabs** — reset their content height and visibility.  
2. **Paginate** — select a contiguous subset of `m_tabs` based on the current page (`m_currentPage`) and a fixed page size (9 tabs per page).  
3. **Toggle navigation arrows** — show or hide the up/down arrows depending on whether there are additional pages before or after the current one.  
4. **Reveal the current page’s tabs** — set their content height and make them visible.  
5. **Re-layout** — invoke `updateLayout()` to reposition items on screen.

---

## Signature

| Component     | Definition                    |
| ------------- | ----------------------------- |
| **Return Type** | `void`                        |
| **Name**        | `TabMenu::regenTabs`          |
| **Parameters**  | _None_                        |

---

## Return Value

This method does not return a value. It updates the internal state and UI of the `TabMenu` instance.

---

## Exceptions / Errors

`regenTabs()` does **not** explicitly throw exceptions. However, to avoid undefined behavior, you should ensure:

- **Valid page index**  
  `m_currentPage` is in the range  
  ```
  0 <= m_currentPage <= floor((m_tabs.size() - 1) / pageSize)
  ```
  where `pageSize == 9`.
- **Valid tab pointers**  
  All elements in `m_tabs` must be valid (non‑null) pointers to `CCMenuItemSpriteExtra` objects.

---

## Members Affected

- **`m_tabs`** (`std::vector<CCMenuItemSpriteExtra*>`)  
- **`m_currentPage`** (`int`)  
- **`m_upArrow`**, **`m_downArrow`** (`CCNode*` or `CCMenuItemSpriteExtra*`)  
- **`updateLayout()`** (re-layout call)

---

## Examples

### 1. Initialize and Display the First Page

```cpp
// 'tabMenu' is a pointer (or reference) to an existing TabMenu instance.
tabMenu->m_currentPage = 0;   // Always start on page 0 (first page)
tabMenu->regenTabs();         // Hide all tabs, show tabs [0..8], update arrows & layout
```

### 2. Navigate to the Next Page

```cpp
// Within an arrow‑click handler or similar callback
void MyLayer::onDownArrowClicked() {
    constexpr int pageSize = 9;
    int maxPage = (static_cast<int>(tabMenu->m_tabs.size()) - 1) / pageSize;
    if (tabMenu->m_currentPage < maxPage) {
        ++tabMenu->m_currentPage;  // Step forward one page
        tabMenu->regenTabs();       // Refresh the visible tabs and arrows
    }
}
```

### 3. Add New Tabs at Runtime

```cpp
// Dynamically create and add a new tab item
auto newTab = CCMenuItemSpriteExtra::create(...);
tabMenu->m_tabs.push_back(newTab);

// Jump to the last page to show the newly added tab
tabMenu->m_currentPage = (tabMenu->m_tabs.size() - 1) / 9;
tabMenu->regenTabs();  // Updates display to include the new tab
```

---

## Notes & Implementation Details

- **Fixed Page Size**  
  The constant `amount = 9` defines how many tabs appear per page. To change the page size, modify this `constexpr int amount` within `regenTabs()`.
- **Pagination Utility**  
  Uses `utils::gradualPaginate<CCMenuItemSpriteExtra*>(m_tabs, amount, m_currentPage)` to slice out the correct segment of `m_tabs` for the current page.
- **Arrow Visibility Logic**  
  ```cpp
  m_upArrow->setVisible(m_currentPage != 0 && m_tabs.size() > amount);
  m_downArrow->setVisible(
      m_tabs.size() > amount &&
      m_currentPage < (static_cast<int>(m_tabs.size()) - amount)
  );
  ```
- **Content Height**  
  - Hidden tabs: `setContentHeight(0.f)`
  - Visible tabs: `setContentHeight(28.f)`
- **Layout Refresh**  
  Calling `updateLayout()` at the end ensures the tab menu re–calculates positions, paddings, and overall sizing.
- **Complexity**  
  - Two full passes over `m_tabs` (to hide all, then to show the current page) plus the cost of `gradualPaginate` → **O(n)**, where *n* = `m_tabs.size()`.
- **Thread Safety**  
  Not thread‑safe. Must be called on the main/UI thread where the menu is rendered.

---

## See Also

- [`TabMenu::updateLayout()`](#)  
- `utils::gradualPaginate<T>(...)`  
```cpp
template <typename T>
std::vector<T> gradualPaginate(
    const std::vector<T>& items,
    int itemsPerPage,
    int pageIndex
);
```
```

**End of Documentation**  
```


# setActiveTab

# `TabMenu::setActiveTab`

---

## Overview

The `setActiveTab` method updates the currently active tab in a `TabMenu`. It performs the following operations:

1. **Validates** the requested tab index.
2. **Updates** the internal active-tab index (`m_activeTab`).
3. **Adjusts** the visible page (`m_currentPage`) when the active tab is beyond the first 8 tabs.
4. **Enables/Disables** tab buttons and updates their visual state to reflect which tab is active.

This ensures that only the newly selected tab is interactive and visually highlighted, while all other tabs are disabled.

---

## Syntax

```cpp
void TabMenu::setActiveTab(int idx);
```

---

## Parameters

| Name | Type | Description |
|:----:|:-----|:------------|
| `idx` | `int` | The zero-based index of the tab to activate. |

---

## Returns

```cpp
void
```

This function does **not** return a value. If the provided index is out of range, it returns early without modifying the menu.

---

## Exceptions / Errors

- **No exceptions thrown.**  
- **Out-of-range index**: If `idx < 0` or `idx >= m_tabs.size()`, the method exits immediately, leaving the current state unchanged.

---

## Examples

### Example 1: Basic Usage

Activate the third tab (index 2) in a menu that already has tabs added.

```cpp
#include "TabMenu.h"

// ... (setup UI, add tabs to menu, etc.)

TabMenu menu;
// Assume menu.addTab(...) has been called 5 times to populate m_tabs.
menu.setActiveTab(2);  // Activates the tab at index 2.
```

### Example 2: Handling Large Tab Sets

When you have more than 8 tabs, activating a tab beyond the 8th adjusts the page offset so that the active tab remains visible.

```cpp
#include "TabMenu.h"

// Create menu and add 12 tabs
TabMenu menu;
for (int i = 0; i < 12; ++i) {
    menu.addTab(createTab("Tab " + std::to_string(i + 1)));
}

// Activate the 10th tab (index 9).
// Since index 9 > 8, m_currentPage will be set to max(0, 9 - 8) = 1.
menu.setActiveTab(9);
```

---

## Notes

- **Index Validation**  
  The first `if` guard (`idx < 0 || idx >= m_tabs.size()`) ensures that invalid indices are ignored.

- **Paging Logic**  
  If the newly active tab index (`m_activeTab`) exceeds 8, the code recalculates `m_currentPage` as:
  ```cpp
  m_currentPage = std::max(0, m_activeTab - 8);
  ```
  This scrolls the tab view so that the active tab is within the visible range (assuming 8 tabs are visible per page).

- **Enabling/Disabling Tabs**  
  In the loop:
  ```cpp
  bool active = (i == idx);
  auto tab = m_tabs[i];
  tab->setEnabled(!active);
  ```
  - The active tab is **disabled** for further clicks (`setEnabled(false)`) to prevent redundant re-selection.
  - All other tabs are **enabled** (`setEnabled(true)`).

- **Updating Visual State**  
  Each tab is expected to have a child `TabButton` node at index 0. The code retrieves it and updates its visual “state”:
  ```cpp
  auto spr = static_cast<TabButton*>(tab->getChildren()->objectAtIndex(0));
  spr->setState(active);
  ```
  - `spr->setState(true)` marks the button as visually active.
  - `spr->setState(false)` marks it as inactive.

- **Thread Safety & UI Context**  
  This method should be called from the main/UI thread to safely modify UI components. It is **not** thread-safe.

- **Performance Considerations**  
  - The loop iterates over all tabs (`O(n)` complexity). For very large tab counts, consider optimizing or limiting the number of simultaneous tabs.

---

*End of Documentation*

# setState

## Overview
`TabButton::setState` updates the visual appearance of a tab button to reflect whether it is active or inactive. It fetches the appropriate foreground and background colors from the global `ThemeManager` and applies them to the button’s background sprite, label, and optional icon. This keeps the tab consistent with the current UI theme and clearly communicates the button’s state to the user.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `active` | `bool` | Indicates whether the button should be rendered in its active (selected) state. Passing `true` applies the activated colors; `false` applies the default (inactive) colors. |

## Returns
`void` — This method does not return a value. It applies the color changes directly to the UI components.

## Exceptions/Errors
- No explicit exceptions are thrown.
- Early exit occurs if either `m_bgSprite` or `m_label` is `nullptr`, so no UI update happens in that case. This safeguards against dereferencing invalid pointers.
  
## Examples
### Example 1: Activating a tab
```cpp
// Assume tabButton is a valid TabButton instance representing the "Home" tab
tabButton.setState(true);  // Highlights the tab to show it is currently selected
```

### Example 2: Deactivating a tab when switching
```cpp
// When switching from one tab to another, deactivate the previously selected tab
previousTab.setState(false);  // Returns the tab to its normal appearance
```

## Notes
- The method relies on `ThemeManager::get()` to obtain the current theme colors, so it reflects any dynamic theme changes (e.g., light/dark mode).
- The `m_icon` is optional; the method only updates it if it has been assigned.
- The comment `// this definitely won't be a problem in the future` suggests a humorous acknowledgment of potential future issues with null checks, but the current safeguard ensures stability.
- Colors are converted to Cocos2d-x’s `CCColor3B` before being applied, matching the expected type for UI nodes in the underlying engine.