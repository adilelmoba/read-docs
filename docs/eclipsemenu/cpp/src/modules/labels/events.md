# dequeueEvent

# `EventManager::dequeueEvent`
---
```cpp
void EventManager::dequeueEvent(LabelEvent const& event,
                                LabelSettings const* label);
```

## Overview
`dequeueEvent` attempts to gracefully end and remove a previously enqueued event from the `EventManager`.  
Given a label context (`LabelSettings`) and an event descriptor (`LabelEvent`), it looks up the live event instance, calls its `end()` method, and—if the event has indeed ended—removes it from the manager’s internal queue.

---

## Parameters

| Name    | Type                         | Description                                                                                      |
|:-------:|:-----------------------------|:-------------------------------------------------------------------------------------------------|
| `event` | `LabelEvent const&`          | A descriptor identifying which event to end. Typically contains an event ID and any metadata.    |
| `label` | `LabelSettings const*`       | Pointer to the label (or context) under which the event was enqueued. Must not be `nullptr`.     |

---

## Returns
**Return type:** `void`  
This function does not return a value.

---

## Exceptions / Errors

- **Precondition Violation**  
  If `label` is a null pointer, behavior is undefined (dereferencing `label->id` is not checked). It is the caller’s responsibility to ensure `label != nullptr`.
- **No-Op on Missing Event**  
  If no matching event is found in the queue (i.e. `getEvent(label->id, event.id)` returns `nullptr`), the method simply does nothing.

_No other exceptions are thrown by this method itself (assuming `getEvent`, `end()`, `hasEnded()` and `removeEvent` do not throw)._

---

## Examples

### Example 1: Simple dequeue after scheduling
```cpp
#include "EventManager.h"
#include "LabelSettings.h"
#include "LabelEvent.h"

void exampleSimpleDequeue() {
    EventManager mgr;
    LabelSettings label{ /* id = */ 42, /* other config... */ };
    LabelEvent myEvent{ /* id = */ 7, /* payload... */ };

    // Schedule the event (hypothetical API call)
    mgr.enqueueEvent(myEvent, &label);

    // Later on, we want to end & remove the event
    mgr.dequeueEvent(myEvent, &label);
}
```

### Example 2: Conditional dequeue in an update loop
```cpp
#include "EventManager.h"
#include "LabelSettings.h"
#include "LabelEvent.h"

void gameLoop(EventManager& mgr, LabelSettings const* label) {
    // … game logic that may decide to cancel a pending explosion timer …
    LabelEvent explosionTimer{ /* id = */ 99, /* ... */ };

    if (shouldCancelExplosion()) {
        mgr.dequeueEvent(explosionTimer, label);
        // explosionTimer will be ended and removed if it was still pending
    }

    // continue game loop…
}
```

---

## Notes

- **Internal Workflow**  
  1. Calls `getEvent(label->id, event.id)` to retrieve the live event instance (pointer `e`).  
  2. If found, invokes `e->end()`.  
  3. Checks `e->hasEnded()`. Only if the event is fully ended does it call `removeEvent(e->event)` to purge it from the manager.

- **Thread Safety**  
  This method is **not** intrinsically thread‑safe. If your application enqueues/dequeues events from multiple threads, synchronize access to the `EventManager` externally (e.g., via mutexes).

- **No Re-Scheduling**  
  Calling `end()` followed by `removeEvent()` is final. If you need to “pause” or temporarily disable an event (rather than fully remove it), consider extending your event logic or modifying `LabelEvent`/`LabelSettings` accordingly.

- **Performance**  
  Lookup cost is proportional to the internal container used by `getEvent`. For large numbers of events, ensure your event‑lookup scale is acceptable or consider indexing optimizations.

---

*— End of `dequeueEvent` Documentation —*

# ease

```markdown
# `ease`

A simple linear interpolation (lerp) helper. Given a start value, an end value, and a progress ratio (usually in the range \[0.0, 1.0\]), this function returns the intermediate value at that progress point.

---

## Overview

The `ease` function computes a point along the line from `start` to `end` based on the `progress` parameter. It is often used in animations, tweening systems, and anywhere a smooth transition between two values is needed. When `progress` is:

- **0.0**, the function returns `start`.
- **1.0**, the function returns `end`.
- Between 0.0 and 1.0, it returns an intermediate value.
- Outside the \[0.0, 1.0\] range, it extrapolates beyond the `start`–`end` interval.

---

## Signature

```cpp
static float ease(float start, float end, float progress);
```

---

## Parameters

| Name      | Type   | Description                                                                 |
|:---------:|:------:|:----------------------------------------------------------------------------|
| `start`   | float  | The value at `progress = 0.0`.                                               |
| `end`     | float  | The value at `progress = 1.0`.                                               |
| `progress`| float  | The interpolation factor (typically in \[0.0, 1.0\]). Determines how far along the transition you are. |

---

## Returns

**float**  
: The linearly interpolated (or extrapolated) value between `start` and `end` based on `progress`.

---

## Exceptions / Errors

This function does **not** throw exceptions and does not perform any range checking on `progress`. If you require clamped behavior (i.e., forcing `progress` into \[0.0, 1.0\]), you must handle that externally:

```cpp
progress = std::max(0.0f, std::min(1.0f, progress));
float value = ease(start, end, progress);
```

---

## Examples

### 1. Basic Usage

Interpolate from 0.0 to 10.0 at 25% progress:

```cpp
float result = ease(0.0f, 10.0f, 0.25f);
// result == 2.5f
```

### 2. Reverse Interpolation

Interpolate backwards from 100.0 down to 50.0 at 40% progress:

```cpp
float result = ease(100.0f, 50.0f, 0.4f);
// result == 100 + (50 - 100) * 0.4 == 80.0f
```

### 3. Extrapolation (Progress Outside [0,1])

If `progress` is outside the usual range, the function will extrapolate:

```cpp
float resultAbove = ease(0.0f, 100.0f, 1.2f);
// resultAbove == 120.0f

float resultBelow = ease(0.0f, 100.0f, -0.2f);
// resultBelow == -20.0f
```

---

## Notes

- **Linear Interpolation**: This is the simplest form of easing, often referred to as “lerp.”
- **Performance**: As a single arithmetic expression, this function is extremely performant and can be inlined by most compilers.
- **Precision**: Uses `float` for speed and memory savings. If you need higher precision, consider a `double`-based variant.
- **Clamping**: If you don’t want extrapolation, clamp `progress` to the \[0.0, 1.0\] range before calling.
- **Static Method**: Marked `static` so it can be called without an instance context (e.g., `MyClass::ease(...)`).

---
```

# get

```markdown
# `EventManager::get()`

## Overview
`EventManager::get()` provides global access to a single, shared instance of `EventManager` (the “singleton” pattern). On first call, it lazily constructs the instance; subsequent calls return the same object. This ensures there is exactly one `EventManager` in the application, centralizing event registration, dispatch, and listener management.

---

## Declaration
```cpp
class EventManager {
public:
    /// Returns the singleton instance of EventManager.
    static EventManager& get();
    // ... other members ...
};
```

---

## Parameters
This function does not take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| _— none_  | N/A  | N/A         |

---

## Returns
| Return Type           | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| `EventManager&`       | Reference to the unique, lazily‑initialized `EventManager` instance.                           |

---

## Exceptions / Errors
- If the `EventManager` constructor throws (e.g., due to allocation failure or user‑defined errors), that exception will propagate out of `get()`.
- After successful initialization, `get()` does not throw.
- **Thread safety**: Since C++11, function‑local statics are initialized in a thread‑safe manner, so concurrent calls to `get()` will not cause data races during initialization.

---

## Examples

### Example 1: Basic Event Registration & Dispatch
```cpp
#include "EventManager.h"
#include <iostream>

// A simple event structure for demonstration
struct Event {
    std::string name;
    std::unordered_map<std::string, std::string> data;
};

int main() {
    // 1) Obtain singleton instance
    EventManager& em = EventManager::get();

    // 2) Register a listener for the "playerJoined" event
    em.registerListener("playerJoined", [](const Event& evt){
        std::cout << "Player Joined: " 
                  << evt.data.at("playerName") 
                  << std::endl;
    });

    // 3) Trigger the event
    Event joinEvt{ "playerJoined", { {"playerName","Alice"} } };
    em.triggerEvent(joinEvt);

    return 0;
}
```

### Example 2: Multithreaded Access
```cpp
#include "EventManager.h"
#include <thread>
#include <iostream>

void listenerThread() {
    auto& em = EventManager::get();
    em.registerListener("compute", [](const Event&){
        std::cout << "Compute event received on thread "
                  << std::this_thread::get_id() << std::endl;
    });
}

void emitterThread() {
    auto& em = EventManager::get();
    Event computeEvt{ "compute", {} };
    em.triggerEvent(computeEvt);
}

int main() {
    std::thread t1(listenerThread);
    std::thread t2(emitterThread);

    t1.join();
    t2.join();
    return 0;
}
```

---

## Notes
- **Meyers’ Singleton**: Uses a function‑local static variable (`static EventManager instance;`) for lazy, guaranteed‑single instantiation.
- **Lifetime**: The instance is destroyed automatically when the program terminates, after all other non‑local static objects are torn down.
- **Non‑copyable / Non‑movable**: To enforce a single instance, the class should delete or privately declare its copy constructor and assignment operators:
  ```cpp
  class EventManager {
  private:
      EventManager() = default;
      ~EventManager() = default;
      EventManager(const EventManager&) = delete;
      EventManager& operator=(const EventManager&) = delete;
      // ...
  public:
      static EventManager& get();
  };
  ```
- **Thread Safety**: C++11 and later guarantee that initialization of function‑local statics is thread‑safe. No additional synchronization is required for `get()`.

---

## Implementation
```cpp
EventManager& EventManager::get() {
    static EventManager instance;
    return instance;
}
```
```

# getEvent

# `EventManager::getEvent`

Retrieves a pointer to an `Event` stored inside the `EventManager` that matches a given label ID and event ID. If no matching event is found, returns `nullptr`.

---

## Overview

The `getEvent` member function performs a linear search over the internal container of events (`m_events`) to find an `Event` whose `labelId` and `eventId` both match the provided identifiers. It returns a raw pointer to the matching `Event` object if found; otherwise, it returns `nullptr`.

---

## Function Signature

```cpp
Event* EventManager::getEvent(std::size_t labelId,
                              std::size_t eventId);
```

---

## Parameters

| Name      | Type            | Description                                                         |
|-----------|-----------------|---------------------------------------------------------------------|
| `labelId` | `std::size_t`   | The identifier of the label to match.                               |
| `eventId` | `std::size_t`   | The identifier of the event to match.                               |

---

## Return Value

| Type     | Description                                                                                      |
|----------|--------------------------------------------------------------------------------------------------|
| `Event*` | Pointer to the matching `Event` in the manager’s internal container if found; otherwise `nullptr`. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions.
- If no event matches the provided `labelId` and `eventId`, the function returns `nullptr`, which should be checked by the caller to avoid dereferencing a null pointer.

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include <iostream>
#include "EventManager.h"
#include "Event.h"

int main() {
    EventManager manager;

    // Suppose Event has a constructor: Event(std::size_t lbl, std::size_t evt, const std::string& desc);
    manager.addEvent(Event(1, 100, "Startup Event"));
    manager.addEvent(Event(2, 200, "Shutdown Event"));

    // Attempt to retrieve the startup event
    if (Event* ev = manager.getEvent(1, 100)) {
        std::cout << "Found event: " << ev->description << std::endl;
    } else {
        std::cout << "Event not found." << std::endl;
    }

    return 0;
}
```

**Output:**
```
Found event: Startup Event
```

---

### Example 2: Handling Missing Events

```cpp
#include <iostream>
#include "EventManager.h"
#include "Event.h"

int main() {
    EventManager manager;

    // Populate with a single event
    manager.addEvent(Event(10, 500, "Data Processing Event"));

    // Try to fetch a non-existent event
    Event* missing = manager.getEvent(10, 999);
    if (missing == nullptr) {
        std::cout << "No matching event with labelId=10 and eventId=999." << std::endl;
    }

    return 0;
}
```

**Output:**
```
No matching event with labelId=10 and eventId=999.
```

---

## Notes & Considerations

- **Complexity**: This method performs a linear search (O(N)) over the internal `m_events` container. For large numbers of events, consider indexing or hashing schemes (e.g., `std::unordered_map`) to achieve average O(1) lookup.
- **Pointer Validity**: The returned raw `Event*` points directly into the internal container (`m_events`). Any operation that modifies the container (e.g., insertions, deletions, or calls that reallocate storage) may invalidate the pointer.
- **Thread Safety**: `getEvent` is **not** thread-safe. Concurrent reads/writes to `m_events` must be externally synchronized.
- **Uniqueness**: This function assumes that the combination `(labelId, eventId)` is unique among all stored `Event` objects. If duplicates exist, the first match (in insertion order) is returned.
- **Non-Const Access**: Returns a non-const pointer, allowing callers to modify the event’s fields directly. If read-only access is desired, consider implementing an overload that returns `const Event*`.

---

*Document Version: 1.0*  
*Last Updated: YYYY-MM-DD*

# getProgress

```markdown
# `Event::getProgress`

## Overview
`Event::getProgress` calculates the current progress of an event animation relative to its configured delay, duration, and easing behavior. Depending on whether the event is beginning, ongoing, or ending, it returns a normalized progress value between `0.0f` (just started) and `1.0f` (completed). The value is smoothed using easing functions to provide non-linear animation transitions when the event starts or exits.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `float`
- **Description:** A value between `0.0f` and `1.0f` representing the relative progress of the event animation. `0.0f` indicates the animation has not started (still in delay), `1.0f` indicates completion or the final eased state during exit, and intermediate values are eased progress values.

## Exceptions/Errors
This function does not throw exceptions or signal errors. It relies on valid state being present in `event`, `beginTime`, and `endTime`.

## Examples

### Example 1: Event in Entrance Phase
```cpp
// Suppose event has delay = 1.0s, easing = 0.5s, duration = 0.0s, and start time recorded.
float progress = myEvent.getProgress();
// If 1.2 seconds have passed since beginTime, the function
// will return an eased progress value between 0.0 and 1.0 based on easing curve.
```

### Example 2: Event Ending with Easing
```cpp
// When the condition that triggered the event ends later on:
myEvent.ended = true;
myEvent.endTime = std::chrono::steady_clock::now();

// Calling getProgress repeatedly while the exit easing is still active:
float exitProgress = myEvent.getProgress();
// As the exit animation runs, `exitProgress` will start at 1.0 and gradually
// decrease to 0.0 following the easing curve defined in easeOutQuad.
```

## Notes
- The method uses the current steady clock time to compute elapsed time since `beginTime` or `endTime`, ensuring monotonic time measurements unaffected by wall-clock adjustments.
- If the event type is `LabelEvent::Type::Always`, the progress is immediately `1.0f` since it should always be considered active.
- Entrance progress is smoothed using `easeInQuad`, while exit progress uses `easeOutQuad`, both clamped within `[0.0f, 1.0f]`.
- The event's `delay`, `duration`, and `easing` values are interpreted as seconds and converted to milliseconds to match the time point units used in the calculation.
- When the total exit easing time is exceeded, progress will asymptotically reach `0.0f` due to the applied clamp on the easing function output.
- The method is `const`-qualified, indicating it does not mutate object state.

# hasEnded

# `Event::hasEnded`

## Overview
`Event::hasEnded` indicates whether an event has fully completed. It returns `true` only when the event has been explicitly flagged as ended *and* its current progress has returned to `0.0`. This guards against reporting completion when an event is still easing back to start or the progress value indicates activity.

## Parameters
This method takes **no parameters**.

## Returns

| Type   | Description |
|--------|-------------|
| `bool` | `true` if the event has been marked as ended and the associated action’s progress equals `0.0`; otherwise `false`. |

## Exceptions / Errors
- None. The method performs simple boolean and floating-point comparisons; no exceptions are thrown.

## Examples

### Example 1: Event Already Completed
```cpp
Event myEvent;
myEvent.setEnded(true); // Assume setter exists
// Assume getProgress() reflects the easing of an action that has returned to start.
if (myEvent.hasEnded()) {
    std::cout << "The event is fully finished." << std::endl;
}
```
> In this example, `hasEnded()` returns `true` because the event is flagged as `ended` and the progress has settled back to `0.0`.

### Example 2: Event Still Running
```cpp
Event myEvent;
myEvent.setEnded(true);                   // Event was flagged as ended
myEvent.setProgress(0.35);                // Simulating that easing still reports non-zero
if (!myEvent.hasEnded()) {
    std::cout << "The event is still in transition." << std::endl;
}
```
> Even though `ended` is `true`, the method returns `false` because `getProgress()` is not `0.0`, indicating the action has not yet returned to the start.

## Notes
- `hasEnded()` relies on the `Event`’s `ended` flag and the value returned by `getProgress()` (often implemented by something like `MoveAction::getProgress`).
- The method treats `0.0` progress as the only valid post-completion state; any other value (even very small ones) will cause it to return `false`.
- Since it is marked `const`, `hasEnded()` does not mutate any member variables.
- Ensure that `getProgress()` is well-defined (e.g., `m_duration > 0`) before calling this method to avoid undefined behavior elsewhere in the system.

# processState

```markdown
# `Event::processState`

Updates the provided `EventState` to reflect this event’s desired visual appearance at the current point in the event’s lifetime. It interpolates between the existing state and the event’s target values using the current progress value, ensuring smooth transitions in visibility, scale, opacity, color, and font selection.

---

## Overview

`Event::processState` is responsible for blending an `EventState` toward the attributes defined by the `Event`. It samples the normalized progress of the event (`getProgress()`) and selectively updates the target fields only when the event explicitly provides values. Numerical properties such as scale, opacity, and color channels are interpolated using a helper `ease` function, allowing for gradual transitions, while discrete properties like visibility and font are snapped to their target only when the event is complete (progress == 1.0).

---

## Parameters

| Name    | Type                 | Description |
|---------|----------------------|-------------|
| `state` | `EventState&`        | Mutable reference to the state that should be modified. The method updates its visibility, scale, color, and font based on the event’s optional overrides and the current progress. |

---

## Returns

This method does not return a value (`void`). Instead, it mutates the fields of the provided `EventState`.

---

## Exceptions / Errors

- The function itself does not throw exceptions.
- Any issues with `getProgress()` (e.g., divide-by-zero inside the event’s timing logic) should already be handled or guarded against by the caller or the implementation of `getProgress()`.
- The `ease` helper assumes a valid floating-point progress value; calling code should ensure progress is reasonable (typically within `[0.0f, 1.0f]`).

---

## Examples

### Example 1: Scaling and fading an element over time

```cpp
Event moveEvent;
moveEvent.scale = 2.0f;
moveEvent.opacity = 0.0f;

// Initial state (scale 1, fully opaque)
EventState state;
state.scale = 1.0f;
state.color = {1.0f, 1.0f, 1.0f, 1.0f};

// Suppose getProgress() returns 0.5 (halfway through the animation)
moveEvent.processState(state);

// Result:
// - state.scale ≈ 1.5 (lerped from 1.0 to 2.0)
// - state.color.a ≈ 0.5 (lerped from 1.0 to 0.0)
```

### Example 2: Changing color and font when the event completes

```cpp
Event highlightEvent;
highlightEvent.visible = true;
highlightEvent.color = gui::Color{0.0f, 1.0f, 0.0f, 1.0f};
highlightEvent.font = "BoldFont";

// Initial state has red text and default font
EventState state;
state.color = {1.0f, 0.0f, 0.0f, 1.0f};
state.font = "RegularFont";

// Simulate event completion
// getProgress() returns 1.0f when the event duration has finished
highlightEvent.processState(state);

// Result:
// - state.visible set to true (since progress == 1.0 and event.visible is specified)
// - state.color gradually transitions to green (interpolates from the initial red based on progress)
// - state.font switches to "BoldFont"
```

---

## Notes

- **Progress-dependent interpolation**: Numerical fields (scale, opacity, color channels) interpolate from the current `state` toward the event’s target values using `ease(start, end, progress)`. This allows for smooth animations and transitions.
- **Final-state assignment**: Visibility (`visible`) and font (`font`) are assigned only when the event has fully completed (`progress == 1.0f`). This prevents premature state swaps during a transition.
- **Color handling**: When both opacity and color changes are requested, opacity is applied first to ensure the final alpha channel is composed correctly before RGB interpolation.
- **Optional fields**: The event’s properties are typically stored as `std::optional` values. Only fields that hold a value are applied, leaving the state unchanged for unspecified attributes.
- **Immutability of `Event`**: The method is `const`, meaning it doesn’t alter the `Event` itself—only the mutable `EventState` passed in.

```


# queueEvent

# `EventManager::queueEvent`

Queues (or restarts) a label-associated event within the `EventManager`. If the specified event is already in the queue, it will be restarted—recreated if it has already ended. Otherwise, a new `Event` is emplaced and started immediately.

---

## Function Signature

```cpp
void EventManager::queueEvent(LabelEvent const& event,
                              LabelSettings* label);
```

---

## Overview

- **Primary purpose**: Enqueue a `LabelEvent` for a given `LabelSettings` owner, ensuring it is started (or restarted) correctly.
- **Behavior**:
  1. Checks if an event with the same `label->id` and `event.id` already exists via `getEvent`.
  2. If it exists and has ended (`hasEnded() == true`):
     - Removes the old event (`removeEvent`).
     - Emplaces a new `Event` into the internal `m_events` container.
     - Calls `start()` on the newly created event.
  3. If it exists and is still active:
     - Calls `start()` to reset/restart the event.
  4. If it does **not** exist:
     - Emplaces and immediately starts a brand‑new `Event`.

---

## Parameters

| Name    | Type                  | Description                                                                                               |
|---------|-----------------------|-----------------------------------------------------------------------------------------------------------|
| `event` | `LabelEvent const&`   | Reference to the event descriptor (ID, duration, callbacks, etc.) to be queued.                           |
| `label` | `LabelSettings*`      | Pointer to the label settings/owner that this event belongs to. Must not be `nullptr`.                    |

---

## Return Value

| Type   | Description            |
|--------|------------------------|
| `void` | No return value.       |

---

## Exceptions / Error Handling

- **No direct throws**: This function itself does **not** explicitly throw exceptions.
- **Undefined behavior** if `label == nullptr` (dereferencing `label->id`).
- **Propagation**: Any exceptions from:
  - Memory allocation in `m_events.emplace_back`
  - `removeEvent` or `start()` implementations  
  will propagate to the caller.

---

## Examples

### Example 1: Queuing a New Event

```cpp
#include "EventManager.h"
#include "LabelEvent.h"
#include "LabelSettings.h"

int main() {
    EventManager manager;
    LabelSettings gameplayLabel;
    gameplayLabel.id = 7;

    // Define a startup event (id, duration, callback)
    LabelEvent startupEvent{100, 5.0f, []() { 
        std::cout << "Startup complete.\n"; 
    }};

    // Queue the event (not yet present → newly created and started)
    manager.queueEvent(startupEvent, &gameplayLabel);

    // Advance time in the manager to drive the event lifecycle
    manager.update(1.0f);

    return 0;
}
```

### Example 2: Restarting an Already Ended Event

```cpp
#include "EventManager.h"
#include "LabelEvent.h"
#include "LabelSettings.h"

int main() {
    EventManager manager;
    LabelSettings timerLabel;
    timerLabel.id = 42;

    // Create a timer event (id, 3 seconds, callback)
    LabelEvent timerEvent{200, 3.0f, []() {
        std::cout << "Timer fired!\n";
    }};

    // 1) Queue the timer event for the first time
    manager.queueEvent(timerEvent, &timerLabel);

    // Simulate 3 seconds → event ends
    manager.update(3.0f);

    // 2) Re‑queue the same event after it has ended:
    //    removeEvent + emplace a fresh Event + start()
    manager.queueEvent(timerEvent, &timerLabel);

    // Advance another 3 seconds to fire again
    manager.update(3.0f);

    return 0;
}
```

### Example 3: Restarting an Active Event

```cpp
// If the event is still running (hasEnded() == false),
// calling queueEvent will simply reset its timer/state:
manager.queueEvent(activeEvent, &someLabel);
```

---

## Notes & Considerations

- **Internal Lookup**  
  Uses `getEvent(label->id, event.id)` for a linear search (O(N)).  
  Consider a hashed/indexed lookup for large `m_events` sizes.
- **Event Re‑creation vs. Restart**  
  - **Ended events**: Fully removed and re‑emplaced to clear any stale state.  
  - **Active events**: Simply `start()` is called again to reset/refresh its state.
- **Pointer Lifetime**  
  The function stores a raw pointer to the caller’s `LabelEvent` (via `const_cast`).  
  **Ensure** the lifetime of `LabelEvent` outlives any queued `Event` that references it.
- **Container Reallocation**  
  `m_events` is usually a vector or list; reallocation or removals may invalidate stored pointers.  
  Avoid holding direct pointers/iterators across calls that modify `m_events`.
- **Thread Safety**  
  Not thread-safe. Concurrent access/modification of `EventManager` must be externally synchronized.
- **Error Conditions**  
  Passing a null `LabelSettings*` leads to undefined behavior (likely a crash).

---

*Document Version: 1.0*  
*Last Updated: YYYY-MM-DD*

# removeEvent

```markdown
# `EventManager::removeEvent`

---

## Overview

`EventManager::removeEvent` removes all registered events in the manager whose internal pointer to a `LabelEvent` matches the pointer passed in. It uses the C++20 `std::erase_if` algorithm to efficiently filter out ("erase") any `Event` wrappers that reference the specified `LabelEvent`.

---

## Declaration

```cpp
// In EventManager.hpp
class EventManager {
public:
    /// Remove any events that refer to the given LabelEvent pointer.
    void removeEvent(LabelEvent const* event);

private:
    std::vector<Event> m_events;
};
```

---

## Parameters

| Name    | Type                      | Description                                                                                 |
|:--------|:--------------------------|:--------------------------------------------------------------------------------------------|
| `event` | `LabelEvent const*`       | Pointer to the `LabelEvent` instance whose registrations should be removed from the manager. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Safety

- This function itself does **not** throw any exceptions under normal circumstances.
- Internally, `std::erase_if` will not allocate memory; it simply moves elements around and calls destructors.  
- If the move constructor, move assignment, or destructor of `Event` throws, those exceptions may propagate.
- Passing a null pointer (`nullptr`) is permitted; in that case, only events whose internal pointer is also `nullptr` will be removed (if any).  

---

## Examples

### Example 1: Removing a Single Event

```cpp
#include "EventManager.hpp"
#include "CustomLabelEvent.hpp"

int main() {
    EventManager manager;

    // Create and register a custom LabelEvent
    auto* myEvent = new CustomLabelEvent(/* constructor args */);
    manager.addEvent(myEvent);

    // At some later point, remove that exact event:
    manager.removeEvent(myEvent);

    // Clean up if manager no longer holds that pointer
    delete myEvent;
    return 0;
}
```

### Example 2: Bulk Removal in a Cleanup Phase

```cpp
#include "EventManager.hpp"
#include <vector>

void shutdownAllListeners(EventManager& manager, std::vector<LabelEvent const*> const& listeners) {
    // Remove all listener events before shutting down
    for (auto* listener : listeners) {
        manager.removeEvent(listener);
    }
}

// Usage
int main() {
    EventManager manager;
    std::vector<LabelEvent const*> allListeners = {/* … registered pointers … */};

    // During shutdown:
    shutdownAllListeners(manager, allListeners);
    return 0;
}
```

---

## Notes and Implementation Details

- **C++ Standard**  
  Requires **C++20** (or later) for `std::erase_if` overloads on standard containers.
  
- **Header Requirements**  
  ```cpp
  #include <algorithm>    // for std::erase_if
  #include <vector>
  ```

- **Complexity**  
  Linear in the number of stored events, _O(n)_, since `std::erase_if` performs a remove‑erase idiom.

- **Thread Safety**  
  Not thread‑safe. Concurrent modifications to the same `EventManager` instance must be externally synchronized.

- **Pointer Equality**  
  Removal is based strictly on pointer equality (`e.event == event`). It does **not** compare or deep‑copy the contents of the `LabelEvent`.

- **No Side‑Effects on Other Events**  
  Only `Event` entries whose `event` member matches the supplied pointer are removed; all other events remain intact.

---

*Document generated for internal API reference.*  
```

# removeEvents

# `EventManager::removeEvents`

## Overview
The `removeEvents` member function of `EventManager` removes all stored events whose associated label settings match the given `LabelSettings` pointer. This is a convenient way to bulk‑erase events tied to a particular label without manually iterating and erasing them.

---

## Syntax
```cpp
void EventManager::removeEvents(LabelSettings const* label);
```

---

## Parameters

| Name    | Type                          | Description                                                                 |
|:--------|:------------------------------|:----------------------------------------------------------------------------|
| `label` | `LabelSettings const*`        | Pointer to the label settings. All events whose `settings` pointer equals this `label` will be removed. |

---

## Return Value
```cpp
void
```
This function does not return a value.

---

## Exceptions / Error Handling

- **Standard library exceptions**  
  - Internally, this function uses `std::erase_if`. If the underlying container’s erase or move/copy operations throw (e.g., `std::bad_alloc` during a reallocation), those exceptions will propagate out of `removeEvents`.
- **Undefined behavior**  
  - If `label` is a dangling or invalid pointer, comparing against `event.settings` leads to undefined behavior.
  - The caller must ensure `label` remains valid (alive) for the duration of this call.

---

## Examples

### Example 1: Removing All Events for a Specific Label

```cpp
#include "EventManager.h"
#include "LabelSettings.h"

// Suppose we have an EventManager instance and two label settings:
EventManager manager;
LabelSettings labelA{/* ... */};
LabelSettings labelB{/* ... */};

// Add events associated with different labels:
manager.addEvent(Event{/* ... */, &labelA});
manager.addEvent(Event{/* ... */, &labelB});
manager.addEvent(Event{/* ... */, &labelA});

// Remove all events tied to labelA:
manager.removeEvents(&labelA);

// At this point, only events with settings == &labelB remain.
```

### Example 2: Clearing All Events When LabelSettings is Unique

If you maintain exactly one instance of a label, you can clear out all events for that label when it is no longer needed:

```cpp
#include "EventManager.h"
#include "LabelSettings.h"

void shutdownLabel(EventManager& mgr, LabelSettings* labelToRemove) {
    // Remove all events referencing labelToRemove
    mgr.removeEvents(labelToRemove);

    // Perform additional cleanup of the label itself
    delete labelToRemove;
    labelToRemove = nullptr;
}

// Usage:
EventManager mgr;
auto* dynamicLabel = new LabelSettings{/* ... */};

mgr.addEvent(Event{/* ... */, dynamicLabel});
mgr.addEvent(Event{/* ... */, dynamicLabel});

// Remove and destroy label + its events
shutdownLabel(mgr, dynamicLabel);
```

---

## Notes

- **C++20 Requirement**:  
  This implementation relies on `std::erase_if`, which was introduced in C++20. Ensure your compiler and standard library support C++20 or later.
- **Container Type**:  
  The member `m_events` must be a standard container (e.g., `std::vector<Event>`, `std::deque<Event>`, etc.) for which `std::erase_if` is overloaded.
- **Predicate Capture**:  
  The lambda captures `label` by value (pointer), and compares it directly against each `Event`’s `settings` pointer.
- **Complexity**:  
  Erasing elements from a sequence container (like `std::vector`) is typically *O(n)* due to element shifts. The overall complexity of `removeEvents` is linear in the size of `m_events`. If frequent removals are required, consider using a container optimized for erase operations (e.g., `std::list`) or alternative data structures (e.g., indexed containers).

---

*End of documentation for `EventManager::removeEvents`.*