# createGetConfigListener

# `createGetConfigListener<T>()`

Registers a global listener that responds to `events::RequestConfigValueEvent<T>` events by fetching the requested configuration value (either from the internal persistent store or a temporary override) and populating the event with the resulting value.

---

## Overview

When an `events::RequestConfigValueEvent<T>` is emitted, this listener will:

1. Check whether the caller requested an **internal** (persistent) or **temporary** (transient) configuration value.
2. Retrieve the value via `config::get<T>(key)` or `config::getTemp<T>(key)`.
3. If a value is found, assign it to the event (`e->setValue(...)`).
4. Stop event propagation in all cases (`ListenerResult::Stop`).

This provides a uniform way for any part of the application to request configuration values of arbitrary types without having to know whether they come from permanent or temporary storage.

---

## Function Signature

```cpp
template <typename T>
void createGetConfigListener();
```

---

## Template Parameters

| Name | Description                                                                                 |
|:----:|---------------------------------------------------------------------------------------------|
| `T`  | The type of the configuration value to handle (e.g., `int`, `std::string`, custom struct). |

---

## Parameters

This function has **no** runtime parameters.

---

## Returns

```cpp
void
```

---

## Behavior & Errors

| Condition                                     | Action                                                                                       |
|-----------------------------------------------|----------------------------------------------------------------------------------------------|
| `e->getUseInternal() == true`                 | Calls `config::get<T>(e->getKey())` to fetch a **persistent** configuration value.           |
| `e->getUseInternal() == false`                | Calls `config::getTemp<T>(e->getKey())` to fetch a **temporary** (override) value.           |
| Retrieval fails (no value returned)           | Listener immediately returns `ListenerResult::Stop` without setting a value.                |
| Retrieval succeeds (`Optional<T>` contains data) | Calls `e->setValue(res.unwrap())`, then returns `ListenerResult::Stop`.                      |

> **Note:**  
> - The listener always returns `ListenerResult::Stop`, preventing any further listeners from handling the same event.  
> - The code assumes `config::get<T>` and `config::getTemp<T>` return an optional-like wrapper (e.g., `std::optional<T>` or a custom `Result<T>`) with `operator bool()` and `unwrap()`.  

### Exceptions

- **`config::get<T>` or `config::getTemp<T>`**  
  These functions may throw if the underlying storage is corrupted, if the key lookup fails catastrophically, or if the type `T` is not supported.  
- **`res.unwrap()`**  
  Calling `unwrap()` on an empty result is undefined behavior; however, this code guards against it by checking `if (!res)` before unwrapping.

---

## Examples

### 1. Listening for an `int` Configuration

```cpp
#include "events/RequestConfigValueEvent.hpp"
#include "config/Config.hpp"

// Instantiate the listener for int values
createGetConfigListener<int>();

// Elsewhere in the code, request an 'int' config:
events::RequestConfigValueEvent<int> ev("max_connections", /*useInternal=*/true);
EventBus::post(&ev);
if (ev.hasValue()) {
    int maxConns = ev.getValue();
    std::cout << "Max connections: " << maxConns << std::endl;
} else {
    std::cout << "Configuration 'max_connections' not found." << std::endl;
}
```

### 2. Listening for a `std::string` Configuration

```cpp
#include "events/RequestConfigValueEvent.hpp"
#include "config/Config.hpp"

// Register listener for std::string config requests
createGetConfigListener<std::string>();

// Request a temporary override for the welcome message
events::RequestConfigValueEvent<std::string> strEvt("welcome_message", /*useInternal=*/false);
EventBus::post(&strEvt);
if (strEvt.hasValue()) {
    std::cout << "Welcome: " << strEvt.getValue() << std::endl;
} else {
    std::cout << "No temporary welcome message set." << std::endl;
}
```

---

## Notes & Implementation Details

- **Lifecycle Management**  
  The listener is dynamically allocated (`new EventListener<...>`) and is assumed to be owned and cleaned up by the event system (e.g., an `EventBus` or listener registry).
- **ListenerResult**  
  Returning `ListenerResult::Stop` ensures this is the only listener to handle `RequestConfigValueEvent<T>` events for type `T`.
- **Type Safety**  
  Because this is a template function, you must explicitly instantiate it (or rely on argument-dependent lookup when posting events) for each type `T` you wish to support.
- **Ordering**  
  Register this listener **before** any components that emit `RequestConfigValueEvent<T>` to ensure they always get handled.
- **Thread Safety**  
  If your application is multi-threaded, ensure that the underlying `config::get` and `config::getTemp` implementations are thread-safe (e.g., protected by mutexes or using lock-free structures).

---

*End of `createGetConfigListener<T>()` Documentation*

# createGetRiftVariableListener

```markdown
# `createGetRiftVariableListener`

## Overview
`createGetRiftVariableListener` registers an event listener that responds to `events::GetRiftVariableEvent<T>` requests by fetching the named Rift variable from `labels::VariableManager`. Depending on the template parameter `T`, it validates the stored value’s type, converts it as needed, and populates the event’s result with either the correctly typed value (`Ok`) or an error message (`Err`). The listener stops further propagation by returning `ListenerResult::Stop`.

## Parameters
This function takes no runtime parameters.

- **Template Parameter `T`**: The expected type of the Rift variable requested by the event. Supported types are:
  - `std::string`
  - `bool`
  - `int64_t`
  - `double`
  - `label::null_t`
  - `matjson::Value`

The template parameter dictates how the listener interprets and validates the stored variable before replying.

## Returns
- **`void`** — The function immediately registers an event listener and does not return any direct value itself.

## Exceptions / Errors
- Uses the event result mechanism to signal errors rather than throwing exceptions:
  - `Err("Value is not a <Type>")` if the stored variable cannot be converted to the requested type `T`.
  - `Err("Value is not null")` when `T` is `label::null_t` but the stored variable is not null.
  - `Err("Unsupported type")` if `T` is not one of the explicitly handled types (string, boolean, integer, float, null, or JSON value).

Any runtime failures inside `labels::VariableManager::getVariable` (e.g., missing variable or internal errors) are propagated implicitly through its API and should be handled or logged by that subsystem.

## Examples

### Example 1: Listening for a string Rift variable
```cpp
createGetRiftVariableListener<std::string>();
```
When a `GetRiftVariableEvent<std::string>` is dispatched, the listener fetches the named variable and ensures it is a string. If successful, the event result receives `Ok("actual string value")`; otherwise, it receives `Err("Value is not a String")`.

### Example 2: Listening for a JSON representation
```cpp
createGetRiftVariableListener<matjson::Value>();
```
This registers a listener that always converts the stored Rift variable to a `matjson::Value`, regardless of the underlying type, and replies with `Ok(jsonRepresentation)`. This is useful for passing variables through scripts or network layers that consume JSON.

## Notes
- The listener uses a `HANDLE_CASE` macro to consolidate type checking and result setting for primitive types (`String`, `Boolean`, `Integer`, `Float`).
- When `T` is `label::null_t`, the listener only succeeds if the stored variable is explicitly null; otherwise, it returns a descriptive error.
- For `matjson::Value`, the stored variable is converted to JSON without additional type validation, so even complex Rift variables can be serialized in one go.
- The listener always returns `ListenerResult::Stop`, preventing subsequent listeners from running for the same event.
- Because the listener is created with `new EventListener`, it assumes that the underlying event system manages ownership and lifetime.

# createSetConfigListener

# `createSetConfigListener`

## Overview
The `createSetConfigListener` function registers an event listener that responds to `events::SetConfigValueEvent<T>` notifications. When triggered, it updates the configuration system—either persisting the change or applying it temporarily—based on the event payload. This mechanism enables consumers to request configuration changes via centralized event propagation.

The function is templated on `T`, so it can be instantiated for any type of value the configuration system supports.

## Parameters
This function does not take any parameters.

## Returns
- **Type:** `void`
- **Description:** The function only sets up an event listener and does not return a value.

## Exceptions / Errors
- This implementation assumes that `config::set<T>` and `config::setTemp<T>` do not throw exceptions. If either call can throw, exception handling should be added at the call site or inside the listener to avoid unwinding through the event dispatch system.
- The function relies on the event system being properly initialized. If the dispatcher is not ready, the listener may never be invoked.

## Examples

### Example 1: Registering a listener for integer configuration values
```cpp
createSetConfigListener<int>();
```
After calling this, any `events::SetConfigValueEvent<int>` emitted will update the corresponding integer configuration entry. The listener checks `getUseInternal()` to decide between persistent and temporary updates.

### Example 2: Using the listener in a configuration subsystem
```cpp
// Somewhere during initialization
createSetConfigListener<std::string>();
createSetConfigListener<bool>();
```
By instantiating the listener for different types, the system can respond to string and boolean configuration change requests emitted as events. This keeps configuration changes centralized and thread-safe, assuming the event dispatching mechanism enforces those guarantees.

## Notes
- The listener immediately stops further propagation by returning `ListenerResult::Stop`, ensuring that the first handler to process the event takes full responsibility for applying the configuration change.
- `getUseInternal()` controls whether the change is applied permanently (`config::set<T>`) or temporarily (`config::setTemp<T>`). This allows callers to request non-persistent overrides without affecting the underlying configuration.
- The event listener is allocated via `new` without storing the pointer, suggesting that the event system manages its lifetime. Ensure that the event system takes ownership to prevent leaks.
- Because the listener uses a lambda, capturing is minimal; no external state is required, keeping the listener lightweight and re-entrant.
- The template parameter `T` must match the type stored or expected by the configuration namespace for that key.

# createSetRiftVariableListener

# `createSetRiftVariableListener`

## Overview
`createSetRiftVariableListener` registers a one-shot event listener for `events::SetRiftVariableEvent<T>` events. When such an event is fired, the listener translates the event payload into operations on the central `labels::VariableManager`, either removing an existing variable or setting its value depending on the template parameter `T`. This function is typically invoked during module initialization to ensure that variable updates originating from Rift events are reflected in the application-wide label system.

## Parameters
This function has no explicit parameters.

## Returns
- **Type**: `void`  
- **Description**: The function does not return a meaningful value; it simply sets up the event listener.

## Exceptions/Errors
- None explicitly thrown. Internally, `labels::VariableManager::get()` and `rift::Value::from<T>` may trigger exceptions if their preconditions are violated (e.g., invalid value conversion), but these behaviors depend on their own implementations.

## Examples

### Example 1: Triggering a variable update
```cpp
// During initialization, ensure we listen for Rift events that set string variables.
createSetRiftVariableListener();

// Somewhere else in the system, a SetRiftVariableEvent<string> is published. The listener
// registered above will automatically capture the event and update the variable manager.
```

### Example 2: Removing a variable via a null label event
```cpp
// Register the listener for events where T = label::null_t
createSetRiftVariableListener();

// Emitting an event with label::null_t signals that the named variable should be removed.
events::SetRiftVariableEvent<label::null_t> removeEvent("myVariable");
dispatchEvent(removeEvent);
// Listener removes "myVariable" from labels::VariableManager::get().
```

## Notes
- The listener captures events using an inline lambda and immediately returns `ListenerResult::Stop` after processing, meaning it handles the event once per dispatch and does not continue propagation.
- If `T` is `label::null_t`, the listener removes the named variable; otherwise, it converts the provided value into a `rift::Value` and stores it in the variable manager.
- The listener relies on `EventListener<EventFilter<events::SetRiftVariableEvent<T>>>` to filter events by type `T`, ensuring the correct specialization of `SetRiftVariableEvent` is handled.
- Although the function accepts no arguments, it depends on the templated context in which it is defined to determine the expected `SetRiftVariableEvent` type.

# getCheats

```markdown
# `getCheats`

---

## Overview

`getCheats` provides read‑only access to the global cheat registry used throughout the application. Each entry in this registry maps a cheat identifier (string) to a callable (function or functor) that, when invoked, attempts to enable or apply that cheat and returns a boolean status indicating success or failure.

---

## Signature

```cpp
// Returns a const reference to the global map of cheat name → cheat function.
const std::map<std::string, StdFunction<bool()>>& getCheats();
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type                                                    | Description                                                                                               |
|---------------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| `const std::map<std::string, StdFunction<bool()>>&`     | A constant reference to the global cheat map (`g_cheats`). Keys are cheat names; values are bool‑returning callables. |

---

## Exceptions / Errors

`getCheats` itself does **not** throw any exceptions under normal operation. However, beware of:

- **Out-of-memory** when the underlying map is reallocated (not thrown by this accessor, but by any mutating operations on `g_cheats` elsewhere).
- **Undefined behavior** if other threads are modifying the map concurrently without synchronization. Concurrent read‐only access is safe; modifying write access must be synchronized externally.

---

## Examples

### Example 1: Listing All Available Cheats

```cpp
#include <iostream>
#include <map>
#include <string>

// Suppose getCheats() is declared in "CheatManager.h"
#include "CheatManager.h"

void listAllCheats()
{
    // Retrieve the read-only cheat map
    const auto& cheats = getCheats();

    std::cout << "Available Cheats:\n";
    for (const auto& entry : cheats)
    {
        std::cout << "  • " << entry.first << "\n";
    }
}

// Usage
int main()
{
    listAllCheats();
    return 0;
}
```

### Example 2: Invoking a Specific Cheat by Name

```cpp
#include <iostream>
#include <string>
#include <map>

// Suppose getCheats() is declared in "CheatManager.h"
#include "CheatManager.h"

bool applyCheat(const std::string& cheatName)
{
    const auto& cheats = getCheats();
    auto it = cheats.find(cheatName);

    if (it == cheats.end())
    {
        std::cerr << "Cheat not found: " << cheatName << "\n";
        return false;
    }

    // Invoke the cheat function and return its success/failure
    return it->second();
}

int main()
{
    std::string desiredCheat = "InfiniteLives";

    if (applyCheat(desiredCheat))
        std::cout << "Cheat '" << desiredCheat << "' applied successfully!\n";
    else
        std::cout << "Failed to apply cheat '" << desiredCheat << "'.\n";

    return 0;
}
```

---

## Notes

- **Global Storage**: Internally, cheats are stored in a global variable, typically declared as:
  ```cpp
  static std::map<std::string, StdFunction<bool()>> g_cheats;
  ```
- **Const Reference**: Returning a const reference avoids copying the entire map, ensuring efficient read‑only access.
- **Mutation**: To add, remove, or modify cheats, use the appropriate registration or deregistration functions (e.g., `registerCheat`, `unregisterCheat`) provided elsewhere in the codebase. Direct mutation of `g_cheats` without proper synchronization may lead to data races.
- **Thread Safety**: Concurrent read accesses via `getCheats()` are safe. Any concurrent modifications must be externally synchronized (e.g., via mutexes).
- **StdFunction Alias**: `StdFunction<bool()>` is assumed to be an alias for `std::function<bool()>`. Adjust as needed if your project uses a custom function wrapper.

---
```