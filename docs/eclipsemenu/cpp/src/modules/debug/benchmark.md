# allNames

# `Profiler::allNames`

Retrieves a list of all registered profile names from the global profiler registry (`g_times`). This method returns a snapshot of the keys (profile identifiers) currently stored in the profiler, represented as `std::string_view` objects referencing the underlying key storage.

---

## Overview

```cpp
std::vector<std::string_view> Profiler::allNames();
```

The `allNames` function collects every profile name (key) from the internal/global map `g_times` and returns them in a `std::vector<std::string_view>`. This allows clients to enumerate all known profiling scopes without copying the underlying string data.

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Return Type                                | Description |
|--------------------------------------------|-------------|
| `std::vector<std::string_view>`            | A vector of string views, each referencing one of the profile names currently stored in `g_times`. The order of elements corresponds to the iteration order of the underlying container (`std::map`, `std::unordered_map`, etc.), and is **not** guaranteed to be sorted unless `g_times` itself is an ordered container. |

---

## Exceptions / Errors

| Exception Type           | Condition                                                                                               |
|--------------------------|---------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`         | If memory allocation for the returned `std::vector` or its internal buffer fails.                        |
| _None thrown explicitly_ | The method itself does not explicitly throw exceptions other than those thrown by the STL (e.g., allocations). |

---

## Examples

### Example 1: Basic enumeration and printing

```cpp
#include <iostream>
#include <vector>
#include <string_view>

// ... assume Profiler is initialized and some profiles have been started/stopped ...

int main() {
    // Fetch all profile names
    std::vector<std::string_view> names = Profiler::allNames();

    std::cout << "Registered profiling scopes:\n";
    for (std::string_view name : names) {
        std::cout << "  - " << name << "\n";
    }

    return 0;
}
```

### Example 2: Filtering by prefix

```cpp
#include <algorithm>
#include <iostream>
#include <vector>
#include <string_view>

int main() {
    // Get all registered names
    auto names = Profiler::allNames();

    // Filter names beginning with "Render"
    std::vector<std::string_view> renderScopes;
    renderScopes.reserve(names.size());
    for (auto name : names) {
        if (name.rfind("Render", /* pos = */ 0) == 0) {
            renderScopes.push_back(name);
        }
    }

    // Print only the render-related scopes
    std::cout << "Render scopes:\n";
    for (auto rname : renderScopes) {
        std::cout << "  * " << rname << "\n";
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **Underlying Container**:  
  The global/static `g_times` is assumed to be some associative container (e.g., `std::map<std::string, TimeData>` or `std::unordered_map<std::string, TimeData>`). The function iterates over all key/value pairs, extracting only the key (`name`) for the result.

- **`std::string_view` Lifetime**:  
  The returned `std::string_view` objects refer directly to the keys stored inside `g_times`. Ensure that `g_times` (and thus its internal key storage) remains valid for as long as you use the returned views. If `g_times` is cleared, resized, or destroyed, the string views become invalid.

- **Performance**:  
  - **Time Complexity**: O(N), where N = number of entries in `g_times`.  
  - **Memory Allocation**:  
    - The vector’s capacity is reserved in advance (`names.reserve(g_times.size())`) to avoid repeated reallocations.  
    - No deep copies of the strings are made—only `std::string_view` wrappers are created.

- **Thread Safety**:  
  Accessing `g_times` concurrently from multiple threads without synchronization may lead to data races. If your application profiles in a multithreaded environment, guard calls to `Profiler::allNames()` (and any other operations on `g_times`) with appropriate locks or use a thread-safe container.

- **Ordering Guarantees**:  
  The iteration order depends entirely on the container type:
  - `std::map` → sorted by key.
  - `std::unordered_map` → unspecified (hash bucket) order.
  - If a consistent order is required in your module, consider sorting the returned vector:
    ```cpp
    auto names = Profiler::allNames();
    std::sort(names.begin(), names.end());
    ```

---

*End of documentation for `Profiler::allNames`.*

# allTimesFor

```markdown
# `Profiler::allTimesFor`

Retrieve (and if necessary create) the complete history of recorded timing values for a given event or section name.

---

## Overview

`Profiler::allTimesFor` looks up a global mapping of named timing streams (`g_times`) and returns a **constant reference** to the `std::deque<uint64_t>` that holds all recorded timestamps (typically durations in nanoseconds) for the specified name. If no entry exists yet for the given name, an empty `std::deque<uint64_t>` is default‐constructed and inserted.

This function is useful for querying all recorded timing samples of a particular section of code (e.g. `"render"`, `"database_query"`) in order to compute statistics such as min/max/average or to dump the data for analysis.

---

## Declaration

```cpp
// Profiler.hpp

class Profiler
{
public:
    /// Returns a const reference to the deque of all recorded times
    /// for the given name, inserting an empty deque if necessary.
    std::deque<uint64_t> const& allTimesFor(std::string_view name);
};
```

```cpp
// Profiler.cpp

std::deque<uint64_t> const& Profiler::allTimesFor(std::string_view name) {
    std::string nameStr(name);
    if (!g_times.contains(nameStr)) {
        g_times[nameStr] = {};
    }
    return g_times[nameStr];
}
```

---

## Parameters

| Name | Type                      | Description                                                                 |
|:----:|:-------------------------:|:----------------------------------------------------------------------------|
| name | `std::string_view`        | The identifier for the timing stream. Typically a short ASCII key (e.g. `"load"`, `"update"`). |

---

## Returns

```cpp
std::deque<uint64_t> const&
```

A constant reference to the `std::deque<uint64_t>` associated with `name`.  
- If this is the first time the given `name` is requested, an empty deque is inserted into the global map (`g_times`) and returned.

---

## Exceptions / Errors

1. **Memory allocation failures**  
   - `std::string` constructor from `std::string_view` can throw `std::bad_alloc`.
   - `g_times[nameStr] = {}` uses `operator[]` on the underlying map, which may throw `std::bad_alloc` if it needs to allocate or rehash.
2. **Thread Safety**  
   - This method (and the underlying `g_times` container) is **not** thread‑safe. Concurrent calls to `allTimesFor` (or other map‐modifying routines) must be externally synchronized.

---

## Complexity

- **Average case**: O(1) for lookup and potential insertion into an unordered map.
- **Worst case**: O(N) if rehashing of the map occurs.

---

## Examples

### Example 1: Retrieving and inspecting times for an existing section

```cpp
Profiler profiler;

// ... elsewhere, times were recorded via some Profiler::record(...)
auto const& renderTimes = profiler.allTimesFor("render");

if (!renderTimes.empty()) {
    uint64_t sum = 0;
    for (auto t : renderTimes) {
        sum += t;
    }
    double average = static_cast<double>(sum) / renderTimes.size();
    std::cout << "Average render time: " << average << " ns\n";
} else {
    std::cout << "No render timings recorded yet.\n";
}
```

### Example 2: Creating a new timing stream on the fly

```cpp
Profiler profiler;

// Querying "database_query" for the first time inserts an empty deque.
auto const& dbTimes = profiler.allTimesFor("database_query");
assert(dbTimes.empty());  // Just-constructed, so empty

// Later, add timings via a separate Profiler API:
profiler.record("database_query", 245000);  // e.g. 245 µs in nanoseconds
profiler.record("database_query", 198000);

// Now allTimesFor returns the new data:
auto const& updatedDbTimes = profiler.allTimesFor("database_query");
std::cout << "Recorded database query times: ";
for (auto t : updatedDbTimes) {
    std::cout << t << " ";
}
std::cout << " (ns)\n";
```

---

## Notes

- **Key copy**  
  The function makes an internal `std::string` copy of the `std::string_view` (`nameStr`) to ensure the key lives in the map beyond the lifetime of the caller’s view.
- **Lifetime**  
  The returned reference remains valid until `g_times` is modified in a way that invalidates iterators/references (for example, if the entire map is destroyed or if `g_times` is rehashed due to an insertion).
- **Const correctness**  
  Because the return type is `std::deque<uint64_t> const&`, callers cannot modify the deque through this reference. Use other public Profiler methods if you need to record or alter timings.
- **Threading**  
  If your application records timings from multiple threads, guard calls to `Profiler::allTimesFor` (and other Profiler operations) with a mutex or ensure single‐threaded access to avoid data races.
```

# averageTimeFor

```markdown
# Profiler::averageTimeFor

---

## Overview

`Profiler::averageTimeFor` computes the average of all recorded durations for a given event name. Under the hood, it looks up a global registry (`g_times`) that maps event names to a list of duration samples (stored as `uint64_t`) and returns the mean value of those samples. If no samples exist for the requested event, the function safely returns `0`.

---

## Declaration

```cpp
uint64_t Profiler::averageTimeFor(std::string_view name);
```

---

## Parameters

| Name | Type                  | Description                                            |
| ---- | --------------------- | ------------------------------------------------------ |
| name | `std::string_view`    | The identifier of the profiled event (key into `g_times`). |

---

## Return Value

- **Type:** `uint64_t`  
- **Description:**  
  The arithmetic mean of all recorded durations for the given event name.  
  - If the event name is **not** present in `g_times`, or its associated vector of samples is empty, the function returns `0`.  
  - Otherwise, it returns `(sum of all recorded durations) / (number of samples)`.

---

## Exceptions / Error Handling

- This function does **not** throw any exceptions.
- Division by zero is prevented by first checking whether the key exists (and thus whether the sample list is non-empty).  
- No runtime errors will occur if you request the average for an unknown event name—simply `0` is returned.

---

## Examples

### Example 1: Basic Workflow

```cpp
#include "Profiler.h"
#include <iostream>

int main() {
    // Simulate recording three timing samples for "loadResource"
    Profiler::recordTime("loadResource", 120);
    Profiler::recordTime("loadResource", 150);
    Profiler::recordTime("loadResource", 130);

    // Compute the average
    uint64_t avgLoad = Profiler::averageTimeFor("loadResource");
    std::cout << "Average loadResource time: " << avgLoad << " µs\n";
    // Expected output: Average loadResource time: 133 µs

    return 0;
}
```

### Example 2: Querying a Non‑existent Event

```cpp
#include "Profiler.h"
#include <cassert>

int main() {
    // No samples have been recorded for "renderFrame" yet.
    uint64_t avgRender = Profiler::averageTimeFor("renderFrame");

    // Since there are no entries, the function should return 0.
    assert(avgRender == 0);

    return 0;
}
```

---

## Notes & Implementation Details

1. **Underlying Data Structure**  
   ```cpp
   // Global (or static) map storing recorded times
   std::unordered_map<std::string, std::vector<uint64_t>> g_times;
   ```
   Each key is an event name; each value is a list of recorded durations (e.g., in microseconds or your chosen time unit).

2. **Time Complexity**  
   - Lookup of the event name: _O(1)_ average (hash map).  
   - Summing all samples: _O(n)_, where _n_ is `g_times[name].size()`.

3. **Avoiding Division by Zero**  
   The function first checks `g_times.contains(nameStr)`. If the key is missing, it returns `0` immediately. Therefore, the division operation at the end is always safe.

4. **Integer Overflow**  
   Summing many large `uint64_t` values could overflow. If you anticipate extremely large sample counts or durations, consider:
   - Using a wider accumulator type (e.g., `__uint128_t`), or  
   - Periodically resetting or down‑sampling your data.

5. **Thread Safety**  
   This function does **not** perform any internal synchronization. If your application records times (`recordTime`) and reads averages (`averageTimeFor`) concurrently from multiple threads, you must protect `g_times` externally (e.g., via mutexes or other locking primitives).

6. **C++20 Features**  
   - Uses `std::string_view` for efficient parameter passing and key lookup without unnecessary string allocations.  
   - Relies on `std::unordered_map::contains`, introduced in C++20.

---

_End of documentation for `Profiler::averageTimeFor`._
```

# clearAllTimes

```markdown
# `Profiler::clearAllTimes`

## Overview
Clears all recorded timing entries from the global profiler state.  
Use this method when you want to reset or discard all previously collected profiling data and start a fresh measurement session.

---

## Method Signature
```cpp
void Profiler::clearAllTimes();
```

---

## Parameters
This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | No input parameters. |

---

## Return Value
```cpp
void
```
This method does not return a value.

---

## Exceptions / Errors
- **No exceptions thrown.**  
  The underlying container’s `clear()` call on `g_times` does not allocate memory and thus will not throw under normal conditions.

---

## Examples

### Example 1: Resetting before a new profiling session
```cpp
#include "Profiler.h"

int main() {
    // Start profiling some work
    Profiler::getInstance().start("Initialization");
    // ... perform initialization work ...
    Profiler::getInstance().stop("Initialization");

    Profiler::getInstance().printReport();

    // Clear all timings to start fresh for the next stage
    Profiler::getInstance().clearAllTimes();

    // Now begin profiling the next stage
    Profiler::getInstance().start("Processing");
    // ... processing work ...
    Profiler::getInstance().stop("Processing");

    Profiler::getInstance().printReport();
    return 0;
}
```

### Example 2: Clearing between loop iterations
```cpp
#include "Profiler.h"

void runBenchmark() {
    constexpr int iterations = 5;
    for (int i = 1; i <= iterations; ++i) {
        Profiler::getInstance().clearAllTimes();
        
        Profiler::getInstance().start("Computation");
        heavyComputation();
        Profiler::getInstance().stop("Computation");
        
        std::cout << "Iteration " << i << " timing:\n";
        Profiler::getInstance().printReport();
    }
}
```

---

## Notes
- **Underlying container**:  
  `g_times` is the global/static container (e.g., an `std::unordered_map<std::string, TimeEntry>`) that holds all named time entries.  
- **Complexity**:  
  Clearing the container is _O(n)_, where _n_ is the number of stored entries.  
- **Thread Safety**:  
  This method is **not** thread-safe. If your application profiles across multiple threads, ensure that no other thread is reading from or writing to the profiler while `clearAllTimes()` is invoked.  
- **Use Cases**:  
  - Starting a fresh measurement without restarting the application.  
  - Preventing data buildup in long-running or iterative profiling loops.  
  - Releasing memory held by the timing container.

---
```

# clearTimesFor

```markdown
# `Profiler::clearTimesFor`

---

## Overview

The `clearTimesFor` method clears all recorded timing data associated with a given name (or key) in the global profiler store `g_times`. This is useful when you want to reset or remove profiling information for a specific section of code, function, or operation so that subsequent profiling measurements start from a clean slate.

---

## Signature

```cpp
void Profiler::clearTimesFor(std::string_view name);
```

---

## Parameters

| Name | Type                | Description                                                                                     |
| ---- | ------------------- | ----------------------------------------------------------------------------------------------- |
| `name` | `std::string_view` | The key or label under which profiling times have been recorded. All entries matching this key will be erased. |

---

## Return Value

This function returns no value (i.e., it returns `void`).

---

## Exceptions

Although `clearTimesFor` itself does not explicitly throw, the following exception may propagate:

| Exception Type      | Condition                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `std::bad_alloc`    | If converting the `std::string_view` into a temporary `std::string` (for the `erase` call) fails. |

---

## Usage Examples

### Example 1 – Clearing a Single Function’s Profiling Data

```cpp
#include "Profiler.h"

int main() {
    // Suppose you have profiled a function "doHeavyWork" multiple times.
    Profiler::start("doHeavyWork");
    // ... code to profile ...
    Profiler::stop("doHeavyWork");

    // Now reset/clear all measurements for "doHeavyWork"
    Profiler::clearTimesFor("doHeavyWork");

    // Further calls to start/stop will record fresh measurements.
    Profiler::start("doHeavyWork");
    // ... code to profile ...
    Profiler::stop("doHeavyWork");

    return 0;
}
```

---

### Example 2 – Selectively Clearing Multiple Named Sections

```cpp
#include "Profiler.h"
#include <vector>
#include <string>

int main() {
    // Simulate profiling three different code sections.
    Profiler::start("loadData");
    // ... load data ...
    Profiler::stop("loadData");

    Profiler::start("processData");
    // ... process data ...
    Profiler::stop("processData");

    Profiler::start("saveData");
    // ... save data ...
    Profiler::stop("saveData");

    // Suppose you only want to reset the "processData" measurements:
    Profiler::clearTimesFor("processData");

    // You can verify by retrieving the remaining keys or timings from the Profiler...
    // (Assume Profiler::getRecordedNames() returns a vector<string> of active keys.)
    for (const auto& key : Profiler::getRecordedNames()) {
        std::cout << "Still tracking: " << key << "\n";
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **Global Store (`g_times`)**  
  Internally, `clearTimesFor` operates on a global (or static) container, typically an `std::unordered_map<std::string, /* timing data */>` named `g_times`. By calling `erase(std::string(name))`, it removes the entry whose key matches the converted string version of `name`.

- **String Conversion**  
  The use of `std::string(name)` is necessary because `g_times` is keyed by `std::string`, not `std::string_view`. This conversion can throw `std::bad_alloc` if memory allocation fails.

- **Thread Safety**  
  If your application is multi‑threaded and multiple threads may start/stop/clear the same profiling keys concurrently, you must ensure proper synchronization (e.g., via a mutex) around calls to `Profiler::clearTimesFor` and other profiling operations.

- **Key Absence**  
  If `name` is not present in `g_times`, `erase(...)` is a no-op: no entry is removed and no exception is thrown.

- **Alternative Optimization**  
  To avoid the temporary `std::string` allocation on each call, you could implement a heterogeneous lookup by using an unordered map with a transparent comparator (C++20) or use `std::string_view` as the key type—provided you can guarantee the lifetime of the underlying strings.

---

*Document Version: 1.0.0*  
*Last Updated: 2023‑10‑XX*
```

# getTimes

```markdown
# `Profiler::getTimes`

Retrieves the internal map of recorded timing intervals for all profiled sections. Each entry in the map associates a section name (string) with a deque of timestamps or durations (in microseconds) representing the recorded measurements for that section.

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

The `getTimes` method provides read-only access to the global timing data collected by the `Profiler`. Internally, the `Profiler` records start/stop timestamps or interval durations in a global `std::unordered_map<std::string, std::deque<uint64_t>>` named `g_times`. Callers can use this method to inspect, analyze, or log the raw timing data for each named section.

---

## Function Signature

```cpp
std::unordered_map<std::string, std::deque<uint64_t>> const& Profiler::getTimes();
```

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type                                                              | Description                                                                                           |
|--------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| `const std::unordered_map<std::string, std::deque<uint64_t>>&` | A constant reference to the global map (`g_times`), where each key is a section name and each value is a deque of recorded timestamps or durations (in microseconds). |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It merely returns a reference to an existing data structure.

---

## Examples

### Example 1: Iterate and Print All Recorded Times

```cpp
#include <iostream>
#include "Profiler.h"

int main() {
    // (Assume Profiler has already been used to record some timings)
    const auto& timesMap = Profiler::getTimes();

    for (const auto& pair : timesMap) {
        const std::string& sectionName = pair.first;
        const auto& timestamps   = pair.second;

        std::cout << "Section \"" << sectionName << "\" recorded "
                  << timestamps.size() << " samples:\n";
        for (size_t i = 0; i < timestamps.size(); ++i) {
            std::cout << "  [" << i << "] " << timestamps[i] << " µs\n";
        }
        std::cout << std::endl;
    }

    return 0;
}
```

### Example 2: Compute Average Duration per Section

```cpp
#include <iostream>
#include <numeric>
#include "Profiler.h"

double computeAverage(const std::deque<uint64_t>& data) {
    if (data.empty()) return 0.0;
    uint64_t sum = std::accumulate(data.begin(), data.end(), uint64_t{0});
    return static_cast<double>(sum) / data.size();
}

int main() {
    // (Assume Profiler has already been used to record some timings)
    const auto& timesMap = Profiler::getTimes();

    std::cout << "Average durations per section:\n";
    for (const auto& entry : timesMap) {
        const std::string& sectionName = entry.first;
        const auto& durations        = entry.second;

        double avg = computeAverage(durations);
        std::cout << " - " << sectionName << ": " << avg << " µs\n";
    }

    return 0;
}
```

---

## Notes

- **Thread Safety**  
  - The map `g_times` is a shared resource. If you record times from multiple threads, ensure proper synchronization when writing to `g_times`. This accessor itself does **not** lock or synchronize the map.
- **Lifetime**  
  - The returned reference is valid as long as the program is running (or until `g_times` is reinitialized). Do **not** store this reference across code sections that might reassign or clear the global map.
- **Performance**  
  - Returning a const reference avoids copying the entire map and its deques, making this accessor very efficient.
- **Units**  
  - Values stored in the deques are in **microseconds (µs)** by convention. Ensure consistency with how the `Profiler` records timestamps or durations.
- **Mutable Access**  
  - This method returns a **const** reference. If you need to modify or clear the stored timing data, use the dedicated mutation/clear methods provided by `Profiler` (e.g., `Profiler::clearTimes()`), rather than casting away constness.

---
```

# nameStr

```markdown
# `nameStr`

Constructs a C++ `std::string` from a C‑style, null‑terminated character sequence.

---

## Overview

`nameStr` is a simple utility that wraps the `std::string` constructor, creating a managed C++ string from a raw C‑string (`const char*`). This is useful for converting legacy or API‑provided C‑style strings into the safer, more feature‑rich `std::string` type.

---

## Function Signature

```cpp
std::string nameStr(const char* name);
```

---

## Parameters

| Name   | Type           | Description                                                                 |
|:-------|:---------------|:----------------------------------------------------------------------------|
| `name` | `const char*`  | Pointer to a null‑terminated C‑style string containing the name. Must not be `nullptr`. |

---

## Returns

- **Type:** `std::string`
- **Description:** A newly constructed `std::string` instance that holds a copy of the characters from the input C‑string.

---

## Exceptions / Error Conditions

| Exception Type       | Condition                                                                                              |
|:---------------------|:-------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`     | Thrown if the allocation for the new `std::string` fails (out of memory).                              |
| `std::length_error`  | Thrown if the length of `name` exceeds `std::string::max_size()`.                                      |
| —                    | **Undefined Behavior** if `name == nullptr` (passing a null pointer to the `std::string` constructor). |

---

## Examples

### Example 1: Literal to `std::string`
```cpp
#include <iostream>
#include <string>

// Suppose nameStr is declared somewhere:
std::string nameStr(const char* name);

int main() {
    std::string firstName = nameStr("Alice");
    std::cout << "Hello, " << firstName << "!\n";
    return 0;
}
```

### Example 2: Converting a buffer or API‑provided C‑string
```cpp
#include <iostream>
#include <string>

// Mock function simulating an API that returns a C‑string
const char* getUserNameFromAPI();

std::string nameStr(const char* name);

int main() {
    const char* rawName = getUserNameFromAPI();  // e.g. returns "Bob"
    std::string userName = nameStr(rawName);
    std::cout << "User name is: " << userName << '\n';
    return 0;
}
```

---

## Notes

- **Linear Complexity:** This operation performs a deep copy of the input C‑string. The time complexity is O(N), where N is the length of `name`.
- **Null‑Pointer Safety:** Directly passing a `nullptr` into the `std::string` constructor results in undefined behavior. If you must handle `nullptr` gracefully, consider a small helper:
  ```cpp
  inline std::string safeNameStr(const char* name) {
      return (name ? std::string{name} : std::string{});
  }
  ```
- **Thread Safety:** As with any `std::string` operation, concurrent reads from separate `std::string` instances are safe; concurrent writes or simultaneous read/write on the same instance are not.
- **Maximum Length:** If the input string’s length exceeds `std::string::max_size()`, a `std::length_error` will be thrown.
```

# nameStr

```markdown
# `nameStr`

## Overview
Constructs and returns a new `std::string` instance by copying the contents of the provided input.  
This utility function is useful when you need to ensure that a C‑style or existing `std::string` buffer is encapsulated in a fresh `std::string` object.

---

## Function Signature
```cpp
#include <string>

// Primary overload: accepts an existing std::string.
std::string nameStr(const std::string& name);

// Convenience overload: accepts a C‑style, null‑terminated string.
std::string nameStr(const char* name);
```

---

## Parameters

| Parameter     | Type                  | Description                                                                                 |
|---------------|-----------------------|---------------------------------------------------------------------------------------------|
| `name`        | `const std::string&`  | Reference to an existing `std::string` whose contents will be copied into the result.      |
| `name`        | `const char*`         | Pointer to a null‑terminated C‑string to be copied into the result. **Must not be null.**  |

---

## Return Value

- **Type:** `std::string`  
- **Description:** A newly constructed `std::string` containing the same characters as the input `name`.

---

## Exceptions / Errors

| Exception Type          | Condition                                                      |
|-------------------------|----------------------------------------------------------------|
| `std::bad_alloc`        | Thrown if memory allocation for the new string fails.          |
| *Undefined Behavior*    | Occurs if the `const char*` overload is passed a null pointer. |

---

## Examples

### Example 1: Copying from an existing `std::string`
```cpp
#include <iostream>
#include <string>

// Given an existing std::string
std::string original = "Alice";
std::string copy = nameStr(original);

std::cout << "Original: " << original << "\n"
          << "Copy:     " << copy << "\n";
// Output:
// Original: Alice
// Copy:     Alice
```

### Example 2: Copying from a C‑style string literal
```cpp
#include <iostream>
#include <string>

std::string userName = nameStr("Bob");

std::cout << "User name is " << userName << std::endl;
// Output:
// User name is Bob
```

### Example 3: Inline usage in function calls
```cpp
#include <iostream>
#include <string>

void greet(const std::string& s) {
    std::cout << "Hello, " << s << "!\n";
}

greet(nameStr("Charlie"));  // Output: Hello, Charlie!
```

---

## Notes

- **Implementation detail:** Internally, this function simply invokes the `std::string` copy constructor:
  ```cpp
  std::string nameStr(const std::string& name) {
      std::string nameStr(name);  // deep copy of `name`
      return nameStr;
  }

  std::string nameStr(const char* name) {
      // undefined behavior if name == nullptr
      std::string nameStr(name);
      return nameStr;
  }
  ```
- Because this function performs a deep copy, it has **O(n)** complexity (where *n* is the length of `name`).
- If you only need a read‑only view into existing data (and are using C++17 or newer), consider using `std::string_view` to avoid allocations.
- Always ensure that C‑style strings passed to `nameStr(const char*)` are non‑null and properly null‑terminated to prevent undefined behavior.
```


# nameStr

# `nameStr`

## Overview
`nameStr` is a simple utility function that constructs and returns an `std::string` from a C‑style string (`const char*`). It encapsulates the common pattern of converting a null‑terminated character array into a safe, heap‑allocated `std::string` object.

---

## Function Signature
```cpp
#include <string>

/// Constructs and returns an std::string from the given C‑style string.
std::string nameStr(const char* name);
```

---

## Parameters

| Name   | Type         | Description                                                          |
|:-------|:-------------|:---------------------------------------------------------------------|
| `name` | `const char*`| A pointer to a null‑terminated C‑style string containing the name.   |

---

## Returns

| Type            | Description                                                                  |
|:----------------|:-----------------------------------------------------------------------------|
| `std::string`   | A new `std::string` object that holds a copy of the characters in `name`.    |

---

## Exceptions / Errors

| Exception           | Condition                                                                                 |
|:--------------------|:-----------------------------------------------------------------------------------------|
| `std::bad_alloc`    | Thrown if the underlying memory allocation for the new `std::string` fails.               |
| **Undefined Behavior** | If `name` is a null pointer, the call to `std::string(name)` is undefined behavior.   |

---

## Examples

### Example 1: Basic Usage with a C‑String Literal
```cpp
#include <iostream>
#include <string>

// assume nameStr is declared as above
std::string nameStr(const char* name);

int main() {
    const char* cName = "Alice";
    std::string s = nameStr(cName);

    std::cout << "Hello, " << s << "!" << std::endl;
    // Output: Hello, Alice!
    return 0;
}
```

### Example 2: Converting a Dynamically Obtained C‑String
```cpp
#include <iostream>
#include <string>

// simulate a function that returns a C‑style string
const char* fetchUserName();

std::string nameStr(const char* name);

int main() {
    const char* userInput = fetchUserName();  // e.g. returns "Bob"
    std::string userName = nameStr(userInput);

    std::cout << "User name is " << userName << std::endl;
    return 0;
}

// Dummy implementation for illustration
const char* fetchUserName() {
    return "Bob";
}
```

---

## Notes

- **Implementation Detail**  
  Internally, `nameStr` simply forwards the C‑style string to the `std::string` constructor:
  ```cpp
  std::string nameStr(const char* name) {
      return std::string(name);
  }
  ```
- **Time Complexity**  
  Constructing the string requires a single pass over the input—O(N), where N is the length of `name`.
- **Null Pointer Safety**  
  Always ensure that the `name` argument is not `nullptr`. Passing a null pointer invokes undefined behavior.
- **Alternative Approaches**  
  - In C++17 and later, if you need to work with a substring or avoid heap allocations, consider using `std::string_view`.  
  - If you already have an `std::string`, you can bypass this helper and use it directly.

---

*Document generated on demand to standardize the conversion of C‑style strings into `std::string` objects.*

# registerTime

# `Profiler::registerTime`

Registers a timing measurement for a named code section, maintaining a rolling window of the most recent measurements.

---

## Overview

`Profiler::registerTime` associates a measured duration (`time`) with a human‑readable identifier (`name`) and stores it in a global container (`g_times`). If the number of stored measurements for that name exceeds `MAX_TIMES`, the oldest entry is discarded. This allows you to keep only the most recent `MAX_TIMES` samples for each named section.

---

## Syntax

```cpp
void Profiler::registerTime(std::string_view name, uint64_t time);
```

---

## Parameters

| Name      | Type                   | Description                                                                                   |
|-----------|------------------------|-----------------------------------------------------------------------------------------------|
| `name`    | `std::string_view`     | Identifier for the code section or operation being timed (e.g., `"loadData"`, `"renderFrame"`). |
| `time`    | `uint64_t`             | Measured duration (in your chosen time units, e.g., nanoseconds or microseconds).             |

---

## Returns

| Type   | Description            |
|--------|------------------------|
| `void` | No return value.       |

---

## Exceptions / Error Handling

This function does not explicitly throw exceptions. However, since it performs dynamic memory operations (e.g., inserting into `std::unordered_map` and `std::deque`, and constructing `std::string`), the following standard exceptions may propagate:

- `std::bad_alloc` if memory allocation fails.
- Other exceptions from the underlying STL containers (very rare in practice).

> **Thread Safety:**  
> `Profiler::registerTime` is **not** thread-safe. Concurrent calls (or concurrent reads/writes to `g_times`) must be synchronized externally (e.g., via `std::mutex`).

---

## Examples

### Example 1: Simple Registration

```cpp
#include <chrono>
#include "Profiler.h"  // Assumes Profiler declaration and g_times, MAX_TIMES are defined

void loadData() {
    auto start = std::chrono::high_resolution_clock::now();

    // ... perform data loading ...
    
    auto end = std::chrono::high_resolution_clock::now();
    uint64_t elapsed = std::chrono::duration_cast<std::chrono::microseconds>(end - start).count();

    // Record the timing under the name "loadData"
    Profiler::registerTime("loadData", elapsed);
}
```

### Example 2: Integrating with a RAII Timer Helper

```cpp
#include <chrono>
#include "Profiler.h"

class ScopedTimer {
public:
    ScopedTimer(std::string_view name)
      : m_name(name), m_start(std::chrono::high_resolution_clock::now()) {}

    ~ScopedTimer() {
        auto end = std::chrono::high_resolution_clock::now();
        uint64_t elapsed = std::chrono::duration_cast<std::chrono::nanoseconds>(end - m_start).count();
        Profiler::registerTime(m_name, elapsed);
    }

private:
    std::string_view m_name;
    std::chrono::high_resolution_clock::time_point m_start;
};

void renderFrame() {
    ScopedTimer timer("renderFrame");
    // ... rendering logic ...
} // on scope exit, elapsed time is automatically registered
```

---

## Notes

- **Global State**  
  `g_times` is a global map (e.g., `std::unordered_map<std::string, std::deque<uint64_t>>`) that collects all timing samples.  
- **Maximum Samples**  
  The constant `MAX_TIMES` defines how many recent measurements to keep per key. When the deque size exceeds `MAX_TIMES`, the oldest sample is removed via `pop_front()`.
- **String Conversion**  
  The function converts the incoming `std::string_view` into an owning `std::string` for use as a map key.
- **Performance Considerations**  
  - Insertion and removal from `std::deque` and `std::unordered_map` have amortized constant time, but may allocate or rehash occasionally.
  - If profiling is extremely performance‑sensitive, consider batching or using lock‑free data structures to reduce contention.
- **Thread Safety**  
  No internal locking is performed. Wrap calls in a mutex if you register timings from multiple threads.
- **Lifespan of Names**  
  Since `name` is immediately converted to `std::string`, you do not need to worry about the lifetime of the original string or view passed in.

---

> **See Also:**  
> - `Profiler::getTimes(const std::string&)` – Retrieve stored timing samples for analysis.  
> - `MAX_TIMES` – Maximum number of samples retained per section.  
> - `g_times` – Underlying global container for timing data.  
> - RAII timing helpers for automatic start/stop measurement.

# Benchmark

# `run` Method Reference

```cpp
void run();
```

---

## Overview

The `run` method drives a simple micro‑benchmarking loop for a user‑supplied function. On each iteration, it measures the execution time of the target function (in nanoseconds) using an RAII-style `Timer`. The loop continues until **either** a maximum number of iterations **or** a maximum accumulated time threshold is reached. Once complete, `run` computes and logs the average execution time per iteration via the `geode::log::info` facility.

---

## Parameters

This method does **not** take any explicit parameters. Instead, it relies on the following pre‑initialized member variables:

| Member            | Type                         | Description                                                                                                                                  |
| :---------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| `m_name`          | `std::string`                | A human‑readable name or label for the benchmark. Used in the log message to identify the tested function.                                    |
| `m_func`          | `std::function<void()>`      | The callable object whose performance will be measured.                                                                                       |
| `m_maxIterations` | `uint64_t`                   | The upper limit on the number of iterations to execute before stopping the benchmark.                                                        |
| `m_maxTime`       | `uint64_t`                   | The upper limit (in nanoseconds) on the total accumulated time before stopping the benchmark.                                                |

---

## Returns

```cpp
void
```

- This method does **not** return a value.
- Upon completion, an informational log message is emitted indicating the average execution time and the number of iterations performed.

---

## Exceptions / Errors

- **Exceptions from `m_func`**  
  Any exception thrown by the user‐provided `m_func` will propagate out of `run()`. The benchmark loop is aborted immediately, and no average‑time log message is produced.

- **Exceptions from `Timer`**  
  If the `Timer` constructor or destructor throws (e.g., due to resource allocation failures), those exceptions propagate out of `run()`.

- **Exceptions from logging**  
  If `geode::log::info` throws (for example, on I/O failure or formatting errors), that exception propagates out of `run()`.

---

## Examples

Below are two practical examples illustrating how to configure and use a hypothetical `Benchmark` class that exposes `run()`.

### Example 1: Benchmarking a Simple Loop

```cpp
#include "Benchmark.h"  // Hypothetical header defining the Benchmark class

int main() {
  // Create a benchmark that runs a tight loop.
  Benchmark bench(
    "EmptyLoop",                          // m_name
    []() {                                // m_func
      volatile int x = 0;
      for (int i = 0; i < 1000; ++i) {
        x += i;
      }
    },
    /* maxIterations = */ 10'000,         // m_maxIterations
    /* maxTime       = */ 5'000'000'000   // m_maxTime in ns (5 seconds)
  );

  bench.run();
  // ⇒ Logs: "EmptyLoop took an average of 200ns (10000 iterations)"
  return 0;
}
```

### Example 2: Benchmarking `std::sort` on a Random Vector

```cpp
#include <algorithm>
#include <random>
#include <vector>
#include "Benchmark.h"

int main() {
  // Prepare data outside of m_func to ensure sorting is measured in isolation.
  std::vector<int> dataTemplate(10'000);
  std::mt19937 rng{ std::random_device{}() };
  std::uniform_int_distribution<> dist(0, 1'000'000);
  for (auto& v : dataTemplate) {
    v = dist(rng);
  }

  Benchmark bench(
    "Sort10k",                            // m_name
    [=]() mutable {                       // m_func: copy and sort the template vector
      auto data = dataTemplate;
      std::sort(data.begin(), data.end());
    },
    /* maxIterations = */ 100,            // m_maxIterations
    /* maxTime       = */ 1'000'000'000   // m_maxTime in ns (1 second)
  );

  bench.run();
  // ⇒ Logs: "Sort10k took an average of 5000000ns (100 iterations)" (example output)
  return 0;
}
```

---

## Notes

1. **Guaranteed at least one iteration**  
   A `do { … } while (…)` loop ensures that the target function is executed at least once, even if `m_maxIterations` or `m_maxTime` are set to zero.

2. **Safe division**  
   Since the loop runs a minimum of one iteration, the division `totalTime / iterations` can never divide by zero.

3. **Time accumulation in nanoseconds**  
   - `totalTime` is a `uint64_t` counter accumulating nanoseconds returned by the `Timer`.  
   - `averageTime` is computed via integer division, truncating any remainder.

4. **RAII‑style timing**  
   The `Timer` object starts timing upon construction and writes the elapsed time (in nanoseconds) into a `uint64_t` variable when it goes out of scope.

5. **Logging backend**  
   This method uses `geode::log::info` for output. You may replace or redirect this call depending on your project’s logging framework.

6. **Thread safety**  
   The `run` method as shown is **not** thread‑safe if multiple threads share the same `Benchmark` object. Either synchronize externally or instantiate separate benchmark objects per thread.

# run

# `run`

Executes the associated benchmark function repeatedly, measures its execution time, and logs the average duration once either a maximum number of iterations or a cumulative time threshold is reached.

---

## Overview

The `run` method drives a simple benchmarking loop for the function callback stored in the object. On each iteration, it:

1. Starts a scoped `Timer` to measure the function’s execution in nanoseconds.
2. Calls the user‑provided function (`m_func`).
3. Aggregates the elapsed time.
4. Stops once **either** the iteration count reaches `m_maxIterations` **or** the total elapsed time exceeds `m_maxTime`.

After the loop finishes, `run` computes the average duration per iteration and emits an informational log message containing the benchmark name, average time (ns), and total iterations run.

---

## Signature

```cpp
void run();
```

---

## Parameters

This method does **not** take any parameters. Instead, it relies on the following object members (typically initialized via the constructor or setter methods of the enclosing class):

| Member            | Type                   | Description                                                                 |
|-------------------|------------------------|-----------------------------------------------------------------------------|
| `m_name`          | `std::string`          | Descriptive name for the benchmark (used in the log output).                |
| `m_func`          | `std::function<void()>`<br/>or compatible callable | The function or code block to measure.                                       |
| `m_maxIterations` | `std::size_t`          | Maximum number of times to invoke `m_func()`.                               |
| `m_maxTime`       | `std::size_t`          | Maximum total benchmark time in nanoseconds before stopping further runs.   |

---

## Returns

| Return Type | Description                                  |
|-------------|----------------------------------------------|
| `void`      | No value is returned; results are logged.    |

---

## Exceptions

- The `run` method itself does not explicitly throw exceptions.
- Any exception propagated from:
  - The user‑provided function (`m_func()`),
  - The `Timer` constructor or destructor,
  - The logging backend (`geode::log::info`),
  
  will escape `run()` unless caught elsewhere by the caller.

---

## Examples

### Example 1: Benchmarking a Free Function

```cpp
#include "Benchmark.h"    // hypothetical header for the Benchmark class
#include <cmath>

// A simple workload to benchmark
void computeSquareRoots() {
    volatile double sum = 0.0;
    for (int i = 1; i <= 1000; ++i) {
        sum += std::sqrt(static_cast<double>(i));
    }
}

int main() {
    // Construct a benchmark named "SquareRoots" to run up to 1000 iterations
    // or until 500 million nanoseconds (0.5 seconds) have elapsed.
    Benchmark bench("SquareRoots", computeSquareRoots, /*maxIter=*/1000, /*maxTime=*/500'000'000);
    bench.run();
    return 0;
}
```

### Example 2: Benchmarking a Lambda Expression

```cpp
#include "Benchmark.h"
#include <vector>
#include <algorithm>

int main() {
    std::vector<int> data(1'000'000);
    std::iota(data.begin(), data.end(), 0);

    // Benchmark a lambda that shuffles the vector
    Benchmark shuffleBench(
        "VectorShuffle",
        [&]() {
            std::random_shuffle(data.begin(), data.end());
        },
        /*maxIter=*/200,
        /*maxTime=*/200'000'000  // 200 ms
    );
    shuffleBench.run();

    return 0;
}
```

---

## Notes

- **Guaranteed at least one iteration**: Using a `do { … } while (…)` loop ensures the benchmark runs the function at least once.
- **Nanosecond resolution**: The `Timer` measures elapsed time in nanoseconds and writes it into the local `uint64_t time` variable per iteration.
- **Integer division**: Average time is computed as `totalTime / iterations`; any fractional remainder is discarded.
- **Logging**: Results are emitted via `geode::log::info("…")`. Ensure your logging system is configured to display or capture `info`‑level messages.
- **Thread‐safety**: `run` is not inherently thread-safe. If multiple threads invoke it on the same instance simultaneously, data races may occur.
- **Exception propagation**: No internal error handling is performed. If `m_func` or any utility throws, it will bubble up to the caller.
- **Performance impact**: The overhead of the `Timer` (start/stop) and logging is included in the measured times. For extremely fast functions, consider using a larger `m_maxIterations` or a lower-overhead timer if available.

---

_End of documentation_

# Benchmark

```markdown
# `run`

```cpp
void run();
```

## Overview

The `run()` method executes a simple micro‑benchmark loop on a user‑supplied callable (`m_func`). On each iteration, it measures the elapsed time (in nanoseconds) using an RAII-style `Timer`, accumulating both the total runtime and the iteration count. The loop terminates as soon as **either** the maximum iteration count (`m_maxIterations`) **or** the maximum accumulated time (`m_maxTime`) is reached. Once complete, `run()` computes the average execution time per iteration and emits an informational log message via `geode::log::info`.

---

## Parameters

This method takes **no** explicit parameters. Instead, it relies on the following pre‑initialized members of the enclosing `Benchmark` instance:

| Member            | Type                      | Description                                                                                 |
| :---------------- | :------------------------ | :------------------------------------------------------------------------------------------ |
| `m_name`          | `std::string`             | A human‑readable label for the benchmark. Used to identify the test in the log output.     |
| `m_func`          | `std::function<void()>`   | The user‑provided function or callable object whose performance is being measured.         |
| `m_maxIterations` | `uint64_t`                | The upper limit on the number of iterations to execute before stopping the benchmark.       |
| `m_maxTime`       | `uint64_t`                | The upper limit (in nanoseconds) on the total accumulated time before stopping the benchmark. |

---

## Returns

```cpp
void
```

- This method does **not** return a value.
- Upon successful completion, it logs a message of the form:
  ```
  <BenchmarkName> took an average of <AvgTime>ns (<Iterations> iterations)
  ```

---

## Exceptions / Errors

`run()` does **not** catch exceptions. Any of the following can propagate out of the method:

| Source                               | Condition                                                                                  |
| :---------------------------------- | :----------------------------------------------------------------------------------------- |
| **User function** (`m_func`)        | Any exception thrown by the callable will abort the benchmark loop immediately.           |
| **Timer** (constructor/destructor)  | Resource‐allocation failures or other errors in the timing utility.                        |
| **Logging** (`geode::log::info`)    | I/O failures, formatting errors, or other issues within the logging backend.               |

---

## Examples

### Example 1: Benchmarking a Tight Loop

```cpp
#include "Benchmark.h"
#include <vector>

int main() {
    // Measure the cost of a simple accumulation loop.
    Benchmark bench(
        "EmptyLoop",                          // Benchmark name
        []() {                                // Function to measure
            volatile int x = 0;
            for (int i = 0; i < 1000; ++i) {
                x += i;
            }
        },
        /* maxIterations = */ 10'000,         // Stop after 10k iterations
        /* maxTime       = */ 5'000'000'000   // or after 5 seconds (in ns)
    );

    bench.run();
    // ⇒ Logs: "EmptyLoop took an average of 200ns (10000 iterations)"
    return 0;
}
```

### Example 2: Benchmarking std::sort on a Random Vector

```cpp
#include <algorithm>
#include <random>
#include <vector>
#include "Benchmark.h"

int main() {
    // Prepare a template of 10k random integers outside the timed function.
    std::vector<int> dataTemplate(10'000);
    std::mt19937 rng{ std::random_device{}() };
    std::uniform_int_distribution<> dist(0, 1'000'000);
    for (auto& v : dataTemplate) {
        v = dist(rng);
    }

    Benchmark bench(
        "Sort10k",                            // Benchmark name
        [=]() mutable {                       // Copy and sort inside m_func
            auto data = dataTemplate;
            std::sort(data.begin(), data.end());
        },
        /* maxIterations = */ 100,            // Stop after 100 iterations
        /* maxTime       = */ 1'000'000'000   // or after 1 second (in ns)
    );

    bench.run();
    // ⇒ Logs: "Sort10k took an average of 5000000ns (100 iterations)" (example output)
    return 0;
}
```

---

## Notes

1. **Guaranteed at least one iteration**  
   Even if `m_maxIterations` or `m_maxTime` is zero, the RAII `do { … } while (…)` loop ensures the target function runs **at least once**—preventing a division‑by‑zero when computing the average.

2. **Safe integer division**  
   Because the loop always executes at least one iteration, dividing `totalTime / iterations` can never divide by zero. Any fractional remainder is truncated.

3. **Nanosecond precision**  
   The `Timer` accumulates elapsed time in nanoseconds (`uint64_t`). Both `totalTime` and the resulting `averageTime` are integer values (in ns).

4. **RAII‑style timing**  
   A local `Timer` object starts measuring on construction and writes the elapsed time back to your `uint64_t` variable on destruction.

5. **Logging backend**  
   This implementation uses `geode::log::info` to report results. You may swap in or wrap your preferred logging framework as needed.

6. **Thread safety**  
   `run()` is **not** thread‑safe when sharing a single `Benchmark` instance across threads. Either synchronize externally or instantiate separate benchmarks per thread.
```


# run

# `run()`

## Overview

The `run()` method executes a user‑supplied function (`m_func`) repeatedly, measuring its execution time via an RAII-style `Timer` object. It aggregates the total elapsed time and stops when **either** of two conditions is met:

1. The maximum number of iterations (`m_maxIterations`) is reached.  
2. The total measured time (`m_maxTime` in nanoseconds) is exceeded.

Once the loop completes, `run()` computes the average time per iteration and logs a summary message through `geode::log::info()`.

---

## Signature

```cpp
void run();
```

---

## Parameters

This method takes **no** direct parameters. Instead, it relies on the following member variables of the enclosing class:

| Member            | Type             | Description                                              |
| ----------------- | ---------------- | -------------------------------------------------------- |
| `m_func`          | `Func`           | Callable object (lambda, function pointer, or functor) to benchmark. |
| `m_name`          | `std::string`    | Descriptive name used in the log output.                 |
| `m_maxIterations` | `size_t`         | Maximum number of times to invoke `m_func`.             |
| `m_maxTime`       | `size_t`         | Maximum cumulative runtime **in nanoseconds**.           |

---

## Returns

```cpp
void
```

`run()` does not return a value. Instead, it emits a log message indicating the average execution time and the actual number of iterations performed.

---

## Exceptions/Errors

Any exception thrown by the operations below will propagate out of `run()`:

- **`m_func()`**: If the user‑supplied function throws.  
- **`Timer`** constructor/destructor: e.g., system clock failures.  
- **`geode::log::info()`**: Logging/formatting errors.  

---

## Examples

### Example 1: Measuring a No‑Op Loop

```cpp
#include <geode/Benchmark.h>  // Hypothetical header
#include <cstdint>

int main() {
    // Benchmark a simple empty lambda
    geode::Benchmark bench("EmptyLoop", []() {
        // Intentionally does nothing
    });

    // Configure: up to 1,000,000 iterations or 500ms total
    bench.setMaxIterations(1'000'000);
    bench.setMaxTime(500'000'000); // 500 ms in nanoseconds

    // Execute the benchmark
    bench.run();
    // Possible log output:
    // "EmptyLoop took an average of 120ns (1000000 iterations)"

    return 0;
}
```

### Example 2: Benchmarking a Sorting Algorithm

```cpp
#include <geode/Benchmark.h>
#include <algorithm>
#include <numeric>
#include <random>
#include <vector>

void sortData(std::vector<int>& data) {
    std::sort(data.begin(), data.end());
}

int main() {
    // Prepare a shuffled vector of 10,000 integers
    std::vector<int> data(10'000);
    std::iota(data.begin(), data.end(), 0);
    std::shuffle(data.begin(), data.end(), std::mt19937{std::random_device{}()});

    // Create a benchmark for the sort operation
    geode::Benchmark sortBench("SortVector",
        [&data]() {
            sortData(data);
        }
    );

    // Configure: at most 1000 iterations or 2 seconds total
    sortBench.setMaxIterations(1000);
    sortBench.setMaxTime(2'000'000'000); // 2 s in nanoseconds

    // Run and log average time
    sortBench.run();
    // Possible log output:
    // "SortVector took an average of 5.3ms (345 iterations)"

    return 0;
}
```

---

## Notes

- **At Least One Iteration**  
  A `do/while` loop guarantees that `m_func()` runs **at least once**, even if `m_maxIterations` or `m_maxTime` is initially set to zero.

- **Timing Resolution & Overhead**  
  The `Timer` measures elapsed time in **nanoseconds**. For very fast functions, the overhead of starting/stopping the timer may be non‑negligible.

- **Integer Division**  
  The average is computed as  
  ```cpp
  auto averageTime = totalTime / iterations;
  ```  
  which truncates any fractional nanoseconds.

- **Thread Safety**  
  `run()` is **not** thread‑safe on the same instance. Use separate benchmark instances or external synchronization when calling `run()` concurrently.

- **Warm‑up Considerations**  
  For more accurate steady‑state measurements (e.g., to mitigate cache/JIT effects), consider performing unmeasured “warm‑up” runs before invoking `run()`.

- **Combined Stop Conditions**  
  The loop terminates **as soon as** _either_ the iteration count _or_ total time limit is reached—whichever comes first. Adjust `m_maxIterations` and `m_maxTime` to suit your benchmarking scenario.