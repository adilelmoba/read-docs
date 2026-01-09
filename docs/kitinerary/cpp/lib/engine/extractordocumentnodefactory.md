# ExtractorDocumentNodeFactoryStatic

```markdown
# `ExtractorDocumentNodeFactoryStatic` Constructor

## Overview
The `ExtractorDocumentNodeFactoryStatic` constructor initializes a factory object responsible for creating **static** document node extractors. This factory sets up any required internal state or lookup tables so that subsequent calls to create document node extractors can be handled efficiently and consistently across the application.

---

## Syntax
```cpp
ExtractorDocumentNodeFactoryStatic();
```

---

## Parameters
This constructor does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns
This is a constructor, so it does **not** return a value. Instead, it initializes a new instance of the `ExtractorDocumentNodeFactoryStatic` class.

---

## Exceptions / Errors
Currently, this constructor does **not** throw any exceptions. Its initialization logic is guaranteed not to fail under normal conditions. If future implementations introduce dynamically allocated resources or lookup-table loading that can fail, appropriate exception specifications will be added here.

---

## Examples

### Example 1: Basic Instantiation and Usage
```cpp
#include "ExtractorDocumentNodeFactoryStatic.h"
#include "DocumentNodeExtractor.h"

int main() {
    // Create the static factory
    ExtractorDocumentNodeFactoryStatic factory;
    
    // Use the factory to obtain an extractor for a given node type
    auto extractor = factory.createExtractor("HeadingNode");
    if (extractor) {
        extractor->extract(documentRoot);
    }
    
    return 0;
}
```

### Example 2: Storing and Reusing the Factory
```cpp
#include "ExtractorDocumentNodeFactoryStatic.h"
#include <memory>
#include <vector>

int main() {
    // Store factory in a smart pointer for shared ownership
    auto staticFactory = std::make_shared<ExtractorDocumentNodeFactoryStatic>();

    // Suppose we have multiple document nodes to process:
    std::vector<std::string> nodeTypes = {
        "ParagraphNode", "ImageNode", "ListNode"
    };

    // Loop through node types, create and run extractors
    for (const auto& type : nodeTypes) {
        auto extractor = staticFactory->createExtractor(type);
        if (extractor) {
            extractor->extract(someDocument);
        } else {
            std::cerr << "No extractor found for node type: " << type << "\n";
        }
    }

    return 0;
}
```

---

## Notes
- **Stateless vs. Stateful**  
  Although named “static,” this factory can still hold internal lookup tables or configuration data. The term “static” here implies a single shared configuration rather than per-instance tuning.
- **Thread Safety**  
  If you plan to share a single `ExtractorDocumentNodeFactoryStatic` instance across multiple threads, ensure that internal data structures are either read‑only after construction or protected by appropriate synchronization primitives.
- **Extensibility**  
  Future versions of this constructor may accept configuration files or runtime hooks to register custom extractors. Always check the release notes for updates to initialization behavior.
- **Performance**  
  Construction of this factory should be lightweight. If you observe any performance bottlenecks during factory creation, profile the code path inside the constructor—especially any map or registry population.

---

*End of `ExtractorDocumentNodeFactoryStatic` documentation.*
```

# registerProcessor

# `registerProcessor`

Registers a default‑constructed processor of type `T` for a given canonical MIME type (with optional aliases and a fallback type) by forwarding to the core registration API.

---

## Synopsis

```cpp
template<typename T>
inline void registerProcessor(
    QStringView              canonicalMimeType,
    std::initializer_list<QStringView> aliasMimeTypes = {},
    QStringView              fallbackMimeType   = {}
);
```

---

## Overview

The `registerProcessor<T>` helper is an inline convenience wrapper that:

1. Default-constructs an object of type `T`.
2. Forwards the newly created processor to the underlying registration mechanism.
3. Associates it with a **canonical** MIME type.
4. Optionally registers one or more **alias** MIME types.
5. Optionally specifies a **fallback** MIME type to use if none of the registered types match at runtime.

This overload is most useful when your processor type `T` is default‑constructible and you want to avoid explicitly creating a `std::unique_ptr<T>` in client code.

---

## Template Parameters

| Name | Description                                 |
|:----:|:--------------------------------------------|
| `T`  | The concrete processor class being registered. Must be default‑constructible. |

---

## Parameters

| Parameter            | Type                                             | Description                                                                                                                                                  |
|----------------------|--------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `canonicalMimeType`  | `QStringView`                                    | The primary (canonical) MIME type under which this processor will be registered.                                                                             |
| `aliasMimeTypes`     | `std::initializer_list<QStringView>` (optional)  | A list of alternate MIME types (aliases) that should resolve to the same processor instance as the canonical type.                                            |
| `fallbackMimeType`   | `QStringView` (optional)                         | A MIME type to be used as a fallback by the registry if neither the canonical nor any aliases match a queried type at runtime.                                |

---

## Return Value

```cpp
void
```
This function does not return a value. It forwards the responsibility of registration to the underlying `registerProcessor(std::unique_ptr<IProcessor>, ...)` API.

---

## Exceptions / Error Handling

- **Compile-time errors**  
  - If `T` is not default-constructible, this overload will fail to compile.
- **Runtime errors**  
  - Any exceptions thrown by the underlying `registerProcessor(std::unique_ptr<IProcessor>, QStringView, std::initializer_list<QStringView>, QStringView)` implementation (for example, due to duplicate MIME type registration or internal registry errors) will propagate to the caller.

---

## Examples

### 1. Basic Registration with a Single MIME Type

```cpp
#include "ProcessorRegistry.h"
#include "ImageProcessor.h"

// Registers ImageProcessor for "image/png" only:
registerProcessor<ImageProcessor>("image/png");
```

### 2. Registration with Aliases and a Fallback

```cpp
#include "ProcessorRegistry.h"
#include "TextProcessor.h"

// Register TextProcessor for canonical "text/plain", aliases "text/txt" and "plain/text",
// and fallback to "application/octet-stream" if no text type matches.
registerProcessor<TextProcessor>(
    "text/plain",
    { "text/txt", "plain/text" },
    "application/octet-stream"
);
```

### 3. Chaining Multiple Processor Registrations

```cpp
// Register different processors for various image formats:
registerProcessor<JpegProcessor>("image/jpeg", { "image/jpg" });
registerProcessor<PngProcessor>("image/png");
registerProcessor<GifProcessor>("image/gif");
```

---

## Notes

- **Default Construction Requirement**  
  This overload is only available when `T` can be default‑constructed. If you need to pass constructor parameters or perform custom initialization, use the overload that accepts a `std::unique_ptr<T>` directly.
  
- **Inline Forwarder**  
  Being an inline function, it simply wraps the more general registration API:
  ```cpp
  registerProcessor(
      std::make_unique<T>(),
      canonicalMimeType,
      aliasMimeTypes,
      fallbackMimeType
  );
  ```
  This avoids repetitive boilerplate in client code.

- **Ownership & Lifetime**  
  The registry takes ownership of the newly created processor via `std::unique_ptr<T>`. You do not need to manage its lifetime manually.

- **Duplicate MIME Types**  
  Registering the same canonical or alias MIME type multiple times may result in runtime errors or the latter registration overriding the former—depending on the registry’s implementation. Always ensure MIME type uniqueness unless overriding behavior is explicitly desired.

---

_Last updated: YYYY‑MM‑DD_ (adjust date as appropriate)

# ExtractorDocumentNodeFactoryStatic

# `ExtractorDocumentNodeFactoryStatic::ExtractorDocumentNodeFactoryStatic`

---

## Overview

The `ExtractorDocumentNodeFactoryStatic` constructor initializes the static document‐node factory by registering all built‑in node types. It ensures that, as soon as an instance of `ExtractorDocumentNodeFactoryStatic` is created (typically at program startup or as a static/global variable), all supported document nodes (e.g., paragraph, heading, list, etc.) are available for creation through the factory interface.

---

## Prototype

```cpp
ExtractorDocumentNodeFactoryStatic::ExtractorDocumentNodeFactoryStatic();
```

---

## Parameters

This constructor does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

This is a constructor. It does **not** return a value.

---

## Exceptions / Error Handling

Although the constructor itself does not explicitly throw exceptions, the underlying call to `registerBuiltIn()` may throw if:

- Memory allocation fails while registering node types.
- Duplicate registration of a node type is detected (if the implementation guards against it by throwing).

It is therefore recommended to:

- Wrap construction in a try/catch block if you need to handle or log registration failures.
- Ensure that no other thread is attempting to register built‑in nodes concurrently (see **Notes** on thread‐safety below).

---

## Examples

### Example 1: Basic instantiation and usage

```cpp
#include "ExtractorDocumentNodeFactoryStatic.h"
#include "DocumentNode.h"
#include <memory>
#include <iostream>

int main() {
    // Create an instance to register all built-in nodes
    ExtractorDocumentNodeFactoryStatic factory;

    // Now we can create document nodes by name
    std::unique_ptr<DocumentNode> para =
        factory.create("Paragraph");

    if (para) {
        std::cout << "Paragraph node successfully created.\n";
    } else {
        std::cout << "Failed to create Paragraph node.\n";
    }

    return 0;
}
```

### Example 2: Static/global initialization for modular code

```cpp
// In a translation unit (e.g., FactorySetup.cpp)
#include "ExtractorDocumentNodeFactoryStatic.h"

// This static object ensures built‑in nodes are registered
// before main() executes or any other factory usage.
static ExtractorDocumentNodeFactoryStatic s_documentNodeFactoryStatic;

// In another file, you can safely use the factory:
#include "ExtractorDocumentNodeFactoryStatic.h"
#include "DocumentNode.h"

void processDocument() {
    auto node = s_documentNodeFactoryStatic.create("Heading");
    // … do something with node …
}
```

---

## Notes

- **Idempotent Registration**:  
  The `registerBuiltIn()` method is typically implemented to guard against duplicate registrations. Calling the constructor multiple times should not re‑register or corrupt the internal registry of node types.

- **Static Initialization Order**:  
  If you rely on a **static** instance of `ExtractorDocumentNodeFactoryStatic`, be mindful of C++’s static initialization order across translation units. It is recommended to:
  1. Keep the factory instance in a single `.cpp` file.
  2. Expose factory access via a function or reference getter to avoid the “static initialization fiasco.”

- **Thread Safety**:  
  The initial registration (inside the constructor) is **not** guaranteed to be thread-safe if two threads simultaneously construct instances. To avoid races:
  - Perform registration during single-threaded initialization (e.g., before spawning worker threads).
  - Or wrap construction in a thread‑safe singleton mechanism (e.g., using `std::call_once`).

- **Extending Built‑in Nodes**:  
  If you add new built‑in node types in the future, extend the `registerBuiltIn()` implementation (usually found in `ExtractorDocumentNodeFactoryStatic.cpp`) to include your new node registration.

---

*Document generated by expert software engineer documentation guidelines.*

# insertProcessor

```markdown
# `insertProcessor`

## Overview
`insertProcessor` ensures that a new document processor is registered for a specific MIME type, maintaining a sorted registry. It is part of the extractor document node factory infrastructure and prevents duplicate registrations while keeping the processor map ordered by MIME type for efficient lookups.

## Parameters

| Name       | Type                                    | Description |
|------------|-----------------------------------------|-------------|
| `proc`     | `const ExtractorDocumentProcessor *`    | Pointer to the document processor to register. |
| `mimeType` | `QStringView`                           | MIME type string that identifies the processor. The processor will be registered for this type. |
| `procMap`  | `std::vector<ProcessorData> &`          | Reference to the vector holding existing processor registrations. Entries are (`mimeType`, `processor`) pairs sorted by MIME type. |

## Returns
`void`  
This function does not return a value.

## Exceptions/Errors
- No C++ exceptions are thrown.
- When a processor for the given MIME type already exists, the function logs a warning via `qCWarning(Log)` and skips the insertion.

## Examples

### Example 1: Registering a new processor
```cpp
std::vector<ProcessorData> registry;
ExtractorDocumentProcessor *processor = new PdfExtractorProcessor();

insertProcessor(processor, QStringView("application/pdf"), registry);
// The registry now contains the processor at the correct sorted position.
```

### Example 2: Handling duplicate registration
```cpp
ExtractorDocumentProcessor *oldProcessor = new PdfExtractorProcessor();
ExtractorDocumentProcessor *newProcessor = new PdfExtractorProcessor();

insertProcessor(oldProcessor, QStringView("application/pdf"), registry);
insertProcessor(newProcessor, QStringView("application/pdf"), registry);
// A warning is emitted and the new processor is not inserted because the MIME type already exists.
```

## Notes
- The function immediately returns if `mimeType` is empty to avoid registering invalid entries.
- The vector `procMap` is kept sorted by MIME type using `std::lower_bound`, which enables binary search semantics for future lookups.
- Comparison uses `QStringView` semantics and the stored `ProcessorData` keeps a full `QString` copy of the MIME type.
- Duplicate MIME types are detected before insertion, ensuring each type maps to at most one processor.
- Because insertions occur in sorted order, the vector remains ordered without requiring a full re-sort after each addition.
```

# registerProcessor

# `registerProcessor`

## Overview

`ExtractorDocumentNodeFactoryStatic::registerProcessor` registers a new `ExtractorDocumentProcessor` instance into the static factory’s internal lookup tables. It handles:

- **Probe registration**: for sniffing/document detection.
- **MIME‐type mapping**: for direct lookups by canonical or fallback MIME type.
- **Alias mapping**: for associating alternative MIME‐type labels.
- **Fallback ordering**: for prioritized fallback detection.
- **Ownership transfer**: the factory takes ownership of the processor via `std::unique_ptr`.

This function ensures that a processor is discoverable both when probing document data and when directly querying by MIME type (canonical, aliases, or fallback).

---

## Function Signature

```cpp
void ExtractorDocumentNodeFactoryStatic::registerProcessor(
    std::unique_ptr<ExtractorDocumentProcessor>&& processor,
    QStringView canonicalMimeType,
    std::initializer_list<QStringView> aliasMimeTypes,
    QStringView fallbackMimeType
);
```

---

## Parameters

| Name                | Type                                            | Description                                                                                                                                                                                                                      |
|---------------------|-------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `processor`         | `std::unique_ptr<ExtractorDocumentProcessor>&&` | A unique pointer to the document processor being registered. Ownership is transferred into the factory’s `processorPool`.                                                                                                         |
| `canonicalMimeType` | `QStringView`                                   | The primary MIME type under which this processor will be registered and used for both probing and direct lookups. If empty, the processor will not be registered under a canonical MIME type, but aliases and fallback may still apply. |
| `aliasMimeTypes`    | `std::initializer_list<QStringView>`            | A list of alternative MIME‐type labels that map to the canonical MIME type (or to the fallback if the canonical is empty). Useful for recognizing multiple variants or legacy labels.                                           |
| `fallbackMimeType`  | `QStringView`                                   | A fallback MIME type used when no explicit or canonical type matches. Processors registered under this type are consulted in insertion order (priority), not sorted.                                                              |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **No C++ exceptions are thrown.**
- Duplicate registrations at the same MIME‐type level (canonical or fallback) are detected by the underlying `insertProcessor` function, which logs a warning via `qCWarning(Log)` and skips the duplicate entry.
- Empty MIME types are effectively no‐ops for their respective registration steps (i.e., if `canonicalMimeType` or `fallbackMimeType` is empty, only the applicable parts—aliases or probe—are registered).

---

## Examples

### Example 1: Simple PDF Processor Registration

Register a PDF extractor processor without aliases and without a specialized fallback:

```cpp
auto pdfProcessor = std::make_unique<PdfExtractorProcessor>();

// Register under "application/pdf" with no aliases and no fallback.
ExtractorDocumentNodeFactoryStatic::instance().registerProcessor(
    std::move(pdfProcessor),
    QStringView("application/pdf"),
    /*aliasMimeTypes=*/{},
    /*fallbackMimeType=*/QStringView()
);
```

**What happens internally:**
1. The processor is added to the probe registry for sniffing PDF content.
2. It is mapped to `"application/pdf"` for direct lookups.
3. No aliases or fallback entries are created.
4. Ownership of the processor is retained in `processorPool`.

---

### Example 2: Markdown Processor with Aliases and Fallback

Register a Markdown extractor that also handles legacy labels and falls back to plain text if needed:

```cpp
auto mdProcessor = std::make_unique<MarkdownExtractorProcessor>();

ExtractorDocumentNodeFactoryStatic::instance().registerProcessor(
    std::move(mdProcessor),
    QStringView("text/markdown"),
    /*aliasMimeTypes=*/{ QStringView("text/x-markdown"), QStringView("text/md") },
    /*fallbackMimeType=*/QStringView("text/plain")
);
```

**Registration effects:**
1. **Probe registry**: The processor is added for sniffing text/markdown.
2. **Canonical MIME mapping**: Direct mapping under `"text/markdown"`.
3. **Alias mapping**:
   - `"text/x-markdown"` → `"text/markdown"`
   - `"text/md"`        → `"text/markdown"`
4. **Fallback probe list**: `"text/plain"` is appended (preserving insertion order).
5. **Fallback MIME mapping**: The processor is also registered under `"text/plain"`.
6. Processor remains owned in the factory’s pool.

---

## Notes

- **Sorted vs. Unsorted Registries**  
  - `m_probeProcessors` and `m_mimetypeProcessorMap` are kept sorted by MIME type using `insertProcessor` (binary‐search insert).  
  - `m_fallbackProbeProcessors` preserves insertion order to respect fallback priority rather than alphabetical sorting.

- **Alias Map Logic**  
  - If `canonicalMimeType` is empty, each alias maps to `fallbackMimeType`.  
  - Otherwise, aliases map to the canonical MIME type string.

- **Ownership Semantics**  
  - The function takes a rvalue `std::unique_ptr<ExtractorDocumentProcessor>`.  
  - After registration, the factory holds the processor in its internal `processorPool`, ensuring a single, stable lifetime.

- **Duplicate Handling**  
  - Attempting to register multiple processors for the same canonical or fallback MIME type emits a warning and ignores subsequent inserts (via `insertProcessor`).

- **Empty MIME Types**  
  - Passing an empty `QStringView` for canonical or fallback MIME types simply skips that particular registration step without errors.

---

*End of `registerProcessor` documentation.*

# registerBuiltIn

# `registerBuiltIn`

## Overview
`registerBuiltIn` initializes the built-in document processors within the `ExtractorDocumentNodeFactoryStatic` registry. It associates each supported document type or MIME category with its corresponding processor, ensuring that incoming payloads are parsed by the correct handler. The function registers both specific format processors (e.g., PDF, Apple Wallet, event data) and fallback processors that can handle more general MIME types. The fallback processors are ordered intentionally with the broadest catch-all handlers registered last to prevent them from overriding more specific processors.

## Parameters
This function does not take any parameters.

## Returns
- **Type:** `void`  
- **Description:** Performs the registration side effects and does not return a value.

## Exceptions/Errors
- None explicitly thrown by this function. Any exceptions would depend on the behavior of `registerProcessor` and the template processors it instantiates. For example, registration failures would stem from internal errors within those implementations.

## Examples

### Example 1: Initialize factory in application startup
```cpp
int main()
{
    ExtractorDocumentNodeFactoryStatic factory;
    factory.registerBuiltIn();  // ensures all built-in processors (PDF, HTML, JSON, etc.) are available
    // Continue with extractor setup...
}
```

### Example 2: Extending behavior after base registration
```cpp
ExtractorDocumentNodeFactoryStatic factory;
factory.registerBuiltIn();  // register default processors
factory.registerProcessor<CustomDocumentProcessor>(u"custom/type");  // add custom processor
```

## Notes
- Processors are registered with a primary MIME type and optional secondary types to accommodate multiple representations.
- The fallback processors (`JsonLd`, `Mime`, `Html`, `Text`, `Binary`) are registered last. Because they match very broad sets of MIME types, registering them after the more specific processors ensures the specific processors are chosen first.
- The function relies on the `registerProcessor` template helper. The exact behavior depends on how that helper stores or prioritizes registrations internally.
- This method is typically called once during factory initialization to set up all supported document formats before processing begins.

# resolveAlias

```markdown
# `ExtractorDocumentNodeFactoryStatic::resolveAlias`

```cpp
QStringView ExtractorDocumentNodeFactoryStatic::resolveAlias(QStringView mimeType) const;
```

## Overview

The `resolveAlias` method takes a MIME‑type identifier (as a `QStringView`) and normalizes it by looking up a preconfigured alias map (`m_aliasMap`). If an alias is found for the given MIME type, the mapped (canonical) MIME type is returned. Otherwise, the original MIME‑type string is returned unchanged. This is useful in scenarios where multiple MIME‑type “nicknames” or legacy identifiers should be treated as one canonical type.

---

## Parameters

| Name      | Type          | Description                                                                                  |
|-----------|---------------|----------------------------------------------------------------------------------------------|
| `mimeType`| `QStringView` | A view into the input MIME‑type string. May be any token such as `"text/plain"`, `"application/json"`, etc. |

---

## Returns

| Type         | Description                                                                                      |
|--------------|--------------------------------------------------------------------------------------------------|
| `QStringView`| The canonical MIME type associated with the input. If no alias is found in `m_aliasMap`, returns the original `mimeType` view. |

---

## Exceptions / Errors

This function is **no-throw** under normal circumstances:

- **No exceptions** are thrown by `resolveAlias` itself.
- Internally, `mimeType.toString()` may allocate memory for a temporary `QString`, but Qt’s containers do not throw on allocation failure by default unless exceptions are explicitly enabled.

---

## Examples

### Example 1: Simple alias resolution

```cpp
#include <QStringView>
#include <QDebug>

// Assume factory has been populated somewhere with an alias for "text/x-rst" → "text/restructuredtext"
ExtractorDocumentNodeFactoryStatic factory;
factory.addAlias("text/x-rst", "text/restructuredtext");

QStringView inType = "text/x-rst";
QStringView outType = factory.resolveAlias(inType);

qDebug() << inType       // prints "text/x-rst"
         << "→"
         << outType;     // prints "text/restructuredtext"
```

### Example 2: Unrecognized MIME type stays the same

```cpp
ExtractorDocumentNodeFactoryStatic factory;
// No alias registered for "application/unknown"
QStringView inType  = "application/unknown";
QStringView result  = factory.resolveAlias(inType);

// Since there's no entry in m_aliasMap, we get the original back:
assert(result == inType);
```

### Example 3: Bulk normalization in a document importer

```cpp
void importDocument(const QStringView& rawMimeType, ExtractorDocumentNodeFactoryStatic& factory)
{
    // Normalize legacy or vendor-specific tokens to a standard set
    QStringView canonical = factory.resolveAlias(rawMimeType);

    if (canonical == "text/html") {
        // parse as HTML
    } else if (canonical == "application/json") {
        // parse as JSON
    }
    // …
}
```

---

## Notes

- **Lifetime**  
  - The returned `QStringView` references either the original input buffer (`mimeType`) or the internal storage backing the alias map. Ensure that both the input string data and the factory instance (`m_aliasMap`) outlive the use of the returned view.
- **Complexity**  
  - Lookup complexity is determined by the underlying container type of `m_aliasMap` (e.g., `QMap` ⇒ O(log N), `QHash` ⇒ average O(1)).
- **Alias Map Population**  
  - It is the caller’s responsibility to populate `m_aliasMap` ahead of time. A typical initialization might happen at application startup or during factory construction.
- **Thread Safety**  
  - This method is `const` but not inherently thread‑safe if multiple threads mutate `m_aliasMap` concurrently. If concurrent reads/writes occur, external synchronization is required.
- **No Side‑Effects**  
  - Calling `resolveAlias` does not modify `m_aliasMap` or any external state.

---

*End of documentation for `resolveAlias`.*
```

# ExtractorDocumentNodeFactory

# ExtractorDocumentNodeFactory Constructor

```cpp
ExtractorDocumentNodeFactory::ExtractorDocumentNodeFactory()
    : d(std::make_unique<ExtractorDocumentNodeFactoryPrivate>())
{
    static ExtractorDocumentNodeFactoryStatic s_factory;
    d->s = &s_factory;
}
```

---

## Overview

The `ExtractorDocumentNodeFactory` constructor initializes the factory’s internal data structures using the PIMPL (Pointer to IMPLementation) idiom and sets up a shared static helper instance (`ExtractorDocumentNodeFactoryStatic`). This design hides implementation details, ensures a single shared static helper across all factory instances, and provides thread-safe initialization of the static helper in accordance with the C++11 (and later) standard.

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

Constructors do not return a value. After construction, you obtain a fully initialized `ExtractorDocumentNodeFactory` object.

| Return Type | Description            |
|-------------|------------------------|
| *N/A*       | Constructor initializes the factory instance. |

---

## Exceptions / Errors

| Exception             | Condition                                                    |
|-----------------------|--------------------------------------------------------------|
| `std::bad_alloc`      | Memory allocation for the private implementation (`d`) fails. |
| —                     | —                                                            |

No other exceptions are thrown directly by this constructor. The static local variable initialization of `s_factory` is guaranteed to be thread-safe since C++11.

---

## Examples

### Example 1: Basic Instantiation

```cpp
#include "ExtractorDocumentNodeFactory.h"

int main() {
    // Construct a factory instance on the stack
    ExtractorDocumentNodeFactory factory;

    // Use the factory to create or manipulate document nodes...
    // auto node = factory.createDocumentNode(...);

    return 0;
}
```

### Example 2: Heap Allocation with Smart Pointer

```cpp
#include <memory>
#include "ExtractorDocumentNodeFactory.h"

void processDocuments() {
    // Construct the factory on the heap using a unique_ptr
    auto factoryPtr = std::make_unique<ExtractorDocumentNodeFactory>();

    // Pass the factory around or store it for later use
    // factoryPtr->initialize(...);
}
```

### Example 3: Multithreaded Initialization

```cpp
#include <thread>
#include <vector>
#include "ExtractorDocumentNodeFactory.h"

// Launch multiple threads that each construct their own factory.
// The shared static helper (ExtractorDocumentNodeFactoryStatic) is
// initialized exactly once in a thread-safe manner.
void threadFunc() {
    ExtractorDocumentNodeFactory factory;
    // Perform thread-specific work with the factory...
}

int main() {
    std::vector<std::thread> threads;
    for (int i = 0; i < 4; ++i) {
        threads.emplace_back(threadFunc);
    }
    for (auto &t : threads) {
        t.join();
    }
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  The private implementation pointer (`d`) hides internal members and reduces build dependencies.

- **Static Helper Lifetime**  
  The local static variable `s_factory` has static storage duration. It is initialized on the first call to the constructor and destroyed when the program terminates. All instances of `ExtractorDocumentNodeFactory` share the same `ExtractorDocumentNodeFactoryStatic`.

- **Thread Safety**  
  Since C++11, initialization of function-local statics is thread-safe. Concurrent construction of multiple `ExtractorDocumentNodeFactory` instances will not lead to data races for `s_factory` initialization.

- **Exception Safety**  
  The only potential exception is `std::bad_alloc` from `std::make_unique`. No other exception safety guarantees are required or provided by this constructor.

- **Potential Extensions**  
  Future implementations may use `s_factory` to cache commonly requested node types, configure node creation policies, or manage shared resources that persist for the lifetime of the application.

---

*End of Documentation*

# createNode

# `ExtractorDocumentNodeFactory::createNode`

---

## Overview

The `createNode` function is responsible for producing an `ExtractorDocumentNode` from raw data. It serves as the central dispatch logic in the `ExtractorDocumentNodeFactory`, performing the following steps:

1. **Size Check**: Ensures the document is neither too small nor excessively large.
2. **Intercept Processor**: Allows a custom “interceptor” to short-circuit normal processing.
3. **MIME Type Auto-Detection**: Uses Qt’s `QMimeDatabase` to infer a MIME type when none is provided.
4. **Probe-Based Processing**: Iterates over registered probe processors to find a match.
5. **Fallback Processing**: Falls back to a “catch‑all” set of processors (e.g., plain text, binary).
6. **Direct Mapping**: If a MIME type is explicitly given, it looks up the exact processor in a sorted map.

If no suitable processor is found (or the data fails initial checks), an empty/default-constructed `ExtractorDocumentNode` is returned.

---

## Prototype

```cpp
ExtractorDocumentNode ExtractorDocumentNodeFactory::createNode(
    const QByteArray &data,
    QStringView fileName,
    QStringView mimeType
) const;
```

---

## Parameters

| Name        | Type               | Description                                                                                                                                          |
|-------------|--------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `data`      | `const QByteArray&`| The raw byte content of the document to be processed.                                                                                                |
| `fileName`  | `QStringView`      | (Optional) The original file name or path. Used for MIME type inference. Can be empty if unknown.                                                    |
| `mimeType`  | `QStringView`      | (Optional) A hint or override for the document’s MIME type. If empty, the function will auto-detect the type via `QMimeDatabase`.                     |

---

## Return Value

**Type:** `ExtractorDocumentNode`

An instance of `ExtractorDocumentNode` representing the parsed document tree.  

- If processing succeeds, the returned node will contain:
  - Valid `content()` (non-null)
  - A non-empty `mimeType()` that reflects the processor used.
  - A pointer to the responsible `processor()`.
- If processing fails (size constraints, no suitable processor, or invalid content), an empty/default `ExtractorDocumentNode` is returned.

---

## Errors & Exceptions

- **No Exceptions Thrown**: This function does _not_ throw C++ exceptions.
- **Error Condition**: An empty `ExtractorDocumentNode` signals one of the following:
  - Data size is out of the acceptable range.
  - No registered processor can handle the data.
  - The processor produced a node with null content.
  - An explicit MIME type was provided but no matching processor was found.

---

## Usage Examples

### Example 1: Auto‑Detecting a PDF File

```cpp
#include "extractordocumentnodefactory.h"
#include <QFile>
#include <QDebug>

void processPdf(const QString &path) {
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open file:" << path;
        return;
    }

    QByteArray data = file.readAll();
    ExtractorDocumentNodeFactory factory;
    // Let the factory auto-detect MIME type via QMimeDatabase
    ExtractorDocumentNode node = factory.createNode(data, path, {});

    if (node.content().isNull()) {
        qWarning() << "Failed to create document node for" << path;
    } else {
        qDebug() << "Processed document as" << node.mimeType();
        // Further traversal or extraction...
    }
}
```

### Example 2: Forcing a Specific MIME Type

```cpp
#include "extractordocumentnodefactory.h"
#include <QByteArray>
#include <QDebug>

void processHtmlSnippet(const QByteArray &htmlData) {
    ExtractorDocumentNodeFactory factory;
    // Explicitly hint that this is HTML content
    QString forcedMime("text/html");
    ExtractorDocumentNode node = factory.createNode(htmlData, /*fileName=*/{}, forcedMime);

    if (!node.content().isNull()) {
        qDebug() << "Using forced MIME type:" << node.mimeType();
        // e.g., render via HTML processor...
    } else {
        qWarning() << "HTML processor could not handle the data.";
    }
}
```

---

## Notes & Implementation Details

1. **Size Constraints**  
   - `MinDocumentSize` and `MaxDocumentSize` guard against spurious or maliciously large inputs.  
   - If `data.size()` falls outside this range, the method immediately returns an empty node.

2. **Intercept Processor**  
   - An optional `d->interceptProcessor` can preempt default logic by both matching and creating a node.  
   - If the resulting node has an empty MIME type, it is tagged as `"internal/external-process"`.

3. **MIME Type Auto‑Detection**  
   - Uses `QMimeDatabase::mimeTypeForData()` or `mimeTypeForFileNameAndData()` depending on `fileName`.  
   - Aliases are resolved via `d->s->resolveAlias()` to normalize various vendor-specific or legacy types.

4. **Probe vs. Fallback Processors**  
   - **Probe processors** (`m_probeProcessors`) are tried first; they may inspect the data or rely on the auto‑detected MIME type.  
   - **Fallback processors** (`m_fallbackProbeProcessors`) are basic handlers (e.g., plain text, binary) that accept nearly any input.

5. **Direct MIME‑to‑Processor Mapping**  
   - If the caller supplies a non-empty `mimeType`, the function bypasses probing and looks up the exact handler in `m_mimetypeProcessorMap`, which is sorted for efficient binary search.

6. **Guaranteed Catch‑All**  
   - The code comments note that `application/octet-stream` will always match some processor, making the final `return {}` theoretically unreachable when auto‑detecting.

7. **Thread Safety**  
   - Although the method is `const`, it reads shared structures (`d->s->…`). Ensure the factory is not concurrently modified from multiple threads, or provide external synchronization.

---

> **Author’s Note:** This function is central to the document extraction pipeline. Keep the processor registrations (probe, fallback, direct map) up-to-date to support new document formats seamlessly.

# createNode

```markdown
# `ExtractorDocumentNodeFactory::createNode`

## Overview
`createNode` is a factory helper provided by `ExtractorDocumentNodeFactory` to instantiate an `ExtractorDocumentNode` from already decoded document contents. Given a piece of content and its MIME type, it resolves the MIME type alias, locates the appropriate document processor (from a sorted processor map), and delegates the creation of the node to that processor while tracking the MIME type and processor that produced it. If no processor is registered for the resolved MIME type, the function bails out early and returns an empty node.

## Parameters

| Name         | Type                 | Description |
|--------------|----------------------|-------------|
| `decodedData` | `const QVariant &`   | The decoded document payload that should be turned into an `ExtractorDocumentNode`. This is typically the result of extracting the raw data from a document source. |
| `mimeType`   | `QStringView`        | The MIME type (or an alias) describing the format of `decodedData`. The factory resolves any known alias to a canonical MIME type before looking up the processor. |

## Returns
- **Type:** `ExtractorDocumentNode`
- **Description:** The document node produced by the processor responsible for the resolved MIME type. If no processor exists for the MIME type, returns a default-constructed (empty) node.

## Exceptions/Errors
- The function does not throw, but it logs a debug message if no suitable processor is found:
  ```
  qCDebug(Log) << "No document processor found for mimetype" << mimeType;
  ```
- In the absence of a processor, it returns an empty `ExtractorDocumentNode`. Callers should validate the returned node before use (e.g., check `node.isValid()` if available).

## Examples

### Example 1: Generic document creation
```cpp
ExtractorDocumentNodeFactory factory;
QVariant decodedContent = fetchDecodedContent("document.pdf");
QStringView mimeType = "application/pdf";

ExtractorDocumentNode node = factory.createNode(decodedContent, mimeType);
if (node.isValid()) {
    // Process node metadata or contents
    processNode(node);
} else {
    qWarning() << "Failed to create node for" << mimeType;
}
```

### Example 2: Handling alias MIME types
```cpp
ExtractorDocumentNodeFactory factory;
QVariant decodedData = getContentFromSource();
QStringView mimeTypeAlias = "text/x-vcard"; // alias that resolves to application/vcard

ExtractorDocumentNode node = factory.createNode(decodedData, mimeTypeAlias);
// Even though “text/x-vcard” is an alias, the factory resolves it to “application/vcard”
if (node.isValid()) {
    node.setSourceDocument("contact.vcf");
    saveNode(node);
} else {
    qDebug() << "No processor for alias" << mimeTypeAlias;
}
```

## Notes
- The lookup uses `std::lower_bound` on `m_mimetypeProcessorMap`, so `m_mimetypeProcessorMap` must remain sorted by MIME type for correct behavior.
- `resolveAlias` is invoked before the lookup; ensure the alias table is maintained so alternate MIME type names map to the canonical processors.
- After creating the node, the MIME type and processor instance are stored on the node. This allows downstream components to inspect the source processor that generated the node.
- When no processor matches, an empty node is returned. This needs to be handled by consumers to avoid dereferencing invalid nodes.

# registerProcessor

# `registerProcessor`

Registers a custom document processor for handling the node‐extraction pipeline of a given MIME type (and any aliases). This allows the `ExtractorDocumentNodeFactory` to delegate the parsing and node‐generation logic to your own `ExtractorDocumentProcessor` implementation whenever it encounters documents of the specified type.

---

## Synopsis

```cpp
namespace KPIMTextEdit {

class ExtractorDocumentNodeFactory
{
public:
    /**
     * Register a document processor.
     *
     * @param processor         An owning pointer to your custom ExtractorDocumentProcessor.
     * @param mimeType          The primary MIME type this processor will handle.
     * @param aliasMimeTypes    (Optional) Additional MIME types that should be
     *                          treated identically to @p mimeType.
     */
    void registerProcessor(std::unique_ptr<ExtractorDocumentProcessor> &&processor,
                           QStringView mimeType,
                           std::initializer_list<QStringView> aliasMimeTypes);
};

} // namespace KPIMTextEdit
```

---

## Overview

When the `ExtractorDocumentNodeFactory` needs to build a node tree for a document, it consults its registry of `ExtractorDocumentProcessor` instances based on the document’s MIME type.  
Calling `registerProcessor()` hands over ownership of your custom processor to the factory and associates it with one primary MIME type (and zero or more alias types). Once registered, your processor will be invoked automatically for matching documents.

---

## Parameters

| Name              | Type                                                           | Description                                                                                                                                                 |
| :---------------- | :------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `processor`       | `std::unique_ptr<ExtractorDocumentProcessor>&&`               | Owning pointer to an instance of your custom `ExtractorDocumentProcessor`. The factory takes ownership and will destroy it when no longer needed.            |
| `mimeType`        | `QStringView`                                                 | The primary MIME type (e.g. `"text/html"`) that this processor will handle.                                                                                 |
| `aliasMimeTypes`  | `std::initializer_list<QStringView>`                          | (Optional) A list of alternative MIME types (e.g. `{"text/xhtml", "application/xhtml+xml"}`) that should map to the same processor. Defaults to empty list. |

---

## Return Value

```cpp
void
```

This function does not return a value; it registers the processor internally.

---

## Exceptions / Error Handling

- **`std::bad_alloc`**  
  Thrown if memory allocation fails while storing the processor or mime‐type mappings.
- **`std::runtime_error`** *(implementation-specific)*  
  May be thrown if a processor is already registered for the same `mimeType` (behavior depends on the underlying registry logic).
- **Undefined Behavior**  
  - If `processor` is a null pointer, behavior is undefined.
  - If the factory’s private implementation pointer (`d->s`) is not initialized, calls may crash.

---

## Examples

### 1. Registering a Markdown Processor

```cpp
#include "ExtractorDocumentNodeFactory.h"
#include "MarkdownDocumentProcessor.h"

using namespace KPIMTextEdit;

// Create the factory (often done by a higher-level manager in your application)
ExtractorDocumentNodeFactory factory;

// Instantiate your custom Markdown processor
auto markdownProcessor = std::make_unique<MarkdownDocumentProcessor>();

// Register it for "text/markdown" with common aliases
factory.registerProcessor(
    std::move(markdownProcessor),
    QStringView("text/markdown"),
    { QStringView("text/x-markdown"), QStringView("text/md") }
);
```

### 2. Registering a Simple HTML Processor (No Aliases)

```cpp
#include "ExtractorDocumentNodeFactory.h"
#include "HtmlDocumentProcessor.h"

using namespace KPIMTextEdit;

// Suppose factory is already constructed elsewhere
extern ExtractorDocumentNodeFactory *globalFactory;

auto htmlProcessor = std::make_unique<HtmlDocumentProcessor>();
globalFactory->registerProcessor(
    std::move(htmlProcessor),
    QStringView("text/html")
    // No aliasMimeTypes needed for standard HTML
);
```

---

## Notes & Considerations

1. **Ownership Transfer**  
   Once you pass the `unique_ptr` into `registerProcessor()`, **do not** use or delete that pointer yourself. The factory assumes full ownership.

2. **Call Timing**  
   Register all processors **before** the first call to `createNodeFrom…()` (or equivalent) on the factory to guarantee your processor will be used.

3. **Thread Safety**  
   - Registration is **not** guaranteed to be thread‑safe. Perform all registrations during initialization on a single thread.
   - After initialization, the factory may safely be used concurrently (depending on the rest of your application’s design).

4. **Duplicate Registrations**  
   If you register two processors for the same MIME type without differentiating aliases, the last registration may override the previous one or trigger an error—depending on the internal policy.

5. **Alias Lookup**  
   Alias MIME types are purely for lookup convenience; they do not imply any content negotiation beyond mapping to your primary processor.

---

*Documented by an expert software engineer for clarity and ease of use.*

# setUseSeparateProcess

```markdown
# `setUseSeparateProcess`

## Overview
`setUseSeparateProcess` controls whether the `ExtractorDocumentNodeFactory` should delegate processing to a separate external process. Enabling this option instantiates an `ExternalProcessor` to handle the work outside the current process, while disabling it tears down any existing external processor to run everything in-process again.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `separateProcess` | `bool` | If `true`, ensures an `ExternalProcessor` is created so extraction happens in a separate process. If `false`, any existing external processor is destroyed so processing runs within the current address space. |

## Returns
This method returns `void` and does not produce a value.

## Exceptions/Errors
- This method does not throw any exceptions under normal circumstances.
- Resource allocation errors (e.g., `std::bad_alloc`) may occur when `std::make_unique<ExternalProcessor>()` is invoked, depending on system memory state.

## Examples

### Example 1: Enable external processing
```cpp
ExtractorDocumentNodeFactory factory;
factory.setUseSeparateProcess(true);
// Subsequent extraction operations will run via ExternalProcessor whenever needed.
```

### Example 2: Disable external processing
```cpp
ExtractorDocumentNodeFactory factory;
factory.setUseSeparateProcess(true);
// ... later, decide to revert to in-process extraction:
factory.setUseSeparateProcess(false);
// Any existing ExternalProcessor is destroyed, and processing stays local.
```

## Notes
- The method manages ownership of `d->interceptProcessor` via `std::unique_ptr<ExternalProcessor>`.
- Calling `setUseSeparateProcess(true)` when an external processor already exists is a no-op; similarly, calling it with `false` when no external processor exists does nothing.
- This is a simple toggle and does not reconfigure or restart the processor; switching modes may have side effects if extraction is currently in progress.
- Because `ExternalProcessor` construction can fail, callers should be prepared for the possibility of `std::bad_alloc` if system memory is exhausted.
```

# registerProcessor

# `registerProcessor`

Registers a custom document extractor processor for one or more MIME types. This function takes ownership of the provided processor object and associates it with a canonical MIME type, optional alias MIME types, and an optional fallback MIME type. Subsequent document‐processing requests matching any of the registered types will use this processor.

---

## Syntax

```cpp
void registerProcessor(
    std::unique_ptr<ExtractorDocumentProcessor> &&processor,
    QStringView canonicalMimeType,
    std::initializer_list<QStringView> aliasMimeTypes = {},
    QStringView fallbackMimeType = {}
);
```

---

## Overview

`registerProcessor` allows clients to plug in their own `ExtractorDocumentProcessor` implementations into the document‐extraction framework. You specify:

- A **canonical MIME type** under which the processor is primarily registered.
- Zero or more **alias MIME types** that should resolve to the same processor.
- An optional **fallback MIME type** that is consulted if no direct match (canonical or alias) is found during processing.

This enables flexible mapping from MIME types to processing logic, including handling of legacy or vendor‐specific type names and fallback behavior.

---

## Parameters

| Name                 | Type                                                           | Description                                                                                                                                                                      |
|----------------------|----------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `processor`          | `std::unique_ptr<ExtractorDocumentProcessor>&&`                | **(Required)** A unique pointer to your custom `ExtractorDocumentProcessor`. The registry takes ownership of this object; do not use it after calling.                            |
| `canonicalMimeType`  | `QStringView`                                                  | **(Required)** The primary MIME type string under which the processor will be registered (e.g. `"application/pdf"`). Must be non-empty and unique across registrations.         |
| `aliasMimeTypes`     | `std::initializer_list<QStringView>` (default: `{}`)           | **(Optional)** A list of alternative MIME type strings that should map to the same processor (e.g. `{ "application/x-pdf", "application/acrobat" }`).                         |
| `fallbackMimeType`   | `QStringView` (default: `{}`)                                  | **(Optional)** A fallback MIME type to use if no exact or alias match is found at processing time.                                                                                |

---

## Return Value

```cpp
void
```

This function does not return a value. Upon successful registration, the processor is stored internally and used for all matching requests.

---

## Exceptions / Errors

| Condition                                                                                  | Exception Thrown                 |
|--------------------------------------------------------------------------------------------|----------------------------------|
| `processor == nullptr`                                                                     | `std::invalid_argument`          |
| `canonicalMimeType.isEmpty()`                                                              | `std::invalid_argument`          |
| A processor is already registered under the same `canonicalMimeType`                       | `std::runtime_error`             |
| Any alias in `aliasMimeTypes` is empty or duplicates another canonical/alias registration   | `std::runtime_error`             |

> **Note:** The exact exception types may vary depending on your build configuration. Always guard against invalid inputs when calling this function.

---

## Examples

### Example 1: Registering a PDF Extractor

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorRegistry.h"

class PdfExtractorProcessor : public ExtractorDocumentProcessor
{
    // Custom PDF extraction logic...
};

void setupProcessors()
{
    auto pdfProcessor = std::make_unique<PdfExtractorProcessor>();
    registerProcessor(
        std::move(pdfProcessor),
        /* canonical MIME type */ "application/pdf",
        /* aliases */ { "application/x-pdf", "application/acrobat" },
        /* fallback */ "text/plain"
    );
}
```

In this example, any file tagged as `application/pdf`, `application/x-pdf`, or `application/acrobat` will be handled by your `PdfExtractorProcessor`. If no match is found, the system will fall back to treating the document as `text/plain`.

---

### Example 2: Registering a Generic Text Extractor

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorRegistry.h"

class TextExtractor : public ExtractorDocumentProcessor
{
    // Plain-text extraction logic...
};

void registerTextProcessor()
{
    // Single MIME type, no aliases, no fallback
    registerProcessor(
        std::make_unique<TextExtractor>(),
        /* canonical MIME type */ "text/plain"
    );
}
```

Here, only `text/plain` documents use the `TextExtractor`. Since no fallback is provided, requests for unknown types will not redirect here.

---

## Notes & Implementation Considerations

- **Ownership Transfer**: The function signature takes a `std::unique_ptr&&`, so you **must** call it with `std::move(...)` or a temporary. After registration, you no longer own the processor instance.
- **Thread Safety**: Typically, registrations should be performed during application initialization (single‐threaded). Concurrent calls to `registerProcessor` are **not** guaranteed safe.
- **Duplicate Registration**: Attempting to register two processors under the same canonical MIME type (or overlapping alias) will throw an exception to avoid ambiguity.
- **Fallback Logic**: A fallback MIME type is only consulted if no exact or alias match is found. It should refer to another processor you have registered (either earlier or later).
- **Performance**: Registrations are generally O(1) for insertion but lookups during processing may involve hash‐table or map lookups. Register only the types you need.
- **Cleanup**: There is no corresponding `unregisterProcessor`; processors remain registered for the lifetime of the registry (usually the application’s lifetime).

---

*End of Documentation*

# registerBuiltIn

# `registerBuiltIn`

Registers all of the core “built‑in” commands/functions into the application’s central registry. Calling this function ensures that the default, out‑of‑the‑box operations are available for use (e.g., in a scripting engine, command interpreter, or plugin host).

---

## Overview

`registerBuiltIn` is responsible for initializing and registering the standard set of built‑in operations with the global or module‑level registry. It must be invoked prior to executing or invoking any built‑in commands to ensure they are known and accessible.

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| –    | –    | No parameters. |

---

## Returns

| Return Type | Description                                 |
| ----------- | ------------------------------------------- |
| `void`      | Does not return a value; registration is performed as a side effect. |

---

## Exceptions / Errors

Although `registerBuiltIn` is designed to complete successfully under normal circumstances, it may throw in the following scenarios:

| Exception Type     | Condition                                                                 |
| ------------------ | ------------------------------------------------------------------------- |
| `std::runtime_error` | One or more built‑in components fail to register (e.g., name collision). |
| `std::bad_alloc`     | Memory allocation failure while building internal registry structures.  |

---

## Examples

### Example 1: Basic Initialization

```cpp
#include "BuiltInRegistry.h"

int main() {
    try {
        // Register all built‑in commands before use
        registerBuiltIn();

        // Now you can safely invoke or list built‑in commands
        listAllCommands();
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to register built‑in commands: " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

### Example 2: Conditional Registration in a Plugin System

```cpp
#include "PluginHost.h"
#include "BuiltInRegistry.h"

void initializeEnvironment(bool includeBuiltIns) {
    PluginHost host;

    if (includeBuiltIns) {
        // Only register built‑ins if requested by user or configuration
        registerBuiltIn();
    }

    // Load additional plugins on top of (or instead of) built‑in commands
    host.loadPluginsFromDirectory("./plugins");
    host.start();
}

int main(int argc, char* argv[]) {
    bool enableBuiltIns = (argc > 1 && std::string(argv[1]) == "--with-builtins");
    initializeEnvironment(enableBuiltIns);
    return 0;
}
```

---

## Notes

- **Idempotence**  
  Invoking `registerBuiltIn` multiple times in the same process is safe: subsequent calls will detect already‑registered entries and skip duplicates.

- **Thread Safety**  
  It is generally **not** thread‑safe to call `registerBuiltIn` concurrently from multiple threads. Ensure registration is complete in a single‑threaded context (e.g., at program startup) before spawning worker threads that invoke built‑in commands.

- **Registry Lifetime**  
  The built‑in registry lives for the duration of the process; there is no corresponding “unregister” API. If dynamic unloading is required, consider implementing a custom cleanup mechanism.

- **Customization**  
  To extend or override built‑in behavior, register your custom commands **after** calling `registerBuiltIn()`. This ensures your definitions shadow the defaults when name collisions occur.

---

*End of documentation.*

# resolveAlias

```markdown
# `resolveAlias`

Resolve a known MIME‐type alias to its canonical (registered) MIME type string. This method helps ensure that different alias forms of the same content type are normalized to a single, standard identifier.

---

## Table of Contents

1. [Overview](#overview)  
2. [Prototype](#prototype)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

Many MIME types have unofficial or legacy aliases (e.g. `image/jpg` → `image/jpeg`, `application/x-gzip` → `application/gzip`).  
The `resolveAlias` method looks up a provided MIME‐type string (possibly an alias) in an internal registry and returns the corresponding canonical MIME type if found.  
If the input is not a known alias or is already canonical, the method simply returns the input unchanged.

---

## Prototype

```cpp
QStringView resolveAlias(QStringView mimeType) const;
```

---

## Parameters

| Name       | Type         | Description                                                                                         |
|------------|--------------|-----------------------------------------------------------------------------------------------------|
| `mimeType` | `QStringView`| The MIME‐type string or alias to normalize. This should conform to the `type/subtype` format.       |

---

## Returns

| Type          | Description                                                                                             |
|---------------|---------------------------------------------------------------------------------------------------------|
| `QStringView` | The canonical MIME‐type corresponding to the given alias. If no mapping exists, returns `mimeType` itself. |

---

## Exceptions / Error Handling

This method is guaranteed not to throw exceptions.  
- If `mimeType` is an empty string, the method returns an empty `QStringView`.  
- If `mimeType` is not recognized as a known alias, it is returned unchanged.  

---

## Examples

Assume we have an instance of a class (for example, `MimeDatabase`) that implements `resolveAlias`.

```cpp
#include <QStringView>
#include <QDebug>

// Hypothetical class containing resolveAlias
class MimeDatabase {
public:
    QStringView resolveAlias(QStringView mimeType) const;
    // ... other members ...
};

int main()
{
    MimeDatabase db;

    // Example 1: Resolving a common image alias
    QStringView alias1 = "image/jpg";
    QStringView canonical1 = db.resolveAlias(alias1);
    qDebug() << alias1 << "→" << canonical1;
    // Output: "image/jpg" → "image/jpeg"

    // Example 2: Passing an already-canonical type
    QStringView alias2 = "application/json";
    QStringView canonical2 = db.resolveAlias(alias2);
    qDebug() << alias2 << "→" << canonical2;
    // Output: "application/json" → "application/json"

    // Example 3: Unknown or custom type remains unchanged
    QStringView alias3 = "application/x-custom";
    QStringView canonical3 = db.resolveAlias(alias3);
    qDebug() << alias3 << "→" << canonical3;
    // Output: "application/x-custom" → "application/x-custom"

    return 0;
}
```

---

## Notes

- **Lifetime Considerations**  
  The returned `QStringView` is a non-owning view into the internal string pool or registry. Ensure that the underlying database instance remains alive as long as you use the view.
  
- **Thread Safety**  
  If the containing class is used concurrently across threads, ensure appropriate synchronization when populating or modifying the MIME‐type mapping. This method itself does not mutate state.
  
- **Case Sensitivity**  
  MIME types are compared in a case‑insensitive manner per RFC&nbsp;2045/2046, but returned views preserve the internal canonical casing.
  
- **Extensibility**  
  The alias-to-canonical mapping may be extended by registering additional entries (e.g., via a configuration file or API) before calling `resolveAlias`.
  
- **Performance**  
  - Lookup is typically O(1) or O(log N) depending on the underlying container (hash table or sorted map).  
  - Avoid repeatedly calling `resolveAlias` in tight loops for the same string; cache the result if needed.

---
```

# insertProcessor

# `insertProcessor`

```cpp
static void insertProcessor(const ExtractorDocumentProcessor *proc,
                            QStringView mimeType,
                            std::vector<ProcessorData> &procMap);
```

---

## Overview

`insertProcessor` registers a document‐extraction processor for a specific MIME type by inserting an entry into a `std::vector<ProcessorData>` map.  
This routine is typically used during application or plugin initialization to associate an `ExtractorDocumentProcessor` instance with one or more MIME types it can handle.

---

## Parameters

| Name      | Type                                         | Description                                                                                                                                       |
|-----------|----------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `proc`    | `const ExtractorDocumentProcessor*`          | Pointer to the processor instance to register. **Must not** be `nullptr`.                                                                         |
| `mimeType`| `QStringView`                                | The MIME type string that this processor will handle (e.g. `"application/pdf"` or `"text/plain"`). Must be non-empty.                             |
| `procMap` | `std::vector<ProcessorData>&`                | Reference to the vector of `ProcessorData` entries. The new processor/MIME‐type pair is inserted (in sorted order) into this container.            |

---

## Return Value

This function does **not** return a value (`void`).

---

## Exceptions

- **`std::invalid_argument`**  
  Thrown if:
  - `proc` is `nullptr`, or  
  - `mimeType` is empty.
- **`std::bad_alloc`**  
  Thrown if memory allocation fails while inserting into `procMap`.

---

## Example Usage

### Example 1: Registering a single PDF processor

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ProcessorData.h"

int main()
{
    std::vector<ProcessorData> processors;
    
    // PdfExtractor is assumed to be a subclass of ExtractorDocumentProcessor
    static PdfExtractor pdfProcessor;
    
    // Register pdfProcessor for "application/pdf"
    insertProcessor(&pdfProcessor, "application/pdf", processors);

    // processors now contains one entry:
    //   { mimeType = "application/pdf", processor = &pdfProcessor }
    return 0;
}
```

### Example 2: Registering multiple processors (sorted insertion)

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ProcessorData.h"

class TextExtractor : public ExtractorDocumentProcessor { /* ... */ };
class HtmlExtractor : public ExtractorDocumentProcessor { /* ... */ };

int main()
{
    std::vector<ProcessorData> procMap;
    
    static TextExtractor textProcessor;
    static HtmlExtractor htmlProcessor;

    // Insert in arbitrary order; procMap will remain sorted by mimeType
    insertProcessor(&htmlProcessor, "text/html", procMap);
    insertProcessor(&textProcessor, "text/plain", procMap);
    insertProcessor(&htmlProcessor, "application/xhtml+xml", procMap);

    // procMap entries (lexicographically sorted by mimeType):
    //  0: { "application/xhtml+xml", &htmlProcessor }
    //  1: { "text/html",           &htmlProcessor }
    //  2: { "text/plain",          &textProcessor }
    return 0;
}
```

---

## Notes & Implementation Details

- **Sorted Insertion**  
  Internally, `insertProcessor` uses `std::lower_bound` on `procMap` (sorted by `mimeType`) to determine the correct insertion point, ensuring fast lookup later.
  
- **Duplicate Handling**  
  If an identical `(mimeType, processor)` pair already exists, the function silently skips insertion to avoid duplicates.
  
- **Thread Safety**  
  This function is **not** thread-safe. If multiple threads may register processors concurrently, external synchronization (e.g., a mutex) is required around calls to `insertProcessor`.
  
- **ProcessorData Definition**  
  A typical definition of `ProcessorData` might look like:
  ```cpp
  struct ProcessorData {
      QStringView mimeType;
      const ExtractorDocumentProcessor* processor;
  };
  ```
  
- **Performance Consideration**  
  Inserting into the middle of a `std::vector` is _O(n)_ due to element shifting. For very large numbers of processors or extremely frequent insertions, consider using a map or multimap keyed by MIME type.

---

*End of `insertProcessor` documentation.*