# find

```markdown
# `find`

Retrieves a weak pointer to a hack object whose identifier matches the given string view.

---

## Overview

The `find` method searches through a collection of hacks (returned by `getHacks()`) and returns a `WeakHackPtr` to the first hack whose identifier (`getId()`) exactly matches the provided `std::string_view`. If no such hack is found, an empty (null) `WeakHackPtr` is returned.

This function is typically part of a hack or plugin manager class that maintains a registry of hack objects, each identified by a unique string ID.

---

## Syntax

```cpp
WeakHackPtr find(std::string_view id);
```

---

## Parameters

| Name | Type              | Description                                          |
|------|-------------------|------------------------------------------------------|
| `id` | `std::string_view`| The identifier of the hack to look up. Must exactly match `Hack::getId()`. |

---

## Return Value

| Type           | Description                                                                                 |
|----------------|---------------------------------------------------------------------------------------------|
| `WeakHackPtr`  | A weak pointer to the hack whose ID matches `id`. If no matching hack is found, returns an empty (null) `WeakHackPtr`. |

---

## Exceptions / Errors

- **No exceptions are thrown by `find` itself** under normal operation.
- However, if `getHacks()` or `hack->getId()` throw (due to out‑of‑memory, custom error logic, etc.), those exceptions will propagate to the caller.
- **Note:** Comparing two `std::string_view` objects via `operator==` does not allocate and does not throw.

---

## Examples

### Example 1: Retrieving and using a hack

```cpp
#include <iostream>

// Assume HackManager is a class that provides getHacks() and find()
HackManager manager;

// Look up the hack with ID "infinite_health"
auto weakHack = manager.find("infinite_health");

if (auto hack = weakHack.lock()) {
    std::cout << "Activated hack: " << hack->getId() << "\n";
    hack->activate();
} else {
    std::cerr << "Error: Hack 'infinite_health' not found or has expired.\n";
}
```

### Example 2: Checking existence without locking

```cpp
// Quickly check if the hack exists without immediately locking
auto weakSpeedHack = manager.find("super_speed");
if (weakSpeedHack.expired()) {
    std::cout << "super_speed hack is not available.\n";
} else {
    std::cout << "super_speed hack is registered.\n";
}
```

### Example 3: Handling a missing hack

```cpp
auto missing = manager.find("ghost_mode");
if (!missing.lock()) {
    // perform fallback or logging
    Logger::warn("Requested hack 'ghost_mode' does not exist in the system.");
}
```

---

## Notes

- **Search complexity**: This implementation performs a linear search (O(N)) over the collection returned by `getHacks()`. For large numbers of hacks or frequent lookups, consider using an associative container (e.g., `std::unordered_map<std::string, WeakHackPtr>`) keyed by ID for O(1) average‑time lookups.
- **Thread safety**: If `getHacks()` or the underlying container is modified concurrently (e.g., adding/removing hacks), ensure proper synchronization (mutexes, locks, etc.) to avoid data races or iterator invalidation.
- **Lifetime considerations**: The returned `WeakHackPtr` does **not** extend the lifetime of the hack. Callers should lock() the weak pointer to obtain a `std::shared_ptr` before using the hack. Always check for expiration.
- **Case sensitivity**: The comparison `hack->getId() == id` is case-sensitive. Ensure that the caller supplies the correct casing or normalize IDs before lookup if case-insensitive matching is desired.
- **Empty return**: Returning `{}` yields a default-constructed `WeakHackPtr` equivalent to `WeakHackPtr(nullptr)`. You can check this via `expired()` or by attempting `lock()`.

---
```

# firstHooks

# `firstHooks`

---

## Overview

`firstHooks` is a utility function designed to adjust the execution priority of specified hooks within a collection. Given a mapping of hook identifiers to their corresponding `geode::Hook` instances, it locates each requested hook by name and assigns it the predefined `FIRST_HOOK_PRIORITY`. If a named hook is not found in the map, a warning is emitted to the log.

This function is particularly useful when you need to ensure that certain hooks fire before any others, for example to establish core behaviors or to override default behavior early in the hook dispatch sequence.

---

## Function Signature

```cpp
void firstHooks(
    std::map<std::string, std::shared_ptr<geode::Hook>>& hooks,
    std::string_view className,
    std::initializer_list<std::string_view> funcs
);
```

---

## Parameters

| Name       | Type                                                               | Description                                                                                              |
|------------|--------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|
| `hooks`    | `std::map<std::string, std::shared_ptr<geode::Hook>>&`             | A map from fully qualified hook names (`"<ClassName>::<FuncName>"`) to their `geode::Hook` instances.    |
| `className`| `std::string_view`                                                 | The name of the class in which the hooks reside. Used to build the fully qualified hook name.            |
| `funcs`    | `std::initializer_list<std::string_view>`                          | A list of function (hook) names within `className` whose priority should be set to `FIRST_HOOK_PRIORITY`.|

---

## Returns

```cpp
void
```

This function does not return a value. It operates by side effect on the `hooks` map and logs warnings for missing hooks.

---

## Exceptions / Errors

- **No exceptions thrown**: This function does not throw C++ exceptions.
- **Warning logs**: If a hook name constructed from `className` and a `funcs` entry is not found in the `hooks` map, a warning is issued via `geode::log::warn`. Example warning message:
  
  ```
  Hook '<FuncName>' not found in class '<ClassName>'
  ```

---

## Examples

### Example 1: Promoting Initialization Hooks

Suppose you have a set of initialization hooks in class `GameStartup` that must run before any other game-loading logic:

```cpp
#include <geode/hook.hpp>
#include <map>
#include <memory>

void setupGameStartupHooks() {
    // Assume these hooks were registered elsewhere
    extern std::map<std::string, std::shared_ptr<geode::Hook>> g_hooks;

    // Elevate OnPreStart and OnLoadAssets to first priority
    firstHooks(
        g_hooks,
        "GameStartup",
        { "OnPreStart", "OnLoadAssets" }
    );
}
```

### Example 2: Overriding Default UI Hooks

You have default user interface hooks in `UIRenderer` and you want your custom drawing hooks to run before the defaults:

```cpp
#include <geode/hook.hpp>
#include <map>
#include <memory>

void overrideUIRendererHooks() {
    // Global hooks map populated during module initialization
    extern std::map<std::string, std::shared_ptr<geode::Hook>> g_hooks;

    firstHooks(
        g_hooks,
        "UIRenderer",
        {
            "drawMainMenu",
            "drawHUD",
            "drawSettingsPanel"
        }
    );
}
```

---

## Notes

- **`FIRST_HOOK_PRIORITY`**: This macro (or constant) must be defined elsewhere in your codebase (typically provided by the Geode framework). It represents the highest priority tier, ensuring these hooks run before all others.
- **Fully Qualified Names**: The key lookup in the `hooks` map relies on the format `"<ClassName>::<FunctionName>"`. Ensure consistency between registration and invocation.
- **Thread Safety**: This function modifies the priority of existing hooks in-place. If you are using hooks across multiple threads, synchronize access to the `hooks` map appropriately.
- **Logging**: Uses `geode::log::warn` for missing hooks. Make sure the Geode logging system is initialized before calling this function to capture warnings.

---

*End of Documentation*

# firstHooksAll

# `firstHooksAll`

```cpp
void firstHooksAll(std::map<std::string, std::shared_ptr<geode::Hook>>& hooks);
```

---

## Overview

`firstHooksAll` is a utility function that iterates over all `geode::Hook` instances stored in a `std::map` and sets each hook’s priority to `FIRST_HOOK_PRIORITY`. This guarantees that every hook in the provided collection will execute with the highest (earliest) possible priority.

---

## Signature

```cpp
void firstHooksAll(std::map<std::string, std::shared_ptr<geode::Hook>>& hooks);
```

---

## Parameters

| Name  | Type                                                                    | Description                                                                                     |
|-------|-------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| hooks | `std::map<std::string, std::shared_ptr<geode::Hook>>&`                  | A map of hook identifiers (keys) to shared pointers of `geode::Hook` objects (values). All hooks in this map will have their priority set to `FIRST_HOOK_PRIORITY`. |

---

## Returns

```cpp
void
```

This function does not return a value. It modifies the priority of each hook in place.

---

## Exceptions / Error Handling

- This function itself does **not** perform any explicit error handling and does not throw exceptions directly.
- However, if any underlying call to `geode::Hook::setPriority(...)` throws (for example, due to an invalid priority value), that exception will propagate to the caller.
- Ensure that `FIRST_HOOK_PRIORITY` is a valid priority constant accepted by `geode::Hook::setPriority`.

---

## Examples

### Example 1: Basic Usage

Set all hooks in a map to the highest priority:

```cpp
#include <iostream>
#include <map>
#include <memory>
#include "geode/Hook.hpp"      // Hypothetical header for geode::Hook
#include "firstHooksAll.hpp"   // Header declaring firstHooksAll

int main() {
    // Create a map of hooks
    std::map<std::string, std::shared_ptr<geode::Hook>> hooks;
    hooks["onGameStart"] = std::make_shared<geode::Hook>("onGameStart");
    hooks["onPlayerDeath"] = std::make_shared<geode::Hook>("onPlayerDeath");

    // Before: default priorities
    for (auto const& [name, hook] : hooks) {
        std::cout << name << " priority (before): " << hook->getPriority() << "\n";
    }

    // Set all hooks to FIRST_HOOK_PRIORITY
    firstHooksAll(hooks);

    // After: all priorities should now be FIRST_HOOK_PRIORITY
    for (auto const& [name, hook] : hooks) {
        std::cout << name << " priority (after): " << hook->getPriority() << "\n";
    }

    return 0;
}
```

### Example 2: Integrating with a Plugin System

Imagine a plugin manager where you want your custom hooks to always run before any other hooks registered by third-party plugins.

```cpp
#include <map>
#include <memory>
#include "geode/Hook.hpp"
#include "PluginManager.hpp"
#include "firstHooksAll.hpp"

void registerCustomHooks(PluginManager& manager) {
    // Manager returns a map of all registered hooks (including 3rd‑party).
    auto hooks = manager.getAllHooks();

    // Force all hooks in this collection to run first.
    firstHooksAll(hooks);

    // Re-register them back so the manager uses the updated priorities.
    manager.registerHooks(std::move(hooks));
}
```

---

## Notes

- **C++20 Ranges**: Internally, `firstHooksAll` uses the C++20 `<ranges>` adaptor `std::views::values` to iterate directly over the map’s values:
  ```cpp
  for (auto& hookPtr : hooks | std::views::values) {
      hookPtr->setPriority(FIRST_HOOK_PRIORITY);
  }
  ```
- **In-Place Modification**: The function mutates the input map **in place**, so no new container is created or returned.
- **Thread Safety**: If `hooks` is shared across threads, ensure proper synchronization before calling `firstHooksAll`, as it will modify each `geode::Hook` object.
- **Priority Constant**: `FIRST_HOOK_PRIORITY` must be defined in scope (e.g., as a global constant or enum) and be compatible with `geode::Hook::setPriority`.
- **Exception Safety**: If setting a priority on one hook fails, the exception will propagate and may leave some hooks already updated. Callers should be prepared to handle such exceptions if they need transactional guarantees.

---

*Generated on [Date]* by an expert software engineer.

# getCheatingHacks

```markdown
# `getCheatingHacks`

## Overview
`getCheatingHacks` provides access to a singleton list (static vector) of “cheating” hack objects, represented by `HackPtr`. On the first call, the underlying container is zero‑initialized; subsequent calls return the same container instance. This function is often used to register, enumerate, or inspect a global repository of hack implementations at runtime.

---

## Declaration
```cpp
// Returns a reference to the global list of cheating hacks.
std::vector<HackPtr>& getCheatingHacks();
```

---

## Parameters
This function takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns
| Type                         | Description                                                       |
|------------------------------|-------------------------------------------------------------------|
| `std::vector<HackPtr>&`      | A reference to the static, global container holding `HackPtr` items. |

---

## Exceptions / Errors
This function does **not** throw any exceptions.  
- The local static initialization of the vector is guaranteed to be thread-safe in C++11 (and later) per the standard.  
- Modifying the returned vector in a multithreaded environment may require external synchronization (mutex, critical section, etc.) to avoid data races.

---

## Usage Examples

### Example 1: Registering a New Cheat Hack
```cpp
#include <iostream>
#include <vector>
#include "HackPtr.h"      // your smart‐pointer alias/definition
#include "getCheatingHacks.h"

int main() {
    HackPtr myCoolHack = std::make_shared<MyCoolHack>();
    
    // Register the hack
    getCheatingHacks().push_back(myCoolHack);

    std::cout << "Registered a new cheat hack!\n";
    return 0;
}
```

### Example 2: Iterating Over All Registered Hacks
```cpp
#include <iostream>
#include "HackPtr.h"
#include "getCheatingHacks.h"

void listAllCheats() {
    const auto& hacks = getCheatingHacks();
    std::cout << "Total hacks loaded: " << hacks.size() << "\n";
    for (size_t i = 0; i < hacks.size(); ++i) {
        std::cout << " - Hack[" << i << "]: " << hacks[i]->getName() << "\n";
    }
}

int main() {
    listAllCheats();
    return 0;
}
```

---

## Notes
1. **Singleton Pattern**  
   The use of a function‑local `static std::vector<HackPtr>` implements a lazy‑initialized singleton. The container lives for the duration of the program.

2. **Thread-Safety**  
   - C++11 and later guarantee that the local static variable is initialized in a thread-safe manner.  
   - **However**, any subsequent modifications (e.g., `push_back`, `erase`) are **not** inherently thread-safe and must be protected by your own synchronization primitives if accessed concurrently.

3. **Lifetime Management**  
   - The function returns a reference to the single static instance; do **not** delete or reassign it.  
   - All `HackPtr` instances stored inside must be managed via shared pointers (or another RAII mechanism) so that memory is correctly reclaimed at program termination (or when hacks are explicitly removed).

4. **Use Cases**  
   - Dynamic registration of cheats/plugins upon program startup or module load.  
   - Centralized inspection or batch‑processing of all registered hack objects.  
   - Clearing or reloading the hack list in diagnostic or testing scenarios.

---

*End of documentation for `getCheatingHacks`.*
```

# getHacks

# `getHacks`

Retrieves a reference to the singleton container that holds all registered hacks in the system. This function provides global, on‐demand access to a static `std::vector<HackPtr>`, allowing you to add, remove, or iterate over your hacks from anywhere in your codebase.

---

## Overview

```cpp
std::vector<HackPtr>& getHacks() {
    static std::vector<HackPtr> hacks;
    return hacks;
}
```

- **Purpose**  
  - Maintains a single, shared list of `HackPtr` instances.
  - Ensures that the vector is constructed at first use and lives for the remainder of the program’s execution.
  - Provides a convenient global registry for any part of your application to register or query hacks without passing the container around.

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type                   | Description                                                                                           |
|:-----------------------------:|-------------------------------------------------------------------------------------------------------|
| `std::vector<HackPtr>&`       | A reference to the static vector that holds all registered `HackPtr` instances.                       |

---

## Exceptions / Errors

- This function itself does **not** explicitly throw any exceptions.
- **However**, operations on the returned `std::vector<HackPtr>` (e.g., `push_back`, `emplace_back`, `operator[]`) may throw:
  - `std::bad_alloc` if memory allocation fails.
  - Exceptions thrown by copy/move constructors of `HackPtr` (if any).

---

## Examples

### 1. Registering a New Hack

```cpp
#include <memory>

// Suppose MyHack derives from a base Hack class and uses shared_ptr
struct MyHack : public Hack {
    void execute() override { /* ... */ }
};

void registerMyHack() {
    // Create and register a new hack instance
    auto hackPtr = std::make_shared<MyHack>();
    getHacks().push_back(hackPtr);
}
```

### 2. Iterating Over All Registered Hacks

```cpp
void runAllHacks() {
    for (auto const& hack : getHacks()) {
        if (hack) {
            hack->execute();
        }
    }
}
```

### 3. Clearing the Hack Registry

```cpp
void clearHacks() {
    getHacks().clear();
}
```

---

## Notes

- **Static Lifetime**  
  The vector is created the first time `getHacks()` is called and destroyed automatically when the program terminates (i.e., static deinitialization).
- **Thread Safety**  
  - The C++11 standard guarantees thread-safe initialization of function‐local static variables.  
  - Access/modification of the vector **after** initialization is **not** thread-safe. If multiple threads may register or iterate simultaneously, you must synchronize (e.g., with a mutex).
- **Global State Considerations**  
  - Using a global static container introduces hidden dependencies. Consider whether dependency injection or an explicit registry class better suits large codebases.
- **No Copy Overhead**  
  By returning a reference, the function avoids copying the vector on each call.

---

*End of Documentation*

# getUpdatedHacks

# `getUpdatedHacks`

```cpp
std::vector<HackPtr>& getUpdatedHacks() {
    static std::vector<HackPtr> hacks;
    return hacks;
}
```

---

## Overview

`getUpdatedHacks` provides global, reusable access to a collection of updated hack pointers (`HackPtr`). Internally, it uses a function‑local `static` vector to ensure that the same container is returned on every call. This allows different parts of the codebase to:

- **Register** new or modified hacks for later processing  
- **Iterate** over all hacks that have been marked “updated”  
- **Clear** the list once processing is complete  

---

## Signature

```cpp
std::vector<HackPtr>& getUpdatedHacks();
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type                         | Description |
|:----------------------------:|:-----------:|
| `std::vector<HackPtr>&`      | A reference to the internal, static vector that holds pointers (`HackPtr`) to all currently updated hacks. |

---

## Exceptions / Errors

- **No exceptions** are thrown by this function itself.
- **Thread‑safety of initialization**  
  - In **C++11 and later**, the function‑local `static` variable is initialized in a thread‑safe manner.
  - In **pre‑C++11**, concurrent calls during initialization may lead to a race condition.
- **Concurrent modifications**  
  - Accessing or modifying the returned vector (`push_back`, `clear`, iteration, etc.) from multiple threads **without** external synchronization **is undefined behavior** (data races).

---

## Examples

### 1. Registering a New Updated Hack

```cpp
#include <memory>

// Somewhere in your code you create or modify a hack:
HackPtr newHack = std::make_shared<Hack>("Exploit###", /* parameters */);

// Register it for later processing
getUpdatedHacks().push_back(newHack);
```

### 2. Processing All Updated Hacks and Clearing the List

```cpp
// Iterate through all updated hacks
for (const HackPtr& hack : getUpdatedHacks()) {
    hack->apply();      // perform whatever “update” logic is needed
    hack->logStatus();  // logging, debugging, etc.
}

// After processing, clear the list so we only see new updates next time
getUpdatedHacks().clear();
```

### 3. Thread‑Safe Access (Using a Mutex)

```cpp
#include <mutex>

static std::mutex g_hacksMutex;

// Thread A: adding a hack
{
    std::lock_guard<std::mutex> lock(g_hacksMutex);
    getUpdatedHacks().push_back(std::make_shared<Hack>("ThreadA_Hack"));
}

// Thread B: iterating and clearing
{
    std::lock_guard<std::mutex> lock(g_hacksMutex);
    for (auto& hack : getUpdatedHacks()) {
        hack->processThreadSafe();
    }
    getUpdatedHacks().clear();
}
```

---

## Notes

- **Lifetime**  
  The `static` vector lives for the duration of the program, so any references or iterators obtained remain valid until the program terminates or until you modify the container (e.g., `clear()`, `push_back()`, etc.).
- **Direct Reference**  
  Since you get a direct reference to the internal container, **any** modification (insertion, deletion, sorting) affects the global state of updated hacks.
- **Initialization Semantics**  
  - In C++11 and newer, function‑local statics are initialized the first time control passes through the declaration and that initialization is thread‑safe.
  - In older standards, consider synchronizing the first call if multiple threads might race on initialization.
- **Potential Memory Growth**  
  If you forget to clear the vector after processing, it can grow unbounded. Always clear stale entries once they’ve been handled.
- **Alternative Designs**  
  For stricter encapsulation or to avoid global state, consider wrapping this in a singleton class or passing an explicit context object instead of using a static.

# initializeHacks

```markdown
# `initializeHacks`

## Overview
`initializeHacks` prepares and initializes every registered hack in the system. It first sorts the shared hack registry by priority (and by ID when priorities are equal), guaranteeing deterministic initialization order. After sorting, each hack in the registry is initialized via its `init()` method. Once initialization completes, the global `s_lateInit` flag is set to `true`, indicating that hack initialization has finished.

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

## Returns

| Return Type | Description |
|:-----------:|-------------|
| `void`      | No value is returned. The function performs initialization side effects on the shared hack registry. |

## Exceptions / Errors
- The function itself does not explicitly throw.
- Internally:
  - `std::ranges::sort` may throw `std::bad_alloc` if it needs to allocate memory.
  - If any hack’s `init()` implementation throws, that exception propagates outward.
  - Hack-related operations may also throw depending on their internal logic.

## Examples

### 1. Basic Initialization Flow
```cpp
// Somewhere during startup
void startApplication() {
    // Ensure all hacks are sorted and initialized before the rest of the system runs
    initializeHacks();

    // After this point, s_lateInit is true and hacks are ready for use
    runMainLoop();
}
```

### 2. Reinitializing After Dynamic Registration (if supported)
```cpp
void registerNewHackAndReinitialize() {
    auto& hacks = getHacks();
    hacks.push_back(std::make_shared<MyDynamicHack>());

    // Call initializeHacks to re-sort and initialize the newly registered hack.
    initializeHacks();
}
```

## Notes
- Relies on `getHacks()` to provide the global registry (`std::vector<HackPtr>&`).
- Sorting ensures predictable initialization order based on priority and ID, which can be important when dependencies exist between hacks.
- Each hack’s `init()` method is responsible for internal setup; errors there will bubble up.
- `s_lateInit` is a global flag (presumably `bool`) that tracks whether hack initialization has been performed.
- Thread safety: calling `initializeHacks` concurrently with hack registration/iteration is unsafe unless externally synchronized.
```

# isLateInit

```markdown
# `isLateInit()`

Returns whether the system (or subsystem) has been flagged for “late initialization.”

---

## Overview

`isLateInit()` is a simple accessor that reports if the late‐initialization mode has been enabled. Internally, it reads the value of a static boolean flag (`s_lateInit`) that your application or framework sets during its startup/configuration phase. This function does **not** modify any state; it only returns the current value of `s_lateInit`.

---

## Signature

```cpp
bool isLateInit();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| –         | –    | –           |

---

## Returns

| Return Type | Description |
| :---------- | :---------- |
| `bool`      | `true` if the system is in late-initialization mode; otherwise `false`. |

---

## Exceptions / Errors

`isLateInit()` is a trivial getter. It does **not** throw any exceptions, nor does it perform any error checking. It simply returns the value of the internal flag.

---

## Examples

Below are two common usage scenarios. In these snippets, assume `s_lateInit` is managed elsewhere (for example, in an initialization routine).

### Example 1: Simple status check

```cpp
#include <iostream>

// Forward declaration (or include the header where isLateInit() is declared)
bool isLateInit();

int main() {
    if (isLateInit()) {
        std::cout << "Late initialization is enabled.\n";
    } else {
        std::cout << "Normal initialization path.\n";
    }
    return 0;
}
```

### Example 2: Conditional setup based on late-init mode

```cpp
#include <iostream>

// Suppose this function configures subsystems differently when lateInit is true.
void configureSubsystems(bool lateInit);

int main() {
    // ... some startup code that may set s_lateInit ...
    
    bool lateInitMode = isLateInit();
    
    // Pass the flag to relevant components:
    configureSubsystems(lateInitMode);
    
    // Rest of application logic
    // ...
    return 0;
}
```

---

## Notes

- **Static flag**  
  `isLateInit()` reads from a static Boolean variable named `s_lateInit`. That variable must be defined and managed (set/reset) elsewhere in your codebase—typically in your initialization logic or configuration manager.
  
- **Thread safety**  
  Reading a `bool` is atomic on most platforms, but if you modify `s_lateInit` concurrently from multiple threads, you should guard writes (and possibly reads) with a mutex or use `std::atomic<bool>` to avoid data races.
  
- **No side effects**  
  Since this function only returns a stored flag, it has no side effects. You can safely call it multiple times without altering program state.
  
- **Performance**  
  This is an O(1) operation (a single memory read), so it is extremely cheap and suitable for use in performance‑critical code paths.

---
```

# lateInitializeHacks

# `lateInitializeHacks`

## Overview
`lateInitializeHacks` traverses the global registry of hacks (accessible via `getHacks()`) and invokes the `lateInit()` method on each registered `Hack` instance. This utility is typically used during the later stages of application startup or when hacks need to perform deferred initialization that depends on other systems being initialized first. It centralizes the “late initialization” step for all hacks so that individual consumers don’t need to manage this phase manually.

## Parameters
This function takes **no parameters**.

## Returns
This function returns **nothing** (`void`). It performs its action purely through side effects.

## Exceptions / Errors
- `lateInitializeHacks` itself does not throw directly.
- `hack->lateInit()` may throw if any hack’s late initialization routine throws.
- If the `getHacks()` container is modified concurrently from other threads while iterating, data races may occur. Synchronization is required for thread-safe access to the hack registry.

## Examples

```cpp
void initializeSubsystems() {
    // Ensure all hacks perform their deferred startup logic
    lateInitializeHacks();
}
```

```cpp
void registerAndLateInitHack() {
    auto hack = std::make_shared<CustomHack>();
    getHacks().push_back(hack);

    // Immediately perform late initialization for all registered hacks
    lateInitializeHacks();
}
```

## Notes
- Iterates over the vector returned by `getHacks()` and calls `lateInit()` on each `HackPtr`.
- Assumes that `HackPtr` is a smart pointer (e.g., `std::shared_ptr`) and that each hack is non-null; if null pointers exist, consider adding null checks before calling `lateInit()`.
- Because it iterates over the global registry, ensure all hacks that require late initialization are registered before calling this function.
- If hacks are added concurrently while this function runs, external synchronization must be provided to avoid data races.

# registerHack

```markdown
# `registerHack`

```cpp
void registerHack(HackPtr&& hack);
```

## Overview
`registerHack` takes ownership of a newly created hack (via an rvalue‐reference `HackPtr&&`) and appends it to the global hack registry (the vector returned by `getHacks()`). If the system is already in the “late‐init” phase (i.e. `s_lateInit == true`), the hack’s `init()` method will be invoked immediately after registration. Otherwise, its initialization is deferred until the late‐init stage.

---

## Parameters

| Name   | Type        | Description                                                                                         |
|:------:|:-----------:|:----------------------------------------------------------------------------------------------------|
| `hack` | `HackPtr&&` | An rvalue‐reference to a hack pointer (e.g. a `std::shared_ptr<Hack>` or `std::unique_ptr<Hack>`). Ownership is transferred into the global registry. |

---

## Return Value
`void`

---

## Exceptions / Errors
- **`std::bad_alloc`**  
  Thrown by `std::vector::push_back` if memory allocation fails.
- **Exceptions from `HackPtr` move/copy constructor**  
  If your smart‐pointer or custom pointer type throws during relocation.
- **Exceptions from `hack->init()`**  
  If `s_lateInit == true`, `init()` is called immediately and may throw based on your hack’s initialization logic.

---

## Examples

### Example 1: Register a Hack Before Late‐Init
```cpp
#include <memory>

// Custom hack implementation
struct MyHack : public Hack {
    void init() override {
        // Deferred initialization logic
    }
    void execute() override {
        // Runtime behavior
    }
};

void setupHacks() {
    // At this point, s_lateInit == false (init is deferred)
    auto hackPtr = std::make_shared<MyHack>();
    registerHack(std::move(hackPtr));
    // MyHack::init() has NOT been called yet; it will run later in the engine's late‐init phase.
}
```

### Example 2: Register a Hack After Late‐Init
```cpp
#include <memory>

// Assume s_lateInit is flipped to true when the engine enters its "late‐init" phase
extern bool s_lateInit;

void registerRuntimeHack() {
    // Now that s_lateInit == true, init() is called immediately upon registration
    registerHack(std::make_shared<MyHack>());
    // Internally, MyHack::init() has already been invoked before returning.
}
```

### Example 3: Iterating and Using Registered Hacks
```cpp
void runAllHacks() {
    for (auto const& hack : getHacks()) {
        if (hack) {
            hack->execute();
        }
    }
}
```

---

## Notes

### Global Registry via `getHacks()`
- Internally, `registerHack` uses the singleton‐style container from `getHacks()`:
  ```cpp
  std::vector<HackPtr>& getHacks() {
      static std::vector<HackPtr> hacks;
      return hacks;
  }
  ```
- This container is constructed on first use and lives for the duration of the program.

### Late‐Init Flag (`s_lateInit`)
- **Deferred Initialization**:  
  When `s_lateInit == false`, new hacks are simply queued in the registry.
- **Immediate Initialization**:  
  When `s_lateInit == true`, each newly registered hack has its `init()` method called right away.

### Ownership & Move Semantics
- Because the signature is `HackPtr&&`, you **must** `std::move` your hack pointer if it’s an lvalue:
  ```cpp
  HackPtr myHack = std::make_shared<MyHack>();
  registerHack(std::move(myHack));  // Transfers ownership
  ```

### Thread Safety
- C++11 guarantees that the local static vector in `getHacks()` is initialized in a thread-safe manner.
- **Subsequent** access to the vector (e.g., registering, iterating, clearing) is **not** thread-safe. Protect concurrent calls to `registerHack` (and other registry operations) with your own synchronization (e.g. a mutex).

### Exception Safety
- If an exception is thrown during `push_back` or `init()`, the registry remains in a valid state.  
- You may choose to wrap calls to `registerHack` in `try`/`catch` blocks if you need to handle initialization failures explicitly.
```


# safeHooks

```markdown
# `safeHooks`

## Overview
The `safeHooks` helper ensures that a collection of hooks receives the **safe execution priority** defined by `SAFE_HOOK_PRIORITY`. It iterates over a list of member functions (specified by their names) associated with a class, searches for each hook in the provided hook map, and raises its priority when found. Missing hooks result in a warning log entry so the caller can detect configuration issues without disrupting execution.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `hooks` | `std::map<std::string, std::shared_ptr<geode::Hook>> &` | Map of hook identifiers (typically formatted as `ClassName::FunctionName`) to hook instances. Hooks found here may have their priority modified. |
| `className` | `std::string_view` | The name of the class that owns the hooks. Used to prefix each provided function name when searching in the map. |
| `funcs` | `std::initializer_list<std::string_view>` | List of function names (without the class prefix) that should be treated as safe hooks. Each entry is combined with `className` to form the lookup key (e.g., `ClassName::FunctionName`). |

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value. It performs in-place modification of the hook objects contained in the `hooks` map.

## Exceptions / Errors
- No exceptions are thrown by `safeHooks` itself.  
- If a requested hook is absent from the `hooks` map, a warning is emitted via `geode::log::warn`. This indicates a mismatch between the provided function list and the registered hooks, but execution continues safely.

## Examples

### Example 1: Marking lifecycle hooks as safe
```cpp
std::map<std::string, std::shared_ptr<geode::Hook>> hooks = gatherHooks();
safeHooks(hooks, "Player", {"onInit", "onLevelLoad"});
```
In this example, the `Player::onInit` and `Player::onLevelLoad` hooks are searched for in the hook map. If found, their priority is set to `SAFE_HOOK_PRIORITY`.

### Example 2: Handling optional hooks with graceful logging
```cpp
safeHooks(hooks, "Enemy", {"onSpawn", "onDespawn", "onDeath"});
```
Even if `Enemy::onDespawn` is missing, the function simply logs a warning and continues, allowing the remaining hooks to be safeguarded without aborting execution.

## Notes
- The function relies on `SAFE_HOOK_PRIORITY` being defined elsewhere (typically as a constant that indicates the desired priority level for safe hooks).
- Hook identification is based on string keys formed by concatenating `className` and each `hook` name with the `::` separator (`fmt::format("{}::{}", className, hook)`).
- Because the function only updates the priority of existing hooks, callers should ensure the `hooks` map contains all necessary entries (or verify logged warnings) to avoid silent gaps.
- This utility promotes consistent handling of hook priorities and reduces boilerplate when multiple hooks on the same class must be elevated to the safe priority level.
```

# safeHooksAll

```markdown
# `safeHooksAll`

Convenience function that iterates over a collection of hooks and sets each one’s priority to a predefined “safe” priority level. This ensures that all hooks in the given map will execute at or after any non‑safe hooks, making them “safe” in terms of execution ordering.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`safeHooksAll` is a simple utility that takes a map of named `geode::Hook` instances and forces each hook’s priority to `SAFE_HOOK_PRIORITY`. This is particularly useful when you want to guarantee that these hooks run **after** all other hooks that use the default or custom priority levels.

---

## Function Signature

```cpp
#include <map>
#include <string>
#include <memory>
#include <ranges>
#include <geode/hooking/Hook.hpp>

// SAFE_HOOK_PRIORITY is assumed to be defined in geode::Hook or a related header
void safeHooksAll(std::map<std::string, std::shared_ptr<geode::Hook>>& hooks);
```

---

## Parameters

| Name    | Type                                                                 | Description                                                                                         |
|---------|----------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| `hooks` | `std::map<std::string, std::shared_ptr<geode::Hook>>&`             | A reference to a map whose values are `shared_ptr`s to `geode::Hook` instances. Each hook in this map will have its priority altered to `SAFE_HOOK_PRIORITY`. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **Null Pointer Dereference**  
  If any of the `std::shared_ptr<geode::Hook>` values in the map is null, invoking `setPriority()` on it will result in undefined behavior (typically a crash).  
- **Out-of-Range / Bad Alloc**  
  Internally, this function only iterates and sets a member; it does not allocate memory or access out‑of‑range elements. Any exceptions would originate from the `setPriority()` implementation itself (e.g., if it does input validation or throws on invalid priorities).

---

## Examples

### Example 1: Basic Usage

```cpp
#include <map>
#include <string>
#include <memory>
#include <geode/hooking/Hook.hpp>
#include "your_header_with_safeHooksAll.hpp"

int main() {
    // Prepare a set of hooks
    std::map<std::string, std::shared_ptr<geode::Hook>> hooks;
    hooks["onUpdate"]    = std::make_shared<geode::Hook>("GameLayer::update", onUpdateCallback);
    hooks["onRender"]    = std::make_shared<geode::Hook>("GameLayer::render", onRenderCallback);
    hooks["onKeyPressed"]= std::make_shared<geode::Hook>("InputManager::keyPressed", onKeyPressedCallback);

    // Mark all hooks as "safe"
    safeHooksAll(hooks);

    // Now all hooks in `hooks` will run at SAFE_HOOK_PRIORITY
    return 0;
}
```

### Example 2: Conditionally Resetting Hook Priority

```cpp
#include <map>
#include <string>
#include <memory>
#include <geode/hooking/Hook.hpp>
#include "your_header_with_safeHooksAll.hpp"

void registerAndProtectHooks() {
    std::map<std::string, std::shared_ptr<geode::Hook>> hooks;

    // Dynamically decide which hooks to register
    if (shouldOverridePhysics()) {
        hooks["physicsUpdate"] = std::make_shared<geode::Hook>(
            "PhysicsManager::update",
            [](auto&&... args) { /* custom physics override */ }
        );
    }
    if (shouldOverrideAudio()) {
        hooks["audioUpdate"] = std::make_shared<geode::Hook>(
            "AudioEngine::update",
            [](auto&&... args) { /* custom audio override */ }
        );
    }

    // Before enabling these hooks in a live environment,
    // ensure they are “safe” and won’t interfere with critical game logic:
    safeHooksAll(hooks);

    // Enable them all at once
    for (auto const& [name, hookPtr] : hooks) {
        hookPtr->enable();
    }
}
```

---

## Notes

- **Implementation Detail**  
  This function leverages C++20’s `<ranges>` library (`std::views::values`) to succinctly iterate over the map’s values (the hook pointers) without having to unpack the key/value pairs manually.
- **SAFE_HOOK_PRIORITY**  
  - Typically defined as a constant (e.g., in `geode::Hook` or a related header).  
  - Represents a priority level that ensures the hook runs **after** any hooks with “normal” or custom priorities.
- **Thread Safety**  
  Calling `safeHooksAll` itself is not inherently thread‑safe. If multiple threads may insert or modify the `hooks` map concurrently, proper synchronization (e.g., mutexes) should be used.
- **Null‐Pointer Safety**  
  Ensure that none of the map’s values are null. If you cannot guarantee non‐null pointers, consider filtering or validating before calling `safeHooksAll`.
- **Performance**  
  The operation is O(N) in the number of hooks. The overhead is minimal, consisting only of a single integer assignment per hook.

---

*End of documentation for `safeHooksAll`.*
```

# setupToggles

```markdown
# `setupToggles`

## Overview
`setupToggles` wires up a set of `geode::Hook`s so that they respond to a shared configuration toggle. Each hook is mapped by its fully qualified name (i.e., `className::methodName`). When the configuration value under the provided `id` changes, all registered hooks are automatically enabled or disabled in unison. This helper is ideal for features that span multiple hooks but should be controlled through a single user-facing configuration option.

## Parameters

| Name       | Type                                                                 | Description |
|------------|----------------------------------------------------------------------|-------------|
| `id`       | `std::string_view`                                                    | Identifier used to look up the boolean configuration flag. Hooks are toggled on/off based on this value. |
| `hooks`    | `std::map<std::string, std::shared_ptr<geode::Hook>>&`                | Map of available hooks keyed by their fully qualified names. Hooks matching `"className::func"` are retrieved and toggled. |
| `className`| `std::string_view`                                                    | Name of the class whose methods/hooks should be controlled. Used when constructing lookup keys. |
| `funcs`    | `std::initializer_list<std::string_view>`                            | List of method names or hook identifiers within `className` that should respond to the shared toggle. |

## Returns
`void`  
This function does not return a value; it configures hooks and registers a configuration delegate.

## Exceptions / Errors
- Logs a warning via `geode::log::warn` for each hook name that cannot be found in the provided `hooks` map.
- No exceptions are thrown, but invalid hook names simply result in logged warnings and the absence of those hooks from the delegate.

## Examples

### Example 1: Toggling Gameplay Hooks
```cpp
std::map<std::string, std::shared_ptr<geode::Hook>> hooks = ...;
setupToggles(
    "mod.enableGameplayFeatures",
    hooks,
    "GameplayController",
    { "onStart", "onEnd", "onUpdate" }
);
```
This ensures that `GameplayController::onStart`, `GameplayController::onEnd`, and `GameplayController::onUpdate` are enabled/disabled together according to the `mod.enableGameplayFeatures` config flag.

### Example 2: Debug Tooling Hooks
```cpp
std::map<std::string, std::shared_ptr<geode::Hook>> hooks = ...;
setupToggles(
    "mod.enableDebugTools",
    hooks,
    "DebugService",
    { "drawOverlay", "logState" }
);
```
With this setup, toggling `mod.enableDebugTools` turns `DebugService::drawOverlay` and `DebugService::logState` hooks on/off as a group.

## Notes
- The function queries the current configuration state once at setup time and uses that to set each hook’s automatic enable flag (`setAutoEnable`).
- A delegate is registered via `config::addDelegate` so that future changes to the configuration value automatically call `enable()` or `disable()` on each registered hook.
- Hooks not found in the `hooks` map are skipped, and a warning message is emitted to aid debugging.
- Hook pointers are captured by value into the delegate via `std::move` to avoid dangling references once the local scope ends.
```

# setupTogglesAll

```markdown
# `setupTogglesAll`

## Overview
The `setupTogglesAll` helper function centralizes the configuration of a collection of `geode::Hook` instances by linking their enable/disable states to a single configuration entry. It reads the saved preference from the configuration system, applies that state to every hook, and registers a delegate so that future changes to the configuration flag toggle all hooks in unison.

This is particularly useful when you want a single user-facing toggle to control the activation of a group of related hooks.

---

## Parameters

| Name   | Type | Description |
|--------|------|-------------|
| `id` | `std::string_view` | Identifier for the configuration entry that represents the global toggle state. This key is used to read and react to user preferences. |
| `hooks` | `std::map<std::string, std::shared_ptr<geode::Hook>>&` | Map of hook instances that should all obey the shared toggle. Each hook in the map will automatically be enabled or disabled based on the configuration value. |

---

## Returns
- **Type:** `void`  
- **Description:** This function does not return a value. Its effect is to mutate the hooks and register a configuration delegate.

---

## Exceptions / Errors
- Uses `config::get` and `geode::Hook` APIs which may throw if their underlying implementations do. No exceptions are explicitly handled within `setupTogglesAll`.
- Accessing hooks in the provided map assumes that each shared pointer is valid (non-null) — dereferencing a `nullptr` would result in undefined behavior.

---

## Examples

### Example 1: Global Cheat Toggle
```cpp
std::map<std::string, std::shared_ptr<geode::Hook>> cheatHooks = {
    { "infiniteHealth", std::make_shared<InfiniteHealthHook>() },
    { "noClip", std::make_shared<NoClipHook>() },
};
setupTogglesAll("cheatModeEnabled", cheatHooks);
```
*All cheat-related hooks will now follow the `cheatModeEnabled` configuration entry. Flipping the toggle enables/disables all cheats at once.*

### Example 2: Experimental Features Grouped Toggle
```cpp
std::map<std::string, std::shared_ptr<geode::Hook>> experimentalFeatures = {
    { "fastReload", std::make_shared<FastReloadHook>() },
    { "autoAim", std::make_shared<AutoAimHook>() },
};
setupTogglesAll("experimentalFeaturesToggle", experimentalFeatures);
```
*Users can enable or disable the entire experimental feature set with one setting.*

---

## Notes
- The initial `config::get` call ensures that the current saved preference is applied immediately when `setupTogglesAll` runs.
- `setAutoEnable` is invoked on each hook to align their behavior with automatic enabling/disabling based on the configuration.
- A lambda delegate is registered via `config::addDelegate` so that any future updates to the configuration key (`id`) will iterate through the hooks again and apply the new state.
- The delegate captures a vector of raw `geode::Hook*` pointers. This avoids reference cycles with shared pointers while still ensuring the hooks remain alive (as the shared owners exist elsewhere).
- The `(void)` cast around the enable/disable call silences unused-result warnings but still performs the intended action.
- Because `setupTogglesAll` stores raw pointers inside the delegate, it should only be used when it is guaranteed that the lifetime of the hooks outlives the delegate, preventing dangling-pointer issues.
```