# setDescription

```markdown
# `Button::setDescription`

## Overview
`Button::setDescription` is the public API for assigning a human‑readable description (e.g., tooltip or accessibility hint) to a `Button` instance. Under the hood, it delegates to the internal helper `Component<Button>::setDescriptionImpl`, which posts a `SetComponentDescriptionEvent` to the engine’s event bus. This design decouples UI state changes from business logic and rendering.

```cpp
Button& setDescription(const std::string& description) {
    setDescriptionImpl(description);
    return *this;
}
```

## Parameters

| Name           | Type                        | Description                                            |
| -------------- | --------------------------- | ------------------------------------------------------ |
| `description`  | `const std::string&`        | The new human‑readable description or tooltip for this button. |

## Returns

**Type:** `Button&`

Returns a reference to the calling `Button` object to enable fluent, chainable calls.

## Exceptions / Errors

Although `setDescription` itself does not throw directly, the following exceptions may propagate:

- **`std::bad_alloc`**  
  If the event object or the description string requires memory allocation that fails.
- Any exception thrown by the `events::SetComponentDescriptionEvent` constructor or its `post()` method (for example, if the event bus is in an invalid state).

## Examples

### Example 1 — Basic Usage

```cpp
#include "Button.h"

// Create a button and set its description:
Button myButton;
myButton.setDescription("Clicks to submit the form");

// You can chain calls thanks to the returned reference:
myButton.setPosition(50, 100)
        .setSize(120, 40)
        .setDescription("Confirm and send your data");
```

### Example 2 — Fluent Interface

```cpp
// Build and configure a submit button in one expression:
auto& submitBtn = ui.createButton("Submit")
    .setSize(140, 50)
    .setDescription("Finalize and submit your order")
    .setColor(Color::Green);

// Later on, you can update the description again if needed:
submitBtn.setDescription("Submit your order securely");
```

## Notes

- **Method Chaining:** Returns `*this` so you can chain multiple setter calls in a single statement.
- **Internal Dispatch:** Calls `Component<Button>::setDescriptionImpl`, which emits a `SetComponentDescriptionEvent`. Rendering or persistence of the description happens when that event is handled by the UI/event system.
- **Const‑Correctness:** Although `setDescriptionImpl` is marked `const`, it does not mutate the button’s internal data directly; it merely queues an event.
- **Thread Safety:** If your application is multithreaded, ensure that your event bus is safe for concurrent postings or guard access appropriately.
- **Public API vs. Implementation Detail:** Prefer using `setDescription(...)` in client code. Use `setDescriptionImpl(...)` only when you need to bypass any validation or extra logic the public API may enforce.

## See Also

- **`Component<T>::setDescriptionImpl`**  
  _Internal helper that actually posts the `SetComponentDescriptionEvent` to the engine’s event bus._
```

# setDescription

# `InputFloat::setDescription`

```cpp
InputFloat& setDescription(const std::string& description) {
    setDescriptionImpl(description);
    return *this;
}
```

---

## Overview

`setDescription` is a public, chainable setter that updates the human‑readable description of an `InputFloat` control. Internally, it delegates to the `Component<T>::setDescriptionImpl` helper, which posts a `SetComponentDescriptionEvent` to the engine’s event bus. This decouples the act of updating the description from the underlying storage or UI‑rendering logic that ultimately persists or displays it.

---

## Parameters

| Name          | Type                         | Description                                                    |
|---------------|------------------------------|----------------------------------------------------------------|
| `description` | `const std::string&`         | The new human‑readable description for this `InputFloat`.      |

---

## Returns

```cpp
InputFloat&
```

A reference to the same `InputFloat` instance, allowing multiple setters to be chained in a fluent interface style.

---

## Exceptions / Errors

Although `setDescription` itself does not explicitly throw, callers should be aware that any exception thrown by the underlying implementation may propagate:

- **`std::bad_alloc`** if memory allocation fails when creating or copying the event.
- Any exception thrown by the `events::SetComponentDescriptionEvent` constructor or its `post()` method (for example, if the event bus is in an invalid state).

---

## Examples

### 1. Basic Usage

```cpp
InputFloat speedInput;
speedInput.setDescription("Engine RPM input (0.0 – 10.0)")
          .setMin(0.0f)
          .setMax(10.0f);
```

This example sets a descriptive label on the `InputFloat` control and then chains additional property setters (`setMin`/`setMax`) in one statement.

---

### 2. Updating Description at Runtime

```cpp
void onModeChange(bool expertMode) {
    InputFloat sensitivityControl;
    
    if (expertMode) {
        sensitivityControl.setDescription(
            "Precision sensitivity (fine‑tune motor response)"
        );
    } else {
        sensitivityControl.setDescription(
            "Basic sensitivity (coarse adjustments)"
        );
    }
}
```

Here, the description is adjusted dynamically based on application state (e.g., expert vs. basic UI mode).

---

### 3. Chaining Multiple Setters

```cpp
settingsPanel.addFloatControl("threshold")
             ->setLabel("Threshold")
             .setDescription("Activation threshold for the filter")
             .setDefault(0.5f)
             .setRange(0.0f, 1.0f);
```

By returning `*this`, `setDescription` enables fluent chaining alongside other configuration methods on the same `InputFloat` instance.

---

## Notes

- **Delegation to `setDescriptionImpl`**  
  `setDescription` is a thin, public wrapper around `Component<T>::setDescriptionImpl(const std::string&)`. The real work—posting a `SetComponentDescriptionEvent` to the engine’s event bus—occurs in the `setDescriptionImpl` implementation.

- **Const‑Correctness & Side‑Effects**  
  Although the underlying `setDescriptionImpl` is marked `const`, it does not mutate internal data directly. Instead, it emits an event that will later be handled (often on the main thread or by a dedicated event dispatcher) to actually update the UI or persistence layer.

- **Fluent Interface**  
  Returning `InputFloat&` makes it easy to chain multiple setters in a single, expressive statement.

- **Thread Safety**  
  If your application posts events from multiple threads, ensure your event bus implementation is thread‑safe or that you synchronize access appropriately.

- **Preferred Usage**  
  In nearly all scenarios, you should call this public wrapper (`setDescription`) rather than directly invoking the internal `setDescriptionImpl`, as the wrapper may include additional validation or logging in future releases.

# setDescription

```markdown
# `Toggle::setDescription`

## Overview
`setDescription` is a fluent setter that updates the human-readable description associated with this `Toggle` component. Under the hood, it delegates the actual work to `Component<T>::setDescriptionImpl`, which posts a `SetComponentDescriptionEvent` to the engine’s event bus. Because of this design, the method itself does not mutate the component state directly; instead, it signals interested systems to persist or display the updated description. The method returns a reference to the calling object, enabling chained configuration calls.

## Parameters

| Name          | Type                         | Description                                                        |
|---------------|------------------------------|--------------------------------------------------------------------|
| `description` | `const std::string&`         | The new human-readable description to associate with this toggle. |

## Returns
```cpp
Toggle&
```
Returns a reference to the calling `Toggle` instance to support fluent configuration.

## Exceptions / Errors
While `setDescription` only forwards the call to `setDescriptionImpl`, callers should be aware that the following may occur:

- **`std::bad_alloc`**: If memory allocation fails when creating the description string, event payload, or event itself.
- Exceptions propagated from `events::SetComponentDescriptionEvent` construction or its `post()` method (for instance, if the event bus is in an invalid state or has been shut down).

## Examples

### Example 1 — Setting a description during toggle setup
```cpp
Toggle toggle;
toggle.setDescription("Enables the debug overlay for performance metrics.");
```

### Example 2 — Chaining multiple configuration calls
```cpp
Toggle toggle;
toggle
    .setName("DebugOverlay")
    .setDescription("Toggles the on-screen overlay showing CPU/GPU stats.")
    .setEnabled(true);
```

## Notes
- This method is marked `const` through the delegation chain because it does not mutate component state directly; instead, it posts an event that other systems observe and act upon.
- Using the fluent interface (returning `*this`) makes it convenient to chain multiple configuration calls without repeating the object name.
- Ensure that the engine’s event bus is operational before calling this method; otherwise, the description update might not be dispatched correctly.
- Prefer this public API over calling `setDescriptionImpl` directly, unless you specifically need to bypass any validation or hooks provided by the wrapper.
```