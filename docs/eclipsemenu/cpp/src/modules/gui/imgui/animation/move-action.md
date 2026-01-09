# create

# `MoveAction::create`

## Overview
`MoveAction::create` is a factory method that constructs and initializes a `MoveAction` instance which represents an interpolated movement from a starting position to a target position over a specified duration. It configures the action with an easing function to determine how the movement progresses over time and prepares the action’s internal state for execution.

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `duration` | `double` | Total time, in seconds, the movement should take from start to finish. |
| `vector` | `ImVec2*` | Pointer to the current position vector that will be modified by the action. This vector is used as the starting point for the movement. |
| `target` | `ImVec2` | Target destination position which the `MoveAction` interpolates toward. |
| `easing` | `EasingFunction` | Function that defines the easing curve applied during interpolation, affecting the progression of the movement over time. |

## Returns
- `std::unique_ptr<MoveAction>` – A `std::unique_ptr` managing the newly created `MoveAction`. The returned object is initialized with the provided duration, start/target positions, delta, easing function, and zeroed elapsed time.

## Exceptions / Errors
- The method does not throw exceptions directly; however, callers should ensure `vector` is a valid pointer. Passing a null or dangling pointer leads to undefined behavior when reading or updating the start position.

## Examples

```cpp
// Move an object from its current position to (400, 300) over 2 seconds with linear easing.
ImVec2 currentPosition = {100.0f, 100.0f};
auto moveAction = MoveAction::create(2.0, &currentPosition, ImVec2{400.0f, 300.0f}, Easing::linear);
```

```cpp
// Animate a GUI element to a new position with ease-in-out easing.
ImVec2 guiElementPos = {50.0f, 50.0f};
ImVec2 targetPos = {250.0f, 150.0f};
auto easeInOutMove = MoveAction::create(1.2, &guiElementPos, targetPos, Easing::easeInOutQuad);
```

## Notes
- The method stores a pointer to the mutable `ImVec2` vector (`m_target`), allowing the action to update the original vector as the animation progresses.
- `m_start` captures the initial position immediately, and `m_delta` represents the overall displacement used for interpolation.
- `m_totalTime` starts at zero; the action is responsible for incrementing this value as it runs to track progress against `m_duration`.
- The returned `std::unique_ptr` ensures single ownership, preventing accidental copying of the action and making memory management predictable.
- It is the caller’s responsibility to ensure the provided `vector` remains valid for the lifetime of the generated `MoveAction`.

# getProgress

# `MoveAction::getProgress`

Retrieves the normalized progress of a `MoveAction` based on its current elapsed time and total duration, then applies the configured easing function.

---

## Overview

The `getProgress` method computes how far along the action is (from 0.0 to 1.0) by dividing the elapsed time by the total duration and then passing this normalized time value through an easing function. This allows for smooth, non-linear interpolation (e.g., ease‑in, ease‑out, bounce) when animating or moving objects.

---

## Signature

```cpp
double MoveAction::getProgress();
```

---

## Parameters

This function does **not** take any parameters.

---

## Returns

| Type   | Description                                                                                  |
| ------ | -------------------------------------------------------------------------------------------- |
| `double` | The eased, normalized progress of the action. Typically in the range **[0.0, 1.0]**, but can fall outside this range if `m_totalTime` exceeds `m_duration` or if your easing function is non‑clamping. |

---

## Exceptions / Errors

- **Division by zero**:  
  If `m_duration` is zero, the expression `m_totalTime / m_duration` will lead to undefined behavior (infinite or NaN).  
  - **Recommendation**: Ensure `m_duration > 0.0` before invoking `getProgress()`, or add a guard in your code:
    ```cpp
    assert(m_duration > 0.0 && "MoveAction duration must be greater than zero.");
    ```

---

## Examples

### Example 1: Linear Easing

```cpp
#include <iostream>
#include <functional>

class MoveAction {
public:
    // Members for illustration
    double m_totalTime   = 0.0;
    double m_duration    = 1.0;
    std::function<double(double)> m_easing = [](double t) { return t; };

    double getProgress() {
        return m_easing(m_totalTime / m_duration);
    }

    // Helpers to drive the example
    void setDuration(double d)              { m_duration = d; }
    void setElapsedTime(double elapsed)      { m_totalTime = elapsed; }
    void setEasingFunction(std::function<double(double)> fn) { m_easing = fn; }
};

int main() {
    MoveAction action;
    action.setDuration(2.0);          // 2 seconds total
    action.setElapsedTime(0.5);       // 0.5 seconds have passed
    // Default easing is linear: f(t) = t
    double progress = action.getProgress(); // 0.5 / 2.0 = 0.25
    std::cout << "Linear progress: " << progress << std::endl; // Outputs: 0.25
    return 0;
}
```

### Example 2: Ease‑In Quadratic

```cpp
#include <iostream>
#include <functional>

int main() {
    MoveAction action;
    action.setDuration(3.0);          // 3 seconds total
    action.setElapsedTime(1.5);       // 1.5 seconds have passed

    // Ease-in quadratic: f(t) = t^2
    action.setEasingFunction([](double t) {
        // Optionally clamp t between 0 and 1
        if (t < 0.0) t = 0.0;
        if (t > 1.0) t = 1.0;
        return t * t;
    });

    double easedProgress = action.getProgress();  
    // Raw normalized t = 1.5 / 3.0 = 0.5; eased = 0.5^2 = 0.25
    std::cout << "Ease‑In Quadratic progress: " << easedProgress << std::endl; // 0.25
    return 0;
}
```

---

## Notes

1. **Normalization**  
   - The raw progress value before easing is simply `m_totalTime / m_duration`.
   - If `m_totalTime` > `m_duration`, you may get values >1.0; if `m_totalTime` < 0, values <0.0.

2. **Clamping**  
   - Depending on your easing function, you might want to clamp the input `t` to `[0.0, 1.0]` or clamp the output to the same range.
   - Some easing functions (bounce, elastic) may deliberately overshoot beyond 1.0 for a “bounce-back” effect.

3. **Const‑correctness**  
   - Consider marking `getProgress` as a `const` method if it does not modify any member variables:
     ```cpp
     double getProgress() const { /* ... */ }
     ```

4. **Thread Safety**  
   - If `m_totalTime`, `m_duration`, or `m_easing` can be modified from another thread, guard access appropriately (e.g., with a mutex) or make snapshot copies before computing.

5. **Performance**  
   - The method performs a division and one function call to the easing functor. In a tight animation loop, you may want to inline or optimize your easing lambdas for minimal overhead.

---

*End of documentation for `MoveAction::getProgress`.*

# isFinished

# `MoveAction::isFinished`

---

## Overview

The `isFinished` method determines whether the `MoveAction` has completed its intended duration. It compares the accumulated elapsed time (`m_totalTime`) against the target duration (`m_duration`) and returns `true` once the action’s total run time meets or exceeds its configured duration.

---

## Signature

```cpp
bool MoveAction::isFinished() const;
```

---

## Parameters

This method takes **no** external parameters. It operates on the internal member variables of the `MoveAction` instance:

| Member Variable | Type    | Description                                                  |
| --------------- | ------- | ------------------------------------------------------------ |
| `m_totalTime`   | `float` | The amount of time (in seconds) that has elapsed since the action started. |
| `m_duration`    | `float` | The total desired duration (in seconds) for the action.      |

---

## Returns

| Return Type | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| `bool`      | `true` if `m_totalTime` is greater than or equal to `m_duration` (action is finished); otherwise `false`. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions and will not produce any runtime errors under normal circumstances. It performs a simple comparison of two floating‑point member variables.

---

## Examples

Below are two usage scenarios illustrating how `isFinished` might be used in a typical update loop or animation controller.

### Example 1: Game Loop Polling

```cpp
// Assume MoveAction moves an object from point A to point B over 5 seconds.
MoveAction action(5.0f);

while (!action.isFinished()) {
    float deltaTime = getDeltaTime();     // e.g., time since last frame
    action.update(deltaTime);             // increments m_totalTime internally
    action.applyTransform();              // moves object according to progress
}

// At this point, the action has run its full duration.
std::cout << "Movement complete!" << std::endl;
```

### Example 2: Animation Manager

```cpp
// Create multiple actions with different durations
std::vector<std::unique_ptr<MoveAction>> actions;
actions.emplace_back(std::make_unique<MoveAction>(2.0f));  // 2-second move
actions.emplace_back(std::make_unique<MoveAction>(4.5f));  // 4.5-second move

// Main update tick
void AnimationManager::tick(float deltaTime) {
    for (auto& act : actions) {
        act->update(deltaTime);

        if (act->isFinished()) {
            act->finalize();  // perform any clean-up or next-step logic
        }
    }

    // Optionally remove finished actions
    actions.erase(
        std::remove_if(actions.begin(), actions.end(),
                       [](auto& a){ return a->isFinished(); }),
        actions.end());
}
```

---

## Notes

- **Const‑Correctness**  
  `isFinished` is marked `const`, guaranteeing that calling it does not modify any member variables.

- **Edge Case (Overshoot)**  
  Using `>=` ensures that slight overshoots due to frame‑time rounding errors still count as “finished” rather than requiring an exact match.

- **No Side Effects**  
  This method does not mutate state (other than through the `const`-cast guarantees), making it safe to call repeatedly without altering the action’s progress.

- **Precision Considerations**  
  If extremely precise timing is critical, consider potential floating-point rounding issues when comparing `m_totalTime` and `m_duration`. In such cases, a small epsilon tolerance may be introduced externally:

  ```cpp
  constexpr float EPSILON = 1e-4f;
  if (action.isFinished() || action.getElapsedTime() + EPSILON >= action.getDuration()) {
      // handle completion
  }
  ```

---

*End of documentation for `MoveAction::isFinished`.*


# update

# `MoveAction::update`

---

## Overview

Advances the movement action by a given time step, interpolating the target object’s position from a start point to an end point over the configured duration. The method handles special cases such as zero-duration moves (instant jump to the end position) and gracefully stops updating once the action has finished. Internally, it applies an easing function to produce non‑linear motion (e.g., ease‑in/ease‑out) and updates the target’s `x` and `y` coordinates accordingly.

---

## Signature

```cpp
void MoveAction::update(double deltaTime);
```

---

## Parameters

| Parameter    | Type   | Description                                                           |
|:-------------|:-------|:----------------------------------------------------------------------|
| `deltaTime`  | double | Time (in seconds) elapsed since the last call to `update`.            |

---

## Return Value

This method returns **void**. All effects are applied by mutating the internal state of the action and the target’s position.

---

## Exceptions / Errors

- **No exceptions** are thrown by this function under normal circumstances.
- **Preconditions** (caller must ensure):
  - `m_target` is a valid, non-null pointer to an object with writable `x` and `y` members (e.g., `ImVec2` or a similar struct).
  - `m_easing` is a valid callable that accepts a `double` in the range \[0,1\] and returns a `float`.
- If the above preconditions are violated, undefined behavior (e.g., access violation) may occur.

---

## Detailed Behavior

1. **Zero‑Duration Shortcut**  
   If `m_duration` is zero, the target immediately snaps to the end position (`m_end`) and the method returns.

2. **Early Exit if Already Finished**  
   If the action has already completed (checked via `isFinished()`), no further updates or position changes occur.

3. **Accumulate Elapsed Time**  
   Increases the internal timer (`m_totalTime`) by `deltaTime`.

4. **Final Clamp at Completion**  
   After accumulating time, if the action is now finished, the target is snapped exactly to `m_end` to avoid any rounding/overshoot artifacts.

5. **Interpolation with Easing**  
   Otherwise:
   - Computes the normalized time factor:  
     ```cpp
     double t = m_totalTime / m_duration;
     ```
   - Passes `t` through the easing function (`m_easing`) to get a eased progress value in \[0,1\].
   - Scales the delta vector (`m_delta = m_end - m_start`) by the eased progress.
   - Updates the target’s current position:
     ```cpp
     m_target->x = m_start.x + (m_delta.x * eased);
     m_target->y = m_start.y + (m_delta.y * eased);
     ```

---

## Examples

### Example 1: Basic Game Loop

```cpp
// Create a MoveAction that moves an object over 3 seconds.
ImVec2 startPos{ 0.0f, 0.0f };
ImVec2 endPos{ 100.0f, 50.0f };
auto easingFunc = Easing::QuadraticEaseInOut;  // user-defined easing
MoveAction moveAction(startPos, endPos, 3.0, /*target=*/&gameObject.position, easingFunc);

while (!moveAction.isFinished()) {
    double deltaTime = getFrameDeltaTime();  // e.g., time since last frame in seconds
    moveAction.update(deltaTime);
    render();  // redraw scene with updated gameObject.position
}
std::cout << "Movement completed!\n";
```

### Example 2: Animation Manager with Multiple Actions

```cpp
class AnimationManager {
public:
    void addAction(std::unique_ptr<MoveAction> action) {
        m_actions.push_back(std::move(action));
    }

    void tick(double deltaTime) {
        for (auto& action : m_actions) {
            action->update(deltaTime);
        }
        // Remove finished actions
        m_actions.erase(
            std::remove_if(m_actions.begin(), m_actions.end(),
                           [](const auto& a){ return a->isFinished(); }),
            m_actions.end());
    }

private:
    std::vector<std::unique_ptr<MoveAction>> m_actions;
};

// Usage
AnimationManager mgr;
mgr.addAction(std::make_unique<MoveAction>(
    ImVec2{10,20}, ImVec2{200,150}, 2.5, &sprite.position,
    Easing::CubicEaseOut));

// In your main loop:
while (running) {
    double dt = getDeltaTime();
    mgr.tick(dt);
    drawScene();
}
```

---

## Notes

- **Zero-Duration Handling**: The immediate jump in the `m_duration == 0` case avoids division by zero and guarantees that even “instant” moves place the target exactly at the end position.
- **Idempotent After Completion**: Once `isFinished()` returns `true`, further calls to `update` become no‑ops (they neither alter the position nor the internal timer).
- **Floating-Point Precision**: Small floating‑point rounding errors can occur when `m_totalTime` slightly exceeds `m_duration`. The final clamp (snapping to `m_end`) ensures exact placement.
- **Easing Function Range**: The easing function should map `[0.0, 1.0]` → `[0.0, 1.0]`. Values outside that range may cause unintended overshoot or undershoot.
- **Thread Safety**: This method is **not** thread-safe. If multiple threads may update the same `MoveAction` instance, external synchronization is required.
- **Performance**: This update loop is lightweight (one conditional branch and a couple of arithmetic operations per frame). It is suitable for per-frame animation even in scenarios with hundreds of simultaneous actions.