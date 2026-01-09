# addListener

# `Manager::addListener`

Registers a new keybinding listener that invokes a user‐provided callback whenever the key’s state changes (pressed or released). Returns a reference to the underlying `Keybind` object for further customization.

---

## Table of Contents

1. [Syntax](#syntax)  
2. [Overview](#overview)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions & Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Syntax

```cpp
Keybind& Manager::addListener(
    std::string id,
    Function<void(bool)>&& callback
);
```

---

## Overview

`addListener` is a convenience method on `Manager` that:

- Takes a unique string identifier (`id`) for the keybind.
- Takes a move-only callback (`Function<void(bool)>`) which is invoked whenever the keybind’s state changes.
- Internally sets the user-facing title to the same value as `id`.
- Delegates to `registerKeybindInternal(...)` with a flag indicating listener-only behavior.
- Returns a reference to the newly created `Keybind` for further configuration (e.g., setting default shortcuts, enabling/disabling, etc.).

---

## Parameters

| Name       | Type                               | Description                                                                                 |
|------------|------------------------------------|---------------------------------------------------------------------------------------------|
| `id`       | `std::string`                      | A unique identifier for this keybind/listener. Must not be empty or duplicate.             |
| `callback` | `Function<void(bool)>&&`           | A move-only wrapper around your callback function. Invoked with `true` when pressed, and `false` when released. |

---

## Return Value

```cpp
Keybind&
```

A reference to the newly registered `Keybind` object. Use this reference to:

- Configure default key combinations.
- Enable or disable the keybind.
- Query current state or metadata.

---

## Exceptions & Errors

| Exception Type           | Condition                                                                                  |
|--------------------------|--------------------------------------------------------------------------------------------|
| `std::invalid_argument`  | Thrown if `id.empty()`.                                                                    |
| `std::runtime_error`     | Thrown if a keybind with the same `id` already exists.                                     |
| `std::bad_alloc`         | Thrown on out-of-memory during internal string or callback storage.                        |
| Any exception propagated| If the provided `callback` throws during internal copying/moving or later invocation.      |

---

## Examples

### Example 1: Simple key listener

Registers a listener for the “jump” action. The callback is invoked with `true` when the key is pressed and `false` when released.

```cpp
#include "KeybindManager.h"

// Assume manager is a valid Manager instance.
auto& jumpBind = manager.addListener("jump", [](bool pressed) {
    if (pressed) {
        player.jump();   // Start jump
    } else {
        player.land();   // End jump
    }
});

// Optionally configure a default shortcut (e.g., space bar).
jumpBind.setDefaultShortcut(Key::Space);
```

### Example 2: Lambda capturing external state & chaining

Demonstrates capturing external variables and method chaining on the returned `Keybind`.

```cpp
#include "KeybindManager.h"

bool debugMode = false;

auto& debugBind = manager
    .addListener("toggle_debug", [&](bool pressed) {
        if (pressed) {
            debugMode = !debugMode;
            std::cout << "Debug mode: " << (debugMode ? "ON\n" : "OFF\n");
        }
    })
    .setDefaultShortcut(Key::F3)   // F3 toggles debug
    .setEnabled(true);             // Enable immediately
```

---

## Notes

- **Internal Implementation**  
  `addListener` simply does:
  ```cpp
  std::string title = id;
  return this->registerKeybindInternal(
      std::move(id),
      std::move(title),
      std::move(callback),
      /*listenerOnly=*/ true
  );
  ```
- **Move Semantics**  
  Both `id` and `callback` are moved into the keybind registry. Do not use them after the call.
- **Listener-Only Flag**  
  The final `true` argument marks this keybind as a “listener”—no automatic command dispatch or toggle state is applied by default.
- **Lifetime Requirements**  
  The returned `Keybind&` (and its associated callback) remains valid as long as the owning `Manager` instance is alive and the keybind is not explicitly unregistered.
- **Thread Safety**  
  Registration is **not** thread‑safe by default. Perform all registrations on the same thread that processes input events (typically the main or input thread).
- **Callback Performance**  
  The callback runs in the input‐event loop. Keep the work light or offload heavy tasks to worker threads to avoid input lag.

---

*End of `Manager::addListener` documentation.*

# get

# `Manager::get`

Retrieves the singleton instance of the `Manager` class using the Meyers’ Singleton pattern. This method ensures that only one `Manager` object is ever created and provides global access to it.

---

## Syntax

```cpp
static Manager* Manager::get();
```

---

## Overview

`Manager::get()` returns a pointer to a single, lazily‐initialized instance of `Manager`. The first time this function is called, it constructs the `Manager` object in a thread‑safe manner (per C++11 and later). All subsequent calls return the same instance. This is a classic implementation of the singleton pattern that avoids manual memory management and ensures the object’s lifetime spans the entire execution of the program (until normal program termination).

---

## Parameters

This function takes **no parameters**.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type       | Description                                                                                         |
|------------|-----------------------------------------------------------------------------------------------------|
| `Manager*` | Pointer to the singleton `Manager` instance. Never `nullptr` after successful initialization.       |

---

## Exceptions / Errors

- **Constructor Exceptions**:  
  If the `Manager` class constructor throws an exception, that exception propagates out of `get()`.  
- **Thread safety**:  
  Under the C++11 (and later) standard, function‐local `static` initialization is thread‑safe. In pre‑C++11 compilers, this may not be thread‑safe.

This function itself does not perform dynamic allocations (the instance is a local static object), so it will not throw exceptions like `std::bad_alloc` directly. Any exceptions originate from the `Manager` constructor.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "Manager.h"

int main() {
    // Retrieve the singleton instance
    Manager* mgr = Manager::get();

    // Use the manager to perform some action
    mgr->initialize();
    mgr->loadConfiguration("config.json");
    mgr->startServices();

    return 0;
}
```

### Example 2: Thread‑Safe Access

```cpp
#include <iostream>
#include <thread>
#include "Manager.h"

void threadTask(int id) {
    Manager* mgr = Manager::get();
    std::cout << "Thread " << id 
              << " sees Manager instance at: " << mgr << "\n";
}

int main() {
    std::thread t1(threadTask, 1);
    std::thread t2(threadTask, 2);

    t1.join();
    t2.join();
    return 0;
}
```
*Both threads will output the same pointer address, demonstrating that they share the single `Manager` instance.*

---

## Notes

- **Meyers’ Singleton**  
  This implementation (named after Scott Meyers) uses a function-local `static` variable to ensure lazy initialization and automatic destruction at program exit.
  
- **Thread Safety**  
  Since C++11, the initialization of a function-scoped `static` variable is guaranteed to be thread-safe. If you are using an older standard (pre‑C++11), you must ensure thread safety by other means (e.g., manual locks).

- **Lifetime and Destruction**  
  The singleton instance is destroyed automatically when the program terminates. Be cautious of the “static‐deinitialization order fiasco” if other static objects depend on the `Manager` during shutdown.

- **Copy/Move Semantics**  
  To fully enforce the singleton pattern, ensure that `Manager`’s copy constructor and copy‑assignment operator (and move counterparts, if any) are deleted or private, e.g.:
  ```cpp
  class Manager {
  public:
      static Manager* get();
  private:
      Manager() = default;
      ~Manager() = default;
      Manager(const Manager&) = delete;
      Manager& operator=(const Manager&) = delete;
      // (Optionally) delete move operations in C++11+
      Manager(Manager&&) = delete;
      Manager& operator=(Manager&&) = delete;
  };
  ```

---

*End of documentation for `Manager::get()`*

# getCfgKey

# `getCfgKey`

Retrieves a configured key binding from the application’s configuration store. Given a logical action identifier string, this function looks up the corresponding key in the configuration (using the key path format `keybind.<id>.key`) and returns the mapped `Keys` value. If no binding is found, it safely falls back to `Keys::None`.

---

## Declaration

```cpp
inline Keys getCfgKey(std::string_view id);
```

---

## Overview

`getCfgKey` is a small, inline helper that centralizes the logic for fetching key bindings from a configuration system. It constructs a configuration path based on the provided action identifier, queries the config store for a value of type `Keys`, and returns either the configured key or a default of `Keys::None`.

---

## Parameters

| Name | Type                  | Description                                           |
| ---- | --------------------- | ----------------------------------------------------- |
| `id` | `std::string_view`    | A short, unique identifier for a configurable action (e.g., `"jump"`, `"shoot"`, `"pause"`). |

---

## Returns

| Type   | Description                                                                 |
| ------ | --------------------------------------------------------------------------- |
| `Keys` | The `Keys` enumeration value that corresponds to the configured keybinding. If no value is found, returns `Keys::None`. |

---

## Exceptions

Although `getCfgKey` itself does not throw directly, the underlying calls **may** throw:

| Source             | Exception Type       | Condition                                                                 |
| ------------------ | -------------------- | ------------------------------------------------------------------------- |
| `fmt::format`      | `std::format_error`  | If the format string is invalid (unlikely in this controlled usage).      |
| `config::get<T>`   | any config-related   | On failure to access the configuration backend, parsing errors, etc.      |

> **Note**: Most configuration libraries are designed to catch and report errors centrally; in many codebases you might end up with safe defaults or logged warnings rather than unhandled exceptions.

---

## Examples

### Example 1: Simple action-to-key lookup

```cpp
#include "config.hpp"   // config::get<T>
#include "Keys.hpp"     // enum class Keys { None, A, B, C, ... }

int main() {
    // Suppose your config file has an entry: keybind.jump.key = A
    Keys jumpKey = getCfgKey("jump");

    if (jumpKey != Keys::None) {
        std::cout << "Jump is bound to key code: " << static_cast<int>(jumpKey) << "\n";
    } else {
        std::cout << "No keybinding found for 'jump'.\n";
    }

    return 0;
}
```

### Example 2: Handling multiple bindings in an input loop

```cpp
#include "InputSystem.hpp"  // hypothetical input polling
#include "Keys.hpp"
#include <vector>
#include <string_view>

// Preload all action keys at startup
std::vector<std::pair<std::string_view, Keys>> actionBindings = {
    { "move_left",  getCfgKey("move_left")  },
    { "move_right", getCfgKey("move_right") },
    { "shoot",      getCfgKey("shoot")      }
};

void processInput() {
    for (auto const& [action, key] : actionBindings) {
        if (key != Keys::None && InputSystem::isKeyPressed(key)) {
            std::cout << "Action triggered: " << action << "\n";
        }
    }
}
```

---

## Notes

- **Inlining**: Marked `inline` to encourage the compiler to optimize away this trivial wrapper in performance-critical paths.
- **Formatting**: Uses `fmt::format("keybind.{}.key", id)` to construct the configuration path in a single step—no manual string concatenation.
- **Default Fallback**: `config::get<Keys>(…, Keys::None)` ensures that missing or invalid configuration entries do not crash the application; instead, they yield a neutral value (`Keys::None`).
- **Dependencies**:
  - [`fmt`](https://github.com/fmtlib/fmt) – for safe and efficient string formatting.
  - Your project’s `config` module – providing `config::get<>()` template overload to read typed values.
- **Thread Safety**: Depends on thread-safety guarantees of your configuration system (if multiple threads might call `getCfgKey` concurrently).

---

*End of documentation.*

# getCfgKeyInternal

# `getCfgKeyInternal`

```cpp
inline Keys getCfgKeyInternal(std::string_view id) {
    return config::get<Keys>(id, Keys::None);
}
```

---

## Overview

`getCfgKeyInternal` is a thin, inline wrapper around the generic configuration accessor `config::get<Keys>`. It looks up a configuration entry by its string identifier and attempts to convert the stored value into the `Keys` enumeration. If the entry is missing or cannot be parsed, it returns a safe default of `Keys::None`.

---

## Parameters

| Name | Type                  | Description                                                                 |
|:----:|:----------------------|:----------------------------------------------------------------------------|
| `id` | `std::string_view`    | The key or identifier of the configuration entry to retrieve (e.g., `"quit_shortcut"`). |

---

## Returns

**Type:** `Keys`

- The corresponding `Keys` enum value read from the configuration.
- If the entry is not present or fails conversion, returns `Keys::None`.

---

## Exceptions / Errors

This function propagates any exceptions thrown by `config::get<Keys>`:

| Exception Type               | Condition                                                                                  |
|:-----------------------------|:-------------------------------------------------------------------------------------------|
| `config::ConfigException`    | Thrown if the configuration subsystem cannot load or parse the underlying data store.     |
| `std::invalid_argument`      | Thrown if the retrieved string value does not map to a valid `Keys` enum constant.        |
| *No-throw with fallback*     | If `config::get<Keys>` is implemented to catch errors internally and return the default, no exception will be thrown and `Keys::None` is returned. |

---

## Examples

### Example 1: Registering a Keyboard Shortcut

```cpp
#include "config.h"     // for config::get
#include "keys.h"       // for Keys enum
#include "input.h"      // for Keyboard::registerShortcut

void initializeShortcuts() {
    // Fetch the "open_settings" shortcut; default to Keys::None if not set.
    Keys openSettingsKey = getCfgKeyInternal("open_settings");

    if (openSettingsKey != Keys::None) {
        Keyboard::registerShortcut(openSettingsKey, []() {
            // Callback to open the settings dialog
            SettingsDialog::show();
        });
    } else {
        Logger::warn("Configuration missing or invalid: 'open_settings' shortcut");
    }
}
```

### Example 2: Handling a Missing or Invalid Entry

```cpp
#include <iostream>
#include "config.h"
#include "keys.h"
#include "input.h"

int main() {
    // "developer_toggle" is not defined in config → gets Keys::None
    Keys devToggle = getCfgKeyInternal("developer_toggle");

    if (devToggle == Keys::None) {
        std::cout << "No developer toggle key configured; using default behavior.\n";
    } else {
        InputHandler::bindKey(devToggle, []() {
            std::cout << "Developer mode enabled!\n";
            DeveloperMode::enable();
        });
    }

    return 0;
}
```

---

## Notes

- **Inline Definition**: Marked `inline` to allow inclusion in multiple translation units without violating the One Definition Rule.
- **Default Value**: The fallback `Keys::None` must be a valid value in the `Keys` enum, representing “no key” or “invalid key.”
- **Configuration Consistency**: Ensure that string identifiers passed to `getCfgKeyInternal` exactly match those defined in your configuration files or data sources.
- **Unit Testing**: For tests, mock `config::get<Keys>` to simulate various scenarios (valid key, missing key, invalid value). This keeps tests deterministic and isolated from real configuration files.

---

*Documentation generated for internal configuration utilities.*

# getCfgState

# `getCfgState`

Retrieves whether a given keybind (or feature) is marked as “active” in the application’s configuration.

---

## Overview

```cpp
inline bool getCfgState(std::string_view id);
```

`getCfgState` constructs a configuration key of the form:

```
keybind.<id>.active
```

and queries the global configuration system for a boolean value. If the key is absent or not a boolean, it returns `false` by default.

---

## Parameters

| Name | Type                  | Description                                                                                   |
|:----:|:----------------------|:----------------------------------------------------------------------------------------------|
| id   | `std::string_view`    | Identifier for the keybind or feature. This is inserted into the key path (`keybind.<id>.active`). |

---

## Return Value

| Type   | Description                                                                                      |
|:-------|:-------------------------------------------------------------------------------------------------|
| `bool` | `true` if the configuration explicitly marks `keybind.<id>.active` as `true`; otherwise `false`. |

---

## Exceptions / Errors

While `getCfgState` itself does not explicitly throw, underlying calls may:

- **`fmt::format_error`**  
  Thrown if `fmt::format("keybind.{}.active", id)` fails (e.g., invalid format specs or memory issues).
- **Configuration errors**  
  Depending on your `config::get<bool>` implementation, attempts to retrieve a non-boolean value or other config-related faults may result in exceptions or logged errors.  

---

## Examples

### Example 1: Basic keybind check
```cpp
#include <iostream>

int main() {
    if (getCfgState("jump")) {
        std::cout << "Jump keybind is active.\n";
    } else {
        std::cout << "Jump keybind is inactive (default or not configured).\n";
    }
    return 0;
}
```

### Example 2: Conditional feature processing
```cpp
#include <iostream>
#include <string_view>

void processAction(std::string_view action) {
    if (getCfgState(action)) {
        std::cout << action << " is enabled. Processing input...\n";
        // ... perform action ...
    } else {
        std::cout << action << " is disabled. Skipping.\n";
    }
}

int main() {
    processAction("sprint");
    processAction("crouch");
    return 0;
}
```

---

## Notes

- **Inline Definition**: The function is marked `inline` for header-only inclusion and to hint at potential inlining by the compiler.
- **Dependency on `{fmt}`**: Uses `fmt::format` to build the configuration key string.
- **Default Fallback**: Passes `false` as the default to `config::get<bool>`, so missing or malformed entries yield `false`.
- **String-View Efficiency**: Accepts `std::string_view` to avoid unnecessary string allocations; however, `fmt::format` will still allocate internally.
- **Key Naming Convention**: Do **not** include periods (`.`) in `id`, as they are used to delimit config namespaces (e.g., `keybind.<id>.active`).
- **Configuration API**: Relies on a global `config::get<T>(const std::string& key, const T& defaultValue)` function template. Adjust accordingly if your config system differs.

# getKeybind

# `Manager::getKeybind`

Retrieve a mutable reference to a `Keybind` object by its identifier, wrapped in a `std::optional`. If no matching keybind is found, an empty `std::optional` is returned.

---

## Overview

The `getKeybind` method scans the internal collection of `Keybind` instances maintained by `Manager` and returns the first element whose `id` matches the provided string view. This is a convenience accessor for looking up existing keybind configurations (e.g., input mappings) by a unique identifier.

---

## Prototype

```cpp
std::optional<std::reference_wrapper<Keybind>>
Manager::getKeybind(std::string_view id);
```

---

## Parameters

| Name | Type                   | Description                                                           |
|------|------------------------|-----------------------------------------------------------------------|
| `id` | `std::string_view`     | The unique identifier of the keybind to retrieve. Typically corresponds to names like `"move_forward"`, `"jump"`, or custom user-defined actions. |

---

## Return Value

| Type                                                              | Description                                                                                                         |
|-------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|
| `std::optional<std::reference_wrapper<Keybind>>`                  | - **Non-empty**: Contains a reference to the matching `Keybind`. <br> - **Empty**: No keybind with the given `id` exists in the manager. |

---

## Exceptions / Error Handling

- This function does **not** throw any exceptions by itself.
- Underlying operations:
  - Comparison `keybind.getId() == id` depends on `std::string_view` and `Keybind::getId()`. If `getId()` or its internal logic can throw, those exceptions will propagate.
- Always safe to call; use the returned optional to guard against “not found” cases.

---

## Complexity

- **Time:** O(N) in the number of keybinds (`m_keybinds.size()`), because it performs a linear search.
- **Space:** O(1), aside from the small internal footprint of the returned `std::optional`.

---

## Examples

### Example 1: Simple Lookup

```cpp
#include <iostream>

// Assume Manager and Keybind are already defined and populated.

Manager inputManager;
// ... (populate inputManager with several Keybinds)

auto optJump = inputManager.getKeybind("jump");
if (optJump) {
    Keybind& jumpBind = optJump->get();
    std::cout << "Jump is bound to key: "
              << jumpBind.getPrimaryKeyName()
              << std::endl;
} else {
    std::cout << "No keybind found for 'jump'." << std::endl;
}
```

### Example 2: Modifying a Retrieved Keybind

```cpp
// Redirect the "shoot" action from the left mouse button (LMB) to the right mouse button (RMB):

auto optShoot = inputManager.getKeybind("shoot");
if (optShoot) {
    Keybind& shootBind = optShoot->get();
    shootBind.setPrimaryKey(InputKey::RightMouseButton);
    std::cout << "'shoot' now uses: "
              << shootBind.getPrimaryKeyName()
              << std::endl;
} else {
    // If the keybind does not exist, create and register a new one.
    Keybind newShoot("shoot", InputKey::RightMouseButton);
    inputManager.addKeybind(std::move(newShoot));
    std::cout << "Added new 'shoot' keybind mapped to RMB." << std::endl;
}
```

---

## Notes

- **Reference Lifetime**  
  The returned `std::reference_wrapper<Keybind>` points into `Manager::m_keybinds`. Ensure the `Manager` instance outlives any references you keep.
  
- **Uniqueness Guarantee**  
  It is assumed that each `Keybind`’s `getId()` returns a unique identifier. If duplicates exist, `getKeybind` will return the **first** match.

- **Thread Safety**  
  Not thread-safe by default. Concurrent reads may be safe, but simultaneous modifications (e.g., adding/removing keybinds) require external synchronization.

- **Alternative Overloads**  
  Consider adding a `const` overload if you need read-only access in const contexts:
  ```cpp
  std::optional<std::reference_wrapper<const Keybind>>
  Manager::getKeybind(std::string_view id) const;
  ```

- **Performance Considerations**  
  For large numbers of keybinds or frequent lookups, you may switch to a hash-based container (e.g., `std::unordered_map<std::string, Keybind>`) to achieve O(1) average-case lookup time.

---

*End of documentation for `Manager::getKeybind`.*

# init

# `Manager::init`

Initializes the keybind manager by setting up the user interface tab and loading all non‑internal keybindings and their active states from the configuration. After calling `init()`, the manager is ready to service input events using the persisted keybinds.

---

## Declaration

```cpp
void Manager::init();
```

---

## Overview

- **Sets up** the configuration UI/tab by invoking `setupTab()`.  
- **Iterates** through all registered keybinds (`m_keybinds`), and for each non‑internal keybind:
  1. **Loads** the mapped key via `getCfgKey(keybind.getId())`.
  2. **Loads** the active/inactive state via `getCfgState(keybind.getId())`.
  3. **Applies** them by calling `setKeybindState(...)` and updating the keybinding.  
- **Marks** the manager as initialized (`m_initialized = true`), preventing redundant re‑initialization and allowing other systems to safely query its state.

---

## Parameters

This method takes **no** parameters.

---

## Return Value

| Type | Description                    |
|------|--------------------------------|
| `void` | Does not return a value. |

---

## Exceptions / Errors

While `Manager::init()` does not explicitly throw, underlying calls **may** generate exceptions:

| Source                       | Exception Type           | Condition                                                                                         |
|------------------------------|--------------------------|---------------------------------------------------------------------------------------------------|
| `fmt::format`                | `fmt::format_error`      | If constructing the config key string fails (e.g. malformed format specifier).                     |
| `config::get<Keys>`          | Implementation‑specific  | On configuration access/parsing errors when retrieving the key value (`keybind.<id>.key`).        |
| `config::get<bool>`          | Implementation‑specific  | On configuration access/parsing errors when retrieving the active flag (`keybind.<id>.active`).   |
| `setupTab()`                 | Implementation‑specific  | If the UI/tab setup fails (e.g. allocation errors, invalid parameters).                            |
| `setKeybindState(...)`       | Implementation‑specific  | If applying the state to the internal keybind data fails (e.g. invalid ID, out‑of‑range state).    |

> **Tip:** In most codebases, configuration‑related errors are logged centrally and default values are used, so unhandled exceptions are uncommon.  

---

## Examples

### Example 1: Typical Startup Initialization

```cpp
#include "Manager.hpp"

int main() {
    // Create the Manager instance (could be a singleton or member of an application class).
    Manager keybindManager;

    // Initialize -> sets up the UI tab and loads keybinds from config.
    keybindManager.init();

    // Manager is now ready: you can query or process input using the loaded keybinds.
    // ...
    return 0;
}
```

### Example 2: Conditional Re‑Initialization Check

```cpp
#include "Manager.hpp"

void restartKeybindManager(Manager& mgr) {
    if (!mgr.isInitialized()) {
        mgr.init();
        std::cout << "Keybind manager initialized successfully.\n";
    } else {
        std::cout << "Keybind manager was already initialized; skipping.\n";
    }
}

int main() {
    Manager mgr;
    restartKeybindManager(mgr);

    // ... later, a hot‑reload event might attempt re‑init ...
    restartKeybindManager(mgr);

    return 0;
}
```

---

## Notes

- **One‑time Initialization**  
  `init()` sets `m_initialized = true`, so calling it multiple times without resetting will have no effect (and avoids reloading or duplicating UI elements).
- **Internal vs. External Keybinds**  
  Keybinds flagged as internal (`keybind.isInternal() == true`) are **not** loaded from config. They rely on built‑in defaults and cannot be remapped by the user.
- **Configuration Defaults**  
  - If `getCfgKey(...)` finds no entry, it returns `Keys::None`.  
  - If `getCfgState(...)` finds no boolean entry or a malformed value, it returns `false` (inactive).  
- **Thread Safety**  
  Ensure `init()` is called on the main (UI) thread or during startup—calling from multiple threads concurrently may race on `m_keybinds` or the UI tab setup.
- **Dependencies**  
  - [`getCfgKey(std::string_view)`](/path/to/getCfgKey)  
  - [`getCfgState(std::string_view)`](/path/to/getCfgState)  
  - `setupTab()`, `setKeybindState(...)` member functions  
  - Global `config::get<T>(...)` and the `{fmt}` formatting library  

---

*End of `Manager::init` documentation.*

# isKeyDown

# `isKeyDown`

Determines whether a specific key is currently held down.

---

## Overview

The `isKeyDown` function provides a simple interface to query the internal input manager for the current pressed/released state of a given key. Under the hood, it retrieves a singleton instance of `Manager` and then checks the boolean flag corresponding to the specified key in the manager’s key-state array.

---

## Function Signature

```cpp
bool isKeyDown(Keys key);
```

---

## Parameters

| Name | Type   | Description                                  |
| ---- | ------ | -------------------------------------------- |
| key  | `Keys` | The key code to check (e.g., `Keys::A`, `Keys::Space`). |

---

## Returns

| Type   | Description                                        |
| ------ | -------------------------------------------------- |
| `bool` | `true` if the specified key is currently pressed;  |
|        | `false` otherwise.                                 |

---

## Exceptions / Errors

- **No exceptions** are thrown directly by `isKeyDown`.  
- **Undefined behavior** if the `Manager` singleton has not been initialized prior to calling this function (i.e., `Manager::get()` must return a valid, initialized instance).
- Accessing an out-of-range `key` value (if `key` is not within the bounds of `m_keyStates`) may lead to undefined behavior.

---

## Notes

1. **Singleton Dependency**  
   This function depends on a global/singleton `Manager` instance. Ensure that `Manager::get()` has been properly initialized (for example, during your application or engine startup) before any calls to `isKeyDown`.

2. **Key-State Storage**  
   Internally, `Manager` maintains an array or map named `m_keyStates` that tracks the pressed state (`true`/`false`) for each key in the `Keys` enum. The size of `m_keyStates` should cover all valid `Keys` values.

3. **Thread Safety**  
   If your application is multi-threaded and updates key states from one thread (e.g., an input thread) while querying from another, you must ensure proper synchronization around `m_keyStates` to avoid data races.

4. **Performance**  
   The call is a simple index lookup and is very fast. It can safely be used each frame in your main loop or rendering callback without noticeable overhead.

---

## Examples

### Example 1: Polling a Key in the Game Loop

```cpp
#include "InputManager.h"
#include "Keys.h"

void Game::update() {
    // Check if the “Space” key is down this frame
    if (isKeyDown(Keys::Space)) {
        player.jump();
    }

    // Continuous fire while holding left mouse button
    if (isKeyDown(Keys::MouseLeft)) {
        player.fireWeapon();
    }
}
```

### Example 2: Toggling Debug Mode with a Key Press

```cpp
#include "InputManager.h"
#include "Keys.h"

bool debugMode = false;
bool prevF1State = false;

void handleInput() {
    bool currF1State = isKeyDown(Keys::F1);

    // Detect rising edge (key-down event)
    if (currF1State && !prevF1State) {
        debugMode = !debugMode;
        Logger::info("Debug mode %s", debugMode ? "ENABLED" : "DISABLED");
    }

    prevF1State = currF1State;
}
```

---

## See Also

- `Manager::get()`
- `Manager::m_keyStates`
- `Keys` enum

---

*Last updated: YYYY-MM-DD*

# isKeyPressed

# `isKeyPressed`

Detects whether a specific key has just transitioned from a released state to a pressed state (i.e., a “key‐down” edge event) since the last update.

---

## Overview

The `isKeyPressed` function queries the current and previous keyboard states (stored in a central `Manager` singleton) and returns **true** only when the requested key has just been pressed. This allows you to trigger an action a single time upon the key press, rather than continuously while the key remains held down.

---

## Function Signature

```cpp
bool isKeyPressed(Keys key);
```

---

## Parameters

| Name | Type   | Description                                                      |
|:----:|:------:|:-----------------------------------------------------------------|
| key  | `Keys` | The key code to test. Must be a valid value from the `Keys` enum.|

---

## Returns

**`bool`**  
- **`true`**: if the key’s state has changed from “not pressed” in the last cycle to “pressed” in the current cycle.  
- **`false`**: otherwise (key is still down, still up, or no change in state).

---

## Exceptions / Errors

This function does not throw C++ exceptions. However, be aware of:

- **Undefined Behavior** if:
  - `Manager::get()` returns `nullptr`.
  - The `key` value is out of range for `m_keyStates` / `m_lastKeyStates` arrays.
- No internal range checks are performed; ensure your `Keys` enum values map correctly to the underlying state arrays.

---

## Examples

### Example 1: Firing a Projectile Once per Key Press

```cpp
#include "InputManager.h"
#include "ProjectileSystem.h"

void Game::update()
{
    // ... (other per-frame logic)

    // Fire a bullet only when Space is first pressed:
    if (isKeyPressed(Keys::Space)) {
        ProjectileSystem::get().spawnBullet(player.getPosition(), player.getDirection());
    }

    // ... (more per-frame logic)
}
```

### Example 2: Toggling a Debug Overlay

```cpp
#include "InputManager.h"
#include "DebugOverlay.h"

bool g_showDebugOverlay = false;

void Game::update()
{
    // Toggle the debug overlay when the F1 key is pressed:
    if (isKeyPressed(Keys::F1)) {
        g_showDebugOverlay = !g_showDebugOverlay;
    }

    if (g_showDebugOverlay) {
        DebugOverlay::get().render();
    }
}
```

---

## Notes

- **Edge Detection**: Internally, the function uses an XOR (`^`) between the current and last key states:
  ```cpp
  if (manager->m_keyStates[key] ^ manager->m_lastKeyStates[key])
      return manager->m_keyStates[key];
  ```
  This yields true only if the key’s state has changed. Combined with returning `m_keyStates[key]`, it effectively checks for a rising edge (released → pressed).
  
- **Frame-by-Frame Update**:  
  Make sure that the `Manager` instance updates `m_lastKeyStates` at the end of each frame (or input polling cycle) so that transitions are detected correctly. A typical sequence is:
  1. Poll OS / window events into `m_keyStates`.
  2. Call your game/application update logic (which may call `isKeyPressed`).
  3. Copy `m_keyStates` → `m_lastKeyStates` for the next frame.

- **Performance**:  
  Constant-time lookup (O(1)) with minimal branching. Suitable for real-time applications and tight game loops.

- **Thread Safety**:  
  This function is **not** thread-safe by default. If you poll input or call `isKeyPressed` from multiple threads, protect access to shared state (`m_keyStates`, `m_lastKeyStates`) with appropriate synchronization.

---

> **See Also:**  
> - `isKeyDown(Keys key)` – checks if a key is continuously held down.  
> - `isKeyReleased(Keys key)` – checks for the falling edge (pressed → released).  
> - `Manager::updateKeyStates()` – method responsible for refreshing key states each frame.

# isKeyReleased

```markdown
# `isKeyReleased`

```cpp
bool isKeyReleased(Keys key);
```

---

## Overview

`isKeyReleased` checks whether a given key has just been released in the current input frame. Internally, it compares the current and previous key‐state snapshots and returns true only if the key transitioned from pressed to not pressed.

This is commonly used in real‐time applications (e.g., games, interactive tools) to trigger an action once when the user lifts their finger off a key, avoiding repeated triggers while the key remains up.

---

## Parameters

| Name | Type  | Description                                   |
|:-----|:------|:----------------------------------------------|
| `key`| `Keys`| The key code to query. Represents a specific keyboard key or button. |

---

## Returns

| Type   | Description                                                                                  |
|:-------|:---------------------------------------------------------------------------------------------|
| `bool` | `true` if the specified key was pressed in the previous frame and is now released; `false` otherwise. |

---

## Exceptions / Errors

- **None thrown** by this method itself.
- **Undefined behavior** may occur if:
  - `Manager::get()` has not been initialized prior to calling this function.
  - An invalid `key` value (out of the valid `Keys` enum range) is passed, leading to an out‑of‑bounds access on the internal state arrays.

---

## Examples

### Example 1: Single‐Key Release Handling

```cpp
// In your main update loop:
if (Input::isKeyReleased(Keys::Space)) {
    // The spacebar was just released this frame.
    // Trigger a jump reset, charge shot, or sound effect here.
    player.resetJumpCharge();
}
```

### Example 2: Multiple Keys, Edge‐Triggered Logic

```cpp
void handleInput() {
    // Check for several action keys releasing in one frame:
    if (Input::isKeyReleased(Keys::Enter)) {
        // Proceed to next dialogue line
        dialogue.advance();
    }
    if (Input::isKeyReleased(Keys::Escape)) {
        // Open or close the in-game menu
        menu.toggle();
    }
    if (Input::isKeyReleased(Keys::F1)) {
        // Toggle debug overlay
        debugOverlay.toggleVisibility();
    }
}
```

---

## Notes & Implementation Details

- **Change Detection via XOR**  
  The implementation uses bitwise XOR (`^`) on the current and last key states to detect any change. It then inverts the current state to confirm a transition from `pressed -> released`.

- **Frame‐Based Behavior**  
  This function should be called once per frame (or input‐poll cycle). If you call it multiple times in the same frame, it will only return `true` on the first call after release.

- **Performance**  
  Constant time complexity, O(1), since it only performs a couple of array lookups and simple logic.

- **Thread Safety**  
  Not inherently thread‐safe. Ensure all input polling and state checks happen on a single dedicated thread (e.g., the main game loop).

- **Manager Lifetime**  
  `Manager::get()` must return a valid, initialized input manager instance. Make sure you set up and update the manager before invoking this check.

---

## Source Code Reference

```cpp
bool isKeyReleased(Keys key) {
    auto manager = Manager::get();

    // Detect a changed state, then confirm it's a release (current == false)
    if (manager->m_keyStates[key] ^ manager->m_lastKeyStates[key])
        return !manager->m_keyStates[key];

    return false;
}
```
```

# keyToString

```markdown
# `keyToString`

## Overview
Convert a `Keys` enumerator value to a human-readable string label. This function centralizes the mapping of input keys (keyboard, function keys, mouse buttons, etc.) to their textual representations, ensuring consistent naming across UI, logging, or configuration systems.

The first call initializes a static, read-only `std::unordered_map` that keeps the translation table in memory and reuses it for subsequent calls, making lookups fast and memory-safe.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `key` | `Keys` | The key enumeration value whose textual label is required. The enum is expected to cover keyboard keys (`Keys::A`–`Keys::Z`, `Keys::F1`–`F25`, digits, navigation, modifiers, etc.), mouse buttons, and utility keys like `Menu` or `Unknown`.

## Returns
| Type | Description |
| --- | --- |
| `const std::string&` | A reference to a static string that represents the name of `key`. The reference remains valid for the lifetime of the program because the strings live inside the static map.

## Exceptions/Errors
- **`std::bad_alloc`**: May be thrown during the first call when the static `unordered_map` is constructed (e.g., if memory allocation fails).
- **`std::out_of_range`**: A theoretical possibility if an invalid key is requested and the fallback to `Keys::Unknown` fails, but in this implementation, `Keys::Unknown` is guaranteed to exist in the map, so `names.at(Keys::Unknown)` is safe.

## Examples

```cpp
#include <iostream>

void printKeyName(Keys key) {
    std::cout << "Pressed key: " << keyToString(key) << "\n";
}

// Usage example:
printKeyName(Keys::Space); // Output: Pressed key: Space
printKeyName(Keys::MouseLeft); // Output: Pressed key: LMB
```

```cpp
// Translating special keys for configuration export.
std::string line = "Action.Fire=" + keyToString(Keys::MouseButton5); // "Action.Fire=Mouse 5"
```

## Notes
- The translation table is constructed once per program lifetime via a `static const std::unordered_map`. This avoids repeated initialization and ensures thread-safe reads after construction in C++11 and later.
- If `key` is not explicitly mapped (e.g., because a new value was added to `Keys` but not to the map), the function falls back to `Keys::Unknown`, returning `“Unknown”`.
- The function returns a reference to an internal string, so callers must not attempt to store and later delete or modify it.
- The map includes aliases for both left/right modifiers and mouse buttons, facilitating aliasing between uncommon keys (e.g., returning `"Shift"` instead of `"LeftShift"`).

# registerKeyPress

# `Manager::registerKeyPress`

## Overview

`registerKeyPress` is responsible for handling discrete key press events within the input manager. It tracks the pressed state of the provided `Keys` value, checks for a dedicated “menu toggle” binding (allowing menu-specific behavior to run before other bindings), respects global input suppression, and dispatches the event to all matching keybinds that are active in the current context.

This method ensures that internal or user-defined keybinds receive their input notifications when a key is pressed, while also preventing unintended actions during restricted states (such as when inputs should be ignored or when gameplay context restrictions are enabled).

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `key` | `Keys` | The key constant representing which button was pressed (e.g., keyboard keys, gamepad buttons). |

---

## Returns

- **Type:** `void`

This method does not return a value. It performs internal state updates and side effects such as pushing keybinds.

---

## Exceptions / Errors

- The method itself does not throw any exceptions.
- Potential indirect exceptions depend on called functions:
  - `getKeybind("menu.toggle")` may involve internals of `Manager` and `Keybind`; any exceptions thrown there propagate upward.
  - Accessors such as `keybind.getKey()` or `keybind.push()` may throw if their implementations do; these would be propagated.
- The caller should rely on higher-level exception handling if any of the underlying components can throw.

---

## Examples

### Example 1: Handling a Menu Toggle Key

```cpp
// Suppose "menu.toggle" is bound to the Escape key.
// When Escape is pressed, this method will push the menu toggle
// keybind and return early without notifying other keybinds.

manager.registerKeyPress(Keys::Escape);
```

In this case, `menu.toggle` executes first, and because the method returns after pushing that keybind, other bindings (even if they also use Escape) are not triggered for that press event.

### Example 2: Dispatching Gameplay Keybinds Respecting Context

```cpp
// Assume there is a keybind for "fire_weapon" bound to the Space bar.
// Inputs are only processed when PlayLayer is active.
// The method ensures inputs are ignored when not in gameplay.
// If PlayLayer exists and the keybind is initialized/internal, it gets pushed.

manager.registerKeyPress(Keys::Space);
```

If `shouldIgnoreInputs()` returns `false`, and the `PlayLayer` is active (or the configuration allows non-play-layer input), the bound keybind’s `push()` is invoked, which in turn sends the action to listeners.

---

## Notes

- **Key State Tracking:** `m_keyStates[key] = true;` updates the internal state map so the system knows the key is currently pressed.
- **Menu Priority:** The method gives priority to the keybind identified by `"menu.toggle"`. If the pressed key matches that binding, it “pushes” the menu action and returns early to prevent overlapping behaviors.
- **Input Suppression:** `shouldIgnoreInputs()` is checked before dispatching any keybinds. If it returns `true`, the method exits early, and no other bindings are processed.
- **Play Layer Restriction:** If the configuration option `"keybind.in-game-only"` is `true`, inputs are ignored unless a `PlayLayer` exists. Internal keybinds bypass this restriction even when not in gameplay.
- **Binding Activation:** Only keybinds whose `getKey()` matches the pressed key and are either initialized or marked as internal will be pushed.
- **No Return Value:** All effects happen through side effects—state updates and calling `push()` on keybinds.

Ensure the `Manager` instance lives long enough so that keybind references remain valid, particularly if any pushed actions store pointers or references back to `Manager` data.

# registerKeyRelease

```markdown
# `Manager::registerKeyRelease`

## Overview
Handles a key release event inside the input manager. This method updates the internal key state, prevents menu toggles from firing again on release, respects the current input-ignoring state, and notifies every eligible `Keybind` that the given key was released. It ensures that only initialized (or internal) keybinds that accept input in the current context will receive the release event.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `key` | `Keys` | The key that was released. Typically an enum or identifier that represents a physical key/button. |

## Returns
- `void` — This function performs side effects on the manager’s state and `Keybind` instances; it does not return a value.

## Exceptions / Errors
- This function does **not** throw. However it relies on other components (`getKeybind`, `shouldIgnoreInputs`, `config::get`, etc.), which themselves must not throw in production. No explicit error handling is performed here.

## Examples

### Example 1: Standard Game Flow
```cpp
Manager inputManager;
// ... inputManager is configured and running ...

// The event loop calls this whenever a key is released:
inputManager.registerKeyRelease(Keys::Space);

// This makes sure the spacebar (e.g., jump) keybind will stop firing,
// but the menu toggle will not fire twice (press/release).
```

### Example 2: Ignoring Inputs Outside Play Layer
```cpp
// Assume config::get<bool>("keybind.in-game-only", false) returns true
// and the PlayLayer is not active.

inputManager.registerKeyRelease(Keys::F); // F is bound to some gameplay action

// Because there is no PlayLayer, internal keybinds are ignored,
// so only keybinds marked as internal or menu toggle releases will be processed.
```

## Notes
- The first thing the method does is flip the `m_keyStates` entry for `key` to `false`, ensuring the manager knows the key is no longer down.
- If the key corresponds to `menu.toggle`, the function early-exits after the state update. This avoids toggling the menu twice: once on press (handled elsewhere) and again on release.
- If `shouldIgnoreInputs()` returns `true`, the remainder of the function is skipped, so keybinds are left untouched while UI overlays or other modal states capture input.
- When `config::get<bool>("keybind.in-game-only", false)` is enabled and there is no `PlayLayer` available, only internal keybinds will receive release notifications (external/custom keybinds will be ignored until the play layer returns).
- Keybinds are iterated via `m_keybinds`; only those whose `getKey()` matches the released key and are either initialized or internal will have `release()` called. Non-initialized, non-internal keybinds are skipped.
- Because the method mutates shared state (`m_keyStates`, `m_keybinds`), it is not guaranteed to be thread-safe—use appropriate synchronization if calling from multiple threads.
```

# registerKeybind

# `Manager::registerKeybind`

Register a new key binding with a human-readable name and a callback that fires on key‐state changes (pressed/released). This is a simple wrapper around the internal registration routine, marking the binding as non‑global.

---

## Overview

`registerKeybind` allows you to bind a key (or combination) to a user‐provided callback. Whenever the key’s state changes—pressed (`true`) or released (`false`)—your callback is invoked. The returned `Keybind&` can be used to further configure or query the binding (e.g. change its default key, enable/disable it, etc.).

---

## Function Signature

```cpp
Keybind& Manager::registerKeybind(
    std::string id,
    std::string title,
    Function<void(bool)>&& callback
);
```

---

## Parameters

| Name       | Type                                  | Description                                                                                       |
|------------|---------------------------------------|---------------------------------------------------------------------------------------------------|
| `id`       | `std::string`                         | A unique identifier for this keybind. Used internally for lookup and must be unique per manager. |
| `title`    | `std::string`                         | A human‐readable name/description for the keybind. Displayed in UI or logs.                      |
| `callback` | `Function<void(bool)>&&`              | A move‐only function object invoked on key‐state change. The `bool` parameter is `true` on press, `false` on release. |

---

## Returns

`Keybind&`  
A reference to the newly created `Keybind` object. You can use this reference to:

- Change the default key or modifier combination.  
- Enable or disable the binding at runtime.  
- Query or serialize its current state.

---

## Exceptions

| Exception Type                      | Condition                                                                                     |
|-------------------------------------|-----------------------------------------------------------------------------------------------|
| `std::invalid_argument`             | If `id` or `title` is empty.                                                                 |
| `KeybindAlreadyExistsException`     | If a keybind with the same `id` has already been registered in this `Manager` instance.     |
| (Implementation‐specific errors…)    | May propagate other internal errors (e.g. memory allocation failures).                      |

---

## Examples

### Example 1: Simple toggle action

Register a keybind `"toggle_map"` that shows or hides the map when pressed:

```cpp
#include "Manager.hpp"
#include "Keybind.hpp"

Manager manager;

// Register a “Toggle Map” keybind that triggers on press only
auto& toggleMapKb = manager.registerKeybind(
    "toggle_map",
    "Toggle Map",
    [](bool pressed) {
        if (pressed) {
            // Show or hide your game map
            GameUI::get().toggleMapVisibility();
        }
    }
);

// Optionally, change the default key later:
toggleMapKb.setDefaultKey(Key::M);
```

### Example 2: Binding to a member function

Bind the “Sprint” action of a player object using `std::bind` (or a lambda capturing `this`):

```cpp
#include "Manager.hpp"
#include "Keybind.hpp"
#include <functional>

Manager manager;
Player player;

// Using std::bind to forward the bool pressed flag to Player::setSprinting
auto& sprintKb = manager.registerKeybind(
    "sprint",
    "Sprint",
    std::bind(&Player::setSprinting, &player, std::placeholders::_1)
);

// Set the default key combination (Shift by default)
sprintKb.setDefaultKey(Key::LeftShift);
```

---

## Notes

- **Non‑Global Binding**: Internally, this calls `registerKeybindInternal(..., /*global=*/false)`. The binding is local to this manager/context. Use `registerGlobalKeybind(...)` (if available) for system‑wide shortcuts.
- **Move‑only Callback**: The `Function<void(bool)>` wrapper is move‑only. If you need to reuse the same callable elsewhere, either wrap it in a `std::shared_ptr` or recreate it.
- **Thread Safety**: Registration must occur on the thread that owns the input/event loop (typically the main/UI thread). Invoking from other threads may lead to race conditions.
- **Lifetime Considerations**: The returned `Keybind&` remains valid as long as the `Manager` is alive and you do not unregister or overwrite that binding.
- **Error Handling**: Always ensure that your `id` is unique. Catch or guard against `KeybindAlreadyExistsException` to avoid runtime crashes in dynamic registration scenarios.

---

*End of `registerKeybind` documentation.*

# registerKeybindInternal

# `Manager::registerKeybindInternal`

Registers or retrieves a keybind entry within the `Manager`. This internal helper prevents duplicates, initializes key state, and ties the keybind to configuration-driven defaults depending on whether it’s an internal or user-facing binding.

## Overview

`registerKeybindInternal` ensures a `Keybind` with the specified identifier exists in the manager’s registry. If a keybind with the same `id` already exists, it returns the existing instance immediately. Otherwise, it constructs a new `Keybind`, adds it to the collection, sets its stored key and enabled state using either the internal (`getCfgKeyInternal`) or public (`getCfgKey`, `getCfgState`) configuration helpers, and returns a reference to the newly created object.

This method is the centralized entry point for registering both internal (non-toggleable) and user-facing keybinds, ensuring they honor persisted configuration while preventing duplicates.

## Parameters

| Name       | Type                                  | Description |
|------------|---------------------------------------|-------------|
| `id`       | `std::string`                          | Unique identifier for the keybind. Used for lookup and configuration keys such as `keybind.<id>.*`. |
| `title`    | `std::string`                          | Human-readable name or description of the action to display in UI or logging. |
| `callback` | `Function<void(bool)>&&`              | Move-only functor invoked when the keybind state changes. Receives `true` if the keybind is being activated, `false` otherwise. |
| `internal` | `bool`                                 | Marks whether this binding is considered internal (engine/feature level) or user-facing. Internal keybinds ignore the `keybind.<id>.key` configuration path and instead pull their key directly from the internal key store. Public bindings respect both persisted keys and enablement state. |

## Returns

| Type        | Description |
|-------------|-------------|
| `Keybind&`  | Reference to the registered keybind. If a keybind with the given `id` already exists, that instance is returned. Otherwise, a reference to the newly created and configured keybind is returned. |

## Exceptions / Errors

- **`std::bad_alloc`**: May be thrown if adding a new `Keybind` requires allocating memory for the `m_keybinds` vector.
- **Exceptions from configuration helpers**:  
  - `getCfgKeyInternal`, `getCfgKey`, and `getCfgState` may propagate exceptions from the configuration layer (e.g., formatting or parsing failures, missing config backend).  
  - In particular, `fmt::format` used inside these helpers can throw `std::format_error`, and `config::get<T>` implementations might throw on invalid types or I/O failures.
- **State inconsistency**: If `setKeybindState` or `setKey` have preconditions (e.g., invalid key codes), their contract must be honored; violations could manifest as runtime assertions or exceptions depending on implementation details not shown here.

## Examples

### Example 1: Registering a user-visible action

```cpp
auto& jumpBind = manager.registerKeybindInternal(
    "jump",
    "Jump",
    Function<void(bool)>([](bool pressed) {
        if (pressed) {
            Player::jump();
        }
    }),
    /* internal */ false
);

// After registration, jumpBind.key() is initialized from config::get<Keys>("keybind.jump.key")
// and its enabled state reflects config::get<bool>("keybind.jump.active").
```

This pattern is appropriate for gameplay actions that players can rebind or toggle via the settings UI.

### Example 2: Registering an internal debug shortcut

```cpp
auto& toggleDebug = manager.registerKeybindInternal(
    "debug_toggle",
    "Toggle Debug Overlay",
    Function<void(bool)>([](bool pressed) {
        if (pressed) {
            DebugOverlay::toggleVisibility();
        }
    }),
    /* internal */ true
);

// Internal keybinds read their keys via getCfgKeyInternal, so their binding is driven
// by engine-defined configuration rather than the user UI.
```

Use this variant for developer tools or hidden shortcuts that should always be bound to a specific key or controlled programmatically.

## Notes

- **Duplicate avoidance**: The method scans `m_keybinds` for an existing entry with the same `id`. If found, it avoids re-registration and returns the existing instance, ensuring idempotent behavior.
- **Configuration initialization**:  
  - For **internal** bindings, it uses `getCfgKeyInternal(id)` and forces the binding into an active state via `setKeybindState(id, true)` regardless of any stored state.  
  - For **non-internal** bindings and only after the manager has finished initialization (`m_initialized == true`), it loads both the key (`getCfgKey(id)`) and the stored enabled state (`getCfgState(id)`), ensuring persistent user preferences are respected.
- **Ownership model**: `callback` is accepted as an rvalue reference and moved into the `Keybind`, so callers should provide either a temporary or `std::move` an existing `Function<void(bool)>`.
- **Lazy initialization guard**: If `registerKeybindInternal` is called during early startup (`m_initialized == false`), user-visible keybinds will skip loading their configuration keys/states until initialization completes, preventing access to uninitialized configuration data.
- **Key defaults**: `Keys::None` is used as the default value when no key is configured (via either `getCfgKeyInternal` or `getCfgKey`), representing “no binding”.
- **Callback semantics**: This method does not execute the callback immediately; it merely stores it for future invocations triggered by user input.
- **Thread safety**: Not inherently thread-safe—concurrent calls may require external synchronization unless the manager is designed otherwise.

# setKeybindState

```markdown
# `Manager::setKeybindState`

## Overview
`setKeybindState` initializes, activates, or deactivates a keybind entry within the `Manager`. It synchronizes the keybind’s active state across the runtime configuration and (when not on mobile platforms) updates the in-game GUI so that the user can rebind or remove the keybind. When a keybind is enabled, it is marked initialized and saved to the configuration; when disabled, it is removed from the configuration and the GUI is cleaned up.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `id` | `std::string_view` | Identifier of the keybind to modify. It is used to look up the keybind in `m_keybinds` as well as to construct related configuration keys. |
| `state` | `bool` | Desired active state: `true` to enable the keybind (initializing it and optionally displaying GUI controls), `false` to disable it and remove saved state. |

## Returns
| Type | Description |
| --- | --- |
| `void` | This function does not return a value. |

## Exceptions / Errors
- No exceptions are thrown directly by this function.
- If the keybind is not found in `m_keybinds`, a warning is emitted via `geode::log::warn("Keybind with ID '{}' not found", id);`.

## Examples

### Enable a keybind and bring up its GUI component
```cpp
auto keybindId = "player.jump";
Manager::get()->setKeybindState(keybindId, true);
// The keybind is marked initialized, its active flag is saved to config,
// and on desktop versions a GUI component is added for the user to assign a key.
```

### Disable a keybind and clear saved settings
```cpp
Manager::get()->setKeybindState("player.burst", false);
// The keybind’s active flag is removed from the configuration, and its GUI component
// (if any) is removed so the keybind can no longer be triggered.
```

## Notes
- The function iterates through `m_keybinds` to find a matching keybind. Only the first match is affected.
- When disabling (`state == false`), both `keybind.<id>.active` and `keybind.<id>.key` entries are removed from the configuration so that the keybind can be reinitialized cleanly later.
- On non-mobile platforms (`#ifndef GEODE_IS_MOBILE`), successful activation enqueues GUI work via `gui::Engine::queueAfterDrawing`, adding a keybind component to `tab.keybinds`. This component handles callback logic for reassigning the key and updates the hint label.
- Internal keybinds skip GUI updates entirely (`keybind.isInternal()` check).
- When the user clears the key (`Keys::None`), the keybind’s active configuration is erased again, the keybind is marked uninitialized, and the GUI component is removed.
- A static map `s_keybindComponents` keeps track of GUI components keyed by `id` for removal when the keybind is disabled.
- Always call this function through the singleton (`Manager::get()`) in contexts where the manager is initialized to avoid dereferencing a null pointer.
```

# setupTab

# `Manager::setupTab`

## Overview
`setupTab` initializes and configures the keybinds tab within the in-game menu system for desktop builds. It registers the menu toggle keybind, sets up in-game-only toggles, and manages related UI hints. This ensures that desktop users have a dedicated tab for managing keybind preferences while providing safeguards against problematic key assignments.

## Parameters
None.

## Returns
`void` — this function performs setup work and does not return a value.

## Exceptions / Errors
- None explicitly thrown. However, the function assumes `gui::MenuTab::find("tab.keybinds")` succeeds; if the tab is missing or returns `nullptr`, behavior is undefined and may result in a crash. This function is guarded to execute only when `GEODE_IS_MOBILE` is not defined (i.e., desktop platforms).

## Examples

### Example 1: Initialize Menu Keybinds During Manager Startup
```cpp
int main() {
    auto manager = Manager::get();
    manager->setupTab(); // Sets up the keybinds tab with default toggle behavior.
    // Continue with application initialization...
}
```

### Example 2: Re-setup Tab After Dynamic GUI Reload
```cpp
void reloadMenu() {
    if (auto manager = Manager::get()) {
        manager->setupTab(); // Re-applies tab configuration after GUI reload or theme change.
    }
}
```

## Notes
- This method is compiled only for non-mobile targets (`#ifndef GEODE_IS_MOBILE`), as keybind customization is currently desktop-only.
- The keybind for opening the menu is linked to `keybinds.open-menu` and defaults to the Tab key. If the user attempts to bind the menu toggle to the left mouse button, it is reset back to Tab to avoid soft-locking the UI.
- When the keybind changes, the function retrieves the internal `menu.toggle` keybind through `Manager::get()->getKeybind("menu.toggle")` and updates it accordingly.
- Additional UI elements such as an “in-game only” toggle and context-sensitive hint label are registered so the tab remains informative and interactive.
- `updateHintLabel()` is invoked at the end to sync the hint text with current settings.

# shouldIgnoreInputs

```markdown
## `shouldIgnoreInputs`

### Overview
Determines whether the application should temporarily disregard user input events. This is typically used to avoid conflicting input handling when an immediate-mode GUI (ImGui) is actively receiving text input or when the platform keyboard dispatcher has an active delegate (suggesting the user is interacting with an editor, IME, or another text input field).

### Parameters
This function takes no parameters.

### Returns
- **Type:** `bool`
- **Description:** Returns `true` if the application should ignore general input handling because ImGui is capturing text input or the platform IME/keyboard dispatcher has a delegate. Returns `false` otherwise.

### Exceptions/Errors
`shouldIgnoreInputs` does not throw exceptions. It assumes the necessary singletons (`gui::imgui::ImGuiRenderer` and `CCIMEDispatcher`) are available; if they are not, the behavior depends on the underlying implementations of `get()` and `hasDelegate()` (e.g., null-safe methods or assertions). No explicit error handling is performed here.

### Examples

#### Example 1: Guarding Gameplay Input
```cpp
void handleGameInput() {
    if (shouldIgnoreInputs())
        return; // Skip game input while UI/text input is active

    processPlayerMovement();
    processActionButtons();
}
```
This ensures the player control logic is bypassed whenever ImGui is capturing text input or an IME delegate is active.

#### Example 2: Conditional UI Updates
```cpp
void updateUI() {
    if (!shouldIgnoreInputs()) {
        // Update UI elements that respond to keyboard shortcuts
        updateShortcutStatus();
    }
}
```
This prevents shortcut handling from triggering while the user types into a text field managed by ImGui or the IME.

### Notes
- The function relies on the `ImGuiRenderer` singleton to check `WantTextInput`, which indicates that ImGui is currently capturing keyboard input for widgets such as text boxes.
- It also queries `CCIMEDispatcher::hasDelegate()` to detect if an input method editor (IME) or any other keyboard delegate is active.
- The inline qualifier suggests this function is intended for frequent calls without the overhead of a full function call, fitting use in tight input-processing loops.
- Because the function is stateless and side-effect-free, it can be safely evaluated multiple times per frame without altering program state.
```

# unregisterKeybind

```markdown
## `Manager::unregisterKeybind`

### Overview
Unregisters a keybind from the manager by its identifier. The method first disables the keybind (ensuring the GUI processes the change) and then removes it from the internal collection so that it is no longer available in the configuration.

### Parameters
- `id` (`std::string const&`): The unique identifier of the keybind to unregister. This must match an existing keybind’s `id` field.

### Returns
- `bool`: Returns `true` if a keybind with the given identifier was found, disabled, and removed; returns `false` if no matching keybind exists.

### Exceptions/Errors
- This method does not throw exceptions. It performs a safe lookup and removal; absence of a matching keybind simply results in a `false` return value.

### Examples

```cpp
Manager manager;
// Assume "jump" keybind is registered elsewhere
if (manager.unregisterKeybind("jump")) {
    std::cout << "Jump keybind successfully removed.\n";
} else {
    std::cout << "Jump keybind not found.\n";
}
```

```cpp
Manager manager;
// Remove obsolete keybinds when loading a new profile
for (auto const& obsoleteId : {"sprint", "crouch"}) {
    if (!manager.unregisterKeybind(obsoleteId)) {
        std::cerr << "Warning: Unable to remove obsolete keybind '" << obsoleteId << "'.\n";
    }
}
```

### Notes
- The method iterates through `m_keybinds` and compares each element’s `getId()` result to `id`.
- Before erasing the keybind, `setKeybindState(id, false)` is invoked to ensure the GUI reflects the disabled state immediately.
- Removal is performed via `m_keybinds.erase(it)` on the iterator pointing to the matched keybind.
- The method stops at the first match and returns immediately after successful removal, keeping the operation efficient.
- There is no explicit locking shown, so thread safety depends on the broader `Manager` implementation context.
```

# update

```markdown
# `Manager::update`

---

## Overview

The `Manager::update` method takes a snapshot of the current key–state mappings (`m_keyStates`) and stores them into the “previous” key–state map (`m_lastKeyStates`). By doing so, you preserve the state of each key from the end of one frame (or update cycle) to the beginning of the next, which enables reliable detection of key transitions (e.g. pressed, released, held).

---

## Signature

```cpp
void Manager::update();
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | —           |

---

## Return Value

| Type | Description |
|:-----|:------------|
| `void` | No return value. This function purely updates internal state. |

---

## Exceptions

This method does not explicitly throw any domain‑specific exceptions. However, because it uses `std::unordered_map::insert_or_assign`, it may propagate:

- `std::bad_alloc` if a memory allocation fails while inserting into or rehashing `m_lastKeyStates`.

---

## Usage Examples

### Example 1: Typical Game Loop Integration

```cpp
#include "Manager.h"

Manager inputManager;

while (game.isRunning()) {
    // 1) Process system or user input into the current-state map
    inputManager.processEvents();
    
    // 2) Snapshot current-state → last-state for transition detection
    inputManager.update();
    
    // 3) Query transitions (pressed/released) using both maps
    if (inputManager.isKeyJustPressed(Key::Jump)) {
        player.jump();
    }

    // 4) Continue with game logic, rendering, etc.
    game.update();
    game.render();
}
```

### Example 2: Detecting Key Release

```cpp
// At the end of frame N, record the states
inputManager.update();

// In frame N+1, check for a release event
if (inputManager.wasKeyReleased(Key::Fire)) {
    // Fire button went from pressed → released
    weapon.stopFiring();
}
```

---

## Notes & Implementation Details

- **C++17 Feature**: Uses structured bindings in the range‑based `for`-loop:
  ```cpp
  for (auto& [key, state] : m_keyStates) { … }
  ```
- **Efficiency**: Employs `std::unordered_map::insert_or_assign(key, state)` to either update an existing mapping or insert a new one in one operation.
- **Time Complexity**: O(N) where N = number of entries in `m_keyStates`.
- **State Retention**:  
  – Only keys present in `m_keyStates` are updated in `m_lastKeyStates`.  
  – Keys removed from `m_keyStates` remain in `m_lastKeyStates` until explicitly erased.
- **Thread Safety**: This method is _not_ thread‑safe. If `Manager` is accessed concurrently, external synchronization (e.g., mutex) is required.
- **Capacity Planning**: To avoid repeated rehashing, consider calling `m_lastKeyStates.reserve(m_keyStates.size())` during initialization or when resizing is expected.
- **Typical Workflow**:  
  1. Poll and update `m_keyStates` (current frame).  
  2. Call `update()` to snapshot those states.  
  3. Query both `m_keyStates` and `m_lastKeyStates` to detect transitions.

---
```

# updateHintLabel

```markdown
# `updateHintLabel`

## Overview
`updateHintLabel` ensures the keybinding hint label reflects the current set of visible components in the Keybinds tab and keeps the UI consistent. When the Keybinds tab contains three or fewer components, the hint text (fetched via `i18n::get_("keybinds.hint")`) is applied. Otherwise, the hint is cleared. Additionally, if the application is rendering through the Cocos UI system and the Keybinds tab is active, the method forces a page refresh so that the hint update is immediately visible.

## Parameters
This method does not accept any parameters.

## Returns
- **Type**: `void`  
- **Description**: Performs UI updates without returning a value.

## Exceptions/Errors
- None explicitly thrown. The method safely guards against missing hint labels or renderer instances by validating pointers before use.

## Examples
### Example 1: Responding to component changes
When keybind components are dynamically added or removed (e.g., a plugin adds a custom keybind row), call `updateHintLabel()` afterward to ensure the hint visibility matches the updated component count.
```cpp
// After modifying keybind components dynamically
updateHintLabel();
```

### Example 2: Called during UI refresh routine
Invoke `updateHintLabel()` whenever the Keybinds tab is activated or initialized to keep the hint text synchronized with the stored localization string and to trigger a refresh if Cocos UI is active.
```cpp
void onKeybindTabActivated() {
    // other initialization logic...
    updateHintLabel();
}
```

## Notes
- The method safely exits if `s_hintLabel` is not initialized, preventing null dereference.
- It retrieves the components from the singleton Keybinds tab via `gui::MenuTab::find("tab.keybinds")->getComponents()`, so it depends on the tab existing.
- Hint text is only displayed when the component count is three or fewer; otherwise, the label is explicitly cleared to avoid stale hints.
- When using Cocos rendering, the method checks whether the current tab matches `"tab.keybinds"` before calling `refreshPage`, minimizing unnecessary refresh operations.
```

# execute

# `execute` Method Documentation

---

## Overview

The `execute` method invokes a stored callback function, forwarding a boolean flag that typically represents a “button-down” or “pressed” state. This method is often part of an input- or event-handling class (e.g., a key or mouse event binder) and provides a simple abstraction layer for triggering user‑defined behavior when the associated event occurs.

---

## Signature

```cpp
void execute(bool down);
```

---

## Parameters

| Name | Type   | Description                                                                                   |
| ---- | ------ | --------------------------------------------------------------------------------------------- |
| down | `bool` | A flag indicating the state of the event. <br>- `true`: The event is in the “pressed” or “down” state.<br>- `false`: The event is in the “released” or “up” state. |

---

## Return Value

| Type | Description                 |
| ---- | --------------------------- |
| void | This function does not return a value. |

---

## Exceptions / Errors

- **Callback not set**  
  If the underlying callback (`m_callback`) was not initialized or is empty, invoking `execute()` leads to undefined behavior (most commonly a crash).  
- **Callback-thrown exceptions**  
  Any exception thrown within the user-provided callback will propagate out of `execute()`. The caller should be prepared to handle exceptions if their callback can fail.

---

## Examples

Below are two practical usage scenarios illustrating how `execute` could be used in a simple input-handling setup.

### Example 1: Binding a Keyboard Key

```cpp
#include <iostream>
#include <functional>

class KeyBinding {
public:
    // Constructor accepts a callback
    KeyBinding(std::function<void(bool)> callback)
        : m_callback(callback) {}

    void execute(bool down) {
        m_callback(down);
    }

private:
    std::function<void(bool)> m_callback;
};

int main() {
    // Create a key binding that prints the key state
    KeyBinding jumpKey([](bool down) {
        if (down)
            std::cout << "Jump key pressed.\n";
        else
            std::cout << "Jump key released.\n";
    });

    // Simulate pressing and releasing the key
    jumpKey.execute(true);   // Output: Jump key pressed.
    jumpKey.execute(false);  // Output: Jump key released.

    return 0;
}
```

### Example 2: Toggling a Light on Mouse Click

```cpp
#include <iostream>
#include <functional>

class MouseBinding {
public:
    MouseBinding(std::function<void(bool)> callback)
        : m_callback(callback) {}

    void execute(bool down) {
        m_callback(down);
    }

private:
    std::function<void(bool)> m_callback;
};

int main() {
    bool lightOn = false;

    MouseBinding leftClick([&](bool down) {
        if (down) {
            lightOn = !lightOn;
            std::cout << "Light is now " << (lightOn ? "ON\n" : "OFF\n");
        }
    });

    // Simulate a mouse button click (down/up)
    leftClick.execute(true);   // Output: Light is now ON
    leftClick.execute(false);  // (no output on release in this example)

    return 0;
}
```

---

## Notes

- **Callback Type**  
  The example assumes `m_callback` is a `std::function<void(bool)>`. You may adjust this to a raw function pointer or another callable wrapper if desired.
- **Thread Safety**  
  If `execute()` is called concurrently from multiple threads, ensure that the callback and any captured/shared state are properly synchronized.
- **Performance Consideration**  
  Invoking an `std::function` has a small overhead. For very high-frequency events (e.g., real-time game loops), consider inlining or another low-overhead dispatch mechanism if performance is critical.
- **Error Handling**  
  It is recommended to validate or wrap the callback at construction time:
  ```cpp
  if (!m_callback) {
      throw std::invalid_argument("Callback must not be empty");
  }
  ```
  This preemptively prevents undefined behavior at runtime.

---

*End of `execute` method documentation.*

# push

# `push`

---

## Overview

`push` is a convenience method that triggers the associated action or callback with a `"down"` state, typically representing the pressing of a key, button, or similar input event. Internally, it calls `execute(true)`, ensuring the standard behavior for initiating (or “pressing”) the mapped input action without requiring callers to specify the boolean state themselves.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| — | — | — |

---

## Returns

```cpp
void
```

`push` does not return a value.

---

## Exceptions / Errors

- **Undefined Behavior**:  
  If the internal callback invoked by `execute(true)` has not been initialized (e.g., it is empty or null), calling `push` will result in undefined behavior. The owner of the object must ensure the callback is valid before using `push`.

---

## Examples

### 1. Triggering a Key Press Action

```cpp
class Action {
public:
    explicit Action(std::function<void(bool)> cb)
        : m_callback(std::move(cb)) {}

    void execute(bool down) { m_callback(down); }
    void push() { execute(true); }

private:
    std::function<void(bool)> m_callback;
};

int main() {
    Action jumpAction([](bool down) {
        if (down) {
            std::cout << "Jump started\n";
        }
    });

    // Use push to simulate the button being pressed
    jumpAction.push();  // Output: Jump started

    return 0;
}
```

### 2. Mapping a Controller Button to an Ability Activation

```cpp
void activateShield(bool down) {
    if (down) {
        std::cout << "Shield activated!\n";
    }
}

int main() {
    Action shieldButton(activateShield);

    // Call push whenever the shield button should be pressed
    shieldButton.push();  // Output: Shield activated!

    return 0;
}
```

---

## Notes

- `push` simplifies calling `execute(true)` and is useful when you consistently need to simulate or respond to the “pressed” state of an input.
- Because it relies on `execute`, it inherits the same considerations: ensure that any stored callback is valid before invoking `push`.
- `push` has no parameters and no return value, so it is ideal for straightforward event propagation logic.
- This method does not handle thread-safety internally. If used across threads, synchronization must be managed externally.

# release

# `release`

---

## Overview

`release` is a helper method that triggers an internal action to handle the “released” state of an input event (for example, lifting a key or button). Internally, it simply invokes the shared `execute` method with a `false` flag, delegating all processing to that method and reusing the same callback logic used for handling the “pressed” state.

---

## Declaration

```cpp
void release();
```

---

## Parameters

This method takes **no parameters**.

---

## Returns

```cpp
void
```

`release` does not return a value. Its sole purpose is to inform the encapsulated callback that the associated input has been released.

---

## Exceptions / Errors

- **Undefined Behavior**:  
  If the internal callback used by `execute` has not been initialized (for example, is empty or null), invoking `release` (which calls `execute(false)`) will result in undefined behavior. It is the caller’s responsibility to ensure a valid callback is set before using `release`.

---

## Examples

### 1. Toggle Action on Button Release

```cpp
#include <iostream>
#include <functional>

class InputAction {
public:
    explicit InputAction(std::function<void(bool)> cb)
        : m_callback(std::move(cb)) {}

    void execute(bool down) { m_callback(down); }
    void release() { execute(false); }

private:
    std::function<void(bool)> m_callback;
};

int main() {
    InputAction action([](bool down) {
        if (down) {
            std::cout << "Button pressed\n";
        } else {
            std::cout << "Button released\n";
        }
    });

    action.execute(true); // Simulates press
    action.release();     // Simulates release (outputs "Button released")
}
```

---

### 2. Clean-Up Trigger After Input Ends

```cpp
#include <iostream>
#include <functional>

class CleanupAction {
public:
    explicit CleanupAction(std::function<void(bool)> cb)
        : m_callback(std::move(cb)) {}

    void execute(bool down) { m_callback(down); }
    void release() { execute(false); }

private:
    std::function<void(bool)> m_callback;
};

void stopRecording(bool down) {
    if (!down) {
        std::cout << "Stopping recording... resources released.\n";
    }
}

int main() {
    CleanupAction recordingAction(stopRecording);

    // Recording happens while the input is “down”.
    recordingAction.execute(true);

    // Releasing the input triggers cleanup.
    recordingAction.release(); // Outputs cleanup message
}
```

---

## Notes

- **Delegation to `execute`**  
  `release` is solely a convenience wrapper around `execute(false)`, making the code more expressive when handling the “release” phase of an input event without a caller needing to pass the boolean flag explicitly.

- **Callback Contract**  
  The underlying callback should be designed to properly distinguish between `true` (pressed/down) and `false` (released/up) states so that `release` produces the expected behavior.

- **Thread Safety**  
  This method does not provide any synchronization. If the same instance is accessed from multiple threads, ensure that calls to `release` and any modifications to the callback are properly synchronized externally.

- **Best Practices**  
  Always ensure the callback provided to `execute`/`release` is valid before using `release`. A defensive check (e.g., `if (m_callback)`) inside `execute` can safely guard against undefined behavior.

# execute

# `execute`

## Overview

The `execute` method invokes an internal callback, forwarding a boolean flag to indicate a “down” (pressed) or “up” (released) event. This function is typically used in input‐handling or action‐dispatching systems, where the stored callback encapsulates the logic that should run when an input action occurs.

```cpp
void execute(bool down) { 
    m_callback(down); 
}
```

---

## Parameters

| Name  | Type  | Description                                                                 |
|-------|-------|-----------------------------------------------------------------------------|
| down  | `bool`| A flag indicating the action state:  
|       |       | - `true`:  the input/button/key/etc. is pressed (down).                     |
|       |       | - `false`: the input/button/key/etc. is released (up).                     |

---

## Returns

| Type   | Description                             |
|--------|-----------------------------------------|
| `void` | No return value. Side‐effects occur via the callback. |

---

## Exceptions / Errors

- **Callback invocation**  
  Any exception thrown by the stored callback (`m_callback`) will propagate out of `execute`.  
- **Uninitialized callback**  
  Calling `execute` when `m_callback` is empty (e.g., a default-constructed `std::function`) results in a runtime‐error (`std::bad_function_call`).

---

## Examples

### Example 1: Simple Key-Press Logger

```cpp
#include <iostream>
#include <functional>

// A minimal action class that holds a callback
class InputAction {
public:
    using Callback = std::function<void(bool)>;

    explicit InputAction(Callback cb)
      : m_callback(std::move(cb))
    {}

    void execute(bool down) {
        m_callback(down);
    }

private:
    Callback m_callback;
};

int main() {
    // Create an action that logs "Pressed" or "Released"
    InputAction logAction([](bool down) {
        std::cout << (down ? "Pressed\n" : "Released\n");
    });

    // Simulate input events
    logAction.execute(true);   // Output: Pressed
    logAction.execute(false);  // Output: Released

    return 0;
}
```

---

### Example 2: Toggling a Feature on Release

```cpp
#include <iostream>
#include <functional>

// Reuse the InputAction from the previous example
class InputAction {
public:
    using Callback = std::function<void(bool)>;
    explicit InputAction(Callback cb) : m_callback(std::move(cb)) {}
    void execute(bool down) { m_callback(down); }
private:
    Callback m_callback;
};

int main() {
    bool featureEnabled = false;

    // Only toggle the feature when the key is released (down == false)
    InputAction toggleAction([&featureEnabled](bool down) {
        if (!down) {
            featureEnabled = !featureEnabled;
            std::cout << "Feature "
                      << (featureEnabled ? "Enabled\n" : "Disabled\n");
        }
    });

    // Simulate press/release cycle
    toggleAction.execute(true);   // (press)   no output
    toggleAction.execute(false);  // (release) Feature Enabled

    toggleAction.execute(true);   // (press)   no output
    toggleAction.execute(false);  // (release) Feature Disabled

    return 0;
}
```

---

## Notes

- **Implementation simplicity**  
  `execute` is just a forwarder; it does **not** perform validation, locking, or error handling beyond invoking the callback.
  
- **Callback must be initialized**  
  Ensure `m_callback` is set (e.g., via constructor or setter) before calling `execute`. An empty `std::function` will throw `std::bad_function_call`.
  
- **Thread safety**  
  There is no built‐in synchronization. If the callback object or the data it modifies is shared across threads, external synchronization mechanisms are required.
  
- **Exception propagation**  
  Any exception thrown within the callback is not caught by `execute`—it propagates to the caller. Wrap your callback body in try/catch if you need localized error handling.

# push

# `push`

---

## Overview

`push` is a convenience method that signals an input or action to transition into the “pressed” (or “down”) state. Internally, it simply calls the `execute` function with `true`, passing along the “down” flag to whatever callback the instance encapsulates. This is useful for modeling input events such as a key/button press without repeating the boolean argument each time.

---

## Parameters

This method takes no parameters.

---

## Returns

```cpp
void
```

The method does not return a value.

---

## Exceptions / Errors

- Undefined behavior will occur if `execute(true)` is called when the underlying callback has not been set or is invalid. It is the caller’s responsibility to ensure that the callback is configured before invoking `push`.

---

## Examples

### 1. Input Action Trigger

```cpp
class InputAction {
public:
    explicit InputAction(std::function<void(bool)> cb)
        : m_callback(std::move(cb)) {}

    void execute(bool down) { m_callback(down); }
    void push() { execute(true); }

private:
    std::function<void(bool)> m_callback;
};

int main() {
    InputAction action([](bool down) {
        if (down) {
            std::cout << "Action started\n";
        }
    });

    action.push(); // Output: Action started
    return 0;
}
```

### 2. Virtual Button Press

```cpp
class VirtualButton {
public:
    explicit VirtualButton(std::function<void(bool)> handler)
        : m_handler(std::move(handler)) {}

    void execute(bool down) { m_handler(down); }
    void push() { execute(true); }

private:
    std::function<void(bool)> m_handler;
};

void logButtonState(bool down) {
    std::cout << (down ? "Button pressed\n" : "Button released\n");
}

int main() {
    VirtualButton button(logButtonState);

    button.push(); // Simulate button press
    // Later: button.release() could call execute(false)
    return 0;
}
```

---

## Notes

- `push` is a shorthand for `execute(true)` and is intended to represent the “press” event only; it does not handle the “release” phase.
- Ensure that the callback passed into the owning class is valid before calling `push`. Consider checking the callback (e.g., `if (m_callback)`) before invoking `execute`.
- There is no internal synchronization, so if instances are shared across threads, external locking should be applied.
- The underlying callback is typically stored as `std::function<void(bool)>`, a function pointer, or another callable accepting a single `bool`.

# release

# `release`

---

## Overview

The `release` method serves as a convenient wrapper around the `execute` method, signaling that an input event has transitioned to the “released” (or “up”) state. Internally, it calls `execute(false)`, ensuring that any registered callback is notified with the appropriate boolean flag. This method simplifies client code by providing a semantic name for signaling a release action without manually passing `false`.

---

## Parameters

This method does not accept any parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| — | — | This method does not take arguments. |

---

## Returns

```cpp
void
```

This method returns nothing (`void`).

---

## Exceptions / Errors

- **Undefined Behavior**:  
  If the internal callback (`m_callback`) referenced by `execute` is not set (for example, it is empty or `nullptr`), invoking `release` leads to undefined behavior. The caller must ensure that a valid callback has been registered before using `release`.

---

## Examples

### 1. Input Action with Semantic Release Method

```cpp
#include <iostream>
#include <functional>

class InputAction {
public:
    explicit InputAction(std::function<void(bool)> cb)
        : m_callback(std::move(cb)) {}

    void execute(bool down) { m_callback(down); }

    void release() { execute(false); }

private:
    std::function<void(bool)> m_callback;
};

int main() {
    InputAction action([](bool down) {
        std::cout << (down ? "Pressed\n" : "Released\n");
    });

    // Release event (calls execute(false))
    action.release();  // Output: Released

    return 0;
}
```

### 2. Gamepad Button Binding

```cpp
#include <iostream>
#include <functional>

class GameButton {
public:
    explicit GameButton(std::function<void(bool)> cb)
        : m_callback(std::move(cb)) {}

    void execute(bool down) { m_callback(down); }

    void release() { execute(false); }

private:
    std::function<void(bool)> m_callback;
};

void logButtonState(bool down) {
    if (down) {
        std::cout << "Button Down\n";
    } else {
        std::cout << "Button Released\n";
    }
}

int main() {
    GameButton button(logButtonState);

    // Simulate a button release
    button.release();  // Output: Button Released

    return 0;
}
```

---

## Notes

- `release` is typically used alongside a corresponding method (e.g., `press`, `execute(true)`, or `pressAndHold`) to clearly distinguish between input down and up events.
- The underlying callback is executed with `false`, indicating a release state; ensure the callback handles both `true` (press) and `false` (release) cases appropriately.
- This method does not provide thread-safety guarantees. If multiple threads may call `release` or mutate the callback concurrently, proper synchronization is required.
- Before calling `release`, confirm that a callback is set to avoid undefined behavior.