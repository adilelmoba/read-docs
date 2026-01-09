# MemoryTracker

# `MemoryTracker` Constructor Documentation

---

## Overview

The `MemoryTracker` constructor initializes a memory‐tracking utility by:

- **Preallocating** an internal log buffer to minimize reallocations during runtime.
- **Querying and caching** the operating system’s memory page size for future page‐aligned operations.

This setup is typically performed once—early in the application lifecycle—to ensure efficient, predictable memory logging and alignment behavior throughout the program.

---

## Syntax

```cpp
MemoryTracker();
```

---

## Parameters

This constructor does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
|   —  |   —  | N/A |

---

## Returns

This is a constructor and does **not** return a value.

---

## Exceptions / Errors

| Exception Type            | Condition                                                                 |
|:-------------------------:|:---------------------------------------------------------------------------|
| `std::bad_alloc`          | The call to `m_memoryLog.reserve(0x500000)` fails due to insufficient memory. |
| `std::length_error`       | The requested reservation size (0x500000) exceeds `m_memoryLog.max_size()`. |
| *(Undefined behavior)*     | If underlying Win32 API calls or memory state are corrupted (rare).        |

> **Note:**  
> `GetSystemInfo(&si)` itself does not throw C++ exceptions. However, misuse of Windows API structures or linking against an incompatible SDK could lead to unexpected application behavior.

---

## Member Initialization Details

| Member         | Initialization                                               |
|:--------------:|:-------------------------------------------------------------|
| `m_memoryLog`  | `reserve(0x500000)` &nbsp;&nbsp;// Reserve ~5 MiB for logs    |
| `m_pageSize`   | `si.dwPageSize` &nbsp;&nbsp;// System page size in bytes      |

---

## Examples

### 1. Basic Usage

```cpp
#include "MemoryTracker.h"

int main() {
    // Instantiate MemoryTracker at program startup.
    MemoryTracker tracker;

    // ... perform operations that log memory events into tracker ...
    
    return 0;
}
```

### 2. Page‐Aligned Allocation Workflow

```cpp
#include "MemoryTracker.h"
#include <cstdlib>
#include <iostream>

void* allocateAlignedBuffer(const MemoryTracker& tracker, size_t numPages) {
    size_t pageSize = tracker.getPageSize();
    size_t totalBytes = pageSize * numPages;

    // POSIX‐style aligned allocation (Windows: _aligned_malloc)
    void* ptr = std::aligned_alloc(pageSize, totalBytes);
    if (!ptr) {
        throw std::bad_alloc();
    }
    return ptr;
}

int main() {
    MemoryTracker tracker;
    
    try {
        // Allocate a buffer of 10 pages, aligned to the system page size
        void* buffer = allocateAlignedBuffer(tracker, 10);
        std::cout << "Allocated " << (tracker.getPageSize() * 10)
                  << " bytes at " << buffer << "\n";
        
        std::free(buffer);
    }
    catch (const std::exception& ex) {
        std::cerr << "Allocation failed: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

## Notes

- **Preallocation Strategy**  
  The hardcoded `0x500000` (5 MiB) reservation is a heuristic to reduce dynamic resizing of the internal log buffer (`m_memoryLog`). Adjust this value based on application profiling and expected logging volume.

- **Page Size Caching**  
  Caching the OS page size (`si.dwPageSize`) up front avoids repeated system calls and enables efficient page‐aligned allocations or boundary checks later.

- **Platform Dependence**  
  This implementation relies on the Win32 API (`GetSystemInfo`). Porting to POSIX systems would typically use:
  ```cpp
  #include <unistd.h>
  long pageSize = sysconf(_SC_PAGESIZE);
  ```
  
- **Thread Safety**  
  The constructor itself is not thread‐safe if multiple threads concurrently initialize separate `MemoryTracker` instances during static initialization. It is recommended to construct `MemoryTracker` objects explicitly in a controlled (e.g., single‐threaded) context at program startup.

- **Exception Safety**  
  If `reserve()` fails, the constructor propagates the exception, preventing a partially‐initialized tracker. Ensure your application handles or anticipates `std::bad_alloc`/`std::length_error` if memory is low.

---

*End of `MemoryTracker` constructor documentation.*

# addWatchedRegion

# `addWatchedRegion`

Adds a new memory‐watch region to the internal list of watched addresses. Each region is defined by a starting and ending address (inclusive), allowing the system (e.g., a debugger or memory‐watch utility) to monitor reads/writes within that range.

---

## Overview

The `addWatchedRegion` method registers a contiguous block of memory (from `start` to `end`) into an internal container (`m_memoryRegions`). Once added, this region can be used by other components to detect or log memory accesses within the specified bounds.

---

## Syntax

```cpp
void addWatchedRegion(uintptr_t start, uintptr_t end);
```

---

## Parameters

| Name   | Type       | Description                                                                 |
| ------ | ---------- | --------------------------------------------------------------------------- |
| start  | `uintptr_t`| The starting address of the memory region to watch (inclusive).             |
| end    | `uintptr_t`| The ending address of the memory region to watch (inclusive).               |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **Memory allocation failure**  
  The internal container (`std::vector`) may throw `std::bad_alloc` if it cannot allocate more memory when growing to accommodate the new region.
- **Invalid range (no check performed)**  
  This method does **not** validate that `start <= end`. Supplying `start > end` will still insert an inverted range; it is the caller’s responsibility to ensure a valid range.

---

## Examples

### Example 1: Watching a Fixed Code Segment

Monitor a code segment spanning addresses `0x1000` through `0x1FFF`:

```cpp
#include <cstdint>
#include "MemoryWatcher.h"  // Assume this declares a class with addWatchedRegion.

int main() {
    MemoryWatcher watcher;
    uintptr_t codeStart = 0x1000;
    uintptr_t codeEnd   = 0x1FFF;

    watcher.addWatchedRegion(codeStart, codeEnd);

    // Later on, MemoryWatcher can alert you if any access occurs between 0x1000–0x1FFF.
    watcher.startMonitoring();
    return 0;
}
```

### Example 2: Dynamically Adding Regions at Runtime

Add multiple regions based on user input or configuration:

```cpp
#include <iostream>
#include <vector>
#include "MemoryWatcher.h"

int main() {
    MemoryWatcher watcher;
    std::vector<std::pair<uintptr_t, uintptr_t>> regions = {
        {0x2000, 0x2FFF},
        {0x3000, 0x30FF},
        {0x5000, 0x5FFF}
    };

    for (const auto& region : regions) {
        watcher.addWatchedRegion(region.first, region.second);
        std::cout << "Watching region [0x"
                  << std::hex << region.first
                  << " - 0x" << region.second
                  << "]\n";
    }

    // Proceed with other logic, e.g., start event loop for monitoring.
    watcher.startMonitoring();
    return 0;
}
```

---

## Notes

- **Storage**: Regions are stored as pairs of `uintptr_t` in a `std::vector<std::pair<uintptr_t, uintptr_t>> m_memoryRegions`.
- **No de-duplication**: Calling `addWatchedRegion` with overlapping or identical ranges will result in duplicate entries. If deduplication or range coalescing is required, perform it before or after insertion.
- **Thread-safety**: This function is **not** thread-safe by itself. If multiple threads may modify or read `m_memoryRegions`, you must synchronize access (e.g., via `std::mutex`).
- **Range validation**: The caller is responsible for ensuring that `start` and `end` are valid, aligned, and within the process’s address space. This method does not perform bounds checking beyond storing the values.
- **Performance**: Inserting many regions may reallocate the internal vector. If you know the number of regions ahead of time, consider calling `m_memoryRegions.reserve(n)` on your watcher to reduce reallocations.

---

*Document generated by an expert software engineer.*

# clear

# `clear`

## Overview

The `clear` method safely resets (clears) the internal memory log by removing all recorded entries. It uses a mutex to synchronize access, ensuring that the operation is thread‑safe when multiple threads may be logging or clearing memory events concurrently.

```cpp
void clear();
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                               |
|-------------|-------------------------------------------|
| `void`      | Does not return a value.                  |

---

## Exceptions / Error Handling

| Exception Type       | Condition                                                                                     |
|----------------------|-----------------------------------------------------------------------------------------------|
| `std::system_error`  | Thrown if locking the internal mutex (`m_memoryLogMutex`) fails (e.g., mutex is not valid).  |
| Any exception thrown by the destructor of a log entry (`T::~T()`), if `m_memoryLog` contains objects whose destructors throw. |

> **Note:** By convention, object destructors should not throw. If your log-entry type’s destructor does throw, consider catching exceptions or marking the destructor `noexcept`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "MemoryLogger.h"

int main() {
    MemoryLogger logger;

    // Record some memory events
    logger.recordAllocation(1024);
    logger.recordAllocation(2048);

    // Inspect the log
    std::cout << "Entries before clear: " << logger.size() << std::endl;  // e.g. prints 2

    // Clear all recorded events
    logger.clear();

    // Confirm the log is empty
    std::cout << "Entries after clear: " << logger.size() << std::endl;   // prints 0

    return 0;
}
```

### Example 2: Thread‑Safe Clearing from Multiple Threads

```cpp
#include <thread>
#include "MemoryLogger.h"

void loggingThread(MemoryLogger& logger) {
    for (int i = 0; i < 100; ++i) {
        logger.recordAllocation(i * 128);
        std::this_thread::sleep_for(std::chrono::milliseconds(5));
    }
}

void clearingThread(MemoryLogger& logger) {
    // Periodically clear the log while another thread is recording
    for (int i = 0; i < 10; ++i) {
        std::this_thread::sleep_for(std::chrono::milliseconds(30));
        logger.clear();
        std::cout << "Log cleared at iteration " << i << std::endl;
    }
}

int main() {
    MemoryLogger logger;

    std::thread writer(loggingThread, std::ref(logger));
    std::thread clearer(clearingThread, std::ref(logger));

    writer.join();
    clearer.join();

    std::cout << "Final log size: " << logger.size() << std::endl;
    return 0;
}
```

---

## Notes

- **Thread Safety:**  
  A `std::lock_guard<std::mutex>` is used to automatically lock `m_memoryLogMutex` for the duration of the method. This makes `clear()` safe to call concurrently with other methods that also lock the same mutex (e.g., logging or querying methods).

- **Performance Considerations:**  
  - Clearing a large log container may involve destroying many objects. If destructors are expensive, this operation could take noticeable time, blocking other threads that attempt to access the log.
  - If maximum throughput is critical, consider batching log entries and clearing less frequently.

- **Exception Safety:**  
  - The method provides the _strong exception guarantee_ for the container: if an exception is thrown during destruction of an element, the container may be left in a valid but unspecified state.  
  - The use of `std::lock_guard` ensures the mutex is always released, even if an exception occurs.

- **Implementation Details:**  
  ```cpp
  void clear() {
      std::lock_guard<std::mutex> lock(m_memoryLogMutex);
      m_memoryLog.clear();
  }
  ```
  - Acquires the mutex to ensure that no other thread is reading from or writing to `m_memoryLog`.
  - Calls `clear()` on the underlying container (`std::vector`, `std::deque`, or similar) to remove all entries.

---

*Document generated with attention to thread safety, exception safety, and practical usage scenarios.*

# clearWatchedRegions

```markdown
# `clearWatchedRegions`

```cpp
void clearWatchedRegions();
```

---

## Overview

`clearWatchedRegions` is a member function that removes all currently registered (or “watched”) memory regions from the internal container. After calling this method, the watcher’s list of memory regions will be empty—effectively resetting the watcher to a clean state.

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type | Description                                                  |
|------|--------------------------------------------------------------|
| void | No value is returned. The method performs an in-place clear. |

---

## Exceptions / Errors

- **No exceptions thrown** under normal circumstances.  
- Provides the **no‑throw guarantee** if the underlying container’s clear operation is `noexcept` (which it is for standard containers whose destructors are `noexcept`).
- **Undefined Behavior** if called on an object that has already been destroyed or on a null pointer.

---

## Examples

Below are two common usage scenarios for `clearWatchedRegions()`.

### Example 1: Resetting the Watcher Between Scans

```cpp
#include "MemoryWatcher.h"

int main() {
    MemoryWatcher watcher;

    // Watch two regions
    watcher.addWatchedRegion(0x1000, 4096);
    watcher.addWatchedRegion(0x2000, 2048);

    // Perform some analysis on watched regions...
    auto regionsBefore = watcher.getWatchedRegions();
    std::cout << "Watched regions before clear: " << regionsBefore.size() << "\n";

    // Clear all watched regions to start fresh
    watcher.clearWatchedRegions();

    // After clearing, the list should be empty
    auto regionsAfter = watcher.getWatchedRegions();
    std::cout << "Watched regions after clear: " << regionsAfter.size() << "\n";
    // Expected output:
    // Watched regions before clear: 2
    // Watched regions after clear: 0

    return 0;
}
```

### Example 2: Dynamic Management in a Loop

```cpp
#include "MemoryWatcher.h"

void monitorProcessMemory(MemoryWatcher& watcher, const Process& proc) {
    // Suppose each iteration we adjust which regions to watch
    watcher.clearWatchedRegions();

    // Determine new regions of interest for this iteration
    for (const auto& segment : proc.getSegments()) {
        if (segment.isReadable()) {
            watcher.addWatchedRegion(segment.startAddress(), segment.size());
        }
    }

    // Scan or analyze the newly added regions
    watcher.scan();
}

int main() {
    MemoryWatcher watcher;
    Process myProcess = Process::attachByName("ExampleApp");

    for (int iteration = 0; iteration < 5; ++iteration) {
        monitorProcessMemory(watcher, myProcess);
    }
    return 0;
}
```

---

## Notes

- **Complexity**:  
  Clearing an STL container is typically _O(n)_, where _n_ is the number of elements in the container, due to element destruction (unless optimizations apply).
- **Capacity vs. Size**:  
  After `clear()`, the container’s **size** becomes zero, but its **capacity** may remain unchanged. Use `shrink_to_fit()` on the container if you need to release held memory back to the system.
- **Thread Safety**:  
  This method is **not** inherently thread‑safe. If multiple threads may read or write watched regions concurrently, external synchronization (e.g., mutexes) is required.
- **Use Case**:  
  Commonly used when you want to reconfigure or reset the list of memory regions to watch without destroying and recreating the watcher object.
```

# consumePendingRestore

# `consumePendingRestore`

```cpp
bool consumePendingRestore(MemoryRestore& out);
```

---

## Overview

The `consumePendingRestore` method retrieves and removes the most recently queued `MemoryRestore` object from an internal pending‐restore stack. It is thread-safe and prevents data races by using a mutex to synchronize access. If there is at least one pending restore, the method pops it from the stack and writes it into the caller-supplied output parameter `out`. If no pending restores are available, the method returns `false` and leaves `out` unmodified.

---

## Parameters

| Parameter | Type                  | Description                                                                                                                                   |
|-----------|-----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| `out`     | `MemoryRestore&`      | Reference to a `MemoryRestore` object where the retrieved pending restore will be stored. Only valid if the function returns `true`.           |

---

## Return Value

| Type   | Description                                                                                                     |
|--------|-----------------------------------------------------------------------------------------------------------------|
| `bool` | - `true` if a pending restore was available, in which case `out` was updated.<br>- `false` if no pending restores were present; `out` remains unchanged. |

---

## Exceptions / Errors

- This function itself does **not** throw any exceptions.
- It may block if another thread currently holds the internal mutex.
- If the copy-assignment operator of `MemoryRestore` throws, that exception will propagate out of this function.
- No error codes or exception types are defined by this method specifically.

---

## Thread Safety

- **Safe for concurrent use**: Internally uses `std::lock_guard<std::mutex>` to serialize access to the pending-restore container (`m_pendingRestores`).
- Only one thread at a time can successfully pop from the stack; other threads will block on the mutex until it is released.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "MemoryRestoreManager.h"

int main() {
    MemoryRestoreManager manager;
    // ... elsewhere, pending restores were added:
    // manager.addPendingRestore(MemoryRestore{ /* ... */ });

    MemoryRestore nextRestore;
    if (manager.consumePendingRestore(nextRestore)) {
        // Successfully retrieved the last pending restore
        nextRestore.apply();  // Hypothetical method to perform the restore
    } else {
        // No pending restore available
        std::cout << "Nothing to restore right now.\n";
    }

    return 0;
}
```

### Example 2: Consuming Restores from a Worker Thread

```cpp
#include <thread>
#include <chrono>
#include "MemoryRestoreManager.h"

// Worker routine that continuously consumes restores.
void restoreWorker(MemoryRestoreManager& manager) {
    MemoryRestore mr;
    while (true) {
        if (manager.consumePendingRestore(mr)) {
            std::cout << "[Worker] Applying restore...\n";
            mr.apply();
        } else {
            // Sleep briefly before checking again
            std::this_thread::sleep_for(std::chrono::milliseconds(50));
        }
    }
}

int main() {
    MemoryRestoreManager manager;

    // Start worker thread
    std::thread workerThread(restoreWorker, std::ref(manager));

    // Simulate adding restores in main thread
    for (int i = 0; i < 5; ++i) {
        MemoryRestore newRestore{/* initialization */};
        manager.addPendingRestore(newRestore);
        std::this_thread::sleep_for(std::chrono::milliseconds(100));
    }

    // Let the worker run for a moment
    std::this_thread::sleep_for(std::chrono::seconds(1));
    // In a real application, you would signal the worker to stop gracefully.

    workerThread.detach();
    return 0;
}
```

---

## Notes

- **LIFO ordering**: Internally uses `m_pendingRestores.back()` and `pop_back()`, so the most recently added restore is consumed first.
- **Mutex protection**: A `std::lock_guard<std::mutex>` on `m_pendingMutex` guarantees that only one thread may inspect or modify `m_pendingRestores` at any time.
- **Output parameter semantics**:
  - If the method returns `true`, `out` holds the consumed `MemoryRestore`.
  - If the method returns `false`, `out` remains in its prior state (unchanged).
- **Performance considerations**:  
  - Lock contention may occur under heavy concurrent access; consider batching or alternative lock-free structures if this becomes a bottleneck.
  - Copying a `MemoryRestore` object (`operator=`) may incur non-trivial overhead—ensure it is reasonably lightweight or consider moving semantics if supported.
- **Graceful shutdown**: In multi-threaded scenarios, coordinate thread shutdown if blocking on `consumePendingRestore` in a loop to avoid infinite waits.

# disableCapture

## Overview
`disableCapture` deactivates the capture mechanism by restoring all memory pages that were previously modified for instrumentation. It marks capture as disabled, walks through both the active `m_memoryRestores` list and any pending restores, and uses `VirtualProtect` to revert page protections back to their original states. Finally, it clears both the active and pending restore containers to leave the system in a clean state.

## Parameters
This function takes no parameters.

## Returns
`void` – The method does not return a value.

## Exceptions / Errors
- The function itself does not throw exceptions.
- It logs an error via `geode::log::error` if any `VirtualProtect` call fails while attempting to restore a memory page. The logged message includes the result of `getLastWindowsErrorAsString()` for diagnostic purposes.
- Restoring pending entries calls `consumePendingRestore`, which may block briefly while waiting for the mutex but does not throw exceptions itself.

## Examples

### Example 1: Gracefully Stopping Capture
```cpp
// Assume CaptureManager encapsulates capture functionality.
CaptureManager captureManager;

// Capture was enabled earlier:
// captureManager.enableCapture();

captureManager.disableCapture();
// At this point, modified memory pages have been restored and 
// no further captures will occur until re-enabled.
```

### Example 2: Disabling Capture During Shutdown
```cpp
void shutdown(CaptureManager& manager) {
    // Ensure no ongoing capture operations remain
    manager.disableCapture();
    // Safe to exit or unload modules once protections are back to their originals
    cleanupResources();
}

int main() {
    CaptureManager manager;
    manager.enableCapture();
    // ... runtime instrumentation ...
    shutdown(manager);
    return 0;
}
```

## Notes
- `disableCapture` internally flips `m_captureEnabled` to `false` via `std::atomic::store`, which prevents new capture actions from being initiated while restoration is in progress.
- Restoration occurs in two phases:
  1. Iterating over `m_memoryRestores`, which contains entries currently in use.
  2. Consuming any remaining entries in `m_pendingRestores` by repeatedly calling `consumePendingRestore` until none remain.
- Each restore uses `VirtualProtect` with the stored `old` protection flags to return the page to its original state. Failures are logged but do not stop the iteration.
- After all restores are processed, both `m_memoryRestores` and `m_pendingRestores` are cleared; a mutex (`m_pendingMutex`) protects access to the pending list.
- Calling this method makes the memory state consistent again and should be done before unloading modules, shutting down instrumentation, or exiting the process to avoid leaving memory pages in an altered protection state.

# enableCapture

```markdown
## `enableCapture`

### Overview
`enableCapture` transitions the current memory-tracking context into a capture-ready state. It iterates through all registered memory regions (stored in `m_memoryRegions`), calculates every page-aligned block contained in those regions, and applies read-only protection to each physical page via `VirtualProtect`. All previous protection flags are retained in `m_memoryRestores` so that the original state can be restored later. Throughout the process, duplicate pages are skipped, and any failures to change page protection are logged for diagnostics. Once all target pages have been processed, the capture flag (`m_captureEnabled`) is set to `true`.

### Parameters
This function does not take any parameters.

### Returns
`void`  
No value is returned. The function signals completion by updating internal state (`m_captureEnabled`).

### Exceptions / Errors
- **`VirtualProtect` failures**: If the call to `VirtualProtect` fails for any page, the error is logged via `geode::log::error` with the message returned by `getLastWindowsErrorAsString()`. The function does not throw an exception; it simply records the failure and continues processing.
- **No exception safety guarantees**: If any of the OS calls fail, the function will leave `m_captureEnabled` in a consistent state but the affected pages will remain with their previous protection settings.

### Examples

#### Example 1: Preparing memory regions for snapshot capture
```cpp
// Assume MemoryTracker has been populated with regions of interest.
MemoryTracker tracker;
tracker.addRegion(reinterpret_cast<uintptr_t>(buffer), bufferSize);
tracker.enableCapture();
// Memory trackers now guard the registered regions; writes trigger protection faults.
```
This example prepares the memory tracker by locking down the relevant pages before performing read/write monitoring.

#### Example 2: Guarding heap allocations before modification
```cpp
HeapMonitor monitor;
monitor.registerRegion(heapStart, heapEnd);
monitor.enableCapture();

// Later, the monitor can catch unexpected writes by observing access violations
// and restoring page permissions using m_memoryRestores.
```
In this scenario, `enableCapture` is called after heap regions are registered to ensure no untracked write access occurs during a sensitive operation.

### Notes
- The method assumes `m_pageSize` is a power-of-two aligned page size (typically obtained from `GetSystemInfo`).
- `m_memoryRegions` is expected to be a map whose keys and values denote inclusive/exclusive memory boundaries.
- The use of `std::unordered_set<uintptr_t>` prevents redundant protection calls when multiple regions overlap the same physical page.
- All original protection flags captured in `m_memoryRestores` must eventually be reapplied (typically via a corresponding `disableCapture` or cleanup function) to avoid leaving pages permanently read-only.
- Since `VirtualProtect` only works on page-aligned addresses, rounding down `pageStart` and `pageEnd` ensures the entire region is covered without overflow.
- Logging uses `geode::log::error`, so appropriate logging initialization should be in place before calling `enableCapture`.

# getMemoryLogSize

```markdown
# `getMemoryLogSize`

```cpp
size_t getMemoryLogSize() const;
```

---

## Overview

Retrieves the current number of entries stored in the internal memory log.  
This method provides a constant-time query into the size of the underlying container (`m_memoryLog`) that holds recorded memory events or checkpoints.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Return Type | Description |
| ----------- | ----------- |
| `size_t`    | The total number of entries currently stored in the memory log. |

---

## Exceptions / Errors

This method does **not** throw any exceptions:

- It merely forwards to `m_memoryLog.size()`, which is guaranteed not to throw (it is typically marked `noexcept` in standard containers).
- There are no preconditions or runtime failure modes associated with calling this function.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include <vector>

// Hypothetical MemoryLogger class
class MemoryLogger {
public:
    struct Entry { /* ... */ };
    
    // Records an entry (implementation not shown)
    void record(const Entry& e) { m_memoryLog.push_back(e); }
    
    // Returns the number of recorded entries
    size_t getMemoryLogSize() const { return m_memoryLog.size(); }

private:
    std::vector<Entry> m_memoryLog;
};

int main() {
    MemoryLogger logger;
    logger.record(MemoryLogger::Entry{});
    logger.record(MemoryLogger::Entry{});
    
    std::cout << "Number of log entries: "
              << logger.getMemoryLogSize()
              << std::endl;  // Output: Number of log entries: 2

    return 0;
}
```

### Example 2: Conditional Flushing

```cpp
#include <iostream>

void flushToDisk();  // Hypothetical function

class MemoryLogger {
public:
    struct Entry { /* ... */ };
    void record(const Entry& e) { m_memoryLog.push_back(e); }
    size_t getMemoryLogSize() const { return m_memoryLog.size(); }
    void clear() { m_memoryLog.clear(); }

private:
    std::vector<Entry> m_memoryLog;
};

int main() {
    MemoryLogger logger;
    
    // Simulate recording many events
    for (int i = 0; i < 1000; ++i) {
        logger.record(MemoryLogger::Entry{});
    }

    // Flush if we exceed a threshold
    constexpr size_t FLUSH_THRESHOLD = 500;
    if (logger.getMemoryLogSize() > FLUSH_THRESHOLD) {
        flushToDisk();
        logger.clear();
        std::cout << "Log flushed after reaching threshold.\n";
    }

    return 0;
}
```

---

## Notes

- **Complexity**:  
  - **Time**: O(1) – constant time operation.  
  - **Space**: No additional allocations or memory overhead beyond the call stack.

- **Thread Safety**:  
  - The method itself is `const` and does not modify the internal state.  
  - **However**, if your application is multi-threaded and other threads may modify `m_memoryLog` concurrently, you must ensure proper synchronization (e.g., mutex locking or other concurrency controls) around both writes and calls to `getMemoryLogSize()`.

- **Implementation Detail**:  
  - This is a thin wrapper around the underlying container’s `size()` method (typically `std::vector<...>::size()`), exposing it as part of your class interface without allowing direct access to the container.

- **No Side Effects**:  
  - Calling `getMemoryLogSize()` does not alter the state of the logger or its log entries.  
  - Safe to call repeatedly, even in performance-sensitive code paths.

---
```

# getPageSize

# `getPageSize`

Retrieves the page size (in bytes) managed by the object. This simple accessor returns the internally stored page size value and does not modify any state.

---

## Syntax

```cpp
size_t getPageSize() const;
```

---

## Overview

The `getPageSize` member function provides read-only access to the private member variable `m_pageSize`. It is typically used in memory‐management or paging classes to query the size of a memory page (in bytes) that the object was configured to handle.

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description                    |
|:---------:|:----:|:-------------------------------|
| –         | –    | No parameters for this method. |

---

## Returns

| Return Type | Description                                |
|:-----------:|:-------------------------------------------|
| `size_t`    | The page size in bytes (value of `m_pageSize`). |

---

## Exceptions / Errors

This function is guaranteed **not** to throw exceptions:

- **No-throw guarantee**: It simply returns a stored integer value and does not perform any allocation or I/O.
- **Error conditions**: None. If `m_pageSize` was never initialized, the returned value is undefined. It is the caller’s responsibility to ensure that the owning object has been properly constructed.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>

// Assume this class has been defined somewhere:
class PageManager {
public:
    PageManager(size_t pageSize) : m_pageSize(pageSize) {}
    size_t getPageSize() const { return m_pageSize; }

private:
    size_t m_pageSize;
};

int main() {
    PageManager mgr(4096);   // Configure pages of 4 KB
    std::cout << "Page size is: "
              << mgr.getPageSize()
              << " bytes\n";
    return 0;
}
```

**Output:**
```
Page size is: 4096 bytes
```

---

### Example 2: Allocating a buffer aligned to the page size

```cpp
#include <cstdlib>    // for aligned_alloc (C11) or _aligned_malloc (Windows)
#include <iostream>

// Hypothetical memory allocator that uses getPageSize()
class AlignedAllocator {
public:
    AlignedAllocator(size_t pageSize) : m_pageSize(pageSize) {}
    size_t getPageSize() const { return m_pageSize; }

    void* allocateAlignedBuffer(size_t numPages) const {
        size_t totalSize = numPages * getPageSize();
        // C11 standard aligned_alloc (alignment must be power of two and <= sizeof(void*))
        return std::aligned_alloc(getPageSize(), totalSize);
    }

private:
    size_t m_pageSize;
};

int main() {
    AlignedAllocator allocator(4096);
    size_t pagesToAllocate = 2;
    void* buffer = allocator.allocateAlignedBuffer(pagesToAllocate);

    if (buffer) {
        std::cout << "Allocated " << pagesToAllocate 
                  << " pages (" << pagesToAllocate * allocator.getPageSize()
                  << " bytes) at address " << buffer << "\n";
        std::free(buffer);
    } else {
        std::cerr << "Allocation failed\n";
    }
    return 0;
}
```

---

## Notes

- **Inline and const-qualified**:  
  The method is typically defined inline in the class header and marked `const`, indicating that it does not modify any member data.
- **Initialization requirement**:  
  The correctness of the returned value depends on `m_pageSize` having been properly initialized (e.g., via a constructor).
- **Thread safety**:  
  As a read-only accessor, calling `getPageSize()` is thread-safe provided no other thread is concurrently modifying `m_pageSize`.
- **Performance**:  
  This accessor compiles down to a single load instruction on most platforms—minimal overhead.
- **No implicit conversions**:  
  Returns an unsigned integral type (`size_t`), typically used for sizes and indexing. Be cautious when mixing with signed types.

---

*End of documentation for `getPageSize`.*

# isCaptureEnabled

# `isCaptureEnabled`

Determines whether the capture subsystem is currently enabled. This method provides a thread‑safe, lock‑free query of the internal atomic flag that controls capture behavior.

---

## Overview

`isCaptureEnabled` is a `const` member function that returns the current state of a boolean flag (`m_captureEnabled`) stored in an `std::atomic<bool>`. It is typically used in multimedia, logging, or data‐acquisition classes to check whether capture (e.g., audio, video, or event data) is turned on before performing capture‐related operations.

---

## Signature

```cpp
bool isCaptureEnabled() const;
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | `true` if capture is currently enabled; `false` otherwise. |

---

## Exceptions / Errors

`isCaptureEnabled` is guaranteed **not** to throw any exceptions. It performs a single atomic load with `std::memory_order_relaxed` and cannot fail or block.

---

## Examples

### Example 1: Basic Usage in a Capture Controller

```cpp
#include <iostream>
#include "CaptureController.h" // hypothetical header

int main() {
    CaptureController controller;
    controller.enableCapture();  // turn on capture

    if (controller.isCaptureEnabled()) {
        std::cout << "Capture is enabled. Starting data acquisition...\n";
        controller.startCapture(); 
    } else {
        std::cout << "Capture is disabled. Nothing to do.\n";
    }

    return 0;
}
```

### Example 2: Checking Capture State in a Multithreaded Environment

```cpp
#include <thread>
#include <iostream>
#include "CaptureController.h"

void workerThread(CaptureController& controller) {
    // Poll the capture flag in a worker thread
    while (true) {
        if (controller.isCaptureEnabled()) {
            controller.grabFrame();  // safe to grab because capture is enabled
        } else {
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        }
    }
}

int main() {
    CaptureController controller;
    controller.enableCapture();

    std::thread t(workerThread, std::ref(controller));
    // Let the worker do some work, then disable capture after a while
    std::this_thread::sleep_for(std::chrono::seconds(1));
    controller.disableCapture();

    t.join();
    std::cout << "Capture has been disabled. Worker thread has stopped grabbing frames.\n";
    return 0;
}
```

---

## Notes

- **Thread Safety**:  
  The internal flag `m_captureEnabled` is an `std::atomic<bool>`. The `load(std::memory_order_relaxed)` operation is lock‐free and safe to call from multiple threads concurrently.
  
- **Memory Ordering**:  
  Using `std::memory_order_relaxed` means this check does not synchronize with other memory operations. It only guarantees that you see some state of `m_captureEnabled`, but does not enforce ordering with respect to other variables. If stronger ordering is required (e.g., you need to see data written before enabling capture), consider changing the memory order or using additional synchronization.
  
- **Performance**:  
  A relaxed atomic load incurs minimal overhead compared to a non‐atomic boolean check, making `isCaptureEnabled` suitable for high‐frequency polling loops.
  
- **Const‐Correctness**:  
  Marked `const` to indicate that it does not modify the object’s observable state.
  
---

*End of `isCaptureEnabled` documentation.*

# isInWatchedRegion

```markdown
# `isInWatchedRegion`

## Overview
`isInWatchedRegion` determines whether a given memory address falls within any of the monitored memory ranges maintained by the object. It iterates through `m_memoryRegions`, each represented as a `[start, end)` pair, and returns `true` if the provided address lies within one of these valid, non-empty regions. This is useful for tracking access to specific segments of memory for debugging, instrumentation, or protection purposes.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `addr` | `uintptr_t` | The memory address to verify. The function checks whether this address is greater than or equal to the start and strictly less than the end of any watched range. |

## Returns

| Type | Description |
|------|-------------|
| `bool` | Returns `true` if `addr` belongs to at least one valid watched memory region; otherwise, returns `false`. |

## Exceptions/Errors
This function does not throw exceptions nor reports errors. It performs a straightforward iteration over stored regions, so any issues (such as invalid regions) are silently skipped.

## Examples

### Example 1: Checking an address in a single region
```cpp
MemoryWatcher watcher;
watcher.addRegion(0x1000, 0x2000); // hypothetical helper to register a region

uintptr_t address = 0x1500;
bool isWatched = watcher.isInWatchedRegion(address); // returns true because 0x1500 is within [0x1000, 0x2000)
```

### Example 2: Skipping invalid regions
```cpp
MemoryWatcher watcher;
watcher.addRegion(0x3000, 0x4000);
watcher.addRegion(0, 0); // invalid region, ignored internally

uintptr_t address = 0x2500;
bool isWatched = watcher.isInWatchedRegion(address); // returns false; address is outside the valid region
```

## Notes
- Only regions where `start` and `end` are non-zero and `end > start` are considered; invalid entries are skipped.
- The function performs a linear scan of `m_memoryRegions`, so performance depends on the number of registered regions.
- It assumes the watched regions are represented as half-open intervals `[start, end)`.
- Thread safety depends on how `m_memoryRegions` is managed externally; the function itself does not synchronize access.

# restoreToFrame

# `restoreToFrame`

## Overview
`restoreToFrame` rewinds all memory modifications recorded after a specified frame index and restores the process memory to the exact state it had at that frame. Internally, it temporarily disables memory‐capture (if active) to avoid interference, walks the internal memory‑log in reverse order undoing writes frame by frame, truncates the log to discard all entries newer than the target frame, and finally reverts page protections and re‑enables capture if it was originally on.

---

## Parameters

| Name         | Type     | Description                                                                                      |
|--------------|----------|--------------------------------------------------------------------------------------------------|
| `targetFrame`| `size_t` | The frame index to restore to. All memory writes recorded at frames **greater** than this value will be undone. |

---

## Returns
`void`  
This method does not return a value.

---

## Exceptions / Errors
- The function does **not** throw C++ exceptions.
- Errors and warnings are surfaced via `geode::log`:
  - **`VirtualProtect` (set write)** failures when making pages writable for restoration.
  - **`VirtualProtect` (restore)** failures when reverting pages to their original protection.
  - **`VirtualQuery`** failures if page information cannot be retrieved.
  - **Access violations** or other platform exceptions during `memcpy` are caught via SEH (`__try`/`__except`) and logged.
  - **Skipped restores** when a page is not in a committed, non-guarded, read/write‑compatible state. A warning is emitted in these cases.

---

## Examples

### Example 1: Simple rollback in a game replay system
```cpp
// Suppose memoryTracker records all writes per frame for deterministic replay.
size_t currentFrame = memoryTracker.getCurrentFrame();
// Rewind the last 120 frames (or go back to frame 0 if underflow).
size_t rewindTo = (currentFrame > 120) ? currentFrame - 120 : 0;
memoryTracker.restoreToFrame(rewindTo);

// Memory is now as it was at frame 'rewindTo'; frames > rewindTo are discarded.
```

### Example 2: Restoring to a stable checkpoint before risky operations
```cpp
// Capture a checkpoint frame before performing unsafe patches.
MemoryTracker tracker;
size_t checkpoint = tracker.getCurrentFrame();  // record current stable frame

// ... perform instrumentation, risky code injection, etc. ...
// Something went wrong—roll back to the checkpoint:
tracker.restoreToFrame(checkpoint);

// Now the application memory matches the state at 'checkpoint'.
```

---

## Notes
- **Capture Suspension**  
  If `m_captureEnabled` is `true`, `restoreToFrame` calls `disableCapture()` at the start and `enableCapture()` at the end to prevent concurrent page‑protection faults from interfering with the restoration.

- **Backward Iteration & Log Truncation**  
  The internal `m_memoryLog` is walked in reverse. As soon as an entry with `entry.frame <= targetFrame` is encountered, the loop stops and all newer entries are erased—ensuring the log only contains writes up to `targetFrame`.

- **Page‑Aligned Memory Protection**  
  For each write entry, pages are rounded to `m_pageSize` boundaries. `VirtualProtect` is used to temporarily grant `PAGE_READWRITE` so that `memcpy` can safely copy the original bytes back.

- **Thread Safety**  
  A `std::lock_guard<std::mutex>` protects `m_memoryLog` during the restore/truncate phase. Page‑protection changes and `memcpy` operations are done while holding this lock.

- **Structured Exception Handling**  
  Any access violations during `memcpy` are caught via Windows SEH (`__try`/`__except`), logged, and do not abort the entire restore loop.

- **Partial Skips**  
  If a page is not committed, is guard/no‑access, or fails a `VirtualQuery`/`VirtualProtect` check, that particular write is skipped and a warning is emitted. Entries in unsuitable regions remain unchanged.

- **Performance Consideration**  
  Restoring a large number of frames can be expensive due to page‑walking and protection changes. It is best used for coarse‑grain rewinds (e.g., checkpoints or batch undos) rather than per‑frame real‑time rollbacks.

# savePendingRestore

```markdown
# `savePendingRestore`

Registers a pending memory‐protection restore request in a thread‑safe manner. This function is typically used in scenarios where you temporarily change a page’s protection attributes (e.g., for hot‑patching or code injection) and need to restore the original protection later.

---

## Overview

`savePendingRestore` pushes a record of a page’s original protection (`oldProtect`) and its base address (`pageBase`) onto an internal list (`m_pendingRestores`). A mutex (`m_pendingMutex`) ensures thread safety, so multiple threads can enqueue pending restores without data races.

---

## Function Signature

```cpp
void savePendingRestore(uintptr_t pageBase, DWORD oldProtect);
```

---

## Parameters

| Name        | Type      | Description                                                                 |
|-------------|-----------|-----------------------------------------------------------------------------|
| `pageBase`  | `uintptr_t` | The base address of the memory page whose original protection you want to restore later. |
| `oldProtect`| `DWORD`     | The original page protection flags (e.g., `PAGE_READONLY`, `PAGE_EXECUTE_READWRITE`, etc.). |

---

## Returns

| Return Type | Description                |
|-------------|----------------------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if `m_pendingRestores.push_back(...)` fails to allocate memory for a new entry.
- **Lock acquisition failures**  
  While `std::lock_guard` normally does not throw, if the underlying mutex is in an invalid state or corrupted, behavior is undefined. Make sure `m_pendingMutex` is properly initialized.

---

## Examples

### Example 1: Basic usage in a memory-patching routine

```cpp
#include <Windows.h>
#include "MemoryPatcher.h"  // hypothetical header

void patchFunction(void* targetFunc, const void* newBytes, size_t length) {
    DWORD oldProtect;
    // Step 1: Change protection to allow writes
    VirtualProtect(targetFunc, length, PAGE_EXECUTE_READWRITE, &oldProtect);

    // Step 2: Save the original protection for later restore
    MemoryPatcher::instance().savePendingRestore(
        reinterpret_cast<uintptr_t>(targetFunc), oldProtect
    );

    // Step 3: Overwrite the instructions
    std::memcpy(targetFunc, newBytes, length);
}
```

### Example 2: Deferring protection restores until shutdown

```cpp
#include "MemoryPatcher.h"
#include <vector>

// Somewhere in shutdown sequence:
void restoreAllPages() {
    MemoryPatcher& patcher = MemoryPatcher::instance();
    
    // Retrieve and clear pending list (thread-safe)
    auto pendingList = patcher.takePendingRestores();
    
    for (auto& entry : pendingList) {
        uintptr_t pageAddr   = entry.pageBase;
        DWORD     protection = entry.oldProtect;
        SIZE_T    pageSize   = 4096;  // assume 4KB pages

        // Restore original protection
        DWORD dummy;
        VirtualProtect(
            reinterpret_cast<LPVOID>(pageAddr),
            pageSize,
            protection,
            &dummy
        );
    }
}
```

---

## Notes

- **Thread Safety**  
  The internal mutex (`m_pendingMutex`) protects concurrent calls to `savePendingRestore`. Multiple threads can enqueue restore requests safely.
- **Amortized Complexity**  
  `push_back` on a `std::vector` is amortized O(1). If the vector’s capacity must grow, a reallocation (and copy/move of existing elements) may occur.
- **Ordering**  
  Entries are stored in the order in which calls occur. If restore order matters (e.g., LIFO vs. FIFO), ensure you process the pending list appropriately.
- **Platform Dependency**  
  This code assumes a Windows environment (`DWORD`, `VirtualProtect`). For cross‑platform usage, adapt protection flags and API calls.
- **Initialization**  
  Ensure `m_pendingMutex` and `m_pendingRestores` are properly constructed before any calls to `savePendingRestore`.

---

*Document generated on: 2023-XX-XX*  
*Author: Memory Management Team*
```

# writeMemoryLog

# `writeMemoryLog`

---

## Overview

The `writeMemoryLog` method records a snapshot of raw memory data at a given address and frame index into an internal log. It is typically used in scenarios such as emulation, debugging, or tracing, where you need to capture and later analyze the contents of memory at precise points in time (frames). Entries are stored in a thread‑safe manner by internally locking a mutex during insertion.

---

## Signature

```cpp
void writeMemoryLog(std::size_t frame, std::uintptr_t addr, std::vector<std::uint8_t> data);
```

---

## Parameters

| Name   | Type                          | Description                                                                                                                                          |
|--------|-------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `frame`| `std::size_t`                 | The index or identifier of the “frame” (or time‑step) at which the memory snapshot is taken. Must be non‑zero.                                        |
| `addr` | `std::uintptr_t`              | The starting memory address of the region to log. Must be non‑zero.                                                                                  |
| `data` | `std::vector<std::uint8_t>`   | The raw bytes to record, representing the memory contents at `addr`. Must contain at least one byte. Ownership of this buffer is transferred by move. |

---

## Return Type

```cpp
void
```

No value is returned. If any of the preconditions (non‑zero `frame`, non‑zero `addr`, non‑empty `data`) are not met, the call is a no-op and nothing is logged.

---

## Errors & Exceptions

- **Precondition failure**: If `frame == 0`, `addr == 0`, or `data.empty()`, the function immediately returns without logging.
- **Thread safety**: Internally locks `m_memoryLogMutex`. If the locking mechanism throws (e.g., due to an invalid mutex state), the exception propagates.
- **Memory allocation**: Insertion into the internal log (`std::vector::push_back`) may throw `std::bad_alloc` if memory allocation fails.

---

## Thread Safety

`writeMemoryLog` is **thread-safe** with respect to concurrent calls to the same instance, as it uses a `std::lock_guard<std::mutex>` around the log container (`m_memoryLog`). However, external synchronization may still be required if you combine calls with other methods that touch shared state.

---

## Examples

### Example 1: Logging a Simple Memory Block

```cpp
#include <cstdint>
#include <vector>

// Assume logger is an instance of a class that implements writeMemoryLog.
MemoryLogger logger;

void snapshotRegisters(std::uintptr_t baseAddress) {
    // Emulate reading 16 bytes from the emulated memory.
    std::vector<std::uint8_t> regData(16);
    readEmulatorMemory(baseAddress, regData.data(), regData.size());

    // Log the register block at frame 42.
    logger.writeMemoryLog(42, baseAddress, std::move(regData));
}
```

### Example 2: Multiple Frames in a Loop

```cpp
#include <cstdint>
#include <vector>
#include <thread>

// Somewhere in your application:
extern MemoryLogger logger;

// Function that continuously logs memory each frame.
void runFrameLoop() {
    constexpr std::uintptr_t spriteTableAddr = 0x8000;
    for (std::size_t frame = 1; frame <= 1000; ++frame) {
        // Simulate an update step...
        emulateOneFrame();

        // Read and log the sprite table (256 bytes) after each frame.
        std::vector<std::uint8_t> spriteData(256);
        readEmulatorMemory(spriteTableAddr, spriteData.data(), spriteData.size());

        logger.writeMemoryLog(frame, spriteTableAddr, std::move(spriteData));
    }
}

// In main():
int main() {
    std::thread t(runFrameLoop);
    // ... possibly do other things concurrently ...
    t.join();
    return 0;
}
```

---

## Notes

- **Early exit**: Invalid or “empty” calls do nothing. This guards against spurious or placeholder calls.
- **Move semantics**: The `data` vector is passed by value and then `std::move`d into the log entry. This avoids a deep copy of the buffer when logging.
- **Internal data structure**:  
  ```cpp
  struct MemoryEntry {
      std::uintptr_t addr;
      std::size_t   frame;
      std::vector<std::uint8_t> data;
  };
  ```
- **Synchronization**: The private mutex `m_memoryLogMutex` protects `m_memoryLog` from concurrent modifications. Make sure no other methods access `m_memoryLog` without holding the same mutex.
- **Performance considerations**: Frequent logging of large buffers may incur allocation and locking overhead. Consider batching or filtering frames if performance becomes an issue.

---

*Document generated by your friendly software engineer AI.*