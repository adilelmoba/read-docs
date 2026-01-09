# initResources

# `initResources`

```cpp
static void initResources(); // Must be defined in the global (unqualified) namespace
```

---

## Overview

The `initResources` function registers Qt’s embedded resource collections with the Qt resource system by invoking the `Q_INIT_RESOURCE` macro for each resource. In this specific implementation, it initializes three resource modules:

- **extractors**
- **vdv_certs**
- **rsp6_keys**

> **Important:** This function **must** be declared and defined in the global (unqualified) namespace. Qt’s resource initialization macros rely on symbol lookup by name, and placing them in a namespace will break the linkage.

---

## Syntax

```cpp
static void initResources();
```

---

## Parameters

This function does **not** accept any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters |

---

## Return Value

| Type | Description               |
|:----:|:--------------------------|
| void | No return value (none).   |

---

## Errors and Exceptions

This function does **not** throw C++ exceptions. However, be aware of the following potential issues:

| Condition                                                                                 | Outcome                                                                                     |
|-------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------|
| Resource `.qrc` file(s) not compiled into the binary (missing `rcc` step)                 | Link-time errors (unresolved symbols) or run-time—resources simply won’t be available.      |
| Calling `Q_INIT_RESOURCE` multiple times for the same resource                            | Safe but redundant—Qt internally counts initializations.                                    |
| Defining `initResources` inside a namespace                                               | Link-time lookup failure—Qt’s resource lookup will not find the symbols.                    |

---

## Usage Examples

### Example 1: Basic initialization in `main()`

```cpp
#include <QApplication>

// Forward declaration in the global namespace
static void initResources();

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);

    // Register embedded resources before using them
    initResources();

    // Now you can load resources:
    // e.g., QPixmap icon(":/extractors/icons/my_icon.png");
    // ...

    return app.exec();
}
```

### Example 2: Lazy initialization in a plugin

```cpp
#include <QtPlugin>

// Forward declaration in the global namespace
static void initResources();

namespace {
    bool resourcesInitialized = false;
}

extern "C" Q_DECL_EXPORT void initializePlugin()
{
    if (!resourcesInitialized) {
        initResources();
        resourcesInitialized = true;
    }
    // Continue plugin initialization...
}
```

---

## Notes

- **Global Placement**  
  The function must reside in the global (unqualified) namespace. Qt’s `Q_INIT_RESOURCE` macro uses C linkage to locate resource initialization symbols by name.

- **Resource Compilation**  
  Ensure your Qt resource files are listed in your build system so that `rcc` generates the corresponding `.cpp` files:

  **QMake (`.pro`):**
  ```qmake
  RESOURCES += \
      extractors.qrc \
      vdv_certs.qrc \
      rsp6_keys.qrc
  ```

  **CMake:**
  ```cmake
  qt5_add_resources(RCC_SRCS
      extractors.qrc
      vdv_certs.qrc
      rsp6_keys.qrc
  )
  add_executable(MyApp main.cpp init_resources.cpp ${RCC_SRCS})
  ```

- **Cleanup (Optional)**  
  If you need to unregister resources (e.g., when unloading a plugin), use the matching cleanup macro:
  ```cpp
  Q_CLEANUP_RESOURCE(extractors);
  Q_CLEANUP_RESOURCE(vdv_certs);
  Q_CLEANUP_RESOURCE(rsp6_keys);
  ```

- **Thread Safety**  
  Qt’s resource initialization is internally guarded. Calling `initResources()` from multiple threads is safe, but it is recommended to perform this initialization early (e.g., in `main()`) before spawning threads that use resources.

---

*End of documentation for `initResources`.*

# ExtractorRepositoryPrivate

# ExtractorRepositoryPrivate Constructor

```cpp
ExtractorRepositoryPrivate();
```

---

## Overview

`ExtractorRepositoryPrivate` is the default (parameterless) constructor for the internal implementation class used by `ExtractorRepository`. In a PIMPL (Pointer to IMPLementation) design, this private class encapsulates all the low‑level details, data structures, and state needed to manage extractor plugins or handlers. Calling this constructor initializes the repository’s internal members to sensible defaults and prepares any built‑in extractor registrations or caching mechanisms.

> **Note:** This constructor is part of the private implementation and is _not_ intended for direct use by library consumers. It is invoked internally when you create an `ExtractorRepository` instance.

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

Constructors do not return values. This constructor initializes the object's internal state in-place.

---

## Exceptions / Errors

| Exception Type    | Conditions                                                                 |
|:-----------------:|----------------------------------------------------------------------------|
| `std::bad_alloc`  | Thrown if allocation of internal containers or data structures fails.       |
| (none)            | No other exceptions are thrown directly by this constructor.                |

Any other exceptions raised by member initializers (for example, during registrations of built‑in extractors) will propagate outwards unless explicitly caught internally.

---

## Usage Examples

Below are two illustrative use cases showing how `ExtractorRepositoryPrivate` is tied into the public `ExtractorRepository` class and how the default-initialized state can be customized or extended.

### Example 1: Instantiation via the Public API

```cpp
// ExtractorRepository.h
class ExtractorRepository {
public:
    ExtractorRepository();
    ~ExtractorRepository();

    // Public methods to register, lookup, and use extractors…
private:
    struct ExtractorRepositoryPrivate;
    std::unique_ptr<ExtractorRepositoryPrivate> d;
};

// ExtractorRepository.cpp
struct ExtractorRepository::ExtractorRepositoryPrivate {
    ExtractorRepositoryPrivate();
    // Internal members, e.g.:
    // size_t maxCacheSize;
    // std::string defaultType;
    // std::unordered_map<std::string, std::shared_ptr<Extractor>> extractorMap;
};

ExtractorRepository::ExtractorRepository()
    : d(std::make_unique<ExtractorRepositoryPrivate>())
{
    // At this point, d->maxCacheSize, d->extractorMap, etc. are initialized.
}

ExtractorRepository::~ExtractorRepository() = default;
```

### Example 2: Customizing Defaults Within the Private Constructor

```cpp
// ExtractorRepositoryPrivate.cpp
#include "ExtractorRepository_p.h"
#include "TextExtractor.h"
#include "BinaryExtractor.h"

ExtractorRepository::ExtractorRepositoryPrivate::ExtractorRepositoryPrivate()
    : maxCacheSize(200)                 // Override default cache size to 200 entries
    , defaultExtractorType("text/plain")// Set default extractor MIME type
{
    // Register built‑in extractors for common types
    extractorMap.emplace("text/plain", std::make_shared<TextExtractor>());
    extractorMap.emplace("application/octet-stream",
                         std::make_shared<BinaryExtractor>());

    // Any further initialization (e.g. loading plugins) can go here
}
```

---

## Notes

- **PIMPL Encapsulation**: By hiding implementation details in `ExtractorRepositoryPrivate`, the public header (`ExtractorRepository.h`) remains stable, reducing compile‑time dependencies and exposing a minimal API to users.
- **Default Values**: The constructor should set sensible defaults for members such as cache size, default extractor type, and any mandatory extractor registrations. If you need custom behavior, extend the public interface of `ExtractorRepository` rather than modifying this private constructor directly.
- **Thread Safety**: This constructor itself is not thread-safe if multiple threads attempt to construct the same repository instance simultaneously. Ensure callers synchronize construction or use separate instances per thread.
- **Deferred Work**: Heavy‑weight or I/O‑bound initialization (e.g., scanning plugin directories) is often deferred to a separate `initialize()` or `loadPlugins()` method in the public class to avoid long delays in object construction.
- **Exception Guarantees**: This constructor offers the strong exception guarantee for its own members; if an exception is thrown (e.g. `std::bad_alloc`), no partially initialized `ExtractorRepositoryPrivate` object will be left in a dangling state. Further cleanup is automatically handled by C++ stack unwinding and smart pointers in the public API.

---

*End of `ExtractorRepositoryPrivate()` documentation.*

# ExtractorRepositoryPrivate

# `ExtractorRepositoryPrivate`

## Overview

`ExtractorRepositoryPrivate` is responsible for preparing and populating the extractor repository’s internal state. The constructor performs two critical initialization steps:

1. **`initResources()`** – Ensures that all Qt-embedded resource collections (`extractors`, `vdv_certs`, `rsp6_keys`) are registered with the Qt resource system so they can be accessed via `:/` paths.
2. **`loadAll()`** – Loads every extractor definition or related data required by the repository (implementation details assumed to locate and store extractor metadata).

By performing these steps in the constructor, any instance of `ExtractorRepositoryPrivate` is immediately ready for use.

## Parameters

This constructor takes no parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | No parameters |

## Returns

Constructors do not return values. The object is initialized in-place.

## Errors and Exceptions

The constructor itself does not throw C++ exceptions. However, keep the following in mind:

- **Missing Resource Registration**: If `initResources()` fails to locate the embedded qrc modules (e.g., resources not compiled into the binary because `rcc` step was skipped), subsequent resource loads will fail at runtime.
- **Resource Side Effects**: `initResources()` must live in the global namespace for Qt to resolve the symbols. If this requirement is violated elsewhere, the constructor might not initialize resources properly, leading to missing assets.

## Examples

### Example 1: Stack-allocated repository helper

```cpp
void someFunction()
{
    ExtractorRepositoryPrivate extractorRepo; // Resources initialized and data loaded
    // Safe to access extractorRepo data/methods here
}
```

### Example 2: Singleton-style access point

```cpp
ExtractorRepositoryPrivate& getExtractorRepository()
{
    static ExtractorRepositoryPrivate repository;
    return repository;
}

void useExtractor()
{
    auto& repo = getExtractorRepository();
    // Use repo’s API knowing it has already initialized resources and loaded data
}
```

## Notes

- **Resource Initialization Order**: `initResources()` is intentionally called before `loadAll()` so that any data-loading routines relying on embedded assets will succeed.
- **Global Namespace Requirement**: The `initResources` function must exist in the global namespace due to how Qt’s `Q_INIT_RESOURCE` macro resolves symbols. Any deviation will cause linkage/runtime failures.
- **Thread Safety**: Since `initResources()` is idempotent and Qt guards resource initialization internally, it is safe to instantiate `ExtractorRepositoryPrivate` from any thread _after_ Qt’s core subsystem is up (ideally shortly after `QApplication`/`QCoreApplication` creation).

# loadAll

```markdown
# `ExtractorRepositoryPrivate::loadAll()`

---

## Overview

`loadAll()` is an internal helper method of the `ExtractorRepositoryPrivate` class. It orchestrates the initialization and registration of all available extractors by:

1. Initializing the built‑in (native) extractors.
2. Loading any user‑provided or script‑based extractors.

This ensures that the repository is fully populated with both compile‑time and run‑time extractors in a single call.

---

## Signature

```cpp
void ExtractorRepositoryPrivate::loadAll();
```

---

## Parameters

This method takes no parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | This method does not accept any arguments. |

---

## Returns

| Type | Description                     |
| ---- | ------------------------------- |
| void | Does not return a value.        |

---

## Exceptions / Error Handling

Although `loadAll()` itself does not explicitly throw, it delegates to two methods which **may** throw exceptions if errors occur during initialization or script loading:

| Callee                     | Possible Exception                           | Condition                                                     |
| -------------------------- | -------------------------------------------- | ------------------------------------------------------------- |
| `initBuiltInExtractors()`  | `std::runtime_error` (or custom exception)   | Failure to register a built‑in extractor (e.g., duplicate).   |
| `loadScriptExtractors()`   | `std::runtime_error`<br>`std::filesystem_error` | Script parse errors, missing scripts directory, file I/O issues. |

> **Note:** Callers should be prepared to catch and handle exceptions arising from these underlying operations if the application must continue running in a degraded state.

---

## Examples

Although `loadAll()` is a private member of `ExtractorRepositoryPrivate`, it is typically invoked by the public-facing `ExtractorRepository` wrapper. Below are two illustrative examples showing how it ends up being called in practice.

### Example 1: Implicit call from the public API

```cpp
// ExtractorRepository.h
class ExtractorRepository {
public:
    ExtractorRepository();
    // ...
private:
    std::unique_ptr<ExtractorRepositoryPrivate> d;
};

// ExtractorRepository.cpp
ExtractorRepository::ExtractorRepository()
    : d(std::make_unique<ExtractorRepositoryPrivate>())
{
    // Public constructor triggers loading of all extractors
    d->loadAll();
}
```

### Example 2: Manual invocation (for testing or custom flows)

```cpp
#include <memory>
#include "ExtractorRepositoryPrivate.h"

int main() {
    // Directly instantiate the private implementation (e.g., in a unit test)
    auto repoPrivate = std::make_unique<ExtractorRepositoryPrivate>();

    try {
        // Load both built‑in and script extractors in one shot
        repoPrivate->loadAll();
        std::cout << "All extractors initialized successfully.\n";
    }
    catch (const std::exception &ex) {
        std::cerr << "Failed to load extractors: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    // Continue with application logic...
    return EXIT_SUCCESS;
}
```

---

## Notes

- **Order Matters**  
  The built‑in extractors are always initialized **before** any script‑based extractors. This ensures that scripts can override or extend native behavior if needed.

- **Idempotency**  
  Successive calls to `loadAll()` may lead to duplicate registrations unless the underlying routines guard against re-initialization. Ensure that `initBuiltInExtractors()` and `loadScriptExtractors()` are idempotent if calling `loadAll()` multiple times.

- **Thread Safety**  
  This method is **not** thread‑safe. Invocation should be serialized (usually at startup) or externally synchronized to prevent race conditions in the extractor registry.

- **Extensibility**  
  New extractor types (e.g., plugin‑based) can be slotted in by extending this routine or by inserting additional loader calls before or after the existing ones.

---

## See Also

- [`ExtractorRepositoryPrivate::initBuiltInExtractors()`](#)
- [`ExtractorRepositoryPrivate::loadScriptExtractors()`](#)
- [`ExtractorRepository` (public API)](#)
```

---

*Generated by an expert software engineer to provide clear, concise, and comprehensive reference documentation.*

# initBuiltInExtractors

# `initBuiltInExtractors`

---

## Overview

`initBuiltInExtractors` is an internal helper method of `ExtractorRepositoryPrivate` responsible for registering the framework’s built‑in extractors (currently `ActivityPubExtractor` and `GenericBoardingPassExtractor`) with the extractor repository. It is typically invoked during the repository’s construction or initialization phase to ensure that all out‑of‑the‑box extractors are available for later use.

---

## Signature

```cpp
void ExtractorRepositoryPrivate::initBuiltInExtractors();
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | This function does not accept any parameters. |

---

## Returns

| Return Type | Description |
| ----------- | ----------- |
| `void`      | This function does not return a value. It operates by side‑effect, registering extractors in the repository’s internal list. |

---

## Exceptions / Errors

While `initBuiltInExtractors` itself does not perform explicit error checking, the following exceptions may propagate:

| Exception Type           | Conditions                                      |
| ------------------------ | ------------------------------------------------ |
| `std::bad_alloc`         | Memory allocation failure from `std::make_unique`. |
| Any exception thrown by | Underlying `ActivityPubExtractor` or `GenericBoardingPassExtractor` constructors (e.g., if they perform initialization that can fail). |

> **Note:** If your application uses exception wrapping or logging, ensure that any failures in this initialization step are captured and handled appropriately.

---

## Examples

Below are two practical examples showing how `initBuiltInExtractors` might be used within the context of the `ExtractorRepository`.

### Example 1: Automatic Initialization in the Repository Constructor

```cpp
#include "ExtractorRepositoryPrivate.h"
#include "ActivityPubExtractor.h"
#include "GenericBoardingPassExtractor.h"

ExtractorRepository::ExtractorRepository()
    : d_ptr(new ExtractorRepositoryPrivate)
{
    // Automatically register built-in extractors on construction
    Q_D(ExtractorRepository);
    d->initBuiltInExtractors();
}

// Later in client code:
ExtractorRepository repo;
auto extractor = repo.findExtractor("ActivityPub");
// Use the extractor...
```

### Example 2: Manual Re-Initialization (e.g., for Unit Testing)

```cpp
#include <cassert>
#include "ExtractorRepositoryPrivate.h"

void testBuiltInExtractorsRegistration()
{
    ExtractorRepositoryPrivate repoPrivate;

    // At this point no extractors are registered.
    assert(repoPrivate.extractorCount() == 0);

    // Register built-in extractors explicitly
    repoPrivate.initBuiltInExtractors();
    assert(repoPrivate.extractorCount() >= 2);

    // Verify that specific extractors are present
    assert(repoPrivate.hasExtractor("ActivityPub"));
    assert(repoPrivate.hasExtractor("GenericBoardingPass"));
}

int main()
{
    testBuiltInExtractorsRegistration();
    return 0;
}
```

---

## Notes

- **Private Implementation Detail**  
  `initBuiltInExtractors` is part of the private implementation (`ExtractorRepositoryPrivate`) and is not exposed in the public API. Clients should not call it directly in production code; instead, rely on the public-facing `ExtractorRepository` interface, which triggers this method internally.
- **Extensibility**  
  To add your own custom extractors to the repository, do not modify this method directly. Instead, use the public `addExtractor()` function (or equivalent) after constructing your repository, or subclass `ExtractorRepositoryPrivate` and override the initialization sequence.
- **Thread Safety**  
  Ensure that the repository initialization (and by extension, this method) is performed before any concurrent access. The method is **not** thread‑safe.
- **Ordering Guarantee**  
  The current implementation registers `ActivityPubExtractor` first, followed by `GenericBoardingPassExtractor`. If the registration order matters, consider updating this method accordingly.

---

*Document Version: 1.0.0*  
*Last Updated: 2023-11-07*

# ExtractorRepository

# `ExtractorRepository` Constructor Documentation

## Overview

The `ExtractorRepository` constructor initializes a new instance of the `ExtractorRepository` class, which serves as the public handle to a shared, static implementation detail (`ExtractorRepositoryPrivate`). By using a function‑local static instance of the private implementation, all `ExtractorRepository` objects share the same underlying data and behavior (a variation of the Meyers’ singleton pattern). This ensures that registration, lookup, and caching of “extractors” remain consistent across the entire application.

---

## Syntax

```cpp
ExtractorRepository::ExtractorRepository();
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | N/A         |

---

## Returns

This is a constructor; it does **not** return a value.

| Return Type | Description         |
|-------------|---------------------|
| —           | N/A (constructor)   |

---

## Exceptions / Errors

This constructor is guaranteed not to throw any exceptions. Under C++11 (and later) rules, the initialization of the function-local static `ExtractorRepositoryPrivate` instance is thread-safe and will occur exactly once, without race conditions.

| Exception Type | Condition / Description |
|----------------|-------------------------|
| —              | No exceptions thrown    |

---

## Examples

Below are two practical examples demonstrating how one might create and use an `ExtractorRepository` in different contexts.

### Example 1: Registering and Retrieving a PDF Extractor

```cpp
#include "ExtractorRepository.h"
#include "PdfExtractor.h"

int main() {
    // Construct the repository (shared private impl is initialized here).
    ExtractorRepository repo;

    // Register a PDF extractor under the key "pdf".
    repo.registerExtractor("pdf", std::make_shared<PdfExtractor>());

    // Retrieve the PDF extractor and perform an extraction.
    auto pdfExtractor = repo.getExtractor("pdf");
    if (pdfExtractor) {
        pdfExtractor->extractText("document.pdf");
    }

    return 0;
}
```

### Example 2: Using the Repository in a Helper Function

```cpp
#include "ExtractorRepository.h"
#include "ImageExtractor.h"

// A helper function that processes image files using a shared repository.
void processImageFile(const std::string& imagePath) {
    // Each call shares the same private implementation behind the scenes.
    ExtractorRepository repository;

    // Assume "image" was registered elsewhere at program startup.
    auto imageExtractor = repository.getExtractor("image");
    if (imageExtractor) {
        imageExtractor->analyze(imagePath);
    }
}

int main() {
    processImageFile("photo.jpg");
    return 0;
}
```

---

## Notes

- **Shared Implementation**  
  The line  
  ```cpp
  static ExtractorRepositoryPrivate repo;
  ```  
  ensures that there is exactly one `ExtractorRepositoryPrivate` instance for the entire lifetime of the program. All `ExtractorRepository` objects refer to this same `repo` via the pointer `d`.

- **Thread Safety (C++11 and Later)**  
  The initialization of a function-local `static` variable is thread-safe in C++11 and newer. You do not need external locks to guard the first-time initialization of `repo`.

- **Lifetime**  
  The `ExtractorRepositoryPrivate` instance is destroyed automatically when the program exits (in reverse order of construction of static objects). This avoids potential static‐destruction order fiascos for users of the repository.

- **No Copy of Private Data**  
  Since all public instances share a pointer to the same private data, copying or moving an `ExtractorRepository` object is a shallow operation on `d`. The underlying data remains unique and centrally managed.

- **Potential Extensions**  
  - **Lazy Registration**: You can register additional extractors at runtime; all objects see the new registrations immediately.  
  - **Dependency Injection**: For unit testing, you might replace or mock the private implementation pointer before first use (though doing so requires caution).

---

*End of Documentation*

# ExtractorRepository

# `ExtractorRepository::ExtractorRepository(KItinerary::ExtractorRepository &&other) noexcept = default;`

---

## Overview

The **move constructor** for the `KItinerary::ExtractorRepository` class.  
This constructor initializes a new `ExtractorRepository` instance by **stealing** the internal state and resources from an existing repository (`other`). As a `noexcept`-qualified, defaulted move constructor, it guarantees **no exceptions** will be thrown during the move. This makes it safe to use in contexts where exception-safety and strong exception guarantees are required (e.g., container relocations, custom swap implementations).

---

## Signature

```cpp
ExtractorRepository(ExtractorRepository &&other) noexcept;
```

---

## Parameters

| Name   | Type                                           | Description                                                                                     |
| ------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `other`  | `KItinerary::ExtractorRepository&&`             | An existing `ExtractorRepository` object whose contents will be moved into the new instance.  |

---

## Returns

Constructors do not have a return value. This move constructor initializes the newly created object in place.

---

## Exceptions / Error Handling

- This constructor is marked **`noexcept`**, guaranteeing that no exceptions will be thrown during the move operation.
- After the move, `other` remains in a **valid but unspecified** state. It can be destroyed or assigned a new value.

---

## Examples

### Example 1: Basic Move Construction

```cpp
#include <KItinerary/ExtractorRepository>

// Create an initial repository and populate it.
KItinerary::ExtractorRepository repo1;
// ... (populate repo1 with extractors, e.g. repo1.registerExtractor(...))

// Move-construct repo2 from repo1.
// After this call, repo1 is in a valid but unspecified state.
KItinerary::ExtractorRepository repo2(std::move(repo1));

// repo2 now owns the extractors that were in repo1.
```

### Example 2: Returning from a Factory Function

```cpp
#include <KItinerary/ExtractorRepository>

KItinerary::ExtractorRepository buildRepository()
{
    KItinerary::ExtractorRepository tempRepo;
    // ... register extractors, load configuration, etc.
    return tempRepo;  // NRVO or move constructor will be used here.
}

int main()
{
    // Construct 'repo' by moving from the temporary returned by buildRepository().
    KItinerary::ExtractorRepository repo = buildRepository();
    // Safe to use 'repo' immediately; buildRepository() has no exceptions here.
}
```

---

## Notes

- **Defaulted Implementation**  
  The move constructor is defaulted (`= default;`), so the compiler automatically generates a member-wise move of all sub-objects and data members.
  
- **`noexcept` Guarantee**  
  Marking this constructor as `noexcept` allows standard containers (e.g., `std::vector`, `std::swap`) to optimize moves without requiring exception-handling overhead.
  
- **State of the Moved-From Object**  
  After moving, the source object (`other`) is left in a valid but unspecified state. You may safely destroy it or assign a new value to it, but you should not rely on any particular contents.
  
- **Usage in Containers**  
  Because the move constructor is `noexcept`, `ExtractorRepository` can be stored in standard containers (e.g., `std::vector`, `std::deque`) that rely on nothrow moves for strong exception guarantees when resizing or rebalancing.

---

*Document Version: 1.0 | Last Updated: YYYY‑MM‑DD*

# reload

# `ExtractorRepository::reload`

---

## Overview

The `reload` member function clears all currently stored extractors in the repository and then repopulates it by loading them anew (e.g., from configuration files, a database, or other persistence layers). This ensures that the repository’s extractor set is fully up-to-date with the latest source of truth.

---

## Declaration

```cpp
void ExtractorRepository::reload();
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions

`reload()` itself does not explicitly throw, but underlying operations may propagate exceptions:

| Exception Type     | Condition                                                                 |
|--------------------|---------------------------------------------------------------------------|
| `std::bad_alloc`   | If memory allocation fails during clearing or loading of extractors.      |
| `std::runtime_error` | If `d->loadAll()` encounters an error while loading (e.g., parse error, missing file, database error). |
| Any exception thrown by the persistence/loading layer | Propagated from `d->loadAll()`. |

> **Note:** Callers should be prepared to catch and handle these exceptions, especially in long‐running applications or services.

---

## Usage Examples

### Example 1: Basic Reload

```cpp
#include "ExtractorRepository.h"

int main() {
    ExtractorRepository repo;

    // Initial load of extractors
    repo.reload();

    // Now the repository contains the latest set of extractors
    auto allExtractors = repo.list();
    for (const auto &ext : allExtractors) {
        std::cout << "Extractor: " << ext->name() << std::endl;
    }

    return 0;
}
```

### Example 2: Reload After Configuration Change

```cpp
#include "ExtractorRepository.h"
#include "ConfigWatcher.h"

void onConfigFileChanged(ExtractorRepository &repo) {
    try {
        // When extractor configuration files change on disk,
        // refresh the repository so new extractors are picked up.
        repo.reload();
        std::cout << "ExtractorRepository successfully reloaded." << std::endl;
    } catch (const std::exception &e) {
        std::cerr << "Failed to reload extractors: " << e.what() << std::endl;
    }
}

int main() {
    ExtractorRepository repo;
    ConfigWatcher watcher("extractor_config_dir");

    watcher.setCallback([&repo] {
        onConfigFileChanged(repo);
    });
    watcher.start();

    // Application continues running...
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**: Internally, `ExtractorRepository` uses a private implementation (`d`) where `m_extractors` is a container holding the active extractor instances.
- **Invalidation**: Calling `reload()` will invalidate any references, pointers, or iterators to the previously loaded extractor objects. Obtain fresh references after reload.
- **Thread Safety**: If the repository is accessed concurrently, synchronize calls to `reload()` with reader threads (e.g., via mutexes or read–write locks) to avoid data races or inconsistent views.
- **Performance**: Frequent calls to `reload()` may be expensive, depending on the number and complexity of extractors and the performance of the underlying persistence layer. Consider debouncing or batching reload requests if configuration changes rapidly.
- **Error Handling**: Always guard `reload()` calls with exception handling around the persistence layer to maintain application stability.

---

## See Also

- `ExtractorRepository::loadAll()`  
- `ExtractorRepository::list()`  
- `ExtractorRepository::addExtractor()`  
- `ExtractorRepository::removeExtractor()`  

---

*End of documentation for `ExtractorRepository::reload`.*

# extractors

# `ExtractorRepository::extractors` Documentation

```cpp
const std::vector<std::unique_ptr<AbstractExtractor>>&
ExtractorRepository::extractors() const
{
    return d->m_extractors;
}
```

---

## Overview

Retrieves the full collection of extractors currently registered in the repository. Each extractor is owned by the repository and exposed as a `std::unique_ptr<AbstractExtractor>` within a `std::vector`. Callers receive a **const** reference to this vector to inspect or invoke methods on each extractor without taking ownership or modifying the repository’s internal list.

---

## Parameters

This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Return Type                                                        | Description                                                                                           |
|--------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| `const std::vector<std::unique_ptr<AbstractExtractor>>&`           | A constant reference to the internal vector of owned extractors. The repository retains ownership.    |

---

## Exceptions / Errors

This function is **noexcept** (i.e., it will not throw exceptions) under normal circumstances:

- **No exceptions** are thrown directly by this accessor.
- Accessing the returned vector or its elements may indirectly throw if subsequent operations on the extractors themselves throw (e.g., invoking a method on an `AbstractExtractor` that throws).

---

## Examples

### Example 1: Iterating over Extractors to Perform Extraction

```cpp
#include "ExtractorRepository.h"
#include "AbstractExtractor.h"

void processAll(const ExtractorRepository& repo, const Data& data) {
    // Obtain the const reference to the extractor list
    const auto& extractors = repo.extractors();

    // Iterate and invoke extract(...) on each extractor
    for (const auto& extractorPtr : extractors) {
        if (extractorPtr) {
            extractorPtr->extract(data);
        }
    }
}
```

### Example 2: Collecting Extractor Names

```cpp
#include "ExtractorRepository.h"
#include "AbstractExtractor.h"
#include <vector>
#include <string>

std::vector<std::string> getExtractorNames(const ExtractorRepository& repo) {
    std::vector<std::string> names;
    const auto& extractors = repo.extractors();

    names.reserve(extractors.size());
    for (const auto& extractorPtr : extractors) {
        if (extractorPtr) {
            names.push_back(extractorPtr->name());
        }
    }
    return names;
}
```

---

## Notes

- **Ownership**  
  The repository retains sole ownership of each `AbstractExtractor` via `std::unique_ptr`. Callers cannot modify or delete the extractor objects; they may only invoke `const` or non-`const` methods (depending on the extractor’s API) on each pointer.

- **Immutability of Container**  
  Because the method returns a **const** reference, you cannot add, remove, or reorder elements in the vector. Attempting to cast away constness and modify it leads to undefined behavior.

- **Empty Repository**  
  If no extractors have been registered, the returned vector reference is valid but empty (`size() == 0`).

- **Thread Safety**  
  This accessor is thread‑safe for concurrent reads, provided no other thread is mutating the repository (i.e., adding or removing extractors). If extractors are added/removed concurrently, external synchronization is required.

- **Performance**  
  Returning a const reference avoids copying the entire vector and its `unique_ptr` elements. This is efficient for high-frequency polling or iteration scenarios.

---

*End of documentation.*

# extractorsForNode

## `extractorsForNode`

### Overview
`extractorsForNode` populates a caller-provided list with pointers to extractors capable of handling a given document node. It iterates through the repository’s registered extractors, checks whether each can operate on the provided node, and inserts matching extractors into the output list while maintaining sort order and avoiding duplicates. This allows clients to obtain an ordered set of suitable extractors for a particular document node without owning or copying the extractors themselves.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `node` | `const ExtractorDocumentNode&` | The document node for which suitable extractors are requested. The node is inspected via each extractor’s `canHandle` method to determine eligibility. |
| `extractors` | `std::vector<const AbstractExtractor*>&` | An output container that receives pointers to extractors that can handle the node. The vector is assumed to already be sorted; new entries are inserted in order, and duplicates are avoided. The vector is modified in place.

### Returns
This method returns `void`. Matching extractor pointers are inserted into the `extractors` vector as a side effect.

### Exceptions / Errors
- No exceptions are thrown by this method.
- The caller must ensure that `extractors` is valid and that its current contents remain sorted; otherwise, uniqueness checks based on `std::lower_bound` may behave unexpectedly.

### Examples

#### Example 1: Gathering extractors for a parsed node
```cpp
ExtractorDocumentNode documentNode = parser.parse("..."); // returns a valid node
std::vector<const AbstractExtractor*> availableExtractors;

// Populate repository earlier
extractorRepo.extractorsForNode(documentNode, availableExtractors);

// Use gathered extractors to process the node
for (const auto *extractor : availableExtractors) {
    extractor->extract(documentNode);
}
```
In this example, `availableExtractors` is filled with extractors capable of handling `documentNode`. The repository ensures no duplicate pointers are inserted even if the same extractor can handle multiple aspects of the node.

#### Example 2: Maintaining a shared list across multiple queries
```cpp
std::vector<const AbstractExtractor*> sharedExtractors;

// First query
extractorRepo.extractorsForNode(nodeA, sharedExtractors);
// sharedExtractors now contains extractors for nodeA

// Later on, reuse the same vector for another node; duplicates won't be reinserted
extractorRepo.extractorsForNode(nodeB, sharedExtractors);
```
Here, the vector `sharedExtractors` is reused between calls. Because the method deduplicates insertions and keeps the vector sorted, previously inserted pointers remain valid, and only newly applicable extractors are appended in order.

### Notes
- The method assumes that `extractors` is kept sorted, as it uses `std::lower_bound` to find the insertion point. An unsorted vector may break the duplicate avoidance logic.
- Extractors are stored as pointers in the repository (`d->m_extractors`), and this method exposes raw pointers without transferring ownership. Callers must not delete these pointers.
- `node.isNull()` is checked first to avoid unnecessary work; when the node is null, the function returns early and leaves the `extractors` vector unchanged.
- The deduplication logic ensures that if an extractor is already present in `extractors`, it is not reinserted, which preserves the vector’s set semantics without requiring additional data structures.

# extractorByName

```markdown
# `extractorByName`

## Overview
Retrieve an extractor implementation from the repository by its name. `extractorByName` performs a binary search on the internally maintained, name-sorted list of extractors and returns the matching `AbstractExtractor` instance if one exists. This enables efficient lookup without exposing the internal storage details.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `name` | `QStringView` | The name of the extractor to locate. The search is case-sensitive and expects the extractors’ names to be stored in sorted order within the repository. |

## Returns
| Type | Description |
|------|-------------|
| `const AbstractExtractor*` | Pointer to the matching extractor if found; otherwise, returns `nullptr`. Ownership remains with the repository, so the caller must not delete the pointer. |

## Exceptions / Errors
- No exceptions are thrown directly by `extractorByName`. It relies on the repository’s internal state being valid (e.g., the extractor list being sorted and populated).
- If the repository is empty or the name is not found, the function safely returns `nullptr`.

## Examples

### Example 1: Fetching a Known Extractor
```cpp
QStringView extractorName = "domParser";
if (auto extractor = repository.extractorByName(extractorName)) {
    extractor->parse(document);
} else {
    qWarning() << "Extractor" << extractorName << "not found.";
}
```
In this example, the `domParser` extractor is retrieved and used to parse a document. If the extractor does not exist, the code logs a warning.

### Example 2: Validating Extractor Existence Before Use
```cpp
if (repository.extractorByName("imageMetadata")) {
    qDebug() << "imageMetadata extractor is available for use.";
} else {
    qDebug() << "imageMetadata extractor is unavailable.";
}
```
Use this pattern when you only need to confirm the presence of an extractor without invoking it immediately.

## Notes
- The repository stores extractors in a `std::vector<std::unique_ptr<AbstractExtractor>>` sorted by name. The binary search performed by `std::lower_bound` assumes this ordering for correctness and efficiency.
- The comparison lambda compares extractor names (via `lhs->name()`) against the provided `QStringView`. It avoids copying strings by relying on implicit comparisons between `QString` and `QStringView`.
- Returning a raw pointer keeps the API lightweight; however, callers must not assume ownership, as the repository manages extractor lifetimes.
- This method is thread-safe only insofar as the repository is not modified concurrently; callers should ensure read/write synchronization if the repository can be updated.

# loadScriptExtractors

# `loadScriptExtractors`

## Overview
`loadScriptExtractors` is responsible for discovering and loading script extractors from a predefined set of directories, merging the application’s embedded extractor definitions with any additional paths provided at runtime. It iterates over JSON files representing extractor metadata, parses them, and instantiates `ScriptExtractor` objects using the parsed data before registering them via `addExtractor`. Both single-object and array-based extractors are supported, allowing multiple extractor definitions per file.

## Parameters
This function does not accept any parameters.

| Name | Type | Description |
|------|------|-------------|
| _None_ | — | _No parameters are required._ |

## Returns
| Type | Description |
|------|-------------|
| `void` | The function performs side effects by loading extractors into the repository; it does not return a value. |

## Exceptions / Errors
While the function does not throw exceptions, it handles several error conditions and logs warnings via `qCWarning(Log)`:
- If a JSON file cannot be opened for reading, it is skipped silently.
- If the JSON content is invalid or unparseable, a warning is logged with the associated file path and error message.
- If a `ScriptExtractor` instance cannot successfully load metadata (for either single objects or array entries), a warning is logged, and that extractor is skipped.
- If a JSON document does not represent either an object or array, a warning is logged noting invalid extractor metadata.

## Examples

### Example 1: Default extractor loading
```cpp
// During initialization of ExtractorRepositoryPrivate:
loadScriptExtractors();
// This populates the repository with all extractors found in the
// standard data locations, embedded resources, and additional search paths.
```

### Example 2: After appending custom directories
```cpp
m_extraSearchPaths.append("/home/user/myextractors");
loadScriptExtractors();
// Custom JSON extractor definitions stored in /home/user/myextractors
// will now be merged with the default extractor set.
```

## Notes
- The search paths include:
  - Any directories explicitly added to `m_extraSearchPaths`.
  - Each location returned by `QStandardPaths::standardLocations(QStandardPaths::GenericDataLocation)` appended with `/kitinerary/extractors`.
  - The embedded resource path `:/org.kde.pim/kitinerary/extractors`.
- JSON files are expected to have a `.json` extension; files without it are skipped.
- When a JSON document contains an array of extractor definitions, each entry is loaded separately, and the index is passed to `ScriptExtractor::load` unless there is only one element (in which case `-1` is used as a sentinel).
- Logging provides visibility into skipped or malformed extractor definitions without interrupting the loading of valid extractors.

# it

# `it`

```cpp
QDirIterator it(dir, QDir::Files);
```

---

## Overview

Constructs a `QDirIterator` instance named `it` that iterates over **file** entries in the directory represented by `dir`. Unlike `QDir::entryList()`, which loads all entries into memory at once, `QDirIterator` provides a forward‐only, on‑demand API for directory traversal. In this particular call, only regular files (no directories or special entries) are returned.

---

## Parameters

| Name           | Type                | Description                                                                                 |
| -------------- | ------------------- | ------------------------------------------------------------------------------------------- |
| `dir`          | `QDir`              | The directory to scan. Must represent a valid path on the filesystem (absolute or relative). |
| `QDir::Files`  | `QDir::Filters`     | A filter flag that limits iteration to **regular files** only. (`QDir::Filters` is a typedef for `QFlags<QDir::Filter>`.) |

---

## Returns

| Return Type     | Description                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------- |
| `QDirIterator`  | A newly constructed directory iterator that yields one matching entry at a time from `dir`. |

---

## Exceptions / Errors

`QDirIterator` does **not** throw exceptions on construction. Instead, error conditions are surfaced through its iteration behavior:

- If `dir` **does not exist** or is **not readable**, `it.hasNext()` will immediately return `false`.
- To guard against invalid directories, you should check `dir.exists()` and `dir.isReadable()` before iterating.

---

## Examples

### Example 1: List All Files (Non‑Recursive)

```cpp
#include <QDir>
#include <QDirIterator>
#include <QDebug>

QDir dir("/path/to/my/folder");
if (!dir.exists() || !dir.isReadable()) {
    qWarning() << "Directory is invalid or not readable!";
    return;
}

QDirIterator it(dir, QDir::Files);
while (it.hasNext()) {
    QString filePath = it.next();
    qDebug() << "Found file:" << filePath;
}
```

### Example 2: Recursive Scan for Source Files

```cpp
#include <QDir>
#include <QDirIterator>
#include <QDebug>

QDir dir("/path/to/project");
if (!dir.exists()) {
    qWarning() << "Project directory does not exist!";
    return;
}

QStringList nameFilters;
nameFilters << "*.cpp" << "*.h";

QDirIterator it(
    dir.absolutePath(),                // path to scan
    nameFilters,                       // QStringList of filename patterns
    QDir::Files | QDir::NoSymLinks,    // filters: only files, skip symlinks
    QDirIterator::Subdirectories       // iterator flags: recurse into subdirectories
);

while (it.hasNext()) {
    qDebug() << "Source file:" << it.next();
}
```

---

## Notes

- **Default Iterator Flags**  
  The two-argument constructor shown uses the default `QDirIterator::NoIteratorFlags`. To include subdirectories, follow symlinks, etc., use the four-argument constructor overload.
  
- **Forward‑Only**  
  Once you call `it.next()`, the iterator advances and cannot be rewound. Construct a new `QDirIterator` to restart.

- **Performance**  
  `QDirIterator` streams directory entries on demand, making it more memory‑efficient for large directories compared to `QDir::entryList()`.

- **Thread Safety**  
  Instances of `QDirIterator` are not inherently thread‑safe. Do not share the same iterator across threads without synchronization.

- **Combining Filters**  
  You can combine filters with the bitwise OR operator (e.g., `QDir::Files | QDir::NoDotAndDotDot`) to fine‑tune which entries are returned.

# file

```markdown
# `file`

```cpp
QFile file(const QString &fileName);
```

---

## Overview

The `file()` helper function constructs and returns a `QFile` object associated with the given filesystem path. The returned `QFile` instance can then be opened for reading, writing, or other I/O operations by invoking its `open()` method with the appropriate flags.

---

## Parameters

| Name       | Type                | Description                                           |
|------------|---------------------|-------------------------------------------------------|
| `fileName` | `const QString &`   | Path to the target file (absolute or relative).       |

---

## Returns

**Type:** `QFile`  
**Description:** A `QFile` object referencing the file at `fileName`.  
> **Note:** Construction does *not* open the file. You must call `open()` with the desired `QIODevice::OpenMode` flags before performing any read/write operations.

---

## Exceptions / Errors

- **Constructor Errors:** The `file()` function and underlying `QFile` constructor do **not** throw C++ exceptions.
- **Runtime Errors:** Subsequent calls to `open()`, `read()`, `write()`, etc., may fail. In those cases:
  - Check `file.error()` for the `QFile::FileError` enum value.
  - Retrieve a human‑readable message via `file.errorString()`.

---

## Examples

### Example 1: Reading from a Text File

```cpp
#include <QFile>
#include <QTextStream>
#include <QDebug>

// ...

QFile logFile = file("logs/app.log");
if (logFile.open(QIODevice::ReadOnly | QIODevice::Text)) {
    QTextStream in(&logFile);
    while (!in.atEnd()) {
        QString line = in.readLine();
        qDebug() << line;
    }
    logFile.close();
} else {
    qWarning() << "Failed to open file for reading:" << logFile.errorString();
}
```

### Example 2: Appending to a File

```cpp
#include <QFile>
#include <QTextStream>
#include <QDateTime>
#include <QDebug>

// ...

QFile report = file("/var/reports/daily.txt");
if (report.open(QIODevice::WriteOnly | QIODevice::Append | QIODevice::Text)) {
    QTextStream out(&report);
    out << "Entry at " << QDateTime::currentDateTime().toString() << "\n";
    report.close();
} else {
    qCritical() << "Could not append to report file:" << report.errorString();
}
```

---

## Notes

1. **Thin Wrapper:** This function is simply a convenience wrapper around the `QFile` constructor (`QFile::QFile(const QString &fileName)`).
2. **Opening the File:** Never forget to call `open()` on the returned `QFile` before attempting any I/O.
3. **Threading:** By default, `QFile` I/O is blocking. If you need non‑blocking or asynchronous behavior, perform file operations in a worker thread or use Qt’s asynchronous APIs.
4. **Platform Considerations:**  
   - Make sure the application has the necessary filesystem permissions to read/write the specified path.  
   - On Windows, be mindful of UTF‑16 path handling; on Unix‑like systems, ensure proper encoding of `QString`.
5. **Alternative Usage:** If you prefer not to use this helper, you can directly write:
   ```cpp
   QFile file(fileName);
   ```
   and proceed in exactly the same way.
```


# fi

# `fi` Utility Function

Constructs and returns a `QFileInfo` object for a given file path or name, simplifying downstream file‐metadata queries (existence, size, timestamps, etc.).

---

## Signature

```cpp
#include <QFileInfo>

/**
 * @brief Creates a QFileInfo object for the specified file.
 * @param fileName The path or name of the target file.
 * @return QFileInfo A QFileInfo instance representing the given file.
 */
QFileInfo fi(const QString &fileName);
```

---

## Overview

The `fi` function is a lightweight wrapper around Qt’s `QFileInfo` constructor.  It encapsulates the creation of a `QFileInfo` object, enabling you to quickly retrieve file metadata—such as existence checks, size, permissions, absolute path, and last modification date—without repeating boilerplate code.

---

## Parameters

| Name      | Type           | Description                                                                 |
|:---------:|:--------------:|:----------------------------------------------------------------------------|
| `fileName`| `QString`      | The file path or name to be inspected. Can be absolute or relative.         |

---

## Returns

| Type        | Description                                                                                 |
|:-----------:|:--------------------------------------------------------------------------------------------|
| `QFileInfo` | A `QFileInfo` object initialized with the given `fileName`. Contains metadata and helper methods to inspect that file. |

---

## Exceptions / Errors

- **No exceptions thrown.**  
- `QFileInfo` itself never throws C++ exceptions.  
- If `fileName` is empty or invalid, the returned `QFileInfo` will represent a non‐existing or malformed file; calls to methods like `exists()` will return `false`.

---

## Examples

### 1. Basic existence and size check

```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QString path = "/home/user/document.txt";
    QFileInfo info = fi(path);

    if (info.exists() && info.isFile()) {
        qDebug() << "File found at:"        << info.absoluteFilePath();
        qDebug() << "Size (bytes):"         << info.size();
        qDebug() << "Last modified on:"     << info.lastModified().toString();
    } else {
        qWarning() << "File does not exist:" << path;
    }

    return 0;
}
```

### 2. Filtering directory entries

```cpp
#include <QDir>
#include <QDebug>

void listTextFilesInDir(const QString &dirPath)
{
    QDir dir(dirPath);
    if (!dir.exists()) {
        qWarning() << "Directory not found:" << dirPath;
        return;
    }

    // Iterate over all entries and use fi() to filter .txt files
    for (const QFileInfo &entry : dir.entryInfoList(QDir::Files | QDir::NoDotAndDotDot)) {
        QFileInfo info = fi(entry.filePath());
        if (info.suffix().toLower() == "txt") {
            qDebug() << "Text file:" << info.fileName()
                     << "(" << info.size() << "bytes )";
        }
    }
}

// Usage:
// listTextFilesInDir("/home/user/documents");
```

---

## Notes

- **Header Dependency**:  
  Make sure to include `<QFileInfo>` where you call `fi()`.
  
- **Qt Module**:  
  `QFileInfo` is provided by the QtCore module. Link against `Qt5::Core` or `Qt6::Core` as appropriate.
  
- **Copy-on-Write Semantics**:  
  `QFileInfo` employs Qt’s implicit sharing (copy-on-write). Passing/returning by value is efficient until you modify the object.
  
- **Relative vs. Absolute Paths**:  
  If you pass a relative path, most `QFileInfo` accessors (e.g., `absoluteFilePath()`) will canonicalize it against the current working directory.
  
- **Symlink Handling**:  
  Use `isSymLink()` and `symLinkTarget()` on the returned `QFileInfo` to detect and resolve symbolic links.

---

*This documentation was generated to provide a clear, concise, and practical guide for using the `fi` helper function, which wraps Qt’s `QFileInfo` constructor.*

# addExtractor

```markdown
## `addExtractor`

### Overview
`addExtractor` inserts a new `AbstractExtractor` into the repository while maintaining the collection sorted by extractor name. It ensures that no two extractors with the same name coexist by performing a binary search for the appropriate insertion point and only inserting when the name is unique.

### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `e` | `std::unique_ptr<AbstractExtractor>&&` | Ownership-transferring pointer to the extractor to insert. The method takes the extractor by rvalue reference, indicating it will assume ownership and move it into the internal container. The pointer must not be null and should point to a properly initialized `AbstractExtractor` instance with a valid `name()`.

### Returns
`void`  
This method does not return a value. It silently short-circuits when an extractor with the same name already exists.

### Exceptions / Errors
- May propagate any exceptions thrown during:
  - `AbstractExtractor::name()` (while comparing names in `std::lower_bound`),
  - `std::lower_bound` itself (e.g., if the comparator throws),
  - `std::vector::insert`, typically `std::bad_alloc` when memory allocation fails.
- The method assumes `e` is non-null; dereferencing a null pointer would lead to undefined behavior.

### Examples

**Example 1: Adding a new extractor**
```cpp
auto extractorRepo = std::make_unique<ExtractorRepositoryPrivate>();

auto extractor = std::make_unique<MyCustomExtractor>("my.extr");
extractorRepo->addExtractor(std::move(extractor));
// After this call, "my.extr" is stored in the sorted extractor list.
```

**Example 2: Preventing duplicate extractor names**
```cpp
auto firstExtractor = std::make_unique<MyCustomExtractor>("shared.name");
extractorRepo->addExtractor(std::move(firstExtractor));

auto duplicateExtractor = std::make_unique<MyCustomExtractor>("shared.name");
extractorRepo->addExtractor(std::move(duplicateExtractor));
// The second extractor is not inserted, because an extractor with that name already exists.
```

### Notes
- The method keeps `m_extractors` sorted lexicographically by `AbstractExtractor::name()` using `std::lower_bound`. This ensures efficient subsequent searches or inserts.
- Because extractors are stored as `std::unique_ptr<AbstractExtractor>`, ownership is transferred into the repository; callers should not use the pointer after passing it to `addExtractor`.
- Duplicate names are silently ignored, so callers should verify whether the insert succeeded by checking the repository state if needed.
- Using a move-only type as a sort key is handled via the custom comparator capturing `lhs` and `rhs` by reference in `std::lower_bound`.
- The implementation relies on `std::vector::insert` to place the extractor at the correct position. Users should consider reserve/growth strategies if inserting many extractors at once to avoid repeated reallocations.
```

# additionalSearchPaths

# `ExtractorRepository::additionalSearchPaths()`

Retrieves the list of additional file‐system paths that the `ExtractorRepository` will search when looking up extractor definitions or related resources.

---

## Overview

The `additionalSearchPaths()` member function returns a copy of the internally stored list of extra search directories that have been registered with the `ExtractorRepository`. These paths augment the repository’s default search locations, allowing clients to direct the repository to custom or third‑party extractor definitions.

---

## Declaration

```cpp
#include <QStringList>

class ExtractorRepository
{
public:
    // …

    /**
     * @brief Returns the list of extra search paths.
     * @return A QStringList containing every additional directory
     *         that the repository will search.
     */
    QStringList additionalSearchPaths() const;

    // …
};
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

| Type         | Description                                                                 |
|:------------:|:----------------------------------------------------------------------------|
| `QStringList`| A list of zero or more directory paths (`QString`s). Each path was previously added via the appropriate setter or “add path” method. |

---

## Exceptions / Error Handling

This function is guaranteed **not** to throw. It simply returns a copy of the internal `QStringList` of extra search paths. If no extra paths have been added, it returns an empty list (`QStringList{}`).

---

## Examples

### Example 1: Querying and printing all extra search paths

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "ExtractorRepository.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    ExtractorRepository repo;
    // Assume some paths were added earlier via repo.addExtraSearchPath(...)
    QStringList extraPaths = repo.additionalSearchPaths();

    if (extraPaths.isEmpty()) {
        qDebug() << "No additional search paths configured.";
    } else {
        qDebug() << "Additional search paths:";
        for (const QString &path : extraPaths) {
            qDebug() << "  -" << path;
        }
    }

    return 0;
}
```

### Example 2: Combining default and extra search paths

```cpp
#include <QDebug>
#include "ExtractorRepository.h"

void printAllSearchPaths(const ExtractorRepository &repo)
{
    // Hypothetical method to get default search paths
    QStringList allPaths = repo.defaultSearchPaths();
    allPaths.append(repo.additionalSearchPaths());

    qDebug() << "Complete set of search paths:";
    for (const QString &p : allPaths) {
        qDebug() << p;
    }
}

int main()
{
    ExtractorRepository repo;
    repo.addExtraSearchPath("/usr/local/share/myextractors");
    repo.addExtraSearchPath("/home/user/custom_extractors");

    printAllSearchPaths(repo);
    return 0;
}
```

---

## Notes

- **Implicit Sharing**  
  `QStringList` is an implicitly shared Qt container. Calling `additionalSearchPaths()` returns a shallow copy of the list—subsequent modifications to the returned list do **not** affect the repository’s internal data, and vice versa, until a write operation (e.g., `append()`, `removeAt()`) is performed.
  
- **Thread Safety**  
  If your application accesses or mutates the repository from multiple threads, ensure proper synchronization around any functions that modify the internal path list (e.g., `addExtraSearchPath()`, `clearExtraSearchPaths()`), even though `additionalSearchPaths()` itself is a `const` method.

- **Related Methods**  
  - `addExtraSearchPath(const QString &path)`  
  - `setExtraSearchPaths(const QStringList &paths)`  
  - `clearExtraSearchPaths()`

---

*End of documentation for `ExtractorRepository::additionalSearchPaths()`.*

# setAdditionalSearchPaths

```markdown
# `ExtractorRepository::setAdditionalSearchPaths`

---

## Overview
`setAdditionalSearchPaths` is a setter on the `ExtractorRepository` class that allows clients to specify one or more additional directories to scan for extractor plugins or modules. By default, `ExtractorRepository` uses a predefined set of locations; this method lets you augment (or replace) those defaults with your own custom search paths.

---

## Syntax
```cpp
void ExtractorRepository::setAdditionalSearchPaths(const QStringList& searchPaths);
```

---

## Parameters

| Name           | Type           | Description                                                                                   |
| -------------- | -------------- | --------------------------------------------------------------------------------------------- |
| `searchPaths`  | `QStringList`  | A list of filesystem paths (directories) to search for extractor files.                       |

- Each entry in `searchPaths` should be a valid absolute or relative directory path.
- Passing an empty `QStringList` clears any previously set additional search paths.

---

## Returns
**Return type:** `void`  
This method does not return a value.

---

## Exceptions / Errors
- **No exceptions thrown**  
  The method simply stores the provided list; it does *not* validate that the directories exist or are readable.
- **Invalid or inaccessible paths**  
  If a path in `searchPaths` is invalid, non‑existent, or not readable, subsequent calls such as `loadExtractors()` may silently ignore extractors in those locations. Ensure paths are correct before setting them.

---

## Examples

### Example 1: Adding a Single Custom Directory
```cpp
#include <QStringList>
#include "ExtractorRepository.h"

int main()
{
    ExtractorRepository repo;
    QStringList extraPaths;
    extraPaths << "/usr/local/share/my_extractors";

    // Add one extra search path for custom extractors
    repo.setAdditionalSearchPaths(extraPaths);

    // Now load extractors (including those in /usr/local/share/my_extractors)
    repo.loadExtractors();
    return 0;
}
```

### Example 2: Overwriting Previously Set Paths
```cpp
#include <QDir>
#include <QStringList>
#include "ExtractorRepository.h"

// Configure two custom extractor directories and replace any old additional paths
void configureCustomExtractors(ExtractorRepository &repo)
{
    QStringList newPaths = {
        QDir::homePath() + "/.config/myapp/extractors",
        "/opt/custom_extractors"
    };

    repo.setAdditionalSearchPaths(newPaths);
}

int main()
{
    ExtractorRepository repo;

    // Reset and apply new custom search paths
    configureCustomExtractors(repo);

    // Proceed to load or enumerate extractors from all search paths
    repo.loadExtractors();
    return 0;
}
```

---

## Notes
- **Thread Safety**  
  This setter is *not* inherently thread‑safe. If multiple threads might modify the search paths concurrently, guard calls with your own synchronization primitives.
- **Implicit Sharing**  
  `QStringList` in Qt is implicitly shared (copy‑on‑write). Assigning or passing a `QStringList` is efficient (O(1) until you modify it).
- **Default Search Paths**  
  Calling `setAdditionalSearchPaths` does *not* remove or change the repository’s internal default search locations; it only manages the “extra” paths you explicitly provide.
- **Persistence**  
  The extra search paths are held in memory only. To persist them across application sessions, serialize them (e.g., in a config file) and reapply on startup.
- **No Path Normalization**  
  This method does not normalize or canonicalize the input paths. Be mindful of trailing slashes, “.”/“..” segments, and platform‑specific separators.

---
```

# extractorToJson

# `ExtractorRepository::extractorToJson`

```cpp
QJsonValue ExtractorRepository::extractorToJson(const ScriptExtractor *extractor) const;
```

---

## Overview

The `extractorToJson` method serializes one or more `ScriptExtractor` objects that share the same **file name** as the supplied `extractor`.  It scans the repository’s internal list of extractors, replaces any existing extractor with the same name (if present), or appends the new one if there is no match.  Finally, it returns either:

- A **single** `QJsonObject` (wrapped in a `QJsonValue`) when exactly one extractor matches the file name, or  
- A **QJsonArray** of `QJsonObject`s when multiple extractors match.

This is useful for exporting or updating the JSON representation of script extractors grouped by their source file.

---

## Parameters

| Parameter  | Type                                  | Description                                                                                      |
|:----------:|:--------------------------------------|:-------------------------------------------------------------------------------------------------|
| `extractor`| `const ScriptExtractor *`             | Pointer to the `ScriptExtractor` to serialize and merge. Must not be `nullptr`.                 |

---

## Returns

**Type:** `QJsonValue`

A JSON representation of the extractor(s) matching `extractor->fileName()`:

- **Single Match**: Returns a single `QJsonObject` (via `QJsonValue::Object`).
- **Multiple Matches**: Returns a `QJsonArray` containing one `QJsonObject` per matching extractor.

---

## Exceptions / Errors

- **Undefined Behavior**: If `extractor == nullptr`, dereferencing (`extractor->fileName()`, `extractor->name()`, `extractor->toJson()`) leads to undefined behavior (typically a crash).
- The method itself does **not** throw any Qt exceptions; it relies on Qt’s JSON classes (`QJsonValue`, `QJsonArray`, `QJsonObject`) and implicit sharing.

---

## Examples

### Example 1: Single Extractor → JSON Object

```cpp
#include <QDebug>
#include <QJsonDocument>
#include "extractorrepository.h"
#include "scriptextractor.h"

// Assume repository is already populated (or empty).
ExtractorRepository repository;

// Create a new extractor for "example.js".
auto myExtractor = std::make_unique<ScriptExtractor>("C:/scripts/example.js", "MyExtractor");
// Configure rules, patterns, etc.
myExtractor->setRule("pattern", "\\w+");

// Serialize: no existing extractor uses "example.js", so result is one object.
QJsonValue jsonVal = repository.extractorToJson(myExtractor.get());

if (jsonVal.isObject()) {
    QJsonObject obj = jsonVal.toObject();
    qDebug().noquote() << QJsonDocument(obj).toJson(QJsonDocument::Indented);
}
```

### Example 2: Multiple Extractors → JSON Array

```cpp
#include <QDebug>
#include <QJsonDocument>
#include "extractorrepository.h"
#include "scriptextractor.h"

// Repository already contains two extractors for the same file:
ExtractorRepository repository;

// Update the extractor named "Second" in "shared.js".
auto updated = std::make_unique<ScriptExtractor>("C:/scripts/shared.js", "Second");
updated->setRule("newRule", ".*");

// Serialize: finds both "First" and "Second", replaces "Second" with `updated`.
QJsonValue result = repository.extractorToJson(updated.get());

if (result.isArray()) {
    QJsonArray arr = result.toArray();
    qDebug().noquote() << QJsonDocument(arr).toJson(QJsonDocument::Indented);
}
```

---

## Notes

1. **Grouping by `fileName()`**  
   Only extractors whose `fileName()` equals `extractor->fileName()` are considered for replacement or inclusion.
2. **Replacement Logic**  
   If an existing extractor in the repository has the **same** `name()` as the incoming one, it is replaced (its JSON is overwritten).  
3. **Guaranteed Inclusion**  
   If no matching extractor (by name) is found, the incoming extractor is appended to the JSON array so it always appears in the result.
4. **Return-Value “Unwrapping”**  
   To simplify downstream code, a single-element array is “unwrapped” and returned as a lone `QJsonObject`. Use `isArray()` vs. `isObject()` on the `QJsonValue` to distinguish.
5. **Complexity**  
   Linear in the number of extractors stored (`O(n)`), where *n* = `d->m_extractors.size()`.

---

*End of documentation for `ExtractorRepository::extractorToJson`.*

# loadAll

# `loadAll`

---

## Overview

The `loadAll` method is responsible for loading **all** configured resources (such as configurations, assets, or data files) into memory. It is typically invoked during application initialization or when a complete refresh of resources is required at runtime. This ensures that the application has immediate access to every resource it needs for correct operation.

---

## Declaration

```cpp
void loadAll();
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | (none)      |

---

## Return Value

| Return Type | Description                           |
|-------------|---------------------------------------|
| `void`      | No return value; on success, all resources are loaded into memory. |

---

## Exceptions / Errors

`loadAll` may throw exceptions (or propagate errors) in the following scenarios:

| Exception Type                | Condition                                                             |
|-------------------------------|-----------------------------------------------------------------------|
| `std::ios_base::failure`      | Thrown if a file cannot be opened or read (e.g., missing or unreadable file). |
| `ConfigParseException`        | Custom exception thrown when a configuration/data file has invalid syntax or schema. |
| `ResourceNotFoundException`   | Custom exception indicating that a required resource (image, sound, etc.) is missing. |
| `std::bad_alloc`              | Thrown if the system runs out of memory during resource allocation.    |
| `std::runtime_error`          | Generic failure for any other unexpected condition.                    |

> **Note:** The exact exception types may vary depending on your implementation and error-handling strategy. Ensure you catch and handle these exceptions appropriately in your application.

---

## Examples

Below are two practical usage examples of `loadAll`. Adjust the class or namespace names to fit your project structure.

### Example 1: Basic Initialization

```cpp
#include "ResourceManager.h"
#include <iostream>

int main() {
    try {
        ResourceManager resourceManager;
        resourceManager.loadAll();  // Load all resources at startup
        std::cout << "All resources loaded successfully.\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to load resources: " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }

    // Proceed with application logic...
    return EXIT_SUCCESS;
}
```

### Example 2: Reloading Resources at Runtime

```cpp
#include "ConfigManager.h"
#include <iostream>
#include <thread>
#include <chrono>

void hotReloadConfigs(ConfigManager& cfgMgr) {
    try {
        cfgMgr.loadAll();  // Reload all configuration files
        std::cout << "[HotReload] Configurations refreshed.\n";
    }
    catch (const ConfigParseException& e) {
        std::cerr << "[HotReload] Parse error: " << e.what() << std::endl;
    }
    catch (const std::exception& e) {
        std::cerr << "[HotReload] Unexpected error: " << e.what() << std::endl;
    }
}

int main() {
    ConfigManager cfgManager;
    cfgManager.loadAll();  // Initial load

    // Simulate a background thread that reloads configs every 60 seconds
    std::thread reloader([&](){
        while (true) {
            std::this_thread::sleep_for(std::chrono::seconds(60));
            hotReloadConfigs(cfgManager);
        }
    });

    // Application main loop...
    reloader.join();
    return 0;
}
```

---

## Notes

- **Thread Safety**  
  `loadAll` is **not** guaranteed to be thread‑safe. If you need to call it from multiple threads, protect calls with a mutex or ensure that only one thread invokes it at a time.

- **Idempotence**  
  Consecutive calls to `loadAll` should not duplicate resources in memory. Internally, implementations often clear existing data structures before loading to maintain idempotence.

- **Performance Considerations**  
  - Loading all resources can be time‑consuming. Consider showing a splash screen or progress bar during this operation in GUI applications.
  - For large datasets, you may want to split `loadAll` into smaller chunks (e.g., `loadTextures()`, `loadAudio()`) to allow more granular progress reporting.

- **Error Recovery**  
  Decide on a strategy for partial failures (e.g., skip missing files vs. abort everything). Consistent error-handling policies make debugging and maintenance easier.

- **Configuration**  
  The behavior of `loadAll` (e.g., search paths, file formats) is often driven by a configuration file or environment variables. Ensure these are set up correctly before invoking `loadAll`.

---

**End of Documentation**  
— *Comprehensive guide for the `loadAll` method.*

# initBuiltInExtractors

```markdown
# `initBuiltInExtractors`

---

## Overview

`initBuiltInExtractors` is a utility function that registers and initializes all of the built‑in extractor implementations in the global extractor registry. It must be called once (typically at application startup) before any extractor-based operations can be performed. This setup allows downstream code to look up and instantiate extractors by name (or by inferred type) without having to manually register each implementation.

---

## Function Signature

```cpp
void initBuiltInExtractors();
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

---

## Returns

| Type | Description                              |
|------|------------------------------------------|
| void | Does not return a value.                 |

---

## Exceptions / Errors

Although `initBuiltInExtractors` is designed to be safe and idempotent, under certain failure conditions it may throw a runtime exception:

| Exception Type        | Condition                                                                 |
|-----------------------|---------------------------------------------------------------------------|
| `std::runtime_error`  | - A built‑in extractor failed to register (e.g., name collision).         |
|                       | - Underlying resources (memory, locks) could not be allocated or acquired. |

> **Note:** In most robust frameworks, this function is wrapped in a try/catch at the top level of the application to log and handle initialization failures gracefully.

---

## Examples

Below are two typical usage scenarios demonstrating how to invoke `initBuiltInExtractors` in your application.

### Example 1: Basic Application Startup

```cpp
#include <iostream>
#include "ExtractorRegistry.hpp"  // Assumes this header declares initBuiltInExtractors

int main() {
    try {
        // Initialize all built-in extractors before use.
        initBuiltInExtractors();
        std::cout << "Built-in extractors initialized successfully.\n";

        // Now you can request or construct extractors by name/type:
        auto extractor = ExtractorRegistry::instance().create("JsonFieldExtractor");
        extractor->extract(...);

    } catch (const std::exception& ex) {
        std::cerr << "Failed to initialize extractors: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    // Continue with the rest of the application...
    return EXIT_SUCCESS;
}
```

### Example 2: Lazy Initialization in a Factory Wrapper

```cpp
#include "ExtractorRegistry.hpp"
#include "CustomExtractorFactory.hpp"

class CustomPipeline {
public:
    CustomPipeline() {
        // Ensure built-in extractors are in place before any sub‐factory logic.
        initBuiltInExtractors();
    }

    void run() {
        // Mix built-in and custom extractors in one pipeline:
        auto jsonEx = ExtractorRegistry::instance().create("JsonFieldExtractor");
        auto customEx = CustomExtractorFactory::create("MyDomainSpecificExtractor");
        jsonEx->extract(data);
        customEx->extract(data);
    }
};

// Usage:
CustomPipeline pipeline;
pipeline.run();
```

---

## Notes

- **Idempotency:**  
  Calling `initBuiltInExtractors()` multiple times is safe. The function typically guards against duplicate registrations internally (e.g., via a static “already initialized” flag).

- **Thread Safety:**  
  It is recommended to invoke this function at program startup (single-threaded context) to avoid potential race conditions. If you must call it in a multithreaded environment, ensure external synchronization.

- **Extensibility:**  
  After calling this function, clients can also register their own custom extractors with:
  ```cpp
  ExtractorRegistry::instance().registerExtractor("MyExtractor", []() { return std::make_unique<MyExtractor>(); });
  ```

- **Implementation Details:**  
  Internally, this function typically:
  1. Instantiates each built‑in extractor class (or registers a factory lambda).  
  2. Inserts the factory into a global/flyweight registry under a unique key.  
  3. Handles duplicate‐key detection and resource cleanup upon failure.

- **Use Cases:**  
  - Plug‑and‑play extraction modules for data‐processing pipelines.  
  - Preloading serialization/deserialization handlers (JSON, XML, CSV, etc.).  
  - Machine‑learning feature extractors that can be referenced by string identifiers.

---

*Document generated by the engineering documentation toolset.*  
```

# loadScriptExtractors

# `loadScriptExtractors`

---

## Overview

The `loadScriptExtractors` function initializes and loads all registered script extractor modules/plugins into the host application. Script extractors are responsible for parsing, interpreting, or extracting metadata and executable code segments from various scripting languages (e.g., JavaScript, Python, Lua). This method is typically invoked during application startup or when the scripting subsystem is (re)initialized, ensuring that the latest set of extractor implementations are available for use.

---

## Syntax

```cpp
void loadScriptExtractors();
```

---

## Parameters

This function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                             |
|-------------|-----------------------------------------|
| `void`      | This function does not return a value. |

---

## Exceptions / Errors

Although `loadScriptExtractors` itself does not return an error code, it may throw exceptions under the following conditions:

| Exception Type        | Description                                                                 |
|-----------------------|-----------------------------------------------------------------------------|
| `std::runtime_error`  | Thrown if a required extractor directory or configuration file cannot be found or opened. |
| `std::invalid_argument` | Thrown if an extractor plugin fails validation (e.g., missing required interface). |
| `std::exception`      | Any other unexpected error encountered while loading or registering extractors. |

> **Note:** The concrete exception types and messages will depend on the underlying plugin manager or file-system API used in your codebase.

---

## Examples

### Example 1: Basic Initialization

```cpp
#include "ScriptManager.h"

int main() {
    ScriptManager scriptMgr;

    try {
        // Initialize the scripting subsystem and load all extractor plugins.
        scriptMgr.loadScriptExtractors();
        std::cout << "Script extractors loaded successfully." << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to load script extractors: " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }

    // Continue with application logic...
    return EXIT_SUCCESS;
}
```

### Example 2: Reloading Extractors at Runtime

```cpp
#include "ScriptManager.h"

// Assume scriptMgr is a global or singleton instance.
extern ScriptManager scriptMgr;

// Reload extractors after a configuration change
void onConfigChange() {
    try {
        // Clear out old extractors (if applicable)
        scriptMgr.clearExtractors();

        // Load the newly added/updated script extractors
        scriptMgr.loadScriptExtractors();
        std::cout << "Script extractors reloaded." << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "Error reloading extractors: " << ex.what() << std::endl;
    }
}
```

---

## Notes

- **Discovery Mechanism**  
  Most implementations scan a predefined directory (e.g., `plugins/script_extractors/`) or read from a configuration file listing extractor modules. Ensure your application’s working directory or configuration points to the correct extractor location.

- **Plugin Interface**  
  Script extractors must conform to a known interface or abstract base class (for example, `IScriptExtractor`). If an extractor does not implement all required methods (e.g., `extract()`, `language()`), it will be skipped or cause an exception during loading.

- **Thread Safety**  
  If your application loads or reloads extractors at runtime from multiple threads, guard calls to `loadScriptExtractors()` (and any associated registry) with appropriate synchronization primitives (e.g., mutexes).

- **Error Handling Strategy**  
  Decide whether failures to load certain extractors should be fatal or can be tolerated. You may want to catch and log per-plugin errors rather than aborting the entire loading process.

- **Performance Considerations**  
  Loading extractors often involves dynamic library scanning and symbol lookup; depending on the number of plugins and the platform, this can be an expensive operation. Invoke this method sparingly (usually once at startup).

---

*End of documentation for `loadScriptExtractors`.*


# addExtractor

# `addExtractor`

Registers a new extractor with the extraction manager or pipeline, taking ownership of the extractor instance. This function enables you to build up a chain or collection of `AbstractExtractor`‑derived objects which will later be invoked to process or extract data.

---

## Function Signature

```cpp
void addExtractor(std::unique_ptr<AbstractExtractor>&& e);
```

---

## Overview

The `addExtractor` method accepts an rvalue reference to a `std::unique_ptr<AbstractExtractor>`, transfers ownership of that extractor into the internal storage, and makes it available for subsequent extraction operations. This approach guarantees:

- **Exclusive ownership**: No other part of the code can mistakenly hold or delete the extractor once added.
- **Move semantics**: Optimal performance without unnecessary copies.
- **Lifetime management**: The extractor is automatically destroyed when the manager or pipeline is torn down.

---

## Parameters

| Name | Type                                       | Description                                                                 |
|:----:|:-------------------------------------------|:----------------------------------------------------------------------------|
| `e`  | `std::unique_ptr<AbstractExtractor>&&`     | Rvalue reference to a unique pointer of an `AbstractExtractor`. Ownership is transferred into the manager. Must not be `nullptr`. |

---

## Return Value

```cpp
void
```

This function does **not** return a value.

---

## Exceptions

| Exception Type               | Condition                                                                 |
|:-----------------------------|:--------------------------------------------------------------------------|
| `std::invalid_argument`      | Thrown if the passed-in `std::unique_ptr<AbstractExtractor>` is `nullptr`. |
| `std::runtime_error` _(opt.)_| Can be thrown if a logic error occurs internally (e.g., duplicate ID).    |

> **Note:** The exact exception policy may depend on your implementation. At minimum, you should guard against null pointers.

---

## Examples

### Example 1: Basic Usage with Prebuilt Extractors

```cpp
#include <memory>
#include "ExtractionPipeline.h"
#include "extractors/MetadataExtractor.h"
#include "extractors/TextExtractor.h"

int main() {
    ExtractionPipeline pipeline;

    // Add a metadata extractor for the "Title" field
    pipeline.addExtractor(std::make_unique<MetadataExtractor>("Title"));

    // Add a text extractor for the "Body" field
    pipeline.addExtractor(std::make_unique<TextExtractor>("Body"));

    // Run the pipeline on a document
    Document doc("report.pdf");
    ExtractedData results = pipeline.run(doc);

    // … process results …
    return 0;
}
```

### Example 2: Custom Extractor and Explicit std::move

```cpp
#include <memory>
#include "ExtractionPipeline.h"

// A user-defined extractor
class MyCustomExtractor : public AbstractExtractor {
public:
    MyCustomExtractor(int level) : _level(level) {}
    bool extract(const Document& doc, ExtractionResult& out) override {
        // Custom extraction logic…
        return true;
    }
private:
    int _level;
};

int main() {
    ExtractionPipeline pipeline;

    // Create your custom extractor
    auto customExt = std::make_unique<MyCustomExtractor>(5);

    // Transfer ownership with std::move
    pipeline.addExtractor(std::move(customExt));

    // Later: ensure customExt is nullptr
    assert(!customExt);

    // Execute extraction…
    // pipeline.run(...)
    return 0;
}
```

---

## Notes & Implementation Details

- **Internal Storage**: Typically, extractors are stored in a `std::vector<std::unique_ptr<AbstractExtractor>>` or similar container.
- **Null Check**: Always validate that `e` is not null prior to storing it. Example:
  ```cpp
  void ExtractionPipeline::addExtractor(std::unique_ptr<AbstractExtractor>&& e) {
      if (!e) {
          throw std::invalid_argument("Cannot add a null extractor.");
      }
      _extractors.emplace_back(std::move(e));
  }
  ```
- **Thread Safety**: If you plan to add extractors from multiple threads, guard calls to `addExtractor` with a mutex or other synchronization mechanism.
- **Order of Execution**: Extractors are invoked in the order they were added. Ensure you add them in the logical sequence required for your pipeline.
- **No Copying Allowed**: Passing `std::unique_ptr` by rvalue reference enforces move-only semantics—extractors cannot be shallow-copied or accidentally shared.

---

_By following this documentation, you can safely and effectively register custom or built‑in extractors into your processing pipeline, leveraging C++11 move semantics and RAII for robust resource management._