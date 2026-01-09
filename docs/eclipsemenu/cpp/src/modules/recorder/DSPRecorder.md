# get

```markdown
# `DSPRecorder::get`

---

## Overview

Retrieves the single, global instance of the `DSPRecorder` class (singleton pattern) and ensures that it is initialized exactly once. On the very first call, the recorder’s `init()` method is invoked to perform any necessary setup (e.g., allocating buffers, opening I/O devices). Subsequent calls simply return the already-initialized instance.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | (none)      |

---

## Returns

| Type               | Description                                                      |
|--------------------|------------------------------------------------------------------|
| `DSPRecorder*`     | Pointer to the sole `DSPRecorder` instance. Guaranteed to be non-null after first call. |

---

## Exceptions / Error Handling

- **Exceptions Propagated by `init()`**  
  If `DSPRecorder::init()` throws an exception (e.g., due to allocation failure or device open error), that exception will propagate out of `get()`. In this case, the internal “initialized” flag remains `false`, and a subsequent call to `get()` will attempt initialization again.
- **Thread Safety Considerations**  
  - **C++11 and later**: Initialization of function-local `static` variables is thread-safe, so `instance` and the one-time invocation of `init()` are synchronised by the language.  
  - **Pre-C++11**: Concurrent calls to `get()` can lead to a data race on `initialized` or multiple `init()` calls. If targeting older compilers, guard with your own mutex or use a compiler-specific thread-safety mechanism.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "DSPRecorder.h"

int main() {
    // Acquire the global DSPRecorder instance
    DSPRecorder* recorder = DSPRecorder::get();

    // Start a recording session
    recorder->start();
    // ... process audio, feed DSP blocks, etc. ...
    recorder->stop();

    return 0;
}
```

### Example 2: Checking Initialization Errors

```cpp
#include <iostream>
#include "DSPRecorder.h"

int main() {
    try {
        // Attempt to get and initialize the recorder
        DSPRecorder* recorder = DSPRecorder::get();
        
        // If init() succeeded, proceed
        recorder->configure(44100, 512);  // set sample rate and buffer size
        recorder->start();
        // ... DSP processing loop ...
        recorder->stop();
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to initialize DSPRecorder: " 
                  << ex.what() << std::endl;
        return -1;
    }

    return 0;
}
```

---

## Notes

- ### Singleton Lifetime  
  The `DSPRecorder` instance is created on first use and destroyed automatically when the program terminates.
  
- ### One-Time Initialization  
  The `initialized` flag ensures `init()` is called only once. If `init()` fails (throws), the flag remains `false`, allowing retries on subsequent calls.
  
- ### Thread Safety  
  - **C++11+**: Guaranteed thread-safe initialization for function-local `static` objects.  
  - **Older Standards**: May require explicit locking around `get()` to prevent data races.
  
- ### Alternative Approaches  
  If you prefer eager initialization or more explicit control over destruction order, consider:
  - Static member initialization at namespace scope.
  - Using `std::call_once` / `std::once_flag` for the initialization step.
  
- ### Portability  
  Ensure your build environment and compiler support the thread-safe static initialization semantics if you rely on that for concurrent access.

---

*End of `DSPRecorder::get` documentation.*
```

# getData

# `DSPRecorder::getData`

## Overview

`getData` is a thread-safe accessor method that retrieves all recorded audio/sample data stored in the internal buffer (`m_data`) and then clears the buffer for the next recording session. Internally, it uses a mutex lock to ensure that no other thread can read from or write to the buffer while the data snapshot is being taken.

---

## Signature

```cpp
std::vector<float> DSPRecorder::getData();
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type           | Description                                                                                       |
|-----------------------|---------------------------------------------------------------------------------------------------|
| `std::vector<float>`  | A copy of the internal sample buffer (`m_data`) containing all recorded data up to the call time. |

---

## Exceptions / Errors

While `getData()` itself does not explicitly throw any custom exceptions, be aware of the following potential exceptions thrown by underlying STL operations:

| Exception                        | Condition                                                                                   |
|----------------------------------|---------------------------------------------------------------------------------------------|
| `std::bad_alloc`                 | If memory allocation fails during the vector copy or reallocation.                          |
| `std::system_error` *(very rare)*| If the underlying mutex system call fails (e.g., resource exhaustion).                      |

---

## Thread Safety

- **Locks** on `m_lock` (an internal `std::mutex`) using `std::lock_guard` to guarantee exclusive access to `m_data`.
- Multiple threads can safely call `getData()` simultaneously; callers will be serialized by the mutex.
- While `getData()` holds the lock, any other method that also locks `m_lock` (e.g., data producers) will block until the lock is released.

---

## Examples

### Example 1: Single-Threaded Retrieval

```cpp
#include <iostream>
#include <vector>

// Assume DSPRecorder is properly declared and implemented.
DSPRecorder recorder;

// ... some code that fills recorder internally, e.g. recorder.appendSamples(...)

int main() {
    // Retrieve the data snapshot
    std::vector<float> samples = recorder.getData();

    std::cout << "Retrieved " << samples.size() << " samples:\n";
    for (float s : samples) {
        std::cout << s << " ";
    }
    std::cout << std::endl;

    // Buffer is now cleared in recorder; you can start a fresh recording.
    return 0;
}
```

### Example 2: Producer/Consumer in a Multithreaded Context

```cpp
#include <iostream>
#include <thread>
#include <chrono>
#include "DSPRecorder.h"  // Assume this header declares the class.

DSPRecorder recorder;

// Producer thread: simulates incoming audio/sample data.
void producer() {
    for (int i = 0; i < 5; ++i) {
        std::vector<float> chunk;
        chunk.reserve(100);
        // Fill chunk with dummy data
        for (int j = 0; j < 100; ++j) {
            chunk.push_back(static_cast<float>(i * 100 + j));
        }
        recorder.appendSamples(chunk);
        std::this_thread::sleep_for(std::chrono::milliseconds(200));
    }
}

// Consumer thread: periodically grabs data from the recorder.
void consumer() {
    for (int i = 0; i < 5; ++i) {
        // Wait a bit before retrieving
        std::this_thread::sleep_for(std::chrono::milliseconds(300));

        auto data = recorder.getData();
        std::cout << "[Consumer] Retrieved " << data.size() << " samples." << std::endl;
    }
}

int main() {
    std::thread prod(producer);
    std::thread cons(consumer);

    prod.join();
    cons.join();
    return 0;
}
```

---

## Notes & Implementation Details

- **Locking Strategy**  
  ```cpp
  std::lock_guard lock(m_lock);
  ```
  Uses C++17’s Class Template Argument Deduction (CTAD) to automatically infer `std::mutex` as the template argument for `std::lock_guard`.

- **Copy vs. Move Semantics**  
  ```cpp
  auto data = m_data;   // Copy the entire buffer
  m_data.clear();       // Reset internal buffer to empty
  return data;          // RVO/move elision applies if supported
  ```
  - The code makes a full copy of `m_data`. On return, most compilers will perform Return Value Optimization (RVO) or move-elision, but a deep copy still occurs when assigning into `data`.
  - **Alternative**: If zero-copy semantics are desired and you no longer need the old buffer allocation, you might consider:
    ```cpp
    std::vector<float> data;
    {
        std::lock_guard lock(m_lock);
        data = std::move(m_data);
        m_data.clear();
    }
    return data;
    ```
    This would transfer the buffer’s contents without reallocation, though you must ensure `m_data` is left in a valid empty state.

- **Performance Considerations**  
  - Copying large buffers can be expensive. Benchmark with your typical data sizes.
  - If lock contention is high, consider batching or other concurrency strategies.

- **Exception Safety**  
  - If the copy constructor of `std::vector` throws (e.g., `std::bad_alloc`), `m_data` remains unchanged due to strong exception guarantee of the vector copy. No data is lost.

---

*End of Documentation*

# init

# `DSPRecorder::init`

## Overview
Initializes the `DSPRecorder` by creating a custom FMOD DSP unit that can intercept live audio data, record it into an internal buffer, and pause the master channel during recording. This setup is essential to capture the audio stream in real time while ensuring the master output is paused to prevent audio feedback or double playback.

## Parameters
This method takes no parameters.

## Returns
- `void`  
  No value is returned. Initialization side effects include creating the DSP and obtaining the master channel group.

## Exceptions / Errors
- FMOD calls (such as `createDSP`, `getMasterChannelGroup`, and `setPaused`) may fail and return an `FMOD_RESULT` error code. Proper error handling should be implemented where `init()` is invoked if robustness is required.
- The lambda assumes `DSPRecorder::get()` returns a valid singleton instance; if it does not, dereferencing may lead to undefined behavior.

## Examples

### Example 1: Basic Initialization
```cpp
auto recorder = DSPRecorder::get();
recorder->init();
// After init, the DSP is ready to record when `m_recording` is enabled elsewhere.
```

### Example 2: Preparing for a Recording Session
```cpp
auto recorder = DSPRecorder::get();
recorder->init();

// Later...
recorder->startRecording(); // hypothetical method that sets m_recording = true
// The DSP lambda now feeds audio into recorder->m_data while pausing the master channel.
```

## Notes
- The DSP description (`FMOD_DSP_DESCRIPTION`) sets up one input and one output buffer and installs a custom `read` callback.
- `read` copies incoming audio samples into `m_data` while holding `m_lock` to ensure thread safety with concurrent readers / writers.
- After copying, the incoming buffer is mirrored to the output buffer so the signal chain remains uninterrupted.
- The master channel group is paused on every `read` invocation to prevent audio playback while recording, which can be important to avoid feedback loops.
- Because FMOD operations are invoked directly without checking return values, this method assumes that the FMOD system is initialized and valid; defensive checks or error logging may be necessary in production code.
- The lambda captures the current state each time `read` is invoked, so ensure `DSPRecorder::get()` points to a valid instance for the lifetime of the DSP.

# lock

```markdown
# `lock`

Acquires a lock on the object’s internal mutex (`m_lock`) using RAII semantics (`std::lock_guard`),
thus protecting critical sections and ensuring thread‑safety.

---

## Signature

```cpp
void lock();
```

---

## Overview

The `lock()` member function creates a `std::lock_guard` on the private mutex `m_lock`.  
By leveraging RAII (Resource Acquisition Is Initialization), the mutex is automatically released
when the guard goes out of scope (i.e., at the end of the function).

```cpp
void MyClass::lock() {
    std::lock_guard lock(m_lock);
    // … critical section …
}
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

- **Return type:** `void`  
- **Description:** This function does not return a value. Its sole purpose is to acquire the lock
  for the duration of its scope.

---

## Exceptions / Errors

Although `std::mutex::lock()` typically blocks until the mutex is acquired, it may throw
a `std::system_error` in the event of a system-level failure. Consequently, the constructor
of `std::lock_guard` can propagate this exception:

```cpp
// May throw std::system_error if m_lock.lock() fails internally
std::lock_guard<std::mutex> lock(m_lock);
```

---

## Examples

### Example 1: Protecting internal data in a class

```cpp
#include <mutex>
#include <vector>

class ThreadSafeBuffer {
public:
    // Locks the mutex, then appends data to the buffer.
    void add(int value) {
        std::lock_guard lock(m_lock);  // lock_guard with CTAD (C++17+)
        buffer_.push_back(value);
    }

    // Locks the mutex, then clears the buffer.
    void clear() {
        std::lock_guard lock(m_lock);
        buffer_.clear();
    }

private:
    std::mutex          m_lock;
    std::vector<int>    buffer_;
};
```

### Example 2: Coordinating multiple threads

```cpp
#include <iostream>
#include <mutex>
#include <thread>

class SafeCounter {
public:
    void increment() {
        std::lock_guard lock(m_mutex);
        ++count_;
    }

    int get() const {
        // lock_guard on a const mutex requires mutable qualifier on m_mutex
        std::lock_guard lock(m_mutex);
        return count_;
    }

private:
    mutable std::mutex m_mutex;  // mutable so get() can lock it
    int                count_ = 0;
};

int main() {
    SafeCounter counter;
    auto worker = [&counter]() {
        for (int i = 0; i < 1'000'000; ++i) {
            counter.increment();
        }
    };

    std::thread t1(worker);
    std::thread t2(worker);

    t1.join();
    t2.join();

    std::cout << "Final count: " << counter.get() << "\n";
    return 0;
}
```

---

## Notes

- **RAII Management**  
  The lock is acquired in the `lock()` function and released automatically when the
  `std::lock_guard` object is destroyed (end of the scope).
- **C++17 CTAD**  
  We rely on Class Template Argument Deduction (CTAD) to avoid repeating the template
  argument in `std::lock_guard<std::mutex>`. If you must support pre‑C++17 compilers,
  write:
  ```cpp
  std::lock_guard<std::mutex> lock(m_lock);
  ```
- **Non‑recursive mutex**  
  If `m_lock` is a plain `std::mutex`, attempting to `lock()` it twice on the same thread
  will block or deadlock. Use `std::recursive_mutex` if recursive locking is required.
- **Exception Safety**  
  Since `std::lock_guard`’s constructor calls `m_lock.lock()`, any exception thrown there
  will propagate out of `lock()`. No cleanup is needed in `lock()` itself because the guard
  never acquires partial state on failure.

---
```

# lock

```markdown
# `lock`

## Signature
```cpp
void lock();
```

---

## Overview

Acquires the internal mutex (`m_lock`) using RAII via `std::lock_guard`. This method establishes a synchronization point: it blocks the calling thread until the mutex is available, holds the lock for the duration of the function call, and then releases it automatically when the function returns.  

> **Note:** Since the `std::lock_guard` is a local object, the lock is released immediately upon exit from `lock()`. If you need to hold the lock across multiple operations or method calls, consider using `std::unique_lock` or managing your own `std::lock_guard` in the caller’s scope.

---

## Parameters

This function does **not** take any parameters.

---

## Returns

- **void**: This function does not return a value.

---

## Exceptions / Errors

- **`std::system_error`**  
  Thrown if the underlying `std::mutex::lock()` operation fails (for example, due to a system limit or an invalid mutex state).

---

## Examples

### Example 1: Thread‑Safe Counter
```cpp
#include <mutex>

class ThreadSafeCounter {
public:
    void increment() {
        lock();            // Acquire lock for this critical section
        ++m_counter;
    }

    int get() const {
        // Also lock for reads to avoid data races
        std::lock_guard<std::mutex> guard(m_lock);
        return m_counter;
    }

private:
    void lock() {
        std::lock_guard lock(m_lock); // C++17 CTAD: deduces std::mutex
    }

    mutable std::mutex m_lock;
    int m_counter{0};
};
```

### Example 2: Protecting a FIFO Queue
```cpp
#include <mutex>
#include <queue>

template <typename T>
class ThreadSafeQueue {
public:
    void push(const T& value) {
        lock();
        m_queue.push(value);
    }

    bool tryPop(T& outValue) {
        lock();
        if (m_queue.empty()) {
            return false;
        }
        outValue = std::move(m_queue.front());
        m_queue.pop();
        return true;
    }

private:
    void lock() {
        std::lock_guard lock(m_lock);
    }

    std::queue<T> m_queue;
    std::mutex m_lock;
};
```

---

## Notes

- **C++17 Class Template Argument Deduction (CTAD):**  
  The examples rely on CTAD to infer `std::lock_guard<std::mutex>`. In C++11/14, you must write:
  ```cpp
  std::lock_guard<std::mutex> guard(m_lock);
  ```

- **Scope and Lifetime:**  
  The `std::lock_guard` object is local to `lock()`. As soon as `lock()` returns, its destructor unlocks `m_lock`. To hold the lock beyond that point, manage your own guard object in the calling scope or switch to `std::unique_lock`.

- **Blocking Behavior:**  
  If another thread has already acquired `m_lock`, calls to `lock()` will block until the mutex becomes available.

- **Deadlock Considerations:**  
  Avoid calling `lock()` (or any other function that locks `m_lock`) while already holding the same mutex unless you switch to a `std::recursive_mutex`.

- **Performance:**  
  `std::lock_guard` is lightweight, but frequent lock/unlock cycles can incur overhead. Batch your work inside a single locked region when possible.
```


# lock

```markdown
# `MyClass::lock()`

```cpp
// MyClass.h
class MyClass
{
public:
    // ... other members ...

    /// Acquire the internal lock.
    void lock();

private:
    std::mutex m_lock;
};
```

```cpp
// MyClass.cpp
#include "MyClass.h"
#include <mutex>

void MyClass::lock()
{
    // Use C++17 class template argument deduction (CTAD)
    // to lock m_lock and automatically release it
    // when this scope ends.
    std::lock_guard lock(m_lock);
}
```

---

## Overview

`MyClass::lock()` is a convenience method that acquires an exclusive lock on the internal mutex (`m_lock`) using an RAII‐style guard (`std::lock_guard`). Its primary purpose is to simplify thread‑safety annotations in your class’s public/member functions by centralizing the locking logic.

---

## Parameters

This function does not take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | This method does not accept parameters. |

---

## Returns

This function does **not** return a value.

| Return Type | Description               |
| ----------- | ------------------------- |
| `void`      | No return value. The lock is released when the function scope ends. |

---

## Exceptions / Error Handling

| Exception          | Condition                                                  |
| ------------------ | ---------------------------------------------------------- |
| `std::system_error`| Thrown if underlying `std::mutex::lock()` fails (rare).    |

> **Note:** Most standard library implementations do not throw from `std::mutex::lock()`, but the standard allows it if a system-level error occurs.

---

## Examples

### Example 1: Guarding a Critical Section in a Member Function

```cpp
class Counter
{
public:
    void increment()
    {
        lock();         // lock() acquires m_lock for this scope
        ++m_value;      // critical section
    }

    int value() const
    {
        lock();         // also guards reader access
        return m_value;
    }

private:
    mutable std::mutex m_lock;
    int m_value = 0;

    void lock() const
    {
        std::lock_guard lock(m_lock);
    }
};
```

### Example 2: Logging to `std::cout` Safely from Multiple Threads

```cpp
class Logger
{
public:
    void log(const std::string& message)
    {
        lock();                       // serialize console access
        std::cout << message << '\n';
    }

private:
    std::mutex m_lock;

    void lock()
    {
        std::lock_guard lock(m_lock);
    }
};
```

---

## Notes

- **Scope of the Lock**  
  Because `std::lock_guard` unlocks automatically when it goes out of scope, the mutex is released at the end of the `lock()` method. In the examples above, calling `lock()` at the beginning of a member function effectively holds the lock for the remainder of that function’s body.

- **C++17 Class Template Argument Deduction (CTAD)**  
  We rely on CTAD to avoid writing `std::lock_guard<std::mutex>`. If you need to support pre‑C++17 compilers, change the line to:
  ```cpp
  std::lock_guard<std::mutex> lock(m_lock);
  ```

- **Alternatives**  
  - If you need more flexible lock control (e.g., deferred locking, unlocking before scope exit), consider using `std::unique_lock<std::mutex>`.  
  - To return a lock-guard object to the caller (so that the lock’s lifetime spans beyond the `lock()` call), you could change the signature to:
    ```cpp
    std::lock_guard<std::mutex> lock();
    ```
    and return the guard by value.

- **Deadlock Avoidance**  
  Always acquire multiple mutexes in a consistent global order to avoid deadlock scenarios when locking more than one mutex.

---

*Document generated on: YYYY‑MM‑DD*  
```

# start

# `DSPRecorder::start`

```cpp
void DSPRecorder::start();
```

---

## Overview

The `start()` method initiates the DSP-based audio recording process. It performs the following high‑level steps:

1. **Idempotency Check**  
   If recording is already in progress (`m_recording == true`), the call returns immediately with no side effects.

2. **Attach DSP Node**  
   Adds the internal DSP (Digital Signal Processing) node to the master DSP group at channel index 0.

3. **Reset Internal Buffer**  
   Clears any previously recorded audio data from the internal buffer under a mutex lock to ensure thread safety.

4. **Begin Recording**  
   Flips the internal recording flag (`m_recording`) to `true`.

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
| :-------: | :--: | :---------: |
| —         | —    | —           |

---

## Returns

```cpp
void
```

This function does **not** return a value. Its sole purpose is to configure and begin the recording process.

---

## Exceptions / Errors

Although `start()` is designed to be simple and noexcept from a high‑level perspective, a few underlying operations may throw:

| Source                         | Exception Type      | Description |
| ------------------------------ | ------------------- | ----------- |
| `std::lock_guard<std::mutex>`  | `std::system_error` | If the underlying `std::mutex::lock()` fails (rare, e.g., on deadlock detection). |
| `m_masterGroup->addDSP(...)`   | (library‑specific)  | If the audio/DSP engine rejects the DSP node or encounters an internal error. |
| `m_data.clear()`               | `std::bad_alloc`    | If clearing the container triggers reallocation with a throwing allocator (edge case). |

> **Note:** The exact exception types from `addDSP(...)` depend on your audio engine or DSP library.

---

## Examples

### 1. Basic Recording Workflow

```cpp
#include "DSPRecorder.h"
#include "AudioEngine.h"

int main() {
    // Assume these are properly initialized elsewhere:
    std::shared_ptr<DSPGroup> masterGroup = AudioEngine::instance().getMasterGroup();
    std::shared_ptr<DSPNode>    dspNode     = std::make_shared<MyDSPFilter>();

    // Construct the recorder
    DSPRecorder recorder(masterGroup.get(), dspNode.get());

    // Start recording
    recorder.start();

    // ... produce or feed audio into the engine ...

    // Later on, stop and retrieve the recorded data
    recorder.stop();
    auto recordedSamples = recorder.getData();

    // Process or save 'recordedSamples' as needed
    saveToWav("output.wav", recordedSamples);

    return 0;
}
```

---

### 2. Thread‑Safe Start Calls

```cpp
#include <thread>
#include "DSPRecorder.h"

// Global or otherwise shared recorder
DSPRecorder recorder(masterGroupPointer, dspNodePointer);

void attemptStart() {
    // Multiple threads can call start(); only the first call has effect.
    recorder.start();
}

int main() {
    std::thread t1(attemptStart);
    std::thread t2(attemptStart);

    t1.join();
    t2.join();

    // Recording is now active exactly once, with no data races on m_data.
    // ... do work ...

    recorder.stop();
    return 0;
}
```

---

## Notes

- **Idempotency**:  
  Calling `start()` while already recording does nothing. This prevents multiple DSP attachments or accidental data resets.

- **Thread Safety**:  
  A `std::lock_guard<std::mutex>` (`m_lock`) is used around `m_data.clear()` to protect the internal buffer from concurrent access. However, `addDSP()` is invoked outside the lock, so ensure your audio engine’s DSP group is thread‑safe if `start()` may be called concurrently.

- **Buffer Management**:  
  All previously captured audio samples are discarded upon starting. If you need to preserve past data, retrieve it before calling `start()` again.

- **DSP Group Lifetime**:  
  The pointer/reference to `m_masterGroup` must remain valid for the entire recording session. Detaching or destroying the group while recording may lead to undefined behavior.

- **Error Handling**:  
  Wrap calls to `start()` in try/catch blocks if you need to recover from or log DSP‑engine errors.

- **Customization**:  
  By default, the DSP node is inserted at channel index 0. If you require a different routing or priority, adjust the index passed to `m_masterGroup->addDSP(...)`.

---

_End of `DSPRecorder::start` documentation._

# stop

```markdown
# `DSPRecorder::stop`

Stops an ongoing DSP‐based recording session. This method safely tears down the internal DSP chain, marks the recorder as idle, and ensures the master channel group is unpaused so audio playback can continue.

---

## C++ Prototype

```cpp
void DSPRecorder::stop();
```

---

## Overview

When you no longer need to record audio, call `stop()` to:

1. Remove the recording DSP from the master group.
2. Atomically flip the internal recording flag off.
3. Resume the master group (unpause it) so normal audio output continues.

If recording was not in progress, this call returns immediately without side effects.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

```cpp
void
```

This method does not return a value.

---

## Exceptions / Errors

`DSPRecorder::stop()` is designed not to throw exceptions in normal usage. Internally, it uses:

- **`std::lock_guard<std::mutex>`** to synchronize access to shared state.
- Calls into the audio‐middleware (e.g. FMOD or similar) to remove DSP nodes and unpause the master group.

**Errors from the underlying audio system** (e.g. failure to remove the DSP or to set pause state) are assumed to be logged or handled internally by that system’s API. No exceptions propagate from `stop()` itself.

---

## Examples

### Example 1: Basic Start/Stop Workflow

```cpp
#include "DSPRecorder.h"

// Assume masterGroup is a valid pointer to your audio engine’s master channel group.
FMOD::ChannelGroup* masterGroup = /* ... */;

// Create and start recording.
DSPRecorder recorder(masterGroup);
recorder.start();

// ... audio is being recorded to disk or memory ...

// Stop recording when done.
recorder.stop();
```

### Example 2: Thread‑Safe Stop from Another Thread

```cpp
#include <thread>
#include <chrono>
#include "DSPRecorder.h"

int main()
{
    FMOD::ChannelGroup* masterGroup = /* ... */;
    DSPRecorder recorder(masterGroup);

    recorder.start();
    std::cout << "Recording for 5 seconds...\n";

    // Spawn a worker thread to stop recording after a delay.
    std::thread stopper([&recorder]() {
        std::this_thread::sleep_for(std::chrono::seconds(5));
        recorder.stop();  // Thread‑safe call
        std::cout << "Recording stopped from worker thread.\n";
    });

    // Meanwhile, main thread can continue other work.
    stopper.join();
    return 0;
}
```

---

## Notes

- **Idempotent**: Calling `stop()` when no recording is active has no effect.
- **Thread Safety**: A `std::lock_guard<std::mutex>` (`m_lock`) protects internal state changes, making `stop()` safe to invoke concurrently with other recorder operations.
- **Audio Engine Integration**:
  - `m_masterGroup->removeDSP(m_dsp)` detaches the DSP chain used for capturing.
  - `m_masterGroup->setPaused(false)` ensures normal audio processing resumes.
- **State Transition**: After `stop()` completes:
  - `m_recording` is guaranteed to be `false`.
  - The DSP is no longer on the audio path.
  - The master group is unpaused.

---

*End of `DSPRecorder::stop` documentation.*
```

# tryUnpause

# `DSPRecorder::tryUnpause`

---

## Overview

`tryUnpause` is a utility method of the `DSPRecorder` class that checks whether the specified playback time has reached (or surpassed) the total recorded audio duration. Once the provided `time` (in seconds) is greater than or equal to the recorded audio length, it unpauses the FMOD master channel group associated with this recorder. This mechanism is commonly used to resume playback automatically when recording or processing has completed.

---

## Declaration

```cpp
// Attempt to unpause the master channel group once the given time
// exceeds the length of the recorded audio buffer.
void DSPRecorder::tryUnpause(float time) const;
```

---

## Parameters

| Name  | Type   | Description                                                                                   |
|:------|:-------|:----------------------------------------------------------------------------------------------|
| `time` | `float` | The current playback or application time in seconds. If `time` ≥ recorded audio duration, unpause occurs. |

---

## Returns

```cpp
void
```

This method does not return a value. Its sole side‐effect is potentially unpausing the FMOD master channel group.

---

## Exceptions / Errors

`tryUnpause` does not explicitly throw C++ exceptions. However, be aware of the following potential error conditions:

| Condition                                             | Effect / Consideration                                 |
|:------------------------------------------------------|:--------------------------------------------------------|
| FMOD system pointer retrieval failure                 | If `eclipse::utils::get<FMODAudioEngine>()` is invalid or `m_system` is null, calling FMOD functions may lead to a crash. |
| FMOD `getSoftwareFormat` error return value (ignored) | The return code from `getSoftwareFormat` is not checked; an FMOD error could go unnoticed. |
| Null or invalid `m_masterGroup`                       | Invoking `setPaused(false)` on a null pointer results in undefined behavior. |

**Recommendation:** Validate pointers (`m_system`, `m_masterGroup`) and handle FMOD return codes in production code if robustness is required.

---

## Examples

### Example 1: Unpausing at End of Recording

```cpp
// Suppose we record audio for 10 seconds, then want to resume playback
// automatically once recording ends.
DSPRecorder recorder;
// ... after starting recording, periodically call:
float elapsedSeconds = getAppTime(); // your own time‐tracking function
recorder.tryUnpause(elapsedSeconds);

// Once elapsedSeconds >= recorded duration, the master group will be unpaused.
```

### Example 2: Game Update Loop Integration

```cpp
// In a game engine's update() function:
void GameScene::update(float deltaTime) {
    static float totalTime = 0.0f;
    totalTime += deltaTime;

    // recorder is a member variable:
    recorder.tryUnpause(totalTime);

    // Potentially perform other per-frame logic...
}
```

---

## Notes

- **Implementation Details**  
  1. **FMOD System Retrieval**  
     The method calls `eclipse::utils::get<FMODAudioEngine>()->m_system` to acquire the FMOD system instance.  
  2. **Format Query**  
     It invokes `system->getSoftwareFormat(&sampleRate, nullptr, &channels)` to determine the current software mixer sample rate and channel count.  
  3. **Duration Calculation**  
     Recorded data length in seconds is computed as:  
     ```cpp
     float songTime = static_cast<float>(m_data.size())
                    / (static_cast<float>(sampleRate) * static_cast<float>(channels));
     ```
  4. **Unpause Logic**  
     If the caller-supplied `time` meets or exceeds `songTime`, it calls `m_masterGroup->setPaused(false)` to resume audio.

- **Thread Safety**  
  Ensure that calls to this method are synchronized with any other thread that may modify `m_data` or FMOD objects.

- **Performance Considerations**  
  - Repeated calls to `getSoftwareFormat` on every frame may incur a small overhead. Cache sample rate and channel count if they remain constant.  
  - Avoid calling `tryUnpause` faster than necessary; guard it with your own timer logic if high-frequency updates are in place.

- **Const-Correctness**  
  The method is marked `const` since it does not modify the recorder’s internal state (`m_data`)—only the FMOD master group’s pause state.

---

*End of `tryUnpause` documentation.*