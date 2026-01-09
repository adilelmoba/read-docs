# create

# `HoldingMenuItem::create`

Creates and initializes a new `HoldingMenuItem` instance that responds to press-and-hold and release events using user‑supplied callbacks. This is a convenience factory method that combines allocation, initialization, and autorelease management in one call.

---

## Overview

The static `create` method constructs a `HoldingMenuItem`, initializes it with a sprite and two callback functions—one for the hold action and one for the release action—then returns an autoreleased pointer to it. If initialization fails, it cleans up and returns `nullptr`. This pattern follows common Cocos2d-x conventions for object creation and memory management.

---

## Declaration

```cpp
static HoldingMenuItem* create(
    cocos2d::CCSprite* sprite,
    Function<void()>&& onHold,
    Function<void()>&& onRelease
);
```

---

## Parameters

| Name       | Type                               | Description                                                                                 |
|------------|------------------------------------|---------------------------------------------------------------------------------------------|
| `sprite`   | `cocos2d::CCSprite*`               | A pointer to the sprite that will be used as the visual representation of the menu item.   |
| `onHold`   | `Function<void()>&&`               | An rvalue reference to a callback invoked repeatedly (or once, depending on implementation) while the item is held down. |
| `onRelease`| `Function<void()>&&`               | An rvalue reference to a callback invoked when the hold ends (i.e., upon release of the item). |

> **Note on `Function<void()>`**  
> This is assumed to be a `std::function<void()>`‑like type (or a custom alias) capable of storing any callable with no parameters and no return value.

---

## Return Value

| Return Type           | Description                                                                                  |
|-----------------------|----------------------------------------------------------------------------------------------|
| `HoldingMenuItem*`    | A pointer to a newly created and autoreleased `HoldingMenuItem` if initialization succeeds. |
|                       | `nullptr` if allocation or initialization fails.                                            |

---

## Errors and Exceptions

- **Returns `nullptr`**  
  - If memory allocation for the new `HoldingMenuItem` fails (`new` throws `std::bad_alloc`), the exception propagates unless caught externally.  
  - If the internal `init(...)` method returns `false`, the freshly allocated object is deleted and `create` returns `nullptr`.

- **No other exceptions** are thrown by `create` itself beyond what `new` or the callbacks (`onHold` / `onRelease`) might throw. It is recommended to ensure callbacks are noexcept or catch exceptions within them to prevent unexpected termination.

---

## Usage Examples

### Example 1: Simple Hold-and-Release Menu Item

```cpp
#include "HoldingMenuItem.h"
#include "cocos2d.h"

using namespace cocos2d;

// ...

auto sprite = CCSprite::create("button.png");
auto item = HoldingMenuItem::create(
    sprite,
    []() {
        // Called repeatedly while the button is held.
        CCLOG("Button is being held!");
    },
    []() {
        // Called once when the button is released.
        CCLOG("Button released!");
    }
);

if (item) {
    // Position and add to a menu or layer
    item->setPosition(Vec2(200, 150));
    auto menu = CCMenu::create(item, nullptr);
    menu->setPosition(Vec2::ZERO);
    this->addChild(menu);
}
```

### Example 2: Triggering a Special Action on Hold Duration

```cpp
#include "HoldingMenuItem.h"
#include "cocos2d.h"

using namespace cocos2d;

float holdDuration = 0.0f;

auto timerLabel = Label::createWithSystemFont("Hold: 0.0s", "Arial", 24);
timerLabel->setPosition(Vec2(300, 400));
this->addChild(timerLabel);

auto buttonSprite = CCSprite::create("hold_button.png");
auto item = HoldingMenuItem::create(
    buttonSprite,
    // onHold: accumulate time and update label
    [&, timerLabel]() mutable {
        holdDuration += Director::getInstance()->getDeltaTime();
        timerLabel->setString("Hold: " + std::to_string(holdDuration) + "s");
        if (holdDuration >= 3.0f) {
            CCLOG("Special action triggered after 3 seconds!");
        }
    },
    // onRelease: reset timer
    [&]() {
        holdDuration = 0.0f;
        timerLabel->setString("Hold: 0.0s");
    }
);

if (item) {
    item->setPosition(Vec2(240, 240));
    auto menu = CCMenu::create(item, nullptr);
    menu->setPosition(Vec2::ZERO);
    this->addChild(menu);
}
```

---

## Notes & Implementation Details

- **Autorelease Pattern**  
  The returned `HoldingMenuItem` is automatically managed by Cocos2d-x’s autorelease pool. You do _not_ need to call `release()` on it manually—unless you explicitly retain it later.
- **Ownership of Callbacks**  
  The use of rvalue references (`&&`) and `std::move` ensures that the `onHold` and `onRelease` callbacks are moved into the new object, avoiding unnecessary copies.
- **Failure Handling**  
  If `init(...)` fails, the partially constructed object is cleaned up (`delete ret`), and `nullptr` is returned. Always check the return value before using the item.
- **Threading**  
  Callbacks (`onHold` / `onRelease`) will be invoked on the main/game thread (where Cocos2d-x dispatches touch/menu events). Ensure any heavy computation within these lambdas does not block the main loop.
- **Extensibility**  
  You can subclass `HoldingMenuItem` to override behaviors such as update intervals, hold thresholds, or visuals by overriding its `init`, `setState`, or related methods.

---

> **See Also:**  
> - `HoldingMenuItem::init(cocos2d::CCSprite*, Function<void()>&&, Function<void()>&&)`  
> - Cocos2d-x memory management and autorelease pool  
> - `CCMenuItem` and `cocos2d::CCMenu` documentation in Cocos2d-x API reference

# create

```markdown
# `FrameStepControl::create`

---

## Overview

`FrameStepControl::create` is a static factory method that allocates, initializes, and returns a new `FrameStepControl` instance. This method follows the Cocos2d-x memory‑management pattern: it calls the instance’s `init()` function, places the object in the autorelease pool on success, and cleans up on failure. Use this method whenever you need a managed `FrameStepControl` object configured by its default `init()` routine.

---

## Declaration

```cpp
static FrameStepControl* create();
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Return Type             | Description                                                                                           |
|:-----------------------:|:-----------------------------------------------------------------------------------------------------|
| `FrameStepControl*`     | A pointer to a newly created and initialized `FrameStepControl` object. The object is autoreleased.   |
| `nullptr`               | If the object failed to initialize (`init()` returned `false`), it will be deleted and `nullptr` is returned. |

---

## Error Handling

- This function does **not** throw C++ exceptions.
- If `init()` fails, the newly allocated object is deleted internally and `nullptr` is returned.  
- Always check the return value for `nullptr` before using the returned pointer.

---

## Usage Examples

### Example 1: Basic Creation and Scene Attachment

```cpp
#include "FrameStepControl.h"
#include "cocos2d.h"

using namespace cocos2d;

bool MyGameScene::init()
{
    if (!Scene::init()) {
        return false;
    }

    // Create the control
    FrameStepControl* frameControl = FrameStepControl::create();
    if (frameControl == nullptr) {
        CCLOG("Error: FrameStepControl initialization failed");
        return false;
    }

    // Position and add to scene
    frameControl->setPosition(Vec2(20, 20));
    this->addChild(frameControl);

    return true;
}
```

### Example 2: Creation with Configuration Before Use

```cpp
#include "FrameStepControl.h"
#include "cocos2d.h"

using namespace cocos2d;

void SomeLayer::setupFrameStepping()
{
    // Factory method handles allocation & init
    FrameStepControl* control = FrameStepControl::create();
    if (!control) {
        CCLOG("Failed to create FrameStepControl");
        return;
    }

    // Configure control (hypothetical API calls)
    control->setStepInterval(1);             // Advance one frame per user step
    control->enableManualStep(true);          // Require manual stepping
    control->setPosition(Vec2(5, Director::getInstance()->getVisibleSize().height - 25));

    // Add to current layer (autorelease pool in effect)
    this->addChild(control);

    // Optionally store a strong reference if needed beyond current frame
    control->retain();
    _persistentControls.pushBack(control);
}
```

---

## Notes

- **Memory Management**  
  - The newly created object is placed into the Cocos2d-x autorelease pool (`autorelease()`), so it will be released automatically at the end of the current frame unless you explicitly call `retain()`.  
  - If you need to keep the object around beyond a single frame (for example, storing it in a persistent container), call `retain()` and remember to `release()` it when done.
- **Initialization Pattern**  
  - This method encapsulates the typical “two‑step” Cocos2d-x initialization (`new` + `init()`).  
  - If `init()` fails, the object is deleted immediately and `nullptr` is returned—no half‑initialized object will be leaked.
- **Threading**  
  - Like most Cocos2d-x UI objects, this must be called on the main (render) thread where the autorelease pool is active.
- **Extensibility**  
  - If you subclass `FrameStepControl`, you can override `init()` to provide custom setup, and calls to `FrameStepControl::create()` will still respect your override.

---

**See Also:**  
- `FrameStepControl::init()`  
- Cocos2d-x memory management documentation (`autorelease()`, `retain()`, `release()`)  
- Cocos2d-x Scene and Node lifecycle guidelines  
```


# getId

```markdown
# `getId`

## Overview
Retrieves a human‑readable identifier for the object at runtime.  
This method is part of a polymorphic interface (it uses `override`) and is marked `[[nodiscard]]` to encourage callers to make use of the returned ID. In this particular implementation, it always returns the literal `"Frame Stepper"`.

---

## Signature
```cpp
[[nodiscard]] const char* getId() const override;
```

---

## Parameters
This method takes no parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns
| Type          | Description                                                                                 |
|---------------|---------------------------------------------------------------------------------------------|
| `const char*` | A null‑terminated, static string literal identifying this object. Never `nullptr`.         |

---

## Exceptions / Errors
This function does **not** throw exceptions and cannot fail. It simply returns a compile‑time string literal.

---

## Examples

### Example 1: Direct usage on a concrete type
```cpp
#include <iostream>

// Assume FrameStepper is the class that implements getId()
FrameStepper stepper;
std::cout << "Stepper ID: " << stepper.getId() << std::endl;
// Output:
// Stepper ID: Frame Stepper
```

### Example 2: Polymorphic usage via base‑class pointer/reference
```cpp
#include <memory>
#include <iostream>

// Assume IStepper is the base interface declaring getId()
std::unique_ptr<IStepper> stepper = std::make_unique<FrameStepper>();
std::cout << "Polymorphic Stepper ID: " << stepper->getId() << std::endl;
// Output:
// Polymorphic Stepper ID: Frame Stepper
```

### Example 3: Enforcing nodiscard
```cpp
// This will typically generate a compiler warning because of [[nodiscard]]:
stepper->getId(); 
```

---

## Notes
- **`[[nodiscard]]`**  
  Encourages callers to capture or use the returned value, avoiding silent drops of the identifier.
- **`override`**  
  Ensures this method matches and overrides a virtual function from the base class/interface.
- **Static string**  
  The returned C‑string is a static literal. It remains valid for the lifetime of the program—no deallocation or lifetime management is required.
- **Thread safety**  
  As a non‑mutable, trivial accessor returning a constant literal, this method is inherently thread‑safe.
```

Feel free to adjust class/interface names or namespaces to fit your project’s structure.

# init

```markdown
# `init`

Initializes a `CCMenuItemSpriteExtra`-derived menu item with a display sprite and user‑defined “hold” and “release” callbacks.

---

## Overview

The `init` method configures the menu item’s visual representation and binds two callback functions:

- **onHold**: Invoked continuously (or once, depending on your implementation) while the menu item is being pressed or held.
- **onRelease**: Invoked once when the touch/click is released.

Under the hood, it calls the base class `CCMenuItemSpriteExtra::init(...)` to set up the sprite, then stores the provided callbacks for later invocation when touch events occur.

---

## Signature

```cpp
bool init(
    cocos2d::CCSprite* sprite,
    Function<void()>&& onHold,
    Function<void()>&& onRelease
);
```

---

## Parameters

| Name        | Type                              | Description                                                                                                  |
|-------------|-----------------------------------|--------------------------------------------------------------------------------------------------------------|
| `sprite`    | `cocos2d::CCSprite*`              | Pointer to the sprite used as the menu item’s visual. Must not be `nullptr`.                                 |
| `onHold`    | `Function<void()>&&`              | A movable callback that is invoked while the menu item is held/pressed.                                       |
| `onRelease` | `Function<void()>&&`              | A movable callback that is invoked once when the menu item is released.                                       |

---

## Returns

**`bool`**  
- `true` if the base initialization (`CCMenuItemSpriteExtra::init`) succeeds and the callbacks have been stored.  
- `false` if the base initialization fails (e.g., invalid sprite), in which case the menu item is not usable.

---

## Exceptions / Errors

- This method does **not** throw C++ exceptions by design.
- If `sprite` is `nullptr` or base initialization fails, the method returns `false`. The caller must check the return value to ensure proper setup.

---

## Examples

### Example 1: Simple Hold & Release

```cpp
// Create a sprite for the button
auto buttonSprite = cocos2d::CCSprite::create("button.png");

// Instantiate your subclass of CCMenuItemSpriteExtra
auto menuItem = MyMenuItemSpriteExtra::create();  // Assumes a default constructor + create() helper

// Initialize with onHold/onRelease lambdas
if (menuItem->init(
        buttonSprite,
        []() {
            // onHold: called while pressing
            cocos2d::CCLog("Button is being held down");
        },
        []() {
            // onRelease: called when released
            cocos2d::CCLog("Button was released");
        }
    ))
{
    // Add to a menu and position on screen
    auto menu = cocos2d::CCMenu::create(menuItem, nullptr);
    menu->setPosition({ 240, 160 });
    this->addChild(menu);
} else {
    cocos2d::CCLog("Failed to initialize menu item");
}
```

### Example 2: Stateful Callback with Captures

```cpp
int score = 0;

// Create sprite and menu item
auto sprite = cocos2d::CCSprite::create("score_button.png");
auto scoreItem = ScoreMenuItem::create();

// Bind callbacks capturing local state
scoreItem->init(
    sprite,
    // onHold: increment score every frame while held
    [&, this]() {
        score += 1;
        this->updateScoreLabel(score);
    },
    // onRelease: reset score when released
    [&]() {
        score = 0;
        this->updateScoreLabel(score);
    }
);

// Add to your HUD layer
auto hudMenu = cocos2d::CCMenu::create(scoreItem, nullptr);
hudMenu->setPosition({ 100, 50 });
this->addChild(hudMenu);
```

---

## Notes

- **Move semantics**  
  The callbacks are passed as rvalue references (`Function<void()>&&`) and stored via `std::move`. This avoids extra copies and ensures ownership is transferred into the menu item.
- **Base-class dependency**  
  Internally, `init` calls `CCMenuItemSpriteExtra::init(sprite, nullptr, nullptr, nullptr)`. Any changes to the base-class initializer signature must be mirrored here.
- **Callback invocation**  
  The actual firing of `m_onHold()` and `m_onRelease()` should be handled in your subclass’s touch event overrides (e.g., `onTouchBegan`, `onTouchEnded`, `onTouchMoved`).
- **Threading**  
  Callbacks run on the main (render) thread along with other Cocos2d-x callbacks. Avoid long‑blocking operations inside these lambdas.
- **Error handling**  
  Always check the boolean return value. If `false`, the object is not fully initialized and should not be used or added to any menu.

---

*Document generated to assist developers in understanding and using the `init` method for custom Cocos2d-x menu items.*  
```

# init

```markdown
# `init`

## Overview
Initializes the `FrameStepControl` menu, placing a frame-stepper control on the screen that can be used to step forward through gameplay frames. The method sets up the layout, visibility, input callbacks, and update scheduling needed for the control to function within the scene graph.

## Parameters
This method overrides a base initializer and does not accept any parameters.

## Returns
- `bool`: Returns `true` if the initialization succeeded; `false` if the superclass initialization (`CCMenu::init()`) failed.

## Exceptions/Errors
- None thrown explicitly. However, initialization fails (returns `false`) if the parent class’s `init()` method fails.
- Implicit resource availability assumptions (sprite frame existence, valid scheduler, etc.) can lead to undefined behavior if those assets or systems are missing.

## Examples

### Example 1: Creating and adding the FrameStepControl
```cpp
auto frameControl = FrameStepControl::create();
if (frameControl && frameControl->init()) {
    this->addChild(frameControl);
}
```
This demonstrates creating a `FrameStepControl`, initializing it, and attaching it to the current scene. The control will appear near the top-right edge of the screen.

### Example 2: Toggling visibility using configuration
```cpp
config::set<"player.framestepper", bool>(true);
auto frameControl = FrameStepControl::create();
frameControl->init();  // Control visibility respects the configuration flag.
```
Here, the configuration entry `player.framestepper` enables the visibility of the frame-stepper button before it is instantiated.

## Notes
- The method sets the node’s position to `(0, 0)` and visibility based on the `player.framestepper` configuration flag.
- A sprite named `"GJ_arrow_01_001.png"` (flipped horizontally) is used as the visual for the `HoldingMenuItem`.
- Input callbacks toggle global flags (`s_frameStepperPressed`, `s_frameStepperDown`) used elsewhere to control frame stepping.
- The `HoldingMenuItem` is positioned near the right-center of the window (`winSize.width - 50`, `winSize.height / 2`).
- The method schedules the `update` method via `schedule(schedule_selector(FrameStepControl::update), 0.f)` to ensure the control is refreshed each frame.
- If the parent `CCMenu` cannot initialize, this method exits early with `false`, preventing partial setup.
```

# init

# `init`

```cpp
bool init(GJBaseGameLayer* bgl);
```

---

## Overview

Initializes the custom UI layer by delegating to the base `UILayer` initializer and attaching a **FrameStepControl** widget. This method is typically called during the creation of a UI overlay in a Geometry Dash mod or extension. On success, a frame‐stepping button is added to the layer (at a high Z‑order), enabling precise frame-by-frame control over the game layer.



---

## Parameters

| Name | Type                       | Description                                                                                         |
|:-----|:---------------------------|:----------------------------------------------------------------------------------------------------|
| bgl  | `GJBaseGameLayer*`         | Pointer to the base game layer into which this UI is being injected. Used by `UILayer::init(...)`. |


---

## Return Value

| Type    | Description                                                                                              |
|:--------|:---------------------------------------------------------------------------------------------------------|
| `bool`  | `true` if initialization succeeded (base `UILayer` init passed and the frame‑step control was added); <br>`false` otherwise. |


---

## Errors / Exceptions

- **Error Condition**: If `UILayer::init(bgl)` returns `false`, `init(...)` bails out immediately and returns `false`.  
- **Exceptions**: This function does **not** throw C++ exceptions. It uses a boolean return value to signal failure.

---

## Examples

### Example 1: Basic Layer Creation

```cpp
// Assume MyCustomUI inherits from UILayer and implements init(...)
auto* customLayer = MyCustomUI::create();
if (customLayer && customLayer->init(gameLayer)) {
    // Successfully initialized; add it to the scene
    this->addChild(customLayer);
} else {
    CCLOG("Failed to initialize Custom UI Layer");
}
```

### Example 2: Inline Initialization in a Scene

```cpp
class GameOverlayScene : public Scene {
public:
    virtual bool init() override {
        if (!Scene::init()) return false;

        // Create the base game layer
        auto* gameLayer = GJBaseGameLayer::create();
        this->addChild(gameLayer);

        // Create and initialize the UI overlay
        auto* uiOverlay = UILayer::create();
        if (!uiOverlay->init(gameLayer)) {
            CCLOG("UI overlay initialization failed!");
            return false;
        }
        this->addChild(uiOverlay, /*zOrder=*/ 500);

        return true;
    }
};
```

---

## Notes

- **Z‑Order**: The frame step control is added at Z‑order **1000**, ensuring it renders above most other UI elements.
- **ID Tagging**: The control receives the ID `"frame-stepper"_spr` to assist with lookups or automated tests.
- **Ownership**: Follows Cocos2d‑x conventions. The call to `addChild(...)` will retain the button; you do not need to manage its lifetime manually.
- **Extensibility**: Subclasses can override `init(...)` to add additional widgets—**always** call `UILayer::init(bgl)` first to preserve base behavior.
- **Threading**: Must be invoked on the main (render) thread; UI manipulation on other threads is not supported.

---

## Method Definition

```cpp
bool MyCustomUI::init(GJBaseGameLayer* bgl) {
    // 1. Initialize the base UI layer
    if (!UILayer::init(bgl))
        return false;

    // 2. Create and configure the frame-stepper button
    auto btn = FrameStepControl::create();
    btn->setID("frame-stepper"_spr);

    // 3. Add to this layer with a high Z-order so it floats above other elements
    this->addChild(btn, 1000);

    return true;
}
```

---

*End of Documentation*

# init

# `init`

## Overview
Initializes the player frame stepper feature within the application. Ensures configuration defaults are applied, integrates with the player tab of the GUI menu, and exposes the feature settings (such as keybind, hold behavior, delay, and speed) through the interface for user interaction.

## Parameters
This function takes no parameters.

## Returns
`void` — No return value.

## Exceptions / Errors
This function does not throw exceptions under normal operation. However, it assumes that the configuration system (`config`) and GUI menu system (`gui::MenuTab`) are properly initialized; if these subsystems are unavailable or return `nullptr`, behavior may be undefined.

## Examples

### Example 1: Initialization in Module Startup
```cpp
// Typically called during module or plugin startup to ensure the frame stepper feature is ready.
void FrameStepperModule::onLoad() {
    init(); // sets defaults and registers GUI controls
}
```

### Example 2: Re-initialization After Config Reset
```cpp
// After programmatically resetting configuration or rebuilding the menu, reapply defaults and GUI setup.
void FrameStepperModule::resetFeature() {
    init(); // ensures clean defaults and UI are restored
}
```

## Notes
- The function relies on `config::setIfEmpty` to only set defaults when the keys are not already defined, preserving any user preferences.
- GUI integration targets the existing player menu tab (`tab.player`) and adds a toggle control for enabling the frame stepper along with nested options.
- Keybind options are registered with descriptive defaults (step action bound to the `C` key) and support customizing hold behavior, delay, and speed.
- `handleKeybinds()` ensures the toggle respects the assigned input for enabling/disabling frame stepping via key shortcuts.

# isCheating

# `isCheating()`

> **Signature**
> ```cpp
> [[nodiscard]] bool isCheating() const override;
> ```

---

## Overview

The `isCheating()` method provides a convenient way to query whether the player is currently using a “frame stepper” or “cheat” mode. Internally, it reads a boolean flag from the application’s configuration system (`config::get`), using the compile‑time key `"player.framestepper"`. This function is marked `[[nodiscard]]` to encourage callers to handle the return value, and it overrides a virtual base‑class method.

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | —           |

---

## Returns

| Type  | Description |
|:-----:|:-----------|
| `bool` | `true` if the player’s frame‑stepper (cheat) mode is enabled in the configuration; `false` otherwise. |

---

## Exceptions / Errors

This function itself does not catch exceptions, so any errors thrown by the underlying configuration API will propagate to the caller. Typical scenarios include:

- **Key not found**:  
  If the `"player.framestepper"` key is missing in the configuration, the `config::get` implementation may throw a `KeyNotFoundException`, `std::out_of_range`, or a custom `ConfigException`.
- **Type mismatch**:  
  If the value associated with `"player.framestepper"` exists but cannot be converted to `bool`, a `TypeMismatchException`, `std::invalid_argument`, or similar error may be thrown.
- **Configuration not initialized**:  
  If the configuration subsystem has not been initialized before this call, an error such as `std::runtime_error` or `ConfigNotInitializedException` could occur.

Refer to your project’s configuration‑system documentation for the exact exception types.

---

## Examples

### Example 1: Conditional Game Logic

Enable debug overlays or additional logging when cheating mode is active:
```cpp
#include "PlayerController.h"
#include "Logger.h"

void GameLoop(PlayerController& player) {
    if (player.isCheating()) {
        Logger::warn("Cheat mode is ON – frame stepping enabled.");
        // Draw debug frame counter or step manually each frame
        DebugOverlay::showFrameStepperUI();
    } else {
        // Normal game update path
        player.update();
    }
}
```

### Example 2: Toggling Features at Runtime

Show a menu item state based on the cheat flag:
```cpp
#include "UI/Menu.h"
#include "PlayerController.h"

void buildMainMenu(UI::Menu& menu, PlayerController& player) {
    bool cheatMode = player.isCheating();
    menu.addItem("Enable Frame Stepper", 
                 [=]() { /* toggle code here */ },
                 /* checked = */ cheatMode);
}
```

---

## Notes

- **Compile‑time key**:  
  The call uses a C++20 feature—templated string literal—for the configuration key:  
  ```cpp
  config::get<"player.framestepper", bool>();
  ```
  This ensures the key is embedded in the type system, helping catch typos at compile time if your config library supports it.
- **`[[nodiscard]]` attribute**:  
  The compiler will emit a warning if the return value is discarded. This encourages you to handle the cheat‑mode flag instead of calling it inadvertently.
- **Override**:  
  `isCheating()` overrides a virtual base implementation, which allows different player subclasses to customize how the flag is retrieved or interpreted if necessary.
- **Thread safety**:  
  Ensure that the configuration system is thread-safe if you call `isCheating()` from multiple threads concurrently.
- **Performance**:  
  Depending on your config library’s caching strategy, each call to `config::get` may perform a lookup. If this becomes a hot path, consider caching the result or subscribing to config‑change notifications.

---

*End of Documentation for `isCheating()`*

# isDown

```markdown
# `isDown`

---

## Overview

`isDown` is a static utility function that checks whether the "frame step" key (as configured by the user) is currently pressed **or** if an internal override flag (`s_frameStepperDown`) has been set. This function is typically used in a game‑loop or debugging context to advance the application by a single frame when the designated key is held down or when programmatically forced.

---

## Declaration

```cpp
namespace framestepper {
    static bool isDown();
}
```

---

## Parameters

This function takes **no** parameters.

---

## Returns

| Type   | Description                                                                                                   |
|--------|---------------------------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if **either** the internal override flag (`s_frameStepperDown`) is set **or** the configured frame‑step key is currently pressed. Otherwise, returns `false`. |

---

## Exceptions / Errors

- **Configuration Lookup**  
  The call to `config::get<"player.framestepper.step_key", keybinds::Keys>(keybinds::Keys::C)` is assumed not to throw under normal circumstances, as it provides a default value (`keybinds::Keys::C`). If your configuration system can throw on invalid keys or missing sections, handle or catch those exceptions externally.
- **Keybind System**  
  The `keybinds::isKeyDown(...)` function is assumed to be noexcept in normal operation. If your key‑binding subsystem can fail or throw, please wrap calls accordingly.

---

## Examples

### Example 1: Polling in the Game Loop

```cpp
#include "framestepper.hpp"
#include "config.hpp"
#include "keybinds.hpp"

void gameLoop() {
    while (applicationIsRunning) {
        // If the user holds the frame-step key (or override flag) down,
        // advance the simulation by one frame.
        if (framestepper::isDown()) {
            advanceOneFrame();
        }

        renderFrame();
        processInput();
    }
}
```

### Example 2: Programmatically Forcing a Frame Step

```cpp
#include "framestepper.hpp"

// Somewhere else in your code, you might want to force a single frame step
// without waiting for user input.
void triggerDebugFrameStep() {
    // Externally set the override flag (assumed to be accessible or via a setter).
    framestepper::s_frameStepperDown = true;

    // Next time isDown() is queried in the loop, it will return true
    // and advance one frame.
}
```

---

## Notes

1. **Default Key**  
   If no configuration key is found under `"player.framestepper.step_key"`, the ASCII key `C` (`keybinds::Keys::C`) is used as the default frame-step key.
2. **Override Flag**  
   The static boolean `s_frameStepperDown` allows external code to bypass the key‑press check completely. Make sure to reset it to `false` after use if you only want a single-frame override.
3. **Thread Safety**  
   Neither `config::get` nor `keybinds::isKeyDown` is guaranteed thread‑safe by this function signature. If you call `isDown()` from multiple threads, ensure your key‑binding and configuration layers are synchronized appropriately.
4. **Performance**  
   As this function may be called every frame, keep its implementation lightweight. Both configuration lookups and key‑state queries should ideally be cached or optimized for frequent polling.
```

# isPressed

```markdown
# `FrameStepper::isPressed`

---

## Overview

`FrameStepper::isPressed` is a static utility function that determines whether the user has requested a single‐frame advance (frame step) in the application. It checks two conditions:

1. A manual override flag (`s_frameStepperPressed`), which can be set programmatically by other parts of the system.
2. A configured “step” key bind (defaults to the **C** key) via the `config` subsystem and the `keybinds` module.

If either condition is true, the function reports that the frame‐step action has been triggered.

---

## Declaration

```cpp
// FrameStepper.h (or appropriate header)
class FrameStepper {
public:
    /// Returns true if the frame‐step request is active (override flag or key pressed).
    static bool isPressed();
private:
    /// Internal flag that can be toggled programmatically.
    static bool s_frameStepperPressed;
};
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
| :-------: | :--: | :---------- |
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                   |
| :---------: | ------------------------------------------------------------- |
| `bool`      | `true` if a frame‐step operation should occur; `false` otherwise. |

---

## Exceptions / Errors

- **No exceptions** are thrown directly by `isPressed()`.
- However, it internally calls `config::get<>()` and `keybinds::isKeyPressed()`.  
  If your configuration subsystem is set to throw on missing keys or type mismatches, those exceptions may propagate through this call.

---

## Examples

### Example 1: Basic Polling in the Main Loop

```cpp
#include "FrameStepper.h"

void GameLoop::update(float deltaTime) {
    // If the user requests a frame step, pause normal updates and advance by one frame.
    if (FrameStepper::isPressed()) {
        advanceOneFrame();
        return; // Skip the rest of the update until next step.
    }

    // Normal update logic...
    physics.update(deltaTime);
    ai.update(deltaTime);
    renderer.render();
}
```

### Example 2: Manual Override via GUI Button

```cpp
#include "FrameStepper.h"
#include "GUI.h"

void DebugOverlay::draw() {
    // Display a "Step Frame" button in the debug menu.
    if (GUI::Button("Step Frame")) {
        // Programmatically set the override flag so next update() sees a frame step.
        FrameStepper::s_frameStepperPressed = true;
    }
}

void GameLoop::update(float deltaTime) {
    if (FrameStepper::isPressed()) {
        advanceOneFrame();
        // Reset override flag immediately after stepping.
        FrameStepper::s_frameStepperPressed = false;
        return;
    }
    // ... normal updates ...
}
```

---

## Notes

- **Configuration Key**:  
  The key bind is read from the configuration path `"player.framestepper.step_key"`.  
  If this key is not present or has an invalid value, `config::get` will return the default (`keybinds::Keys::C`).

- **Override Flag**:  
  `s_frameStepperPressed` is a static member designed for programmatic control (e.g., GUI buttons or scripted commands).  
  After handling a frame‐step request via this flag, you should reset it to `false` to avoid repeated stepping.

- **Thread Safety**:  
  Access to `s_frameStepperPressed` is **not** synchronized internally.  
  If you set or reset this flag from multiple threads, ensure you use proper locking or atomic operations.

- **Keybind Lookup**:  
  On each call, the function fetches the latest key bind from the config subsystem.  
  This allows users to change their key binds at runtime without restarting the application.

---
```

# onModify

# `onModify`

---

## Overview

The `onModify` function is a static hook callback designed to configure and apply modifications to the game’s update loop. Specifically, it ensures that the scheduler update runs at the highest priority (to prevent conflicts with any speed-hack mechanisms) and toggles all the frame‐stepping hooks controlled by the player’s “framestepper” feature.

---

## Declaration

```cpp
static void onModify(auto& self);
```

---

## Parameters

| Name | Type    | Description |
|:----:|:--------|:------------|
| `self` | `auto&` | Reference to the current hook/modification context or object. This is typically supplied by the hooking framework and can be used to query or modify hook metadata. |

---

## Returns

| Type | Description |
|:----:|:------------|
| `void` | This function does not return a value. It applies side effects via internal macros. |

---

## Errors & Exceptions

This function does **not** throw exceptions. All operations rely on compile‑time or framework‑supplied macros:

- If the hooking framework is not initialized properly, the macros inside may fail to expand or register hooks silently.
- Misuse of priority or toggle macros may result in undefined behavior at runtime, but no C++ exceptions will be emitted by `onModify` itself.

---

## Usage Examples

Below are two practical examples illustrating how `onModify` might be registered and invoked within a typical C++ hooking/modification framework.

---

### Example 1: Registering `onModify` in a Custom Hook Manager

```cpp
#include "HookManager.hpp"
#include "ModCallbacks.hpp"

void setupModifications() {
    // Register the onModify callback for our "player" module
    HookManager::getInstance()
        .registerHook("player", "onModify", &ModCallbacks::onModify);
}

// Somewhere in initialization code
int main() {
    setupModifications();
    // Start the game loop or scheduler
    Game::run();
    return 0;
}
```

**What happens here?**

1. We register `onModify` under the “player” module.
2. When the hook framework reaches its modification phase (e.g., before each scheduler update), it calls `ModCallbacks::onModify(self)`.
3. `onModify` sets the scheduler’s priority and toggles frame-step hooks.

---

### Example 2: Conditional Hook Toggling Based on User Input

```cpp
#include "Settings.hpp"
#include "ModCallbacks.hpp"

static bool isFrameSteppingEnabled() {
    // Read the setting from a config file or UI toggle
    return Settings::getBool("player", "framestepperEnabled", false);
}

static void conditionalOnModify(auto& self) {
    FIRST_PRIORITY("cocos2d::CCScheduler::update");

    if (isFrameSteppingEnabled()) {
        // Enable all frame-stepper hooks
        HOOKS_TOGGLE_ALL("player.framestepper");
    } else {
        // Disable frame-stepper hooks if the user turned it off
        HOOKS_TOGGLE_ALL("player.framestepper", false);
    }
}

// Registration
int main() {
    HookManager::getInstance()
        .registerHook("player", "onModify", &conditionalOnModify);
    Game::run();
    return 0;
}
```

**Key points:**

- We check a runtime setting (`framestepperEnabled`) before toggling hooks.
- The second argument to `HOOKS_TOGGLE_ALL` (a boolean) controls whether to enable or disable those hooks.

---

## Notes & Implementation Details

- **`FIRST_PRIORITY` Macro**  
  Ensures that the specified method (`cocos2d::CCScheduler::update`) runs before any lower‐priority detours. This is crucial for preventing conflicts with external speed-hack utilities.

- **`HOOKS_TOGGLE_ALL` Macro**  
  Toggles (enables/disables) all hooks under a named namespace (in this case, `player.framestepper`). When called without a second argument, it defaults to enabling the hooks. Supplying `false` explicitly disables them.

- **Why a Static Function?**  
  Making `onModify` static allows the hooking framework to invoke it without needing to instantiate an object of its containing class. It simplifies lifecycle management of hook callbacks.

- **Threading & Concurrency**  
  Since this hook runs in the scheduler context (often on the main thread), it must not perform long‐running or blocking operations. All operations here are macro invocations that register or unregister other hooks but do not spin up new threads.

- **Order of Invocation**  
  The invocation order of hook callbacks is determined by their assigned priority. `FIRST_PRIORITY` ensures `onModify`’s effects are applied before other hooks labeled with standard or lower priorities.

---

*End of Documentation*

# selected

# `selected()`

---

## Overview

The `selected()` method is an override of the base-class `CCMenuItemSpriteExtra::selected()` in Cocos2d-x‑style menu items. Its primary purpose is twofold:

1. **Invoke Base Behavior**: Calls the parent implementation (`CCMenuItemSpriteExtra::selected()`) to ensure all default selection logic (e.g., visual highlighting or state changes) is applied.
2. **Trigger Custom “Hold” Callback**: Executes a user‑provided callback (`m_onHold`) whenever the menu item enters the selected (pressed-and-held) state.

This allows developers to attach custom behavior when a menu item is pressed without having to reimplement the entire selection mechanism.

---

## Signature

```cpp
void selected() override;
```

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description |
| :-------: | :--: | :---------- |
| —         | —    | This function has no parameters. |

---

## Returns

| Return Type | Description                              |
| :---------: | ---------------------------------------- |
| `void`      | No return value is produced.             |

---

## Exceptions / Errors

- **No explicit C++ exceptions** are thrown by this method itself.
- **Caveat**: If `m_onHold` is uninitialized or holds an invalid callable, invoking `m_onHold()` can lead to undefined behavior (e.g., a crash).  
  - **Recommendation**: Always assign a valid callback (even if it’s a no-op) before the menu enters the scene.

---

## Usage Examples

### Example 1: Assigning a Lambda Callback for “Hold”

```cpp
// 1. Create a CCMenuItemSpriteExtra-derived object
auto myMenuItem = CCMenuItemSpriteExtra::create(
    /* normal sprite */   CCSprite::create("button_normal.png"),
    /* selected sprite */ CCSprite::create("button_selected.png")
);

// 2. Provide a custom onHold callback via setter or direct member access
myMenuItem->setOnHold([]() {
    CCLOG("Menu item is being held down!");
});

// 3. Add it to your menu or parent node
auto menu = CCMenu::create(myMenuItem, nullptr);
menu->setPosition(Vec2(200, 200));
this->addChild(menu);
```

In this example, every time the user presses and holds the menu item, the lambda prints a log message.

---

### Example 2: Subclassing to Customize Behavior

```cpp
class CustomMenuItem : public CCMenuItemSpriteExtra {
public:
    static CustomMenuItem* create(
        cocos2d::Sprite* normal,
        cocos2d::Sprite* selected,
        std::function<void()> onHoldCallback
    ) {
        CustomMenuItem* item = new (std::nothrow) CustomMenuItem();
        if (item && item->initWithNormalSprite(normal, selected)) {
            item->autorelease();
            item->setOnHold(std::move(onHoldCallback));
            return item;
        }
        CC_SAFE_DELETE(item);
        return nullptr;
    }

    // Override selected() to hook into the press-and-hold event
    void selected() override {
        // 1. Preserve parent behavior (visuals, state, etc.)
        CCMenuItemSpriteExtra::selected();

        // 2. Execute our custom on-hold action
        m_onHold();
    }
};

// Usage in a scene or layer:
auto customItem = CustomMenuItem::create(
    CCSprite::create("play_normal.png"),
    CCSprite::create("play_selected.png"),
    []() {
        CCLOG("CustomMenuItem was held; start the game!");
    }
);
auto menu = CCMenu::create(customItem, nullptr);
menu->setPosition(Vec2(150, 150));
this->addChild(menu);
```

Here, `CustomMenuItem` packages both initialization and the hold-callback pattern into a reusable factory method.

---

## Notes

- **Callback Initialization**:  
  Ensure `m_onHold` is set (e.g., via `setOnHold(...)`) _before_ the menu item is added to the scene graph. If left unset, calling `m_onHold()` may dereference a null or empty function object.
  
- **Thread Safety**:  
  Cocos2d-x rendering and event callbacks typically occur on the main thread. Avoid performing long-running tasks inside `m_onHold`; offload heavy work to another thread or schedule it later.
  
- **Extensibility**:  
  Because `selected()` is virtual, you can override it in subclasses to introduce additional pre- or post-selection logic but remember to call the base-class implementation (`CCMenuItemSpriteExtra::selected()`) first to keep default behaviors intact.

- **Consistency with `unselected()`**:  
  If you override `selected()`, consider also handling the `unselected()` state (when the user lifts their finger or cursor) to maintain a symmetrical press-and-hold/release workflow.

---

*End of Documentation*

# unselected

# `unselected()`

---

## Overview

The `unselected()` method is an override of `CCMenuItemSpriteExtra::unselected()` that handles the transition of a menu item from the *selected* to the *unselected* state. In addition to performing the base-class logic (e.g., visual state restoration), it invokes a user‑supplied callback (`m_onRelease`) to notify the application that the menu item has been released (i.e., the touch/click has ended).

---

## Method Signature

```cpp
void unselected() override;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | Does not return any value. |

---

## Exceptions / Errors

This method is not expected to throw exceptions under normal operation. However, ensure that:

- The base-class `CCMenuItemSpriteExtra::unselected()` is properly initialized.
- The `m_onRelease` callback (e.g., a `std::function<void()>`) has been set before this method is invoked.

---

## Examples

Below are two common usage scenarios. In both examples, we assume a subclass or factory function has been used to assign a callback to `m_onRelease`.

### Example 1: Using a lambda to handle release logic

```cpp
// Create a CCMenuItemSpriteExtra (or a derived type) and set up the onRelease callback.
auto normalSprite   = CCSprite::create("button_normal.png");
auto selectedSprite = CCSprite::create("button_selected.png");

auto menuItem = CCMenuItemSpriteExtra::create(
    normalSprite,
    selectedSprite,
    []() {
        // This code runs when the item transitions to unselected (released).
        CCLOG("Menu item released – performing action!");
    }
);

// Add to menu and layer as usual
auto menu = CCMenu::create(menuItem, nullptr);
menu->setPosition( Vec2::ZERO );
this->addChild(menu);
```

### Example 2: Subclassing and overriding unselected()

```cpp
class MyMenuItem : public CCMenuItemSpriteExtra {
public:
    // Factory method to simplify creation
    static MyMenuItem* createWithCallback(
        CCSprite* normal, 
        CCSprite* selected, 
        const std::function<void()>& onRelease
    ) {
        MyMenuItem* item = new (std::nothrow) MyMenuItem();
        if (item && item->initWithNormalSprite(normal, selected, nullptr)) {
            item->autorelease();
            item->setOnRelease(onRelease);
            return item;
        }
        CC_SAFE_DELETE(item);
        return nullptr;
    }

    // Override unselected() to extend behavior
    void unselected() override {
        // Call base implementation (e.g., resets sprite state)
        CCMenuItemSpriteExtra::unselected();
        // Then notify the callback
        m_onRelease();
    }
};

// Usage:
auto myItem = MyMenuItem::createWithCallback(
    CCSprite::create("btn_up.png"),
    CCSprite::create("btn_down.png"),
    []() {
        CCLOG("MyMenuItem::unselected() triggered.");
    }
);
```

---

## Notes

- **Base-class invocation**: It is critical to call `CCMenuItemSpriteExtra::unselected()` first to ensure that any built‑in state changes (visual or otherwise) are applied before firing the callback.
- **Callback safety**: Make sure `m_onRelease` is a valid callable (non-null) before the method is invoked to avoid undefined behavior.
- **UI thread**: If your callback touches UI elements, ensure it runs on the main thread (Cocos2d-x typically invokes these methods on the main thread).
- **Extensibility**: You can further override `selected()`, `activate()`, and other CCMenuItem lifecycle methods to create richer menu interactions.
- **Memory management**: When creating menu items in Cocos2d-x, follow the engine’s conventions (`create()/init()/autorelease()`) to avoid leaks or premature deallocation.

# update

# `update`

```cpp
void update(float dt) override {
    this->setVisible(config::get<"player.framestepper", bool>());
}
```

---

## Overview

The `update` method is an overridden virtual function intended to be called once per frame (or tick) in a game or real-time simulation loop. Its primary responsibility is to synchronize the visibility of the current object with a user-configurable setting named `"player.framestepper"`. In practice, this allows users or developers to toggle the visibility of a framestepper overlay (or any debug widget) at runtime via configuration.

---

## Parameters

| Name | Type   | Description                                                                                   |
|:----:|:------:|:----------------------------------------------------------------------------------------------|
| dt   | `float`| The elapsed time (in seconds) since the last update call. Useful for time-based animations.  |

---

## Returns

```cpp
void
```
This function does not return a value.

---

## Exceptions / Errors

- **Configuration Lookup Failure**  
  If the configuration system (`config::get<...>`) throws an exception on a missing or invalid key, this method will propagate that exception.  
- **Type Mismatch**  
  If the type parameter (`bool`) does not match the stored value for `"player.framestepper"`, an exception or assertion may occur, depending on the implementation of `config::get`.

> **Note:** Ensure that the key `"player.framestepper"` is properly defined in the configuration file or registry prior to calling `update` to avoid runtime errors.

---

## Examples

### Example 1: Basic Game Loop Integration

In a typical game engine, each game object implements `update` and is invoked by the main loop:

```cpp
class FrameStepperOverlay : public GameComponent {
public:
    void update(float dt) override {
        // Show or hide the overlay based on user config
        this->setVisible(config::get<"player.framestepper", bool>());
    }
};

// --- Somewhere in your engine ---
std::vector<std::unique_ptr<GameComponent>> components;
// ... (components populated elsewhere)
while (gameIsRunning) {
    float dt = timer.getDeltaTime();
    for (auto& comp : components) {
        comp->update(dt);
    }
    renderAll();
}
```

---

### Example 2: Unit Test for Visibility Toggle

You can write a unit test that simulates toggling the configuration flag and then calls `update` to verify visibility changes.

```cpp
#include <gtest/gtest.h>

// Stub GameComponent with visibility flag for testing
class StubComponent : public GameComponent {
public:
    bool visibleBefore = false;
    bool visibleAfter  = false;

    void setVisible(bool v) override {
        if (!visibleBefore) {
            visibleBefore = true;
        }
        visibleAfter = v;
    }

    void update(float dt) override {
        setVisible(config::get<"player.framestepper", bool>());
    }
};

TEST(FrameStepperUpdateTest, TogglesVisibilityBasedOnConfig) {
    // Setup: ensure config key exists
    config::set<"player.framestepper">(true);

    StubComponent c;
    c.visibleBefore = false;
    c.visibleAfter  = false;

    // Call update
    c.update(1.0f);

    // Verify that setVisible was called and visibility matches config
    EXPECT_TRUE(c.visibleBefore);
    EXPECT_TRUE(c.visibleAfter);

    // Toggle off
    config::set<"player.framestepper">(false);
    c.visibleBefore = c.visibleAfter = false;

    c.update(1.0f);
    EXPECT_TRUE(c.visibleBefore);
    EXPECT_FALSE(c.visibleAfter);
}
```

---

## Notes

- **Unused `dt` Parameter:**  
  Although the `dt` (delta time) parameter is provided by the game loop, it is not used in this implementation. If future enhancements require time-based transitions (e.g., fade in/fade out), consider leveraging `dt` within `update`.
  
- **Compile-Time Configuration Key:**  
  The key `"player.framestepper"` is a compile-time string literal template parameter. This design can help catch typos at compile time if your configuration system supports `constexpr` checks.
  
- **Thread Safety:**  
  If your configuration system is modified at runtime from multiple threads, ensure that `config::get` and `config::set` are thread-safe to prevent data races.
  
- **Performance Considerations:**  
  Accessing a configuration lookup every frame could be expensive depending on the implementation. If the value is unlikely to change often, consider caching the boolean and subscribing to change notifications rather than querying each frame.
  
- **Override Requirements:**  
  Marking this method with `override` ensures that the base class contains a `virtual void update(float)` signature. Any mismatch will result in a compile-time error, improving safety.

---

*Document generated on:* YYYY‑MM‑DD by Expert Software Engineer

# update

```markdown
# `update` Method Documentation

```cpp
// In the derived game or editor layer
void update(float dt) override;
```

---

## Overview

The `update` method is an override of `GJBaseGameLayer::update` that injects optional **frame‑stepping** logic into both gameplay and level‑editor playback. Its primary responsibilities are:

1. **Context Check**  
   - **Play Layer**: Only advance frames when the level is running (not paused, not completed, started, and the player is alive).  
   - **Level Editor**: Only advance frames when the editor is in playback mode.

2. **Frame‑Stepping**  
   - When enabled via configuration and input, freeze the game by passing `dt = 0` on each tick except when a “step” is requested.
   - Support single‑press stepping or continuous stepping when holding the step key, with configurable delay and repeat rate.

3. **Fallback**  
   - If neither a playable layer nor an editor playback is detected, or if the context conditions fail, simply call the base‑class update with the original `dt`.

---

## Method Signature

```cpp
void update(float dt) override;
```

---

## Parameters

| Name | Type    | Description                                                                 |
|:----:|:-------:|:------------------------------------------------------------------------------|
| `dt` | `float` | Delta‑time (in seconds) since the last frame/update.                          |

---

## Return Value

| Type  | Description                                       |
|:-----:|:--------------------------------------------------|
| `void`| This method does not return a value.              |

---

## Exceptions / Errors

This method does not explicitly throw exceptions. However, be aware of the following potential runtime issues:

- **Null‑pointer access**  
  - `utils::get<PlayLayer>()` or `utils::get<LevelEditorLayer>()` may return `nullptr` if those layers are not instantiated; the code guards against direct access in those cases.
- **Configuration retrieval**  
  - `config::get<T>(key, defaultValue)` is expected to return the default if the key does not exist; ensure your config system behaves similarly to avoid missing‑key errors.

---

## Configuration Keys

| Key                                             | Type    | Default | Description                                                                                         |
|:------------------------------------------------|:-------:|:-------:|:----------------------------------------------------------------------------------------------------|
| `"player.framestepper.hold"`                    | `bool`  | `false` | Enable continuous stepping when holding the step key (versus only on discrete presses).            |
| `"player.framestepper.hold_speed"`              | `int`   | `5`     | Number of engine ticks between automatic steps once the hold delay has passed.                     |
| `"player.framestepper.hold_delay"`              | `float` | `0.25f` | Grace period (in seconds) after the first key‑down before continuous stepping begins.               |

---

## Examples

### Example 1: Basic Game Frame‑Stepping

Enable single‑press frame‑stepping in gameplay. The game will freeze until you press the bound step key (`FrameStepper::isPressed()`).

```cpp
// Somewhere in initialization:
config::set<bool>("player.framestepper.hold", false);
FrameStepper::bindKey(MyInput::Key::Space);  // e.g. spacebar = next frame

// In your game loop:
float delta = gameTimer.getDeltaTime();
myGameLayer->update(delta);  // Only advances when Space is pressed
renderScene();
```

### Example 2: Continuous Hold‑to‑Step in Level Editor

Allow holding the frame‑step key to advance frames automatically in editor playback, with a short delay and repeat rate.

```cpp
// Configuration (e.g. in an .ini or at startup):
config::set<bool>("player.framestepper.hold", true);
config::set<int>("player.framestepper.hold_speed", 8);    // 8 ticks between steps
config::set<float>("player.framestepper.hold_delay", 0.15f);

// Bind your preferred key:
FrameStepper::bindKey(MyInput::Key::RightBracket);

// During the editor's playback mode:
float dt = editorClock.getDeltaTime();
editorLayer->update(dt);  // Frames auto-step when ] is held, after 0.15s delay
editorRenderer.draw();
```

---

## Notes & Implementation Details

1. **Context‑aware “usable” check**  
   ```cpp
   bool usable = false;
   if (auto playLayer = utils::get<PlayLayer>()) {
       usable = !playLayer->m_isPaused
                && !playLayer->m_hasCompletedLevel
                && playLayer->m_started
                && !playLayer->m_player1->m_isDead;
   }
   else if (auto editor = utils::get<LevelEditorLayer>()) {
       usable = (editor->m_playbackMode == PlaybackMode::Playing);
   }
   ```
   - If `usable == false`, the original `dt` is forwarded to `GJBaseGameLayer::update(dt)` immediately.

2. **Frame‑Step Decision**  
   - **Single‑press mode**: `shouldStep = FrameStepper::isPressed();`
   - **Hold‑to‑step mode**:  
     - Maintain `s_holdDelayTimer` (accumulated real‑time since first press).  
     - Maintain `s_holdAdvanceTimer` (counts engine ticks to respect `hold_speed`).  
     - After the first press, wait at least `hold_delay` seconds, then step every `hold_speed` ticks.

3. **Delta‑Time Override**  
   ```cpp
   dt = shouldStep
        ? 1.0f / utils::getTPS()    // advance exactly one tick
        : 0.0f;                     // freeze simulation
   GJBaseGameLayer::update(dt);
   ```
   - Passing `dt = 0` effectively pauses all in‑game physics, animations, and logic until the next step.

4. **Static State Variables**  
   - `s_holdDelayTimer`, `s_holdAdvanceTimer`, and `s_frameStepperPressed` are presumed `static` members, preserving hold‑timers across consecutive `update` calls.

5. **Extensibility**  
   - You can add more granular checks (e.g., a “loading” state) by extending the `usable` logic.
   - This pattern can be reused for network replay, video capture, or other scenarios where manual frame control is desired.

---

_Authored by: Expert Software Engineer_  
_Last updated: YYYY‑MM‑DD_  
```

# create

# `FrameStepControl::create`

```cpp
static FrameStepControl* create();
```

---

## Overview

`FrameStepControl::create` is a factory (static constructor) method that encapsulates the allocation and initialization of a `FrameStepControl` object. It follows the typical Cocos2d-x “create” pattern:

- Allocates a new instance on the heap.
- Calls the instance’s `init()` method.
- If initialization succeeds, registers the object with the autorelease pool and returns it.
- If initialization fails, cleans up and returns `nullptr`.

This ensures that callers get a fully initialized, autoreleased `FrameStepControl` or `nullptr` on failure, avoiding memory leaks and enforcing a consistent initialization pattern.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | N/A         |

---

## Returns

| Return Type            | Description                                                                                           |
|------------------------|-------------------------------------------------------------------------------------------------------|
| `FrameStepControl*`    | A pointer to a newly created and initialized `FrameStepControl` object. The object is autoreleased, so it will be cleaned up automatically unless retained. Returns `nullptr` if allocation or initialization fails. |

---

## Exceptions / Errors

| Condition                                                  | Behavior                                                                                                                |
|------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| Memory allocation failure (`new` throws `std::bad_alloc`)  | Exception propagates (unless exceptions are disabled).                                                                 |
| `init()` returns `false`                                   | The partially constructed object is deleted and the method returns `nullptr`. No exception is thrown in this path.      |

> **Note:** In environments where exceptions are disabled or `new (std::nothrow)` is used, a failed allocation may return `nullptr`. In such a configuration, calling methods on a `nullptr` will lead to undefined behavior.

---

## Examples

### Example 1: Basic Usage

```cpp
// Create a FrameStepControl and add it to the current scene (or layer).
auto stepControl = FrameStepControl::create();
if (stepControl) {
    // Position it at the bottom‑right corner
    stepControl->setPosition(Vec2(Director::getInstance()->getVisibleSize() - stepControl->getContentSize()));
    this->addChild(stepControl);
} else {
    CCLOG("Failed to create FrameStepControl.");
}
```

### Example 2: Retaining for Extended Lifetime

```cpp
// If you need to keep the control alive beyond the current autorelease pool cycle:
auto stepControl = FrameStepControl::create();
if (stepControl) {
    stepControl->retain();    // Prevent automatic cleanup
    // ... use stepControl over multiple frames ...
    // When done:
    stepControl->release();   // Balance the retain
} else {
    CCLOG("FrameStepControl initialization failed, cannot retain.");
}
```

### Example 3: Chained Initialization & Configuration

```cpp
// Immediately configure your control after creation.
if (auto ctrl = FrameStepControl::create()) {
    ctrl->setStepDuration(0.1f);
    ctrl->setLoopEnabled(true);
    this->addChild(ctrl);
} else {
    CCLOG("Unable to initialize frame‑step controller");
}
```

---

## Notes

- **Autorelease Pattern**  
  The returned object is placed in the Cocos2d-x autorelease pool. It will be automatically released at the end of the current frame, unless you explicitly call `retain()`.
- **Initialization Logic**  
  All heavy‐lifting setup should occur inside the `init()` method. This factory function only forwards initialization and error‐handles its result.
- **Safety**  
  By deleting the object on failed initialization (`init()` returns `false`), this method prevents memory/resource leaks.
- **Threading**  
  The autorelease pool lives on the main thread in Cocos2d-x. Calling `create()` from a secondary thread may lead to unexpected behavior unless you manage your own autorelease pool.
- **Customization**  
  If you extend `FrameStepControl`, be sure to override `init()` (calling `Super::init()`), and keep the factory pattern consistent for your subclasses.

---

*Document generated on ⟨DATE⟩ by the Cocos2d-x Documentation Toolchain.*

# init

# `init`

## Overview
Initializes the `FrameStepControl` menu component responsible for rendering and handling the frame stepper control used to advance frames manually. This method configures visibility based on user settings, positions the control on screen, creates the interactive button, and schedules the update loop that monitors input state.

## Parameters
This method does not accept any parameters.

## Returns
- `bool`: Returns `true` if initialization succeeds, otherwise `false`. Initialization fails if the base `CCMenu::init()` call fails.

## Exceptions / Errors
- Returns `false` when the parent `CCMenu::init()` method fails, preventing the control from being created.
- If the required sprite frame (`"GJ_arrow_01_001.png"`) is unavailable, the `createWithSpriteFrameName` call will return `nullptr`, potentially causing a null-dereference when used. Ensure the sprite frame cache is populated before calling `init`.

## Examples

### Example 1: Creating and displaying the frame stepper control
```cpp
auto frameStepper = FrameStepControl::create();
if (frameStepper && frameStepper->init()) {
    this->addChild(frameStepper);
}
```
This snippet creates an instance of `FrameStepControl`, initializes it, and adds it to the current scene graph, making the frame stepper available to the player.

### Example 2: Ensuring config enables the frame stepper before showing
```cpp
if (config::get<"player.framestepper", bool>()) {
    auto control = FrameStepControl::create();
    if (control && control->init()) {
        director->getRunningScene()->addChild(control);
    }
}
```
This example checks user configuration first, and only creates and initializes the control when the frame stepper feature is enabled.

## Notes
- Visibility of the frame stepper is tied directly to the `player.framestepper` configuration flag, so toggling that option will hide or show the control.
- The control schedules its `update` loop with `schedule_selector`, allowing it to respond continuously to input states (`s_frameStepperPressed`, `s_frameStepperDown`).
- `HoldingMenuItem` invokes lambda callbacks: one that sets the frame stepper as pressed/down, and another that clears the down state.
- The sprite is flipped horizontally (`setFlipX(true)`) to indicate backward stepping, and it is positioned near the right edge of the screen.
- Make sure the sprite frame `"GJ_arrow_01_001.png"` is preloaded via the `CCSpriteFrameCache` before initializing this control.

# update

```markdown
# `update`

---

## Overview

`update` is an overridden frame‑update hook that synchronizes the visible state of the object with the value of a configuration flag. Each time the engine or application calls `update` (typically once per frame), this method reads the `"player.framestepper"` boolean flag from the global configuration and sets the node’s visibility accordingly.  

In short, it makes the object appear or disappear dynamically based on the runtime configuration setting for `player.framestepper`.

---

## Function Signature

```cpp
void update(float dt) override;
```

---

## Parameters

| Name | Type   | Description                                                                                                                                   |
| ---- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `dt` | `float` | Time elapsed (in seconds) since the last frame. This parameter is inherited from the base class’s update signature and is currently unused. |

---

## Returns

This function does not return a value.

| Return Type | Description                  |
| ----------- | ---------------------------- |
| `void`      | No return value.             |

---

## Exceptions / Errors

- **Configuration Lookup Failure**  
  If the key `"player.framestepper"` is missing or cannot be converted to a `bool`, `config::get<"player.framestepper", bool>()` may throw a configuration-related exception (e.g., `config::KeyNotFoundError` or `config::TypeMismatchError`).  
- **No Other Exceptions**  
  This method itself does not explicitly throw any other exceptions.

---

## Examples

### Example 1: Basic Game Loop Integration

```cpp
class FrameStepperNode : public GameNode {
public:
    void update(float dt) override {
        // Automatically hides or shows this node every frame
        this->setVisible(config::get<"player.framestepper", bool>());
    }
};

// Somewhere in your main loop:
FrameStepperNode* stepper = new FrameStepperNode();
gameScene->addChild(stepper);

while (gameIsRunning) {
    float deltaTime = clock.tick();
    gameScene->update(deltaTime);
    gameScene->render();
}
```

### Example 2: Toggling via Console or Debug UI

Suppose you have a debug console that lets you toggle features at runtime:

```cpp
// Toggle command in debug console
void toggleFrameStepperCommand() {
    bool current = config::get<"player.framestepper", bool>();
    config::set<"player.framestepper", bool>(!current);
    std::cout << "[Debug] player.framestepper set to " << (!current ? "ON" : "OFF") << "\n";
}

// In your game setup:
debugConsole.registerCommand("toggle_framestepper", &toggleFrameStepperCommand);

// The FrameStepperNode will automatically hide/show on next frame update.
```

---

## Notes

- **Unused `dt` Parameter**  
  The `dt` parameter is provided by the game engine’s base-class signature. This specific override does not use `dt`, but it must remain in the signature to satisfy the interface.
- **Performance Consideration**  
  Reading from the configuration every frame is generally low‑cost for a single flag, but if you plan to query many settings per frame, consider caching values or listening to a configuration‑change event.
- **Thread Safety**  
  Ensure that your configuration subsystem is thread‑safe if you plan to modify settings (e.g., via a separate debug thread) while the game loop is running.
- **Visibility vs. Activation**  
  This method only affects visibility (`setVisible`), not the actual activation or physics of the node. If hidden nodes still consume resources, consider calling `setActive(false)` or a similar API in tandem.
```



# create

# `HoldingMenuItem::create` Documentation

---

## Overview

The `create` function is a factory method for creating and initializing a `HoldingMenuItem` instance. A `HoldingMenuItem` is a customizable menu item (based on Cocos2d-x’s `CCMenuItem`) that fires two separate callbacks:

1. **onHold**: Invoked repeatedly (or once, depending on implementation) while the item is being held/pressed.
2. **onRelease**: Invoked once when the hold/press is released.

This method handles object allocation, initialization, and autorelease management in a single call, returning a fully initialized menu item or `nullptr` on failure.

---

## Function Signature

```cpp
static HoldingMenuItem* create(
    cocos2d::CCSprite*       sprite,
    Function<void()>&&       onHold,
    Function<void()>&&       onRelease
);
```

---

## Parameters

| Name       | Type                           | Description                                                                                                                                     |
|------------|--------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `sprite`   | `cocos2d::CCSprite*`           | A pointer to the sprite to be displayed by this menu item. This sprite represents the visual state of the item.                                 |
| `onHold`   | `Function<void()>&&`           | A callable (typically a lambda or `std::function<void()>`) to execute while the item is being held down. Uses move semantics for efficiency.    |
| `onRelease`| `Function<void()>&&`           | A callable (typically a lambda or `std::function<void()>`) to execute when the press/hold is released. Uses move semantics for efficiency.       |

> **Note:** In Cocos2d-x, `Function<void()>` is an alias for `std::function<void()>`.

---

## Returns

| Return Type       | Description                                                                                                   |
|-------------------|---------------------------------------------------------------------------------------------------------------|
| `HoldingMenuItem*`| A pointer to an autoreleased and initialized `HoldingMenuItem` on success.                                      |
| `nullptr`         | If initialization fails (e.g., `init(...)` returns `false`) or memory allocation fails.                        |

---

## Exceptions / Errors

- **Memory Allocation Failure**  
  - If `new HoldingMenuItem()` fails to allocate memory, a `std::bad_alloc` exception may be thrown (depending on your build flags).  
- **Initialization Failure**  
  - If `ret->init(sprite, std::move(onHold), std::move(onRelease))` returns `false`, the created object is deleted and the function returns `nullptr`.

---

## Examples

### 1. Basic Usage

```cpp
#include "HoldingMenuItem.h"
#include "cocos2d.h"

using namespace cocos2d;

void setupMenuLayer() {
    // Create a sprite for the menu item
    auto buttonSprite = CCSprite::create("button.png");

    // Define hold and release callbacks
    auto onHoldCallback = [](){
        CCLOG("Button is being held!");
    };
    auto onReleaseCallback = [](){
        CCLOG("Button was released!");
    };

    // Create the HoldingMenuItem
    auto holdingItem = HoldingMenuItem::create(
        buttonSprite,
        std::move(onHoldCallback),
        std::move(onReleaseCallback)
    );

    // Add to a CCMenu and position
    if (holdingItem) {
        auto menu = CCMenu::create(holdingItem, nullptr);
        menu->setPosition( Vec2(200, 200) );
        this->addChild(menu);
    }
}
```

### 2. Capturing Member Variables and Methods

```cpp
#include "HoldingMenuItem.h"
#include "cocos2d.h"

using namespace cocos2d;

class GameLayer : public CCLayer {
public:
    virtual bool init() override {
        // Create sprite
        auto sprite = CCSprite::create("hold_button.png");

        // Capture `this` to update a counter in the GameLayer
        auto onHold = [this]() {
            this->holdCounter++;
            CCLOG("Holding... counter = %d", holdCounter);
        };

        auto onRelease = [this]() {
            CCLOG("Released after holding %d times", holdCounter);
            this->holdCounter = 0; // reset counter
        };

        // Factory method
        auto item = HoldingMenuItem::create(sprite,
                                            std::move(onHold),
                                            std::move(onRelease));

        if (item) {
            auto menu = CCMenu::create(item, nullptr);
            menu->setPosition(Vec2(100, 100));
            this->addChild(menu);
        }

        return true;
    }

private:
    int holdCounter = 0;
};
```

---

## Notes

- **Memory Management**  
  The returned pointer is autoreleased (`ret->autorelease()`), consistent with Cocos2d-x’s memory management conventions. Do **not** manually delete the returned object.
- **Move Semantics**  
  Callbacks are passed as rvalue references (`&&`) and moved into the `HoldingMenuItem` instance. After calling `create`, the original callback objects should not be reused.
- **Initialization Flow**  
  1. Allocate a new `HoldingMenuItem`.  
  2. Call `init(sprite, onHold, onRelease)`.  
  3. If `init` succeeds, the object is scheduled for autorelease and returned.  
  4. If `init` fails, the object is deleted, and the method returns `nullptr`.
- **Threading**  
  Cocos2d-x UI elements must be created and manipulated on the main (renderer) thread. Do not call `create` from background threads.

---

*End of documentation.*

# init

# `init`

Initializes a menu item sprite with user-defined “hold” and “release” callbacks.

---

## Overview

The `init` method sets up a `CCMenuItemSpriteExtra` (a menu item based on a single `CCSprite`) and attaches two callbacks:

- **onHold**: invoked while the menu item is being pressed/held.
- **onRelease**: invoked the moment the press/release gesture completes.

Under the hood, it forwards the sprite to the base `CCMenuItemSpriteExtra::init(...)` routine (passing all other sprite states as `nullptr`), then stores the two callback functors for later execution.

---

## Method Signature

```cpp
bool init(
    cocos2d::CCSprite*      sprite,
    Function<void()>&&      onHold,
    Function<void()>&&      onRelease
);
```

---

## Parameters

| Name        | Type                       | Description                                                                                     |
|-------------|----------------------------|-------------------------------------------------------------------------------------------------|
| `sprite`    | `cocos2d::CCSprite*`       | The CCSprite instance used to visually represent the menu item. Must not be `nullptr`.         |
| `onHold`    | `Function<void()>&&`       | A callback functor (rvalue) that fires while the user keeps pressing/holding the menu item.    |
| `onRelease` | `Function<void()>&&`       | A callback functor (rvalue) that fires once when the user releases the menu item.              |

---

## Returns

| Return Type | Description                                                                                                                                      |
|-------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if the base-class initialization succeeded and the callbacks were stored; <br>`false` if `CCMenuItemSpriteExtra::init(...)` failed.       |

---

## Errors / Failure Conditions

- **Base initialization failure**  
  If the internal call to `CCMenuItemSpriteExtra::init(sprite, nullptr, nullptr, nullptr)` returns `false`, `init(...)` will immediately return `false`.  
- **Invalid Sprite**  
  Passing a null `sprite` pointer typically causes the base init to fail (and thus returns `false`).

> **Note:** This method does not throw C++ exceptions. Failure is always indicated via the boolean return value.

---

## Examples

### Example 1: Simple Button with Logging Callbacks

```cpp
#include "cocos2d.h"
#include "CCMenuItemSpriteExtra.h"

using namespace cocos2d;

bool MyLayer::init() {
    // Create the sprite for the button
    auto buttonSprite = CCSprite::create("button.png");

    // Create the menu item
    auto menuItem = CCMenuItemSpriteExtra::create();
    if (!menuItem->init(
        buttonSprite,
        []() { CCLOG(">> Button is being held."); },
        []() { CCLOG(">> Button was released."); }
    )) {
        CCLOGERROR("Failed to initialize menu item sprite.");
        return false;
    }

    // Add to a menu so it’s clickable
    auto menu = CCMenu::create(menuItem, nullptr);
    this->addChild(menu);
    return true;
}
```

---

### Example 2: Capturing External State

```cpp
#include <string>
#include "cocos2d.h"
#include "CCMenuItemSpriteExtra.h"

using namespace cocos2d;

bool SettingsScene::init() {
    std::string status = "Idle";

    auto gearSprite = CCSprite::create("gear.png");
    auto gearItem = CCMenuItemSpriteExtra::create();
    gearItem->init(
        gearSprite,
        // onHold: update status to “Rotating…”
        [&status]() {
            status = "Rotating…";
            CCLOG("Status: %s", status.c_str());
        },
        // onRelease: snap back to “Idle”
        [&status]() {
            status = "Idle";
            CCLOG("Status: %s", status.c_str());
        }
    );

    auto menu = CCMenu::create(gearItem, nullptr);
    this->addChild(menu);
    return true;
}
```

---

## Notes

- **Rvalue Callbacks**  
  The method takes `onHold` and `onRelease` by rvalue reference (`&&`) and uses `std::move`. After calling `init`, the original functors are in a moved-from state.
- **No Highlight/Disabled States**  
  Internally, `CCMenuItemSpriteExtra::init` is invoked with `nullptr` for pressed, selected, and disabled sprites. If you need distinct appearances for those states, consider subclassing or extending this implementation.
- **Threading**  
  Callbacks are intended to run on the main (render/UI) thread in response to touch events. Do not perform long-running or blocking operations inside these callbacks.
- **Memory Management**  
  Ensure the `sprite` pointer remains valid for the lifetime of the menu item (typically by adding it to a parent node or retaining it as needed).

---

*Document generated on __DATE__ by CCMenuItemSpriteExtra Development Team.*

# selected

# `selected`

```cpp
void selected() override {
    CCMenuItemSpriteExtra::selected();
    m_onHold();
}
```

---

## Overview

`selected` is an override of the base `CCMenuItemSpriteExtra::selected` method. When a menu item becomes “selected” (for example, when the user presses down on it), this method:

1. Invokes the base-class selection behavior to ensure default highlighting/animation.
2. Calls the stored callback `m_onHold`, allowing client code to react immediately to the “press‑and‑hold” (selection) event.

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Return Value

| Return Type | Description |
|:-----------:|:-----------:|
| `void`     | This method does not return a value. |

---

## Exceptions / Errors

- **`std::bad_function_call`**:  
  If `m_onHold` is an empty (unbound) `std::function`, invoking it will throw `std::bad_function_call`.  
- **Undefined Behavior**:  
  If `m_onHold` is not set and you use a raw function pointer or functor without proper checks, calling `m_onHold()` may lead to a crash or undefined behavior.

**Recommendation:** Always bind `m_onHold` to a valid callable before the item becomes selectable. E.g.:

```cpp
menuItem->setOnHold([](){ /* ... */ });
```

---

## Examples

### Example 1: Simple Lambda Callback

```cpp
// Assume `MyMenuItem` is a subclass that exposes setOnHold(...)
auto menuItem = MyMenuItem::create(
    spriteNormal,
    spriteSelected,
    spriteDisabled,
    nullptr  // target (not used here)
);

// Bind a lambda to the on-hold event
menuItem->setOnHold([](){
    CCLOG("Menu item is on hold (pressed)!");
});

// Add the item to a menu
auto menu = CCMenu::create(menuItem, nullptr);
menu->setPosition({0, 0});
this->addChild(menu);
```

When the user presses (selects) the item, the base highlight effect plays, and the lambda logs a message.

---

### Example 2: Member Function Callback with State

```cpp
class GameHUD : public cocos2d::Layer {
public:
    virtual bool init() override {
        // Create the holdable button
        auto holdButton = MyMenuItem::create(...);
        
        // Bind a member function to the onHold callback
        holdButton->setOnHold(CC_CALLBACK_0(GameHUD::onHoldAttackButton, this));
        
        // Add to menu
        auto menu = CCMenu::create(holdButton, nullptr);
        menu->setPosition({100, 50});
        this->addChild(menu);
        
        return true;
    }

private:
    void onHoldAttackButton() {
        // Charge up an attack while the button is held
        this->startChargingAttack();
    }

    void startChargingAttack() {
        CCLOG("Charging attack...");
        // Implementation details...
    }
};
```

In this example, pressing (selecting) the button triggers a member function that begins charging an attack.

---

## Notes

- **Base-class invocation**:  
  Always calls `CCMenuItemSpriteExtra::selected()` first to preserve any built-in selection logic (e.g., sprite animations or sound effects).
  
- **Callback timing**:  
  The `m_onHold` callback is invoked immediately when the item enters the “selected” state (finger/mouse down), _not_ when it is released.
  
- **Safety checks**:  
  To avoid exceptions or undefined behavior, ensure `m_onHold` is bound before the menu item becomes active:
  ```cpp
  assert(menuItem->hasOnHoldCallback() && "onHold callback must be set before selection");
  ```
  
- **Threading**:  
  Callbacks run on the main/UI thread. Do not perform long-blocking operations inside `m_onHold`; consider dispatching heavy work to a background thread or scheduling updates via the director’s scheduler.

---

> **See Also:**  
> - `CCMenuItemSpriteExtra`  
> - `deselect()` (complementary method for handling the release of an item)  
> - `activate()` (completes the click action on release)  
> - `std::function<void()>` (type used for `m_onHold`)  
---

# unselected

# `unselected()`

```cpp
// CCMenuItemSpriteExtra.h (excerpt)
class CCMenuItemSpriteExtra : public CCMenuItemSprite {
public:
    // ...
    virtual void unselected() override;
    // ...
};
```

## Overview

`unselected()` is an override of `CCMenuItemSpriteExtra::unselected()` that is invoked when a menu item exits its selected state—typically when the user releases or cancels a press. This method performs two key actions in sequence:

1. **Base‐class unselection logic** via `CCMenuItemSpriteExtra::unselected()`, resetting any visual effects (scale, color tint, etc.) applied on selection.  
2. **Invocation of the release callback** (`m_onRelease`), allowing client code to react to the “release/unselect” event (e.g., trigger a game action or UI update).

By chaining these two steps, `unselected()` ensures that visual feedback is restored before any application logic is run.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

**Type:** `void`  
**Description:** This function does not return a value.

---

## Exceptions/Errors

- **`std::bad_function_call`**:  
  Thrown if the internal callback `m_onRelease` has not been set (i.e., it is empty).  
- **Any exception thrown by the user-provided callback**:  
  Exceptions originating inside the `m_onRelease` functor will propagate to the caller of `unselected()`.

> **Note:** In environments where exceptions are disabled (e.g., many game engines), invoking an empty `std::function` or throwing inside it may lead to an application abort or crash. Always ensure that a valid callback is installed before the menu item becomes interactive.

---

## Examples

### Example 1: Basic CCMenuItemSpriteExtra with Lambda Release Callback

```cpp
#include "CCMenuItemSpriteExtra.h"

// Create a menu item that uses sprites for normal/selected states
auto normalSprite   = CCSprite::create("button_up.png");
auto selectedSprite = CCSprite::create("button_down.png");

auto menuItem = CCMenuItemSpriteExtra::create(normalSprite, selectedSprite);

// Install a simple lambda to run when the item is released (unselected)
menuItem->setOnReleaseCallback([](){
    CCLOG("Button was released — perform game action here.");
});

// Add the item to a menu and display it
auto menu = CCMenu::create(menuItem, nullptr);
menu->setPosition({240, 160});
this->addChild(menu);
```

In this example, when the user lifts their finger or mouse button off `menuItem`,  
`unselected()` is called internally, which resets the sprite and then logs the message.

---

### Example 2: Unit‐Test Style Simulation of Selection/Unselection

```cpp
#include <cassert>
#include "CCMenuItemSpriteExtra.h"

void testUnselectedCallback() {
    bool wasCalled = false;

    // Create item and hook a test callback
    auto normalSprite   = CCSprite::create("dot.png");
    auto selectedSprite = CCSprite::create("dot_selected.png");
    auto testItem = CCMenuItemSpriteExtra::create(normalSprite, selectedSprite);

    // Register a callback that toggles our flag
    testItem->setOnReleaseCallback([&](){
        wasCalled = true;
    });

    // Simulate user interaction
    testItem->selected();    // user presses down → selection changes visuals
    testItem->unselected();  // user lifts up  → should trigger callback

    // Verify that our callback was called exactly once
    assert(wasCalled && "Release callback should have been invoked on unselected()");
}
```

This snippet demonstrates how one might programmatically test the `unselected()` behavior by simulating a press (`selected()`) followed by a release (`unselected()`).

---

## Notes

- **Order of operations**:  
  `CCMenuItemSpriteExtra::unselected()` is invoked first to revert any selection‐state visuals. Only after the base‐class logic executes does `m_onRelease()` fire.
- **Callback setup**:  
  Make sure to call `setOnReleaseCallback(...)` (or otherwise assign to `m_onRelease`) before the item becomes interactive. Failing to do so results in an empty‐function invocation, which throws `std::bad_function_call` (or crashes if exceptions are disabled).
- **Thread safety**:  
  Menu items and their callbacks are normally used on the main/UI thread. Protect shared state if you plan to modify game data from the callback in a multithreaded environment.
- **Subclassing considerations**:  
  If you further subclass `CCMenuItemSpriteExtra` and override `unselected()`, you must call this base implementation to maintain both the visual reset and the release‐callback behavior:

  ```cpp
  void MyCustomItem::unselected() {
      CCMenuItemSpriteExtra::unselected();  // resets visuals & calls m_onRelease
      // … your additional logic …
  }
  ```

---

By following the above patterns, you ensure that your custom menu items correctly restore their appearance on release and reliably trigger any associated application logic.