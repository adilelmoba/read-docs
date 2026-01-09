# ccTouchBegan

# `ccTouchBegan`

---

## Overview

`ccTouchBegan` is the touch‐begin callback for the `FloatingButton` control in a Cocos2d-x scene. This method determines whether the user’s touch should be captured by the floating button. If the button is visible and the touch point lies within the button’s active radius, it:

1. Records the initial touch position.
2. Resets movement/release flags.
3. Triggers a fade‑in animation.
4. Scales the button down slightly to provide visual feedback.
5. Returns `true` to claim the touch.

Otherwise, it returns `false`, allowing underlying nodes or other controls to handle the touch.

---

## Signature

```cpp
bool FloatingButton::ccTouchBegan(CCTouch* touch, CCEvent* event);
```

---

## Parameters

| Parameter | Type           | Description                                                                                       |
|:----------|:---------------|:--------------------------------------------------------------------------------------------------|
| `touch`   | `CCTouch*`     | Pointer to the touch object, used to query the touch location.                                     |
| `event`   | `CCEvent*`     | Pointer to the event wrapper for this touch. (Often unused in basic touch handling.)              |

---

## Returns

| Return Type | Description                                                                                   |
|:------------|:----------------------------------------------------------------------------------------------|
| `bool`      | `true` if the touch began inside the floating button’s active area and the button is visible; <br>`false` otherwise. |

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown by this method.
- **Preconditions**:
  - `touch` and `event` should be valid (non-null) pointers.
  - Internally, `m_sprite` must be initialized before calling this method.
- If `shouldHide()` returns `true`, the method bails out immediately, ensuring hidden buttons do not respond to touches.

---

## Examples

### Example 1: Overriding `onTouchBegan` in a Layer

```cpp
class GameLayer : public CCLayer
{
public:
    virtual bool init() override
    {
        // … other initialization …

        // Enable touch
        this->setTouchEnabled(true);

        // Create and add the floating button
        auto fb = FloatingButton::createSpriteWithImage("button.png");
        fb->setPosition(ccp(100, 100));
        this->addChild(fb);
        m_floatingButton = fb;

        return true;
    }

    virtual bool ccTouchBegan(CCTouch* touch, CCEvent* event) override
    {
        // Delegate the touch to our FloatingButton
        if (m_floatingButton && m_floatingButton->ccTouchBegan(touch, event))
        {
            // The button has captured the touch
            return true;
        }
        // Allow other touches to propagate
        return false;
    }

private:
    FloatingButton* m_floatingButton;
};
```

### Example 2: Manual Touch Dispatch in a Custom Event Handler

```cpp
// Suppose we have a custom input manager that gathers touches
void InputManager::handleTouchBegin(CCTouch* touch, CCEvent* event)
{
    // Check multiple UI elements in z-order
    for (auto& uiElement : m_uiElements)
    {
        // If an element consumes the touch, stop processing further
        if (uiElement->ccTouchBegan(touch, event))
            break;
    }
}
```

---

## Notes

- **Hit‐test logic**:  
  ```cpp
  auto touchPos  = convertToNodeSpace(touch->getLocation());
  auto spritePos = m_sprite->getPosition();
  if (ccpDistance(touchPos, spritePos) > getRadius())
      return false;
  ```
  This ensures the touch is within a circular region (`getRadius()`) around the sprite’s center.

- **Internal state**:  
  - `m_haveMoved` and `m_haveReleased` flags are reset to `false`.  
  - `m_holdPosition` stores the node‐space touch origin for later use in `ccTouchMoved` or `ccTouchEnded`.

- **Visual feedback**:  
  - `fadeIn()` and `scaleDown()` should be implemented using Cocos2d-x actions (e.g., `CCFadeTo`, `CCScaleTo`).
  - Tweak durations/easing for your UI’s feel.

- **Threading/Concurrency**: All Cocos2d-x touch callbacks occur on the main (render) thread. No additional synchronization is required.

- **Extensibility**:  
  You can override `shouldHide()` or `getRadius()` in subclasses to provide dynamic hiding logic or variable hit‐area sizes.

---

*Document generated on `YYYY-MM-DD` by YourName, Expert Software Engineer*

# ccTouchEnded

```markdown
# `FloatingButton::ccTouchEnded`

## Overview
`ccTouchEnded` is invoked when the user lifts their finger (or stylus) from the screen after interacting with the floating button. It handles the final state transition of the button: scaling it back to its normal size, optionally triggering fade-out behavior if the touch moved, and executing the configured callback if a click action is confirmed.

## Parameters
| Name    | Type     | Description |
|---------|----------|-------------|
| `touch`  | `CCTouch*` | Pointer to the touch object representing the input that just ended. Provides context about the touch (coordinates, duration, etc.). |
| `event`  | `CCEvent*` | Pointer to the event associated with the touch ending. Often used for advanced event propagation. |

## Returns
This function returns `void`. It performs all necessary state updates internally.

## Exceptions / Errors
- None thrown.  
- If the callback is not configured (`m_callback` is unset), the method logs a warning via `geode::log::warn`, but still continues gracefully.

## Behavior Notes
- Always calls `scaleUp()` to ensure the button animates back to its default size when the touch ends.
- If the touch moved (`m_haveMoved`), it triggers `fadeOut()` to gracefully hide the button and exits without triggering a click.
- If the touch did not move, it marks the button as released, starts a post-click timer (`m_postClickTimer = 1.f`), and invokes the configured callback.
- Ensures safe fallback logging when no callback is provided, avoiding crashes while informing developers.

## Examples

### Example 1: Registering a callback that opens a menu
```cpp
auto button = FloatingButton::create();
button->setCallback([]() {
    MenuLayer::getInstance()->open();
});
```
When the user taps and releases the button without dragging, `ccTouchEnded` calls the callback, opening the menu.

### Example 2: Button with delayed cleanup
```cpp
button->setCallback([]() {
    geode::log::info("Floating button pressed");
    AchievementManager::get()->unlock("QuickAccess");
});
```
The method scales the button back up, starts the post-click timer, and then logs the action plus unlocks an achievement after the click is processed.

## Notes
- `m_haveMoved` should be updated elsewhere (typically in `ccTouchMoved`) to reflect whether the user dragged their finger; otherwise, `fadeOut()` may never be called, or clicks may trigger erroneously.
- `m_postClickTimer` likely drives post-click cleanup or animations in the update loop; it is reset here to `1.0f` seconds upon a successful release without movement.
- Callback safety is ensured by checking `m_callback` before invoking; if unset, the warning log helps developers detect missing behavior.
```

# ccTouchMoved

## `ccTouchMoved`

### Overview
`ccTouchMoved` is a touch event handler method used within a `FloatingButton` class (presumably part of a Cocos2d-x UI component). Its responsibility is to track touch movement and determine whether the floating button should update its position. It ignores minor touches (less than a configured minimum move distance), ensuring that only deliberate drag gestures trigger movement logic. Once sufficient movement is detected, it updates the internal state to reflect that the component is being dragged.

### Parameters

| Name     | Type       | Description |
|----------|------------|-------------|
| `touch`  | `CCTouch*` | Pointer to the current touch object containing location and gesture details. |
| `event`  | `CCEvent*` | Pointer to the event dispatcher context (not used directly in this implementation but required by the Cocos2d-x touch delegate signature). |

### Returns
- `void` – This method does not return a value. It updates the internal movement-tracking state of the `FloatingButton`.

### Exceptions/Errors
- This method does not explicitly throw exceptions or signal errors. However, it assumes that `touch`, `m_holdPosition`, and relevant Cocos2d-x helper functions (like `convertToNodeSpace` and `ccpDistance`) are valid; misuse or null references may result in undefined behavior depending on the broader application context.

### Examples

```cpp
// Example 1: Touch movement that is too short – no movement occurs
FloatingButton* button = FloatingButton::create();
CCTouch* touch = /* touch starting point close to hold position */;
CCEvent* event = nullptr;
button->ccTouchMoved(touch, event);
// Since the touch barely moved, m_shouldMove remains false, and the button stays stationary
```

```cpp
// Example 2: Significant drag gesture triggers movement flags
FloatingButton* button = FloatingButton::create();
button->setHoldPosition(ccp(100, 100)); // assume helper to set m_holdPosition
CCTouch* touch = /* touch point far from (100,100) */;
CCEvent* event = nullptr;
button->ccTouchMoved(touch, event);
// m_shouldMove and m_haveMoved become true, and m_holdPosition is updated to the new touch location
```

### Notes
- The method uses `convertToNodeSpace` to translate the global touch location into the local coordinate space of the floating button, ensuring consistent position tracking relative to the node.
- `MIN_MOVE_DISTANCE` is used as a threshold to filter out unintentional micro-movements (e.g., jitter while pressing). Only when the touch moves beyond this minimum distance will the component mark itself as movable.
- The method updates three internal state variables:
  - `m_shouldMove`: indicates that the floating button is allowed to move based on recent touch input.
  - `m_haveMoved`: signals that the button has already moved at least once during the current touch sequence.
  - `m_holdPosition`: stores the latest touch position for use in subsequent drag handling logic (e.g., during `ccTouchMoved` updates or on touch end).
- This implementation assumes that touch inputs are properly captured and that the button is part of the touch dispatcher chain; otherwise, the handler might never be invoked.

# create

# `FloatingButton::create`

---

## Overview

`FloatingButton::create` is a **static factory method** that allocates, initializes, and returns a new instance of `FloatingButton`. It follows the common two‑step creation pattern used in many C++ frameworks (notably Cocos2d-x), where object construction (`new`) and initialization (`init()`) are separated. On successful initialization, the returned object is set to be **autoreleased**, relieving the caller from manual deallocation in most cases. If initialization fails, the object is safely deleted and `nullptr` is returned.

---

## Signature

```cpp
static FloatingButton* FloatingButton::create();
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Return Type       | Description                                                                                                         |
|-------------------|---------------------------------------------------------------------------------------------------------------------|
| `FloatingButton*` | Pointer to a newly created and initialized `FloatingButton` instance.<br>Returns `nullptr` if allocation or initialization fails. |

---

## Exceptions / Errors

- **Memory Allocation Failure**  
  If the underlying `new` operator fails and exceptions are enabled, a `std::bad_alloc` may be thrown.  
- **Initialization Failure**  
  If `FloatingButton::init()` returns `false`, the partially constructed object is deleted and `create()` returns `nullptr`.  
- **No Other Exceptions**  
  `create()` itself does not catch any exceptions besides handling the `init()` boolean result.

---

## Examples

### Example 1: Basic Creation and Addition to a Scene

```cpp
#include "FloatingButton.h"
#include "cocos2d.h"

using namespace cocos2d;

void MyScene::addFloatingButton()
{
    // Create the button
    FloatingButton* fb = FloatingButton::create();
    if (!fb) {
        CCLOGERROR("FloatingButton creation failed!");
        return;
    }

    // Position and add to the scene graph
    fb->setPosition(Vec2(100, 200));
    this->addChild(fb);
}
```

### Example 2: Creation with Callback and Custom Label

```cpp
#include "FloatingButton.h"
#include "cocos2d.h"

using namespace cocos2d;

void GameLayer::setupPauseButton()
{
    // Create
    auto pauseButton = FloatingButton::create();
    if (pauseButton == nullptr) {
        CCLOG("Failed to initialize pause button.");
        return;
    }

    // Customize appearance and behavior
    pauseButton->setTitleText("Pause");
    pauseButton->setTitleColor(Color3B::WHITE);
    pauseButton->setCallback([](Ref* sender){
        Director::getInstance()->pause();
        CCLOG("Game paused.");
    });

    // Add to layer
    pauseButton->setPosition(Vec2(Director::getInstance()->getVisibleSize().width - 50, 50));
    this->addChild(pauseButton);
}
```

---

## Notes

1. **Autorelease Semantics**  
   The returned `FloatingButton*` is added to the autorelease pool. You do **not** need to call `delete` on it. If you need to keep it beyond the current frame, call `retain()` or store it in a smart pointer (e.g., `cocos2d::RefPtr<FloatingButton>`).

2. **Two‑Step Initialization**  
   - **Step 1**: `new FloatingButton()`  
   - **Step 2**: `init()`  
   
   If `init()` fails, the object is safely destroyed (`delete ret`) and `nullptr` is returned.

3. **Thread Safety**  
   Creation and autorelease pool management must occur on the same thread (typically the main/UI thread) unless you provide your own autorelease pools.

4. **Custom `init()` Implementation**  
   Ensure that `FloatingButton::init()` is properly overridden in your subclass (or in `FloatingButton` itself) to set up sprites, touch listeners, layout, etc.

5. **Ownership Model**  
   This method conforms to Cocos2d‑x’s reference counting model. If you mix it with raw pointers or other ownership schemes, be mindful of retain/release balances.

---

*Document generated by an expert software engineer. Happy coding!*

# createSprite

```markdown
# `createSprite`

## Overview
`createSprite` constructs and configures a floating button sprite used in the UI overlay. It handles resource loading, scaling, opacity, and placement based on the user's configuration or sensible defaults. The sprite represents the interactive floating button (likely the main component of `FloatingButton`) and is prepared with a consistent identifier for later reference.

## Parameters
`createSprite` takes no parameters.

## Returns
- **Type:** `cocos2d::CCSprite*`
- **Description:** Returns a pointer to a newly created `CCSprite` instance representing the floating button. The sprite is pre-configured with texture, scale, opacity, position, and ID.

## Exceptions/Errors
- **Resource Loading:** If the texture `"ECLIPSE-android.png"` (via the `_spr` macro) fails to load, `CCSprite::create` may return `nullptr`. Consumers should handle `nullptr` to avoid dereferencing a null pointer.
- **Configuration Access:** If configuration keys such as `float-btn.scale`, `float-btn.x`, or `float-btn.y` are missing or malformed, `config::get<float>` falls back to default values (`0.25f`, `480.f`, `200.f`). No exceptions are thrown, but unexpected values may result if configuration storage is corrupted.

## Examples

### Example 1: Creating and adding the floating sprite to a scene
```cpp
auto floatingButton = FloatingButton::create();
auto sprite = floatingButton->createSprite();
if (sprite) {
    this->addChild(sprite, 100); // Add to the scene with high z-order
}
```

### Example 2: Accessing the sprite for animation setup
```cpp
auto buttonSprite = floatingButton->createSprite();
if (buttonSprite) {
    buttonSprite->runAction(CCRepeatForever::create(CCRotateBy::create(5.0f, 360)));
}
```

## Notes
- The scale is retrieved from `config::get<float>("float-btn.scale", 0.25f)` to allow runtime customization, defaulting to `0.25f`.
- Opacity is derived from `m_minOpacity` (a member variable) and converted to the 0–255 range expected by Cocos2d-x.
- The sprite position defaults to `(480.f, 200.f)` unless overridden via configuration, providing consistent placement on typical screen resolutions.
- The sprite ID is explicitly set to `"main-sprite"` to enable later retrieval (e.g., via `getChildByID` if supported).
- Because the method is `const`, it does not alter the state of the `FloatingButton` aside from the newly created sprite.
```

# fadeIn

```markdown
# `FloatingButton::fadeIn() const`

```cpp
void FloatingButton::fadeIn() const;
```

---

## Overview

The `fadeIn` method smoothly transitions the button’s sprite from its current opacity to its configured maximum opacity (`m_maxOpacity`) over a short duration (0.2 seconds). Internally, it stops any existing fade‐related action tagged `2` on the sprite and then runs a new `CCFadeTo` action to achieve the fade‑in effect.

---

## Parameters

This method takes no parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- **No C++ exceptions are thrown.**  
- **Undefined behavior** if `m_sprite` is a null pointer. Ensure the sprite member is properly initialized before calling `fadeIn()`.

---

## Examples

### Example 1: Basic Fade-In After Initialization

```cpp
#include "FloatingButton.h"
#include "cocos2d.h"

using namespace cocos2d;

void createAndShowButton()
{
    // 1. Create the floating button (assumes a create factory is available).
    auto button = FloatingButton::create("button_normal.png");

    // 2. Position it on screen.
    button->setPosition(Vec2(200, 300));

    // 3. Set the maximum opacity (0.0f – 1.0f).
    button->setMaxOpacity(0.8f);

    // 4. Add to parent and immediately fade in.
    this->addChild(button);
    button->fadeIn();
}
```

### Example 2: Delayed Fade-In After a Fade-Out

```cpp
#include "FloatingButton.h"
#include "cocos2d.h"

using namespace cocos2d;

void onUserAction(FloatingButton* button)
{
    // First fade the button out (assumes fadeOut is implemented similarly).
    button->fadeOut();

    // Then wait 0.5s before fading it back in.
    auto delay = DelayTime::create(0.5f);
    auto resumeFadeIn = CallFunc::create([button]() {
        button->fadeIn();
    });

    // Build and run the sequence on the button's sprite.
    auto seq = Sequence::create(delay, resumeFadeIn, nullptr);
    button->getSprite()->runAction(seq);
}
```

---

## Notes

- **Action Tagging (2)**  
  The magic number `2` is used to tag fade actions. This ensures that any in‑flight fade (in or out) is stopped before starting a new one. Avoid using the same tag for other actions on the same sprite.

- **Duration & Opacity**  
  The fade duration is hard‑coded to `0.2f` seconds and the target opacity is computed as `m_maxOpacity * 255`. If you require different timing or easing, consider overloading or extending the method.

- **Thread Safety**  
  As with most Cocos2d-x actions, `fadeIn()` must be invoked on the main (render) thread.

- **Const Correctness**  
  Despite being marked `const`, `fadeIn()` mutates only the sprite’s animation state, not the logical state of the `FloatingButton` instance.

- **Preconditions**  
  - `m_sprite` must be non-null and already added to a running scene.  
  - `m_maxOpacity` should be in the range `[0.0f, 1.0f]` to avoid invalid opacity values.

---
```

# fadeOut

# `FloatingButton::fadeOut`

Fade out the floating button’s sprite with a configurable delay and duration, ensuring any previous fade-out action is canceled before starting a new one.

---

## Overview

The `fadeOut` method triggers an asynchronous fade‑out animation on the internal sprite (`m_sprite`) of a `FloatingButton`. It first cancels any existing fade‑out action (tagged with `2`), then waits for **1 second**, and finally fades the sprite’s opacity down to the configured minimum opacity (`m_minOpacity`) over **0.2 seconds**. This is useful for gradually hiding the button after a period of inactivity or when transitioning UI states.

---

## Syntax

```cpp
void FloatingButton::fadeOut() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                        |
|-------------|------------------------------------|
| `void`      | Does not return a value. Animation is performed asynchronously. |

---

## Exceptions / Errors

This method does **not** throw C++ exceptions. However, be aware of the following preconditions and potential runtime issues:

- **Null Sprite Pointer**  
  If `m_sprite` is not initialized (i.e., it is `nullptr`), invoking any sprite action will result in undefined behavior or a crash.  
  **Ensure** that `m_sprite` is valid before calling `fadeOut()`.
- **Action Tag Collision**  
  The fade‑out action is tagged with ID `2`.  
  Avoid using tag `2` for other actions on the same sprite to prevent unintended cancellations.

---

## Examples

### Example 1: Basic Fade‑Out after Showing the Button

```cpp
// Assume 'floatingButton' is a fully initialized FloatingButton instance.
// Show the button (e.g., by setting it visible or running a fade-in).
floatingButton.show();

// Later in code (e.g., after user interaction ends), fade the button out:
floatingButton.fadeOut();
```

### Example 2: Scheduling a Fade‑Out in a Scene

```cpp
// Inside a cocos2d-x scene or layer:

// Schedule the fade-out to occur 5 seconds after the scene appears.
this->scheduleOnce(
    [this](float){
        if (floatingButton)
            floatingButton->fadeOut();
    },
    5.0f,
    "fadeOut_button_key"
);
```

### Example 3: Adjusting Minimum Opacity before Fade‑Out

```cpp
// Suppose FloatingButton exposes a setter for minimum opacity:
floatingButton.setMinOpacity(0.3f);  // 30% opacity

// Now trigger the fade-out sequence (delay 1s, then fade to 30% over 0.2s)
floatingButton.fadeOut();
```

---

## Notes

- **Hard‑coded Timings**  
  - **Delay**: 1.0 second (`CCDelayTime::create(1.f)`)  
  - **Fade Duration**: 0.2 seconds (`CCFadeTo::create(0.2f, m_minOpacity * 255)`)  
  These values are fixed; consider overloading or refactoring if you need customization.
- **Opacity Range**  
  `m_minOpacity` is expected to be in the range `[0.0f, 1.0f]`. Multiplying by `255` converts it to an 8-bit alpha value.
- **Action Tagging**  
  Tag `2` is reserved for this fade‑out sequence. Using a unique tag allows `stopActionByTag(2)` to cleanly cancel any in-flight fade-out before starting a new one.
- **Thread Safety**  
  All Cocos2d-x actions must be run on the main (render) thread. Do **not** call `fadeOut()` from a background thread.
- **`const` Qualifier**  
  Declared as `const` to signal that this operation does not logically modify the `FloatingButton`’s state (aside from its animated sprite).

---

*End of Documentation*

# get

```markdown
# `FloatingButton::get`

## Overview
`FloatingButton::get` is a singleton accessor that guarantees only one `FloatingButton` instance exists within the application. It lazily instantiates the button on first use by delegating to the `create()` factory function and caches the result in a `static` local variable. Subsequent calls return the same instance, providing global access without repeated allocations.

## Parameters
This method does not take any parameters.

## Returns
| Type | Description |
|------|-------------|
| `FloatingButton*` | Pointer to the singleton `FloatingButton` instance. The instance is created via `FloatingButton::create()` the first time this method is invoked and then reused for every subsequent call. |

## Exceptions / Errors
- This function does **not** throw exceptions.
- If `FloatingButton::create()` internally fails (e.g., initialization fails and returns `nullptr`), the first call to `get()` will return `nullptr`. Callers should always defensively check the return value.

## Examples

### Example 1: Accessing the singleton for the first time
```cpp
void initializeUI() {
    auto* button = FloatingButton::get();
    if (!button) {
        CCLOGERROR("FloatingButton failed to initialize.");
        return;
    }

    button->setPosition(Vec2(100, 200));
    addChild(button);
}
```

### Example 2: Reusing the shared instance later in code
```cpp
void toggleButtonVisibility() {
    auto* button = FloatingButton::get();
    if (!button) {
        return;
    }

    button->setVisible(!button->isVisible());
}
```

## Notes
- `FloatingButton::get()` depends on `FloatingButton::create()` to perform the actual allocation and initialization. Ensure that `create()` succeeds before relying on the returned pointer.
- Because the instance is stored in a `static` local variable, its lifetime lasts for the duration of the program (or until the module is unloaded).
- To keep the button around beyond the autorelease scope (if `create()` returns an autoreleased object), you may need to call `retain()` and later `release()` as appropriate.
- The method is thread-unsafe; it should be called from the main/GL thread where Cocos2d-x objects are typically managed.
```

# getHighestChildZ

# `getHighestChildZ`

## Overview

`getHighestChildZ()` retrieves the highest Z-order among all child nodes of the currently active scene **excluding** the global floating button. Internally, it temporarily pushes the floating button behind all other nodes (by setting its Z-order to –1), queries the scene’s highest child Z-order, and then restores the floating button to its original Z-order.

This helper is useful when you need to add new nodes on top of every existing node in the scene—without being masked or overshadowed by a persistent UI element like a floating button.

---

## Signature

```cpp
int getHighestChildZ();
```

---

## Parameters

This function does **not** take any parameters.

---

## Returns

| Type | Description                                                                                                         |
|:----:|:--------------------------------------------------------------------------------------------------------------------|
| `int`| The maximum Z-order of all child nodes in the current `CCScene`, **excluding** the floating button.                 |

---

## Exceptions / Errors

- **Null Pointer**:  
  If `FloatingButton::get()` returns `nullptr`, invoking `getZOrder()` or `setZOrder()` will result in undefined behavior (likely a crash). Ensure the floating button is initialized before calling this function.

- **No Active Scene**:  
  If there is no active scene or if the scene has no children, behavior depends on `CCScene::getHighestChildZ()`. It may return `0` or another default sentinel value as implemented by the Cocos2d-x engine.

---

## Examples

### Example 1: Adding a New Overlay Node at the Very Top

```cpp
#include "SceneUtils.h"      // Assumes getHighestChildZ() is declared here
#include "cocos2d.h"

using namespace cocos2d;

void MyGameScene::addTopOverlay() {
    // Determine the highest Z-order (excluding our floating button)
    int highestZ = getHighestChildZ();

    // Create a semi-transparent overlay
    auto overlay = LayerColor::create(Color4B(0, 0, 0, 180));

    // Add overlay one level above the current highest
    this->addChild(overlay, highestZ + 1);
}
```

### Example 2: Logging the Current Top Z-Order for Debugging

```cpp
#include "UIFloatingButton.h"
#include "cocos2d.h"

using namespace cocos2d;

void DebugLayer::logSceneZOrder() {
    int topZ = getHighestChildZ();
    CCLOG(">>> Current highest child Z-order (excluding FloatingButton): %d", topZ);
}
```

---

## Notes

- **Temporary Z-order Adjustment**  
  To exclude the floating button from affecting the computed maximum Z-order, this function **temporarily** sets its Z-order to `-1` (behind all other nodes), queries the scene, and then restores its original Z-order.

- **Performance**  
  Changing node Z-orders and querying children is generally inexpensive, but avoid calling this in a tight per-frame loop unless absolutely necessary.

- **Thread Safety**  
  All Cocos2d-x scene graph operations should be performed on the main (UI) thread. Calling this from a background thread may lead to race conditions or crashes.

- **Extensibility**  
  If you introduce additional global UI overlays (e.g., tooltips, chat heads), consider generalizing this helper to exclude multiple nodes by ID or tag instead of only the floating button.

- **Engine Dependency**  
  This function depends on:
  - **`FloatingButton::get()`**: A singleton accessor for your persistent UI button.
  - **`CCScene::getHighestChildZ()`**: A Cocos2d-x utility that returns the highest Z-order among the current scene’s children. Adjust accordingly if your engine version or naming differs.

---

*Documentation generated for `getHighestChildZ()` – ensures new content is always placed above existing scene elements while keeping the floating button unobtrusive.*

# getRadius

```markdown
# `FloatingButton::getRadius`

---

## Overview

Retrieves the effective radius of a `FloatingButton` based on its current sprite’s scaled width. This method is typically used for hit‑testing (e.g. detecting whether a touch/click falls inside the circular button) or for setting up collision/physics bodies that rely on the button’s radius.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Type  | Description |
| ----- | ----------- |
| `float` | The radius of the button in points/pixels, computed as half of the sprite’s scaled width. |

---

## Exceptions / Errors

- **Undefined Behavior**  
  If the internal sprite pointer (`m_sprite`) is null or the sprite has not been initialized, calling this method may lead to a crash or undefined behavior.  
- **No Standard Exceptions**  
  This method does not throw C++ exceptions by design; preconditions must be satisfied by the caller.

---

## Usage Examples

### Example 1: Basic Radius Retrieval

```cpp
#include "FloatingButton.h"

// … initialization code …

// Assume 'floatingBtn' is a properly initialized FloatingButton instance.
FloatingButton* floatingBtn = FloatingButton::create("button.png");
floatingBtn->setScale(1.5f);

// Retrieve and log the radius
float radius = floatingBtn->getRadius();
CCLOG("FloatingButton Radius: %.2f", radius);
```

### Example 2: Hit-Testing a Touch Against the Button

```cpp
#include "FloatingButton.h"
#include "cocos2d.h"

bool MyLayer::onTouchBegan(cocos2d::Touch* touch, cocos2d::Event* /*event*/)
{
    // 'button' is a member FloatingButton pointer that was added to this layer
    cocos2d::Vec2 localPt = button->convertToNodeSpace(touch->getLocation());
    float distanceFromCenter = localPt.distance(cocos2d::Vec2::ZERO);
    float buttonRadius = button->getRadius();

    if (distanceFromCenter <= buttonRadius) {
        // Touch is inside the circular button
        button->onPressed();
        return true;
    }
    return false;
}
```

### Example 3: Creating a Physics Body Based on the Button Radius

```cpp
#include "FloatingButton.h"
#include "cocos2d.h"

void MyScene::addPhysicsButton()
{
    auto myButton = FloatingButton::create("physics_button.png");
    myButton->setPosition(200, 200);
    this->addChild(myButton);

    // Create a circular physics body using the button’s radius
    float radius = myButton->getRadius();
    auto physicsBody = cocos2d::PhysicsBody::createCircle(radius);
    physicsBody->setDynamic(false);  // Static button
    myButton->setPhysicsBody(physicsBody);
}
```

---

## Notes

- **Single-Dimension Basis**  
  The radius is always derived from the **width** of the sprite. If your sprite’s width and height are not equal (non‑square), the “circle” implied by this method will use half the width as its radius.
- **Scaling Awareness**  
  This method factors in any scale applied to the sprite (`setScale()` or `setScaleX()/setScaleY()`) via `getScaledContentSize()`.
- **Preconditions**  
  Ensure that `m_sprite` is initialized before calling `getRadius()`—for example, by using a factory method or explicit initializer (e.g. `FloatingButton::create(...)`).
- **Performance**  
  This is a very lightweight calculation (a division by 2 on a cached size), so it can safely be called every frame without noticeable overhead.
```

# init

```markdown
# `init`

## Overview
Initializes the `FloatingButton` menu overlay, configuring its behavior and appearance based on runtime settings. This method sets up the underlying Cocos2d-x menu, reads configuration values (scale, opacity bounds, visibility in different contexts), registers delegates to respond to configuration changes, positions the button, creates and attaches the floating sprite, schedules regular updates, and ensures the button persists across scenes.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `bool`
- **Description:** Returns `true` when initialization succeeds, allowing the `FloatingButton` to be used. Returns `false` if the base `CCMenu` initialization fails, preventing further setup.

## Exceptions/Errors
- **Base Initialization Failure:** If `CCMenu::init()` fails, the method returns `false` immediately and skips all subsequent setup. No exceptions are thrown, but the calling code should check the return value to handle this failure.

## Examples

### Example 1: Creating and initializing the floating button for immediate use
```cpp
auto floatingButton = FloatingButton::create();
if (floatingButton && floatingButton->init()) {
    this->addChild(floatingButton);
}
```

### Example 2: Ensuring configuration delegates keep runtime values up to date
```cpp
auto floatingButton = FloatingButton::create();
if (floatingButton && floatingButton->init()) {
    // Later, update configuration; delegates will adjust opacity and visibility automatically.
    config::write("float-btn.show-in-editor", false);
}
```

## Notes
- Configuration values are fetched via `config::get` with sensible defaults: scale defaults to `0.25f`, max opacity to `1.f`, min opacity to `0.5f`, visibility in levels defaults to disabled, and visibility in the editor defaults to enabled.
- Delegates registered via `config::addDelegate` keep `m_maxOpacity`, `m_minOpacity`, `m_showInLevel`, `m_showInEditor`, and the sprite scale in sync with runtime configuration changes, allowing the button to adapt live without restarting.
- The floating button is assigned a high Z-order (`256`), positioned at the origin, given a unique ID (`"floating-button"`), and scheduled for updates to support draggable or interactive behavior.
- After creation, the button is added to the current scene and marked to persist across scene transitions (`geode::SceneManager::get()->keepAcrossScenes`), ensuring consistent availability.
- The method intentionally avoids forcing touch priority registration (code commented out) to prevent unintended interference with other touch dispatchers.
```

# registerWithTouchDispatcher

# `FloatingButton::registerWithTouchDispatcher`

```cpp
void FloatingButton::registerWithTouchDispatcher();
```

---

## Overview

Registers this `FloatingButton` instance as a **targeted touch delegate** with the Cocos2d‑x touch dispatcher (`CCTouchDispatcher`). By assigning a high priority (−1000) and enabling touch swallowing, the button will:

- Receive touch events **before** most other nodes.
- Prevent touch propagation to underlying layers once it handles the event.

This ensures that the floating button remains responsive and intercepts touches as intended.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | This method has no arguments. |

---

## Returns

| Return Type | Description                   |
|:-----------:|:-----------------------------:|
| `void`      | No return value.              |

---

## Exceptions / Errors

This function itself does not throw C++ exceptions. However, improper configuration or a missing dispatcher may lead to:

| Condition                                 | Behavior                                       |
|-------------------------------------------|------------------------------------------------|
| `CCTouchDispatcher` pointer is `nullptr`  | In **Debug** builds: assertion failure. <br> In **Release** builds: undefined behavior or crash (null‐dereference). |

---

## Usage Examples

### Example 1: Registering in `init()`

A common pattern is to call `registerWithTouchDispatcher()` inside your initialization routine:

```cpp
bool FloatingButton::init() {
    if (!CCLayer::init()) {
        return false;
    }

    // Configure sprite, labels, etc.
    // …

    // Register this button to start receiving touch events
    registerWithTouchDispatcher();
    return true;
}
```

### Example 2: Dynamic Creation and Registration

If you create your button dynamically in a scene or layer, remember to register it **after** adding it to the scene graph:

```cpp
// In your scene or layer setup:
auto* myButton = FloatingButton::create("btn_normal.png", "btn_pressed.png");
myButton->setPosition(ccp(200, 120));
this->addChild(myButton);

// Now register it to intercept touch events
myButton->registerWithTouchDispatcher();
```

---

## Notes

- **Priority (`-1000`)**  
  Using a negative priority places this delegate ahead of most other touch delegates, ensuring the button “captures” touches first.

- **Swallowing Touches (`true`)**  
  The `true` parameter prevents the touch event from propagating to lower‑priority delegates once handled.

- **Unregistering / Cleanup**  
  To avoid dangling pointers or unexpected callbacks, be sure to remove this delegate when the button is removed or the layer exits:

  ```cpp
  void FloatingButton::onExit() {
      utils::get<CCTouchDispatcher>()->removeDelegate(this);
      CCLayer::onExit();
  }
  ```

- **Dependency**  
  Relies on the utility accessor `utils::get<CCTouchDispatcher>()`; ensure that your application has properly initialized the Cocos2d‑x touch dispatcher before calling this method.

- **Customization**  
  If your app’s touch‑handling strategy changes, you can adjust the priority or `swallowsTouches` flag (e.g., `false` to allow touches to fall through).

---

*End of documentation.*

# reloadSprite

```markdown
# `FloatingButton::reloadSprite`

## Overview
`reloadSprite` refreshes the visual representation of the floating button by removing its current sprite from the node hierarchy and creating (and adding) a brand‑new sprite instance. This is especially useful when any of the sprite’s underlying properties—such as texture, scale, opacity, or position—need to change at runtime (for example, after a configuration update or theme switch).

---

## Parameters
This method takes **no** parameters.

---

## Returns
- **Type:** `void`  
- **Description:** This method does not return a value.

---

## Exceptions / Errors
- **Null Pointer on Remove:** If `m_sprite` is `nullptr` or not yet added to this node, `removeChild(m_sprite, true)` may trigger an assertion or no-op depending on the Cocos2d-x build configuration.  
- **Sprite Creation Failure:** If `createSprite()` fails to load its texture or encounters another error, it may return `nullptr`. Adding a `nullptr` child via `addChild(nullptr)` can also trigger an assertion or undefined behavior in debug builds.  
- **Thread Affinity:** All Cocos2d-x node operations (including `removeChild`/`addChild`) must be performed on the main (OpenGL) thread. Invoking this method from a background thread may lead to race conditions or crashes.

---

## Examples

### Example 1: Responding to a Configuration Change
```cpp
// Suppose the user updates the float-btn scale via an in‑app settings panel.
// After writing the new value into your config store, refresh the sprite:
config::set<float>("float-btn.scale", 0.35f);
floatingButton->reloadSprite();
// The new sprite will now reflect the updated scale setting.
```

### Example 2: Switching UI Themes at Runtime
```cpp
// When the app theme toggles from Light to Dark mode, we might swap textures.
// In your theme manager callback:
ThemeManager::getInstance()->onThemeChanged([](Theme newTheme) {
    // Internally, createSprite() will load a different texture based on the theme.
    floatingButton->reloadSprite();
});
```

### Example 3: Resetting State After Animation or Interaction
```cpp
// After a drag‑and‑drop operation, you want to snap the button back to its
// original configured location and appearance:
void MyLayer::onFloatingButtonDragged(FloatingButton* fb) {
    // Update underlying position config if needed...
    fb->reloadSprite();
}
```

---

## Notes
- **Child Cleanup:** `removeChild(m_sprite, true)` not only detaches the old sprite from the scene graph but also runs its cleanup routine (`cleanup = true`), ensuring that actions and scheduled callbacks on the old sprite are stopped and that its memory is freed (assuming no other references exist).
- **Pointer Update:** After removal, `m_sprite` is immediately reassigned from `createSprite()`. Any previous pointer becomes invalid, so do **not** retain external references to the old `CCSprite`.
- **`createSprite()` Dependency:** The new sprite inherits all configuration logic encapsulated in `createSprite()`—including texture path, scale, opacity, position, and node ID—so changes to your configuration or theme are applied consistently.
- **Performance Consideration:** Frequent calls to `reloadSprite()` (e.g., every frame) can be expensive due to texture reloading and node addition/removal. Use sparingly—only when visual parameters truly change.
- **Thread Safety:** Always invoke `reloadSprite()` on the Cocos2d-x main thread to comply with the engine’s rendering and event‑dispatch requirements.
```

# scaleDown

# `FloatingButton::scaleDown`

---

## Overview

The `scaleDown` method smoothly scales the floating button’s sprite to a slightly smaller size, creating a “pressed” visual effect. Internally, it stops any ongoing scaling action with a predefined tag, then applies a new `CCScaleTo` action that scales the button to `m_baseScale * PRESS_SCALE` over a short duration (0.1 seconds).

---

## Declaration

```cpp
void FloatingButton::scaleDown();
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                   |
|-------------|-------------------------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Errors

This method does not throw exceptions by design. However, the following error conditions should be considered:

| Condition                            | Behavior / Comment                                                                              |
|--------------------------------------|-------------------------------------------------------------------------------------------------|
| `m_sprite == nullptr`                | Calling `stopActionByTag` or `runAction` on a nullptr will result in undefined behavior/crash.   |
| Invalid `m_baseScale` or `PRESS_SCALE`| If these values are zero or negative, the resulting scale may be incorrect or invert the sprite. |

> **Recommendation:** Ensure the `FloatingButton` instance is fully initialized (i.e., `m_sprite` is set, and `m_baseScale` and `PRESS_SCALE` are positive) before calling `scaleDown()`.

---

## Usage Examples

### Example 1: Button Press Event
Scale the button down when the user touches the button, and scale it back up when the touch ends.

```cpp
bool FloatingButton::onTouchBegan(Touch* touch, Event* event) {
    if (this->isTouchInside(touch)) {
        this->scaleDown();   // Shrinks button on press
        return true;
    }
    return false;
}

void FloatingButton::onTouchEnded(Touch* touch, Event* event) {
    if (this->isTouchInside(touch)) {
        this->scaleUp();     // Restores original size on release
        this->activate();    // Perform the button action
    }
}
```

### Example 2: Programmatic Highlight
Programmatically highlight (shrink) the floating button to indicate a special state, then release it after a delay.

```cpp
// Somewhere in your controller or layer:
auto myButton = FloatingButton::create("icon.png");
this->addChild(myButton);

// Highlight the button briefly
myButton->scaleDown();

auto delay = DelayTime::create(0.2f);
auto callback = CallFunc::create([myButton]() {
    myButton->scaleUp();
});
myButton->runAction(Sequence::create(delay, callback, nullptr));
```

---

## Notes

- **Action Tagging:**  
  The method uses a hard-coded action tag (`1`) to identify and stop any prior scaling animation before starting a new one. This ensures only one scale action runs at a time.
  
- **Constants & Members:**  
  - `m_baseScale` &ndash; The original scale of the sprite, typically set during initialization.  
  - `PRESS_SCALE` &ndash; A constant factor (e.g., `0.9f`) controlling how much smaller the button becomes when pressed.
  
- **Duration:**  
  The scale-down animation runs over `0.1f` seconds. You may adjust this duration to tweak the visual responsiveness.

- **Cocos2d-x Dependency:**  
  This implementation relies on Cocos2d-x classes: `CCScaleTo`, `Node::stopActionByTag`, and `Node::runAction`.

---

*Document version: 1.0.0 – Generated on 2023-11-08*

# scaleUp

# `FloatingButton::scaleUp`

---

## Overview

The `scaleUp` method animates the button’s sprite back to its “base” (original) scale using a smooth “back out” easing curve. Internally, it stops any ongoing scale action (tagged with `1`) on the sprite and then runs a new `CCScaleTo` action wrapped in a `CCEaseBackOut`. The total animation duration is **0.15 seconds**, and the target scale is taken from the `m_baseScale` member variable of the `FloatingButton`.

---

## Signature

```cpp
void FloatingButton::scaleUp();
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type | Description                           |
|------|---------------------------------------|
| `void` | This function does not return a value. |

---

## Exceptions / Errors

- **Null Pointer Dereference**  
  If `m_sprite` is `nullptr`, calling this method will result in undefined behavior (likely a crash). Ensure that `m_sprite` has been properly initialized before invoking `scaleUp()`.
- **Action Allocation Failure**  
  In low-memory situations, the creation of `CCScaleTo` or `CCEaseBackOut` objects could fail internally. Cocos2d-x does not throw C++ exceptions by default, so this would typically manifest as a silent failure or an assertion in debug builds.

---

## Examples

### Example 1 — Basic Usage

In most cases you call `scaleUp()` when you want the button to “pop” back to its normal size after being pressed, hovered, or released.

```cpp
// Suppose 'myButton' is a properly initialized FloatingButton* 
// and has previously been scaled down on touch.
myButton->scaleUp();
```

### Example 2 — Integrating in a Touch/Event Handler

Here’s how you might integrate `scaleUp()` into a touch listener so that the button scales back up when the touch ends or is cancelled:

```cpp
bool MyLayer::onTouchBegan(Touch* touch, Event* event) {
    auto button = static_cast<FloatingButton*>(event->getCurrentTarget());
    button->scaleDown();  // shrink on press
    return true;
}

void MyLayer::onTouchEnded(Touch* touch, Event* event) {
    auto button = static_cast<FloatingButton*>(event->getCurrentTarget());
    button->scaleUp();    // restore original size
}

void MyLayer::onTouchCancelled(Touch* touch, Event* event) {
    auto button = static_cast<FloatingButton*>(event->getCurrentTarget());
    button->scaleUp();    // also restore on cancel
}

// Setup listener
auto touchListener = EventListenerTouchOneByOne::create();
touchListener->onTouchBegan    = CC_CALLBACK_2(MyLayer::onTouchBegan, this);
touchListener->onTouchEnded    = CC_CALLBACK_2(MyLayer::onTouchEnded, this);
touchListener->onTouchCancelled= CC_CALLBACK_2(MyLayer::onTouchCancelled, this);
_eventDispatcher->addEventListenerWithSceneGraphPriority(touchListener, myButton);
```

### Example 3 — Reset After Other Animations

If you have more complex UI flows and want to ensure the button returns to its base scale after a sequence of animations:

```cpp
// 1. Run some custom animation sequence
auto moveBy = MoveBy::create(0.3f, Vec2(50, 0));
auto fade   = FadeOut::create(0.3f);
auto seq    = Sequence::create(moveBy, fade, nullptr);
myButton->getSprite()->runAction(seq);

// 2. Then scale back up once that sequence completes
auto callback = CallFunc::create([myButton]() {
    myButton->scaleUp();
});
auto fullSeq  = Sequence::create(seq, callback, nullptr);
myButton->getSprite()->runAction(fullSeq);
```

---

## Notes

- **Action Tagging**  
  We use the tag value `1` to identify the scale action. This ensures that any in-flight “scale up” or “scale down” animations (tagged with the same ID) are stopped before starting a new one. Avoid reusing the same tag for unrelated actions on the same sprite.
  
- **Easing Curve**  
  `CCEaseBackOut` gives a slight overshoot effect before settling at the final scale (`m_baseScale`). If you prefer a different easing, you can replace it with, e.g., `CCEaseSineOut` or any other `ActionEase` subclass.
  
- **Duration & Scale**  
  The duration (`0.15f`) and target scale (`m_baseScale`) are hardcoded in this implementation. If you need different values, consider overloading `scaleUp` or adding parameters (e.g., `scaleUp(float duration, float targetScale)`).
  
- **Sprite Validity**  
  Always verify that `m_sprite` is non-null and added to a running scene graph before invoking animations. Calling `runAction()` on a sprite that is not in the scene will still queue the action, but you won’t see any visible animation until it is re-added.

- **Thread Safety**  
  Cocos2d-x actions and sprites should be manipulated only on the main (render) thread. Do **not** call `scaleUp()` from a background thread.

---

*Document generated on YYYY‑MM‑DD*

# setCallback

# `FloatingButton::setCallback`

---

## Overview

The `setCallback` method allows you to register a user-defined callback (a callable object) that will be invoked when the `FloatingButton` is activated (e.g., clicked or tapped). This provides a flexible mechanism to customize the button’s behavior without subclassing.

---

## Signature

```cpp
void FloatingButton::setCallback(Function<void()>&& callback);
```

---

## Parameters

| Name      | Type                     | Description                                                                                   |
|-----------|--------------------------|-----------------------------------------------------------------------------------------------|
| `callback`| `Function<void()>&&`     | A move‑only functor (e.g., lambda, function object, `std::function`–like wrapper) that takes no parameters and returns nothing. This callable will be stored internally and invoked later when the button is triggered. |

---

## Returns

`void`  
> This function does not return a value. It simply stores the provided callback for later use.

---

## Exceptions / Error Handling

- **No exceptions** are thrown by `setCallback` itself.
- If the provided `callback` is an empty or null function object, the button will have no action to perform when triggered. It is the caller’s responsibility to pass a valid callable if meaningful behavior is desired.

---

## Examples

### Example 1: Simple Lambda Callback

```cpp
#include <iostream>
#include "FloatingButton.hpp"

// Create a FloatingButton and assign a simple print callback.
FloatingButton button;
button.setCallback([](){
    std::cout << "FloatingButton was clicked!" << std::endl;
});

// ... later in the UI event loop ...
// if (button.isClicked()) {
//     button.invoke();  // internally calls the stored callback
// }
```

### Example 2: Capturing Local State

```cpp
#include <iostream>
#include "FloatingButton.hpp"

int main() {
    int counter = 0;
    FloatingButton button;

    // Capture counter by reference so each click increments it.
    button.setCallback([&counter](){
        ++counter;
        std::cout << "Button clicked " << counter << " times." << std::endl;
    });

    // Simulate clicks
    button.click(); // prints: Button clicked 1 times.
    button.click(); // prints: Button clicked 2 times.

    return 0;
}
```

### Example 3: Binding Member Function

```cpp
#include <iostream>
#include "FloatingButton.hpp"

class Controller {
public:
    void onButtonPressed() {
        std::cout << "Controller handling button press." << std::endl;
    }
};

int main() {
    Controller ctrl;
    FloatingButton button;

    // Wrap a member function call in a lambda
    button.setCallback([&ctrl](){
        ctrl.onButtonPressed();
    });

    // Simulate a UI event
    button.invoke();  // Controller handling button press.
    return 0;
}
```

---

## Notes

- **Move‑only Parameter**  
  The method takes the callback as an rvalue reference (`Function<void()>&&`), enforcing move semantics. If you have an lvalue `Function<void()>` object, be sure to `std::move()` it when calling:
  ```cpp
  Function<void()> myCallback = [](){ /* ... */ };
  button.setCallback(std::move(myCallback));
  ```
- **Type-Erased Functor**  
  `Function<void()>` is assumed to be a small/large function wrapper (similar to `std::function<void()>`) that can store lambdas, free functions, member-function wrappers, and other callables without exposing their types.
- **No Default Behavior**  
  If no callback is set, invoking the button will result in a no-op. You may want to guard against an empty callback in your UI logic, e.g.:
  ```cpp
  if (button.hasCallback()) {
      button.invoke();
  }
  ```
- **Thread Safety**  
  The storage and invocation of the callback are **not** guaranteed to be thread-safe. Synchronize externally if you plan to set or invoke callbacks from multiple threads concurrently.
- **Lifetime Considerations**  
  Ensure any objects captured by the callback (e.g., via reference captures) remain alive for as long as the `FloatingButton` might invoke the callback. Otherwise, undefined behavior will occur when the button is activated.

---

*End of documentation for `FloatingButton::setCallback`*

# setScale

# `setScale`

## Overview

Adjusts the visual scale of the `FloatingButton` by updating its internal base scale factor and applying the same scale to the underlying sprite. This enables uniform resizing of the button in both UI layout calculations and actual render output.

---

## Declaration

```cpp
void FloatingButton::setScale(float scale);
```

---

## Parameters

| Name   | Type   | Description                                                                 |
| ------ | ------ | --------------------------------------------------------------------------- |
| scale  | float  | The new uniform scale factor to apply to the button. A value of `1.0f` represents the original size; values > 1.0f enlarge, values between 0.0f and 1.0f shrink. |

---

## Returns

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

- This function does **not** throw any C++ exceptions by itself.
- **Note:** Passing a non-positive scale (e.g. `0.0f` or negative values) may lead to undefined visual results or could break layout logic downstream. It is recommended to validate the `scale` argument before calling if such values are disallowed in your application context.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "FloatingButton.h"

// Create a button and set it to 1.5× its original size
FloatingButton* myButton = new FloatingButton();
myButton->setScale(1.5f);

// Add to the scene (pseudo-code)
// scene->addChild(myButton);
```

### Example 2: Dynamically Scaling in Response to User Input

```cpp
#include "FloatingButton.h"

// Suppose you have a slider UI that outputs values in [0.5, 2.0]
void onSliderValueChanged(float sliderValue, FloatingButton* button) {
    // Smoothly resize the button as the slider moves
    button->setScale(sliderValue);
}

// …later in setup code…
FloatingButton* settingsButton = new FloatingButton();
// Initial scale matches slider’s starting value
float initialSliderValue = 1.0f;
settingsButton->setScale(initialSliderValue);
```

---

## Notes

- **Internal State**:  
  The call updates two things:
  1. `m_baseScale` – an internal member used for layout/logic calculations.  
  2. `m_sprite->setScale(scale)` – applies the scale factor to the actual sprite, affecting rendering size.

- **Uniform Scaling**:  
  This method applies the same factor to both X and Y axes of the sprite. If non-uniform scaling is required, you must call the sprite’s own scaling methods directly.

- **Performance Consideration**:  
  Changing the scale frequently (e.g., every frame) may incur small overhead depending on your rendering backend. Cache results or batch updates when possible for smoother performance.

- **Validation**:  
  If your application must guard against zero/negative/NaN input, consider wrapping this call with your own validation logic:
  ```cpp
  void safeSetScale(FloatingButton* button, float scale) {
      if (scale > 0.0f && std::isfinite(scale)) {
          button->setScale(scale);
      } else {
          // clamp or log a warning
          button->setScale(1.0f);
      }
  }
  ```

---

*Document generated on [YYYY‑MM‑DD].*

# shouldHide

# `FloatingButton::shouldHide`

## Overview
Determines whether the floating button UI element should be hidden based on the current application context. It checks both the main gameplay layer and the level editor layer, respecting configuration flags that control visibility in each mode.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if the floating button should be hidden (e.g., during active gameplay when not allowed, or when the level editor is paused); otherwise, returns `false`.

## Exceptions/Errors
This function does not throw exceptions. It safely handles null pointers returned by `utils::get` and relies on the validity of the retrieved layers.

## Examples

```cpp
FloatingButton button;
button.setShowInLevel(false);

// Called from the main loop after retrieving PlayLayer.
if (button.shouldHide()) {
    // Hide the button to avoid interfering with gameplay.
    button.hide();
}
```

```cpp
FloatingButton editorButton;
editorButton.setShowInEditor(false);

// When the level editor is active and not paused:
if (editorButton.shouldHide()) {
    // Prevent the button from displaying while editing.
    editorButton.hide();
}
```

## Notes
- Uses `utils::get<PlayLayer>()` and `utils::get<LevelEditorLayer>()` to inspect the current environment without managing ownership.
- Visibility flags `m_showInLevel` and `m_showInEditor` allow granular control; when set to `false`, the button gets hidden during normal gameplay or while the editor UI is active.
- The method ensures it does not hide the button if the relevant layer is paused or the level is already completed, which allows users to interact with the UI when gameplay is interrupted.
- If neither layer is present or the visibility flags are enabled, the method defensively returns `false`, keeping the button visible.

# update

```markdown
# `FloatingButton::update`

---

## Overview

Per-frame maintenance routine for the floating button. Covers dynamic visibility, post-click fading, clamping to the visible window bounds, persistence of position, and automatic smoothing movement toward a target “hold” position. This method is invoked by the Cocos2d-x scheduler and keeps the floating button responsive to user interaction while ensuring it stays within the playable area.

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `delta` | `float` | Time elapsed since the last frame (unused by the implementation but provided by the scheduler). |

---

## Returns

| Type | Description |
| ---- | ----------- |
| `void` | This method does not return a value. It updates internal state, sprite position, and persisted configuration every frame. |

---

## Exceptions / Errors

- **None**  
  The method does not throw C++ exceptions. It assumes that dependencies such as `CCDirector`, `m_sprite`, and configuration storage are valid. Dereferencing null pointers (e.g., `m_sprite`) would result in undefined behavior, so callers must ensure the button is initialized before scheduling updates.

---

## Examples

### Example 1: Automatic Scheduler Hook-up (Typical in Cocos2d-x)

```cpp
auto floatingButton = FloatingButton::create("button.png");
this->addChild(floatingButton);
floatingButton->scheduleUpdate(); // Internally calls FloatingButton::update each frame
```

### Example 2: Manual Update With Custom Timing

```cpp
void MyLayer::update(float dt) {
    if (m_floatingButton) {
        m_floatingButton->update(dt);
    }
}
```

### Example 3: Movement Trigger

```cpp
floatingButton->moveTo(cocos2d::Vec2(300, 400)); // sets m_holdPosition and m_shouldMove
// update() automatically moves the button toward (300, 400) and snaps when close.
```

---

## Notes

- **Visibility Management**: Immediately toggles visibility based on `shouldHide()` so the button reflects gameplay/editor state changes without manual checks.
- **Post-click Behavior**: After a release event (`m_haveReleased`), the button waits for `m_postClickTimer` to expire before fading out via `fadeOut()`, ensuring the click feedback is visible.
- **Clamping**: Each frame clamps the sprite position within the screen bounds (`getRadius()` and window size) and persists the coordinates to the configuration (`float-btn.x`/`float-btn.y`). This prevents the button from drifting offscreen even if external forces try to move it.
- **Movement Smoothing**: When `m_shouldMove` is true, the method interpolates (`ccpLerp`) toward `m_holdPosition` using `MOVE_SPEED` and accelerates when within `SNAP_MARGIN * 10` for quicker snapping.
- **Persistence**: Any position change is immediately saved, ensuring the button restores to its last location on subsequent launches.
- **Delta Safety**: Although the scheduler provides a delta argument, this implementation mostly retrieves the director’s actual delta time to keep movement consistent with the rendering loop.
```