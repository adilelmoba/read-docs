# processNode

```markdown
# `processNode`

## Overview
`processNode` is a recursive traversal routine that orchestrates the full extraction lifecycle for a single `ExtractorDocumentNode` and all of its descendants. It ensures that each node is expanded, processed by registered extractors, reduced, and augmented with metadata such as modification timestamps. The method relies on the node’s associated processor for lifecycle callbacks and leverages the extractor registry to process node content.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `node` | `ExtractorDocumentNode&` | The document node to process. The method performs no work if the node is null. |

## Returns
This method returns `void`. Its work is executed via side effects on the supplied `ExtractorDocumentNode` and associated extractor/processor state.

## Exceptions / Errors
`processNode` does not throw exceptions explicitly. However, any exceptions raised by node processors, extractor implementations, or QVariant conversions will propagate unless handled by those components.

## Examples

### Example 1: Processing a Simple Node Tree
```cpp
ExtractorDocumentNode rootNode = ...; // Constructed elsewhere
ExtractorEnginePrivate engine;
engine.processNode(rootNode);
// All child nodes have now been expanded, extracted, and reduced.
// Extractor results are stored inside each node.
```

### Example 2: Ensuring Modification Time Metadata
```cpp
ExtractorDocumentNode nodeWithDate = ...;
nodeWithDate.setContextDateTime(QDateTime::currentDateTime());

// Run the engine; extractors populate results.
engine.processNode(nodeWithDate);

// Later, each result is guaranteed to have a "modifiedTime" field using the node's context date/time.
```

## Notes
- The method short-circuits when passed a null node (`node.isNull()`).
- It follows a strict lifecycle: `expandNode`, recursive child processing, `reduceNode`, extraction via preprocessors, extractor invocation, post-extraction callbacks, and finally metadata augmentation.
- The extractor list includes both engine-wide additional extractors (`m_additionalExtractors`) and node-specific extractors returned by `m_repo.extractorsForNode`.
- Only the first extractor that produces a non-empty result is recorded in `node.setUsedExtractor`.
- After extraction, `node.result()` is updated and enriched with a `modifiedTime` field when a valid context date/time exists.
- The recursive implementation ensures every descendant node is processed, making this suitable for deeply nested document trees.
```

# ExtractorEngine

# `ExtractorEngine` Constructor

---

## Overview

The `ExtractorEngine` constructor initializes a new instance of the `ExtractorEngine` class. Internally, it employs the _Pimpl (Pointer to Implementation)_ idiom to separate the public interface from the private implementation details. Upon construction, it allocates the private data structure (`ExtractorEnginePrivate`) on the heap and sets up the back‐pointer (`q`) so that the private implementation can refer back to its public owner.

```cpp
ExtractorEngine::ExtractorEngine()
    : d(new ExtractorEnginePrivate)
{
    d->q = this;
}
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This is the default constructor; there are no input parameters. |

---

## Returns

This constructor does **not** return a value (constructors in C++ implicitly return an instance of the class they belong to).

| Return Type | Description                                 |
|-------------|---------------------------------------------|
| `void`      | Constructs and initializes an `ExtractorEngine` object. |

---

## Exceptions / Error Handling

| Exception Type              | Condition                                                            |
|-----------------------------|----------------------------------------------------------------------|
| `std::bad_alloc`            | Thrown if the allocation `new ExtractorEnginePrivate` fails.         |
| Any exception thrown in `ExtractorEnginePrivate`’s constructor | Propagates out of this constructor.                       |

> **Note:** If your build configuration uses **nothrow** `new` (e.g., `new (std::nothrow)`), allocation failures will return `nullptr` instead of throwing. In that case you should check `d` for null.

---

## Examples

Below are two practical examples showing how to construct and use an `ExtractorEngine` instance in real-world scenarios.

### Example 1: Stack‐Allocated Engine

```cpp
#include "ExtractorEngine.h"

int main() {
    // Create an engine instance on the stack
    ExtractorEngine engine;

    // Perform an extraction (hypothetical API call)
    bool success = engine.extract("input.txt", "output.json");
    if (!success) {
        std::cerr << "Extraction failed!" << std::endl;
        return EXIT_FAILURE;
    }

    std::cout << "Extraction completed successfully." << std::endl;
    return EXIT_SUCCESS;
}
```

### Example 2: Heap‐Allocated Engine with Smart Pointer

```cpp
#include <memory>
#include "ExtractorEngine.h"

int main() {
    // Use a smart pointer for lifetime management
    auto enginePtr = std::make_unique<ExtractorEngine>();

    // Configure engine settings before extraction
    enginePtr->setOption("format", "CSV");
    enginePtr->setOption("validate", true);

    // Run the extraction process
    if (!enginePtr->run("dataset/source_folder", "dataset/output_folder")) {
        std::cerr << "Data extraction error." << std::endl;
        return EXIT_FAILURE;
    }

    std::cout << "Data extraction succeeded." << std::endl;
    // enginePtr is automatically cleaned up here
    return EXIT_SUCCESS;
}
```

---

## Notes

- **Pimpl Idiom**  
  The use of `d(new ExtractorEnginePrivate)` and `d->q = this;` is a classic _Pimpl_ (Private Implementation) pattern. It hides implementation details in `ExtractorEnginePrivate` and reduces header dependencies, speeding up compilation and minimizing ABI churn.

- **Ownership & Lifetime**  
  - `d` is a raw pointer owning a dynamically allocated `ExtractorEnginePrivate`.  
  - The destructor of `ExtractorEngine` (not shown here) must delete `d` to avoid memory leaks.

- **Exception Safety**  
  - If allocation of `ExtractorEnginePrivate` fails, a `std::bad_alloc` will be thrown.  
  - Ensure you catch exceptions at a higher level if you want to provide a fallback or cleanup logic.

- **Thread Safety**  
  - The default constructor itself is not inherently thread‐safe if multiple threads concurrently create or destroy `ExtractorEngine` instances.  
  - Synchronization must be handled externally if shared data or static members are introduced later.

---

*End of documentation*

# ExtractorEngine

# `ExtractorEngine` Move Constructor Documentation

## Overview
The move constructor for the `ExtractorEngine` class performs a _move_ of resources from an existing `ExtractorEngine` object into a new instance. It enables efficient transfer of ownership without the cost of deep copying large internal data structures or buffers, making it especially useful in performance-critical scenarios or when storing instances in standard library containers (e.g., `std::vector`, `std::deque`).

```cpp
ExtractorEngine::ExtractorEngine(ExtractorEngine&&) noexcept = default;
```

- **What it does**: Initializes a new `ExtractorEngine` by taking over the internal state of another (rvalue) `ExtractorEngine`.
- **Why use it**: Avoids expensive copy operations and leaves the source object in a valid, but unspecified state.

---

## Syntax

```cpp
// Declaration in class definition
class ExtractorEngine {
public:
    ExtractorEngine(ExtractorEngine&&) noexcept = default;
    // ...
};
```

---

## Parameters

| Name   | Type                     | Description                                                   |
|--------|--------------------------|---------------------------------------------------------------|
| `other`| `ExtractorEngine&&`      | An rvalue reference to the source object whose resources will be moved into the newly constructed object. |

> **Note:** Although no parameter name is shown in the `= default` declaration, it is conventionally referred to as `other`.

---

## Returns

This is a constructor; it does **not** return a value.

---

## Exceptions / Error Handling

| Exception Type | Condition                                      |
|----------------|------------------------------------------------|
| *None*         | The move constructor is marked `noexcept`.     |

- Because of `noexcept`, it guarantees not to throw.  
- This allows safe use in containers and algorithms that rely on non-throwing move operations.

---

## Examples

### Example 1: Moving between named instances

```cpp
#include "ExtractorEngine.h"

int main() {
    ExtractorEngine engineA(/* constructor args if any */);
    
    // Move engineA into engineB:
    ExtractorEngine engineB(std::move(engineA));
    
    // After the move, engineA is in a valid but unspecified state.
    // engineB now owns the resources formerly held by engineA.
    return 0;
}
```

### Example 2: Returning from a factory function

```cpp
#include "ExtractorEngine.h"

// Factory function that creates and returns an ExtractorEngine
ExtractorEngine createEngine() {
    ExtractorEngine tempEngine(/* ... */);
    // Configure tempEngine...
    return tempEngine;  // Invokes move constructor when returning
}

int main() {
    // Initialize engine by moving from the temporary returned by createEngine
    ExtractorEngine engine = createEngine();
    // engine now holds the resources, and the temporary is safely destroyed.
    return 0;
}
```

---

## Notes & Implementation Details

- **Compiler-Generated**: `= default` instructs the compiler to generate the move constructor automatically.
- **Trivially Moveable**: If all data members of `ExtractorEngine` are themselves trivially movable or have noexcept move constructors, `ExtractorEngine` becomes trivially movable.
- **Source Object State**: After the move, the source object (`other`) remains valid but is in an **unspecified** state. Only operations that put it into a well-defined state (e.g., assignment or destruction) are safe.
- **Container Compatibility**: Marking the move constructor `noexcept` is critical for usage in standard containers (e.g., `std::vector`) to guarantee strong exception safety and performance optimizations.
- **Performance**: Using the defaulted move constructor avoids the boilerplate of manually swapping or releasing/stealing resources, reducing maintenance overhead and potential for errors.

---

*Document Version: 1.0 – Generated on YYYY-MM-DD*

# clear

# `ExtractorEngine::clear`

Resets the internal state of an `ExtractorEngine` instance by discarding any previously stored root and context nodes. After calling this method, the engine is in the same state as immediately after construction.

---

## Overview

The `clear()` method wipes out the current extraction context by default‑constructing (i.e. resetting) both the root node and the context node held inside the private data of the `ExtractorEngine`. This is useful when you want to reuse the same engine instance for a completely new extraction process without any residual state.

---

## Syntax

```cpp
void ExtractorEngine::clear();
```

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                      |
|-------------|--------------------------------------------------|
| `void`      | This function does not return a value.           |

---

## Exceptions / Errors

This method is guaranteed not to throw any exceptions and will not fail under normal conditions.

| Exception Type | Condition                                          |
|----------------|----------------------------------------------------|
| None           | No exceptional conditions occur in this operation. |

---

## Examples

Below are two practical examples of how to use `clear()` in different scenarios.

### Example 1: Reusing the Engine for Multiple Documents

```cpp
#include "ExtractorEngine.h"

int main()
{
    ExtractorEngine engine;

    // First document extraction
    engine.loadDocument("document1.xml");
    engine.extract();
    // Process results from document1...
    
    // Reset engine state before loading the next document
    engine.clear();

    // Second document extraction (fresh state)
    engine.loadDocument("document2.xml");
    engine.extract();
    // Process results from document2...

    return 0;
}
```

### Example 2: Clearing State Upon Error Recovery

```cpp
#include "ExtractorEngine.h"

void safeExtract(ExtractorEngine& engine, const std::string& docPath)
{
    try
    {
        engine.loadDocument(docPath);
        engine.extract();
        // Normal processing...
    }
    catch (const std::exception& e)
    {
        // An error occurred—reset engine before retry or exit
        std::cerr << "Extraction failed: " << e.what() << "\n"
                  << "Resetting extractor state.\n";
        engine.clear();
    }
}

int main()
{
    ExtractorEngine engine;
    safeExtract(engine, "possibly_corrupt.xml");
    // engine is now clean, can attempt another extraction or shut down
    return 0;
}
```

---

## Notes

- **Default Construction**: Internally, `d->m_rootNode = {}` and `d->m_contextNode = {}` invoke the default constructor on both node objects, effectively resetting them to an empty or “null” state.
- **Idempotence**: Calling `clear()` multiple times in succession has the same effect as calling it once; after the first call, subsequent calls do nothing further.
- **Thread Safety**: If your application is multi‑threaded and shares an `ExtractorEngine` instance across threads, ensure external synchronization when calling `clear()`, as it modifies the engine’s internal state.
- **Performance**: Resetting the nodes is a constant‑time operation. Use `clear()` liberally if you need to reuse the same engine instance instead of constructing a new one.

# setData

# `ExtractorEngine::setData`

Sets the raw input data, filename, and MIME type for the extractor engine and constructs a new root node for content extraction.

---

## Overview

`setData` initializes the extractor engine with the provided raw data buffer (`QByteArray`), an optional filename (`QStringView`), and an optional MIME type (`QStringView`). Internally, it uses the engine’s node factory to create a new “root node” that represents the parsed content tree. Any previous root node is discarded and replaced.

---

## Method Signature

```cpp
void ExtractorEngine::setData(
    const QByteArray &data,
    QStringView fileName,
    QStringView mimeType
);
```

| Name      | Type                  | Description                                                 |
| --------- | --------------------- | ----------------------------------------------------------- |
| **data**      | `const QByteArray&`   | Raw data buffer (e.g., file bytes or in‑memory blob) to be parsed. |
| **fileName**  | `QStringView`         | (Optional) The original file name or a virtual name for context (e.g., `"document.pdf"`). |
| **mimeType**  | `QStringView`         | (Optional) The MIME type hint (e.g., `"application/pdf"`).   |

---

## Return Value

`void`

This method does not return any value. Upon successful invocation, the engine’s internal root node will be updated based on the new data.

---

## Exceptions / Errors

Although `setData` itself does not throw directly, the underlying call to `d->m_nodeFactory.createNode(...)` may raise exceptions or report fatal errors in these scenarios:

| Error Type                         | Description                                                                 |
| ---------------------------------- | --------------------------------------------------------------------------- |
| `std::bad_alloc`                   | Memory allocation failed while building the node tree.                     |
| `std::invalid_argument`            | The provided data or MIME type is not supported or is malformed.           |
| Engine‑specific parsing exceptions | Any parsing errors thrown by the node factory (e.g., corrupted PDF stream). |

**Note:** It is recommended to wrap calls to `setData` in a try/catch block if your application must handle or log such exceptions gracefully.

---

## Examples

### Example 1: Loading a PDF Document

```cpp
#include <QFile>
#include <QByteArray>
#include "ExtractorEngine.h"

int main()
{
    // Read PDF file from disk
    QFile file("report.pdf");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open file!";
        return -1;
    }

    QByteArray pdfBytes = file.readAll();
    file.close();

    // Initialize extractor engine
    ExtractorEngine engine;
    engine.setData(pdfBytes, "report.pdf", "application/pdf");

    // Proceed with extraction...
    engine.process();
    return 0;
}
```

### Example 2: Parsing an In‑Memory Image Blob

```cpp
#include <QByteArray>
#include <QBuffer>
#include "ExtractorEngine.h"

void parseImage(const QByteArray &imageBlob)
{
    ExtractorEngine engine;

    // Provide no filename; use in‑memory data and explicit MIME type
    engine.setData(imageBlob, /*fileName=*/ QStringView{}, "image/png");

    // Extract metadata, text, OCR, etc.
    engine.process();
}
```

---

## Notes

- **Pimpl Idiom**: The implementation uses a private `d` pointer (`QScopedPointer` or similar) to manage internal state. Users of `ExtractorEngine` do not interact with `d` directly.
- **Node Factory**: `setData` delegates to `m_nodeFactory.createNode(...)`, which is responsible for:
  - Determining the correct parser based on MIME type or file signature.
  - Building a hierarchical node tree representing the document structure.
- **Replacement Behavior**: Consecutive calls to `setData` will overwrite the existing root node. Ensure that you process or store results from the previous data before calling again.
- **Thread Safety**: The engine (and thus `setData`) is **not** inherently thread‑safe. Do not invoke from multiple threads on the same `ExtractorEngine` instance without external synchronization.
- **Performance Considerations**: For large data buffers, consider streaming approaches or chunked parsing (if supported by your node factory) to limit peak memory usage.

---

*Document generated by the ExtractorEngine development team.*

# setContent

# `ExtractorEngine::setContent`

## Overview

The `setContent` method initializes or updates the internal extraction tree (root node) by delegating to the engine’s node factory. It accepts arbitrary input data (text, binary blobs, images, etc.) together with a MIME type hint so that the extractor can build the appropriate parsing/processing node hierarchy for subsequent content extraction operations.

---

## Signature

```cpp
void ExtractorEngine::setContent(const QVariant &data,
                                 QStringView mimeType);
```

---

## Parameters

| Name      | Type           | Description                                                                                                         |
|-----------|----------------|---------------------------------------------------------------------------------------------------------------------|
| `data`    | `QVariant`     | The raw content to be processed. Supported types include but are not limited to: <ul><li>`QString`, `QByteArray` (HTML, XML, plain text)</li><li>`QImage`, `QPixmap` (images)</li><li>`QList<QVariant>` (for multipart data)</li></ul> |
| `mimeType`| `QStringView`  | A MIME-type hint (e.g. `"text/plain"`, `"text/html"`, `"image/png"`, `"multipart/alternative"`). This guides the node factory in choosing an appropriate parsing node. |

---

## Returns

```cpp
void
```

This method does **not** return a value. Instead, it sets or replaces the engine’s internal root node, which can later be accessed (e.g. via a `rootNode()` getter) for content extraction.

---

## Exceptions / Errors

- **Unsupported MIME Type**  
  If the provided `mimeType` is not recognized or no corresponding node is registered in the node factory, a `std::runtime_error` (or an engine‑specific exception) may be thrown.
- **Invalid Data**  
  If `data` cannot be converted to a suitable input format for the chosen node (for example, passing a non-image `QVariant` when `mimeType` is `"image/png"`), the factory may throw or return a null/invalid node pointer.
- **Memory Allocation Failure**  
  As with any dynamic node creation, a bad allocation (e.g. `std::bad_alloc`) can be thrown if system memory is exhausted.

---

## Examples

### 1. Extracting Plain Text

```cpp
#include <QCoreApplication>
#include "ExtractorEngine.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    ExtractorEngine engine;

    // Plain-text data
    QString text = "Hello, OpenAI!";
    engine.setContent(text, "text/plain");

    // Suppose rootNode() returns a pointer to a TextNode
    auto root = engine.rootNode();
    qDebug() << "Extracted text:" << root->toPlainText();

    return 0;
}
```

### 2. Parsing an HTML Document

```cpp
#include <QCoreApplication>
#include "ExtractorEngine.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    ExtractorEngine engine;

    // HTML content in a QByteArray
    QByteArray html = R"(
        <html>
          <body>
            <h1>Report</h1>
            <p>This is an <b>HTML</b> excerpt.</p>
          </body>
        </html>
    )";
    engine.setContent(html, "text/html");

    // Traverse the root node to extract headings, paragraphs, etc.
    auto root = engine.rootNode();
    qDebug() << "Headings found:" << root->elementsByTagName("h1");
    qDebug() << "Paragraphs:" << root->elementsByTagName("p");

    return 0;
}
```

### 3. Processing an Image

```cpp
#include <QImage>
#include "ExtractorEngine.h"

// Load an image and feed it to the extractor for OCR or metadata extraction
QImage image("scanned_document.png");
ExtractorEngine engine;
engine.setContent(QVariant::fromValue(image), "image/png");

auto root = engine.rootNode();
// For example, OCRNode might be a child that provides recognized text:
qDebug() << "OCR result:" << root->childNodes()[0]->toPlainText();
```

---

## Notes

- **Zero-Copy MIME Hint**  
  The `mimeType` parameter is a `QStringView`, avoiding unnecessary allocations. Ensure that the underlying character data remains valid until the call completes.
- **Delegation to Node Factory**  
  Internally, `setContent` calls `d->m_nodeFactory.createNode(data, mimeType)`. All logic for selecting the correct node subclass (text, HTML, image, multipart, etc.) resides in the factory.
- **Thread Safety**  
  Modifying the root node is **not** thread‑safe. Always call `setContent` on the same thread that will traverse or extract from the engine, unless you provide your own synchronization.
- **Reentrancy**  
  Calling `setContent` again will discard the previous node tree and construct a new one. Any outstanding pointers or iterators to the old tree will become invalid.
- **Extending Supported Types**  
  To support new data formats or custom nodes, register your node factory extension before invoking `setContent`.
- **Error Handling**  
  It is recommended to wrap calls to `setContent` in a `try/catch` block if you anticipate malformed data or unsupported formats at runtime.

---

*End of Documentation*

# setContext

# `ExtractorEngine::setContext`

## Overview

Sets the extraction context for the engine by creating an internal context node from the provided data and MIME type. This context node is used by the `ExtractorEngine` to guide further extraction operations (e.g., parsing, indexing, or analysis) based on the nature of the input data.

---

## Syntax

```cpp
void ExtractorEngine::setContext(const QVariant &data,
                                 QStringView mimeType);
```

---

## Parameters

| Parameter | Type               | Description                                                                 |
|:---------:|:------------------:|:----------------------------------------------------------------------------|
| `data`    | `const QVariant &` | The raw input data to extract from. Can hold text, binary blobs, images, etc.|
| `mimeType`| `QStringView`      | The MIME type (e.g., `"text/plain"`, `"text/html"`, `"image/png"`) that      |
|           |                    | describes the format of `data`. Helps the engine choose the appropriate      |
|           |                    | parsing strategy.                                                            |

---

## Returns

| Return Type | Description                                        |
|:-----------:|:---------------------------------------------------|
| `void`      | This function does not return a value.             |

---

## Exceptions / Error Handling

- **Invalid or unsupported MIME type**  
  If `mimeType` is not recognized by the internal node factory, the engine may:
  - Fall back to auto-detection of the data format, or
  - Create a default (empty or “null”) context node, issuing a warning to the application log.
- **Invalid `QVariant` data**  
  If `data` does not contain a compatible type for the requested `mimeType`, the node factory may throw or return an invalid node. The engine will typically guard against null nodes but may emit a warning.

> **Note:** No exceptions are propagated directly by `setContext()` itself. Any error handling or logging is performed internally within the node factory or the engine’s debug/assert infrastructure.

---

## Examples

### Example 1: Plain Text Extraction
```cpp
#include <QVariant>
#include "extractorengine.h"

void processText(const QString &input)
{
    ExtractorEngine engine;
    // Set up a text/plain context to parse the input as plain text
    engine.setContext(QVariant(input), QStringView("text/plain"));

    // Now you can call other extraction methods on `engine`...
    engine.extractKeywords();
    engine.generateSummary();
}
```

### Example 2: HTML Document Extraction
```cpp
#include <QFile>
#include <QVariant>
#include "extractorengine.h"

void processHtmlFile(const QString &filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly))
        return; // Handle error: file not found or unreadable

    QByteArray htmlData = file.readAll();
    ExtractorEngine engine;

    // Context is set to HTML to preserve markup semantics
    engine.setContext(QVariant(htmlData), QStringView("text/html"));

    // Perform HTML-specific extraction
    auto links = engine.extractHyperlinks();
    auto headings = engine.extractHeadings();
    // ...
}
```

---

## Notes

- **Internal Node Factory**  
  The call to `setContext` delegates to `d->m_nodeFactory.createNode(data, mimeType)`. The returned node is stored in the private member `d->m_contextNode`, and drives all subsequent extraction logic.
  
- **Thread Safety**  
  `ExtractorEngine` is **not** guaranteed to be thread-safe. Protect concurrent calls to `setContext()` (or any other engine method) with external synchronization if you share an engine instance across threads.

- **Lifetime & Ownership**  
  The created context node is owned by the `ExtractorEngine` instance (`d->m_contextNode`). Do **not** attempt to delete or modify it externally.

- **MIME Type Matching**  
  For best results, supply a precise MIME type. If omitted or incorrect, the engine may invoke a fallback mechanism, which can be slower or less accurate.

- **Performance Considerations**  
  - Large binary blobs (e.g., multi-megabyte images) may incur a non-trivial cost in node creation.  
  - Reusing the same `ExtractorEngine` instance with different contexts can be faster than constructing new engines repeatedly.

---

*Documented by the Extraction SDK Team*

# setContextDate

```markdown
# `ExtractorEngine::setContextDate`

## Overview

The `setContextDate` method allows you to specify or update the date and time context used internally by the `ExtractorEngine`. This context date/time is propagated down to the engine’s context node (via `m_contextNode`) and can influence date-based filters, querying logic, or any other feature that depends on a reference timestamp.

---

## Syntax

```cpp
void ExtractorEngine::setContextDate(const QDateTime &dt);
```

---

## Parameters

| Name | Type            | Description                                                                           |
| ---- | --------------- | ------------------------------------------------------------------------------------- |
| dt   | `const QDateTime&` | The date/time value to be used as the new context. If invalid, the context date will be set accordingly but may have limited downstream effect. |

---

## Return Value

This method does not return a value.

| Type | Description               |
| ---- | ------------------------- |
| void | No return data.           |

---

## Exceptions / Errors

- **No exceptions** are explicitly thrown by this method.
- If `dt` is an invalid `QDateTime` (`dt.isValid() == false`), downstream components may ignore the context date or treat it as “no date set.” It is the caller’s responsibility to ensure that the `QDateTime` is valid if a concrete timestamp is required.

---

## Examples

### Example 1: Setting the context date to the current time

```cpp
#include <QDateTime>
#include "ExtractorEngine.h"

int main()
{
    ExtractorEngine engine;
    QDateTime now = QDateTime::currentDateTime();
    engine.setContextDate(now);

    // Proceed with extraction or queries that rely on the current timestamp
    engine.process();
    return 0;
}
```

### Example 2: Using a custom date/time for reproducible results

```cpp
#include <QDateTime>
#include "ExtractorEngine.h"

int main()
{
    ExtractorEngine engine;
    // Set a fixed date for testing: January 1, 2020 at midnight (UTC)
    QDateTime fixedDate(QDate(2020, 1, 1), QTime(0, 0), Qt::UTC);
    engine.setContextDate(fixedDate);

    // Now all operations use 2020-01-01T00:00:00Z as the reference
    engine.runBatchExtraction();
    return 0;
}
```

---

## Notes

- **Forwarding implementation**: This method is a thin wrapper that forwards the provided `QDateTime` to the private context node (`m_contextNode.setContextDateTime(dt)`).
- **Thread safety**: Ensure that calls to `setContextDate` occur in a thread-safe context (e.g., before spawning worker threads) if `ExtractorEngine` is used concurrently.
- **Invalid dates**: Passing an invalid `QDateTime` is allowed but may lead to no-ops or fallback behavior in downstream logic. Always check `dt.isValid()` if you require strict date enforcement.
- **No deep copy overhead**: The parameter is passed as a const reference to avoid unnecessary copying; internally, it is stored or forwarded as needed.
- **Typical usage**: You generally call this method before invoking extraction, parsing, or query operations that require a baseline or “contextual” timestamp.

---
```

# hints

# `ExtractorEngine::hints()`

## Overview  
Returns a copy of the current hint‐set used by the extractor engine. These “hints” typically encapsulate user‐configured options or context that influence how the engine performs extraction (e.g. parsing modes, optimizations, filters, etc.). This accessor is `const` and does not modify the engine state.

```cpp
ExtractorEngine::Hints ExtractorEngine::hints() const;
```

---

## Parameters  
This member function does not take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns  
**`ExtractorEngine::Hints`**  
A copy of the engine’s current hints. Modifications to the returned object do not affect the internal state of the engine unless you explicitly reapply it (e.g. via a corresponding `setHints()` method, if available).

---

## Exceptions / Error Handling  
This function is guaranteed **not** to throw any exceptions under normal operation. It simply returns the stored `m_hints` member from the private implementation.  

---

## Examples  

### Example 1: Inspect and log current hints  
```cpp
#include <iostream>
#include "ExtractorEngine.h"

int main() {
    ExtractorEngine engine;
    // Retrieve a copy of the engine’s current hints
    ExtractorEngine::Hints currentHints = engine.hints();

    // Suppose Hints has a toString() or similar introspection method
    std::cout << "Current extraction hints: "
              << currentHints.toString()
              << std::endl;

    return 0;
}
```

### Example 2: Compare hints between two engines  
```cpp
#include "ExtractorEngine.h"

int main() {
    ExtractorEngine engineA;
    ExtractorEngine engineB;

    // Retrieve and compare
    if (engineA.hints() != engineB.hints()) {
        // They differ—take remedial action or synchronize them
        engineB.setHints(engineA.hints());
    }

    // Now both engines have identical hint configurations
    return 0;
}
```

### Example 3: Modify and reapply hints  
```cpp
#include "ExtractorEngine.h"

int main() {
    ExtractorEngine engine;

    // Get a modifiable copy of the hints
    auto hintsCopy = engine.hints();

    // Assume Hints provides an enableOption/disableOption API
    hintsCopy.enableOption(ExtractorEngine::Hints::Option::CaseInsensitive);
    hintsCopy.disableOption(ExtractorEngine::Hints::Option::StrictMode);

    // Reapply the updated hints back to the engine
    engine.setHints(hintsCopy);

    // Run extraction with the new configuration
    engine.extract("input.dat");

    return 0;
}
```

---

## Notes  
- **Const‐correctness**: Being a `const` member function, `hints()` guarantees not to modify any part of `ExtractorEngine`.  
- **Copy semantics**: The method returns a copy of the internal `m_hints` data. Subsequent mutations on the returned object will **not** affect the engine’s internal hint state unless explicitly set back.  
- **Private Implementation**: Under the hood, this function simply does `return d->m_hints;`, where `d` is the private implementation pointer (`Pimpl`).  
- **Performance considerations**: If `Hints` is a heavy object, consider move‐semantics or a dedicated “view” accessor if you need read‐only access without copying.  
- **Thread safety**: Concurrent calls to `hints()` are safe as long as no other thread is modifying the engine’s hints (e.g. via `setHints()`).  

# setHints

# `ExtractorEngine::setHints`

---

## Overview

The `setHints` function allows you to configure the behavior of an `ExtractorEngine` instance by supplying a set of “hints”—a bitmask of flags that influence how data extraction is performed (e.g., case sensitivity, inclusion of metadata, verbosity, etc.). Internally, this setter updates the engine’s private implementation (PIMPL) member to use the specified hints on subsequent extraction operations.

---

## Syntax

```cpp
void ExtractorEngine::setHints(ExtractorEngine::Hints hints);
```

---

## Parameters

| Parameter | Type                              | Description                                                                                     |
|-----------|-----------------------------------|-------------------------------------------------------------------------------------------------|
| `hints`   | `ExtractorEngine::Hints`          | Bitmask of flags (hint constants) that customize the extraction behavior of the engine.        |

**Hint Flags (example)**  
> The exact values and meanings of `ExtractorEngine::Hints` depend on your version of the library. Typical flags include:  
> - `Hints::IncludeMetadata` — include metadata in the output  
> - `Hints::CaseInsensitive` — perform case‐insensitive matching  
> - `Hints::VerboseOutput` — generate verbose debug information  
> - `Hints::DefaultHints` — default combination of flags  

---

## Return Value

```
void
```

This function does not return a value.

---

## Exceptions / Error Handling

This function is a simple setter and does **not** throw exceptions. It does **not** perform any validation on the hint values, so providing an invalid or unsupported flag combination may lead to undefined behavior during extraction.

---

## Examples

### Example 1: Enabling Verbose Output

```cpp
#include "ExtractorEngine.hpp"

int main() {
    ExtractorEngine engine;

    // Enable default processing plus verbose debug output
    auto hints = ExtractorEngine::Hints::DefaultHints 
               | ExtractorEngine::Hints::VerboseOutput;
    engine.setHints(hints);

    // Run extraction with verbose logging enabled
    engine.extract("input/file.txt");
    return 0;
}
```

### Example 2: Case-Insensitive Extraction with Metadata

```cpp
#include "ExtractorEngine.hpp"

int main() {
    ExtractorEngine engine;

    // Combine a custom set of hints: include metadata & ignore case
    auto hints = ExtractorEngine::Hints::IncludeMetadata 
               | ExtractorEngine::Hints::CaseInsensitive;
    engine.setHints(hints);

    // Perform extraction. The engine will ignore case and include metadata sections.
    auto result = engine.extract("input/data.xml");

    // Process result...
    return 0;
}
```

---

## Notes

- **PIMPL Usage**  
  Internally, `setHints` simply assigns the provided flags to the private member `d->m_hints`. This follows the PIMPL (pointer-to-implementation) idiom to hide internal details.
- **Thread Safety**  
  Calling `setHints` is **not** inherently thread-safe. If you share a single `ExtractorEngine` instance across threads, synchronize calls to `setHints` (and extraction) externally.
- **Invocation Order**  
  Set your desired hints **before** invoking any extraction methods. Changing hints mid-extraction has no effect on already-started operations.
- **No Validation**  
  The method does not verify that the combination of flags is meaningful or supported together. Invalid combinations may lead to partial or incorrect extraction results.

---

*End of Documentation for `ExtractorEngine::setHints`*

# extract

```markdown
# `ExtractorEngine::extract`

Extracts and returns the fully processed JSON‑LD representation from the engine’s root node. Internally, this method wires up the root node into its context, invokes the engine’s processing pipeline, and then retrieves the JSON‑LD result as a `QJsonArray`.

---

## Table of Contents

1. [Overview](#overview)  
2. [Parameters](#parameters)  
3. [Returns](#returns)  
4. [Exceptions / Error Conditions](#exceptions--error-conditions)  
5. [Examples](#examples)  
6. [Notes](#notes)  

---

## Overview

`ExtractorEngine::extract()` is the primary entry point for generating a JSON‑LD array from the current state of the extractor. It performs the following high‑level steps:

1. Sets up the parent/child relationship between the root node and its context node.  
2. Triggers the recursive processing of the entire node tree (`processNode`).  
3. Gathers and returns the resulting JSON‑LD statements in a `QJsonArray`.

This makes it ideal for situations where you have prepared or loaded a document/context into an `ExtractorEngine` instance and now need to serialize it out as JSON‑LD.

---

## Parameters

This function does **not** take any explicit parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | This method works on the internal state of the `ExtractorEngine` instance (particularly `m_rootNode` and `m_contextNode`). Ensure any required context and configuration has been set up on the engine before calling. |

---

## Returns

| Return Type   | Description                                                                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QJsonArray`  | A `QJsonArray` containing zero or more JSON‑LD objects (typically RDF triples or graph fragments) as generated by the engine. Each array element is a valid JSON‑LD node. |

---

## Exceptions / Error Conditions

Although `extract()` itself does not declare any inline `throw` statements, the following error conditions may arise:

| Condition                                                     | Behavior                                                                                                                                             |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uninitialized or improperly configured context/root nodes     | You may get an empty `QJsonArray` or partially malformed JSON‑LD. Check your context and node setup before invoking `extract()`.                       |
| Internal processing errors in `processNode` (runtime errors)  | Any exceptions or Qt warnings thrown during node processing are forwarded (i.e., not caught) and will propagate up to the caller.                     |
| Memory allocation failures (rare)                              | Standard C++ `std::bad_alloc` may be thrown if the system is out of memory while building the JSON array.                                            |

> **Tip:** Wrap your call to `extract()` in a try/catch block if you anticipate exceptional conditions:
> ```cpp
> try {
>     QJsonArray result = engine.extract();
>     // …
> } catch (const std::exception &e) {
>     qWarning() << "Extraction failed:" << e.what();
> }
> ```

---

## Examples

Below are two practical usage scenarios for `ExtractorEngine::extract()`.

### Example 1: Basic Extraction from a Preconfigured Engine

```cpp
#include <QJsonArray>
#include <QDebug>
#include "ExtractorEngine.h"

// Assume you have loaded or constructed a context and fed data into the engine.
int main() {
    ExtractorEngine engine;

    // 1. Set up the context (e.g., a JSON-LD context or HTML document with microdata).
    engine.setContextNode(myContextNode);

    // 2. Optionally configure additional processing rules (namespaces, custom handlers, etc.).
    engine.configureOption(ExtractorEngine::Option::MergeGraph, true);

    // 3. Perform the extraction.
    QJsonArray jsonLd = engine.extract();

    // 4. Output or further process the JSON-LD.
    qDebug().noquote() << QJsonDocument(jsonLd).toJson(QJsonDocument::Indented);

    return 0;
}
```

### Example 2: Embedding Extraction in a Larger Workflow

```cpp
#include <QFile>
#include <QJsonDocument>
#include <QJsonArray>
#include "ExtractorEngine.h"

void saveJsonLdToFile(ExtractorEngine &engine, const QString &outputPath) {
    // Prepare engine context (e.g., parse an HTML file for schema.org microdata).
    engine.loadFromHtmlFile("page-with-microdata.html");

    // Extract JSON-LD statements.
    QJsonArray graph = engine.extract();

    // Write to disk.
    QFile outFile(outputPath);
    if (!outFile.open(QIODevice::WriteOnly)) {
        throw std::runtime_error("Unable to open output file for writing.");
    }

    QJsonDocument doc(graph);
    outFile.write(doc.toJson(QJsonDocument::Indented));
    outFile.close();
}

int main() {
    try {
        ExtractorEngine engine;
        saveJsonLdToFile(engine, "output.jsonld");
        qDebug() << "Extraction and save completed successfully.";
    } catch (const std::exception &e) {
        qCritical() << "Error during extraction or file save:" << e.what();
    }
    return 0;
}
```

---

## Notes

- **D‑Pointer Pattern**: This method uses the private `d` pointer (`d->m_rootNode`, `d->m_contextNode`), following Qt’s d‑pointer idiom for binary compatibility.  
- **Thread Safety**: `ExtractorEngine` instances are **not** inherently thread‑safe. If you must run extractions in parallel, use separate engine instances or guard with your own synchronization.  
- **Idempotence**: Calling `extract()` multiple times without reconfiguring the engine will produce identical output. Internally, the root node’s result buffer is replaced on each call.  
- **Includes**: To use `extract()`, ensure you have:
  ```cpp
  #include <QJsonArray>
  #include "ExtractorEngine.h"
  ```
- **Performance Considerations**: For large documents or deep node hierarchies, `processNode` may be CPU‑ and memory‑intensive. Consider incremental processing or streaming mechanisms if you hit resource bottlenecks.

---

*Document generated by [YourCompany] Software Documentation Generator — Version 1.0*
```

# setUseSeparateProcess

# `ExtractorEngine::setUseSeparateProcess`

Enable or disable the use of a separate process for node creation and extraction tasks. This setter method forwards the flag to the internal `NodeFactory`, allowing extraction steps to run in an isolated process for improved stability or debugging.

---

## Overview

By default, `ExtractorEngine` may perform extraction tasks (such as parsing, indexing, or code analysis) in‑process. Calling `setUseSeparateProcess(true)` instructs the engine to dispatch these tasks to a dedicated helper process. This can:

- Improve overall stability by isolating crashes or memory leaks in a separate process.
- Simplify debugging and profiling by keeping the main application process clean.
- Potentially introduce a small IPC overhead.

---

## Prototype

```cpp
void ExtractorEngine::setUseSeparateProcess(bool separateProcess);
```

---

## Parameters

| Name             | Type    | Description                                                                                 |
| ---------------- | ------- | ------------------------------------------------------------------------------------------- |
| `separateProcess`| `bool`  | Pass `true` to run node creation & extraction in a separate process; `false` to run in‑process. |

---

## Returns

This method returns no value (i.e. `void`).

---

## Exceptions / Errors

This setter itself does **not** throw any exceptions. However, when the engine later attempts to spawn or communicate with the helper process, the underlying `NodeFactory` may encounter errors such as:

- **Process launch failures** (e.g. insufficient permissions, missing executables).
- **Inter‑process communication errors**.

Such runtime errors will typically be reported via the engine’s logging mechanism or error‐callback interfaces, not via this setter.

---

## Usage Examples

### Example 1: Enabling Separate Process for Production Stability

```cpp
#include "ExtractorEngine.h"

int main()
{
    // Create the engine
    ExtractorEngine engine;

    // Enable a separate process for extraction tasks to isolate crashes
    engine.setUseSeparateProcess(true);

    // Configure and start extraction
    engine.configure(...);
    engine.startExtraction();

    return 0;
}
```

### Example 2: Disabling Separate Process for Local Debugging

```cpp
#include "ExtractorEngine.h"

void debugExtraction()
{
    ExtractorEngine engine;

    // Run everything in‑process to step through code more easily
    engine.setUseSeparateProcess(false);

    // Run a single file extraction
    engine.extractFile("/path/to/source.cpp");
    
    // Inspect internal state or set breakpoints in the NodeFactory
}

int main()
{
    debugExtraction();
    return 0;
}
```

---

## Notes

- **Ordering matters**: Call this method **before** starting any extraction or node‑factory operations. Changing the mode mid‑extraction will not affect already‑spawned processes.
- **Thread‑safety**: Avoid toggling this flag concurrently from multiple threads. It is recommended to configure the engine once during initialization.
- **Performance trade‑off**: While a separate process enhances fault isolation, it introduces IPC overhead. Benchmark both modes if throughput is critical.
- **Implementation detail**: Internally, this call simply forwards the boolean to `d->m_nodeFactory.setUseSeparateProcess(separateProcess)`. All logic for spawning, monitoring, and communicating with the helper process resides within the `NodeFactory` component.

---

By using `setUseSeparateProcess`, you gain fine‑grained control over how extraction workloads are isolated, making it easier to tailor your application’s stability, debug‑ability, and performance characteristics.

# setAdditionalExtractors

# `ExtractorEngine::setAdditionalExtractors`

---

## Overview

The `setAdditionalExtractors` member function allows you to supply a custom list of extractors to an existing `ExtractorEngine` instance. By accepting an rvalue reference to a `std::vector` of `const AbstractExtractor*`, the function efficiently **moves** your vector into the engine’s internal storage, avoiding an extra copy of the container. This mechanism is useful when you need to extend or override the engine’s built‑in extraction logic with your own extractor implementations.

---

## Signature

```cpp
void ExtractorEngine::setAdditionalExtractors(std::vector<const AbstractExtractor*> &&extractors);
```

---

## Parameters

| Name        | Type                                         | Description                                                                                           |
|:-----------:|:--------------------------------------------:|:------------------------------------------------------------------------------------------------------|
| `extractors`| `std::vector<const AbstractExtractor*>&&`    | An rvalue reference to a vector of pointers to `AbstractExtractor`. Each pointer represents an additional extractor that the engine will invoke during text processing. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Handling

- **No exceptions are explicitly thrown** by this method itself.  
- However, if any of the pointers in the vector are invalid (e.g., dangling or null), subsequent calls into the engine’s extraction process may lead to undefined behavior.
- Because this method uses move semantics, any exception during move (highly unlikely for pointer containers) would propagate from the standard library—but in practice moving a `std::vector` of raw pointers does not allocate or throw.

---

## Examples

### Example 1: Supplying dynamically allocated extractors

```cpp
#include <vector>
#include "ExtractorEngine.h"
#include "KeywordExtractor.h"
#include "DateExtractor.h"

int main()
{
    // Create engine
    ExtractorEngine engine;

    // Build a vector of custom extractors (dynamic allocation for illustration)
    std::vector<const AbstractExtractor*> customExtractors;
    customExtractors.push_back(new KeywordExtractor("TODO|FIXME"));
    customExtractors.push_back(new DateExtractor("yyyy-MM-dd"));

    // Move the custom extractors into the engine (engine does NOT take ownership of the pointers)
    engine.setAdditionalExtractors(std::move(customExtractors));

    // After move, customExtractors is empty; engine will use these extractors
    std::string text = "2023-03-15: TODO review design.";
    auto results = engine.extract(text);

    // Clean up allocated extractors (user responsibility)
    // Note: The engine stored raw pointers, so you must delete them when no longer needed.
    delete dynamic_cast<const KeywordExtractor*>(results.extractors()[0]);
    delete dynamic_cast<const DateExtractor*>(results.extractors()[1]);

    return 0;
}
```

### Example 2: Using stack‑allocated extractor instances

```cpp
#include <vector>
#include "ExtractorEngine.h"
#include "PatternExtractor.h"
#include "EntityExtractor.h"

int main()
{
    // Stack-allocated extractor instances
    PatternExtractor pattern("^\\d{4}-\\d{2}-\\d{2}$");
    EntityExtractor entity;

    // Prepare vector of pointers to our local extractors
    std::vector<const AbstractExtractor*> myExtractors = { &pattern, &entity };

    ExtractorEngine engine;
    engine.setAdditionalExtractors(std::move(myExtractors));
    // myExtractors is now empty; engine holds pointers to pattern & entity.

    std::string input = "2023-03-15 Invoice #12345";
    auto extraction = engine.extract(input);

    // pattern & entity live until end of scope, so pointers remain valid
    for (const auto &item : extraction.results()) {
        std::cout << item << "\n";
    }

    return 0;
}
```

---

## Notes

- **Move semantics**  
  The function signature takes an rvalue reference (`&&`) and calls `std::move` internally, ensuring the vector’s contents are transferred rather than copied. After the call, the original container (`extractors`) is left in a valid but unspecified (typically empty) state.

- **Ownership & lifetime**  
  The engine **does not** take ownership of the pointed‐to extractors. It merely stores the raw pointers. It is your responsibility to ensure that each `AbstractExtractor` remains alive (i.e., outlives the engine’s usage of it) and to clean up any dynamically allocated extractors when appropriate.

- **Thread safety**  
  `setAdditionalExtractors` is **not** thread‑safe. Do not invoke this method concurrently with other engine operations (e.g., `extract()`) on the same `ExtractorEngine` instance without your own synchronization.

- **Internal storage**  
  Internally, the engine holds these pointers in `d->m_additionalExtractors`. Any subsequent calls to `setAdditionalExtractors` will overwrite the previous list.

---

_End of documentation._

# usedCustomExtractor

```markdown
# `ExtractorEngine::usedCustomExtractor()`

---

## Overview

`usedCustomExtractor()` returns the identifier (e.g. file path, plugin name or class name) of the custom extractor currently in use by an `ExtractorEngine`. If no custom extractor has been configured, it returns an empty `QString`, indicating that the engine is falling back to its built‑in/default extraction logic.

---

## Declaration

```cpp
QString ExtractorEngine::usedCustomExtractor() const;
```

---

## Parameters

This method does **not** take any parameters.

---

## Return Value

| Type     | Description                                                                                       |
|:---------|:--------------------------------------------------------------------------------------------------|
| `QString`| The name or path of the custom extractor in use. Returns an empty `QString` if no custom extractor has been set. |

---

## Exceptions / Errors

- This function does **not** throw any exceptions.
- Under normal operation it will never produce a runtime error.
- If no custom extractor is configured, you simply get back an empty `QString`.

---

## Examples

### Example 1: Simple logging of the active extractor

```cpp
#include "extractorengine.h"
#include <QDebug>

void logActiveExtractor(const ExtractorEngine &engine)
{
    QString extractor = engine.usedCustomExtractor();
    if (!extractor.isEmpty()) {
        qDebug() << "Custom extractor in use:" << extractor;
    }
    else {
        qDebug() << "Using default extractor implementation.";
    }
}
```

### Example 2: Conditional preprocessing based on extractor path

```cpp
#include "extractorengine.h"
#include <iostream>

void prepareAndExtract(ExtractorEngine &engine)
{
    QString customExtractor = engine.usedCustomExtractor();
    
    // If a specific custom extractor is loaded, perform extra setup
    if (customExtractor == "/usr/lib/mycustomextractor.so") {
        std::cout << "Initializing MyCustomExtractor special setup..." << std::endl;
        // e.g. engine.configureCustomOption(...);
    }
    
    // Execute the main extraction routine
    engine.performExtraction();
}
```

---

## Notes

- **Implementation detail:**  
  This call is simply forwarded to the private implementation (`d->m_rootNode.usedExtractor()`) as part of the Pimpl (d‑pointer) pattern. There is no heavy logic here—just a quick lookup.

- **Copy-on-write semantics:**  
  Returning a `QString` is efficient due to Qt’s implicit sharing; the actual data is not duplicated unless it’s modified.

- **When to call:**  
  To obtain meaningful results, call this method *after* you have configured the engine (for example, after `setCustomExtractor(...)` or any initialization routine). If you call it too early, you will receive an empty string.

- **Thread safety:**  
  This method is read‑only and thus safe to call from multiple threads *provided* no other thread is concurrently modifying the engine’s configuration.

---

**See Also:**  
- `ExtractorEngine::setCustomExtractor(const QString &extractorPath)`  
- `ExtractorEngine::performExtraction()`  
- `ExtractorEngine::defaultExtractor()`
```

# documentNodeFactory

```markdown
# `ExtractorEngine::documentNodeFactory`

```cpp
/// Returns a pointer to the internal document‑node factory.
const ExtractorDocumentNodeFactory* ExtractorEngine::documentNodeFactory() const
{
    return &d->m_nodeFactory;
}
```

---

## Overview

The `documentNodeFactory()` method is a `const` member of `ExtractorEngine` that provides clients with read‑only access to the engine’s internal `ExtractorDocumentNodeFactory` instance. This factory is responsible for creating and configuring the various document‑node types (elements, text nodes, comments, etc.) that an `ExtractorEngine` operates on. By exposing a pointer to this factory, the engine allows external code to instantiate and manipulate document nodes without exposing its private implementation details.

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type                                       | Description                                                                                                   |
|:-------------------------------------------------:|:-------------------------------------------------------------------------------------------------------------:|
| `const ExtractorDocumentNodeFactory*`              | A constant pointer to the engine’s internal `ExtractorDocumentNodeFactory`. Ownership remains with the engine. |

---

## Exceptions / Errors

This method does **not** throw any exceptions and will always return a valid pointer to the internal factory (assuming the `ExtractorEngine` itself has been properly constructed). The returned pointer becomes invalid only when the `ExtractorEngine` is destroyed.

---

## Examples

Below are two common usage patterns when working with `documentNodeFactory()`.

### Example 1: Creating a New Document

```cpp
#include "ExtractorEngine.h"
#include "ExtractorDocumentNodeFactory.h"

int main()
{
    // 1. Instantiate the engine
    ExtractorEngine engine;

    // 2. Retrieve the (const) document-node factory
    const ExtractorDocumentNodeFactory* factory = engine.documentNodeFactory();

    // 3. Use the factory to create a new document node
    std::unique_ptr<ExtractorDocumentNode> documentNode(factory->createDocumentNode());

    // 4. (Optional) Configure your document...
    //    e.g. documentNode->setVersion("1.0");

    // 5. Consume the document (serialize, traverse, etc.)
    //    serializer.serialize(documentNode.get());

    return 0;
}
```

### Example 2: Building a Simple XML Fragment

```cpp
#include "ExtractorEngine.h"
#include "ExtractorDocumentNodeFactory.h"

void buildSimpleXml(ExtractorEngine& engine)
{
    // Acquire the factory for node creation
    auto factory = engine.documentNodeFactory();

    // Create the document root
    auto doc = factory->createDocumentNode();

    // Create an element <greeting>
    auto greetingElem = factory->createElementNode("greeting");

    // Create a text node "Hello, World!"
    auto textNode     = factory->createTextNode("Hello, World!");

    // Build the tree: <greeting>Hello, World!</greeting>
    greetingElem->appendChild(textNode);
    doc->appendChild(greetingElem);

    // Now 'doc' holds a minimal XML structure.
    // You can further manipulate or serialize it as needed.
}
```

---

## Notes

- **Ownership & Lifetime**  
  - The `ExtractorEngine` retains ownership of the `ExtractorDocumentNodeFactory` instance.  
  - Do **not** delete or free the returned pointer; doing so leads to undefined behavior.  
  - The pointer remains valid for the lifetime of the `ExtractorEngine` object.

- **Thread Safety**  
  - Calling `documentNodeFactory()` is `const` and internally simple, but operations on the factory (for example, changing factory settings or creating nodes) **may not** be thread‑safe.  
  - Synchronize externally if you share the factory across threads.

- **Implementation Detail (PIMPL Idiom)**  
  - The engine uses a PIMPL (pointer-to-implementation) pattern. The method simply returns the address of `d->m_nodeFactory` to hide concrete factory details from clients and speed up compile times.

- **Error Conditions**  
  - Since `m_nodeFactory` is a member of the fully constructed PIMPL object (`d`), this method never returns `nullptr` under normal circumstances. If the engine was never properly constructed or has already been destroyed, calling this method results in undefined behavior rather than a thrown exception.
```

<!-- End of document -->
```

# barcodeDecoder

```markdown
# `ExtractorEngine::barcodeDecoder`

## Overview
Retrieves a pointer to the internal `BarcodeDecoder` instance used by the `ExtractorEngine`. This accessor allows client code to perform barcode-decoding operations (e.g., parsing, validating, or extracting data from barcode images) using the engine’s configured decoder.

---

## Method Signature
```cpp
const BarcodeDecoder* ExtractorEngine::barcodeDecoder() const;
```

---

## Parameters
This method does not accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| &mdash;    | &mdash;  | &mdash;      |

---

## Returns
| Return Type             | Description                                                                                       |
|-------------------------|---------------------------------------------------------------------------------------------------|
| `const BarcodeDecoder*` | A pointer to the `BarcodeDecoder` instance managed by this `ExtractorEngine`. The returned pointer is read-only. |

---

## Exceptions / Errors
This accessor is simple and does **not** throw exceptions under normal operation. However, be aware of the following considerations:

- **Null Pointer (Very Unlikely):**  
  Under correct initialization of `ExtractorEngine`, `barcodeDecoder()` should never return `nullptr`. If your engine instance fails to initialize its internal `BarcodeDecoder` (e.g., due to an out-of-memory condition during setup), you may get an invalid or null pointer. Always ensure the engine is successfully initialized before calling this method.

---

## Usage Examples

### Example 1: Decode a Single Barcode Image
```cpp
#include "ExtractorEngine.h"
#include "BarcodeDecoder.h"

int main() {
    // 1. Instantiate and initialize the engine
    ExtractorEngine engine;
    engine.initialize(/* config or options */);

    // 2. Obtain the BarcodeDecoder
    const BarcodeDecoder* decoder = engine.barcodeDecoder();
    if (!decoder) {
        std::cerr << "Failed to obtain barcode decoder!" << std::endl;
        return 1;
    }

    // 3. Decode a barcode from an image file
    std::string imagePath = "barcode.png";
    BarcodeResult result = decoder->decodeFromFile(imagePath);
    if (result.isValid()) {
        std::cout << "Decoded payload: " << result.payload() << std::endl;
    } else {
        std::cout << "Failed to decode barcode in " << imagePath << std::endl;
    }

    return 0;
}
```

### Example 2: Batch-Processing Multiple Images
```cpp
#include "ExtractorEngine.h"
#include "BarcodeDecoder.h"
#include <vector>

void processBatch(const std::vector<std::string>& images) {
    ExtractorEngine engine;
    engine.initialize();

    const BarcodeDecoder* decoder = engine.barcodeDecoder();
    if (!decoder) {
        throw std::runtime_error("Engine failed to initialize barcode decoder.");
    }

    for (const auto& filename : images) {
        BarcodeResult result = decoder->decodeFromFile(filename);
        if (result.isValid()) {
            std::cout << filename << " → " << result.payload() << std::endl;
        } else {
            std::cerr << "Error decoding " << filename << std::endl;
        }
    }
}

int main() {
    std::vector<std::string> files = { "code1.jpg", "code2.jpg", "code3.jpg" };
    processBatch(files);
    return 0;
}
```

---

## Notes
- **Const-Correctness**:  
  The method returns a pointer to a `const BarcodeDecoder`. This ensures callers cannot modify the engine’s internal decoder state directly. For stateful decoding configurations (e.g., setting specific decode hints), refer to the engine’s public API before calling `barcodeDecoder()`.
- **Thread Safety**:  
  If you share a single `ExtractorEngine` (and its internal `BarcodeDecoder`) across multiple threads, ensure external synchronization. The engine may maintain internal caches or scratch buffers that are not inherently thread-safe.
- **Lifetime**:  
  The returned pointer remains valid as long as the `ExtractorEngine` instance exists and is not destroyed or reconfigured. Do **not** store this pointer beyond the lifetime of its parent engine.
- **Performance**:  
  Directly reusing the same `BarcodeDecoder` instance (via this accessor) can improve performance by avoiding repeated allocations or reinitialization steps when decoding multiple barcodes in a loop.

---

*End of documentation for `ExtractorEngine::barcodeDecoder`.*
```

# extractorRepository

```markdown
# `ExtractorEngine::extractorRepository`

Retrieves a pointer to the internal `ExtractorRepository` managed by this `ExtractorEngine` instance. This repository acts as a registry and factory for all available extractors.

---

## Synopsis

```cpp
/// Returns a const pointer to the internal ExtractorRepository.
///
/// \return const ExtractorRepository* — non-owning, read‑only pointer to the repository
const ExtractorRepository* ExtractorEngine::extractorRepository() const;
```

---

## Overview

The `extractorRepository()` member function provides clients with read‑only access to the engine’s bundled `ExtractorRepository`. Through this repository, you can:

- Enumerate all registered extractors  
- Query extractor capabilities and metadata  
- Instantiate new extractor instances via factory methods  

Because it returns a `const` pointer, callers cannot modify the repository itself (e.g., register or deregister extractors) through this interface.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type                              | Description                                                                                       |
|-----------------------------------|---------------------------------------------------------------------------------------------------|
| `const ExtractorRepository*`      | A non‑owning, read‑only pointer to the engine’s internal extractor repository. The pointer remains valid as long as the `ExtractorEngine` instance exists. |

---

## Exceptions / Error Conditions

This function is guaranteed **not** to throw exceptions under normal usage. However, be aware of the following:

- If the `ExtractorEngine` object is in an uninitialized or partially constructed state (e.g., due to a failed constructor), dereferencing the returned pointer may result in undefined behavior (segmentation fault).
- It is the caller’s responsibility **not** to delete or free the returned pointer.

---

## Usage Examples

### Example 1: Listing All Registered Extractors

```cpp
#include "ExtractorEngine.h"
#include "ExtractorRepository.h"
#include <iostream>

int main() {
    ExtractorEngine engine;
    const ExtractorRepository* repo = engine.extractorRepository();

    std::cout << "Available extractors:\n";
    for (const auto& name : repo->availableExtractorNames()) {
        std::cout << " - " << name << "\n";
    }

    return 0;
}
```

### Example 2: Creating and Using an Extractor from the Repository

```cpp
#include "ExtractorEngine.h"
#include "ExtractorRepository.h"
#include "IExtractor.h"

void processFile(const std::string& filePath) {
    ExtractorEngine engine;
    const ExtractorRepository* repo = engine.extractorRepository();

    // Pick an extractor by name (e.g., "ImageMetadataExtractor")
    const std::string extractorName = "ImageMetadataExtractor";
    if (repo->hasExtractor(extractorName)) {
        std::unique_ptr<IExtractor> extractor = repo->createExtractor(extractorName);
        extractor->setSource(filePath);
        extractor->extract();
        auto metadata = extractor->metadata();
        // ... work with metadata ...
    } else {
        throw std::runtime_error("Extractor not available: " + extractorName);
    }
}
```

---

## Notes

- **Ownership & Lifetime**  
  The returned pointer is non‑owning. Do **not** delete it. It remains valid until the `ExtractorEngine` object is destroyed.

- **Thread Safety**  
  Read-only operations on the repository (e.g., querying names or capabilities) are safe for concurrent access provided no other thread is modifying the underlying engine or repository. Registration and deregistration of extractors (if supported) must be externally synchronized.

- **Const-Correctness**  
  Since this method is marked `const` and returns a `const` pointer, callers cannot alter the repository’s contents (no add/remove). For mutable access (if supported by your API), a non-const variant would be required.

- **Implementation Detail**  
  Internally, this function simply returns the address of the engine’s private repository member (`&d->m_repo`). This indirection via the `d`‑pointer (Pimpl idiom) hides implementation details from the public API header.

---

_End of documentation._
```

# scriptEngine

# `ExtractorEngine::scriptEngine` Documentation

## Overview

Retrieves the internal `ExtractorScriptEngine` instance associated with this `ExtractorEngine`.  
Before returning the script engine pointer, this method ensures the engine has a back‐reference to its parent `ExtractorEngine`. This allows scripts executed in the engine to interact with the extractor’s state and APIs.

---

## Declaration

```cpp
const ExtractorScriptEngine* ExtractorEngine::scriptEngine() const;
```

---

## Parameters

This method takes **no parameters**.

---

## Returns

| Type                                  | Description                                                                                       |
|---------------------------------------|---------------------------------------------------------------------------------------------------|
| `const ExtractorScriptEngine*`        | A pointer to the internal `ExtractorScriptEngine`. The returned pointer is valid as long as the parent `ExtractorEngine` instance remains alive. |

---

## Exceptions / Errors

This function does **not** throw any exceptions. It performs a simple setter call and returns a pointer to an existing member object.

---

## Examples

### Example 1: Basic retrieval and version query

```cpp
#include "ExtractorEngine.h"
#include "ExtractorScriptEngine.h"

int main()
{
    ExtractorEngine extractor;
    // Obtain the script engine
    const ExtractorScriptEngine* engine = extractor.scriptEngine();

    // Query the script engine version
    std::string version = engine->versionString();
    std::cout << "Script Engine Version: " << version << std::endl;

    return 0;
}
```

### Example 2: Evaluating a script that calls back into the extractor

```cpp
#include "ExtractorEngine.h"
#include <iostream>

int main()
{
    ExtractorEngine extractor;

    // Get the script engine and register a custom callback
    const ExtractorScriptEngine* scriptEng = extractor.scriptEngine();
    
    // Example: run a JavaScript snippet that calls a C++ callback
    const std::string script = R"(
        // 'extractor' object was bound automatically via setExtractorEngine()
        var result = extractor.getMetadata("filename");
        print("Metadata for filename:", result);
    )";

    // Execute the script
    if (!scriptEng->evaluateScript(script)) {
        std::cerr << "Script execution failed: "
                  << scriptEng->lastError() << std::endl;
    }

    return 0;
}
```

---

## Notes

1. **Const Method with `const_cast`**  
   Although `scriptEngine()` is a `const` member function, it internally calls:
   ```cpp
   d->m_scriptEngine.setExtractorEngine(const_cast<ExtractorEngine*>(this));
   ```
   to inject a non‑const back‑reference into the script engine. This is safe because:
   - The extractor’s state is not modified by this call.
   - The script engine needs the pointer only to invoke callbacks or query data from its parent.

2. **Lifetime and Ownership**  
   - The returned `ExtractorScriptEngine*` is owned by the `ExtractorEngine` object (`d->m_scriptEngine`).  
   - Do **not** delete or free the pointer.  
   - Ensure the `ExtractorEngine` remains alive as long as you use the script engine pointer.

3. **Thread Safety**  
   - If you plan to use the same `ExtractorEngine` (and its script engine) across multiple threads, ensure you serialize access appropriately or use external synchronization.  
   - By default, the script engine is **not** thread-safe.

4. **Usage Context**  
   - Call `scriptEngine()` once after constructing `ExtractorEngine` to bind the parent pointer; repeated calls simply reaffirm the binding.  
   - Use the returned pointer to load scripts, register callbacks, and drive custom extraction logic via scripting languages supported by `ExtractorScriptEngine`.

---

*End of Documentation*

# rootDocumentNode

```markdown
# `ExtractorEngine::rootDocumentNode`

Retrieves the root node of the document parse tree previously built or loaded by the `ExtractorEngine`.  
This node serves as the entry point for traversing, querying, or manipulating the structure of the extracted document.

---

## Signature

```cpp
ExtractorDocumentNode ExtractorEngine::rootDocumentNode() const;
```

---

## Overview

The `rootDocumentNode()` method provides access to the top‐level `ExtractorDocumentNode` representing the root of the document hierarchy.  
After you have loaded or extracted a document using `ExtractorEngine`, you can call this method to obtain the starting node for any further inspections or operations (e.g., iterating through children, searching for text, computing statistics, etc.).

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| *(none)*  | —    | This method is parameterless. |

---

## Returns

| Return Type             | Description                                                                                                                                              |
|-------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `ExtractorDocumentNode` | A copy of the root node of the document’s internal tree. If no document has been extracted (or the engine is in its default-constructed state), the returned node may be invalid or empty. |

---

## Exceptions / Errors

This method itself does **not** throw any exceptions. However, keep in mind:

- If the engine has not performed a successful extraction or load operation, the returned `ExtractorDocumentNode` may be in an “empty” or “invalid” state.
- It is the caller’s responsibility to check the validity of the returned node before using it.
- Any exceptions relating to document loading or extraction would have been thrown by earlier calls (e.g., `ExtractorEngine::load()`, `ExtractorEngine::extract()`, etc.).

---

## Examples

### Example 1: Basic Extraction Flow

```cpp
#include <iostream>
#include "ExtractorEngine.h"
#include "ExtractorDocumentNode.h"

int main()
{
    ExtractorEngine engine;
    engine.load("my_document.pdf");
    
    if (!engine.extract()) {
        std::cerr << "Extraction failed: " << engine.errorString() << "\n";
        return 1;
    }
    
    // Retrieve the root node and print its information
    ExtractorDocumentNode root = engine.rootDocumentNode();
    if (root.isValid()) {
        std::cout << "Root node type: " << root.typeName() << "\n";
        std::cout << "Number of top-level children: " << root.children().size() << "\n";
    } else {
        std::cerr << "No valid root node available.\n";
    }
    
    return 0;
}
```

### Example 2: Traversing the Document Tree

```cpp
#include "ExtractorEngine.h"
#include "ExtractorDocumentNode.h"

// Recursively prints all text nodes in the document
void printTextNodes(const ExtractorDocumentNode& node, int indent = 0)
{
    if (node.isValid() && node.type() == NodeType::Paragraph) {
        std::cout << std::string(indent, ' ') << node.text() << "\n";
    }
    for (const auto& child : node.children()) {
        printTextNodes(child, indent + 2);
    }
}

int main()
{
    ExtractorEngine engine;
    engine.load("report.docx");
    engine.extract();

    // Start from the root and traverse all children
    ExtractorDocumentNode root = engine.rootDocumentNode();
    printTextNodes(root);
    
    return 0;
}
```

---

## Notes

- **Return-by-value**: The method returns a copy of the internal `m_rootNode`. Modifying the returned `ExtractorDocumentNode` does **not** affect the engine’s internal state.
- **Const‑correctness**: This is a `const` method; it does not modify the `ExtractorEngine` instance.
- **Thread safety**: Calling this method is safe as long as no other thread is modifying the same `ExtractorEngine` instance. Concurrent modifications or extractions may lead to undefined behavior.
- **Performance**: For very large documents, copying the root node (and by extension its sub‑tree metadata) could be relatively expensive. If you need to traverse repeatedly, consider storing the returned root node once and reusing it.
- **Invalid state**: Always check `ExtractorDocumentNode::isValid()` (or equivalent) before using the node’s properties or children.

---
```

# processNode

```markdown
# `ExtractorEngine::processNode`

## Overview
The `processNode` member function of the `ExtractorEngine` class is responsible for processing a single `ExtractorDocumentNode`. Internally, it delegates the work to the private implementation (`d`), which performs the actual analysis, extraction, and any associated callback invocations. This method is a key building block in a larger document‐parsing or code‐extracting workflow.

---

## Syntax
```cpp
void ExtractorEngine::processNode(ExtractorDocumentNode &node) const;
```

---

## Parameters

| Name   | Type                             | Description                                                                                  |
| ------ | -------------------------------- | -------------------------------------------------------------------------------------------- |
| `node` | `ExtractorDocumentNode &`        | Reference to the document node to process. The node may represent a syntax element, AST node, token group, etc. Must be a valid node within the document context. |

---

## Return Value

**Type:** `void`  
This function does not return a value. All results of processing are stored internally in the engine or delivered via registered callbacks/handlers.

---

## Exceptions / Errors

This function may throw exceptions propagated from the private implementation or from user‑supplied callbacks:

| Exception Type            | Condition                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `std::invalid_argument`   | The supplied `node` is invalid or in an unsupported state.                                     |
| `std::runtime_error`      | A processing error occurred (syntax inconsistency, internal handler failure, etc.).           |
| `std::bad_alloc`          | Memory allocation failure during processing.                                                  |
| Any exception thrown by   | A user‑registered callback or filter invoked during node processing.                          |
| custom callbacks / filters|                                                                                               |

---

## Examples

### Example 1: Basic Node Processing

```cpp
#include "ExtractorEngine.h"
#include "ExtractorDocumentNode.h"

// A helper function that constructs a simple node for demonstration.
ExtractorDocumentNode createSampleNode(const std::string &code);

int main()
{
    ExtractorEngine engine;
    ExtractorDocumentNode node = createSampleNode("int main() { return 0; }");

    // Process the single node. Results are stored internally in 'engine'.
    engine.processNode(node);

    // (Optional) query engine for extracted symbols, tokens, etc.
    return 0;
}
```

### Example 2: Traversing and Processing an Entire Document

```cpp
#include "ExtractorEngine.h"
#include "ExtractorDocument.h"

// Recursively process every node in the document.
void traverseAndProcess(ExtractorEngine &engine, ExtractorDocument &doc)
{
    for (ExtractorDocumentNode &node : doc.getAllNodes())
    {
        engine.processNode(node);
    }
}

int main()
{
    ExtractorEngine engine;
    // Parse a C++ source file into a document object.
    ExtractorDocument document = parseSourceFile("example.cpp");

    // Process every node in the parsed document.
    traverseAndProcess(engine, document);

    // After processing, retrieve results (e.g., engine.generateReport()).
    return 0;
}
```

---

## Notes

1. **PIMPL Forwarding**  
   This method is a thin wrapper that simply forwards the call to the private implementation (`d->processNode(node)`). This design keeps the public API stable and hides implementation details.

2. **Thread Safety**  
   Although `processNode` is marked `const`, the underlying implementation may mutate internal state (for caching or collecting results). If you need to process nodes concurrently, either serialize calls externally or use separate `ExtractorEngine` instances per thread.

3. **Performance Considerations**  
   Because `processNode` is typically called in tight loops (e.g., for large document trees), keep callbacks, filters, and any heavy logic as lightweight as possible to avoid bottlenecks.

4. **Extensibility**  
   To customize behavior (filtering, callbacks, etc.), register handlers on the `ExtractorEngine` before invoking `processNode`. Subclassing `ExtractorEngine` solely to override `processNode` is not recommended, as it bypasses the PIMPL abstraction.

---

*End of documentation for `ExtractorEngine::processNode`.*
```

# processNode

# `processNode`

Processes a document node by extracting and transforming its content into the internal representation used by the extractor pipeline.

---

## Overview

The `processNode` function takes an `ExtractorDocumentNode` (by reference), analyzes its contents (metadata, attributes, and child elements), and updates the node’s internal state to prepare it for downstream processing (such as indexing, serialization, or rendering). It handles validation, normalization, and any necessary subtree traversal, ensuring that each node conforms to the extractor’s requirements.

---

## Function Signature

```cpp
void processNode(ExtractorDocumentNode &node);
```

---

## Parameters

| Name  | Type                          | Description                                                                                   |
|-------|-------------------------------|-----------------------------------------------------------------------------------------------|
| node  | `ExtractorDocumentNode &`     | Reference to the document node to process. On return, this node’s internal data will have been validated, normalized, and enriched as needed. |

---

## Returns

| Return Type | Description                                      |
|-------------|--------------------------------------------------|
| `void`      | This function does not return a value. All updates are made in-place on the input node. |

---

## Exceptions / Error Handling

| Exception Type                 | Condition                                                         |
|--------------------------------|-------------------------------------------------------------------|
| `std::invalid_argument`        | Thrown if the `node` is in an invalid state (e.g., missing mandatory attributes). |
| `std::runtime_error`           | Thrown if a processing step fails (e.g., I/O error during resource loading, or recursion depth exceeded). |

> **Note:** Callers should catch exceptions if they need to recover or report errors gracefully.

---

## Examples

Below are two illustrative examples demonstrating typical usage patterns.

### Example 1: Processing a Simple Text Node

```cpp
#include "ExtractorDocumentNode.h"
#include "extractor_pipeline.h"
#include <iostream>

int main() {
    // Create a text node with minimal data
    ExtractorDocumentNode textNode;
    textNode.setType("text");
    textNode.setContent("Hello, world!");

    try {
        // Process the node to validate and normalize it
        processNode(textNode);

        // After processing, the node is ready for rendering or indexing
        std::cout << "Processed node type: " << textNode.getType() << "\n";
        std::cout << "Normalized content: " << textNode.getContent() << "\n";
    }
    catch (const std::exception &ex) {
        std::cerr << "Failed to process text node: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

### Example 2: Processing a Nested Element (e.g., Section with Subsections)

```cpp
#include "ExtractorDocumentNode.h"
#include "extractor_pipeline.h"
#include <vector>

int main() {
    // Build a parent section node
    ExtractorDocumentNode sectionNode;
    sectionNode.setType("section");
    sectionNode.setAttribute("title", "Introduction");

    // Add a child paragraph node
    ExtractorDocumentNode paragraphNode;
    paragraphNode.setType("paragraph");
    paragraphNode.setContent("This is the first paragraph of the introduction.");
    sectionNode.addChild(paragraphNode);

    // Add another child paragraph node
    ExtractorDocumentNode paragraphNode2;
    paragraphNode2.setType("paragraph");
    paragraphNode2.setContent("Here is some more background information.");
    sectionNode.addChild(paragraphNode2);

    try {
        // Recursively process the entire section subtree
        processNode(sectionNode);

        // After processing, iterate processed children
        for (const auto &child : sectionNode.getChildren()) {
            std::cout << "Child type: " << child.getType()
                      << ", content: " << child.getContent() << "\n";
        }
    }
    catch (const std::exception &ex) {
        std::cerr << "Error processing section: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

## Notes

- **In-Place Modification**: `processNode` operates directly on the input `node`. No copy is made, so be cautious if you need to preserve the original state.
- **Subtree Traversal**: By default, the function will recursively process all descendant nodes, unless the node type has been marked as a leaf.
- **Normalization**:  
  - Text content is normalized (whitespace trimmed, special characters escaped).  
  - Attribute values are type-checked and converted (e.g., numeric strings → integers).
- **Validation**:  
  - Mandatory attributes (e.g., `id`, `type`) are checked.  
  - Unsupported node types trigger `std::invalid_argument`.
- **Extensibility**: To support custom node types or additional processing steps, subclass `ExtractorDocumentNode` and override the `onProcess()` hook.
- **Thread Safety**: The function is **not** thread-safe on the **same** `ExtractorDocumentNode` instance. Concurrent processing of different nodes is allowed.

---

> _End of Documentation for `processNode`_