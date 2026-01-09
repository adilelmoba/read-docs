# VMTHooker

# `VMTHooker` Constructor Documentation

## Overview

`VMTHooker` is a lightweight helper used for installing a virtual method table (VMT) hook on a class member function. During construction, it locates the target VMT entry, stores the original function pointer, and patches the entry with a detour trampoline that routes calls through the hook stack managed by the hooker’s traits. On Android, it directly writes to the VMT entry after temporarily changing memory protections; on other platforms, it delegates the operation to a `Patch` object.

This constructor forms the foundation of a VMT hook by setting up the trampoline entry referred to by `Traits::trampoline<VMTHooker>` and storing the original function for future restoration. It does **not** add any hooks itself—hook registration and lifecycle management happen through the surrounding `Hook` infrastructure (`addHook`, `removeHook`, etc.).

---

## Signature

```cpp
VMTHooker()
```

### Parameters

This constructor does not take any parameters. Its behavior depends entirely on the template traits (`Traits`) and compile-time configuration macros such as `GEODE_IS_ANDROID`.

---

## Behavior Details

1. **VMT Resolution**  
   - Computes the offset of the virtual method within the target class (`TargetType`) using `geode::addresser::getVirtualOffset(F)`.
   - Constructs a temporary instance of `TargetType` to read the VM table pointer and locate the VMT entry to hook.

2. **Original Function Storage**  
   - Reads the current function pointer stored at the resolved VMT entry and stores it in `m_original` for later restoration.

3. **Platform-specific Patching**
   - **Android (`GEODE_IS_ANDROID` defined):**  
     - Aligns the entry’s address to the system page boundary (`sysconf(_SC_PAGESIZE)`) and temporarily sets the page to read/write using `mprotect`.
     - Copies the trampoline bytes (`Traits::template trampoline<VMTHooker>`) into the VMT entry.
     - Restores the page’s protection back to read-only.
     - Stores the raw entry pointer in `m_vmt_address` for later `updatePatch()` calls.
     
   - **Non-Android (default):**  
     - Calls `geode::Mod::get()->patch(...)` to create a `Patch` object for the entry.
     - Logs an error if patch creation fails; otherwise stores the patch handle in `m_patch`.
     - Immediately calls `updatePatch()` to sync the new trampoline bytes.

---

## Return Value

`VMTHooker` is a constructor and therefore does not return a value.

---

## Errors & Exceptions

- **Android:**  
  - If `mprotect` fails (e.g., because the VMT page is not writable or due to insufficient privileges), the constructor logs an error via `geode::log::error(...)` and returns. In this failure case, the VMT entry remains unmodified and no trampoline is installed.
  - Error message includes the offending address and the stringified `errno`.

- **Non-Android:**  
  - If `geode::Mod::get()->patch(...)` fails, an error is logged with the `Result`’s `unwrapErr()` contents, and no patch handle is created.
  - Failure to create the patch means the trampoline cannot be applied until the issue is resolved; `updatePatch()` will generally be a no-op if `m_patch` is null.

This constructor does not throw C++ exceptions; it handles all failures via logging and early returns.

---

## Examples

### Example 1: Hooking a Virtual Function on Android

```cpp
struct MyClass {
    virtual int compute(int value) {
        return value * 2;
    }
};

int detour_compute(MyClass* self, int value) {
    int original = self->compute(value);
    return original + 10;
}

struct MyHookTraits {
    using FunctionPointerType = int(*)(MyClass*, int);
    template <typename HookType>
    static constexpr FunctionPointerType trampoline() {
        // … implementation that eventually calls the detour stack …
    }
};

void setupHook() {
    // Construct the hooker; it immediately patches the VMT entry.
    VMTHooker<MyClass, decltype(&MyClass::compute), MyHookTraits> hooker;
    // Later calls to updatePatch() will enable/disable hooks as needed
}
```

### Example 2: Hook Initialization on Desktop Platforms

```cpp
struct AnotherClass {
    virtual void render() {
        // original rendering
    }
};

void detour_render(AnotherClass* self) {
    // custom overlay
    self->render();
}

void installHook() {
    // The constructor patches the entry via a Patch object.
    VMTHooker<AnotherClass, decltype(&AnotherClass::render), DesktopTraits> hooker;

    // add hooks using hooker.addHook(detour_render);
    // call hooker.updatePatch() to enable the detour after hook registration.
}
```

*Note: Actual detour implementation depends on your `Traits` specialization that provides the trampoline logic and hook management.*

---

## Notes & Implementation Considerations

- **Traits Dependency:**  
  `VMTHooker` relies heavily on the `Traits` template parameter for function pointer types, trampoline bytes, and hook bookkeeping. Ensure the traits are correctly defined for the target function signature.

- **Hook Lifecycle:**  
  After constructing `VMTHooker`, you must register hook callbacks (typically via `addHook()`) before calling `updatePatch()` to write the trampoline bytes to memory.

- **Memory Protection Handling (Android):**  
  The constructor only temporarily enables write permission on the target page using `mprotect`. This makes the patching window as short as possible, minimizing the risk of race conditions or security violations.

- **Patch Object (Non-Android):**  
  The `geode::Mod::get()->patch(...)` call returns a `Patch` object managed internally by the engine. This means the destructor of `VMTHooker` should clean up or revert the patch (`updatePatch()` handles enabling/disabling based on available hooks).

- **Thread Safety:**  
  The constructor is not thread-safe. Concurrent instantiations targeting the same VMT entry should be synchronized externally.

- **No Hooks Registered Yet:**  
  `VMTHooker` itself does not modify the hook state; it only prepares the trampoline. Actual hooking operations (adding/removing callbacks) are performed through the hook manager that owns this hooker.

- **Performance Consideration:**  
  Avoid repeatedly reconstructing `VMTHooker` for the same method if you plan to swap hooks frequently. Instead, construct once and use `updatePatch()` to toggle the hook state safely.

---

# addHook

# `addHook`

---

## Overview

`addHook` registers a new hook callback with the hooker and ensures the underlying detour/patch state reflects the updated hook list. The method prevents duplicate registrations, appends the new hook to the internal `m_hooks` container, and then delegates to `updatePatch` so the detour or trampoline is enabled if any hooks are active (or disabled when none remain). This keeps the low-level patch in sync with the higher-level hook management.

---

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `hook` | `HookFunc` | The hook callback (detour/trampoline) to register. This callable represents the function that should be invoked instead of or in addition to the original target. Duplicate hooks (based on pointer equality) are ignored to avoid redundant registrations. |

---

## Returns

`void`

This function does not return a value. All necessary state changes (such as enabling patches) are handled internally.

---

## Exceptions / Errors

- The method itself does not throw C++ exceptions.
- It relies on `updatePatch()` to handle any errors related to applying or removing the underlying patch. Those errors (such as `mprotect` failures on Android or patch enable/disable failures on other platforms) are documented within `updatePatch` and are not propagated here.

---

## Examples

### Example 1: Registering a hook for method detouring

```cpp
class MyClass {
public:
    virtual int process(int value) { return value * 2; }
};

int processDetour(MyClass* self, int value) {
    int original = self->process(value);
    return original + 10;
}

// Assume HookFunc is defined as:
// using HookFunc = int (*)(MyClass*, int);

auto hooker = std::make_shared<VMTHook<MyClass>>(
    nullptr,
    &MyClass::process,
    &processDetour
);

// Register the detour hook and automatically update the patch.
hooker->addHook(&processDetour);
```

### Example 2: Managing a collection of custom hook callbacks

```cpp
struct CustomHooker {
    std::vector<HookFunc> m_hooks;

    void addHook(HookFunc hook) {
        if (std::find(m_hooks.begin(), m_hooks.end(), hook) != m_hooks.end())
            return;
        m_hooks.push_back(hook);
        updatePatch();
    }

    void updatePatch(); // manages enabling/disabling patch depending on m_hooks
};

CustomHooker hooker;

// Register two distinct hooks; duplicates are ignored.
hooker.addHook(&hookA);
hooker.addHook(&hookB);
hooker.addHook(&hookA); // no effect, already registered
```

---

## Notes

- **Duplicate Prevention:** The method uses `std::find` to skip adding the same hook twice, so each unique `HookFunc` only affects the patch state once.
- **Patch Synchronization:** After modifying the hook list, `addHook` immediately calls `updatePatch()` to ensure the trampoline/detour is enabled when there is at least one hook registered.
- **Thread Safety:** `addHook` is not inherently thread-safe. If multiple threads may add/remove hooks concurrently, external synchronization (e.g., mutex) should be used.
- **Hook Lifecycle:** Hooks should be registered/removed via `addHook`/`removeHook` before relying on `updatePatch`, since `updatePatch` alone does not manage hook instances.
- **Performance:** Avoid frequent calls to `addHook` in tight loops; batch registrations when possible to minimize repeated patch updates (especially relevant on platforms where `updatePatch` performs expensive operations like `mprotect`).

# callOriginal

# `callOriginal`

> **Signature**  
> ```cpp
> Traits::ReturnType callOriginal(Traits::ClassType* instance, Args... args);
> ```

---

## Overview

`callOriginal` is a helper method in a hooking/trampoline utility that dispatches a call to the _original_ (i.e., unhooked) implementation of a member function.  It stores a function pointer (or callable) in `m_original` and, when invoked, forwards the provided instance and arguments straight through to that original function, returning whatever the original function returns.

---

## Template Parameters

| Name      | Description                                                 |
|-----------|-------------------------------------------------------------|
| `Args...` | Parameter pack representing the argument types of the wrapped member function. |

---

## Parameters

| Name         | Type                                    | Description                                                                        |
|--------------|-----------------------------------------|------------------------------------------------------------------------------------|
| `instance`   | `Traits::ClassType*`                   | Pointer to the instance on which to invoke the original member function.           |
| `args...`    | `Args` (variadic template parameters)   | Zero or more arguments to forward to the original member function.                 |

- **`Traits::ClassType`** must correspond to the class type whose member function is being hooked.
- **`Traits::ReturnType`** must match the return type of the original member function.

---

## Return Value

| Type                      | Description                                                             |
|---------------------------|-------------------------------------------------------------------------|
| `Traits::ReturnType`      | The value returned by the original member function.                     |

---

## Exceptions / Error Conditions

- **Undefined Behavior**: If `m_original` has not been initialized (i.e., it is a null or invalid function pointer), calling `callOriginal` results in undefined behavior (likely a crash).
- **Exception Propagation**: Any exceptions thrown by the original member function will propagate through `callOriginal` unchanged.
- **Type Mismatch**: At compile time, `Traits` must correctly define `ClassType` and `ReturnType` to match the signature of the original function; otherwise, you will encounter template instantiation or caller/callee mismatch errors.

---

## Examples

### Example 1: Basic Hooking of a Member Function

```cpp
#include <iostream>

// Example class with a method we want to hook.
class MyClass {
public:
    int foo(int x, int y) {
        std::cout << "Original foo: " << x << ", " << y << "\n";
        return x + y;
    }
};

// Traits definition for hooking MyClass::foo.
struct FooHookTraits {
    using ClassType  = MyClass;
    using ReturnType = int;
    using Args       = std::tuple<int, int>;
};

// Hook wrapper (simplified).
template<typename Traits, typename... Args>
class HookWrapper {
public:
    using OriginalFn = Traits::ReturnType(*)(Traits::ClassType*, Args...);

    HookWrapper(OriginalFn orig)
        : m_original(orig) {}

    // Our callOriginal method
    Traits::ReturnType callOriginal(Traits::ClassType* instance, Args... args) {
        return m_original(instance, args...);
    }

    // Hooked version of foo
    Traits::ReturnType hookedMethod(Traits::ClassType* instance, Args... args) {
        std::cout << "[Hook] Before calling original foo\n";
        auto result = callOriginal(instance, args...);
        std::cout << "[Hook] After calling original foo, result = " << result << "\n";
        return result;
    }

private:
    OriginalFn m_original;
};

int main() {
    MyClass obj;

    // Simulate retrieving pointer to original method
    auto originalFooPtr = &MyClass::foo;

    // Set up the hook
    HookWrapper<FooHookTraits, int, int> hook(originalFooPtr);

    // Call through the hook
    int sum = hook.hookedMethod(&obj, 3, 4);
    std::cout << "Sum returned to caller: " << sum << "\n";
    return 0;
}
```

### Example 2: Forwarding Arbitrary Arguments

Suppose you have a more generic hooking interface that can wrap methods with different signatures:

```cpp
#include <string>
#include <iostream>

class Logger {
public:
    std::string format(const std::string& tag, double value, bool verbose) {
        if (verbose) {
            return "[" + tag + "]: " + std::to_string(value);
        }
        return std::to_string(value);
    }
};

struct LoggerTraits {
    using ClassType  = Logger;
    using ReturnType = std::string;
};

template<typename Traits, typename... Args>
class GenericHook {
public:
    using OriginalFn = Traits::ReturnType(*)(Traits::ClassType*, Args...);

    GenericHook(OriginalFn orig)
        : m_original(orig) {}

    Traits::ReturnType callOriginal(Traits::ClassType* instance, Args... args) {
        return m_original(instance, args...);
    }

    Traits::ReturnType hooked(Traits::ClassType* instance, Args... args) {
        std::cout << "[Hook] Tag = " << std::get<0>(std::forward_as_tuple(args...))
                  << ", Verbose = " << std::get<2>(std::forward_as_tuple(args...)) << "\n";
        return callOriginal(instance, std::forward<Args>(args)...);
    }

private:
    OriginalFn m_original;
};

int main() {
    Logger logger;

    // Pointer to original member function
    auto originalFormat = &Logger::format;

    GenericHook<LoggerTraits, const std::string&, double, bool> hook(originalFormat);

    std::string out = hook.hooked(&logger, "Value", 3.1415, true);
    std::cout << "Formatted string: " << out << "\n";
    return 0;
}
```

---

## Notes & Implementation Details

- **Perfect Forwarding**: In more advanced scenarios, you may want to use `std::forward<Args>(args)...` instead of plain `args...` to preserve lvalues/rvalues.
- **Storage of `m_original`**: Ensure that `m_original` is initialized exactly once (e.g., at hook installation) and points to a valid function or trampoline stub.
- **Thread Safety**: If your hooking infrastructure is used in a multithreaded environment, synchronize access to `m_original` and the hook installation/removal routines.
- **Exception Guarantees**: `callOriginal` offers a *no‑throw guarantee* only if the original function is `noexcept`; otherwise, it will propagate exceptions from the underlying implementation.
- **Performance Considerations**: This layer of indirection (calling through a stored function pointer) may prevent inlining by the compiler. Measure the overhead if you are performance‑sensitive.

---

*Document generated by an expert software engineer to aid in understanding and correctly using `callOriginal` in a hooking or trampoline context.*

# invoke

# `invoke`

```cpp
Traits::ReturnType invoke(TargetType* instance, Args... args);
```

---

## Overview

`invoke` is the core dispatch function of a hook‐chaining mechanism. It walks through a list of registered hook callbacks in turn and, once all hooks have been executed, falls back to the original (unhooked) member function via `callOriginal`. On each call, an internal counter (`m_callCount`) is advanced so that hooks run in a well‐defined order and the original implementation is called exactly once at the end of the chain.

---

## Template Parameters

| Parameter    | Description                                                                                                           |
|:-------------|:----------------------------------------------------------------------------------------------------------------------|
| `Traits`     | A traits structure defining:<br/>• `Traits::ClassType`: the target class type.<br/>• `Traits::ReturnType`: the return type. |
| `TargetType` | The “raw” function pointer type or trampoline type for the hooked member function (typically deduced by your hook framework). |
| `Args`       | A parameter pack matching the signature of the original member function.                                              |

---

## Parameters

| Name       | Type          | Description                                                                                                               |
|:-----------|:--------------|:--------------------------------------------------------------------------------------------------------------------------|
| `instance` | `TargetType*` | Pointer to the object instance on which the hook/original function should operate. Internally reinterpreted to `Traits::ClassType*`. |
| `args...`  | `Args...`     | Variadic arguments that exactly match the signature of the original member function.                                      |

---

## Returns

**Type:** `Traits::ReturnType`  
**Description:**  
Returns the value produced by the current hook callback. After all registered hooks have been executed, `invoke` calls into the original member function (via `callOriginal`) and returns its result. If `Traits::ReturnType` is `void`, nothing is returned.

---

## Exceptions / Error Handling

- **Exceptions from hooks or original function**  
  Any exception thrown by a hook callback in `m_hooks` or by the original function pointer (`m_original`) will propagate through `invoke` to the caller.
- **Undefined behavior**  
  - If `m_hooks` or `m_original` is not properly initialized (e.g. null or invalid pointers), calling `invoke` may crash or invoke invalid code.  
  - Concurrent modification of the hook list (`m_hooks`) or concurrent calls to `invoke` without synchronization can corrupt the internal call counter (`m_callCount`) or lead to race conditions.  
  - Passing an invalid or dangling `instance` pointer (or mismatched pointer type) results in undefined behavior.

---

## Examples

### Example 1: Chaining Multiple Hooks for a Graphics Function

```cpp
struct Renderer {
    void drawMesh(int meshId, float opacity);
};

struct DrawMeshTraits {
    using ClassType  = Renderer;
    using ReturnType = void;
};

using DrawMeshHook = Detour<DrawMeshTraits, &Renderer::drawMesh>;

// Retrieve the singleton hook manager for Renderer::drawMesh
auto& drawMeshHook = DrawMeshHook::instance();

// Hook #1: Log before drawing
drawMeshHook.addHook([](auto& proxy, Renderer* self, int meshId, float opacity) {
    std::cout << "[Hook1] Drawing mesh #" << meshId
              << " with opacity=" << opacity << '\n';
    // Continue to next hook or original
    return proxy.invoke(self, meshId, opacity);
});

// Hook #2: Time the draw call
drawMeshHook.addHook([](auto& proxy, Renderer* self, int meshId, float opacity) {
    Timer timer;
    proxy.invoke(self, meshId, opacity);
    std::cout << "[Hook2] drawMesh took " << timer.elapsedMilliseconds()
              << " ms\n";
});

// When Renderer::drawMesh is called, the call chain is:
//   Hook1 → Hook2 → original Renderer::drawMesh
```

---

### Example 2: Adding Retry Logic around a Network Send Method

```cpp
class NetworkClient {
public:
    int sendData(const std::string& payload);
};

struct SendDataTraits {
    using ClassType  = NetworkClient;
    using ReturnType = int;
};

using SendDataHook = Detour<SendDataTraits, &NetworkClient::sendData>;

// Singleton hook manager
auto& sendDataHook = SendDataHook::instance();

// Hook: automatically retry on failure
sendDataHook.addHook([](auto& proxy, NetworkClient* client, const std::string& payload) {
    constexpr int kMaxRetries = 3;
    for (int attempt = 1; attempt <= kMaxRetries; ++attempt) {
        try {
            // Invoke next hook or original sendData
            return proxy.invoke(client, payload);
        } catch (const std::exception& ex) {
            std::cerr << "[Hook] sendData attempt " << attempt
                      << " failed: " << ex.what() << '\n';
            if (attempt == kMaxRetries) {
                throw;  // Re‑throw after last attempt
            }
            // Optionally add back‑off or delay here
        }
    }
    return -1; // Unreachable, silences compiler warnings
});
```

---

## Notes

- **Call Counter Reset**  
  The internal `m_callCount` must be reset (usually to `0`) at the start of each hook chain invocation. This reset is typically performed by the detour/trampoline stub before calling `invoke`.
- **Execution Order**  
  Hooks execute in the exact order they were added. When the last hook finishes, the next `invoke` call dispatches to the original member function via `callOriginal`.
- **Performance**  
  The overhead is minimal (an indirect call per hook + one to the original). However, on very hot code paths, keep the number of hooks small and the hook bodies efficient.
- **Thread Safety**  
  - **Invocation:** Concurrent calls to `invoke` without proper synchronization may corrupt `m_callCount` or cause interleaved hook execution.  
  - **Registration:** Protect calls to `addHook`/`removeHook` if hooks may be added or removed at runtime from multiple threads.
- **Perfect Forwarding**  
  This signature captures `Args...` by value. If you need to preserve lvalue/rvalue categories or avoid unnecessary copies, consider changing the declaration to `Args&&...` with `std::forward<Args>(args)...` in the calls.
- **Type Safety**  
  The `reinterpret_cast` from `TargetType*` to `Traits::ClassType*` must match the actual layout of your class pointer. A mismatch can lead to undefined behavior.

---

*End of `invoke` documentation.*

# removeHook

# `removeHook`

## Overview
`removeHook` is a utility that unregisters a previously registered hook callback and updates the underlying detour/patch state accordingly. It searches the internal hook list (`m_hooks`) for the supplied hook function and removes all occurrences. After the list has been pruned, it calls `updatePatch()` to either restore the original target implementation (if no hooks remain) or keep the detour active (if other hooks are still registered).

This method is typically used in hook management utilities (e.g., VMT hookers or custom patch wrappers) when a specific hook handler needs to be revoked without tearing down the entire patch infrastructure.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `hook` | `HookFunc` | The hook function pointer that should be removed from the internal hook registry. All matching entries are erased, so repeated registrations of the same hook are fully removed in one call. |

> **Note:** `HookFunc` is assumed to be the callback signature that was originally provided to the hooker/patching system (usually a function pointer or callable object compatible with the hooking mechanism).

## Returns
```cpp
void
```
This function does not return a value. It performs the removal and patch update side effects internally.

## Exceptions / Errors
- `removeHook` itself does not throw exceptions.
- Any failure to update the patch state (for example, due to `mprotect` failures on Android or patch application failures on other platforms) is handled within `updatePatch()` and logged appropriately. Check its documentation for platform-specific concerns.

## Examples

### Example 1: Removing a VMT hook on Android
```cpp
auto hooker = geode::make_shared<VMTHook<MyClass>>(
    nullptr,
    &MyClass::foo,
    &myFooDetour
);

// Register the hook
hooker->addHook();
hooker->updatePatch();

// Later: unregister the detour
hooker->removeHook();
// `updatePatch()` is called internally, restoring the original VMT entry if no other hooks remain.
```

### Example 2: Detaching a hook from a custom patch wrapper
```cpp
struct PatchWrapper {
    std::unique_ptr<Patch> m_patch;
    std::vector<HookFunc> m_hooks;

    void addHook(HookFunc hook) {
        m_hooks.push_back(hook);
        updatePatch();
    }

    void removeHook(HookFunc hook) {
        m_hooks.erase(std::remove(m_hooks.begin(), m_hooks.end(), hook), m_hooks.end());
        updatePatch();
    }

    void updatePatch() {
        if (!m_patch) return;
        if (m_hooks.empty()) {
            (void)m_patch->disable();
        } else {
            (void)m_patch->enable();
        }
    }
};

auto wrapper = PatchWrapper{ std::make_unique<Patch>(detourAddr, detourBytes.data(), detourBytes.size()), {} };

wrapper.addHook(myDetour);
wrapper.removeHook(myDetour); // Safely disables the patch if no other hooks remain
```

## Notes
- The internal hook storage allows duplicate entries; `removeHook` wipes all matching references to ensure that the hook is no longer applied.
- Since `removeHook` always invokes `updatePatch()`, there is an implicit `mprotect`/patch enable/disable operation after each removal call. To minimize expensive protection changes, batch additions/removals when possible.
- The method does not guard against concurrent modifications. If hooks might be managed from multiple threads, synchronize externally (e.g., with a mutex) to avoid data races and inconsistent states.
- After calling `removeHook`, the caller can rely on the hook list reflecting the current active detours and on `updatePatch()` having synchronized the low-level patch accordingly.

# toggleHook

```markdown
# `toggleHook`

## Overview

`toggleHook` is a utility method that centralizes hook registration and unregistration logic behind a single call. It accepts a hook (a detour/trampoline callback) and a boolean flag indicating whether the hook should be enabled or disabled. When `enable` is `true`, the hook is added via [`addHook`](#addhook); when `false`, it is removed via [`removeHook`](#removehook). This pattern is useful when the decision to register or unregister a hook is made dynamically (e.g., toggling a feature or reacting to runtime conditions) without duplicating conditional logic.

## Parameters

| Name    | Type      | Description |
|--------|-----------|-------------|
| `hook`  | `HookFunc` | The hook callback/detour to register or unregister. The exact signature depends on the surrounding hook manager implementation. |
| `enable` | `bool`     | If `true`, `toggleHook` registers the hook via [`addHook`](#addhook); if `false`, it unregisters the hook via [`removeHook`](#removehook). |

## Returns

```cpp
void
```

This method performs the requested side effect and does not return a value.

## Exceptions / Errors

- `toggleHook` itself does not throw C++ exceptions.
- Any errors related to applying or removing the actual detour/patch (e.g., `mprotect` failures, patch application errors) are handled within `addHook`, `removeHook`, or their shared helper [`updatePatch`](#updatepatch).
- Duplicate hook registrations are safely ignored by `addHook`, and missing hooks do not cause errors when calling `removeHook`.

## Examples

### Example 1: Conditionally Enabling a Hook

```cpp
void applyOrRemoveFooHook(bool enable) {
    toggleHook(&myFooDetour, enable);
}

// Later in code
applyOrRemoveFooHook(true);  // registers the hook and updates the patch
applyOrRemoveFooHook(false); // unregisters the hook and restores original behavior
```

### Example 2: Feature Toggle for a Critical Function

```cpp
if (config.shouldHookFoo()) {
    toggleHook(&fooDetour, true);  // add the hook when the feature is on
} else {
    toggleHook(&fooDetour, false); // remove it when the feature is off
}
```

## Notes

1. **Delegated Hook Management:** `toggleHook` does not track hooks itself; it relies on [`addHook`](#addhook) and [`removeHook`](#removehook) to maintain the internal hook list and keep the underlying patch consistent via `updatePatch()`.
2. **Thread Safety:** The method is not thread-safe by default. If multiple threads may toggle the same hook concurrently, external synchronization (e.g., a mutex) should protect calls to `toggleHook`.
3. **Idempotency:** Repeatedly enabling an already-registered hook or disabling a non-registered one is safe—`addHook` ignores duplicates, and `removeHook` tolerates missing entries.
4. **Hook Lifecycle Integration:** This helper is intended for scenarios where hooks are toggled based on runtime state (e.g., feature flags or resource availability) without manually invoking `addHook`/`removeHook` every time.
5. **Side Effects:** Each call ultimately invokes `updatePatch()` via the underlying add/remove operations, ensuring the actual detour is installed or reverted immediately after the hook list changes.
```

# updatePatch

```markdown
# `updatePatch`

---

## Overview

`updatePatch` is a member function designed to (re‑)apply or remove a virtual method table (VMT) hook or a binary patch depending on the target platform. On **Android**, it directly writes into process memory by temporarily changing page protections and patching the VMT entry. On **non‑Android** platforms, it delegates enabling or disabling to a platform‑specific patch object. This ensures that the hook/patch state always reflects the current set of active hooks.

---

## Declaration

```cpp
void updatePatch();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Return Value

```cpp
void
```

This function does not return a value. It commits internal state changes by either enabling or disabling the underlying patch mechanism.

---

## Errors & Exceptions

`updatePatch` does not throw C++ exceptions. However, depending on the platform, it may log or silently return on error:

| Condition                                      | Behavior                                                                                              |
|:-----------------------------------------------|:------------------------------------------------------------------------------------------------------|
| **Android**: `mprotect(..., PROT_READ|PROT_WRITE)` fails | Logs an error via `geode::log::error(...)` and returns early without modifying the VMT entry.          |
| **Non‑Android**: `m_patch` is null             | Returns immediately; no patch operation is performed.                                                 |

---

## Examples

### 1. Hooking a Virtual Method Table Entry on Android

```cpp
// Suppose we have a class MyClass with a method foo() we want to hook:
class MyClass {
public:
    virtual void foo() { /* original implementation */ }
};

// Our hook function signature must match:
void hookedFoo(MyClass* self) {
    // Custom behavior
    geode::log::info("foo() was called on instance {}", self);
    // Optionally call the original:
    // originalFoo(self);
}

void setupVmtHook(MyClass* instance) {
    // Create a VMTHooker (pseudocode)
    auto& hooker = geode::makeVMTHooker<MyClass>(instance);
    // Register the hook for index 0 (assumed offset of foo())
    hooker.addHook(0, reinterpret_cast<uintptr_t>(&hookedFoo));
    // Commit the initial patch
    hooker.updatePatch();  // <-- This applies the trampoline or restores original.
}

// Later, if hooks are modified or removed:
void refreshHooks(VMTHooker<MyClass>& hooker) {
    if (hooker.hasHooks()) {
        // New hooks were added/removed:
        hooker.updatePatch();  // Re‑apply or remove patch on the fly.
    }
}
```

### 2. Enabling/Disabling a Binary Patch on Desktop (Non‑Android)

```cpp
// Assume PatchManager wraps a platform-specific patch (e.g., MinHook or Detours):
class MyBinaryPatcher {
public:
    MyBinaryPatcher(uintptr_t address, void* replacement);
    Patch* getPatch() const;
};

void togglePatch(MyBinaryPatcher& patcher, bool enable) {
    auto* patch = patcher.getPatch();
    if (!patch) {
        geode::log::warn("No patch available to {}able!", enable ? "en" : "dis");
        return;
    }

    // Internally calls updatePatch() to sync state:
    if (enable) {
        patch->enable();
    } else {
        patch->disable();
    }

    // Ensure VMT or binary section is up‑to‑date:
    patcher.updatePatch();
}
```

---

## Notes

- **Platform Differences**  
  - **Android**  
    - Uses `sysconf(_SC_PAGESIZE)` to obtain the memory page size.  
    - Aligns the VMT entry address down to the page boundary (`pageStart`).  
    - Temporarily sets `PROT_READ | PROT_WRITE` permissions via `mprotect` to safely write the new pointer or trampoline bytes.  
    - Restores the page to `PROT_READ` afterwards.  
    - If `mprotect` fails, an error is logged and no memory is modified.

  - **Non‑Android**  
    - Delegates to an existing patch object (`m_patch`).  
    - If `m_patch` is null, exits immediately.  
    - Calls `m_patch->enable()` when hooks are present, or `m_patch->disable()` when no hooks remain.

- **Thread Safety**  
  - Modifying memory protections and copying into the VMT is inherently a race condition if other threads concurrently dispatch the hooked methods. Ensure appropriate synchronization around `updatePatch()` if your application is multi‑threaded.

- **Static Caching**  
  - On Android, `pageSize` and `pageStart` are `static`, meaning they are computed only once per process lifetime for efficiency.

- **Trampoline Bytes**  
  - The code uses `geode::toBytes(&Traits::template trampoline<VMTHooker>)` to obtain the machine code for the hook dispatcher. Make sure your trampoline is valid and matches the target architecture.

---

*Document generated by an expert software engineer.*  
```

# VMTHooker

# `VMTHooker` Constructor

## Overview

The `VMTHooker` constructor initializes a virtual method table (VMT) hook for a target class method. It calculates the actual VMT entry for the method, captures the original function pointer, and immediately installs the trampoline (detour) bytes so that subsequent virtual calls are redirected through the hook infrastructure. The behavior differs slightly between Android (which patches memory directly) and other platforms (which install a `Patch` object), but the goal—redirecting a single virtual method entry—remains the same.

## Parameters

This constructor does not expose explicit parameters in the snippet above, but it is implicitly driven by the template parameter `Traits` and the function pointer `F` supplied when instantiating the hooker. Those inputs determine:

| Parameter | Type | Description |
|-----------|------|-------------|
| `Traits` | Template struct/class | Provides the `FunctionPointerType`, `template trampoline<VMTHooker>`, and any metadata used to build the hook (e.g., the detour function). |
| `F` | Function pointer/member pointer | Represents the virtual method being hooked. Used to compute the table offset via `geode::addresser::getVirtualOffset(F)` so the correct VMT entry is located. |

Every `VMTHooker` instantiation must be tied to a valid target function (`F`) and the related trait implementation that can produce the detour trampoline and store the original pointer.

## Returns

This is a constructor; it does not return a value.

## Exceptions / Errors

- **Android (`GEODE_IS_ANDROID`)**
  - If `mprotect` fails when transitioning the VMT page to writable, an error message is logged via `geode::log::error`, and the constructor exits early without swapping the VMT entry. The original function pointer is preserved in `m_original`.
  - If `memcpy` overwrites the VMT entry with the trampoline but later `mprotect` cannot restore read-only access, control returns immediately after logging—however, restoring the trampoline already happened, so the hook remains installed.

- **Non-Android Platforms**
  - The constructor relies on `geode::Mod::get()->patch(...)` to install the trampoline through a `Patch` object.
  - If the patching operation fails, an error is logged (`"Failed to hook VMT entry: {...}"`) and the hooker does not retain a valid patch.
  - When the patch is successfully created, it is stored in `m_patch`, and `updatePatch()` is called immediately to ensure the detour bytes are active.

This constructor does not throw C++ exceptions; it handles failures via logging. In failure cases, the hook object may be unusable until a valid patch or trampoline can be installed.

## Examples

### Example 1: Hooking a Virtual Method on Android

```cpp
struct MyClass {
    virtual float getValue(float x) { return x * 1.5f; }
};

float myDetour(MyClass* self, float x) {
    // Call the original implementation
    auto original = self->getValue(x);
    return original + 5.0f;
}

// Trait definition (simplified)
struct MyTrait {
    using FunctionPointerType = float(MyClass::*)(float);

    template<typename Hook>
    static auto trampoline() {
        return reinterpret_cast<void*>(&myDetour);
    }
};

int main() {
    // Instantiate the hooker; constructor locates the VMT entry for getValue and patches it
    geode::hook::VMTHooker<MyTrait> hooker;

    // Later, updatePatch() can toggle the detour with the hook lifecycle
    hooker.updatePatch();  // Ensures trampoline bytes are active
    // ...
}
```

### Example 2: Non-Android Patch Installation with `Patch`

```cpp
#include <geode/loader/Patch.hpp>

struct Foo {
    virtual int bar() { return 1; }
};

int barDetour(Foo* self) {
    int original = self->bar();
    return original + 10;
}

// Assume trait plumbing is already defined
auto hooker = geode::make_shared<geode::hook::VMTHooker<MyTrait>>(/*...*/);

// Since non-Android paths install a Patch, construction will create `m_patch`.
hooker->addHook();      // Register hook logic inside traits
hooker->updatePatch();  // Activates the patch via m_patch->enable()

// When ready to restore:
hooker->removeHook();
hooker->updatePatch();  // Disables the patch via m_patch->disable()
```

## Notes

1. **VMT Offset Calculation**  
   - The constructor calls `geode::addresser::getVirtualOffset(F)` to compute the index of the target method within the VMT of `TargetType`. A temporary `TargetType` instance is created to obtain the base VMT pointer, and the computed offset adjusts it to the precise entry.

2. **Original Function Preservation**  
   - `m_original` stores the unpatched function pointer read from the VMT entry so that hook implementations can call through to the original behavior as needed.

3. **Platform Split**
   - **Android (`GEODE_IS_ANDROID`)**  
     - The constructor manually toggles memory permissions around the VMT entry using `mprotect` and overwrites it with the trampoline bytes returned by `Traits::trampoline<VMTHooker>`.
     - A static `pageSize` and `pageStart` ensure the page-aligned region is updated safely.
   - **Other Platforms**  
     - Delegates patch management to `geode::Mod::get()->patch(...)`, storing the returned `Patch` object in `m_patch`.
     - `updatePatch()` is invoked to enable the newly installed patch immediately.

4. **Immediate Trampoline Installation**  
   - Once constructed, the trampoline bytes are written (directly on Android or via `Patch`) so that subsequent virtual calls go through the hook. Any additional hook activation/deactivation logic should revolve around `addHook()`, `removeHook()`, and `updatePatch()`.

5. **Error Logging and Recovery**  
   - Failure to write the trampoline or protect memory results in logged errors. The `VMTHooker` instance may still exist, but invoking `updatePatch()` later may be no-op until `m_patch` is valid or permissions are corrected.

6. **Dependency on Traits**  
   - The constructor relies heavily on `Traits` to supply the `trampoline` bytes and define the `FunctionPointerType`. Ensure your traits implementation matches the hooked function’s signature exactly to avoid undefined behavior.

This constructor is a foundational step in setting up a VMT detour for a virtual method across different platforms, handling low-level memory safety while preserving accessibility to the original function pointer.

# addHook

# `addHook`

## Overview
`addHook` registers a hook callback with the hook manager. It ensures that the same hook is not registered more than once, appends the callback to the internal hook list, and then calls `updatePatch()` to apply the detour/trampoline logic to the target code region. This keeps the low-level patch state synchronized with the number of active hooks.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `hook` | `HookFunc` | The hook callback to register. This function is stored in the internal `m_hooks` list and will be invoked (through the detour/trampoline) when the hooked function is executed. Duplicate registrations are ignored. |

## Returns

`void`  
This method does not return a value.

## Exceptions / Errors
`addHook` does not throw exceptions. Potential issues arise indirectly from `updatePatch()`:
- On Android, failure to change memory protection (via `mprotect`) is logged and the applied patch remains unchanged.
- On non-Android platforms, failures within `Patch::enable()`/`disable()` must be detected through the `Patch` interface itself.

## Examples

### Example 1: Registering a Detour Hook

```cpp
HookFunc myLoggingHook = [](auto&&... args) {
    geode::log::info("Hook triggered");
    return geode::hooks::callOriginal(args...);
};

auto hooker = std::make_shared<MyFunctionHook>();
hooker->addHook(myLoggingHook);
// `updatePatch()` is called internally; the patch is now enabled.
```

### Example 2: Preventing Duplicate Hooks

```cpp
HookFunc hookA = [] { /* ... */ };

auto hooker = std::make_shared<MyFunctionHook>();

hooker->addHook(hookA); // Added successfully
hooker->addHook(hookA); // Ignored — hook already registered

// Each unique hook triggers updatePatch() exactly once per addition.
```

## Notes
- Duplicate hook registrations are ignored via `std::find` before appending to `m_hooks`.
- After a new hook is added, `updatePatch()` is invoked immediately to ensure the detour/trampoline is enabled.
- Hooks should be removed (typically via a `removeHook()` method) when no longer needed before updating patches again to restore original behavior.
- Because `updatePatch()` may perform operations such as changing memory protection (`mprotect`), batching hook changes can reduce the number of expensive system calls.
- Thread safety is not guaranteed; synchronize externally if multiple threads may add or remove hooks concurrently.

# removeHook

# `removeHook`

## Overview
`removeHook` unregisters a previously registered hook callback and updates the underlying patch/state so that the detour or trampoline is disabled whenever no hooks remain. It is typically used in hook managers that track multiple callbacks (`HookFunc`) and need to synchronize the real patch (a VMT entry on Android or a generic code patch on other platforms) with the current hook set.

When a hook is removed, the internal hook list is adjusted and `updatePatch()` is invoked to ensure the binary code reflects the new hook configuration—disabling the patch if the list becomes empty or keeping it active otherwise.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `hook` | `HookFunc` | The callback pointer/delegate that was previously registered. `removeHook` searches for and erases this hook from the internal `m_hooks` container. |

## Returns
```cpp
void
```
This function does not return a value.

## Errors / Exceptions
`removeHook` itself does not throw exceptions. Any low-level errors (e.g., failing to write to the target memory page) are handled by `updatePatch()`:

- On **Android**, `updatePatch()` performs `mprotect` calls and logs failures if the memory protection cannot be changed; the VMT entry remains untouched in that case.
- On **non-Android platforms**, `updatePatch()` relies on `Patch::enable()`/`disable()`, whose failures must be monitored through the underlying patch system.

## Examples

### Example 1: Removing a Hook from a VMT Hooker (Android)
```cpp
auto hooker = geode::make_shared<VMTHook<MyClass>>(
    nullptr,
    &MyClass::foo,
    &myFooDetour
);

// Later, when we no longer need the detour:
hooker->removeHook(&myFooDetour);
// updatePatch() is called internally; if no hooks remain, the original VMT pointer is restored
```

### Example 2: Managing Multiple Hooks and Synchronizing with a Patch
```cpp
struct HookManager {
    std::vector<HookFunc> m_hooks;

    void addHook(HookFunc hook) {
        m_hooks.push_back(hook);
        updatePatch();
    }

    void removeHook(HookFunc hook) {
        m_hooks.erase(std::remove(m_hooks.begin(), m_hooks.end(), hook), m_hooks.end());
        updatePatch();
    }

    void updatePatch();
};

// Remove a specific hook when it is no longer required:
manager.removeHook(someHookFunc);
// If this was the last hook, the patch will be disabled inside updatePatch()
```

## Notes
- `removeHook` assumes that the hook being removed already exists in `m_hooks`; removing a non-existent hook simply has no effect.
- After modifying the hook list, `removeHook` immediately calls `updatePatch()` to propagate the change to memory. Make sure hook additions/removals are batched if you need to minimize expensive operations like `mprotect`.
- Thread safety is not guaranteed; guard concurrent hook modifications with your own synchronization primitives if needed.

# toggleHook

# `toggleHook`

---

## Overview

`toggleHook` is a convenience helper that enables or disables a specific hook by delegating to the appropriate hook registration function. When enabling, it forwards the hook to [`addHook`](#addhook) to register the detour/trampoline. When disabling, it calls [`removeHook`](#removehook) to unregister it. This method simplifies conditionally managing hook lifetime without manually checking previous registration state.

---

## Parameters

| Name | Type | Description |
|:-----|:-----|:------------|
| `hook` | `HookFunc` | The hook callback (detour/trampoline) that you want to enable or disable. |
| `enable` | `bool` | If `true`, `hook` is registered (added). If `false`, `hook` is unregistered (removed). |

---

## Returns

```cpp
void
```

This method does not return a value; it solely performs side effects by calling `addHook` or `removeHook`.

---

## Exceptions / Errors

- `toggleHook` itself does not throw C++ exceptions.
- Any issues (e.g., memory protection failures, patch application errors) are surfaced from `updatePatch()` through its own logging/error handling, since `addHook`/`removeHook` both eventually refresh the patch state.
- Enabling a hook that is already registered or disabling one that isn’t registered is handled gracefully by the respective helper without error.

---

## Examples

### Example 1: Conditionally activating a hook
```cpp
void onGameStart() {
    auto hook = &myCrashFixDetour;

    // Enable the crash fix hook when the game starts
    hooker->toggleHook(hook, true);
}
```

### Example 2: Toggling based on runtime condition
```cpp
void updateDebugHooks(bool enableVerboseLogging) {
    auto hook = &verboseLoggerDetour;

    // Toggle the hook depending on current debug mode
    hooker->toggleHook(hook, enableVerboseLogging);
}
```

### Example 3: Disabling a hook before shutdown
```cpp
void onShutdown() {
    hooker->toggleHook(&cleanupDetour, false);
    // ensures the detour is removed so original behavior is restored
}
```

---

## Notes

- `toggleHook` does **not** directly modify the hook list; it relies entirely on `addHook` and `removeHook` to manage registration and trigger `updatePatch()`.
- Because `addHook`/`removeHook` maintain their own duplicate detection and patch synchronization, `toggleHook` simply acts as a cleaner way to choose between them.
- This helper is not thread-safe by itself—if multiple threads may toggle hooks concurrently, external synchronization should be used.
- Using `toggleHook` keeps your code succinct when enabling/disabling hooks based on game states, configuration flags, or lifecycle events.

# updatePatch

# `updatePatch`

---
**Defined In:**  
```cpp
void VMTHooker<...>::updatePatch();
```

---

## Overview

`updatePatch` is an internal utility method that (re)applies the virtual‐method‐table (VMT) patch or restores the original entry, depending on whether any hooks remain installed. On Android it uses `mprotect` to temporarily mark the VMT page as writable and writes the appropriate function pointer (either the original or a trampoline). On non‐Android platforms it simply enables or disables a preconfigured `geode::Patch`.

You typically call `updatePatch()` after adding or removing hooks to ensure the VMT entry is synchronized with the current hook state.

---

## Signature

```cpp
void updatePatch();
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

`void` — This function does not return a value.

---

## Errors & Logging

- **Android (`GEODE_IS_ANDROID`)**  
  - If `mprotect` fails when attempting to change page permissions, an error message is logged via `geode::log::error` and the patch update is aborted.  
  - No exception is thrown; failure is reported only through logging.
- **Non‐Android**  
  - No low‐level memory operations are performed; enabling/disabling the `geode::Patch` is infallible from a memory‐permission standpoint.  

---

## Examples

Below are two typical usage scenarios. In both cases, assume `hooker` is an instance of some `VMTHooker<...>` or analogous hooking‐helper object.

### Example 1: Installing a Hook

```cpp
// Suppose we want to hook MyClass::doSomething
auto hooker = geode::createHooker<MyClass>(
    &MyClass::doSomething,     // target method
    &myDetourFunction          // your detour/trampoline
);

// Enable the hook internally
hooker->hook();                // sets up internal hook data
hooker->updatePatch();         // writes the trampoline into the VMT

// Now, calls to MyClass::doSomething() route through myDetourFunction.
```

### Example 2: Removing All Hooks (Restoring the Original)

```cpp
// Later on, if we want to remove the hook and restore the original method:
hooker->unhook();               // mark hook for removal
hooker->updatePatch();          // writes the original pointer back into the VMT

// The VMT entry for MyClass::doSomething is now back to its original state.
```

---

## Notes & Implementation Details

- **Page Alignment (Android Only)**  
  - The code computes `pageSize` via `sysconf(_SC_PAGESIZE)` and aligns the VMT address downward to the start of the page (`pageStart`).  
  - It then calls `mprotect(pageStart, pageSize, PROT_READ | PROT_WRITE)` to make the page writable, applies the patch, and finally reverts it to `PROT_READ` only.
- **Trampoline vs. Original**  
  - If there are no active hooks (`m_hooks.empty()`), the original method pointer (`m_original`) is restored; otherwise, a generated trampoline stub is copied into the VMT.
- **Non‐Android Path**  
  - Uses a `geode::Patch` object (`m_patch`) under the hood.  
  - Calling `m_patch->enable()` writes the trampoline, while `m_patch->disable()` restores the original pointer.
- **Thread Safety**  
  - Modifying the VMT entry is not inherently thread‐safe. Ensure that no concurrent calls into the targeted method occur during the patch/unpatch operation, or synchronize appropriately.
- **No Exception Safety Guarantees**  
  - Failure to change memory protections or to copy bytes does **not** throw; it merely logs an error and leaves the VMT in its prior state.

---

*End of documentation for `updatePatch()`*