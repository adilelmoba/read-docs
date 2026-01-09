# addDelegate

# `addDelegate`

Registers a callback (delegate) under a specified key in an internal callback registry. You can choose to insert the callback at the beginning or the end of the list for that key, giving you fine‑grained control over the invocation order when the event identified by `key` is triggered.

---

## Signature

```cpp
void addDelegate(std::string_view key,
                 Function<void()>&& callback,
                 bool first);
```

---

## Overview

- **Purpose**: Store a zero‑argument callback under a string identifier so that it can be invoked later (e.g. when an event is triggered).
- **Behavior**:  
  - If `first == true`, the callback is inserted at the front of the list for the given key (executed earliest).  
  - Otherwise, it is appended to the back (executed last).

---

## Parameters

| Name       | Type                                 | Description                                                                                                                                               |
|:----------:|:------------------------------------:|:---------------------------------------------------------------------------------------------------------------------------------------------------------|
| `key`      | `std::string_view`                   | Identifier for the callback list. If the key does not yet exist in the registry, a new empty list is created.                                             |
| `callback` | `Function<void()>&&`                 | A callable object (e.g. lambda, function pointer, `std::bind` result) taking no arguments and returning `void`. Must be move‑constructible.               |
| `first`    | `bool`                               | If `true`, inserts `callback` at the beginning of the existing list; if `false`, appends it to the end.                                                   |

---

## Return Value

This function returns **nothing** (`void`).

---

## Exceptions

This function may throw if one of the underlying operations fails:

- **`std::bad_alloc`**: Memory allocation failure when growing the internal map or vector.  
- Exceptions thrown by moving or constructing the `Function<void()>` object.  
- Exceptions thrown by `getCallbacks()` or by the map’s `operator[]` when creating/accessing the key.

---

## Examples

### Example 1: Basic registration and trigger order

```cpp
#include <iostream>
#include "EventDispatcher.h" // Hypothetical header

int main() {
    EventDispatcher dispatcher;

    // Register a callback to run *first*
    dispatcher.addDelegate(
        "Startup",
        []() { std::cout << "Step A: Pre-initialization\n"; },
        true
    );

    // Register a callback to run *last*
    dispatcher.addDelegate(
        "Startup",
        []() { std::cout << "Step B: Post-initialization\n"; },
        false
    );

    // Trigger all callbacks under "Startup"
    dispatcher.trigger("Startup");
    // Output:
    // Step A: Pre-initialization
    // Step B: Post-initialization

    return 0;
}
```

---

### Example 2: Mixing free functions and member function callbacks

```cpp
#include <iostream>
#include <functional>
#include "EventDispatcher.h"

void globalCallback() {
    std::cout << "[Global] Callback executed.\n";
}

class Worker {
public:
    void onEvent() const {
        std::cout << "[Member] Worker event handler executed.\n";
    }
};

int main() {
    EventDispatcher dispatcher;
    Worker worker;

    // Member callback runs first
    dispatcher.addDelegate(
        "DoWork",
        std::bind(&Worker::onEvent, &worker),
        true
    );

    // Free function runs after
    dispatcher.addDelegate(
        "DoWork",
        &globalCallback,
        false
    );

    dispatcher.trigger("DoWork");
    // Output:
    // [Member] Worker event handler executed.
    // [Global] Callback executed.

    return 0;
}
```

---

## Notes

- **Internal container**  
  Under the hood, `getCallbacks()` likely returns a reference to something like  
  `std::unordered_map<std::string, std::vector<Function<void()>>>`.  
  Using `operator[]` guarantees that a vector is created for `key` if it does not already exist.

- **Ordering details**  
  - **Front insertion** (`first = true`): New callbacks are stored at the beginning of the list, so multiple “first” insertions execute in **reverse** registration order (LIFO within that subset).  
  - **Append** (`first = false`): New callbacks are added at the end, preserving **FIFO** order.

- **Performance**  
  - **Front insertion** (`vector.insert(begin(), ...)`): *O(N)* in the number of callbacks for that key.  
  - **Append** (`vector.push_back(...)`): Amortized *O(1)*, but may be *O(N)* on reallocation.

- **Thread safety**  
  This method is **not** thread-safe. Concurrent calls must be externally synchronized if multiple threads may register delegates simultaneously.

- **`std::string_view` lifetime**  
  The `key` is copied into the internal map as a `std::string`. Ensure the original data backing the `string_view` remains valid for the duration of the call.

- **Exception safety**  
  Provides the basic guarantee: on exception, no internal resources are leaked, but the insertion for this callback may not have been completed.

---

*End of `addDelegate` documentation.*

# addTempDelegate

# `addTempDelegate`

```cpp
void addTempDelegate(std::string_view key,
                     Function<void()>&& callback,
                     bool first);
```

---

## Overview

`addTempDelegate` registers a temporary callback (delegate) under a given key in an internal callback registry. Callbacks associated with the same key form an ordered list. By specifying the `first` flag, you choose whether the new callback is inserted at the front (highest priority) or appended at the back (lowest priority) of that list. This mechanism is useful for deferring work (e.g. cleanup, notifications, one‑time events) and controlling the invocation order of multiple temporary delegates.

---

## Parameters

| Name       | Type                        | Description                                                                                     |
|:----------:|:---------------------------:|:------------------------------------------------------------------------------------------------|
| `key`      | `std::string_view`          | Identifier (event name) for grouping callbacks. If the key does not exist yet, it will be created. |
| `callback` | `Function<void()>&&`        | A function object, lambda, or functor to invoke later. Taken by rvalue reference and moved into storage. |
| `first`    | `bool`                      | If `true`, insert `callback` at the beginning of the list; otherwise, append it to the end.     |

---

## Returns

`void` — This function does not return a value.

---

## Exceptions / Error Conditions

Although `addTempDelegate` does not explicitly throw its own exceptions, underlying operations may fail:

- **`std::bad_alloc`**  
  If memory allocation fails while resizing the internal containers (`std::unordered_map` or `std::vector`).
- **Move-constructor exceptions**  
  If the move constructor of `Function<void()>` throws.
- **String conversion exceptions**  
  (Typically `noexcept` for `std::string_view` → `std::string` conversions, but included here for completeness.)

> **Note:**  
> - The map lookup (`operator[]`) will create an empty `std::vector<Function<void()>>` for a new key without throwing other exceptions.  
> - No out-of-range or lookup exceptions are thrown, since `operator[]` always inserts a default-constructed value if the key is missing.

---

## Examples

### Example 1: Appending a Callback

Register a logging callback for the `"onDataReceived"` event so that it runs **after** existing callbacks:

```cpp
// A simple logging callback
auto logCallback = []() {
    std::cout << "[onDataReceived] Data received. Logging.\n";
};

// Append to the end of the list
addTempDelegate("onDataReceived", std::move(logCallback), /*first=*/false);

// Later, when you trigger "onDataReceived", logCallback will run in registration order.
```

---

### Example 2: Prepending a High-Priority Callback

Register a cleanup callback for the `"onShutdown"` event so that it runs **before** all other shutdown handlers:

```cpp
addTempDelegate("onShutdown",
    []() {
        cleanupTemporaryFiles();
        std::cout << "Temporary files cleaned up.\n";
    },
    /*first=*/true
);

// This callback now sits at the front of the onShutdown list.
```

---

### Example 3: Multiple Delegates and Invocation

```cpp
addTempDelegate("onSave", []() {
    std::cout << "Saving document to disk...\n";
}, false);

addTempDelegate("onSave", []() {
    std::cout << "Updating UI after save.\n";
}, false);

// Suppose getTempCallbacks()["onSave"] is later iterated:
for (auto& cb : getTempCallbacks()["onSave"]) {
    cb();  // Calls in the order added
}
```

---

## Notes

- **Internal Storage**  
  `getTempCallbacks()` is assumed to return a reference to a map-like container, for example:
  ```cpp
  std::unordered_map<std::string, std::vector<Function<void()>>>&
  getTempCallbacks();
  ```
- **Function Wrapper**  
  `Function<void()>` is a generic, move‑constructible function wrapper (e.g., `std::function<void()>` or a custom light‑weight alternative).
- **Move Semantics**  
  The callback is accepted as an rvalue reference and moved (`std::move(callback)`) into the internal vector to minimize copies.
- **Ternary Insert/Push**  
  The compact ternary expression with `void(...)` is a trick to choose between `insert` (for prepending) and `push_back` (for appending) without generating a value:
  ```cpp
  first
    ? void(existingCallbacks.insert(existingCallbacks.begin(), std::move(callback)))
    : void(existingCallbacks.push_back(std::move(callback)));
  ```
- **Thread Safety**  
  If the registry returned by `getTempCallbacks()` is accessed concurrently from multiple threads, external synchronization (e.g., a mutex) is required to prevent data races. Otherwise, this function is **not** thread‑safe by itself.

# deleteProfile

# `deleteProfile`

Deletes a saved profile file (JSON) from the Mod’s `profiles` directory.

---

## Overview

The `deleteProfile` function removes a user profile JSON file from the game’s save directory. Given the profile name (without extension), it constructs the file path, checks for its existence, and attempts to delete it. Any errors encountered during deletion are logged but not thrown, making this operation safe to call in most contexts.

---

## Syntax

```cpp
void deleteProfile(std::string_view profile);
```

---

## Parameters

| Parameter | Type               | Description                                                                 |
| :-------- | :----------------- | :-------------------------------------------------------------------------- |
| `profile` | `std::string_view` | The name of the profile to delete (without the `.json` extension).          |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Errors & Logging

- If the target JSON file does not exist, the function simply returns without any side-effects or logs.
- If there is an error during file removal (for example, due to filesystem permissions), the function logs an error via `geode::log::error`, including the profile name and the error message. No exceptions are thrown.

---

## Example Usage

### Example 1: Direct deletion in mod initialization

```cpp
#include <Geode/Geode.hpp>

// Somewhere in your mod setup or command handler...
void onModInitialize() {
    // Attempt to delete the "testProfile" profile on startup
    deleteProfile("testProfile");
}
```

### Example 2: Deleting a profile based on user input

```cpp
#include <iostream>
#include <string>
#include <Geode/Geode.hpp>

void promptAndDelete() {
    std::cout << "Enter the profile name you want to delete: ";
    std::string name;
    std::getline(std::cin, name);

    if (name.empty()) {
        std::cout << "Profile name cannot be empty.\n";
        return;
    }

    deleteProfile(name);
    std::cout << "Deletion process attempted for profile: " << name << "\n";
}
```

---

## Notes & Implementation Details

- **File location**:  
  The profiles are stored in the Mod’s save directory under a subfolder named `profiles`. The path is resolved by:
  ```cpp
  auto profilesDir = geode::Mod::get()->getSaveDir() / "profiles";
  ```
- **File naming convention**:  
  Profile files are expected to have a `.json` extension. The function automatically appends `.json` to the provided `profile` string.
- **Non-throwing API**:  
  Uses `std::filesystem::exists` and `std::filesystem::remove` with a `std::error_code` to avoid exceptions. Errors are reported via the Geode logging utility.
- **Thread safety**:  
  `std::filesystem` operations are usually thread-safe on most platforms, but concurrent deletion or I/O on the same file may lead to races. Ensure higher‑level synchronization if needed.
- **C++ Standard**:  
  Requires C++17 or newer for `std::filesystem` and `std::string_view`.
- **Dependency**:  
  - [fmt](https://github.com/fmtlib/fmt) for format string handling.
  - Geode’s logging (`geode::log::error`) and mod utilities (`geode::Mod::get()->getSaveDir()`).

---

> **Tip:** Always verify user input (e.g., sanitize `profile`) if profile names can contain unusual characters or path separators to avoid unintended file system access.

# erase

# `erase`

---

## Overview

The `erase` method removes an entry identified by the given key from the underlying storage container. If the key does not exist, the call is a no-op (i.e., it does nothing). This function provides a simple interface to delete stored elements without returning any status, relying on the behavior of the underlying container’s `erase` method.

```cpp
void erase(std::string_view key) {
    getStorage().erase(key);
}
```

---

## Parameters

| Name | Type                 | Description                               |
|:----:|:---------------------|:------------------------------------------|
| key  | `std::string_view`   | The key of the element to remove. The key is not copied; it must remain valid for the duration of the call. |

---

## Returns

| Type | Description                |
|:----:|:---------------------------|
| `void` | No return value. Deletion success or failure is not reported. |

---

## Exceptions / Error Handling

- **No exceptions** are thrown by this wrapper itself.
- The underlying container’s `erase(key)` may throw if:
  - The key’s hash/functor or comparison operator throws.
  - Custom allocators/comparators used by the container throw.
- If `getStorage()` internally throws (e.g., due to an uninitialized storage or other logic), that exception will propagate out of `erase`.

---

## Examples

### Example 1: Erasing from a Simple Key-Value Store

```cpp
#include <iostream>
#include <string>
#include <unordered_map>

class KeyValueStore {
public:
    void insert(std::string key, int value) {
        storage_.emplace(std::move(key), value);
    }

    void erase(std::string_view key) {
        storage_.erase(key);
    }

    bool contains(std::string_view key) const {
        return storage_.find(key) != storage_.end();
    }

private:
    std::unordered_map<std::string, int> storage_;
};

int main() {
    KeyValueStore store;
    store.insert("user42", 1001);
    std::cout << std::boolalpha << store.contains("user42") << "\n"; // true

    store.erase("user42");
    std::cout << std::boolalpha << store.contains("user42") << "\n"; // false
    return 0;
}
```

### Example 2: Removing a Configuration Entry

```cpp
#include <iostream>
#include <map>
#include <string_view>

class Config {
public:
    void setOption(const std::string& key, const std::string& value) {
        settings_[key] = value;
    }

    void erase(std::string_view key) {
        getStorage().erase(key);
    }

    void printAll() const {
        for (auto const& [k, v] : settings_) {
            std::cout << k << " = " << v << "\n";
        }
    }

private:
    std::map<std::string, std::string>& getStorage() {
        return settings_;
    }

    std::map<std::string, std::string> settings_;
};

int main() {
    Config cfg;
    cfg.setOption("theme", "dark");
    cfg.setOption("timeout", "30");

    std::cout << "Before erase:\n";
    cfg.printAll();

    cfg.erase("timeout");

    std::cout << "\nAfter erase:\n";
    cfg.printAll();
    return 0;
}
```

---

## Notes

- **Zero-copy parameter**  
  Accepting the key as `std::string_view` avoids unnecessary allocations and string copies. Be sure the character data behind the `string_view` remains valid until `erase` returns.

- **Underlying container return value discarded**  
  Standard associative containers (`std::map`, `std::unordered_map`) return the number of elements removed. This wrapper discards that return value for a simpler void interface. If you need to know whether an element was actually erased, you may want to call `contains(key)` before or after removal, or modify the wrapper to return the erase count.

- **Complexity**  
  - **`std::map`**: O(log *n*)  
  - **`std::unordered_map`**: Average-case O(1), worst-case O(*n*)  
  (Depending on your specific container type.)

- **Thread safety**  
  This method is **not** inherently thread-safe. If multiple threads may read/write the same storage concurrently, external synchronization is required.

- **Exception safety**  
  No additional strong guarantees beyond those of the underlying container. Exceptions from hashing, comparison, or allocator code will propagate.

---

*End of documentation for `erase`.*

# executeCallbacks

# `executeCallbacks`

> Executes all callbacks registered under a given name.

---

## Table of Contents

1. [Syntax](#syntax)  
2. [Overview](#overview)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Syntax

```cpp
void executeCallbacks(std::string_view name);
```

---

## Overview

`executeCallbacks` looks up a collection of zero or more parameterless callbacks (stored internally by name) and invokes each one in the order they were registered. If no callbacks are found for the given name, the function returns immediately. This mechanism is commonly used to implement event‐driven hooks or notifications within a system.

---

## Parameters

| Name   | Type                  | Description                                                                                 |
|:------:|:---------------------:|:--------------------------------------------------------------------------------------------|
| `name` | `std::string_view`    | The key identifying which group of callbacks to execute. All callbacks registered under this name will be invoked. |

---

## Returns

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Error Handling

- **No callbacks registered**: If there is no entry for `name`, the function does nothing (no‑op).
- **Callback‐thrown exceptions**: Any exception thrown by an individual callback will propagate out of `executeCallbacks` immediately, and subsequent callbacks will **not** be invoked.
- **Internal lookup errors**: Under normal use, the lookup (`getCallbacks().find(name)`) and iteration logic do not throw exceptions.
  
**Recommendation**: If you cannot tolerate one callback’s failure aborting the rest, wrap your callback body in a `try`/`catch` block when registering:

```cpp
registerCallback("someEvent", [](){
    try {
        // ... your logic ...
    } catch (std::exception& e) {
        Logger::error("Callback failed: {}", e.what());
    }
});
```

---

## Examples

### Example 1: Basic usage

```cpp
// Register a simple callback under "onDataReady"
registerCallback("onDataReady", [](){
    std::cout << "Data is now available!" << std::endl;
});

// Sometime later, after data has been loaded:
executeCallbacks("onDataReady");
// → Prints: "Data is now available!"
```

### Example 2: Multiple callbacks under the same name

```cpp
registerCallback("onShutdown", [](){
    logger::info("Saving user settings...");
});
registerCallback("onShutdown", [](){
    cleanupTemporaryFiles();
});

// When the application begins shutdown:
executeCallbacks("onShutdown");
// → First logs "Saving user settings..."
// → Then calls cleanupTemporaryFiles()
```

### Example 3: Scheduling an error‑popup on the UI thread

This example uses the `callback` helper (see dependency docs) to display an error popup in a thread‑safe manner:

```cpp
std::string err = "Failed to connect to server";
registerCallback("onNetworkError", [err](){
    // Enqueues Popup::create(...) on the main/UI thread
    callback(err);
});

// Later, upon detecting a network error:
executeCallbacks("onNetworkError");
// → Displays an "Error" popup with message "Failed to connect to server"
```

---

## Notes

- **Underlying Container**  
  Internally, `executeCallbacks` calls `getCallbacks()`, which returns a reference to a map of  
  `std::string_view` → `std::vector<std::function<void()>>`. That container must remain valid for the lifetime of your registrations.

- **String‑View Lifetimes**  
  Because keys are stored as `std::string_view`, ensure that the character data you use as `name` (commonly string literals or persistent strings) outlives any calls to `executeCallbacks`. Otherwise, lookups will fail or exhibit undefined behavior.

- **Thread Safety**  
  `executeCallbacks` itself does **not** perform any locking. Concurrent registration or execution of callbacks from multiple threads may result in data races unless you synchronize externally.

- **Invocation Order**  
  Callbacks are invoked in **registration order**. If ordering matters, register them in the desired sequence.

- **Exception Safety**  
  If one callback throws, execution stops immediately and the exception propagates to the caller of `executeCallbacks`. Wrap individual callbacks in `try`/`catch` if you need per‑callback isolation.

# executeTempCallbacks

# `executeTempCallbacks`

Invoke all temporary callbacks registered under a given name/key.

---

## Syntax

```cpp
void executeTempCallbacks(std::string_view name);
```

---

## Overview

`executeTempCallbacks` looks up a collection of zero‑or‑more callbacks previously registered (e.g. via `getTempCallbacks()`) under the string key `name` and invokes each callback in the order it was added. If no callbacks are found for the specified key, the function returns immediately and does nothing.

This mechanism is commonly used to defer or group multiple one‑off actions (such as cleanup routines, UI updates, or error notifications) and trigger them all at once by name.

---

## Parameters

| Name   | Type                       | Description                                                                                       |
|:------:|:--------------------------:|:-------------------------------------------------------------------------------------------------|
| `name` | `std::string_view`         | The identifier/key under which callbacks were registered. Callbacks in the bucket `name` will all be executed. |

---

## Returns

```cpp
void
```

This function does **not** return a value.

---

## Exceptions / Error Handling

- **Missing key**  
  If `name` is not present in the callback registry, the function simply returns; no error or exception is raised.
- **Callback invocation**  
  - Any exceptions thrown by individual callbacks (e.g. `std::runtime_error`, `std::bad_function_call`) are **not** caught by `executeTempCallbacks` and will propagate to the caller.
  - Calling an empty or invalid `std::function<void()>` will throw `std::bad_function_call`.
- **Underlying container access**  
  - Lookup in the callback map (typically a `std::unordered_map` or `std::map`) may throw `std::bad_alloc` if memory allocation fails.
  - Comparisons between the stored keys and `std::string_view` may throw only in very unusual custom-comparator scenarios.
- **Recommendation**  
  Ensure that the registry returned by `getTempCallbacks()` is initialized before registering or executing callbacks, and consider wrapping `executeTempCallbacks` in a try/catch if you need to isolate or log callback failures.

---

## Examples

### Example 1: Basic registration & execution

```cpp
#include <string>
#include <iostream>

// Imagine this is the callback registry API:
auto& getTempCallbacks(); // returns a map<string, vector<function<void()>>>

// Register two simple print callbacks under the key "onFinish":
getTempCallbacks()["onFinish"].push_back([](){
    std::cout << "Step 1 completed\n";
});
getTempCallbacks()["onFinish"].push_back([](){
    std::cout << "Step 2 completed\n";
});

// Later in the code, trigger them all at once:
executeTempCallbacks("onFinish");
// Output:
//   Step 1 completed
//   Step 2 completed
```

### Example 2: Error popup sequence

```cpp
#include <string>
#include "UI/Popup.hpp"
#include "i18n/i18n.hpp"

// Assume callback() is the helper from the dependency doc that schedules
// a popup in the main thread.

auto& registry = getTempCallbacks();

// Register two error‑handling steps under "loadError":
registry["loadError"].push_back([](){
    callback("Failed to read configuration file");
});
registry["loadError"].push_back([](){
    callback("Please check file permissions and retry");
});

// When the config load fails:
executeTempCallbacks("loadError");

// Two popups (or a single combined popup, depending on callback implementation) will appear.
```

---

## Notes

- **Order of execution**  
  Callbacks are invoked in the same sequence they were appended to the `getTempCallbacks()[name]` vector.
- **Persistence**  
  This function does **not** remove or clear the callbacks after execution. If you want one‑time invocation semantics, you must manually erase or clear them from the registry:
  ```cpp
  auto& registry = getTempCallbacks();
  registry.erase("onFinish");  // Remove the entire bucket
  // — or —
  registry["onFinish"].clear(); // Clear vector but keep the key
  ```
- **Thread‐safety**  
  The callback registry itself is not synchronized by `executeTempCallbacks`. If you register and invoke callbacks from multiple threads, you must guard the registry externally (e.g. via a mutex).
- **Lifetime of `name`**  
  Since `name` is a `std::string_view`, ensure that the underlying string data remains valid for the duration of the call.
- **Use cases**  
  - Deferring cleanup or teardown routines until a certain phase of execution  
  - Dispatching named event hooks in a plugin/module system  
  - Grouping UI updates or error‐handling lambdas under a common key  

---END OF DOCUMENTATION---

# file

# `file`

```cpp
std::ifstream file(const std::string& path);
```

---

## Overview

The `file` function is a simple utility that opens a file for input using C++’s standard I/O library (`<fstream>`). It constructs and returns an `std::ifstream` object bound to the specified file path. If the file cannot be opened (for example, because it does not exist or due to insufficient permissions), the function throws an exception to signal the error.

---

## Function Signature

```cpp
#include <fstream>
#include <string>
#include <stdexcept>

/**
 * @brief Opens a file for reading and returns the associated input file stream.
 *
 * Constructs an std::ifstream on the given file path and verifies that the
 * stream is valid (i.e., the file was opened successfully). On failure, throws
 * std::ios_base::failure.
 *
 * @param path  The filesystem path (absolute or relative) of the file to open.
 * @return      A valid std::ifstream object bound to 'path'.
 * @throws      std::ios_base::failure if the file cannot be opened.
 */
inline std::ifstream file(const std::string& path) {
    std::ifstream file(path);
    if (!file.is_open()) {
        throw std::ios_base::failure("Failed to open file: " + path);
    }
    return file;
}
```

---

## Parameters

| Name | Type                      | Description                                      |
|:----:|:-------------------------:|:-------------------------------------------------|
| path | `const std::string&`      | The path (absolute or relative) to the file you want to open for reading. |

---

## Returns

| Type                      | Description                                                                 |
|:-------------------------:|:----------------------------------------------------------------------------|
| `std::ifstream`           | An input file stream object already opened on the specified file path.       |

---

## Exceptions / Errors

- **`std::ios_base::failure`**  
  Thrown if the underlying `std::ifstream` fails to open the file.  
  Common reasons include:
  - The file does not exist.
  - Lack of read permissions.
  - The path points to a directory instead of a regular file.
  - Filesystem errors (e.g., invalid path syntax).

---

## Examples

### Example 1 – Reading entire file into a string

```cpp
#include <iostream>
#include <sstream>

// Read the contents of a text file into a single std::string.
int main() {
    try {
        auto in = file("example.txt");
        std::ostringstream ss;
        ss << in.rdbuf();  // Read entire file buffer
        std::cout << "File contents:\n" << ss.str() << std::endl;
    }
    catch (const std::ios_base::failure& ex) {
        std::cerr << "Error opening file: " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
```

---

### Example 2 – Line-by-line processing

```cpp
#include <iostream>
#include <string>

// Read a file line by line and print each line with a line number.
int main() {
    try {
        auto in = file("data.csv");
        std::string line;
        size_t lineNumber = 1;

        while (std::getline(in, line)) {
            std::cout << lineNumber++ << ": " << line << std::endl;
        }
    }
    catch (const std::ios_base::failure& ex) {
        std::cerr << "Could not open data.csv — " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
```

---

## Notes

- **RAII & Exception Safety**  
  By wrapping the `std::ifstream` constructor in this function, you ensure that the file is properly closed when the returned stream goes out of scope.
- **UTF‑8 & Unicode Paths**  
  On Windows, if you need to support Unicode file names, consider using `std::wstring`/`std::filesystem::path` and the wide-character overloads of `std::ifstream`.
- **Binary vs. Text Mode**  
  This function opens the file in text mode by default. If you require binary mode, you can overload or modify the function to accept a second parameter for `std::ios_base::openmode`.
- **Filesystem Integration**  
  For C++17 and later, you may prefer taking a `const std::filesystem::path&` instead of `std::string` to leverage compile-time path validation and platform‑agnostic path manipulation.
- **Error Details**  
  The thrown `std::ios_base::failure` carries only a generic message. For richer error reporting, you may capture `errno` or use platform-specific APIs to retrieve extended error codes.

# file

```markdown
# `file`

---

## Overview

The `file` function opens an input file stream (`std::ifstream`) for the specified file path. It encapsulates the creation of an `std::ifstream` object and returns it to the caller so that the file’s contents can be read using standard stream operations.

---

## Signature

```cpp
std::ifstream file(const std::string& path);
```

---

## Parameters

| Name   | Type                  | Description                                             |
| ------ | --------------------- | ------------------------------------------------------- |
| `path` | `const std::string&`  | The filesystem path (absolute or relative) to the file you want to open for reading. |

---

## Returns

| Type                | Description                                                                 |
| ------------------- | --------------------------------------------------------------------------- |
| `std::ifstream`     | An input file stream associated with `path`. If opening fails, the stream   |
|                     | will be in a failure state (`!stream.is_open()` or `stream.fail()`).        |

---

## Errors & Exceptions

| Condition                          | Behavior                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| File does not exist or is unreadable | The returned stream’s state flags (`failbit`, `badbit`) will be set.         |
| Insufficient permissions           | Same as above; the stream enters a failure state.                             |
| Invalid path syntax                | Stream will fail to open; check `std::ifstream::is_open()` or `stream.fail()`.|
| **Exceptions**                     | By default, `std::ifstream` does _not_ throw on open/fail. To enable         |
|                                    | exceptions, you must call `stream.exceptions(std::ifstream::failbit);`.       |

---

## Usage Examples

### Example 1: Basic File Open & Read

```cpp
#include <iostream>
#include <fstream>
#include <string>

// Assume this is the function being documented:
std::ifstream file(const std::string& path) {
    std::ifstream in(path);
    return in;
}

int main() {
    auto in = file("data/input.txt");
    if (!in.is_open()) {
        std::cerr << "Error: Could not open file 'data/input.txt'.\n";
        return 1;
    }

    std::string line;
    while (std::getline(in, line)) {
        std::cout << line << '\n';
    }
    return 0;
}
```

### Example 2: Enabling Exceptions on Failure

```cpp
#include <iostream>
#include <fstream>
#include <string>
#include <stdexcept>

std::ifstream file(const std::string& path) {
    std::ifstream in(path);
    // Configure the stream to throw if an I/O operation fails
    in.exceptions(std::ifstream::failbit | std::ifstream::badbit);
    return in;
}

int main() {
    try {
        auto in = file("config/settings.ini");
        // Read configuration data...
    }
    catch (const std::ios_base::failure& e) {
        std::cerr << "I/O Exception: " << e.what() << '\n';
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
```

---

## Notes

- **Stream State Checks**  
  After obtaining the `std::ifstream`, always verify that it opened successfully by calling `is_open()` or testing the stream in a boolean context (`if (!stream)`).

- **Binary vs. Text Mode**  
  By default, `std::ifstream` opens files in text mode. To open in binary mode, you can modify the implementation:
  ```cpp
  std::ifstream in(path, std::ios::in | std::ios::binary);
  ```

- **Lifetime Considerations**  
  The returned `std::ifstream` must remain in scope while you perform read operations. Once it goes out of scope (or is explicitly closed), the file handle is released.

- **Thread Safety**  
  Individual streams are not thread‑safe. If multiple threads need to read the same file, either synchronize access externally or open separate streams.

---

*End of documentation for `file`.*
```



# get

```markdown
# `get`

Retrieves the value associated with a given key from the internal storage.  
If the key does not exist, returns a caller‑provided default value instead of throwing.

---

## Synopsis

```cpp
template<typename T>
T get(std::string_view key, T const& defaultValue);
```

---

## Template Parameters

| Name | Description                                 |
| ---- | ------------------------------------------- |
| `T`  | The type you expect the stored value to be. |

---

## Parameters

| Name           | Type               | Description                                                                                 |
| -------------- | ------------------ | ------------------------------------------------------------------------------------------- |
| `key`          | `std::string_view` | The lookup key. If no entry is found, the function returns `defaultValue`.                  |
| `defaultValue` | `T const&`         | Value to return if `key` is not present. Must be copy‑constructible into `T`.              |

---

## Return Value

- **Type:** `T`  
- **Description:**  
  - If an entry for `key` exists, returns the stored value converted to `T`.  
  - Otherwise, returns `defaultValue`.

---

## Exceptions

| Exception Type         | Condition                                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| `std::out_of_range`    | The key was present according to `has(key)`, but missing in the underlying container (e.g., due to concurrent modification). |
| Any thrown by `get<T>` | Type mismatch or other error when converting the stored value to `T`.                              |
| Any thrown by `T` copy | Error copying/constructing `defaultValue` into the return value.                                   |

---

## Complexity

- **Lookup:**  
  - *O(1)* average for hash‑based containers (`std::unordered_map`).  
  - *O(log n)* for ordered containers (`std::map`).  
- **Conversion:**  
  - Costs associated with `Value::get<T>()` (e.g., type casting, deserialization).

---

## Examples

### 1. Retrieving Primitive Types

```cpp
#include <iostream>
#include <string>

int main() {
    Properties cfg;
    cfg.set("max_retries",    5);
    cfg.set("timeout_ms",   1000);

    // Key present → returns stored value
    int retries = cfg.get<int>("max_retries", 3); // retries == 5
    int timeout = cfg.get<int>("timeout_ms",   500); // timeout == 1000

    // Key absent → returns defaultValue
    int port    = cfg.get<int>("port", 8080);      // port == 8080

    std::cout << "Retries: " << retries
              << ", Timeout: " << timeout
              << ", Port: "    << port
              << std::endl;
    return 0;
}
```

### 2. Retrieving Complex/User‑Defined Types

```cpp
#include <iostream>
#include <vector>
#include <string>

struct Point {
    int x, y;
};

int main() {
    Properties props;
    props.set("username", std::string("alice"));
    props.set("coordinates", std::vector<int>{10, 20});

    // Retrieve a string (with fallback)
    std::string user = props.get<std::string>("username", "guest");

    // Retrieve a vector<int> (with fallback to empty vector)
    std::vector<int> coords = props.get<std::vector<int>>("coordinates", {});

    // Convert the first two elements of coords into a Point
    Point p = (coords.size() >= 2)
                ? Point{ coords[0], coords[1] }
                : Point{ 0, 0 };

    std::cout << "User: " << user
              << ", Point: (" << p.x << ", " << p.y << ")"
              << std::endl;
    return 0;
}
```

---

## Notes

- Internally, `get` first checks `has(key)` to avoid throwing on a missing key.
- Between `has(key)` and `getStorage().at(key)`, concurrent modifications may still cause `std::out_of_range`.
- The stored value is accessed via `getStorage().at(key).get<T>()`. Any conversion or type‑mismatch errors propagate out.
- The default value must be copy‑constructible to `T`.
- This method provides the *strong exception guarantee*: on error, no state is modified and an exception is thrown.

---
```

# get

```markdown
# `get`

```cpp
template <typename T>
geode::Result<T> get(std::string_view key);
```

---

## Overview

The `get` method retrieves a value of type `T` from an internal key–value storage by its string identifier.  
- If the key exists, it returns the stored value wrapped in a successful `geode::Ok<T>`.  
- If the key does not exist, it returns a `geode::Err` containing an appropriate error message.

This function is a member of a class that manages heterogeneous values (e.g., a map of variants). It is typically used when you know the expected type `T` of a stored entry and want safe, expressive error handling in case of missing or mismatched data.

---

## Template Parameters

| Parameter | Description |
|-----------|-------------|
| `T`       | The expected type of the value associated with `key`. Must match the actual stored type. |

---

## Parameters

| Name       | Type                   | Description                                             |
|------------|------------------------|---------------------------------------------------------|
| `key`      | `std::string_view`     | The identifier string for the entry to retrieve.        |

---

## Returns

| Type                         | Description                                                                                      |
|------------------------------|--------------------------------------------------------------------------------------------------|
| `geode::Result<T>`           | - `Ok(T value)` containing the stored value on success.<br>- `Err(std::string message)` on failure. |

---

## Errors / Exceptions

1. **Key Not Found**  
   If the container does not have an entry for `key`, this method returns:
   ```cpp
   geode::Err("Key '<key>' does not exist")
   ```
2. **Out‑of‑Range**  
   Although `has(key)` is checked first, if the underlying storage is modified concurrently between `has` and `at`, a `std::out_of_range` exception may propagate.
3. **Type Mismatch**  
   If the entry exists but the stored value’s actual type does not match `T`, the call to `get<T>()` on the stored variant may throw (e.g., `std::bad_variant_access` or a custom type‐mismatch error).

---

## Complexity

- **Lookup:**  
  - `has(key)`: Average O(1) for hash‐based containers, O(log n) for ordered maps.  
  - `at(key)`: Same as lookup.  
- **Type Dispatch:**  
  - `get<T>()`: Typically O(1) for variant‐based access.

---

## Examples

### Example 1: Retrieving an `int`

```cpp
#include <iostream>
#include "YourStorageClass.hpp"  // where get() is defined

YourStorageClass storage;
storage.set("max_connections", 10);  // Assume a .set(key, value) API exists

auto res = storage.get<int>("max_connections");
if (res) {
    int maxConns = *res;  // or res.unwrap()
    std::cout << "Max connections = " << maxConns << "\n";
} else {
    std::cerr << "Error: " << res.error() << "\n";
}
```

### Example 2: Retrieving a `std::string` with a Default

```cpp
#include <iostream>
#include "YourStorageClass.hpp"

YourStorageClass storage;
// No "username" has been set

auto usernameRes = storage.get<std::string>("username");
// Provide a default if missing
std::string username = usernameRes.value_or("guest_user");
std::cout << "Username = " << username << "\n";
// Output: Username = guest_user
```

### Example 3: Handling Missing Key

```cpp
#include <iostream>
#include "YourStorageClass.hpp"

YourStorageClass storage;

auto colorRes = storage.get<std::string>("theme_color");
if (!colorRes) {
    // Log full error message
    std::cout << "Failed to load theme color: " << colorRes.error() << std::endl;
    // Output: Failed to load theme color: Key 'theme_color' does not exist
}
```

---

## Notes

- **String Lifetime**  
  The `key` parameter is a `std::string_view`. Ensure that the source string remains valid for the duration of the call.
- **Thread Safety**  
  This method is **not** inherently thread‐safe. Synchronize access to the underlying storage if used concurrently.
- **Check Before Cast**  
  Although this method checks for key existence, it does **not** verify that the stored type matches `T`. Catch or handle `std::bad_variant_access` (or your variant’s equivalent) if you suspect a mismatch.
- **Atomicity**  
  The separate `has(key)` and `at(key)` calls imply a tiny window for concurrent modification issues. In multithreaded contexts, guard with mutexes or use atomic operations if needed.

---

*End of `get` documentation.*
```

# getCallbacks

```markdown
# `getCallbacks`

## Overview
The `getCallbacks` function provides access to a single, application‑wide registry of callbacks. It implements the Meyers’ Singleton pattern by using a function‑local `static` variable, ensuring that there is exactly one `CallbackMap` instance for the entire program. Callers can use this map to register, unregister, or invoke callbacks by key.

---

## Signature
```cpp
CallbackMap& getCallbacks();
```

---

## Parameters
This function takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| —         | —    | —           |

---

## Returns
| Return Type    | Description                                                                 |
| :------------- | :-------------------------------------------------------------------------- |
| `CallbackMap&` | A reference to the singleton `CallbackMap` instance used to store callbacks. |

---

## Exceptions / Error Handling
- **No exceptions thrown.**  
- **Thread safety:**  
  - The initialization of the static `CallbackMap` is thread‑safe in C++11 and later.  
  - **However**, concurrent read/write access to the returned map is **not** synchronized by this function. If multiple threads register or invoke callbacks on the map concurrently, external synchronization (e.g., a mutex) is required to avoid data races.

---

## Examples

### Example 1: Registering and invoking a callback

```cpp
#include <iostream>
#include <string>
#include <unordered_map>
#include <functional>

// Alias for illustration; adapt to your codebase as needed.
using CallbackMap = std::unordered_map<std::string, std::function<void(int)>>;

// Declaration of getCallbacks (defined elsewhere).
CallbackMap& getCallbacks();

int main() {
    // Register a callback that prints received data.
    getCallbacks()["onDataReceived"] = [](int data) {
        std::cout << "Data received: " << data << std::endl;
    };

    // Later in the code, find and invoke the callback.
    auto it = getCallbacks().find("onDataReceived");
    if (it != getCallbacks().end()) {
        it->second(42);  // Output: Data received: 42
    }

    return 0;
}
```

### Example 2: Clearing all callbacks at shutdown

```cpp
#include <iostream>
#include <unordered_map>
#include <functional>

// Alias for illustration; adapt to your codebase as needed.
using CallbackMap = std::unordered_map<std::string, std::function<void()>>;

// Declaration of getCallbacks (defined elsewhere).
CallbackMap& getCallbacks();

// Helper function to clear the registry.
void clearAllCallbacks() {
    auto& registry = getCallbacks();
    registry.clear();
    std::cout << "All callbacks have been cleared." << std::endl;
}

int main() {
    // Register some simple callbacks.
    getCallbacks()["onStart"] = [](){ std::cout << "Started" << std::endl; };
    getCallbacks()["onStop"]  = [](){ std::cout << "Stopped" << std::endl; };

    // Clear them before exiting.
    clearAllCallbacks();

    return 0;
}
```

---

## Notes
- **Meyers’ Singleton:**  
  Uses a function‑local `static` variable (`callbacks`) to ensure a single instance without manual memory management.
- **Lifetime:**  
  The `callbacks` map is constructed on first use and destroyed (in reverse order of construction) after `main()` exits. Avoid accessing it during static-object teardown in other translation units.
- **Performance:**  
  Accessing a local static variable has minimal overhead after initialization. Use efficient key types if performance of map lookups is critical.
- **Thread Safety Reminder:**  
  - Initialization is thread‑safe in C++11+.  
  - **Modifications** (insert/erase/update) and **concurrent reads** are **not** protected—wrap accesses in a mutex if used from multiple threads.
```

# getProfiles

```markdown
# `getProfiles`

## Overview
`getProfiles` gathers the names of the saved profile configurations stored in the Geode modding environment. It scans the dedicated `profiles` directory within the mod's save data and returns a list of profile identifiers derived from each `.json` file found. Any issues encountered while accessing or enumerating the directory are logged, allowing the caller to handle an empty result without throwing.

## Parameters
This function takes **no parameters**.

## Returns
- **Type:** `std::vector<std::string>`
- **Description:** A list of profile names (without file extensions) extracted from every `.json` file present inside the mod’s `profiles` directory. If the directory is missing, empty, or an error prevents enumeration, an empty vector is returned.

## Exceptions / Errors
- The function does **not throw exceptions**; instead, it relies on `std::error_code` to capture filesystem errors.
- Any failure to access the directory or list its contents is logged through `geode::log::error`, ensuring the caller is notified of the failure without disrupting control flow.

## Examples

### Example 1: Display Available Profiles
```cpp
auto profiles = getProfiles();
for (const auto& profile : profiles) {
    std::cout << "Available profile: " << profile << "\n";
}
if (profiles.empty()) {
    std::cout << "No profiles found.\n";
}
```

### Example 2: Populate a UI Dropdown
```cpp
auto profileNames = getProfiles();
ui::Dropdown profileDropdown;
for (const auto& name : profileNames) {
    profileDropdown.addItem(name);
}
profileDropdown.setPlaceholder("Select a profile");
```

## Notes
- The function only considers files with a `.json` extension and ignores directories or non-regular files.
- Profile names are derived from the filename stem (the part before `.json`), so files like `custom.json` become `"custom"` in the returned list.
- Any filesystem errors encountered during access or iteration are logged via `geode::log::error`, but the function still returns an empty vector to keep the caller’s logic simple and resilient.
- It uses `geode::Mod::get()->getSaveDir()` to determine the base save directory, ensuring profiles are read from the mod’s dedicated storage area.
```

# getStorage

```markdown
### `getStorage`

#### Overview
`getStorage` provides access to a shared JSON configuration storage for the mod. The first time it is called, it loads `config.json` from the mod’s save directory, parsing the contents into a `nlohmann::json` object. If the file cannot be opened or parsed, it falls back to an empty JSON object and emits a warning; subsequent calls return the same in-memory object.

#### Parameters
This function takes **no parameters**.

#### Returns
- **Type:** `nlohmann::json&`  
- **Description:** A reference to the singleton JSON object representing the current configuration. This allows callers to read from or mutate the configuration in place.

#### Exceptions / Errors
- The function itself does not throw exceptions. Instead, it logs warnings via `geode::log::warn` in the following situations:
  - When `config.json` cannot be opened (e.g., missing file or permission issues).
  - When parsing `config.json` fails (e.g., invalid JSON syntax).
- The failure cases fall back to an empty JSON object to ensure the rest of the application continues operating.

#### Examples

```cpp
// Example 1: Read a configuration value with a default fallback.
nlohmann::json& storage = getStorage();
int maxPlayers = storage.value("maxPlayers", 4); 
geode::log::debug("Configured max players: {}", maxPlayers);
```

```cpp
// Example 2: Update and persist a configuration setting.
nlohmann::json& storage = getStorage();
storage["enableFeatureX"] = true;
// Later, serialize `storage` back to config.json using standard JSON I/O mechanisms.
```

#### Notes
- The returned `nlohmann::json` object is static and shared across the entire process; modifications persist in memory for the lifetime of the application until explicitly serialized back to disk.
- Logging occurs via `geode::log` utilities to inform developers when the configuration file cannot be loaded or parsed.
- Actual saving of changes must be handled elsewhere; `getStorage` only manages loading and in-memory access.
```

# getTemp

```markdown
# `getTemp`

```cpp
template<typename T>
T getTemp(std::string_view key,
          T const& defaultValue);
```

---

## Overview

`getTemp` is a templated accessor function that retrieves a value of type `T` from a temporary storage (e.g. a map or registry) keyed by a string. If the specified key does not exist in the storage, it returns a user‑provided default value. This is useful for safely querying optional or dynamically typed values without having to manually check for existence every time.

---

## Template Parameters

| Name | Description                                       |
|------|---------------------------------------------------|
| `T`  | The expected type of the stored value.            |

---

## Parameters

| Name            | Type                  | Description                                                                                             |
|-----------------|-----------------------|---------------------------------------------------------------------------------------------------------|
| `key`           | `std::string_view`    | The identifier string used to look up the value in the temporary storage.                               |
| `defaultValue`  | `T const&`            | A fallback value of type `T` that is returned if the storage does not contain an entry for `key`.       |

---

## Returns

**Type:** `T`

If the key exists in the temporary storage and can be successfully cast to `T`, that stored value is returned. Otherwise, the provided `defaultValue` is returned.

---

## Exceptions / Errors

Although `getTemp` guards against a missing key by returning `defaultValue` when `hasTemp(key) == false`, callers should be aware of the following potential exceptions:

| Exception                     | Condition                                                                                           |
|-------------------------------|-----------------------------------------------------------------------------------------------------|
| `std::out_of_range`           | In the unlikely event of a race condition where the key is erased between `hasTemp` and `at()`.    |
| `std::bad_any_cast`           | If the underlying storage uses `std::any` and the contained value cannot be cast to `T`.           |
| `std::bad_variant_access`     | If the underlying storage uses `std::variant` and the stored variant alternative is not `T`.       |

> **Note:** The exact exception type depends on your implementation of `getTempStorage().at(key).get<T>()`.

---

## Examples

### Example 1: Retrieving an integer with a fallback

```cpp
#include <iostream>
// Assume getTemp, hasTemp, and getTempStorage are defined in your utilities.

int main() {
    // Suppose we pre-populate the temp storage elsewhere:
    // setTemp("max_retries", 5);

    int maxRetries = getTemp("max_retries", 3);
    std::cout << "Max retries: " << maxRetries << "\n";
    // If "max_retries" exists and holds an int, it prints that value.
    // Otherwise, it prints the default (3).
}
```

### Example 2: Retrieving a std::string or using a default

```cpp
#include <iostream>

int main() {
    // No entry for "username" has been set in the temp storage.
    std::string username = getTemp("username", std::string{"guest"});
    std::cout << "Hello, " << username << "!\n";
    // Outputs: Hello, guest!
}
```

### Example 3: Using a custom type

```cpp
#include <iostream>

struct Point { double x, y; };

// Provide a helper to store and retrieve a Point in your temp storage:
// setTemp("origin", Point{0.0, 0.0});

int main() {
    Point defaultOrigin{1.0, 1.0};
    Point origin = getTemp("origin", defaultOrigin);
    std::cout << "Origin is at (" << origin.x << ", " << origin.y << ")\n";
}
```

---

## Notes

- **Existence Check**  
  Internally, `getTemp` first calls `hasTemp(key)`. If no entry is found, it immediately returns `defaultValue`. This avoids throwing an exception for missing keys.
- **Type Safety**  
  The stored value must actually be of type `T` (or safely convertible to `T`) or a cast exception (e.g. `std::bad_any_cast` or `std::bad_variant_access`) may be thrown.
- **Performance**  
  The average-case time complexity is O(1) for both the key-existence check and retrieval (assuming a hash‑based map).  
- **Thread Safety**  
  If your temporary storage is shared across threads, ensure proper synchronization around `hasTemp`, `getTempStorage()`, and any mutation functions to avoid race conditions.
- **Inline Implementation**  
  This function is typically defined in a header (inline) because it is a function template.  

---

*End of `getTemp` documentation.*
```

# getTemp

# `getTemp`

Fetches a previously stored temporary value by key and attempts to cast it to the requested type. Returns a `geode::Result<T>` that either contains the retrieved value or an error message if the key does not exist or the type does not match.

---

## Synopsis

```cpp
template <typename T>
geode::Result<T> getTemp(std::string_view key);
```

---

## Overview

`getTemp<T>` provides a safe, error‑aware way to retrieve a temporary value from a central storage (often a map or dictionary) by its string key.  
- If the key exists, the stored value is cast to type `T` and returned as `geode::Ok<T>`.  
- If the key is missing, an error is returned as `geode::Err(std::string)`.

This function is ideal when you want to fetch heterogeneous “temporary” data by name and handle missing or mismatched‐type situations gracefully, without throwing exceptions.

---

## Template Parameters

| Name | Description                                    |
| ---- | ---------------------------------------------- |
| `T`  | The expected type of the stored value to retrieve. |

---

## Parameters

| Name   | Type                    | Description                                         |
| ------ | ----------------------- | --------------------------------------------------- |
| `key`  | `std::string_view`      | The identifier under which the temporary value was stored. |

---

## Returns

| Type                    | Description                                                                 |
| ----------------------- | --------------------------------------------------------------------------- |
| `geode::Result<T>`      | - **Ok**: contains the value of type `T` when the key exists and types match. <br/> - **Err**: contains an error message if the key is not found. |

---

## Errors

Rather than throwing an exception, `getTemp` returns an error state (`geode::Err`) in the following situation:

| Condition                               | Error Message                         |
| --------------------------------------- | ------------------------------------- |
| `!hasTemp(key)` (key does not exist)    | `"Key '<key>' does not exist"`        |

> **Note:** If the underlying storage or cast to `T` fails with an exception (e.g., bad cast inside `get<T>()`), that exception will propagate unless caught by the caller.

---

## Usage Examples

### Example 1: Retrieving a simple type

```cpp
#include <iostream>
#include <geode/Result.hpp>
#include <fmt/format.h>

// Assume setTemp<int>("lives", 3) was called earlier
void exampleSimple() {
    auto result = getTemp<int>("lives");
    if (result) {
        std::cout << "Player lives: " << *result << "\n";
    } else {
        std::cerr << "Error fetching lives: " << result.error() << "\n";
    }
}
```

**Output (on success):**
```
Player lives: 3
```

**Output (if key missing):**
```
Error fetching lives: Key 'lives' does not exist
```

---

### Example 2: Storing and retrieving a user‐defined struct

```cpp
#include <iostream>
#include <geode/Result.hpp>
#include <fmt/format.h>

struct PlayerData {
    std::string name;
    int health;
};

// Somewhere in initialization code:
setTemp<PlayerData>("player1", PlayerData{"Alice", 100});

void exampleStruct() {
    auto res = getTemp<PlayerData>("player1");
    if (res) {
        PlayerData pd = *res;
        std::cout << fmt::format("Name: {}, Health: {}\n", pd.name, pd.health);
    } else {
        std::cerr << "Failed to load player data: " << res.error() << "\n";
    }
}
```

---

## Notes

- **Storage Lookup**: Internally, `getTemp` calls `hasTemp(key)` to check for the existence of `key` and `getTempStorage().at(key).get<T>()` to extract the value.
- **Performance**: 
  - A double‐lookup is avoided by using `std::map::at` only after existence is confirmed.
  - Casting to `T` may involve dynamic checks depending on your storage’s implementation.
- **Thread Safety**: Ensure that `getTempStorage()` and related mutators (`setTemp`, `clearTemp`, etc.) are properly synchronized if accessed from multiple threads.
- **Error Propagation**:  
  - Missing keys produce a controlled `Err` value.  
  - Any exceptions thrown by the underlying storage or `get<T>()` will propagate; catch them if needed.
- **Formatting**: The error message uses the [fmt](https://github.com/fmtlib/fmt) library for consistent and efficient string formatting.

---

*Document generated on {{DATE}}*

# getTempCallbacks

```markdown
# `getTempCallbacks`

Returns a reference to a lazily‐initialized, process‐lifetime map of callbacks intended for temporary or ad‑hoc use. The map is created on first use, lives for the remainder of the program, and can be used to register, retrieve, invoke, or clear callbacks from anywhere in your code without requiring a global variable.

---

## Table of Contents

1. [Overview](#overview)  
2. [Parameters](#parameters)  
3. [Returns](#returns)  
4. [Exceptions / Errors](#exceptions--errors)  
5. [Examples](#examples)  
6. [Notes](#notes)  

---

## Overview

```cpp
CallbackMap& getTempCallbacks()
```

- **Purpose**: Provide a single, shared instance of a callback map that is initialized on first call and lives until program termination.
- **Use Case**: Useful for quick prototyping, temporary event hooks, cross-module signaling, or anywhere you want a “grab‑and‑go” registry of named callbacks without polluting global namespace with your own globals.

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|:----:|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type      | Description |
|------------------|-------------|
| `CallbackMap&`   | Reference to the single static instance of the callback map (`tempCallbacks`). |

---

## Exceptions / Errors

- **No exceptions are explicitly thrown** by this function.
- **Static initialization** of `tempCallbacks` may throw if the default constructor of `CallbackMap` throws (highly unlikely for a standard container without custom allocators).
- **Thread-safety**:  
  - Since C++11, function-local statics are initialized in a thread-safe manner.
  - **However**, concurrent access (insertion/erase/invocation) on the returned `CallbackMap` **is not** inherently synchronized. You must provide your own locking if you share it between threads.

---

## Examples

Below are two common usage scenarios. Adjust `CallbackMap`’s key/value types to suit your application (the examples assume `std::string` → `std::function<void(int)>`).

### Example 1: Registering and Invoking Callbacks

```cpp
#include <iostream>
#include <string>
#include <functional>
#include <unordered_map>

// Alias your callback‐map type
using CallbackMap = std::unordered_map<std::string, std::function<void(int)>>;

// The function under documentation
CallbackMap& getTempCallbacks() {
    static CallbackMap tempCallbacks;
    return tempCallbacks;
}

void processEvent(int data) {
    // Invoke all registered callbacks with the provided data
    for (auto& kv : getTempCallbacks()) {
        kv.second(data);
    }
}

int main() {
    // Register two callbacks
    getTempCallbacks()["logger"] = [](int v) {
        std::cout << "[Logger] Received value: " << v << "\n";
    };
    getTempCallbacks()["squared"] = [](int v) {
        std::cout << "[Squared] " << v << "^2 = " << (v * v) << "\n";
    };

    // Process an event (will invoke both callbacks)
    processEvent(5);

    return 0;
}
```

**Expected Output:**
```
[Logger] Received value: 5
[Squared] 5^2 = 25
```

---

### Example 2: Clearing and Reusing the Callback Map

```cpp
#include <iostream>
#include <functional>
#include <unordered_map>

// Alias your callback‐map type
using CallbackMap = std::unordered_map<std::string, std::function<void(int)>>;

CallbackMap& getTempCallbacks() {
    static CallbackMap tempCallbacks;
    return tempCallbacks;
}

int main() {
    // Register a callback temporarily
    getTempCallbacks()["oneTime"] = [](int v) {
        std::cout << "One-time callback with " << v << "\n";
    };

    // Invoke and then clear all callbacks
    for (auto const& kv : getTempCallbacks()) {
        kv.second(42);
    }
    getTempCallbacks().clear();

    // Confirm the map is cleared
    if (getTempCallbacks().empty()) {
        std::cout << "Callback map is now empty.\n";
    }

    // Re-register for another purpose
    getTempCallbacks()["another"] = [](int v) {
        std::cout << "Another callback: " << v << "\n";
    };
    getTempCallbacks().at("another")(99);

    return 0;
}
```

**Expected Output:**
```
One-time callback with 42
Callback map is now empty.
Another callback: 99
```

---

## Notes

- **Static Lifetime**  
  The `tempCallbacks` map is constructed on first invocation of `getTempCallbacks()` and is destructed at program exit.
- **Thread-Safe Initialization**  
  Starting with C++11, initialization of function‑local statics is thread-safe. If you are compiling with an older standard, consider using `std::call_once` or a manual guard.
- **No Built‑in Synchronization**  
  While initialization is safe, concurrent modifications (e.g., inserts, erases, iterations) require your own mutex or lock mechanism.
- **Singleton‑like Behavior**  
  This pattern emulates a singleton for `CallbackMap` without exposing a public global — registration is simply `getTempCallbacks()[key] = callback;`.
- **Custom Key/Value Types**  
  Swap out `std::string` or `int` in the examples to suit your callback signature or identifier type (e.g., function pointers, custom structs, etc.).

---

*End of documentation for `getTempCallbacks`.*
```

# getTempStorage

# `getTempStorage`

Retrieves a reference to a single, function‐local static `nlohmann::json` object that can be used as temporary or scratch storage throughout the application. This helper avoids repeated allocations or the need to pass around a JSON object explicitly.

---

## Overview

`getTempStorage` returns a reference to a lazily‐initialized, function‐local `nlohmann::json` instance. Because the JSON object is declared `static` within the function, it is:

- **Initialized exactly once** on first call.
- **Destroyed automatically** at program termination.
- **Reusable** across multiple calls and translation units.

This makes it ideal for holding transient data, debugging information, or acting as a singleton-like scratchpad without polluting the global namespace.

---

## Function Signature

```cpp
nlohmann::json& getTempStorage();
```

---

## Parameters

This function takes **no parameters**.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type                 | Description                                                                 |
|----------------------|-----------------------------------------------------------------------------|
| `nlohmann::json&`    | Reference to the single, function‐local static JSON object for temporary use. |

---

## Exceptions / Errors

- **None thrown directly** by `getTempStorage()`.
- However, subsequent operations on the returned `nlohmann::json` object **may throw** exceptions defined by the [nlohmann::json library](https://github.com/nlohmann/json), such as:
  - `nlohmann::json::parse_error`
  - `nlohmann::json::type_error`
  - `nlohmann::json::out_of_range`
  - `std::bad_alloc` (on memory allocation failure)

---

## Examples

### Example 1: Storing and Reusing Temporary Data

```cpp
#include <iostream>
#include <nlohmann/json.hpp>

// Retrieve the scratchpad JSON object
nlohmann::json& temp = getTempStorage();

// Populate temporary data
temp["user_id"]    = 42;
temp["session_id"] = "ABC123";
temp["flags"]      = { "admin", "debug" };

// Print JSON for debugging
std::cout << "Temp storage: " << temp.dump(2) << std::endl;

// Clear when done
temp.clear();
```

**Output:**
```json
{
  "flags": [
    "admin",
    "debug"
  ],
  "session_id": "ABC123",
  "user_id": 42
}
```

---

### Example 2: Cross‐Function Accumulation

```cpp
#include <nlohmann/json.hpp>

// Function that writes intermediate results
void accumulateMetrics(int value) {
    nlohmann::json& metrics = getTempStorage();
    metrics["count"] = metrics.value("count", 0).get<int>() + 1;
    metrics["sum"]   = metrics.value("sum",   0).get<int>() + value;
}

// Function that reports and resets
void reportAndReset() {
    nlohmann::json& metrics = getTempStorage();
    std::cout << "Metrics: " << metrics.dump() << std::endl;
    metrics.clear();
}

int main() {
    accumulateMetrics(10);
    accumulateMetrics(20);
    accumulateMetrics(30);

    reportAndReset();
    // Output: Metrics: {"count":3,"sum":60}

    return 0;
}
```

---

## Notes

1. **Lazy Initialization**  
   The first call to `getTempStorage()` constructs the `nlohmann::json` object. Subsequent calls simply return the already-created instance.

2. **Thread Safety**  
   - Since C++11, function-local statics are initialized in a thread-safe manner.  
   - **However**, concurrent reads/writes to the same `nlohmann::json` instance must still be synchronized externally (e.g., via mutexes) to avoid data races.

3. **Lifetime**  
   The static `tempStorage` object lives until program termination (i.e., it is destroyed automatically as part of static de-initialization).

4. **Usage Considerations**  
   - This storage is **shared** across all call sites—use it for truly temporary or debug-only data.  
   - Avoid depending on its content in production code where shared mutable state may introduce subtle bugs.

5. **Memory Footprint**  
   - The JSON object grows dynamically as you insert data.  
   - Call `tempStorage.clear()` to release stored values; memory may not shrink immediately but will be reused for future inserts.

---

*End of Documentation*

# getType

### `getType`

#### Overview
`getType` retrieves the JSON type of a configuration entry identified by `key`. It consults the shared configuration storage exposed by `getStorage` and safely reports whether the entry exists and, if so, what data type it currently holds (e.g., string, number, array, object, etc.).

#### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `key` | `std::string_view` | The configuration key whose type should be inspected. `key` is treated case-sensitively and must match the exact path stored in `config.json`. |

#### Returns
- **Type:** `nlohmann::detail::value_t`
- **Description:** The JSON value type associated with `key` (e.g., `object`, `array`, `string`, `number_integer`, etc.). If the key is not present, the function returns `nlohmann::detail::value_t::null`, indicating absence rather than an actual null value stored in the configuration.

#### Exceptions / Errors
- The function itself does not throw, but it relies on `getStorage()`, which loads and caches the JSON file. If the storage has not been loaded yet, `getStorage` logs warnings when `config.json` is missing or malformed and silently falls back to an empty object.
- `getType` uses `getStorage().at(key)` after calling `has(key)`; therefore, it avoids throwing `std::out_of_range` because it only accesses existing keys. No additional exceptions are expected from `getType`.

#### Examples

```cpp
// Example 1: Check if a key stores an object before accessing it.
if (getType("graphics") == nlohmann::detail::value_t::object) {
    auto& graphicsConfig = getStorage()["graphics"];
    // Safely manipulate nested settings...
}
```

```cpp
// Example 2: Branch behavior based on whether a setting is defined.
switch (getType("forceFPS")) {
    case nlohmann::detail::value_t::number_integer:
    case nlohmann::detail::value_t::number_float:
        geode::log::debug("Manual FPS override configured.");
        break;
    case nlohmann::detail::value_t::null:
        geode::log::debug("No FPS override configured; relying on defaults.");
        break;
    default:
        geode::log::warn("Unexpected type for forceFPS in config.json.");
}
```

#### Notes
- `getType` depends on `getStorage()` for access to the shared configuration; modifications to the returned JSON object persist in memory until explicitly serialized elsewhere.
- Since `has(key)` is used before accessing the entry, calling `getType` does not risk throwing `std::out_of_range` even though `nlohmann::json::at` is used internally.
- The return value `nlohmann::detail::value_t::null` is ambiguous: it can mean either the key is missing (this function’s definition) or the key exists but is explicitly set to JSON `null`. To distinguish, `has(key)` can be used directly if necessary.

# has

## `has`

### Overview
`has` checks whether the shared configuration storage contains a given key. It delegates to the singleton JSON object obtained via `getStorage`, allowing callers to query the in-memory mod configuration without reloading from disk.

### Parameters
- `key` (`std::string_view`): The configuration key to look up. It should match the string literal or identifier used within `config.json`.

### Returns
- `bool`: Returns `true` if the configuration storage contains the specified key; `false` otherwise.

### Exceptions / Errors
This function does not throw exceptions. Any issues related to loading or parsing `config.json` are handled within `getStorage`, which logs warnings and falls back to an empty JSON object if necessary.

### Examples

```cpp
// Example 1: Check if a configuration override exists before applying it.
if (has("maxPlayers")) {
    geode::log::debug("Custom maxPlayers configuration supplied.");
} else {
    geode::log::debug("Using default maxPlayers value.");
}
```

```cpp
// Example 2: Guard access to a nested configuration block.
if (has("features") && getStorage()["features"].contains("enableFeatureX")) {
    bool featureEnabled = getStorage()["features"]["enableFeatureX"];
    // Apply feature toggle...
}
```

### Notes
- `has` relies on `getStorage`, which caches the parsed `config.json` in memory and is shared across the entire process. Subsequent calls reuse the same JSON object.
- Because `getStorage` returns a reference, the JSON storage can be mutated elsewhere; `has` reflects the current state of that shared object.
- No disk I/O occurs when calling `has`; the function only inspects the already-loaded JSON structure.

# hasTemp

```markdown
# `hasTemp`

## Overview
`hasTemp` is a lightweight helper that checks whether the shared temporary JSON storage already contains a value for a given key. It delegates the look-up to the singleton-like `nlohmann::json` instance returned by `getTempStorage()`, making it suitable for quick existence checks before reading or modifying transient data.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `key` | `std::string_view` | The key whose presence in the temporary JSON storage should be checked. The key is interpreted as a string key within the JSON object. |

## Returns

| Type | Description |
|------|-------------|
| `bool` | `true` if the temporary storage contains an entry with the provided key, `false` otherwise. |

## Exceptions / Errors
- While `hasTemp` itself does not throw, the underlying `nlohmann::json::contains()` call may throw the exceptions defined by the [nlohmann::json](https://github.com/nlohmann/json) library if, for example, the internal state is corrupted. Typical exceptions include:
  - `nlohmann::json::type_error`
  - `nlohmann::json::out_of_range`
  - `std::bad_alloc`

These are rare in practice when only checking for the existence of a key, but they remain part of the interface contract of `nlohmann::json`.

## Examples

### Example 1: Guarding Access to Temporary Fields
```cpp
#include <iostream>

void processTempData(std::string_view key) {
    if (hasTemp(key)) {
        auto& temp = getTempStorage();
        std::cout << "Found " << key << ": " << temp[key] << std::endl;
    } else {
        std::cout << "Key " << key << " is not present in temporary storage." << std::endl;
    }
}
```

### Example 2: Conditional Initialization
```cpp
void ensureTempFieldInitialized(std::string_view key, int defaultValue) {
    if (!hasTemp(key)) {
        auto& temp = getTempStorage();
        temp[key] = defaultValue;
    }
    // Safe to read afterwards because value is guaranteed to exist
    int value = getTempStorage()[key].get<int>();
    // ... use value ...
}
```

## Notes
- `hasTemp` operates directly on the shared `nlohmann::json` scratchpad returned by `getTempStorage()`, so it reflects the current global temporary state across the application.
- Because `getTempStorage()` returns a function-local static, the underlying JSON object is lazily initialized and shared. Access to it from multiple threads must be synchronized externally when mutations occur—read-only `contains` calls may still race if concurrent writes happen elsewhere.
- Use `hasTemp` when you only need to check for presence; to avoid repeated lookups, retrieve the reference once (`auto& temp = getTempStorage();`) if you intend to read or write after checking.
```

# is

## `is`

### Overview
`is<T>(key)` verifies that a configuration entry exists and whose stored JSON type exactly matches the C++ type `T` that the caller expects. It first consults `has(key)` to ensure the entry is present, then uses `getType(key)` along with compile-time `if constexpr` checks to compare the stored JSON type against the expected primitive type (`std::string`, `bool`, `int`, or `float`). This ensures that configuration values can be validated before accessing them, preventing incorrect type assumptions at runtime.

### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `key` | `std::string_view` | The case-sensitive configuration key whose value’s type should be validated before use. The key must match the exact path stored in `config.json`. |

### Returns
- **Type:** `bool`
- **Description:** `true` if the configuration contains `key` and the JSON value stored under `key` matches the expected type `T`. Returns `false` if the key is missing or if the stored value’s JSON type does not correspond to `T`. For template parameters other than `std::string`, `bool`, `int`, or `float`, the function always returns `false`.

### Exceptions / Errors
- The function itself does not throw. It depends on `has(key)` and `getType(key)` which, in turn, rely on the shared JSON storage from `getStorage()`. Any errors related to loading or parsing `config.json` (e.g., missing or malformed file) are logged and handled within `getStorage()` by falling back to an empty object, so `is` will simply evaluate to `false` for missing keys under those conditions.
- Because `is` always calls `has(key)` before `getType(key)`, it avoids propagating `std::out_of_range` exceptions from `nlohmann::json::at`.

### Examples

```cpp
// Example 1: Ensure a string configuration exists before using it.
if (config.is<std::string>("playerName")) {
    auto playerName = config.get<std::string>("playerName");
    geode::log::debug("Configured player name: {}", playerName);
} else {
    geode::log::warn("playerName is missing or not a string in config.json.");
}
```

```cpp
// Example 2: Gate boolean feature toggles on type correctness.
if (config.is<bool>("features.enableDebugMode")) {
    bool debugMode = config.get<bool>("features.enableDebugMode");
    enableDebugging(debugMode);
} else {
    geode::log::warn("features.enableDebugMode is not defined as a boolean.");
}
```

### Notes
- The template parameter `T` is resolved at compile time using `if constexpr`, so only the supported specializations (`std::string`, `bool`, `int`, `float`) produce meaningful results. All other types immediately yield `false`.
- Because `is` consults `getType` (which returns a `nlohmann::detail::value_t`), it distinguishes between JSON types like `string`, `boolean`, `number_integer`, and `number_float`. This avoids accidental acceptance of numeric values stored as floats when an `int` is expected, and vice versa.
- Since `has(key)` is invoked before checking the type, `is` differentiates missing entries (returns `false`) from entries with mismatched types. If callers need to distinguish a missing key from a `null` value stored explicitly, they can combine `is` with direct `has` queries or other JSON introspection helpers.
- The function makes no assumptions about the mutability of the underlying storage; it simply reads the current JSON type, so updates elsewhere in the application immediately affect the result of subsequent `is` calls.

# load

# `load`

> **Status:** Currently unused / reserved for future use.

---

## Overview

The `load` function is intended to initialize or restore persistent configuration data from a JSON file (e.g., `config.json`) located in the mod’s save directory. In its present form, the function body is commented out and does not perform any operations. It is provided as a placeholder for future enhancements where on‑disk configuration loading will be required.

---

## Signature

```cpp
void load();
```

---

## Parameters

This function does not accept any parameters.

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | —           |

---

## Returns

| Type | Description                        |
| :--- | :--------------------------------- |
| void | No value is returned.              |

---

## Exceptions / Error Handling

Currently, `load()` does not perform any I/O or JSON parsing, and thus does not throw exceptions. In a future implementation, it may throw or log errors in the following scenarios:

| Exception / Error           | Condition                                                                                   |
| :-------------------------- | :------------------------------------------------------------------------------------------ |
| `std::filesystem::filesystem_error` | Thrown if the save directory or file path cannot be accessed (once file I/O is enabled). |
| JSON parsing exception      | If `nlohmann::json` fails to parse a malformed `config.json` (future behavior).             |
| None (current implementation) | The body is commented out; no operations are performed.                                    |

---

## Examples

### Example 1: Basic Invocation on Startup

```cpp
#include "ModConfig.hpp"

int main() {
    // Initialize mod environment...
    ModConfig::getInstance().load();  // Currently a no-op; will load config in future.
    // Proceed with the rest of the application.
    return 0;
}
```

### Example 2: Integrating with a Configuration Manager

```cpp
#include "ConfigManager.hpp"

void onGameLaunch() {
    auto& cfgMgr = ConfigManager::get();
    cfgMgr.load();  // Placeholder: when enabled, loads config.json from the save directory.

    // Use cfgMgr.getValue("playerName", "Guest") later in code
    std::string playerName = cfgMgr.getValue<std::string>("playerName", "Guest");
    geode::log::info("Welcome, {}", playerName);
}
```

---

## Notes

- **Current Implementation**  
  All logic inside `load()` is commented out:
  ```cpp
  void load() {
      // Unused now
      // auto path = geode::Mod::get()->getSaveDir() / "config.json";
      // if (!loadFile(path)) {
      //     geode::log::warn("Failed to load config file, creating a new one.");
      //     getStorage() = nlohmann::json::object();
      // }
  }
  ```
  As a result, calling `load()` has no side effects.

- **Intended Behavior (Future)**  
  1. Compute the path to `config.json` inside the mod’s save directory.  
  2. Invoke an internal helper (`loadFile`) to parse and populate in‑memory storage.  
  3. Log a warning and reset to an empty JSON object if loading fails.  
  4. Allow other parts of the code to query the loaded JSON state via `getStorage()`.

- **Thread Safety**  
  When enabling the file I/O logic, ensure file access and JSON mutations are properly synchronized if `load()` can be called from multiple threads.

- **Error Reporting**  
  Consider using structured logging (`geode::log::warn/error`) or exception propagation to signal I/O or parsing failures to the caller.

---

*Document generated on [YYYY‑MM‑DD].*

# loadFile

### `loadFile`

#### Overview
Attempts to load a JSON file from disk and replace the shared in-memory configuration storage with its contents.  
- Opens the file at the given path using a standard `std::ifstream`.  
- Parses the file contents into a `nlohmann::json` object (without throwing on parse errors).  
- Updates the global/shared configuration storage (via `getStorage()`) with the parsed JSON.  
- Returns whether loading and parsing succeeded.

#### Signature
```cpp
bool loadFile(std::filesystem::path const& path);
```

---

#### Parameters

| Name  | Type                                  | Description                                                      |
|-------|---------------------------------------|------------------------------------------------------------------|
| path  | `std::filesystem::path const&`        | Filesystem path to the JSON file to read and load into storage.  |

---

#### Returns

| Type   | Description                                                                                                       |
|--------|-------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the file was opened and parsed successfully (the shared storage is valid JSON).<br>`false` otherwise.   |

---

#### Exceptions / Errors
- **File I/O Failure**  
  - If the file cannot be opened (e.g., it does not exist or permission is denied), the function returns `false`.  
- **JSON Parse Failure**  
  - Parsing is done with exceptions disabled (`allow_exceptions = false`).  
  - On syntax errors or invalid JSON, the parsed object becomes a discarded JSON (`json::value_t::discarded`), and the function returns `false`.  
- **Exceptions**  
  - This function itself does **not** throw any C++ exceptions. All error conditions are reported via the boolean return value.

---

#### Examples

```cpp
#include <filesystem>
#include <iostream>

// Example 1: Simple load attempt with success/failure check.
void reloadConfig() {
    auto configPath = std::filesystem::current_path() / "config.json";
    if (loadFile(configPath)) {
        std::cout << "Configuration loaded successfully.\n";
    } else {
        std::cout << "Failed to load configuration from " 
                  << configPath << ". Using default settings.\n";
    }
}
```

```cpp
#include <nlohmann/json.hpp>
#include <iostream>

// Example 2: Load a file and immediately read a value from the shared storage.
void printMaxConnections(const std::filesystem::path& filePath) {
    if (!loadFile(filePath)) {
        std::cerr << "Error: Could not load " << filePath << "\n";
        return;
    }

    // getStorage() refers to the same JSON object overwritten by loadFile.
    nlohmann::json& storage = getStorage();
    int maxConns = storage.value("maxConnections", /*default_value=*/10);
    std::cout << "MaxConnections = " << maxConns << "\n";
}
```

```cpp
// Example 3: Overwrite a temporary config, then serialize it back later.
#include <fstream>

// Load overrides.json into storage, change a setting, and persist back.
void tweakAndSave(const std::filesystem::path& overridePath) {
    if (loadFile(overridePath)) {
        auto& storage = getStorage();
        storage["enableExperimental"] = true;

        // Persist changes back to disk
        std::ofstream out(overridePath);
        out << storage.dump(4) << std::endl;
    } else {
        // Fallback: initialize with a minimal JSON and save
        auto& storage = getStorage();
        storage = nlohmann::json::object();
        storage["enableExperimental"] = true;

        std::ofstream out(overridePath);
        out << storage.dump(4) << std::endl;
    }
}
```

---

#### Notes
- **Shared Storage Replacement:**  
  `loadFile` does _not_ append to existing JSON; it completely overwrites the contents of the singleton object returned by `getStorage()`.  
- **Exception Safety:**  
  - By disabling parse exceptions (`allow_exceptions = false`), the function guarantees no exceptions escape from the JSON library.  
  - File streams and parsing errors are indicated solely via the boolean return value.  
- **Thread Safety:**  
  - Concurrent calls to `loadFile` (or simultaneous reads/writes via `getStorage()`) are **not** synchronized internally. If you call it from multiple threads, you must provide your own synchronization.  
- **Performance Considerations:**  
  - Reading and parsing large JSON files can be expensive. Consider caching the parsed object or deferring reloads to off-main-thread routines.  
- **C++ Requirements:**  
  - Requires C++17 (for `std::filesystem`).  
  - Depends on [nlohmann/json](https://github.com/nlohmann/json) for parsing.  
  - Relies on `getStorage()` to manage the in-memory singleton.

# loadProfile

```markdown
# `loadProfile`

Loads a named JSON “profile” from the mod’s save‑directory. If the profile file is missing or invalid, logs a warning and falls back to the default configuration.

---

## Overview

```cpp
void loadProfile(std::string_view profile);
```

`loadProfile` builds a filesystem path under the Geode mod’s save‐directory (`…/profiles/<profile>.json`) and attempts to load it via `loadFile`. On failure (I/O error, parse error, or missing file), it emits a warning and calls the zero‑argument `load()` overload to initialize the default configuration.

---

## Parameters

| Name     | Type                    | Description                                                                                   |
|----------|-------------------------|-----------------------------------------------------------------------------------------------|
| profile  | `std::string_view`      | Profile name (without the `.json` extension). Used to form `<saveDir>/profiles/<profile>.json`. |

---

## Returns

```cpp
void
```

This function does **not** return a value. All error conditions are handled internally by logging a warning and falling back to the default configuration.

---

## Errors

`loadProfile` itself does **not** throw C++ exceptions. All error handling is performed via:

1. **`loadFile(path)` failure**  
   - If the file cannot be opened (nonexistent, permission denied) or fails JSON parsing, `loadFile` returns `false`.  
   - See [loadFile](#loadfile) for detailed I/O and JSON‑parsing semantics.

2. **Fallback to default config**  
   - When `loadFile` fails, a warning is emitted via `geode::log::warn(…)`, and the default configuration loader `load()` is invoked.  
   - Any errors in `load()` (the no‑argument overload) should be handled by that function’s own contract.

---

## Examples

### Example 1: Basic profile loading

Attempts to load a user‐specified profile; falls back to defaults on failure.

```cpp
#include <string_view>
#include "ConfigLoader.hpp"  // Defines loadProfile, loadFile, load().

void initializeSettings(std::string_view profileName) {
    // Tries to load "…/profiles/<profileName>.json"
    // On error, logs a warning and loads the default config instead.
    loadProfile(profileName);

    // From here on, getStorage() contains either the profile or the default JSON.
    applySettingsToGame();
}
```

### Example 2: Interactive profile selection

Let the user pick a profile at runtime (e.g., from a menu). If they type an invalid name, default settings are used.

```cpp
#include <iostream>
#include <string>
#include "ConfigLoader.hpp"

int main() {
    std::cout << "Enter profile name (leave empty for default): ";
    std::string input;
    std::getline(std::cin, input);

    if (input.empty()) {
        std::cout << "Loading default configuration…\n";
        loadProfile("default");
    } else {
        std::cout << "Loading profile \"" << input << "\"…\n";
        loadProfile(input);
    }

    std::cout << "Configuration loaded. Starting application…\n";
    startGameLoop();
    return 0;
}
```

---

## Notes

- **Profile directory**  
  The JSON file is expected under:
  ```text
  <GeodeSaveDirectory>/profiles/<profile>.json
  ```
  where `<GeodeSaveDirectory>` is returned by `geode::Mod::get()->getSaveDir()`.

- **Dependency on `loadFile`**  
  - `loadFile(const std::filesystem::path&) → bool` opens, parses (nlohmann::json), and overwrites the shared in‑memory storage.  
  - On open or parse failure, it returns `false` (no exceptions thrown).

- **Fallback loader**  
  The no‑argument overload `load()` loads the application’s default configuration. It is called automatically if the profile JSON fails to load.

- **Thread safety**  
  Neither `loadFile` nor `loadProfile` synchronizes concurrent access to the shared JSON storage. If you call these from multiple threads, you must provide your own synchronization.

- **C++ Requirements**  
  - C++17 (for `std::filesystem`, `std::string_view`)  
  - [fmt](https://github.com/fmtlib/fmt) for `fmt::format`  
  - [nlohmann/json](https://github.com/nlohmann/json) for JSON parsing  

---

## See Also

### `loadFile`

Loads a JSON file into the shared in‑memory configuration storage.  
```cpp
bool loadFile(std::filesystem::path const& path);
```
Returns `true` on success, `false` on I/O or parse failure (no exceptions).

### `load()`

Zero‑argument overload that loads the default configuration. Called automatically on profile‐load failure.

---
```

# save

# `save`

Saves the current module’s configuration to a JSON file named `config.json` in the module’s designated save directory.

---

## Overview

The `save` function serializes and writes the module’s in-memory configuration to disk. It constructs the target file path by querying the module’s save directory and appending `config.json`, then invokes the internal `saveFile` helper to perform the actual file I/O.

---

## Signature

```cpp
void save();
```

---

## Parameters

This function does **not** accept any parameters.

| Name | Type | Description |
| :--- | :--- | :---------- |
| –    | –    | –           |

---

## Returns

| Type | Description |
| :--- | :---------- |
| `void` | No return value. Upon success, the configuration has been written to disk. |

---

## Exceptions / Error Handling

Although `save()` itself does not declare exceptions, the underlying file‐writing process may fail. Be prepared to handle or propagate exceptions thrown by the I/O layer (e.g. `std::filesystem::filesystem_error` or custom exceptions thrown by `saveFile`). Common failure modes include:

| Error Condition                   | Possible Exception Type       | Description                                                                              |
| :-------------------------------- | :---------------------------- | :--------------------------------------------------------------------------------------- |
| Invalid or inaccessible save directory | `std::filesystem::filesystem_error` | The directory returned by `geode::Mod::get()->getSaveDir()` does not exist or cannot be accessed. |
| Disk write failure                | I/O or custom exception       | An error occurred while writing data to `config.json` (e.g. full disk, permission denied). |
| JSON serialization error          | Custom serialization exception | The in-memory configuration could not be serialized into valid JSON.                     |

---

## Examples

### Example 1: Basic Usage

```cpp
#include <Geode/Mod.hpp>
#include <YourMod/Config.hpp>

// Somewhere in your mod’s implementation:
void MyMod::onShutdown() {
    // Persist the config when the mod shuts down
    this->save();
}
```

### Example 2: Explicitly Invoking from Outside

If you hold a pointer/reference to the module instance, you can trigger a save at any time:

```cpp
#include <Geode/Mod.hpp>

// Force a config save from another component
void performPeriodicSave() {
    auto mod = geode::Mod::get();
    if (mod) {
        mod->save();  // Writes <modSaveDir>/config.json
    }
}
```

---

## Notes

- **Fixed Filename**: The function always writes to `config.json`. If you need a different name or path, you must call `saveFile` directly with a custom path.
- **Directory Creation**: `save()` assumes that `getSaveDir()` returns an existing (or creatable) directory. Ensure your mod’s save directory is initialized before calling `save()`.
- **Atomicity**: Depending on the implementation of `saveFile`, writing may or may not be atomic. Consider wrapping calls in a temporary file + rename scheme if atomic updates are required.
- **Thread Safety**: If your mod’s configuration can be modified from multiple threads, synchronize access to the in-memory data prior to calling `save()`.
- **Extension Points**: You can override or extend `saveFile` behavior (e.g. encryption, custom formatting) by subclassing or injecting your own implementation before invoking `save()`.

---

*Documentation generated for version 1.0 of the Mod configuration system.*

# saveFile

```markdown
### `saveFile`

#### Overview
`saveFile` serializes the current in‑memory JSON configuration (provided by `getStorage()`) and writes it atomically to disk at the specified path. The JSON is pretty‑printed with a 4‑space indent, and any serialization errors are ignored. If the file write fails, an error is logged but no exception is thrown.

#### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `path` | `std::filesystem::path const&` | The filesystem path where the configuration JSON should be saved. |

#### Returns
- **Type:** `void`  
- **Description:** This function does not return a value. It performs its operation and logs an error on failure.

#### Exceptions / Errors
- **No exceptions are thrown** by this function.  
- If JSON dumping encounters invalid data, errors are suppressed via `nlohmann::detail::error_handler_t::ignore`.
- If the atomic write operation fails, an error message is emitted via `geode::log::error`, containing the underlying error string returned by `geode::utils::file::writeStringSafe`.

#### Examples

```cpp
#include <filesystem>
#include <geode/utils/file.hpp>
#include <geode/log.hpp>

// Example 1: Save the current configuration to "config.json" in the working directory.
void persistConfig() {
    std::filesystem::path configPath = std::filesystem::current_path() / "config.json";
    saveFile(configPath);
    geode::log::debug("Configuration has been saved to {}", configPath.string());
}
```

```cpp
#include <filesystem>

// Example 2: Modify a setting in the shared storage and immediately persist it.
void enableFeatureX() {
    // 1) Update in‑memory configuration.
    auto& storage = getStorage();
    storage["features"]["enableX"] = true;

    // 2) Save changes to a custom path (e.g., in a user‑specified folder).
    std::filesystem::path userPath = "/home/user/.my_mod/config.json";
    saveFile(userPath);
}
```

#### Notes
- **Atomic write**: Internally uses `geode::utils::file::writeStringSafe`, which writes to a temporary file and then renames it into place. This minimizes the risk of ending up with a corrupted file if the process is interrupted.
- **Pretty printing**: JSON is dumped with an indent of 4 spaces for readability (`dump(4, ' ', false, error_handler_t::ignore)`).
- **In‑memory source**: `getStorage()` must be called prior to saving user modifications; it provides a singleton `nlohmann::json&` instance.
- **Error handling**: All I/O errors are logged; callers do not need to wrap `saveFile` in try/catch blocks.
```

# saveProfile

### `saveProfile`

#### Overview
`saveProfile` persistently stores the current configuration under a named profile. It ensures that a `profiles` subdirectory exists inside the mod’s save directory, then serializes and writes the in-memory JSON state to a `<profile>.json` file within that directory. This enables keeping multiple configurations organized by profile name.

#### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `profile` | `std::string_view` | The identifier for the profile. Used as the base filename for the saved JSON (e.g., passing `"default"` saves to `profiles/default.json`). |

#### Returns
- **Type:** `void`  
- **Description:** Performs the save operation and does not return a value. Errors are logged instead of propagated.

#### Exceptions / Errors
- No exceptions are thrown.  
- If creating the `profiles` directory fails (permissions, disk issues, etc.), an error message is emitted via `geode::log::error`, and the save is aborted.  
- `saveFile` handles serialization and write errors internally: it logs on failure but does not propagate exceptions.

#### Examples

```cpp
void saveCurrentProfile() {
    // Save the current configuration under the "default" profile.
    saveProfile("default");
    geode::log::debug("Default profile has been saved.");
}
```

```cpp
void saveDebugProfile() {
    // Assume some debug settings were toggled.
    enableDebugMode();

    // Persist the configuration to a separate "debug" profile for quick switching later.
    saveProfile("debug");
    geode::log::debug("Debug profile has been cached.");
}
```

#### Notes
- Uses `geode::Mod::get()->getSaveDir()` as the base path, ensuring saved profiles are stored alongside other mod data.
- Creates the target directory (`<saveDir>/profiles`) if it does not already exist; failure to create the directory is logged and prevents the save attempt from proceeding.
- Delegates the actual serialization and atomic write to `saveFile`, which automatically pretty-prints the JSON, ignores serialization errors, and logs any I/O failures.
- Profile names are used verbatim when forming filenames; callers should avoid characters that are invalid in filenames on the target platform.

# set

## Overview

`set` is a templated helper that writes a new value into the shared JSON configuration storage and then triggers any callbacks registered under the same key. Internally, it forwards through to `getStorage()` (which returns the singleton `nlohmann::json&`) so that the assignment mutates the in-memory configuration, and afterward delegates to `executeCallbacks` to notify any listeners interested in that key. This pattern keeps configuration updates and event hooks in sync with a single call.

## Syntax

```cpp
template <typename T>
void set(std::string_view key, T const& value);
```

## Parameters

| Name   | Type                        | Description |
|--------|-----------------------------|-------------|
| `key`  | `std::string_view`          | The configuration key to write to. Because keys are stored internally as `std::string_view`, the underlying string data (often string literals or persistent strings) **must outlive** the call. |
| `value`| `T const&`                   | The value to assign to the configuration key. The type `T` must be convertible to a type that `nlohmann::json` can hold (e.g., any scalar, array/vector, map-like structure, or a type with `to_json`). |

## Returns

```cpp
void
```

This function does not return a value.

## Exceptions / Errors

- **JSON assignment errors**  
  Assigning `value` into the `nlohmann::json` storage may throw (e.g., if conversion from `T` is ill-formed). Ensure the supplied type is serializable to JSON or handle the exception at the call site.

- **Callback exceptions**  
  `executeCallbacks(key)` will propagate any exception thrown by the callbacks registered under `key`. If a callback throws, execution stops and the exception bubbles up to the caller of `set`. Wrap callback logic in its own `try`/`catch` if you need per-callback resilience.

- **String-view lifetime issues**  
  Since keys are stored and looked up via `std::string_view`, passing a temporary string (e.g., a local `std::string`) that is destroyed immediately afterward causes undefined behavior on subsequent lookups. Prefer string literals or strings with sufficient lifetime.

## Examples

### Example 1: Update a simple boolean setting

```cpp
set("enableFeatureX", true);
// Any callbacks registered under "enableFeatureX" are executed immediately afterward.
```

Use this pattern when toggling a configuration option and ensuring observers respond without manually invoking callbacks.

### Example 2: Increment a numeric counter and react to it

```cpp
int newCount = getStorage().value("launchCount", 0) + 1;
set("launchCount", newCount);
// executeCallbacks("launchCount") runs, so you can register listeners to react to the increment.
```

This keeps the persisted launch counter and any dependent UI in sync through the callback mechanism.

## Notes

- `set` operates on the singleton `nlohmann::json` returned by `getStorage()`, so changes persist in memory for the duration of the application until you serialize back to disk.
- After writing the value, `set` explicitly calls `executeCallbacks(key)`, meaning the configuration and notification happen atomically from the caller’s perspective.
- If maintaining event ordering is important, register callbacks before invoking `set`; `executeCallbacks` calls them in registration order.
- No internal locking is performed inside `set`; concurrent calls from multiple threads require external synchronization.
- Because `executeCallbacks` uses the same key to look up listeners, consistent naming (e.g., `"onConfigChanged"` vs `"onconfigchanged"`) ensures you trigger the correct subscribers.

# setIfEmpty

# `setIfEmpty`

Templated helper that writes a default value into the shared JSON configuration storage **only if** the key does not already exist. This ensures that a configuration entry is initialized exactly once, without overwriting any user‑supplied or previously set value. Internally, it calls `has(key)` to check presence and delegates to `set(key, value)` when the key is missing—triggering callbacks only on first‐time initialization.

---

## Syntax

```cpp
template <typename T>
void setIfEmpty(std::string_view key, T const& value);
```

---

## Parameters

| Name    | Type               | Description                                                                                                                                                                                   |
|---------|--------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `key`   | `std::string_view` | The configuration key to initialize. Because keys are stored internally as `std::string_view`, the underlying string data (e.g., a string literal or a long‑lived `std::string`) **must outlive** the call. |
| `value` | `T const&`         | The default value to assign if `key` is not already present. The type `T` must be convertible to a `nlohmann::json` value (scalars, arrays/vectors, map‑like structures, or types with `to_json`). |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **JSON assignment errors**  
  If conversion of `value` into the `nlohmann::json` storage is ill‑formed or fails at runtime, the underlying JSON library may throw (e.g., `nlohmann::detail::type_error`). Ensure that `T` is serializable or catch exceptions at the call site.

- **Callback exceptions**  
  When `setIfEmpty` ends up calling `set(key, value)`, any callbacks registered under `key` will be executed. If a callback throws, the exception propagates through `set` and out of `setIfEmpty`. Wrap callback logic in its own `try`/`catch` if needed.

- **String‐view lifetime issues**  
  Because keys are stored and looked up via `std::string_view`, passing a temporary `std::string` or other short‑lived buffer leads to undefined behavior. Prefer string literals or persistent strings.

---

## Examples

### Example 1: Initialize a default port only once

```cpp
// Suppose config.json might supply "serverPort".
// We want to default to 8080 only if the user did not override it.
setIfEmpty("serverPort", 8080);

// If "serverPort" was missing, now:
//   getStorage()["serverPort"] == 8080
// and any callbacks for "serverPort" have run exactly once.
// If the key already existed, its value and callbacks remain untouched.
```

### Example 2: Set a default list of enabled features

```cpp
#include <vector>
#include <string>

static const std::vector<std::string> defaultFeatures = {
    "logging",
    "metrics",
    "healthcheck"
};

// Ensure our feature list is initialized exactly once:
setIfEmpty("enabledFeatures", defaultFeatures);

// After this call, you can safely retrieve a vector<string> from the storage:
auto features = getStorage().value<std::vector<std::string>>("enabledFeatures", {});
for (auto const& feature : features) {
    registerFeature(feature);
}
```

### Example 3: Combine with callbacks

```cpp
// Register a listener to react when "maxConnections" is first initialized.
registerCallback("maxConnections", [](nlohmann::json const& newVal) {
    std::cout << "Max connections set to: " << newVal.get<int>() << "\n";
});

// This will trigger the above callback only if "maxConnections" was missing.
setIfEmpty("maxConnections", 100);
```

---

## Notes

- **Underlying calls**  
  `setIfEmpty` is implemented as:
  ```cpp
  if (!has(key)) {
      set(key, value);
  }
  ```
  It leverages `has(key)` to guard against overwriting, and `set(key, value)` to mutate the singleton JSON storage and fire callbacks.

- **Atomicity of set+callback**  
  When `set` is invoked, it updates the in‑memory `nlohmann::json` (via `getStorage()`) and then immediately calls `executeCallbacks(key)`. Thus, initialization and notification happen atomically from the caller’s perspective.

- **Thread safety**  
  There is **no** internal locking in `has`, `set`, or `setIfEmpty`. If you call these functions concurrently from multiple threads, you must provide your own synchronization.

- **Consistent key naming**  
  Callbacks and lookups are keyed by the exact `std::string_view`. Avoid case‑sensitivity bugs by using consistent literal names (e.g., `"maxConnections"` vs `"MaxConnections"`).

- **No disk I/O**  
  All operations work on the already‐loaded JSON object in memory. To persist changes, serialize `getStorage()` back to disk explicitly when appropriate.

# setTemp

# `setTemp`

## Overview

`setTemp` is a convenience helper for writing arbitrary temporary data into the shared `nlohmann::json` scratchpad managed by `getTempStorage()` and immediately notifying any dependent routines that a named slot has been updated. It stores the provided `value` under the given `key` inside the temporary JSON storage and then invokes all callbacks registered for that key via `executeTempCallbacks`. This makes it easy to publish transient state changes or signals and automatically fire any “listeners” that should react to those updates.

Because `setTemp` is templated, it can accept any type that `nlohmann::json` can represent via its assignment operators.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `key` | `std::string_view` | Identifier under which the temporary value is stored and callbacks are grouped. The same key is used to look up callbacks via `executeTempCallbacks`. |
| `value` | `T const&` | Value to assign into the temporary storage. `T` must be compatible with `nlohmann::json` (e.g., primitive types, containers, custom types with `to_json` support). |

## Returns

`void`  
`setTemp` does not return a value.

## Exceptions / Errors

- **`nlohmann::json` assignment**  
  Assigning `value` into the shared JSON storage may throw any exceptions documented by the [nlohmann::json library](https://github.com/nlohmann/json), such as `std::bad_alloc`, `nlohmann::json::type_error`, or user-defined exceptions from custom serializers.

- **Callback invocation**  
  - `executeTempCallbacks` does not catch exceptions thrown by callbacks. Any exception propagated from a callback (e.g., `std::runtime_error`, `std::bad_function_call`) will propagate to the caller of `setTemp`.
  - Registering callbacks requires `getTempCallbacks()` to have been initialized; otherwise, the callback lookup may throw (e.g., `std::bad_alloc` when allocating the callback map).

- **Key lifetime**  
  The `std::string_view key` must refer to a valid string for the duration of the call. Invalidated views (e.g., pointing to local temporary storage) will lead to undefined behavior.

## Examples

### Example 1: Broadcasting a simple state change

```cpp
// Somewhere earlier: register a listener for the "networkStatus" key.
getTempCallbacks()["networkStatus"].push_back([](){
    std::cout << "Network status changed, re-evaluating UI widgets.\n";
});

// Later, update the temporary storage and trigger callbacks.
setTemp("networkStatus", std::string("offline"));
// Output:
//   Network status changed, re-evaluating UI widgets.
```

This example stores a string status under `"networkStatus"` and causes any registered observers for that key to run immediately.

### Example 2: Sharing metrics between components

```cpp
struct Metrics {
    int requests;
    double latency;
};

void reportMetrics() {
    setTemp("metricsSnapshot", Metrics{42, 123.4});
}

// A monitoring task can register a callback to consume snapshots:
getTempCallbacks()["metricsSnapshot"].push_back([](){
    const auto& temp = getTempStorage();
    const auto metrics = temp["metricsSnapshot"];
    std::cout << "Requests: " << metrics["requests"] << ", "
              << "Latency: " << metrics["latency"] << "\n";
});
```

Here, `setTemp` is used to publish a structured metric object, and any callback registered under `"metricsSnapshot"` can read it from the shared JSON storage and react accordingly.

## Notes

- **Shared scratchpad**  
  All calls to `setTemp` operate on the same `nlohmann::json` instance returned by `getTempStorage()`, so values persist until manually cleared or overwritten.

- **Callback semantics**  
  `executeTempCallbacks` invokes callbacks in registration order. They remain registered after execution, so if you require one-shot behavior, you must clear or erase the callback bucket yourself.

- **Thread safety**  
  While function-local statics are initialized safely in C++11 and later, concurrent accesses to the shared JSON storage or callback registry are **not** synchronized by `setTemp`. External synchronization is required if multiple threads may call `setTemp`, `getTempStorage`, or register/execute callbacks simultaneously.

- **JSON compatibility**  
  Ensure `value` is serializable to `nlohmann::json`. For user-defined types, provide appropriate `to_json` overloads.

- **Error handling**  
  Because callbacks may throw, wrap `setTemp` in try/catch blocks if you need to isolate failures or keep the caller resilient.

- **Key reuse**  
  Using the same key repeatedly allows different parts of the system to react to updates on that “channel.” Use descriptive keys (e.g., `"configReload"`, `"tempFlag"`) to avoid collisions.

- **Cleanup**  
  To release memory or reset state, consider calling `getTempStorage().clear()` or `getTempStorage().erase("someKey")` when temporary data is no longer needed.

# get

# `get`

## Overview
Retrieves a cached value associated with the current `key`, lazily initializing and keeping it in sync via the event/delegate system. On the first invocation for a given template instantiation, a delegate is registered under `key` that automatically refreshes the cached value whenever the corresponding event fires. Subsequent calls simply return the last cached value. This makes `get` ideal for exposing configuration or state values that should respond to external updates while minimizing redundant lookups.

## Parameters

| Name         | Type     | Description |
|--------------|----------|-------------|
| `defaultValue` | `T const&` (default `T{}`) | Fallback value returned when no value has been stored yet. The default-constructed `T` is used if no argument is supplied. |

## Returns
- **Type**: `T`
- **Description**: Returns the cached value associated with `key`. The first call populates the cache with either the value returned by the underlying `get<T>(key, defaultValue)` call or the provided `defaultValue`. Subsequent calls return the cached value until the delegate updates it again.

## Exceptions/Errors
- Exceptions thrown by `addDelegate`, such as allocation failures (`std::bad_alloc`) or exceptions propagated from the delegate registration infrastructure.
- Exceptions thrown by the underlying `get<T>(key, defaultValue)` call executed during initialization or delegate refresh.
- Any exception will prevent the initialization of the static cache for that particular template instantiation.

## Examples

### Example 1: Read-once configuration value with automatic updates
```cpp
struct ConfigWatcher {
    std::string key;

    template<typename T>
    T getConfig(T const& defaultValue = T{}) {
        return get<T>(defaultValue); // uses the documented function
    }
};

ConfigWatcher watcher{ "App/FeatureFlag" };

bool isFeatureEnabled = watcher.getConfig<bool>(false);
// `isFeatureEnabled` now holds the cached result, and will be updated automatically
// whenever the delegate registered under "App/FeatureFlag" runs.
```

### Example 2: Accessing numeric state with a custom default
```cpp
struct CounterMonitor {
    std::string key = "System/Counter";

    int readCounter() {
        return get<int>(0); // returns cached counter value, defaults to 0 if not set
    }
};

// Somewhere else in the system, when the counter changes:
triggerCallback("System/Counter"); // causes the registered delegate to refresh the cached value

CounterMonitor monitor;
int latest = monitor.readCounter();
```

## Notes
- **Static cache per template instantiation**: Each unique `T` instantiation maintains its own `static` cache value and delegate registration. This ensures the delegate is registered only once per type/key combination.
- **Delegate behavior**: The registered delegate calls `get<T>(key, T{})` (with a default-constructed value) and stores the result in the static cache. This keeps the cached value aligned with the latest event data.
- **Thread safety**: Initialization of the static cache is subject to C++'s thread-safe static initialization guarantees. However, concurrent invocations while the initialization is in progress or simultaneous delegate triggers should still be synchronized externally to avoid race conditions.
- **Dependency on `key`**: The function assumes `key` is accessible in the current scope (likely a member). Ensure the key string is valid for the lifetime of the registration.

# getTemp

## Overview

`getTemp` is a templated helper that returns a (cached) temporary value associated with a particular `key`. The first time it is invoked for a given key and type `T`, it:

1. **Registers a temporary delegate** via `addTempDelegate` (with the `first` flag set to `true`) so that, whenever the surrounding system processes this key’s callbacks, the delegate will refresh the cached value by calling the lower-level `getTemp<T>(key, T{})` helper.
2. **Initializes a static `T value`** with `getTemp<T>(key, defaultValue)` so that subsequent calls return the same data without repeated lookups.

After initialization, `value` lives for the lifetime of the process (per instantiation of the template) and is returned directly on every subsequent call, making this function useful for low-overhead access to per-key temporary storage while still allowing the data to be refreshed via delegates when needed.

## Parameters

| Name          | Type                      | Description |
|---------------|---------------------------|-------------|
| `defaultValue` | `T const&`                | Fallback value returned if there is no stored temporary for `key`. Defaults to a value-constructed `T` (`T{}`), but callers can provide a meaningful fallback (e.g., a configuration default). |

## Returns

`T` — The cached temporary value associated with `key`. The first call initializes the value using `getTemp<T>(key, defaultValue)`, and every subsequent call returns the same cached value until the registered delegate updates it.

## Exceptions / Errors

While `getTemp` itself does not throw directly, the operations it depends on may:

- **`std::bad_alloc`**: If adding the delegate or fetching the temporary value requires reallocating internal containers (e.g., in `addTempDelegate` or `getTemp<T>`’s storage map).
- **Move/Copy constructor exceptions**: If either `T` or the internal `Function<void()>` object used by `addTempDelegate` throws during move or copy construction.
- **User-defined `getTemp<T>` errors**: Any exceptions propagated from the lower-level retrieval helper (for example, if that helper performs string parsing or other error-prone work).

Because `value` is stored in a `static` inside a template method, initialization may throw if any of the above exceptions occur before `value` is fully constructed.

## Examples

### Example 1: Caching an Integer Counter

```cpp
// Suppose `key` is "connectionCount" inside a class.
// The default value is 0.
int count = getTemp<int>(0);

// Later, even if the underlying storage is cleared and refreshed via the delegate,
// `count` will reflect the latest cached value without re-registering the delegate.
std::cout << "Current connection count: " << count << "\n";
```

### Example 2: Providing a Default Configuration String

```cpp
// Within a class that has key = "defaultLogLevel"
std::string logLevel = getTemp<std::string>("INFO");

// The delegate registered during the first call guarantees that, if an external event
// updates the temporary storage for "defaultLogLevel", the cached `logLevel` value
// will be refreshed when the delegate is invoked (e.g., during cleanup or reconfiguration).
```

### Example 3: Using a Complex Object with a Custom Default

```cpp
struct Settings {
    bool enabled = false;
    int threshold = 10;
};

Settings settings = getTemp<Settings>({ .enabled = true, .threshold = 5 });

// The first call initializes the static `settings` either from the temporary storage
// or from the custom default provided. Subsequent calls reuse the cached `settings`.
```

## Notes

- **Delegate Registration**: The lambda passed to `addTempDelegate` captures the surrounding static `value` and refreshes it by calling `getTemp<T>(key, T{})`. The delegate is inserted at the start of the callback list (`first = true`), so it runs before other callbacks for the same key.
- **Static Lifetime**: Because `value` is declared `static` inside the function template, it is created once per `T`/`key` pair and persists for the rest of the program’s lifetime. This is intentional to avoid repeated lookups.
- **Thread Safety**: Initialization of `value` is thread-safe starting with C++11 (static local initialization is synchronized). However, if multiple threads may trigger the delegate system (`addTempDelegate`) simultaneously, you still need external synchronization to guard the underlying registry if it isn’t thread-safe.
- **Dependency on `key`**: This method assumes the surrounding scope exposes a `key` (likely a `std::string_view` or similar identifier) that uniquely identifies the temporary storage slot.
- **Default Arguments**: The default argument `T{}` ensures callers can omit `defaultValue` if a value-initialized object is acceptable.
- **Potential for Recursion**: The delegate’s call to `getTemp<T>(key, T{})` is expected to refer to a different overload than the one documented here (probably a lower-level registry accessor) to avoid infinite recursion.