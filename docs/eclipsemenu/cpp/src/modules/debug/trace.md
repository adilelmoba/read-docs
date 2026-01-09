# Trace

# Trace

A lightweight RAII helper for scoped logging and indentation. Upon construction, `Trace` logs an entry message (along with the provided name) and increases the log indentation level. When the `Trace` object is destroyed (goes out of scope), it will implicitly decrease the indentation level (and typically log the exit, assuming the destructor is implemented accordingly). This is useful for visually grouping log output and understanding the flow of nested function calls or code blocks.

---

## Constructor

```cpp
Trace::Trace(std::string_view name);
```

### Overview
- Begins a new named trace scope in the log.
- Emits a debug‑level entry message prefixed by `>>> `.
- Increases the current log indentation (nesting) level so that subsequent log messages are indented under this scope.

### Parameters

| Name  | Type                     | Description                                            |
|:------|:-------------------------|:-------------------------------------------------------|
| name  | `std::string_view`       | The human‑readable name of the trace scope. This will appear in the log entry message. |

### Returns
This is a constructor and does not return a value.

### Exceptions / Errors
- **`std::bad_alloc`**: if `m_name = name;` attempts to allocate memory and fails.
- **Any exceptions thrown by the underlying logging system (`geode::log::debug`, `geode::log::pushNest`)** will propagate. Ensure your logging backend is noexcept if you require zero‑overhead traces in production.

---

## Examples

### 1. Tracing a single function

```cpp
#include "Trace.hpp"

void initializeSubsystem() {
    Trace trace("initializeSubsystem");
    geode::log::info("Loading configuration");
    // ... other initialization steps ...
    geode::log::info("Initialization complete");
} // trace goes out of scope here → indentation is popped
```

**Sample log output:**
```
>>> initializeSubsystem
    [INFO] Loading configuration
    [INFO] Initialization complete
<<< initializeSubsystem
```

### 2. Nested trace scopes

```cpp
#include "Trace.hpp"

void processData() {
    Trace trace("processData");
    geode::log::info("Starting data processing");

    {
        Trace step1("step1_parse");
        // parsing logic...
        geode::log::debug("Parsed %d records", recordCount);
    } // leaves "step1_parse" scope

    {
        Trace step2("step2_transform");
        // transformation logic...
        geode::log::debug("Transformed data successfully");
    } // leaves "step2_transform" scope

    geode::log::info("Data processing complete");
}
```

**Sample log output:**
```
>>> processData
    [INFO] Starting data processing
    >>> step1_parse
        [DEBUG] Parsed 42 records
    <<< step1_parse
    >>> step2_transform
        [DEBUG] Transformed data successfully
    <<< step2_transform
    [INFO] Data processing complete
<<< processData
```

---

## Notes

- **RAII Pattern**: The core idea is Resource Acquisition Is Initialization. Construction acquires the “indentation resource,” and destruction (when the object goes out of scope) releases it.
- **Destruction Behavior**: Although not shown above, the `Trace` destructor should call something like `geode::log::popNest()` (to restore the previous indent level) and typically logs an exit message (`"<<< " + m_name`).
- **Performance**: Use trace scopes judiciously in performance‑critical code paths; logging (and string formatting) may incur runtime overhead.
- **Thread Safety**: Ensure your logging backend (`geode::log`) is thread‑safe if you plan to use `Trace` across multiple threads. Each thread should maintain its own indentation level to avoid interleaving scopes.
- **Customization**: You can extend `Trace` (or wrap it) to include timestamps, severity levels, or additional context (e.g., function pointers, file/line info) for richer diagnostics.
- **Lifetime**: Keep the `Trace` object alive for the full duration of the scope you wish to trace. Destruction happens automatically at the end of the enclosing block.