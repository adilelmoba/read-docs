# Fields

```markdown
# `Fields` Constructor

## Overview
The `Fields` constructor initializes the internal spin node used for scheduling animations or updates. It creates a dummy `CCNode` instance and immediately calls its `onEnter()` method so that the node’s scheduler becomes active. This ensures that any scheduled callbacks or actions attached to this dummy node will run as soon as the `Fields` object is instantiated.

---

## Signature
```cpp
Fields();
```

---

## Parameters
This constructor does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns
Constructors do not return a value. Upon successful completion, an instance of `Fields` is fully initialized and ready for use.

---

## Exceptions / Errors
- **Memory Allocation Failure**  
  If `CCNode::create()` fails due to insufficient memory, it may return `nullptr`. In typical Cocos2d-x setups this is rare, but you should be prepared to handle a `nullptr` if your environment is extremely constrained.

---

## Examples

### Example 1: Stack Allocation
```cpp
#include "Fields.h"

int main() {
    // Create an instance of Fields on the stack
    Fields myFields;
    
    // At this point, myFields.m_spinNode has been created
    // and its scheduler is active via onEnter().
    
    // ... use myFields as needed ...
    return 0;
}
```

### Example 2: Heap Allocation with Smart Pointer
```cpp
#include "Fields.h"
#include <memory>

void createAndUseFields() {
    // Allocate Fields on the heap, managed by a unique_ptr
    std::unique_ptr<Fields> fieldsPtr = std::make_unique<Fields>();
    
    // The spin node scheduler is enabled immediately upon creation
    // fieldsPtr goes out of scope and is destroyed automatically.
}
```

---

## Notes
- **CCNode Creation**  
  Internally, `CCNode::create()` invokes `new` and performs essential setup. By calling `onEnter()` right after creation, you ensure that any scheduled callbacks (e.g., via `schedule()` or actions) will run without needing to add the node into the scene graph.
- **Dummy Node Usage**  
  The `m_spinNode` is often used as a hidden “timer” node for scheduling periodic updates (e.g., spinning a graphic, updating physics, or polling input). Since it’s not part of the visible scene graph, it serves purely for timing.
- **Thread Safety**  
  Ensure that all Cocos2d-x interactions (including `CCNode` lifecycle methods) occur on the main rendering thread as required by the engine.
- **Cleanup**  
  If `Fields` has a destructor, ensure you gracefully unschedule any callbacks or release resources (e.g., by calling `m_spinNode->unscheduleAllCallbacks()` or removing it from its parent if ever added).

---
```

# beginExtraAction

# `beginExtraAction`

---

## Overview

Initializes an “extra action” on a specified Cocos2d node by storing its pointer and original rotation, and resetting any previous extra‐turn flag. This setup method is typically used in conjunction with a follow‐up update or “end” method to track and manage additional rotations or custom animations on the node.

---

## Function Signature

```cpp
void beginExtraAction(cocos2d::CCNode* node);
```

---

## Parameters

| Name  | Type                   | Description                                                                                           |
|-------|------------------------|-------------------------------------------------------------------------------------------------------|
| node  | `cocos2d::CCNode*`     | Pointer to the Cocos2d node on which you want to begin an extra action. Must not be `nullptr`.       |

---

## Returns

```cpp
void
```

This function does not return a value. It sets up internal member variables for later use.

---

## Exceptions / Errors

- **Null‐pointer access**  
  Passing a `nullptr` for `node` leads to undefined behavior (likely a crash) when `node->getRotation()` is called.  
  **Recommendation:** Always verify that `node` is valid before calling this method.

- **Overwrite of previous state**  
  Calling `beginExtraAction(...)` a second time without first completing or canceling the previous extra action will overwrite the stored state. Make sure to properly end or reset the extra action before beginning a new one.

---

## Examples

### Example 1: Starting an extra spin on a sprite

```cpp
#include "cocos2d.h"
#include "YourController.h"  // hypothetical class that implements beginExtraAction(), updateExtraAction(), etc.

void GameScene::startHeroSpin() {
    // Create a hero sprite and add it to the scene
    auto hero = cocos2d::CCSprite::create("hero.png");
    hero->setPosition({200, 150});
    this->addChild(hero);

    // Begin an extra spin action on the hero sprite
    m_actionController.beginExtraAction(hero);
}

// In your update loop, you might then do:
void GameScene::update(float dt) {
    m_actionController.updateExtraAction(dt);
}
```

### Example 2: Wrapping a button rotation for a special effect

```cpp
// Suppose you have a UI button that should do a quick extra twist on press:
#include "cocos2d.h"
#include "UIController.h"  // manages extra actions on UI elements

void MainMenu::onPlayButtonPressed(cocos2d::CCNode* playButton) {
    // Record original rotation and reset any previous extra turn
    m_uiController.beginExtraAction(playButton);

    // Schedule a small rotation animation (example only)
    auto rotateBy = cocos2d::CCRotateBy::create(0.2f, 20.0f);
    auto rotateBack = cocos2d::CCRotateBy::create(0.2f, -20.0f);
    auto seq = cocos2d::CCSequence::create(rotateBy, rotateBack, nullptr);
    playButton->runAction(seq);
}

// Later, you might check if the button has done its extra turn:
void MainMenu::update(float dt) {
    m_uiController.updateExtraAction(dt);
}
```

---

## Notes

- **State Tracking**  
  - `m_extraNode` is set to the provided `node`.  
  - `m_originalRotation` stores the node’s rotation at the moment of call.  
  - `m_madeExtraTurn` is reset to `false`, indicating no extra rotation has been completed yet.

- **Node Lifetime**  
  This method only stores a raw pointer. Ensure the node remains alive (not removed or deallocated) until the extra action is fully completed or explicitly canceled.

- **Thread Safety**  
  Should be invoked on the main (Cocos2d) thread, as Cocos2d scene graph modifications and `getRotation()` calls are not generally thread-safe.

- **Complementary Methods**  
  For a complete “extra action” workflow, you will typically have:
  - `updateExtraAction(float dt)` — to advance/monitor the extra action over time.
  - `endExtraAction()` — to clean up/reset internal state once the action is done.
  - Optional callbacks or delegates for when an extra turn is detected (`m_madeExtraTurn` flips to `true`).

---

*Developed and maintained by the Game Engineering Team.*

# create

# BallRotationAction::create

Creates a new `BallRotationAction` that wraps a provided `cocos2d::CCActionInterval`. The returned action will rotate a target node (for example, a ball sprite) according to the specified inner action. This factory method sets up proper Cocos2d-x memory management by retaining the inner action and marking the new `BallRotationAction` for autorelease.

---

## Overview

`BallRotationAction::create` is a static factory method that helps you build a compound rotation action. Internally, it:

1. Allocates a new `BallRotationAction` object.
2. Stores and retains the given `CCActionInterval` (the “inner” action).
3. Registers the new `BallRotationAction` for autorelease, ensuring it will be released automatically at the end of the current autorelease pool block.

Use this method when you want to animate a sprite (for example, a ball) with custom rotation behavior defined by any `CCActionInterval`.

---

## Prototype

```cpp
static BallRotationAction* create(cocos2d::CCActionInterval* action);
```

---

## Parameters

| Name    | Type                                 | Description                                                                                  |
|:--------|:-------------------------------------|:---------------------------------------------------------------------------------------------|
| `action`| `cocos2d::CCActionInterval*`         | A pointer to a preconfigured Cocos2d-x interval action (e.g., `RotateBy`, `RotateTo`).       |

- **Requirement**: `action` must be a valid, non-null pointer to a Cocos2d-x interval action.  
- **Memory Semantics**: The method calls `action->retain()`. You should **not** manually release or autorelease this action after passing it to `create()`.

---

## Returns

| Return Type                 | Description                                                                                       |
|:----------------------------|:--------------------------------------------------------------------------------------------------|
| `BallRotationAction*`       | A new autoreleased `BallRotationAction` instance that wraps the given `CCActionInterval`.         |

- Returns a valid pointer on success.
- Ownership of the returned pointer is transferred to the Cocos2d-x autorelease pool; you do **not** need to manually call `release()` on it.

---

## Exceptions / Errors

- **Null Pointer Dereference**: If `action` is `nullptr`, dereferencing it (calling `retain()`) results in undefined behavior.  
- **Allocation Failure**: If the call to `new BallRotationAction()` fails, a `std::bad_alloc` exception may be thrown (depending on your C++ runtime settings).  
- **Cocos2d-x Assertions**: In debug builds, passing an invalid action may trigger internal assertions.

---

## Examples

### Example 1: Simple 360° Rotation

```cpp
#include "cocos2d.h"
#include "BallRotationAction.h"

using namespace cocos2d;

// Create a RotateBy action to spin 360 degrees in 2 seconds
auto rotate360 = RotateBy::create(2.0f, 360.0f);

// Wrap it in a BallRotationAction
auto ballRotateAction = BallRotationAction::create(rotate360);

// Run the rotation on your sprite
auto ballSprite = Sprite::create("ball.png");
this->addChild(ballSprite);
ballSprite->runAction(ballRotateAction);
```

### Example 2: Sequence of Jump and Custom Rotation

```cpp
#include "cocos2d.h"
#include "BallRotationAction.h"

using namespace cocos2d;

// Create a jump action (2 seconds, height = 100, 1 jump)
auto jump = JumpBy::create(2.0f, Vec2(0, 0), 100.0f, 1);

// Create a RotateTo action to face downward (270°)
auto rotateToDown = RotateTo::create(2.0f, 270.0f);

// Wrap the rotation in BallRotationAction
auto ballRotation = BallRotationAction::create(rotateToDown);

// Combine jump and rotation in a sequence
auto sequence = Sequence::create(jump, ballRotation, nullptr);

auto ballSprite = Sprite::create("ball.png");
this->addChild(ballSprite);
ballSprite->runAction(sequence);
```

---

## Notes

- **Memory Management**  
  - The inner `CCActionInterval` is explicitly retained inside `BallRotationAction`.  
  - The returned `BallRotationAction` is autoreleased; do not call `release()` on it manually unless you have special ownership needs.  
  - `BallRotationAction`’s destructor should (and must) release the inner action to avoid memory leaks.

- **Thread Safety**  
  - Cocos2d-x actions and nodes should be created and run on the main (render) thread.

- **Customization**  
  - You can wrap **any** `CCActionInterval` (e.g., `ScaleTo`, `SkewBy`, custom interval actions) to get the desired rotation effect under the hood.

- **Error Handling**  
  - Always ensure the `action` pointer passed in is valid. Consider adding your own null checks or assertions before calling `create()` in critical code paths.

---

*End of Documentation*

# getId

# `getId` Method

```cpp
[[nodiscard]] const char* getId() const override { return "Ball Rotation Bug"; }
```

---

## Overview

The `getId` method provides a unique, human‑readable identifier for the “Ball Rotation Bug” test or issue.  
Marked with `[[nodiscard]]`, it signals to the compiler (and to developers) that the return value should not be ignored. This identifier is typically used in test registries, logs, or user interfaces to refer unambiguously to this specific bug or test case.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type        | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| `const char*` | A pointer to a null-terminated string literal containing the identifier: `"Ball Rotation Bug"`. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions and has no error conditions:

- There is no dynamic allocation or I/O.
- The returned string literal is stored in static memory and is always valid.

---

## Examples

### Example 1: Logging the Test ID

```cpp
#include <iostream>

void logTestId(const BugTest& test) {
    // Warning if the return value is ignored (due to [[nodiscard]])
    std::cout << "Running test: " << test.getId() << std::endl;
}

int main() {
    BallRotationBug bugTest;
    logTestId(bugTest);
    return 0;
}
```

**Output:**
```
Running test: Ball Rotation Bug
```

---

### Example 2: Registering the Test in a Test Suite

```cpp
#include <iostream>
#include <unordered_map>
#include <functional>

// A simple test registry mapping IDs to their execution functions
std::unordered_map<std::string, std::function<void()>> testRegistry;

void registerTest(const std::string& id, std::function<void()> func) {
    testRegistry[id] = std::move(func);
}

int main() {
    BallRotationBug bugTest;

    // Register the test using the getId() identifier
    registerTest(bugTest.getId(), [&bugTest]() {
        bugTest.run();  // Assume run() executes the test logic
    });

    // Later, look up and invoke the test by ID
    auto it = testRegistry.find("Ball Rotation Bug");
    if (it != testRegistry.end()) {
        it->second();
    }

    return 0;
}
```

---

## Notes

- **Lifetime**: The returned C‑string points to a string literal, which has static storage duration. It remains valid for the entire program lifetime.
- **`override` specifier**: Enforces that this method correctly overrides a virtual base‐class function, ensuring consistent behavior in polymorphic contexts.
- **`[[nodiscard]]` attribute**: Compilers may warn if the return value is discarded, encouraging correct usage.
- **Thread-safety**: Since this function merely returns a static string literal and does not modify any state, it is inherently thread-safe.
- **No memory allocation**: Avoids runtime overhead associated with dynamic memory allocation or heap fragmentation.

---

*End of documentation for `getId`.*

# init

# `init`

## Overview
The `init` method configures the player's menu tab to facilitate toggling ball rotation features. It locates the `tab.player` GUI menu tab and appends a new toggle option for `player.ballrotation`, providing a mechanism to handle associated key bindings and generating a nested option, `player.ballrotation.variation`, for finer control. This method centralizes the player ball rotation UI setup.

## Parameters
This method accepts **no parameters**.

## Returns
- **Return Type:** `void`
- **Description:** This method does not return a value; it modifies the GUI menu structure directly.

## Exceptions/Errors
- **None documented:** The method assumes `gui::MenuTab::find("tab.player")` successfully returns a valid tab. If the tab is missing or `addToggle` fails internally, exceptions would depend on the underlying GUI framework but none are explicitly handled here.

## Examples

### Example 1: Integrating Ball Rotation UI During Initialization
```cpp
class PlayerMenu : public BaseMenu {
    void init() override {
        auto tab = gui::MenuTab::find("tab.player");
        tab->addToggle("player.ballrotation")
           ->handleKeybinds()
           ->setDescription()
           ->addOptions([](auto options) {
               options->addToggle("player.ballrotation.variation")->setDescription();
           });
    }
};
```
This usage shows how to override `init` to register the ball rotation toggle and its variations during the player menu setup.

### Example 2: Ensuring Nested Options Exist
```cpp
void PlayerBallRotationModule::init() override {
    auto playerTab = gui::MenuTab::find("tab.player");
    playerTab->addToggle("player.ballrotation", "Enable Ball Rotation")
             ->handleKeybinds()
             ->setDescription("Toggle automatic ball rotation.")
             ->addOptions([](auto options) {
                 options->addToggle("player.ballrotation.variation", "Rotation Styles")
                        ->setDescription("Choose the rotation variation.");
             });
}
```
This demonstrates providing descriptive labels for the toggles and ensuring the nested variation toggle is created during initialization.

## Notes
- The method is part of a UI initialization routine and must be invoked when the GUI context is available.
- It relies on the existing `"tab.player"` menu tab; failure to locate this tab may result in undefined behavior.
- The `handleKeybinds` and `setDescription` calls are chained for fluent configuration; actual key bindings and descriptions should be defined elsewhere or via localization.
- Nested options (e.g., `player.ballrotation.variation`) allow modular configuration of related sub-features.

# isDone

# `isDone`

```cpp
bool isDone() override;
```

---

## Overview

`isDone` is a status‑query method that determines whether *both* an inner (nested) action has completed **and** an associated extra node is present. It overrides a base-class (virtual) `isDone()` to introduce compound completion logic:

- **Inner action** (`m_innerAction`): A pointer to another action object whose own `isDone()` state we depend upon.
- **Extra node** (`m_extraNode`): An additional pointer (e.g., to a scene node or UI element) that must be non-null for this action to be considered fully done.

---

## Parameters

This method takes no parameters.

| Parameter | Type | Description |
|-----------|:----:|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|:-----------:|-------------|
| `bool`      | `true` if **both** the inner action has completed **and** the extra node pointer is valid (non-null). Otherwise, returns `false`. |

---

## Exceptions / Errors

This method does not throw C++ exceptions directly. However, it assumes:

- `m_innerAction` is a valid pointer (non-null). Dereferencing a null `m_innerAction` will lead to undefined behavior.
- `m_extraNode` is a pointer-like object that can be tested in a Boolean context. If `m_extraNode` is an owner/managed pointer (e.g., `std::shared_ptr`, `std::unique_ptr`, raw pointer), ensure it is initialized properly to avoid spurious null checks.

**Preconditions**:

1. `m_innerAction` must be set (non-null) before calling `isDone()`.
2. `m_extraNode` must be in a well-defined state (valid pointer or managed handle).

---

## Examples

### Example 1: Simple composite action check

```cpp
// A subclass of a generic Action interface
class CompositeAction : public Action {
public:
    CompositeAction(Action* inner, Node* extraNode)
    : m_innerAction(inner)
    , m_extraNode(extraNode) {}

    bool isDone() override {
        return m_innerAction->isDone() && m_extraNode;
    }

    // ... other methods (start, update, stop, etc.) ...

private:
    Action* m_innerAction;  // Nested action to run first
    Node*   m_extraNode;    // Additional node that must remain alive
};

// Usage:
Action* moveAction = new MoveTo(1.0f, Vec2(100, 200));
Node*   hudElement = hudLayer->getChildByName("scoreLabel");

CompositeAction* comp = new CompositeAction(moveAction, hudElement);

// In your game loop or scheduler:
if (comp->isDone()) {
    // Both the move action completed AND the HUD label is still valid
    CCLOG("Composite action finished successfully.");
}
```

### Example 2: Guarding cleanup on node removal

```cpp
// Assume we have a pointer to a scene node and an animation action:
Node*   spriteNode   = gameScene->getChildByName("playerSprite");
Action* fadeOutAction = FadeOut::create(0.5f);

// Wrap them into our custom guard action:
CompositeAction* guardAction = new CompositeAction(fadeOutAction, spriteNode);

// Schedule the guardAction in a sequence, ensuring cleanup only when both conditions meet:
auto sequence = Sequence::create(
    guardAction,
    CallFunc::create([spriteNode]() {
        // This will only run if fadeOutAction is done AND spriteNode is still alive
        spriteNode->removeFromParent();
    }),
    nullptr);

spriteNode->runAction(sequence);
```

---

## Notes

- **Override Behavior**: Because this method uses the `override` specifier, a mismatched signature will trigger a compile-time error—ensuring you’re correctly overriding the intended base-class method.
- **Boolean Pointer Check**: In C++, raw pointers and many smart pointers can be directly tested in a boolean context (`if (ptr) {...}` means `ptr != nullptr`). Here, `m_extraNode` leverages that pattern.
- **Thread Safety**: This method is not inherently thread-safe. If you access or modify `m_innerAction` or `m_extraNode` from multiple threads, synchronize externally.
- **Lifetime Management**: It is the caller’s responsibility to manage the lifetime of both `m_innerAction` and `m_extraNode`. Calling `isDone()` on a dangling pointer can cause undefined behavior.
- **Extensibility**: You can extend this pattern to check additional conditions (e.g., resource loading flags, network callbacks) by AND‑chaining more boolean tests into the return expression.

# prepareForRotation

# `prepareForRotation`

```cpp
// Member function (e.g. of class Ball or BallRotationComponent)
void prepareForRotation(float mult);
```

---

## Overview

`prepareForRotation` configures and starts a continuous spin‐animation on the ball’s “spin node” according to the current orientation flags (upside‐down, going‐left, sideways) and a global configuration switch. If the rotation‐variation feature is disabled in the configuration, the method returns immediately without modifying the node.

Internally, this function computes a base spin angle (`numerator`) and duration (`denom`) derived from the ball’s rotation speed and orientation modifiers. It then creates or replaces a `BallRotationAction` (wrapping `cocos2d::CCRotateBy`) to animate the spin on the associated Cocos2d node.

---

## Signature

```cpp
void prepareForRotation(float mult);
```

---

## Parameters

| Name  | Type    | Description |
|:-----:|:--------|:------------|
| mult  | `float` | A scaling factor applied to the base spin angle.  <br>– **1.0f** ⇒ default spin<br>– **2.0f** ⇒ double speed/angle<br>– **0.0f** ⇒ no resulting spin<br>– **&lt;0.0f** ⇒ spin in opposite direction beyond built‑in flags |

---

## Returns

`void` — This method does not return a value. It updates the internal spin action and begins (or replaces) the rotation animation on the ball’s spin node.

---

## Exceptions / Errors

- **No C++ exceptions** are thrown directly by this function.
- **Null‐pointer risk**: If called before `m_spinNode`, `m_mainLayer`, or `m_fields` are properly initialized, it may lead to a crash.
- **Silent no‑op**: If the configuration key `"player.ballrotation.variation"` is set to `false`, the function exits immediately, and no spin action is created.

---

## Examples

### Example 1: Default Single Spin

```cpp
// Assuming 'ball' is a valid pointer/reference to a Ball instance:
ball->prepareForRotation(1.0f);
// → Starts a standard spin, angle = ±120° (depending on orientation flags),
//   duration = |120°| / m_rotationSpeed seconds.
```

### Example 2: Double‑Speed Spin

```cpp
// Spin at twice the default angle (faster visual rotation):
ball->prepareForRotation(2.0f);
```

### Example 3: Reverse Spin / Pause

```cpp
// Reverse the default spin direction (negates the base angle):
ball->prepareForRotation(-1.0f);

// Or cancel spin altogether (0° rotation):
ball->prepareForRotation(0.0f);
```

---

## Notes

- **Configuration Gate**  
  The very first line checks:  
  ```cpp
  if (!config::get<bool>("player.ballrotation.variation", false)) {
      return;
  }
  ```  
  If the `"player.ballrotation.variation"` flag is disabled, the method immediately returns without touching any node or action.

- **Orientation Modifiers**  
  ```cpp
  auto flipMod     = m_isUpsideDown ? -1 : 1;
  auto reverseMod  = m_isGoingLeft   ? -1 : 1;
  auto sidewaysMod = m_isSideways    ? -1 : 1;
  ```
  These three boolean flags combine to set the spin direction and sign of the angle.

- **Angle & Duration Calculation**  
  ```cpp
  // Base: 120° (per full spin cycle)
  auto numerator = 120 * flipMod * reverseMod * sidewaysMod;
  // Duration (in seconds) scaled by ball’s rotation speed:
  auto denom = numerator / m_rotationSpeed;
  ```
  - **numerator**: total degrees to spin per cycle  
  - **denom**: time it takes to complete that spin

- **Safely Replacing Existing Action**  
  Rather than calling `action->stop()`, we explicitly stop the old action on its target node:
  ```cpp
  if (fields->m_spinAction) {
      fields->m_spinAction
          ->getTarget()
          ->stopAction(fields->m_spinAction);
  }
  ```

- **Action Creation & Execution**  
  ```cpp
  fields->m_spinAction = BallRotationAction::create(
      cocos2d::CCRotateBy::create(denom, numerator * mult)
  );
  fields->m_spinNode->setRotation(m_mainLayer->getRotation());
  fields->m_spinNode->runAction(fields->m_spinAction);
  ```
  1. Wraps a `CCRotateBy` (duration, angle) in a `BallRotationAction`.  
  2. Synchronizes the spin node’s starting rotation to the main layer’s current rotation to avoid visual jumps.  
  3. Starts the new rotation action.

- **Threading / Scheduling**  
  Must be invoked on the Cocos2d main thread / rendering thread (e.g., during an update or after scene setup), since it interacts with Cocos2d nodes and actions.

---

> **Author’s Note:**  
> This method centralizes all ball spin logic, combining configuration, orientation, and Cocos2d integration in a single routine. Any changes to spin‑behavior (e.g., base angle, speed curve, or variation toggle) should be reflected here.

# runBallRotation

```markdown
# `runBallRotation`

## Overview
`runBallRotation` is a member function that orchestrates the rotation logic for a ball object attached to a player. It first delegates the core rotation behavior to its base class (`PlayerObject`) and then invokes an internal preparation step to finalize or adjust the rotation state before rendering or physics updates. This two-step approach ensures that both the inherited rotation mechanics and any specialized setup run in a consistent order.

---

## Syntax
```cpp
void runBallRotation(float p0);
```

---

## Parameters

| Name | Type    | Description                                                                                     |
|------|---------|-------------------------------------------------------------------------------------------------|
| p0   | `float` | Rotation parameter that controls the amount or progress of the ball’s rotation.                |
|      |         | Typically interpreted as an angle (in radians or degrees) or a normalized factor (0.0f–1.0f).    |

---

## Return Value
This function does not return a value.

---

## Exceptions / Errors
- **No exceptions thrown.**  
- It assumes that the underlying base-class method (`PlayerObject::runBallRotation`) and `prepareForRotation` do not throw. If those methods can throw, callers should handle exceptions at a higher level.

---

## Examples

### 1. Simple Direct Call
Rotate a ball halfway through a full sequence (using a normalized factor).
```cpp
PlayerBall playerBall;
float halfRotation = 0.5f;   // 50% of the rotation cycle
playerBall.runBallRotation(halfRotation);
```

### 2. Using in a Game Loop with Delta-Time
Incrementally rotate the ball over time by accumulating an angle and feeding it into `runBallRotation`.
```cpp
// Assume these are members of a game state or player controller
PlayerBall playerBall;
float currentAngle = 0.0f;       // Current rotation progress (in radians)
float rotationSpeed = 2.0f;      // Radians per second

void update(float deltaTime) {
    // Advance the rotation angle over time
    currentAngle += rotationSpeed * deltaTime;

    // Keep the angle in a valid range [0, 2*PI) for a full spin
    const float TWO_PI = 6.28318530718f;
    if (currentAngle >= TWO_PI) {
        currentAngle -= TWO_PI;
    }

    // Apply the rotation to the ball
    playerBall.runBallRotation(currentAngle);
}
```

---

## Notes
- **Order of operations**:  
  1. Calls `PlayerObject::runBallRotation(p0)` to perform the base-class rotation logic.  
  2. Invokes `this->prepareForRotation(p0)` for any object-specific adjustment or pre-render preparation.

- **Parameter interpretation**:  
  - If `p0` is treated as an **angle**, ensure your coordinate system (degrees vs. radians) matches the underlying math.  
  - If `p0` is a **normalized progress**, clamp or wrap it to `[0.0f, 1.0f]` as needed before calling.

- **Thread Safety**:  
  This method is not inherently thread-safe. Invoke it from the main (or designated) game update thread unless external synchronization is provided.

- **Performance Considerations**:  
  Avoid calling this function multiple times per frame with the same `p0`, as it invokes two method calls internally. Batch calls or cache results when possible.

---

*End of documentation for `runBallRotation`.*  
```

# runRotateAction

# `runRotateAction`

```cpp
void runRotateAction(bool p0, int p1);
```

---

## Overview

`runRotateAction` extends the base `PlayerObject::runRotateAction` logic by conditionally preparing the object for a smooth rotation. In addition to invoking the parent class’s rotation behavior, if the player‐ball is neither locked nor dashing, it will call `prepareForRotation(1.f)` to set up the follow‑through rotation effect.

---

## Parameters

| Name | Type  | Description                                                                                                              |
|:----:|:-----:|:-------------------------------------------------------------------------------------------------------------------------|
| p0   | bool  | Rotation animation flag:<br>‑ `true` → apply an animated rotation.<br>‑ `false` → apply an instantaneous rotation.       |
| p1   | int   | Rotation magnitude in degrees:<br>‑ Positive values rotate clockwise.<br>‑ Negative values rotate counter‑clockwise.      |

> **Note:** The parameters `p0` and `p1` are passed directly to `PlayerObject::runRotateAction`. See the base‐class documentation for any engine‑specific nuances.

---

## Return Value

**Type:** `void`  
This function does not return a value.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- Invoking it on an invalid or null `PlayerObject` pointer results in undefined behavior.
- Ensure the player object is in a valid state (initialized, not destroyed) before calling.

---

## Examples

### Example 1 – Instant 90° Clockwise Rotation

```cpp
// Instantly rotate the player‑ball 90 degrees clockwise.
player.runRotateAction(false, 90);
// Since p0=false, no animation is played. prepareForRotation()
// will only run if m_isLocked==false, m_isDashing==false, m_isBall==true.
```

### Example 2 – Animated 45° Counter‑Clockwise Rotation

```cpp
// Animate a 45° CCW rotation on the player‑ball.
// If the ball is unlocked and not dashing, prepareForRotation(1.f)
// will be called to set up the post‑rotation smoothing.
player.runRotateAction(true, -45);
```

---

## Notes

- **Base call**: Internally, the first action is  
  ```cpp
  PlayerObject::runRotateAction(p0, p1);
  ```
- **Conditional preparation**: After the base call, the following check controls the extra setup:
  ```cpp
  bool willRun = !m_isLocked && !m_isDashing && m_isBall;
  if (willRun)
      prepareForRotation(1.f);
  ```
- **Flags explained**:  
  - `m_isLocked == false` → the player‑ball is free to rotate.  
  - `m_isDashing == false` → the player is not in a dash state.  
  - `m_isBall == true`   → the object is currently a ball (rotation only matters in ball form).
- **Threading**: Must be invoked from the main game/update thread to avoid race conditions.
- **Performance**: The additional `prepareForRotation(1.f)` call has minimal overhead and is safe for per‐frame updates.
- **Extension point**: If you need custom rotation easing or variable preparation factors, consider overloading this method or introducing a rotation‑settings struct instead of the raw `(bool, int)` signature.

# step

# `step`
```cpp
void step(float dt) override;
```

---

## Overview

The `step` method advances the wrapped (inner) action by a timestep `dt`, manages an optional "extra" node’s rotation in sync with the target node, and handles a full-cycle restart (an “extra turn”) when the inner action completes. This override is typically part of a custom Cocos2d‑x action (e.g., `CustomExtraTurnAction`) that decorates another action to give it additional rotation behavior on a secondary node.

---

## Parameters

| Name | Type  | Description                                                                                           |
|:----:|:-----:|:------------------------------------------------------------------------------------------------------|
| dt   | float | The delta time, in seconds, since the last frame. Used to advance the inner action’s animation state. |

---

## Returns

**Type:** `void`  
This method does not return a value.

---

## Exceptions / Errors

This method does not throw C++ exceptions by design. However, it has the following **preconditions**:

- `m_innerAction` must be a valid (non-null) pointer to an `ActionInterval`‑derived object.
- `m_pTarget` must be set (the node on which the inner action is running).
- If `m_extraNode` is used, it must be a valid pointer to a `Node`.

Violating these preconditions may lead to undefined behavior (crashes).

---

## Notes

1. **Stepping the Inner Action**  
   The call to `m_innerAction->step(dt)` advances the wrapped action by `dt`.

2. **Detecting Completion**  
   ```cpp
   if (m_innerAction->isDone()) { … }
   ```
   Once the inner action reports completion:
   - If an extra node exists **and** we have already made the additional turn (`m_madeExtraTurn == true`), we restore the extra node’s rotation to the original value (`m_originalRotation`) and **return early**.
   - If we have **not** yet made the extra turn (`m_madeExtraTurn == false`), we compute the overshoot time (`diff`), restart the inner action on the target, advance it by the minimal zero step (to initialize internal state), then advance it by the leftover `diff`. Finally, we flag that the extra turn has been made if `m_extraNode` is non-null.

3. **Syncing the Extra Node**  
   Outside the completion block, if `m_extraNode` is provided, we continuously set its rotation to match the target node’s current rotation:
   ```cpp
   m_extraNode->setRotation(m_pTarget->getRotation());
   ```

4. **Key Member Variables**  
   - `m_innerAction`: Pointer to the wrapped action being stepped.
   - `m_pTarget`: The primary node on which `m_innerAction` runs.
   - `m_extraNode`: Optional secondary node to rotate in tandem.
   - `m_originalRotation`: The rotation value to restore on `m_extraNode` after the extra turn.
   - `m_madeExtraTurn`: Boolean flag indicating whether the extra turn has already occurred.

---

## Examples

### Example 1: Running with an Extra Node

```cpp
// Assume CustomExtraTurnAction is a subclass of ActionInterval that implements step(...) as above.

// 1. Create your inner action (e.g. rotate 180 degrees over 2 seconds)
auto innerRotate = RotateBy::create(2.0f, 180.0f);

// 2. Create an extra sprite that you want to rotate in sync, then restore
auto extraSprite = Sprite::create("extraDecoration.png");
extraSprite->setPosition(Vec2(200, 200));
this->addChild(extraSprite);

// 3. Wrap the action
auto extraTurnAction = CustomExtraTurnAction::create(innerRotate, extraSprite);

// 4. Run the action on your main target node
auto mainSprite = Sprite::create("hero.png");
this->addChild(mainSprite);
mainSprite->runAction(extraTurnAction);
```

> **Result:**  
> - `mainSprite` will rotate 180° over 2 seconds.  
> - `extraSprite` follows the same rotation in real time.  
> - After 2 seconds, `innerRotate` completes; because we have not yet made the extra turn, it immediately restarts for the overshoot (if any) and flags `m_madeExtraTurn = true`.  
> - `extraSprite` rotates for a second time in sync.  
> - Once fully complete, `extraSprite` is reset to its original rotation (`m_originalRotation`).

---

### Example 2: Manual Stepping (e.g., for Custom Scheduler)

```cpp
// Manually drive the action step‐by‐step (e.g., in a custom scheduler loop).

auto moveInner = MoveBy::create(3.0f, Vec2(150, 0));
auto extraNode = Node::create(); // could be any Node*
extraNode->setPosition(Vec2(100, 100));
this->addChild(extraNode);

auto wrapper = CustomExtraTurnAction::create(moveInner, extraNode);
wrapper->startWithTarget(extraNode);   // Begin the action on extraNode

float deltaTime = 1.0f / 60.0f;        // simulate 60 FPS
for (int frame = 0; frame < 200; ++frame) {
    // Advance the action
    wrapper->step(deltaTime);

    // You could inspect extraNode->getPosition(), getRotation(), etc.
}
```

> **Use Case:**  
> This pattern is useful when you bypass the built‑in Cocos2d scheduler and want explicit control over each frame’s advancement.

---

## Implementation Considerations

- **Zero-Step Initialization**: The call to `m_innerAction->step(0.0f)` immediately after `startWithTarget` ensures that any internal initialization in the wrapped action occurs before applying the overshoot `diff`.
- **Overshoot Handling**: Computing `diff = elapsed - duration` preserves smooth continuity if the action finished mid-frame.
- **Idempotent Reset**: Once the extra turn is completed and reset, subsequent calls to `step` will early-return from the completion block, preventing multiple resets.
- **Performance**: Minimal branching is used; the majority of frames only execute one `step(dt)` and one rotation assignment on `m_extraNode`.

---

*Document generated to facilitate correct usage and maintenance of the custom `step` method.*

# stopDashing

```markdown
# `stopDashing`

```cpp
// Declaration (example)
class YourPlayerClass : public PlayerObject {
public:
    /// Stops the dash and, if appropriate, prepares the player for a rotation.
    void stopDashing();
};
```

---

## Overview

Stops the current dash action for the player. If the player was both dashing **and** in “ball” form at the time the dash ended, this method will additionally kick off the ball‐rotation routine at a default speed of 1.0f. Internally, it delegates the core dash‑stopping logic to the base class (`PlayerObject::stopDashing()`) and then conditionally calls `prepareForRotation(1.0f)`.

---

## Parameters

This function takes **no** parameters.

---

## Returns

- **Return Type:** `void`  
- **Description:** This method does not return a value.

---

## Exceptions / Errors

This function does not throw any exceptions. However, calling it on an uninitialized or corrupted object may lead to undefined behavior.

---

## Examples

### Example 1: Stop dashing in ball form → trigger rotation

```cpp
YourPlayerClass ballPlayer;

// Simulate that the player is currently dashing as a rolling ball
ballPlayer.m_isDashing = true;
ballPlayer.m_isBall    = true;

// This call will:
// 1. Stop the dash (via PlayerObject::stopDashing())
// 2. Call prepareForRotation(1.0f) since willRun == true
ballPlayer.stopDashing();
```

### Example 2: Stop dashing in runner form → no rotation

```cpp
YourPlayerClass runnerPlayer;

// Simulate that the player is dashing but not in ball form
runnerPlayer.m_isDashing = true;
runnerPlayer.m_isBall    = false;

// This call will only stop the dash.
// prepareForRotation is NOT invoked because m_isBall is false.
runnerPlayer.stopDashing();
```

### Example 3: Repeated calls are safe

```cpp
YourPlayerClass player;

// Even if stopDashing() is called multiple times,
// the base class logic and conditional rotation are idempotent.
player.stopDashing();
player.stopDashing();
player.stopDashing();
```

---

## Notes

- **State Flags**  
  - `m_isDashing` — Indicates whether the player is currently performing a dash.  
  - `m_isBall` — Indicates whether the player is in “ball” form (e.g., rolling).

- **Internal Workflow**  
  1. Compute `willRun = m_isDashing && m_isBall`.  
  2. Invoke `PlayerObject::stopDashing()` to clear all dash‑related state.  
  3. If `willRun` was `true`, call `prepareForRotation(1.0f)` to start the rotation routine.

- **prepareForRotation(float speed)**  
  This is typically used to initiate a continuous spin/roll animation or physics behavior at the specified speed. The default value of `1.0f` is chosen to provide a natural-looking transition from dash to roll.

- **Thread Safety**  
  This method is not inherently thread‑safe. Ensure all calls to dash‑related state changes occur on the game’s main or physics update thread, depending on your engine’s architecture.

- **Extensibility**  
  If you need different rotation speeds under certain conditions, consider overriding this method and supplying a custom parameter to `prepareForRotation()` after calling the base implementation.
```


# switchedToMode

## `switchedToMode`

### Overview
`switchedToMode` is a member function that handles logic executed when the player transitions to a new `GameObjectType`. It first keeps track of whether the object was previously a ball, then delegates to `PlayerObject::switchedToMode` for base-class handling. If the new mode represents a portal type that does not represent an interactive portal (e.g., `CubePortal` or `RobotPortal`), the function returns early. When leaving the ball form (i.e., transitioning from `BallPortal` to another form), it either triggers a configured ball spin variation action or applies a rotation animation to the player’s main node, ensuring visual continuity with the rotation effect.

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `p0` | `GameObjectType` | The target game object type to which the player is switching. Determines the specific behavior to execute based on the new mode. |

### Returns
This function does not return a value (`void`). It performs side effects on the player’s state and animations.

### Exceptions/Errors
- No explicit exceptions are thrown within this function.
- Errors may occur indirectly if:
  - `m_mainLayer` or `m_fields.self()` is `nullptr`, leading to undefined behavior when accessing or invoking their methods. Ensure these pointers are valid before switching modes.
  - The `config::get<bool>` call fails, though it typically returns the provided default (`false`).

### Examples

```cpp
// Example 1: Switch from ball form to cube portal.
// Assumes the player was previously representing the ball.
player.switchedToMode(GameObjectType::CubePortal);
// Since CubePortal represents an immediate return, no rotation animation is triggered.
```

```cpp
// Example 2: Switch from ball to robot object (non-portal case) 
// with rotation variation enabled via configuration.
config::set("player.ballrotation.variation", true);
player.switchedToMode(GameObjectType::Robot);
// If a pending spin action exists, it will be started, otherwise a standard rotation animation plays.
```

### Notes
- The function preserves whether the player was previously in a ball state through `prevBall` before invoking the base-class logic. This ensures the conditional animation only runs when leaving the ball.
- Portal types `CubePortal` and `RobotPortal` are explicitly excluded from the rotation logic because they represent transitions outside the animation requirements.
- When the configuration `player.ballrotation.variation` is enabled, the function executes the pending `m_spinAction` (if any) and clears it to prevent repeated triggers.
- When the variation is disabled, a two-stage rotation animation is executed: first a delayed, 70% rotation using `CCRotateBy`, then a short exponential ease to finish the remaining rotation, creating a smooth visual transition.
- This function assumes `m_mainLayer` and `m_fields` are properly initialized and valid. Always ensure the surrounding player object is in a consistent state before calling it.

# beginExtraAction

# `beginExtraAction`

Initializes and begins tracking an “extra” action on a given Cocos2d-x node by capturing its current rotation and resetting any prior extra‐turn state.

---

## Overview

The `beginExtraAction` method sets up the internal state needed to perform a supplemental or “extra” turn/rotation on a `cocos2d::CCNode`. It stores the target node, records its original rotation you can later restore or compare against, and resets the flag that indicates whether an extra turn has already been applied. This is typically called just before animating or adjusting the node’s rotation beyond its normal behavior.

---

## Declaration

```cpp
void beginExtraAction(cocos2d::CCNode* node);
```

---

## Parameters

| Name | Type                     | Description                                                                                 |
|------|--------------------------|---------------------------------------------------------------------------------------------|
| node | `cocos2d::CCNode*`       | Pointer to the Cocos2d-x node on which the extra action (turn/rotation) will be applied.   |

---

## Returns

| Return Type | Description                    |
|-------------|--------------------------------|
| `void`      | This method does not return a value. |

---

## Exceptions / Errors

- **Undefined Behavior**:  
  - Passing a null pointer (`node == nullptr`) will lead to undefined behavior when attempting to query or store its rotation.  
  - No internal exception handling is performed. Caller should ensure `node` is valid.

---

## Examples

Below are two practical examples demonstrating how to use `beginExtraAction` in a typical Cocos2d-x workflow.

### Example 1: Preparing a Sprite for an Extra Rotation

```cpp
#include "cocos2d.h"
#include "YourExtraActionController.h"  // hypothetical controller header

using namespace cocos2d;

void MyScene::onSomeEvent() {
    // Assume _controller is a member of MyScene managing extra actions
    CCSprite* mySprite = CCSprite::create("character.png");
    this->addChild(mySprite);

    // Position the sprite somewhere in the scene
    mySprite->setPosition(Vec2(100, 100));

    // Begin tracking extra rotation on the sprite
    _controller.beginExtraAction(mySprite);

    // Later on, you might call _controller.performExtraRotation(...) or similar.
}
```

### Example 2: Resetting Extra-Action State on a Menu Item

```cpp
#include "cocos2d.h"
#include "ExtraActionHandler.h"

using namespace cocos2d;

void MenuLayer::onMenuItemSelected(Ref* sender) {
    MenuItem* item = static_cast<MenuItem*>(sender);

    // Before we animate the menu item for a special effect, prepare it:
    _extraHandler.beginExtraAction(item);

    // Now, apply a quick ‘wiggle’ rotation as an extra effect
    float wiggleAngle = (CCRANDOM_0_1() - 0.5f) * 20.0f;  // Random ±10 degrees
    item->runAction(RotateBy::create(0.2f, wiggleAngle));
}
```

---

## Notes

- **Member Variables Affected**  
  The method writes to the following private member variables (naming may vary depending on your class):
  ```cpp
  cocos2d::CCNode* m_extraNode;
  float            m_originalRotation;
  bool             m_madeExtraTurn;
  ```
- **Subsequent Usage**  
  - `m_originalRotation` holds the node’s rotation at the moment `beginExtraAction` was called. You can use this to restore the node to its exact original orientation or calculate deltas.  
  - `m_madeExtraTurn` is reset to `false`, signaling that no extra turn has been applied yet. Methods that perform the actual extra rotation should set this flag to `true` once complete.
- **Thread Safety**  
  This method is **not** thread-safe. Call it from the main (Cocos2d-x) rendering/logic thread.
- **Chaining**  
  Because it returns `void`, you cannot chain this call directly with other methods; simply call it as a standalone setup step.

---

*End of documentation for `beginExtraAction`.*

# create

# `BallRotationAction::create`

```cpp
static BallRotationAction* create(cocos2d::CCActionInterval* action) {
    auto ret = new BallRotationAction();
    ret->m_innerAction = action;
    action->retain();
    ret->autorelease();
    return ret;
}
```

---

## Overview

`BallRotationAction::create` is a static factory method that instantiates and returns an autoreleased `BallRotationAction` object. It wraps a user‐provided `cocos2d::CCActionInterval` (the “inner action”) to drive the core timing or sequencing logic, while augmenting it with custom ball‑rotation behavior.

---

## Parameters

| Name     | Type                             | Description                                                                                                 |
|----------|----------------------------------|-------------------------------------------------------------------------------------------------------------|
| `action` | `cocos2d::CCActionInterval*`     | Pointer to an existing Cocos2d-x interval action (e.g., `CCRotateBy`, `CCSequence`, etc.) that dictates the duration and timing. |

---

## Returns

**Type:** `BallRotationAction*`  
**Description:**  
An autoreleased instance of `BallRotationAction` that wraps the provided `action`. The returned pointer has been scheduled for release at the end of the current autorelease pool cycle.

---

## Exceptions / Errors

- This method does **not** perform null checks on the `action` parameter.  
- **Undefined Behavior** will occur if you pass `nullptr`. It is the caller’s responsibility to ensure `action` is a valid pointer to a properly initialized `CCActionInterval` instance.
- No C++ exceptions are thrown by this method.

---

## Usage Examples

### Example 1: Simple Rotation

Rotate a sprite by 360° over 2 seconds, while applying the custom ball‑rotation effect.

```cpp
using namespace cocos2d;

// Create an underlying rotate‑by action (2 seconds, 360 degrees)
auto rotateBy360 = CCRotateBy::create(2.0f, 360);

// Wrap it in BallRotationAction
auto ballRotation = BallRotationAction::create(rotateBy360);

// Run the action on your sprite
mySprite->runAction(ballRotation);
```

### Example 2: Repeating and Sequencing

Sequence a slowdown, pause, and speed‑up rotation, then repeat forever, all with ball‑rotation behavior.

```cpp
using namespace cocos2d;

// Slow down rotation (1s), pause (0.5s), speed up (1s)
auto slowRotate = CCRotateBy::create(1.0f, 90);
auto pause     = CCDelayTime::create(0.5f);
auto fastRotate= CCRotateBy::create(1.0f, 270);

// Build a sequence
auto sequence = CCSequence::create(slowRotate, pause, fastRotate, nullptr);

// Wrap in BallRotationAction
auto repeatingBallRotation = BallRotationAction::create(sequence);

// Repeat indefinitely
auto foreverRotation = CCRepeatForever::create(repeatingBallRotation);

// Run the composite action on your ball node
ballNode->runAction(foreverRotation);
```

---

## Notes

- **Reference Counting**  
  - The provided `action` is retained (`action->retain()`) to ensure it remains valid for the lifetime of the `BallRotationAction`.  
  - The resulting `BallRotationAction` object is scheduled for autorelease (`ret->autorelease()`).
- **Ownership**  
  - Do **not** manually delete or release the returned pointer. It will be cleaned up by Cocos2d-x’s autorelease pool.
- **Implementation Detail**  
  - Internally, `m_innerAction` is the sole driver of the action’s timing/progress. `BallRotationAction` augments it by applying a custom rotation effect (e.g., simulating a rolling ball).
- **Thread Safety**  
  - As with all Cocos2d-x actions, this code is **not** thread-safe and must be called from the main (render) thread.

---

*End of `BallRotationAction::create` documentation.*

# isDone

# `isDone`

> **Signature**  
> `bool isDone() override;`

---

## Overview

The `isDone` method determines whether the current action has fully completed. It is an override of a virtual interface method (commonly found in action/task frameworks) and combines the completion status of an “inner” action with the validity of an auxiliary resource (the extra node). In other words, this action only reports “done” when:

1. The wrapped (inner) action itself has finished.
2. The associated extra node/resource is still present (i.e., non-null or valid).

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description    |
|:----:|:----:|:--------------:|
| —    | —    | None.          |

---

## Returns

| Type  | Description                                                                                 |
|:-----:|:-------------------------------------------------------------------------------------------:|
| `bool`| `true` if **both** the inner action is done **and** the extra node is valid (non-null). Otherwise, `false`. |

---

## Exceptions / Errors

- **No C++ exceptions are thrown** by this method directly.
- **Undefined Behavior Warning**: If `m_innerAction` is a null pointer, dereferencing it to call `isDone()` will lead to undefined behavior. Ensure that the object was properly constructed or assigned before use.

---

## Examples

Below are two practical scenarios illustrating how `isDone()` might be used in an action‐based system.

---

### Example 1: Polling an Action in a Game Loop

In this example, we have a `MoveAction` (inner action) that moves a character along a path. We wrap it in an `ExtraNodeAction`, which additionally requires the target node (e.g., a waypoint) to still exist.

```cpp
// Assume MoveAction is a subclass of Action with its own isDone() implementation.
auto moveAction     = std::make_shared<MoveAction>(character, path);
auto extraNode      = scene->findNode("Waypoint_42");
auto compositeAction = std::make_shared<ExtraNodeAction>(moveAction, extraNode);

// Main loop
while (!compositeAction->isDone()) {
    scheduler.update();  // Advances all active actions
    renderer.renderFrame();
}

// Once here, the character has reached the waypoint AND the waypoint node still exists.
std::cout << "Movement complete and waypoint still valid.\n";
```

---

### Example 2: Cancelling an Animation When the UI Element Is Destroyed

Here, we animate a UI panel fade-out over two seconds. If the panel is removed from the UI hierarchy midway, `isDone()` will immediately return `false` (since the extra node is null), causing the entire action to be considered “not done” (or forcibly stopped by the scheduler).

```cpp
// FadeOutAction: custom action that fades opacity from 1.0 → 0.0 in `duration` seconds.
auto fadeOut = std::make_shared<FadeOutAction>(uiPanel, 2.0f);
auto wrapped = std::make_shared<ExtraNodeAction>(fadeOut, uiPanel);

scheduler.addAction(wrapped);

// Somewhere else in the code, the panel gets destroyed:
uiManager.removePanel(uiPanel); // uiPanel pointer now invalid

// Next update cycle:
scheduler.update();
if (!wrapped->isDone()) {
    // Detect that the panel was destroyed—stop or clean up the action
    scheduler.cancelAction(wrapped);
    std::cout << "Animation cancelled: UI panel no longer exists.\n";
}
```

---

## Notes

- **Design Pattern**: This method is typically part of the _Decorator_ or _Composite_ pattern for actions/tasks, where one action wraps another and modifies its behavior.
- **Pointer Validity**: `m_extraNode` is checked in a boolean context. It must be a pointer-like type (raw or `shared_ptr`) that evaluates to `true` only if the resource is still valid.
- **Thread Safety**: If your action system is multi‐threaded, ensure that access to `m_innerAction` and `m_extraNode` is properly synchronized.
- **Override Behavior**: Being an `override`, it replaces or extends the behavior of a base‐class `isDone()`. Always call the base or inner implementation to maintain the original semantics.
- **Performance**: The check is a single boolean AND and pointer‐validity test—minimal overhead suitable for per‐frame/game‐loop polling.

---

*End of documentation for `isDone`.*


# step

# `step`

Advances the wrapped (inner) action by a time step, handles a one‑time “extra turn” logic for both the primary target and an optional secondary node, and ensures seamless continuation of the inner action if an extra rotation is required.

---

## Overview

This `step` method is typically part of a custom Cocos2d-x (or similar) action that wraps another action (`m_innerAction`) and, upon completion of that inner action’s normal duration, optionally gives one extra revolution (“extra turn”) either on the target or on an auxiliary node (`m_extraNode`). It:

1. Advances the inner action by the delta time `dt`.
2. Detects when the inner action has completed.
3. If an extra turn has not yet been applied and an extra node is specified, restarts the inner action seamlessly to cover the overshoot time and marks that the extra turn has been applied.
4. If the extra turn has already been applied to the extra node, restores that node’s original rotation and exits early.
5. On every frame, synchronizes the extra node’s rotation to match the primary target’s rotation (unless the extra turn has been finalized).

---

## Signature

```cpp
void step(float dt) override;
```

---

## Parameters

| Name | Type    | Description                                                                                         |
|------|---------|-----------------------------------------------------------------------------------------------------|
| dt   | `float` | The delta time (in seconds) since the last frame. This value is usually provided by the engine’s scheduler. |

---

## Return Value

This function returns nothing (`void`). It performs in-place updates on the action’s state and on one or two nodes.

---

## Exceptions / Errors

- **None thrown.**  
- **Preconditions**:  
  - `m_innerAction` must be non-null and already initialized (via `startWithTarget()`).  
  - `m_pTarget` (the primary node target) must be valid.  
  - If an extra turn on a second node is desired, `m_extraNode` should be set before stepping.  
- Misuse (e.g. calling `step` without first calling `startWithTarget`) may lead to undefined behavior or crashes.

---

## Member Variables (Context)

> *Note: These members are shown for context; they are assumed to be declared and managed elsewhere in the class.*

```cpp
ActionInterval* m_innerAction;  // The wrapped action (e.g. a rotation or move action)
Node*           m_pTarget;      // The primary node the action is applied to
Node*           m_extraNode;    // Optional secondary node for the extra turn
bool            m_madeExtraTurn; // Flag: whether the extra turn has already been applied
float           m_originalRotation; // The rotation value of m_extraNode before the extra turn
```

---

## Detailed Behavior

1. **Advance Inner Action**  
   Calls `m_innerAction->step(dt)` to update the primary target (and update its elapsed time).

2. **Check for Completion**  
   When `m_innerAction->isDone()` becomes `true`, there are two subcases:

   - **Extra Node Turn Completed**  
     If `m_extraNode` is set *and* `m_madeExtraTurn` is already `true`, the extra rotation phase is finished. The original rotation of the extra node is restored (`m_extraNode->setRotation(m_originalRotation)`), and the method returns immediately.

   - **Extra Turn Not Yet Applied**  
     If `m_madeExtraTurn` is `false`, it restarts `m_innerAction` to cover any overshoot time (`diff = elapsed ‑ duration`).  
     ```cpp
     float diff = m_innerAction->getElapsed() - m_innerAction->getDuration();
     m_innerAction->startWithTarget(m_pTarget);
     m_innerAction->step(0.0f);  // reset to initial state
     m_innerAction->step(diff);  // consume the leftover time
     m_madeExtraTurn = (m_extraNode != nullptr);
     ```
     This logic seamlessly continues the rotation (or other effect) so that the target appears to spin one extra full cycle.

3. **Sync Extra Node Rotation**  
   If `m_extraNode` is set (and we haven’t early‑exited above), synchronizes its rotation to match the primary target’s current rotation:
   ```cpp
   m_extraNode->setRotation(m_pTarget->getRotation());
   ```

---

## Usage Examples

### Example 1: One Extra Spin on a Sprite

```cpp
// Assume ExtraTurnAction is the custom wrapper class providing step(dt).
auto innerRotate = RotateBy::create(2.0f, 360.0f); // 2 seconds for one full turn
auto extraTurn = ExtraTurnAction::create(innerRotate);

// Primary target: a sprite that will rotate normally
sprite->runAction(extraTurn);

// Secondary target: we also want a second node to spin one extra time
extraTurn->setExtraNode(secondarySprite);
extraTurn->setOriginalRotation(secondarySprite->getRotation());
```

**Explanation:**  
- `sprite` spins for 2 seconds (360°).  
- When `innerRotate` finishes, `extraTurn` restarts it immediately (for the overshoot time) to give `secondarySprite` one additional spin.  
- After the extra spin, `secondarySprite` returns to its original rotation.

---

### Example 2: Sequencing with a Delay

```cpp
auto innerRotate = RotateBy::create(1.0f, 180.0f); // half turn in 1 second
auto extraTurn = ExtraTurnAction::create(innerRotate);

// Attach to a node and an extra node
extraTurn->setExtraNode(glowRing);
extraTurn->setOriginalRotation(glowRing->getRotation());

// Build a sequence: rotate + delay + fade out
auto sequence = Sequence::create(
    extraTurn,
    DelayTime::create(0.5f),
    FadeOut::create(0.3f),
    nullptr
);

mainNode->runAction(sequence);
```

**Explanation:**  
1. `mainNode` spins 180° in 1 second.  
2. Immediately upon completion, `glowRing` (extra node) picks up that rotation and does one extra cycle.  
3. After the extra cycle, `glowRing` returns to its original orientation.  
4. The sequence then waits 0.5 seconds and fades out `mainNode`.

---

## Notes

- **Statefulness**: The boolean `m_madeExtraTurn` ensures that the inner action is only restarted once for an extra spin.  
- **Time Overshoot**: We calculate `diff` as (`elapsed` – `duration`) to handle the exact leftover time in the same frame—this guarantees a seamless animation.  
- **Early Exit**: After restoring the original rotation on the extra node (when the extra turn is fully done), the method returns immediately to prevent further changes that frame.  
- **Synchronization**: Constantly setting `m_extraNode`’s rotation to match `m_pTarget` ensures it visually follows along during both the initial and extra turns, until the extra turn is finalized.  
- **No Exceptions**: This routine does not throw; it assumes valid member initialization (`startWithTarget` must be called before `step`).  

---

### See Also

- `ActionInterval::step(float dt)`
- `ActionInterval::isDone()`
- `RotateBy` (or your engine’s standard rotation action)
- `Sequence`, `DelayTime`, `FadeOut` (for combining actions)