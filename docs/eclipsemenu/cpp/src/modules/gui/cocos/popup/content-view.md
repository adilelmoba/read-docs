# create

# `ContentView::create`

```cpp
static ContentView* ContentView::create(
    const cocos2d::CCSize& size,
    const MenuTab&      tab
);
```

---

## Overview

Creates and initializes a new `ContentView` instance with the specified dimensions and menu tab. This is a factory method that handles object allocation, initialization, and Cocos2d-x reference‐counted autorelease. If initialization (`init(size, tab)`) fails, the newly allocated object is safely deleted and `nullptr` is returned.

---

## Parameters

| Name  | Type                             | Description                                                      |
|-------|----------------------------------|------------------------------------------------------------------|
| size  | `const cocos2d::CCSize&`         | The width and height of the `ContentView`.                       |
| tab   | `const MenuTab&`                 | The initial menu tab or category that this view should display.  |

---

## Returns

| Type              | Description                                                                                           |
|-------------------|-------------------------------------------------------------------------------------------------------|
| `ContentView*`    | A pointer to the newly created and autoreleased `ContentView` if initialization succeeds.<br>Returns `nullptr` on failure. |

---

## Exceptions / Errors

- **Memory Allocation Failure**  
  If `new ContentView()` cannot allocate memory, a `std::bad_alloc` exception may be thrown (unless suppressed by a nothrow new).  
- **Initialization Failure**  
  If `init(size, tab)` returns `false`, the object is deleted internally and the function returns `nullptr`.  
- **Reference-Counting**  
  Keep in mind that the returned pointer is autoreleased; retaining a raw pointer without further reference management may lead to use-after-free if you don’t retain it yourself.

---

## Examples

### Example 1: Basic Creation and Usage

```cpp
#include "ContentView.h"
#include "MenuTab.h"

// ...

cocos2d::CCSize viewSize(320, 480);
MenuTab mainTab = MenuTab::Home;

ContentView* content = ContentView::create(viewSize, mainTab);
if (content) {
    // The object is already autoreleased; retain() if you need to hold it beyond this frame.
    content->setPosition(cocos2d::CCPoint(50, 50));
    this->addChild(content);
} else {
    cocos2d::CCLOG("Failed to create ContentView");
}
```

### Example 2: Retaining the Instance for Long-Term Use

```cpp
// Suppose _persistentContent is a member variable of type ContentView*
void MyLayer::setupPersistentView() {
    cocos2d::CCSize size(200, 300);
    MenuTab tab = MenuTab::Settings;

    _persistentContent = ContentView::create(size, tab);
    if (_persistentContent) {
        // Retain so autorelease pool won’t delete it at the end of this frame
        _persistentContent->retain();
        _persistentContent->setPosition(cocos2d::CCPoint(10, 10));
        this->addChild(_persistentContent);
    } else {
        cocos2d::CCLOGERROR("Could not initialize persistent ContentView");
    }
}

// Later, when tearing down the layer:
void MyLayer::cleanupPersistentView() {
    if (_persistentContent) {
        _persistentContent->removeFromParent();
        _persistentContent->release();
        _persistentContent = nullptr;
    }
}
```

---

## Notes

- **Factory Pattern & Memory Management**  
  This method follows the common Cocos2d-x factory pattern (`create()`). It encapsulates both allocation (`new`) and initialization (`init(...)`), and it registers the object with the autorelease pool on success.
- **Autorelease Semantics**  
  By calling `ret->autorelease()`, the object is scheduled for deletion at the end of the current autorelease pool block (usually the end of the current frame). Call `retain()` if you need to keep it alive beyond that scope.
- **Custom Initialization**  
  If you extend `ContentView`, remember to override `init(const CCSize&, const MenuTab&)` and call the base implementation before adding your own setup logic.
- **Thread Safety**  
  Cocos2d-x objects (including `ContentView`) should be created and manipulated on the main rendering thread. Creating or modifying nodes on other threads may result in undefined behavior.
- **Error Handling Strategy**  
  Instead of throwing exceptions on initialization failure, this function uses a `nullptr` return to signal that creation failed. Always check the return value before dereferencing the pointer.

# init

# `ContentView::init`

---

## Overview

Initializes a `ContentView` node by creating and embedding a scrollable content layer (`ScrollLayer`), configuring its size and identifier, and populating it with the specified menu tab’s content. This method must be called (directly or indirectly via a factory `create()` function) before the `ContentView` is added to the scene graph.

---

## Signature

```cpp
bool ContentView::init(cocos2d::CCSize const& size, MenuTab const& tab);
```

---

## Parameters

| Name  | Type                          | Description                                                                                   |
|:-----:|:------------------------------|:----------------------------------------------------------------------------------------------|
| size  | `cocos2d::CCSize const&`      | The width-and-height dimensions (in points) for the content view and its scrollable layer.   |
| tab   | `MenuTab const&`              | An enum or identifier that selects which menu tab’s content should be initially displayed.   |

---

## Returns

**Type:** `bool`

| Value     | Description                                                                                       |
|:---------:|:--------------------------------------------------------------------------------------------------|
| `true`    | Initialization succeeded; the `ContentView` is ready to be added to the scene.                    |
| `false`   | Initialization failed (e.g., the base `CCNode::init()` returned false); the instance is invalid.  |

---

## Errors / Exceptions

- **Initialization Failure**  
  If the internal call to `CCNode::init()` fails, the method returns `false` immediately. No exceptions are thrown.
  
- **Null Pointer**  
  In normal usage (via `create()`), this method should not produce null pointers. However, if a memory allocation for `ScrollLayer` fails, the behavior is undefined—check for out-of-memory conditions if your platform requires it.

---

## Examples

### Example 1: Basic Creation and Addition to a Scene

```cpp
#include "ContentView.h"
#include "MenuTab.h"

// ...

// 1. Allocate and initialize the ContentView for the “Play” tab at 800×600 points.
ContentView* contentView = ContentView::create();
if (contentView && contentView->init(cocos2d::CCSize(800, 600), MenuTab::Play)) {
    // 2. Position it in the center of the scene.
    contentView->setPosition(
        (visibleSize.width - 800.0f) / 2.0f,
        (visibleSize.height - 600.0f) / 2.0f
    );
    // 3. Add to the running scene.
    this->addChild(contentView);
}
```

### Example 2: Switching Content on an Existing Layer

```cpp
#include "ContentView.h"
#include "MenuTab.h"

// Assume `contentLayerContainer` is a CCNode* in your scene where the ContentView lives.
ContentView* contentView = dynamic_cast<ContentView*>(contentLayerContainer->getChildByTag(42));
if (contentView) {
    // Reinitialize the same ContentView for the “Settings” tab (e.g., after a theme change).
    if (contentView->init(cocos2d::CCSize(1024, 768), MenuTab::Settings)) {
        CCLOG("ContentView reinitialized successfully.");
    } else {
        CCLOGERROR("Failed to reinitialize the ContentView.");
    }
}
```

---

## Notes

- **Scroll Layer Creation**  
  The method creates a `ScrollLayer` instance (previously commented as `geode::ScrollLayer`) to handle content clipping and scrolling automatically.
  
- **Node Identifier**  
  A string identifier `"content-menu"_spr` is assigned via `setID()`. This can be used for styling, querying, or debugging in a UI framework that leverages node IDs.
  
- **Content Population**  
  After setting up the scrollable layer, `setContent(tab)` populates it with the appropriate UI items or widgets associated with the given `MenuTab`.
  
- **Size Consistency**  
  Both the root node (`ContentView`) and its internal `ScrollLayer` share the same content size. Modifying one without the other may lead to clipping or layout issues.
  
- **No Thread Safety**  
  As with most Cocos2d-x nodes, this initialization must occur on the main (UI) thread.
  
---

*Document version: 1.0.0*  
*Last updated: YYYY‑MM‑DD*

# loadContent

```markdown
## Overview
`ContentView::loadContent` is responsible for rebuilding the scrollable content layer whenever the user selects a new `MenuTab`. It clears any previous children from the content layer, iterates through the tab’s component list, and instantiates the corresponding UI nodes for each supported `ComponentType`. Layouts are grouped and optimized (e.g., paired toggles, grouped buttons, radio button collections), and the entire layer is re-laid out with a column layout so that components flow correctly in the view.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `tab` | `MenuTab const&` | The tab whose components should be rendered in the content view. The method inspects each component’s type, flags, and sequential ordering to decide how to instantiate and group UI nodes. |

## Returns
| Type | Description |
| ---- | ----------- |
| `void` | This method updates the content layer in place and does not return a value. |

## Exceptions/Errors
- This method does not explicitly throw exceptions. However, it assumes that `tab.getComponents()` contains valid dynamically allocated component instances and that helper functions such as `peekComponent` and the various component node factory methods succeed. Any unexpected null pointers or invalid component states may result in undefined behavior or crashes at runtime.

## Examples

### Example 1: Loading a Tab with Mixed Components
```cpp
MenuTab settingsTab = MenuTab::create("Settings");
settingsTab.addComponent(std::make_shared<LabelComponent>("Audio"));
settingsTab.addComponent(std::make_shared<ToggleComponent>("Music", true));
settingsTab.addComponent(std::make_shared<ToggleComponent>("SFX", false));
settingsTab.addComponent(std::make_shared<ButtonComponent>("Reset Defaults"));

contentView->loadContent(settingsTab);
```
In this example, `loadContent` creates a label, pairs the two toggle switches into a single row, and stacks the button(s) in a column menu with the configured layout.

### Example 2: Handling a Tab with Heterogeneous Input Components
```cpp
MenuTab inputTab = MenuTab::create("Input");
inputTab.addComponent(std::make_shared<KeybindComponent>("Jump", keycode::Space));
inputTab.addComponent(std::make_shared<InputIntComponent>("Max Players", 4));
inputTab.addComponent(std::make_shared<ColorComponent>("Highlight Color", Color::Red));
inputTab.addComponent(std::make_shared<RadioButtonComponent>("Difficulty", {"Easy", "Normal", "Hard"}));

contentView->loadContent(inputTab);
```
Here, `loadContent` renders each component with its dedicated node type: a keybind picker, bounded integer editor, color selector, and a grouped radio button menu.

## Notes
- Components tagged with `ComponentFlags::DisableCocos` are skipped and not instantiated in the layer.
- Toggle components are paired when two consecutive toggles exist, which conserves vertical space and provides a side-by-side layout. If an odd toggle remains, it spans the full width.
- Buttons are collected into a single `CCMenu` per contiguous batch to enforce a consistent column layout with spacing defined by `geode::ColumnLayout`.
- Radio buttons and label settings are similarly grouped; the method collects consecutive components of the same type before instantiating their respective composite nodes.
- The final layout uses a reverse axis column layout (`AxisAlignment::End`) with no gap to ensure descendants stack from bottom to top, and `updateLayout(false)` is called to apply layout changes efficiently.
- The method accesses `this->getContentSize()` and `this->getContentWidth()`/`getContentHeight()` to adapt node sizing to the current view dimensions, so it should be called whenever the tab changes or the view resizes.
```

# peekComponent

# `peekComponent`

## Overview
`peekComponent` is a utility helper that safely inspects a component within a collection without transferring ownership. Given a sequence of `std::unique_ptr<Component>` objects, it checks whether an entry exists at the requested index and whether that component matches the target type. If both checks pass, the function returns a raw pointer of the specified type; otherwise, it returns `std::nullopt`.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `components` | `std::vector<std::unique_ptr<Component>> const&` | Read-only reference to the vector holding owning pointers to components. The function never takes ownership or modifies this vector. |
| `index` | `size_t` | Position of the desired component within the vector. The function performs bounds checking before attempting access. |

## Returns
| Type | Description |
|------|-------------|
| `std::optional<Component*>` | Contains a raw pointer to the component at the requested index if it exists and matches the expected `Type`. Returns `std::nullopt` if the index is out of range or the component’s runtime type differs from `Type`. |

## Exceptions/Errors
- No exceptions are thrown by this function. It uses safe access patterns and `std::optional` to signal failure conditions instead of raising exceptions.

## Examples

### Example 1: Retrieving a specific component type from a container
```cpp
std::vector<std::unique_ptr<Component>> components;
components.emplace_back(std::make_unique<TransformComponent>());
components.emplace_back(std::make_unique<RenderComponent>());

if (auto* transform = ComponentCollection::peekComponent<TransformComponent>(components, 0)) {
    transform->setPosition({10.0f, 20.0f});
}
```
In this example, the function returns a pointer to the `TransformComponent` at index 0, allowing direct interactions without altering ownership.

### Example 2: Handling missing or mismatched components
```cpp
if (auto* physics = ComponentCollection::peekComponent<PhysicsComponent>(components, 1)) {
    physics->setMass(5.0f);
} else {
    std::cerr << "Index 1 is not a PhysicsComponent or is out of bounds.\n";
}
```
Here, the call safely fails because the component at index 1 is `RenderComponent`, not `PhysicsComponent`. The optional is empty, and the error message is logged instead of causing a crash.

## Notes
- The function is typically defined inside a templated context (`ComponentCollection::peekComponent<Type>`). The caller specifies the desired runtime `Type` to match.
- No ownership is transferred; the returned pointer is valid as long as the underlying `std::unique_ptr` stays alive and unmodified.
- The function performs both bounds checking (`index >= components.size()`) and type checking (`component->getType() != Type`) before returning the pointer.
- Because the function returns a raw pointer wrapped in `std::optional`, callers should treat it as a non-owning view and avoid deleting or storing it beyond the lifetime of the container.
- The implementation relies on `Component::getType()` returning a value comparable with the template `Type`. Ensure this mechanism aligns with the component type system used in your project.

# setContent

# `ContentView::setContent`

## Overview

Loads and displays the content associated with a given menu tab and optionally resets the scroll position to the top of the content layer. This method is `const`-qualified, reflecting that it does not modify the logical state of the `ContentView` beyond updating its visual presentation.

---

## Syntax

```cpp
void ContentView::setContent(MenuTab const& tab, bool resetScroll) const;
```

---

## Parameters

| Name         | Type                   | Description                                                                 |
|--------------|------------------------|-----------------------------------------------------------------------------|
| `tab`        | `MenuTab const&`       | The menu tab whose associated content should be loaded and displayed.       |
| `resetScroll`| `bool`                 | If `true`, after loading, the content layer’s scroll position is reset to the top. If `false`, the current scroll position is preserved. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- **Invalid MenuTab**  
  If `tab` is not a valid or recognized menu entry, `loadContent(tab)` may fail. How it fails depends on your implementation of `loadContent` (e.g., it might log an error, throw an exception, or load a default/fallback view).

- **Null Content Layer**  
  If `m_contentLayer` is `nullptr` (e.g., not initialized), calling `m_contentLayer->scrollToTop()` will result in undefined behavior (likely a crash). Ensure `m_contentLayer` is set up before invoking this method.

- **Underlying Exceptions**  
  Any exceptions thrown by `loadContent()` or `scrollToTop()` will propagate unless caught by the caller. Wrap calls in a try-catch block if you need to recover from errors.

---

## Examples

### Example 1: Load a “Settings” tab and reset scroll

```cpp
// Assuming 'view' is a valid ContentView instance and
// MenuTab::Settings is a valid tab identifier.
view.setContent(MenuTab::Settings, true);
// The content for the Settings tab is loaded and the scroll is moved to the top.
```

### Example 2: Load a “Profile” tab without resetting scroll

```cpp
// Suppose the user was halfway down in the Profile tab.
// Re-loading it without resetting preserves the current scroll position.
view.setContent(MenuTab::Profile, false);
```

### Example 3: Guarding against null content layer

```cpp
if (contentView.isInitialized() && contentView.getContentLayer() != nullptr) {
    // Safely load the About tab and reset scroll.
    contentView.setContent(MenuTab::About, true);
} else {
    // Handle the error: perhaps log or initialize the content layer.
    LOG_ERROR("Content layer is not ready. Cannot set content.");
}
```

---

## Notes

- **Immutability Guarantee**  
  The method is marked `const` because it does not alter the logical state of `ContentView`. It only affects the presentation layer (i.e., loading new visuals and adjusting scroll).

- **Performance Considerations**  
  - Loading heavy content (images, videos, complex layouts) inside `loadContent()` may block the UI thread. Consider offloading to a background thread or using asynchronous loading if responsiveness is critical.
  - If repeated calls to `setContent` (with different tabs) occur in quick succession, caching previously loaded content may improve performance.

- **Thread Safety**  
  Ensure that calls to `setContent()` (and indirectly `loadContent()` or `scrollToTop()`) are made on the UI thread or an appropriate rendering thread to avoid race conditions or rendering artifacts.

- **Extensibility**  
  Future enhancements might include:
  - Animating the transition between tabs.
  - Providing callbacks or signals when content loading is complete.
  - Customizing scroll behavior (e.g., smooth scrolling or scroll-with-animation).

---

*End of Documentation for `ContentView::setContent`*