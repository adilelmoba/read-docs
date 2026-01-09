# onModify

# `onModify`

> **Status:** Experimental hook callback  
> **Defined In:** Hooking layer for Cocos2d-x touch dispatcher instrumentation

---

## Overview

`onModify` is a static callback used by the hooking/instrumentation framework to adjust the execution priority of the Cocos2d-x touch‐handling routine `cocos2d::CCTouchDispatcher::touches`. When the hook system triggers an “on modify” event for this particular hook, `onModify` will ensure that `touches` is assigned the **highest (first) priority** so that touch events are processed before any other hooked callbacks or custom logic.

---

## Function Signature

```cpp
static void onModify(auto& self);
```

---

## Parameters

| Name   | Type   | Description                                                                 |
| :----- | :----- | :-------------------------------------------------------------------------- |
| `self` | `auto&` | Reference to the hook‐builder or instrumentation context for this callback. |

> **Remarks on `self`:**  
> In most hooking frameworks, this `self` object (often of type `HookContext`, `HookBuilder`, or similar) carries metadata about the hook being registered or modified. It provides access to underlying hook registration APIs, e.g., setting priority levels, enabling/disabling the hook, or inspecting the target function signature.

---

## Return Value

This function does not return a value; its signature is `void`. All behavior is driven via the `FIRST_PRIORITY` macro applied to the target method.

---

## Errors & Exceptions

- **Macro Assertions:**  
  - The `FIRST_PRIORITY` macro may internally assert or throw if the provided target name is invalid or if the hooking framework is not initialized.
- **Invalid Context:**  
  - If `self` is not a valid hook‐builder context (e.g., the hook registration has already been finalized), calling `onModify` may trigger undefined behavior.
- **Thread Safety:**  
  - Modifying hook priorities at runtime should be done during initialization or in a controlled phase. Concurrent calls to modify hooks without external synchronization may lead to data races.

---

## Usage Examples

Below are two practical examples demonstrating how to wire up `onModify` when hooking into Cocos2d-x’s touch dispatcher.

---

### Example 1: Registering a Hook with a Named Callback

```cpp
#include "HookFramework.h"      // Your hooking framework
#include "CCTouchDispatcher.h"   // Cocos2d-x header

// Forward declaration of onModify
static void onModify(auto& self);

// Define the hook for CCTouchDispatcher::touches
HookFramework::createHook("cocos2d::CCTouchDispatcher::touches")
    .withSignature<void(cocos2d::CCTouchDispatcher*, cocos2d::CCSet*, cocos2d::CCEvent*)>()
    .onBefore([](auto& ctx){
        // (Optional) Pre-touch logic here...
    })
    .onModify(onModify)          // Ensure we get first priority
    .install();
```

---

### Example 2: Inline Lambda Version

```cpp
#include "HookFramework.h"
#include "CCTouchDispatcher.h"

// Directly inline the priority change without a separate function
HookFramework::createHook("cocos2d::CCTouchDispatcher::touches")
    .withSignature<void(cocos2d::CCTouchDispatcher*, cocos2d::CCSet*, cocos2d::CCEvent*)>()
    .onModify([](auto& hookCtx){
        // Assign the highest priority so this hook runs before all others
        FIRST_PRIORITY("cocos2d::CCTouchDispatcher::touches");
    })
    .install();
```

---

## Notes & Implementation Details

- **FIRST_PRIORITY Macro**  
  This macro is provided by the hooking framework. Internally, it sets the hook’s ordering metadata so that the specified function (`"cocos2d::CCTouchDispatcher::touches"`) is dispatched before any lower‐priority hooks or user logic.

- **Hook Lifecycle**  
  1. **Creation** – You declare the hook target and its signature.  
  2. **Modification Phase** – The framework invokes your `onModify` callback to allow priority changes, conditional enabling/disabling, etc.  
  3. **Installation** – The hook is finalized and begins intercepting calls.

- **Use Cases**  
  - **Quick Touch Intercepts:** In gameplay code where you must intercept raw touch events before UI systems or custom gesture recognizers execute.  
  - **Conflict Resolution:** When multiple plugins or modules hook the same function, `onModify` allows explicitly ordering them to avoid race-conditions or unintended side effects.

- **Thread Safety**  
  Typically, all hook registration (including `onModify`) should occur during your application’s startup or initialization phase on the main thread. Avoid dynamic priority changes at runtime unless you synchronize externally.

---

**Author:** Expert Software Engineering Team  
**Last Updated:** 2023‑10‑05  

# touches

```markdown
# `touches`

## Overview
`touches` is an override/helper method responsible for intercepting touch events dispatched through Cocos2d-x’s touch dispatcher. For left mouse button interactions, it maps touch begin and end events to virtual key events (`MouseLeft`) via a centralized `Manager`. After handling the key mapping, it forwards the touch information to the default Cocos2d-x touch dispatcher for normal processing.

## Parameters
| Name      | Type                           | Description |
|-----------|--------------------------------|-------------|
| `touches`  | `cocos2d::CCSet*`              | A set of touch objects associated with the current event. May be `nullptr` if no touches are available. |
| `event`    | `cocos2d::CCEvent*`            | The touch event being dispatched. Provides additional context for the touch lifecycle. |
| `type`     | `unsigned int`                 | The touch event type (e.g., `cocos2d::CCTOUCHBEGAN`, `cocos2d::CCTOUCHENDED`, etc.). Used to determine whether to register a key press or release. |

## Returns
- **Type**: `void`
- **Description**: No return value. The method may early-exit after forwarding the event to the base dispatcher.

## Exceptions/Errors
- **None**: The method performs null checks and delegates handling to `CCTouchDispatcher`; it does not throw exceptions or produce errors on its own.

## Examples

### Example 1: Integrating with a Custom Layer
```cpp
class InputLayer : public cocos2d::CCLayer {
public:
    bool init() override {
        this->setTouchEnabled(true);
        return true;
    }

    void touches(cocos2d::CCSet* touches, cocos2d::CCEvent* event, unsigned int type) override {
        CustomDispatcher::touches(touches, event, type);
    }
};
```
*When the layer receives touch input, `CustomDispatcher::touches` forwards it, updating the virtual key handling for left mouse events.*

### Example 2: Tracking Mouse Interaction in Gameplay
```cpp
void GameplayScene::touches(cocos2d::CCSet* touches, cocos2d::CCEvent* event, unsigned int type) {
    scoreManager->updateTouchState(touches);
    InputProcessor::touches(touches, event, type);  // Ensures MouseLeft is tracked.
}
```
*This ensures that while gameplay logic responds to touches, the centralized input manager still records mouse left button presses and releases.*

## Notes
- The method immediately forwards `nullptr` or empty touch sets to `CCTouchDispatcher::touches` to avoid dereferencing invalid pointers.
- It assumes the first touch object in the set represents the relevant input; only the first touch is used for key mapping.
- It maps only `CCTOUCHBEGAN` and `CCTOUCHENDED` event types to `MouseLeft` key actions; other types are ignored for key registration.
- After intercepting the necessary input, it always calls `cocos2d::CCTouchDispatcher::touches` to ensure the normal event propagation chain remains intact.
```