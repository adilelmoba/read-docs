# create

```markdown
# `CCMenuItemTogglerPro::create`

## Overview
Creates and initializes a `CCMenuItemTogglerPro` toggle menu item that switches between “on” and “off” visual states and invokes a user-provided callback when toggled. This factory method constructs the instance, wires it to its toggle handler, and associates the provided sprites and callback before scheduling the object for autorelease.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `onSprite` | `CCNode*` | Sprite node displayed when the toggler is in the “on” position. |
| `offSprite` | `CCNode*` | Sprite node displayed when the toggler is in the “off” position. |
| `callback` | `Function<void(CCMenuItemTogglerPro*)>&&` | Move-only callable executed each time the toggle state changes. Receives the toggler instance allowing the caller to inspect or mutate toggler properties. |

## Returns
- **Type**: `CCMenuItemTogglerPro*`
- **Description**: Pointer to a newly created and autoreleased `CCMenuItemTogglerPro` instance if initialization succeeds; otherwise `nullptr`.

## Exceptions/Errors
- No exceptions are thrown in this implementation.
- Returns `nullptr` if `init` fails (e.g., invalid sprites or selector binding fails), so callers should validate the return value before use.

## Examples
### Example 1: Simple toggle handling
```cpp
auto toggler = CCMenuItemTogglerPro::create(
    createSprite("toggle_on.png"),
    createSprite("toggle_off.png"),
    [](CCMenuItemTogglerPro* toggler) {
        bool isOn = toggler->isOn();
        CCLog("Toggle state is now %s", isOn ? "ON" : "OFF");
    }
);
menu->addChild(toggler);
```

### Example 2: Updating game state on toggle
```cpp
auto soundToggle = CCMenuItemTogglerPro::create(
    createSprite("sound_enabled.png"),
    createSprite("sound_disabled.png"),
    [](CCMenuItemTogglerPro* toggler) {
        GameSettings::get()->setSoundEnabled(toggler->isOn());
        AudioEngine::get()->setVolume(toggler->isOn() ? 1.0f : 0.0f);
    }
);
soundToggle->setPosition({ 100, 100 });
uiLayer->addChild(soundToggle);
```

## Notes
- Internally, `create` instantiates a `CCMenuItemTogglerPro`, calls `init` with the provided sprites and selector to `onClick`, assigns the move-only callback, calls `autorelease`, and returns the instance.
- The `menu_selector` macro binds the `onClick` member function as the target/action for the touch event; therefore the sprites provided should be valid `CCNode` objects (typically sprites).
- Because the callback is captured with `std::move`, the caller should pass an rvalue or make an explicit move to avoid copying.
- The function adheres to Cocos2d-x’s memory management pattern: the returned object is autoreleased, so clients must keep a reference (e.g., by adding it to a parent node) if the toggler should persist beyond the current autorelease pool scope.
```

# create

```markdown
# `CCMenuItemSpriteExtraPro::create`

## Overview
Creates and initializes a new `CCMenuItemSpriteExtraPro` menu item using the same sprite for both normal and selected states. The menu item is hooked up to an internal click handler that invokes the provided callback when the item is activated. The method returns an autoreleased pointer to the new instance, making it suitable for use within the Cocos2d-x memory management conventions.

## Parameters
| Name       | Type                                             | Description |
|------------|--------------------------------------------------|-------------|
| `sprite`   | `CCNode*`                                        | The sprite (usually a `CCSprite`) that represents both the normal and the selected appearance of the menu item. This node is retained by the menu item during initialization. |
| `callback` | `Function<void(CCMenuItemSpriteExtraPro*)>&&`    | A move-only callable that will be invoked when the menu item is clicked. The callback receives a pointer to the menu item itself, allowing the callee to access state or perform logic specific to that item. |

## Returns
- `CCMenuItemSpriteExtraPro*` – A pointer to the newly created and autoreleased menu item if initialization succeeded. Returns `nullptr` if initialization failed.

## Exceptions/Errors
- **Initialization Failure**: If `init(sprite, sprite, ret, menu_selector(CCMenuItemSpriteExtraPro::onClick))` returns `false`, the method deletes the partially constructed object and returns `nullptr`. Clients should check the return value before using the pointer.
- **Memory Management**: The caller must respect the autorelease semantics; the returned pointer is not retained beyond the current autorelease pool unless explicitly retained.

## Examples

### Example 1: Creating a Basic Menu Item with a Sprite and Lambda Callback
```cpp
auto sprite = CCSprite::create("button.png");
auto item = CCMenuItemSpriteExtraPro::create(
    sprite,
    [](CCMenuItemSpriteExtraPro* sender) {
        CCLog("Menu item clicked!");
    }
);
menu->addChild(item);
```
This creates a menu item that logs a message whenever it is activated.

### Example 2: Using the Callback to Toggle Visibility
```cpp
auto sprite = CCSprite::create("toggle.png");
auto item = CCMenuItemSpriteExtraPro::create(
    sprite,
    [](CCMenuItemSpriteExtraPro* sender) {
        sender->getParent()->setVisible(!sender->getParent()->isVisible());
    }
);
menu->addChild(item);
```
This example toggles the visibility of the parent node each time the menu item is pressed.

## Notes
- The method internally calls `init(sprite, sprite, ret, menu_selector(CCMenuItemSpriteExtraPro::onClick))`, which sets both the normal and selected sprites to the same node and binds the internal `onClick` handler.
- `m_callback` is assigned by moving the provided callback into the newly constructed object. This avoids copying heavy functors or lambdas.
- The returned object is autoreleased, so it will be cleaned up automatically unless retained elsewhere.
- Because both the normal and selected sprites are the same, this method is best suited for simple menu items where hover/press visual distinction is unnecessary or managed manually in the callback.
- Error handling is simple: if initialization fails (for example, due to a null sprite), the method deletes the object to avoid leaks and returns `nullptr`, signaling failure to the caller. Ensure your code checks for `nullptr` before proceeding.
```

# createSpriteExtra

# `createSpriteExtra`

A small helper function to create a `CCMenuItemSpriteExtraPro` instance from a given sprite node and a callback. It forwards the call to `CCMenuItemSpriteExtraPro::create(...)`, moving the provided callback into the newly created menu item.

---

## Function Signature

```cpp
CCMenuItemSpriteExtraPro* createSpriteExtra(
    cocos2d::CCNode* sprite,
    Function<void(CCMenuItemSpriteExtraPro*)>&& callback
);
```

---

## Overview

This utility wraps the boilerplate for creating a `CCMenuItemSpriteExtraPro` (an extended menu‐item class) by taking:

- A `CCNode` pointer (typically a `CCSprite` or any custom node) to serve as the visual representation of the menu item.
- A movable callback (`std::function` or similar) that will be invoked when the menu item is activated (clicked/tapped).

It returns the newly created, autoreleased menu item, ready to be added to a `CCMenu`.

---

## Parameters

| Name      | Type                                                   | Description                                                                                  |
|-----------|--------------------------------------------------------|----------------------------------------------------------------------------------------------|
| `sprite`  | `cocos2d::CCNode*`                                     | The node (usually a sprite) to display for this menu item. Must not be `nullptr`.           |
| `callback`| `Function<void(CCMenuItemSpriteExtraPro*)>&&`<br>(typically `std::function<>`) | A callable that is invoked when the item is activated. It receives the created menu‐item pointer. |

---

## Return Value

**Type:** `CCMenuItemSpriteExtraPro*`  
**Description:**  
A pointer to the newly created `CCMenuItemSpriteExtraPro`. The object is autoreleased according to Cocos2d-x memory conventions. You are responsible for retaining it (or adding it to a parent) if you need to keep it beyond the current autorelease pool.

---

## Errors & Assertions

- **Null `sprite`**:  
  In debug builds, passing a `nullptr` for `sprite` typically triggers an assertion. In release builds, behavior may vary (often returns `nullptr`).
- **Empty callback**:  
  No runtime error, but activating the menu item will simply do nothing.
- **Memory allocation failure**:  
  Could lead to a crash or an exception, depending on your build settings and Cocos2d-x configuration.

---

## Usage Examples

### Example 1: Basic Button

```cpp
// Create a simple "Play" button
auto playButton = createSpriteExtra(
    CCSprite::create("play_button.png"),
    [](CCMenuItemSpriteExtraPro* sender){
        CCLOG("Play button pressed!");
        // Transition to the game scene, for example:
        // Director::sharedDirector()->replaceScene(GameScene::create());
    }
);

auto menu = CCMenu::create(playButton, nullptr);
menu->setPosition({ 240, 160 });
this->addChild(menu);
```

---

### Example 2: Capturing External Variables

```cpp
int tapCount = 0;
auto counterButton = createSpriteExtra(
    CCSprite::create("counter.png"),
    [&, this](CCMenuItemSpriteExtraPro* sender){
        ++tapCount;
        CCLOG("Tapped %d times", tapCount);
        // Update a label in the current layer:
        this->updateCounterLabel(tapCount);
    }
);

auto menu = CCMenu::create(counterButton, nullptr);
menu->setPosition({ 100, 300 });
this->addChild(menu);
```

---

### Example 3: Reusing a Callback Across Multiple Items

```cpp
// Suppose you want several buttons to run the same piece of code
Function<void(CCMenuItemSpriteExtraPro*)> sharedCallback = 
    [](CCMenuItemSpriteExtraPro* sender){
        CCLOG("Shared callback invoked by %p", sender);
    };

auto buttonA = createSpriteExtra(CCSprite::create("icon_a.png"), std::move(sharedCallback));
auto buttonB = createSpriteExtra(CCSprite::create("icon_b.png"), std::move(sharedCallback));
// Note: sharedCallback has been moved; you may need to recreate it if you want to reuse it again.

auto menu = CCMenu::create(buttonA, buttonB, nullptr);
menu->alignItemsHorizontallyWithPadding(20.0f);
this->addChild(menu);
```

---

## Notes & Considerations

- **Memory Management**  
  The returned `CCMenuItemSpriteExtraPro*` is autoreleased. If you need it to live beyond the current run loop, make sure to retain it or add it to a node hierarchy that retains its children.
- **Callback Moves**  
  Using `std::move(callback)` avoids copying potentially heavy functors. After the call, the original `callback` object (in the caller) is in a valid but unspecified state (i.e., empty).
- **Custom Node Types**  
  Although typically you pass a `CCSprite`, any subclass of `CCNode` (e.g., `CCLabelBMFont`, a custom `CCNode` subclass) can be used as the visual element.
- **Touch Handling**  
  The callback is executed on touch‐up‐inside by default (standard `CCMenuItem` behavior). If you need press/release or disabled-state visuals, consider extending `CCMenuItemSpriteExtraPro` or using additional callbacks.
- **Threading**  
  Always call this function (and add the menu item to a scene) on the main (render) thread. Cocos2d-x UI operations are not thread-safe.

---

## See Also

- `CCMenuItemSpriteExtraPro::create(cocos2d::CCNode*, const Function<void(CCMenuItemSpriteExtraPro*)>&)`
- [Cocos2d-x CCMenuItem Documentation](https://docs.cocos2d-x.org/) (for details on menu item behavior)

# createSpriteExtra

# `createSpriteExtra`

Creates a scaled `CCMenuItemSpriteExtraPro` from a given `CCNode` sprite and couples it with a callback for user interaction (e.g., a button press).

---

## Overview

The `createSpriteExtra` helper function simplifies the common pattern of scaling a sprite and wrapping it into a `CCMenuItemSpriteExtraPro` with an associated callback. Internally, it sets the sprite’s scale and then forwards the sprite and callback to `CCMenuItemSpriteExtraPro::create(...)`, returning the newly created menu item.

This is especially useful when building UIs or menus in a Cocos2d-x–based project where you frequently turn sprites into interactive menu items with custom callbacks.

---

## Function Signature

```cpp
CCMenuItemSpriteExtraPro* createSpriteExtra(
    cocos2d::CCNode*                 sprite,
    float                            scale,
    Function<void(CCMenuItemSpriteExtraPro*)>&& callback
);
```

---

## Parameters

| Name       | Type                                                         | Description                                                                                                                                   |
|------------|--------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| `sprite`   | `cocos2d::CCNode*`                                           | Pointer to the sprite (or any `CCNode` subclass) that you want to turn into a menu item.                                                     |
| `scale`    | `float`                                                      | Uniform scaling factor to apply to the sprite before wrapping it into a `CCMenuItemSpriteExtraPro`.                                           |
| `callback` | `Function<void(CCMenuItemSpriteExtraPro*)>&&` (rvalue ref)   | A callable (typically a lambda or `std::function`) that takes a `CCMenuItemSpriteExtraPro*` as its parameter. This is invoked when the menu item is activated. |

> **Note**: `Function<...>` is assumed to be an alias for `std::function<...>` or a similar callback wrapper in your codebase.

---

## Return Value

| Type                           | Description                                                                                             |
|--------------------------------|---------------------------------------------------------------------------------------------------------|
| `CCMenuItemSpriteExtraPro*`    | A pointer to the newly created menu item. Returns `nullptr` only if `CCMenuItemSpriteExtraPro::create()` fails internally. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If `CCMenuItemSpriteExtraPro::create(...)` fails (e.g., due to memory allocation failure or invalid sprite pointer), it may return `nullptr`. Callers should verify the returned pointer before use.
- Passing a `nullptr` for `sprite` results in undefined behavior (likely a crash). Always ensure the input sprite is valid.

---

## Examples

### Example 1: Simple Button with a Print Callback

```cpp
#include "CCMenuItemSpriteExtraPro.h"
#include "cocos2d.h"

// Somewhere in your scene setup:
auto icon = cocos2d::CCSprite::create("button_icon.png");
auto button = createSpriteExtra(icon, 1.2f, [](CCMenuItemSpriteExtraPro* sender) {
    cocos2d::CCLog("Button pressed!");
});

if (button) {
    auto menu = cocos2d::CCMenu::create(button, nullptr);
    menu->setPosition(cocos2d::CCPoint(200, 200));
    this->addChild(menu);
}
```

### Example 2: Capturing External State

```cpp
#include "CCMenuItemSpriteExtraPro.h"
#include "cocos2d.h"

void MyLayer::initPlayPauseToggle() {
    bool isPlaying = false;

    auto playSprite  = cocos2d::CCSprite::create("play.png");
    auto pauseSprite = cocos2d::CCSprite::create("pause.png");

    // Create a single CCMenuItemSpriteExtraPro that toggles between play/pause images.
    auto toggleButton = createSpriteExtra(playSprite, 1.0f,
        [this, playSprite, pauseSprite, &isPlaying](CCMenuItemSpriteExtraPro* sender) mutable {
            isPlaying = !isPlaying;
            sender->setNormalImage(isPlaying ? pauseSprite : playSprite);
            if (isPlaying) {
                this->startMusic();
            } else {
                this->pauseMusic();
            }
        }
    );

    if (toggleButton) {
        auto menu = cocos2d::CCMenu::create(toggleButton, nullptr);
        menu->setPosition(cocos2d::CCPoint(320, 50));
        this->addChild(menu);
    }
}
```

---

## Notes

- **Scaling**: The function applies a uniform scale to the sprite (`sprite->setScale(scale)`) _before_ creating the menu item. Ensure that setting a custom scale does not interfere with your sprite’s anchor point or layout.
- **Ownership**: The caller remains responsible for the lifetime of the sprite only until it is consumed by `CCMenuItemSpriteExtraPro::create()`. After that, the menu item manages the sprite internally.
- **Callback Lifecycle**: Because the callback is captured via an rvalue reference (`&&`), you may pass lambdas or temporary `std::function` instances directly. If you need to use an existing `std::function`, use `std::move(existingFunction)` to satisfy the rvalue-reference requirement.
- **Thread Safety**: As with most Cocos2d-x UI calls, ensure you invoke `createSpriteExtra` and add the resulting menu item on the main (render) thread.

---

*Documentation generated for `createSpriteExtra`.*

# createSpriteExtra

# `createSpriteExtra`

Create a `CCMenuItemSpriteExtraPro` menu item from a sprite image and attach a callback. This utility function wraps the boilerplate of sprite creation and menu‐item instantiation into a single, easy‑to‑use call.

---

## Overview

`createSpriteExtra` simplifies the process of creating a Cocos2d‑x menu item (`CCMenuItemSpriteExtraPro`) from an image file. It:

1. Loads a sprite using the provided file name.
2. Wraps that sprite in a `CCMenuItemSpriteExtraPro`.
3. Attaches a user‑provided callback that will be invoked when the menu item is activated.

---

## Function Signature

```cpp
CCMenuItemSpriteExtraPro* createSpriteExtra(
    char const* spriteName,
    Function<void(CCMenuItemSpriteExtraPro*)>&& callback
);
```

---

## Parameters

| Name            | Type                                                     | Description                                                                                       |
| --------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `spriteName`    | `char const*`                                            | Path or resource name of the image to use for the sprite (e.g., `"button.png"`).                 |
| `callback`      | `Function<void(CCMenuItemSpriteExtraPro*)>&&`            | A movable callback (typically a lambda or `std::function`) that is executed when the item is selected. Receives the newly created menu item as its sole argument. |

---

## Return Value

**Type:** `CCMenuItemSpriteExtraPro*`

| Return Value                     | Description                                                                                         |
| -------------------------------  | --------------------------------------------------------------------------------------------------- |
| Non-null pointer (`CCMenuItemSpriteExtraPro*`) | A pointer to the newly created menu item, ready to be added to a `CCMenu`.                     |
| `nullptr`                        | If sprite creation or menu-item allocation fails (e.g., invalid `spriteName`), returns `nullptr`.   |

---

## Errors & Exceptions

- **Exceptions:**  
  This function does _not_ throw C++ exceptions.  
- **Error Conditions:**  
  - If `cocos2d::CCSprite::create(spriteName)` fails (e.g., resource not found), it will return `nullptr`, and thus the final call to `CCMenuItemSpriteExtraPro::create(...)` may also return `nullptr`.  
  - The caller should always validate the return value before using the menu item.

---

## Usage Examples

### Example 1: Simple Button with Lambda Callback

```cpp
// Create a simple menu item from "button.png" and print a log message on click
auto myButton = createSpriteExtra("button.png", [](CCMenuItemSpriteExtraPro* item) {
    cocos2d::CCLog("Button clicked!");
});

// Ensure the button was created successfully
if (myButton) {
    auto menu = cocos2d::CCMenu::create(myButton, nullptr);
    menu->setPosition({ 100, 100 });
    this->addChild(menu);
}
```

---

### Example 2: Capturing `this` in a Member Function

```cpp
class MyLayer : public cocos2d::CCLayer {
public:
    void setupMenu() {
        // Capture 'this' to call a member handler on click
        auto startButton = createSpriteExtra("start_normal.png", [this](CCMenuItemSpriteExtraPro* item) {
            this->onStartPressed(item);
        });

        if (startButton) {
            auto menu = cocos2d::CCMenu::create(startButton, nullptr);
            menu->setPosition({ 200, 300 });
            this->addChild(menu);
        }
    }

private:
    void onStartPressed(CCMenuItemSpriteExtraPro* sender) {
        cocos2d::CCLog("Start button pressed, sender: %p", sender);
        // ... proceed to next scene …
    }
};
```

---

### Example 3: Customizing Selected/Disabled States

```cpp
auto settingsButton = createSpriteExtra("settings.png", [](CCMenuItemSpriteExtraPro* item) {
    cocos2d::CCLog("Opening settings...");
});

// Provide alternate sprites for selected/disabled states
if (settingsButton) {
    auto selectedSprite = cocos2d::CCSprite::create("settings_selected.png");
    auto disabledSprite = cocos2d::CCSprite::create("settings_disabled.png");

    settingsButton->setSelectedSprite(selectedSprite);
    settingsButton->setDisabledSprite(disabledSprite);

    auto menu = cocos2d::CCMenu::create(settingsButton, nullptr);
    menu->setPosition({ 50, 400 });
    this->addChild(menu);
}
```

---

## Notes & Implementation Details

- **Callback Ownership:**  
  The function takes the callback as an rvalue reference (`&&`) and uses `std::move`. This enables zero‑overhead transfer of lambdas or `std::function` objects into the menu item.
- **Nullptr Checks:**  
  Always verify the returned pointer is non‑null before using it. If sprite loading fails (e.g., missing image file), the function will propagate that failure.
- **CCMenuItemSpriteExtraPro Integration:**  
  This helper assumes that `CCMenuItemSpriteExtraPro::create(CCSprite*, Function<...>&&)` sets up both the visual sprite and the internal target/callback mechanism.
- **Memory Management:**  
  Cocos2d‑x uses its own reference‑counted memory model for `CCSprite` and `CCMenuItem`. Returned pointers are typically managed by the parent `CCMenu` once added to the scene graph.
- **Threading:**  
  Resource loading (`CCSprite::create`) and UI callbacks must occur on the Cocos2d‑x main (render) thread.

---

By using `createSpriteExtra`, you streamline sprite‑based menu item creation and focus on your game logic rather than repetitive boilerplate code. Happy coding!

# createSpriteExtra

# `createSpriteExtra`

Creates a scaled sprite-based menu item (of type `CCMenuItemSpriteExtraPro`) with an associated callback. Internally, this helper function wraps the creation of a `cocos2d::CCSprite`, applies a uniform scale, and then binds it to a `CCMenuItemSpriteExtraPro` along with the provided handler.

---

## Syntax

```cpp
CCMenuItemSpriteExtraPro* createSpriteExtra(
    const char* spriteName,
    float scale,
    Function<void(CCMenuItemSpriteExtraPro*)>&& callback
);
```

---

## Overview

`createSpriteExtra` simplifies the workflow for generating a clickable menu item that displays an image (`spriteName`), scales it uniformly by `scale`, and invokes a user‑defined function when the item is activated. It is intended for use with Cocos2d-x (v2.x/3.x) and the `CCMenuItemSpriteExtraPro` extension class.

---

## Parameters

| Name        | Type                                                        | Description                                                                                  |
|-------------|-------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| `spriteName`| `const char*`                                               | File path or resource identifier for the sprite image (e.g., `"button.png"`).               |
| `scale`     | `float`                                                     | Uniform scale factor to apply to the sprite. A value of `1.0f` leaves the sprite at original size. |
| `callback`  | `Function<void(CCMenuItemSpriteExtraPro*)>&&`              | Rvalue reference to a callable object (lambda, `std::function`, etc.) that receives the newly created menu item. |

---

## Return Value

| Type                          | Description                                                                                       |
|-------------------------------|---------------------------------------------------------------------------------------------------|
| `CCMenuItemSpriteExtraPro*`   | Pointer to the newly created menu item. Returns `nullptr` if sprite creation or menu item creation fails. |

---

## Errors & Exceptions

- **Resource loading failure**:  
  If `cocos2d::CCSprite::create(spriteName)` fails (e.g., the file is missing or corrupted), it returns `nullptr`. In this case, `createSpriteExtra` will also return `nullptr`.
- **Bad allocation**:  
  In low‑memory conditions, C++ allocation or internal Cocos2d allocation may throw `std::bad_alloc`.
- **Invalid parameters**:  
  Passing a null or empty `spriteName` or an invalid callback may lead to undefined behavior or assertion failures in debug builds.

> **Thread Safety:**  
> Must be invoked on the main (render) thread. Cocos2d-x scene graph operations are **not** thread-safe.

---

## Examples

### Example 1: Simple Button with Log Callback

```cpp
#include "CCMenuItemSpriteExtraPro.h"

// Create a menu item scaled to 0.5× that prints a log when clicked.
auto menuItem = createSpriteExtra(
    "button_normal.png",   // spriteName
    0.5f,                  // scale
    [](CCMenuItemSpriteExtraPro* item) {
        CCLOG("Button pressed! Tag = %d", item->getTag());
    }
);

if (menuItem) {
    menuItem->setTag(101);
    auto menu = cocos2d::CCMenu::create(menuItem, nullptr);
    menu->setPosition(cocos2d::CCPoint(200, 200));
    this->addChild(menu);
}
```

---

### Example 2: Animated Feedback on Click

```cpp
#include "CCMenuItemSpriteExtraPro.h"

auto animatedButton = createSpriteExtra(
    "icon_play.png",
    1.2f,
    [](CCMenuItemSpriteExtraPro* item) {
        // Simple scale-up/tween animation on click
        item->runAction(cocos2d::CCSequence::create(
            cocos2d::CCScaleTo::create(0.05f, 1.4f),
            cocos2d::CCScaleTo::create(0.1f, 1.2f),
            nullptr
        ));
        
        // Trigger your custom play logic...
        playGame();
    }
);

if (animatedButton) {
    animatedButton->setPosition(cocos2d::CCPoint(320, 480));
    auto menu = cocos2d::CCMenu::create(animatedButton, nullptr);
    menu->setPosition(cocos2d::CCPoint::ZERO);
    this->addChild(menu);
}
```

---

## Notes

- **Autorelease Pool**  
  Both `cocos2d::CCSprite::create` and `CCMenuItemSpriteExtraPro::create` return autoreleased objects. They will be managed by Cocos2d-x’s memory pool, so you do **not** need to manually release them.
- **Callback Ownership**  
  The `callback` argument is taken as an rvalue reference and moved into the menu item. After calling `createSpriteExtra`, the original callable should not be used.
- **Scale Behavior**  
  A non-positive `scale` value (≤ 0) is technically allowed but will render the sprite invisible or flipped—validate inputs if that’s undesirable.
- **Extensibility**  
  You can further customize the returned `CCMenuItemSpriteExtraPro` by chaining additional actions (e.g., color tint, fade) or by subclassing for more complex behavior.
- **Dependencies**  
  - Cocos2d-x core (for `CCSprite`, `CCMenu`, `CCAction`)
  - `CCMenuItemSpriteExtraPro` extension (must be included and linked)

---

*Document generated on `<date>` by Code Documentation Utility.*

# createSpriteExtraWithFrame

# `createSpriteExtraWithFrame`

---

## Overview

`createSpriteExtraWithFrame` is a convenience factory function that streamlines the creation of a `CCMenuItemSpriteExtraPro`–based menu item using a preloaded sprite frame. It takes the name of a sprite frame (from your sprite sheet or cache) and an rvalue callback (via move semantics) to invoke when the menu item is activated (tapped or clicked).

---

## Function Signature

```cpp
CCMenuItemSpriteExtraPro* createSpriteExtraWithFrame(
    const char* spriteFrameName,
    Function<void(CCMenuItemSpriteExtraPro*)>&& callback
);
```

---

## Parameters

| Name              | Type                                                     | Description                                                                                 |
| ----------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `spriteFrameName` | `const char*`                                            | The key or filename of the sprite frame as registered in the `CCSpriteFrameCache`.         |
| `callback`        | `Function<void(CCMenuItemSpriteExtraPro*)>&&`            | An rvalue reference to a callback (e.g., a lambda) that will be invoked when the item is pressed. |

---

## Return Value

| Type                          | Description                                                                                               |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| `CCMenuItemSpriteExtraPro*`   | A newly created menu item sprite. Returns `nullptr` if creation fails (e.g., sprite frame not found).     |

---

## Errors & Exceptions

- **Sprite Frame Not Found**  
  If `spriteFrameName` does not exist in `CCSpriteFrameCache`, `CCSprite::createWithSpriteFrameName` will return `nullptr`. Consequently, `CCMenuItemSpriteExtraPro::create(...)` may also return `nullptr` or trigger an assertion in debug builds.
- **No C++ Exceptions**  
  This function does not throw standard C++ exceptions. Error handling relies on return-value checks or Cocos2d-x assertion macros.
- **Callback Validity**  
  Ensure any captured variables in the callback (e.g., `this` pointers) remain alive when the callback is invoked to avoid dangling references.

---

## Usage Examples

### Example 1: Basic “Play” Button

```cpp
// 1. Create a menu item using the "play_button.png" sprite frame.
// 2. Replace the current scene when the button is pressed.
auto playItem = createSpriteExtraWithFrame("play_button.png", 
    [](CCMenuItemSpriteExtraPro* sender){
        CCLOG("Play button pressed!");
        auto newScene = GameScene::createScene();
        cocos2d::CCDirector::sharedDirector()->replaceScene(newScene);
    }
);

// 3. Add it to a CCMenu for positioning and layering.
auto menu = CCMenu::create(playItem, nullptr);
menu->setPosition(cocos2d::Vec2(240, 160));  // center of a 480×320 screen
this->addChild(menu);
```

### Example 2: Settings Button with Member Function Callback

```cpp
// Assuming this is inside a CCLayer subclass...
auto settingsItem = createSpriteExtraWithFrame("settings_icon", 
    [this](CCMenuItemSpriteExtraPro* sender){
        this->openSettingsLayer();
    }
);

auto menu = CCMenu::create(settingsItem, nullptr);
menu->setPosition(cocos2d::Vec2(50, 280));  // top-left corner
this->addChild(menu);
```

### Example 3: Checking for Failures

```cpp
auto helpItem = createSpriteExtraWithFrame("help_btn", 
    [](CCMenuItemSpriteExtraPro* sender){
        CCLOG("Help button tapped!");
    }
);

if (!helpItem) {
    CCLOGERROR("Failed to create help menu item. Check if 'help_btn' frame is loaded.");
} else {
    auto menu = CCMenu::create(helpItem, nullptr);
    menu->setPosition(cocos2d::Vec2(400, 30));
    this->addChild(menu);
}
```

---

## Notes

- **Dependency on SpriteFrameCache**  
  Make sure you have previously loaded your sprite frames (e.g., via `CCSpriteFrameCache::getInstance()->addSpriteFramesWithFile(...)`) before calling this function.
- **Move Semantics**  
  The callback parameter is an rvalue reference to a `Function<void(CCMenuItemSpriteExtraPro*)>`. The function internally uses `std::move` to transfer ownership of the callback into the newly created `CCMenuItemSpriteExtraPro` object.
- **Thread Safety**  
  Cocos2d-x rendering and UI modifications should occur on the main (GL) thread. Avoid calling this creation helper from background threads.
- **Memory Management**  
  As with all Cocos2d-x objects, the returned pointer is autoreleased by default. Ensure your scene/layer retains it if you need to keep a persistent reference (e.g., via `retain()`/`release()` or smart pointers in custom code).

---

_End of documentation._

# createSpriteExtraWithFrame

# `createSpriteExtraWithFrame`

Creates a menu item (`CCMenuItemSpriteExtraPro`) from a sprite frame, applies a uniform scale, and attaches a callback to it. This helper function streamlines the common pattern of loading a sprite from the cache, scaling it, and wrapping it in a `CCMenuItemSpriteExtraPro` with an action.

---

## Overview

```cpp
CCMenuItemSpriteExtraPro* createSpriteExtraWithFrame(
    char const* spriteFrameName,
    float scale,
    Function<void(CCMenuItemSpriteExtraPro*)>&& callback
);
```

- **Purpose**:  
  1. Loads a `CCSprite` by name from the `CCSpriteFrameCache`.  
  2. Applies a uniform scale to the sprite.  
  3. Creates and returns a `CCMenuItemSpriteExtraPro` with the sprite and a user‐provided callback.

This utility function is ideal for creating clickable/touchable menu items (buttons) with minimal boilerplate.

---

## Function Signature

| Return Type                       | Function Name              | Parameters                                                   |
|-----------------------------------|----------------------------|--------------------------------------------------------------|
| `CCMenuItemSpriteExtraPro*`       | `createSpriteExtraWithFrame` | `char const* spriteFrameName, float scale, Function<void(CCMenuItemSpriteExtraPro*)>&& callback` |

---

## Parameters

| Name               | Type                                          | Description                                                                                                                                     |
|:-------------------|:----------------------------------------------|:------------------------------------------------------------------------------------------------------------------------------------------------|
| `spriteFrameName`  | `char const*`                                 | The key/name of the sprite frame in the `CCSpriteFrameCache`. Must correspond to a previously loaded sprite frame (e.g., via a `.plist`).       |
| `scale`            | `float`                                       | Uniform scale factor to apply to the sprite. A value of 1.0f retains original size; >1.0f enlarges; (0.0f, <0) may make the sprite invisible or mirrored. |
| `callback`         | `Function<void(CCMenuItemSpriteExtraPro*)>&&` | A move‐only `Function` (usually `std::function`) taking the created `CCMenuItemSpriteExtraPro*`. Invoked when the menu item is activated/touched.   |

---

## Return Value

| Returns                      | Description                                                                                                   |
|:-----------------------------|:--------------------------------------------------------------------------------------------------------------|
| `CCMenuItemSpriteExtraPro*`  | A pointer to a newly created `CCMenuItemSpriteExtraPro` menu item. Ownership is transferred to the caller.    |

---

## Exceptions / Error Handling

| Condition                                      | Behavior                                                                                                                                                           |
|:-----------------------------------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Invalid `spriteFrameName` (not in cache)       | `CCSprite::createWithSpriteFrameName` returns `nullptr`. Passing this `nullptr` into `CCMenuItemSpriteExtraPro::create` may trigger an assertion or undefined behavior. |
| Memory allocation failure                      | May throw `std::bad_alloc` or trigger a Cocos2d-x memory assertion (depending on build settings).                                                                  |
| Empty `callback`                               | The menu item will be created without any action on activation (i.e., clicking the item does nothing).                                                             |

> **Tip:** Check for a `nullptr` return to handle failures gracefully.

---

## Examples

### Example 1: Simple Play‐Button

```cpp
#include "MenuItemSpriteExtraPro.h"
#include "cocos2d.h"

using namespace cocos2d;

// Assume 'play_button.png' has been loaded into the SpriteFrameCache earlier.
auto playItem = createSpriteExtraWithFrame(
    "play_button.png",
    1.0f,
    [](CCMenuItemSpriteExtraPro* item){
        CCLOG("Play button pressed!");
        // Transition to game scene, for example.
        // Director::getInstance()->replaceScene(GameScene::createScene());
    }
);

// Position the item, add to a menu, and then to the layer:
playItem->setPosition(Vec2(240, 160));
auto menu = Menu::create(playItem, nullptr);
menu->setPosition(Vec2::ZERO);
this->addChild(menu);
```

### Example 2: Resizable Settings Icon with State Toggle

```cpp
#include "MenuItemSpriteExtraPro.h"
#include "cocos2d.h"

using namespace cocos2d;

// Create a settings icon that toggles a boolean flag.
bool isSettingsOn = false;

auto settingsItem = createSpriteExtraWithFrame(
    "settings_icon.png",
    0.75f,  // 75% of original size
    [&](CCMenuItemSpriteExtraPro* item){
        isSettingsOn = !isSettingsOn;
        float newScale = isSettingsOn ? 1.2f : 0.75f;
        item->getNormalImage()->setScale(newScale);

        CCLOG("Settings toggled %s", isSettingsOn ? "ON" : "OFF");
    }
);

settingsItem->setPosition(Vec2(400, 300));
auto menu = Menu::create(settingsItem, nullptr);
menu->setPosition(Vec2::ZERO);
this->addChild(menu);
```

---

## Notes

- **SpriteFrameCache**: Ensure you have already loaded your sprite frames into the cache, for instance:
  ```cpp
  SpriteFrameCache::getInstance()->addSpriteFramesWithFile("ui_sprites.plist");
  ```
- **Scale edge-cases**:
  - A scale of `0.0f` will make the sprite invisible.
  - A negative scale will mirror the sprite along the corresponding axis.
- **Callback lifetime**: Since the callback is moved into the menu item, avoid capturing temporaries or dangling references.
- **Threading**: Cocos2d-x is not thread-safe. Call this function only on the main (render) thread.
- **Memory management**: `CCMenuItemSpriteExtraPro::create(...)` returns an autoreleased object. If you administer your own reference counting (e.g., using `retain()`/`release()`), be mindful of over‐retains or leaks.

---

> **Author’s Note**:  
> This helper was introduced to reduce boilerplate when creating custom‐scaled, callback‐driven menu items in Cocos2d-x projects. Feel free to extend it for more specialized initialization (e.g., pressed‐state images, disabled‐state overlays, etc.).

# createToggler

## `createToggler`

### Overview
`createToggler` is a convenience factory function that instantiates and returns a `CCMenuItemTogglerPro`, a menu item that visually toggles between two provided sprites (e.g., "on" and "off" states) and invokes a callback whenever its state changes. This encapsulates creation logic centered around a toggle-able menu component.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `onSprite` | `cocos2d::CCNode*` | Node representing the visual state when the toggler is active/“on”. |
| `offSprite` | `cocos2d::CCNode*` | Node representing the visual state when the toggler is inactive/“off”. |
| `callback` | `Function<void(CCMenuItemTogglerPro*)>&&` | Callback invoked when the toggler’s state changes. Receives a pointer to the toggler instance to allow state queries or reacts to the toggle action. |

### Returns
- **Type**: `CCMenuItemTogglerPro*`
- **Description**: Pointer to the newly created toggler menu item, ready to be added to a menu or layer. Ownership follows Cocos2d-x conventions; the caller typically adds it to a container that will manage its lifecycle.

### Exceptions/Errors
- This function assumes that both `onSprite` and `offSprite` are valid, non-null nodes. Passing null pointers may lead to undefined behavior when the underlying `CCMenuItemTogglerPro::create` routine attempts to access the sprites.
- The function relies on the callback being callable; invalid/std::bad_function_call is not thrown directly but the callback must be valid for invocation by the toggler.

### Examples

#### Example 1: Creating a settings toggle

```cpp
auto soundOnSprite = cocos2d::CCSprite::create("sound_on.png");
auto soundOffSprite = cocos2d::CCSprite::create("sound_off.png");

auto soundToggle = createToggler(
    soundOnSprite,
    soundOffSprite,
    [](CCMenuItemTogglerPro* toggler) {
        bool soundEnabled = toggler->isOn();
        AudioEngine::setMusicVolume(soundEnabled ? 1.0f : 0.0f);
    }
);

menu->addChild(soundToggle);
```

#### Example 2: Toggle that updates UI label

```cpp
auto gridOn = cocos2d::CCSprite::create("grid_on.png");
auto gridOff = cocos2d::CCSprite::create("grid_off.png");
auto gridLabel = cocos2d::CCLabelTTF::create("Grid: Off", "Arial", 24);

auto gridToggle = createToggler(
    gridOn,
    gridOff,
    [gridLabel](CCMenuItemTogglerPro* toggler) {
        gridLabel->setString(toggler->isOn() ? "Grid: On" : "Grid: Off");
        SceneController::getInstance()->setGridVisible(toggler->isOn());
    }
);

menu->addChild(gridToggle);
```

### Notes
- The callback is moved into the `CCMenuItemTogglerPro` instance, so it must be copy/move-safe. Use `std::move` semantics or lambdas that capture by value/reference as appropriate.
- The function does not retain ownership of the sprite nodes; if they are used elsewhere, ensure their lifetime extends beyond the toggler’s use.
- `CCMenuItemTogglerPro::create` internally handles toggle state transitions and touch handling, so this helper strictly delegates to that implementation, simplifying higher-level code.

# onClick

# `CCMenuItemSpriteExtraPro::onClick`

## Overview
The `onClick` method is an internal event handler that triggers the stored callback when the menu item is clicked (or otherwise activated). It is part of the `CCMenuItemSpriteExtraPro` class, which extends the functionality of the standard Cocos2d `CCMenuItemSprite` by allowing richer callback signatures. When the user interacts with the menu item, `onClick` invokes the user-supplied function (or functor) stored in `m_callback`, passing the menu item itself as the sole argument.

---

## Syntax
```cpp
void CCMenuItemSpriteExtraPro::onClick(CCObject* sender);
```

---

## Parameters

| Name     | Type         | Description                                                                                                 |
|:--------:|:------------:|-------------------------------------------------------------------------------------------------------------|
| `sender` | `CCObject*`  | The object that dispatched the click event. In this implementation, the parameter is not used.              |

> **Note:** Although `sender` is provided by the Cocos2d event-dispatch system, the `onClick` method ignores it and always passes `this` to the callback.

---

## Returns

```cpp
void
```
This method does not return a value. Its sole purpose is to invoke the stored callback.

---

## Exceptions / Errors

- **Undefined Behavior**: If `m_callback` has not been set (i.e., it is empty or null), calling `onClick` will result in undefined behavior or a crash.
- **Thread Safety**: `onClick` is **not** thread-safe. It must be called on the main (render) thread, as with all Cocos2d UI callbacks.

---

## Examples

### Example 1: Basic Usage with a Lambda

```cpp
#include "CCMenuItemSpriteExtraPro.h"

// Create sprites for normal and selected states
auto normalSprite   = CCSprite::create("button_normal.png");
auto selectedSprite = CCSprite::create("button_selected.png");

// Instantiate the custom menu item with a lambda callback
auto menuItem = CCMenuItemSpriteExtraPro::create(
    normalSprite,
    selectedSprite,
    [](CCMenuItemSpriteExtraPro* item){
        CCLOG("Menu item clicked! ID = %p", item);
        // Perform action, e.g., transition to another scene
    }
);

// Add to a CCMenu and position it
auto menu = CCMenu::create(menuItem, nullptr);
menu->setPosition(Vec2(240, 160));
this->addChild(menu);

// Manually simulate a click (for testing)
menuItem->onClick(nullptr);
```

### Example 2: Using a Member Function Callback

```cpp
class GameScene : public cocos2d::CCLayer {
public:
    virtual bool init() {
        // Sprites for the menu item
        auto normal   = CCSprite::create("play_normal.png");
        auto selected = CCSprite::create("play_selected.png");

        // Bind the member function 'onPlayPressed' as the callback
        auto playItem = CCMenuItemSpriteExtraPro::create(
            normal,
            selected,
            std::bind(&GameScene::onPlayPressed, this, std::placeholders::_1)
        );

        auto menu = CCMenu::create(playItem, nullptr);
        menu->setPosition(Vec2(200, 100));
        this->addChild(menu);

        return true;
    }

    // Member function invoked when the menu item is clicked
    void onPlayPressed(CCMenuItemSpriteExtraPro* sender) {
        CCLOG("Play button pressed, starting game...");
        // Insert game-start logic here
    }
};
```

---

## Notes

- **Callback Signature**: `m_callback` is typically a `std::function<void(CCMenuItemSpriteExtraPro*)>`. Ensure your callback matches this signature.
- **Unused Parameter**: The `sender` parameter is provided by the Cocos2d dispatcher but is not utilized; instead, `this` (the actual menu item instance) is forwarded.
- **No Default Callback**: Always assign a valid callback when creating `CCMenuItemSpriteExtraPro` to prevent null-pointer dereferences.
- **Integration**: `onClick` is automatically wired into Cocos2d’s touch/click event pipeline when you add the item to a `CCMenu` via `CCMenu::create(...)`.

---

*Document prepared by an expert software engineer.*

# onClick

```markdown
# `CCMenuItemTogglerPro::onClick`

Invokes the toggler’s callback when the menu item is clicked, driving the toggle behavior or any user‑defined action tied to the toggle.

---

## Declaration

```cpp
void CCMenuItemTogglerPro::onClick(CCObject* pSender);
```

---

## Overview

`onClick` is the internal click‑handler for a `CCMenuItemTogglerPro`. When the user taps or clicks the menu item, this method is called by the Cocos2d-x menu system. It, in turn, invokes the toggler’s callback (`m_toggleCallback`), allowing client code to react to the toggle event (for example, switching a setting on/off or updating UI state).

---

## Parameters

| Name      | Type         | Description                                              |
|-----------|--------------|----------------------------------------------------------|
| `pSender` | `CCObject*`  | The object that triggered this callback (typically `this`). |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **NullCallback**: If no toggle callback has been set (i.e. `m_toggleCallback` is empty or null), calling `onClick` will result in undefined behavior or a crash.  
- **Thread‑Safety**: This method is expected to run on the main (UI) thread. Invoking it from another thread may lead to race conditions or UI inconsistencies.

> **Note:** Cocos2d-x itself does not throw C++ exceptions in this code path.

---

## Examples

### Example 1: Basic Toggle Setup

Set up a sound on/off toggle in your settings menu:

```cpp
// 1. Create the toggler menu item.
auto soundToggler = CCMenuItemTogglerPro::create();
  
// 2. Define what happens when the toggler is clicked.
soundToggler->setToggleCallback([](CCMenuItemTogglerPro* sender) {
    static bool soundEnabled = true;
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
        CocosDenshion::SimpleAudioEngine::getInstance()->resumeBackgroundMusic();
    } else {
        CocosDenshion::SimpleAudioEngine::getInstance()->pauseBackgroundMusic();
    }
});

// 3. Add to a menu and position it.
auto menu = CCMenu::create(soundToggler, nullptr);
menu->setPosition( Vec2(200, 150) );
this->addChild(menu);
```

### Example 2: Subclassing and Extending `onClick`

Override `onClick` in a subclass to inject additional behavior while retaining base toggle logic:

```cpp
class MyMenuItemToggler : public CCMenuItemTogglerPro {
public:
    static MyMenuItemToggler* create() {
        auto ret = new MyMenuItemToggler();
        if (ret && ret->initWithNormalImage("toggle_off.png", "toggle_on.png")) {
            ret->autorelease();
            return ret;
        }
        delete ret;
        return nullptr;
    }

    // Override onClick to add a debug log.
    void onClick(CCObject* pSender) override {
        // Call base implementation to perform the toggle callback.
        CCMenuItemTogglerPro::onClick(pSender);

        // Additional custom logic.
        CCLOG("MyMenuItemToggler was clicked. New state: %s",
              this->isToggled() ? "ON" : "OFF");
    }
};
```

---

## Notes

- **Callback Ownership**: Ensure you call `setToggleCallback(...)` before the first click, or guard against a null callback to avoid crashes.
- **State Queries**: After `onClick` runs, you can query the toggled state via `isToggled()` (or your custom accessor) to perform state‑specific updates.
- **UI Thread**: Always interact with Cocos2d-x UI elements on the main thread. Do not call `onClick` or modify the callback from background threads.
- **Memory Management**: In Cocos2d-x, menu items are reference‑counted. When creating custom subclasses or storing callbacks with captures, be mindful of retain cycles.

---
```