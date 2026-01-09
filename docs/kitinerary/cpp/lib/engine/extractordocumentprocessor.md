# canHandleData

# `ExtractorDocumentProcessor::canHandleData`

Determines whether the processor is capable of handling a given chunk of encoded document data or a file name. This stub implementation always returns `false`, but concrete subclasses can override it to provide format‐specific detection logic (e.g. by inspecting magic numbers or file extensions).

```cpp
bool ExtractorDocumentProcessor::canHandleData(
    [[maybe_unused]] const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const
{
    return false;
}
```

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax](#syntax)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`canHandleData` is a predicate function intended to let an `ExtractorDocumentProcessor` (or one of its subclasses) signal whether it can process a given document, based on:

- The raw, encoded data buffer (`QByteArray`), e.g. the first few bytes of a PDF, DOCX, etc.
- The file name or file extension (`QStringView`), to support quick extension checks.

In the base class, this method is a stub that **always** returns `false`. Format‑specific processors should override this method to implement actual detection logic.

---

## Syntax

```cpp
bool ExtractorDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    QStringView fileName
) const;
```

---

## Parameters

| Name         | Type            | Description                                                                                           |
| ------------ | --------------- | ----------------------------------------------------------------------------------------------------- |
| `encodedData`| `QByteArray`    | A block of the raw, encoded document data (often just the first few bytes or the entire buffer).      |
| `fileName`   | `QStringView`   | The name of the document or its extension (e.g. `"report.pdf"`, `".docx"`), used for quick heuristics.|

> **Note**: Both parameters are marked `[[maybe_unused]]` in the base class to suppress unused‐variable warnings.

---

## Return Value

| Type   | Description                                                                                 |
| ------ | ------------------------------------------------------------------------------------------- |
| `bool` | `true` if the processor can handle the provided data/filename; `false` otherwise.           |

---

## Exceptions / Errors

This function does **not** throw exceptions and does not report error codes. Any format‐specific error handling (e.g. malformed header detection) should be implemented in overridden methods or in the subsequent processing steps.

---

## Examples

### 1. Base‐Class Behavior

In the base class, `canHandleData` always returns `false`:

```cpp
#include "extractordocumentprocessor.h"

ExtractorDocumentProcessor processor;
QByteArray sampleData = ...;          // Some file bytes
QString fileName = "example.pdf";

bool supported = processor.canHandleData(sampleData, fileName);
// supported == false (base class stub)
```

### 2. Overriding in a Subclass (PDF Processor)

Below is an illustrative example of how you might override `canHandleData` in a `PdfDocumentProcessor` to detect PDF files by checking the `%PDF-` header:

```cpp
class PdfDocumentProcessor : public ExtractorDocumentProcessor
{
public:
    bool canHandleData(const QByteArray &encodedData, QStringView fileName) const override
    {
        // Quick extension check
        if (fileName.endsWith(QLatin1String(".pdf"), Qt::CaseInsensitive)) {
            return true;
        }
        // Magic number check for PDF: "%PDF-"
        static constexpr char PDFHeader[] = "%PDF-";
        return encodedData.startsWith(QByteArrayView(PDFHeader, sizeof(PDFHeader) - 1));
    }
};

// Usage
PdfDocumentProcessor pdfProcessor;
QByteArray fileData = loadFileBytes("document.pdf");
bool isPdf = pdfProcessor.canHandleData(fileData, "document.pdf");
// isPdf == true if the data/fileName matches a PDF
```

### 3. Conditional Processing Based on Multiple Processors

```cpp
// Suppose you have a list of different document processors:
std::vector<std::unique_ptr<ExtractorDocumentProcessor>> processors;
processors.push_back(std::make_unique<PdfDocumentProcessor>());
processors.push_back(std::make_unique<DocxDocumentProcessor>());
// ... add more as needed

QByteArray data = loadFileBytes("report.docx");
QString fileName = "report.docx";

for (const auto &proc : processors) {
    if (proc->canHandleData(data, fileName)) {
        proc->processDocument(data);
        break;
    }
}
```

---

## Notes

- **Stub Implementation**  
  The default (`ExtractorDocumentProcessor`) implementation is a placeholder and always returns `false`. Subclasses **must** override this method to activate format detection logic.

- **Performance Considerations**  
  - If only the file extension is needed for quick checks, short‐circuit on `fileName` first to avoid unnecessary buffer scans.  
  - For binary‐signature checks, limit the peek into `encodedData` to the first few bytes (e.g., 8–16 bytes) to reduce memory overhead.

- **Thread Safety**  
  This method is marked `const` and should not modify any internal state. Multiple threads may safely call it on the same processor instance, provided no mutable state is accessed.

- **Future Extensions**  
  - You may augment the signature to return an enumeration (e.g. `enum class FormatConfidence { None, Low, High };`) if you need graded confidence levels rather than a simple `bool`.  
  - Consider providing a list of supported extensions or MIME types in addition to this method.

---

*Document Version: 1.0*  
*Last Updated: 2023-11-28*

# createNodeFromData

# `ExtractorDocumentProcessor::createNodeFromData`

---

## Overview

`createNodeFromData` is a member function of the `ExtractorDocumentProcessor` class that takes a raw, encoded data buffer and constructs an `ExtractorDocumentNode` representing the parsed document hierarchy. In its default implementation, this method returns an empty (default‑constructed) node, serving as a stub. Subclasses should override this method to provide concrete parsing logic (e.g., JSON, XML, or custom binary formats).

```cpp
ExtractorDocumentNode
ExtractorDocumentProcessor::createNodeFromData(
    [[maybe_unused]] const QByteArray &encodedData
) const
{
    return {};
}
```

---

## Parameters

| Name         | Type                         | Description                                                                                          |
|--------------|------------------------------|------------------------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray &`         | Raw input buffer containing the encoded document data. The format (JSON, XML, binary, etc.) is determined by the concrete processor implementation. |

---

## Returns

| Type                   | Description                                                                                                                      |
|------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `ExtractorDocumentNode`| The parsed document node. Returns a default-constructed (empty) node in the base class implementation. Concrete subclasses should return a fully populated node or throw on errors. |

---

## Exceptions / Errors

While the base implementation does **not** throw, concrete overrides **should** signal error conditions as appropriate. Common error scenarios and suggested exception types include:

| Condition                                    | Suggested Exception Type         | Description                                                                                 |
|----------------------------------------------|----------------------------------|---------------------------------------------------------------------------------------------|
| `encodedData` is empty or obviously invalid  | `std::invalid_argument`          | Input buffer is empty or malformed.                                                         |
| Parsing or decoding failures                 | `std::runtime_error`             | Generic error during decoding/parsing.                                                      |
| Unsupported or unrecognized data format      | `ExtractorDocumentParseException`| Custom exception (user‑defined) for format‑specific parse errors.                            |

> **Note:** You may define and throw more specialized exceptions (e.g., `JsonParseException`, `XmlParseException`, etc.) in your subclasses to provide finer‑grained error information.

---

## Examples

### Example 1: Simple JSON Parsing (Override)

```cpp
#include <QByteArray>
#include "ExtractorDocumentProcessor.h"
#include "JsonDocumentProcessor.h"       // hypothetical subclass
#include "ExtractorDocumentNode.h"

class JsonDocumentProcessor : public ExtractorDocumentProcessor {
public:
    ExtractorDocumentNode createNodeFromData(
        const QByteArray &encodedData
    ) const override
    {
        if (encodedData.isEmpty())
            throw std::invalid_argument("Input data is empty");

        // Pseudo‑code: parse JSON and build node tree
        QJsonDocument doc = QJsonDocument::fromJson(encodedData);
        if (doc.isNull() || !doc.isObject())
            throw std::runtime_error("Failed to parse JSON document");

        ExtractorDocumentNode root;
        // ... populate root from doc.object() ...
        return root;
    }
};

// Usage
int main() {
    QByteArray jsonData = R"({
        "title": "Hello",
        "body": "World!"
    })";

    JsonDocumentProcessor processor;
    try {
        ExtractorDocumentNode node = processor.createNodeFromData(jsonData);
        // Process node...
    }
    catch (const std::exception &e) {
        qWarning() << "Error creating node from JSON data:" << e.what();
    }

    return 0;
}
```

### Example 2: Default (Empty) Node

```cpp
#include <QByteArray>
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main() {
    ExtractorDocumentProcessor processor;
    QByteArray rawData = /* some data source */ QByteArray();

    // Base implementation returns an empty node
    ExtractorDocumentNode node = processor.createNodeFromData(rawData);

    if (node.isEmpty()) {
        qDebug() << "Received empty node (default behavior).";
    }

    return 0;
}
```

---

## Notes

1. **Stub Implementation**  
   The base-class implementation simply returns `{}`. You **must** override this method in a derived class to implement actual decoding/parsing logic.

2. **Thread Safety**  
   This function is marked `const` and does not modify the internal state of `ExtractorDocumentProcessor`. Concurrent calls on the same instance are safe provided your subclass implementation remains thread‑safe.

3. **Performance Considerations**  
   - Avoid unnecessary copies of `encodedData`. If your parser API supports streaming or zero‑copy techniques, prefer those for large inputs.  
   - If you expect very large documents, consider incremental parsing or chunked reads to limit memory usage.

4. **Error Handling Strategy**  
   Decide on a clear exception hierarchy (e.g., base `ExtractorDocumentParseException`) so callers can handle different error conditions (invalid argument vs. parse failure) in a structured way.

5. **Supported Formats**  
   Document in your subclass which data formats are supported (e.g., JSON, XML, proprietary). If `encodedData` contains an unsupported format, your override should throw an appropriate exception.

---

*End of documentation for `ExtractorDocumentProcessor::createNodeFromData`.*

# createNodeFromContent

```markdown
# `createNodeFromContent`

---

## Overview

The `createNodeFromContent` member function of `ExtractorDocumentProcessor` creates and returns a new `ExtractorDocumentNode` whose content is initialized from a pre‑decoded piece of data. This is a convenient factory/helper method to wrap arbitrary `QVariant`‑based content in a document node without manually instantiating the node and calling `setContent()` yourself.

---

## Declaration & Syntax

```cpp
ExtractorDocumentNode
ExtractorDocumentProcessor::createNodeFromContent(const QVariant &decodedData) const;
```

---

## Parameters

| Name          | Type           | Description                                                                                   |
|---------------|----------------|-----------------------------------------------------------------------------------------------|
| `decodedData` | `QVariant`     | A `QVariant` holding the already-decoded data (text, binary, object, list, etc.) that you want to embed in a document node. |

---

## Return Value

| Type                      | Description                                                                                       |
|---------------------------|---------------------------------------------------------------------------------------------------|
| `ExtractorDocumentNode`   | A newly created document node whose internal payload/content has been set to `decodedData`.      |

---

## Exceptions / Error Handling

- This function does **not** explicitly throw any exceptions.
- All copying of `QVariant` is done according to Qt’s implicit/explicit sharing rules.
- If `decodedData` holds an unsupported or invalid type, the returned node’s content will still contain that invalid `QVariant`; downstream consumers must handle or validate it appropriately.

---

## Examples

Below are two practical usage examples. Assume the relevant headers are already included and Qt is properly set up.

### Example 1: Wrapping a simple text string

```cpp
#include <QVariant>
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

void exampleTextNode()
{
    ExtractorDocumentProcessor processor;
    QVariant textData = QString("Hello, Document World!");
    ExtractorDocumentNode node = processor.createNodeFromContent(textData);

    // Later on, you can retrieve the content:
    QVariant content = node.content();
    qDebug() << "Node content:" << content.toString();
}
```

### Example 2: Creating a node from binary data

```cpp
#include <QByteArray>
#include <QVariant>
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

void exampleBinaryNode()
{
    // Suppose we have some raw binary payload:
    QByteArray rawPayload = ...; 
    QVariant binaryData(rawPayload);

    ExtractorDocumentProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromContent(binaryData);

    // Consume or serialize the node downstream
    // e.g. write to a file, send over network, etc.
}
```

---

## Notes & Implementation Details

1. **Const‑Correctness**  
   The method is marked `const`, meaning it does _not_ modify the internal state of the `ExtractorDocumentProcessor` instance.

2. **Deep vs. Shallow Copy**  
   `QVariant` uses implicit data sharing (copy‑on‑write). Calling `setContent()` on the node will share the data until either the variant or the node modifies it.

3. **Downstream Expectations**  
   Ensure that whatever subsystem consumes `ExtractorDocumentNode` instances can handle the type held in `decodedData`. For example, if you wrap a `QJsonObject`, your XML or JSON export logic must know to extract and serialize that correctly.

4. **Thread Safety**  
   While this particular method is `const`, thread safety ultimately depends on how `ExtractorDocumentProcessor` and `ExtractorDocumentNode` are implemented. Concurrent calls are safe only if the underlying classes guarantee it.

---

*End of `createNodeFromContent` documentation.*
```

# expandNode

# `ExtractorDocumentProcessor::expandNode`

```cpp
void ExtractorDocumentProcessor::expandNode(
    ExtractorDocumentNode &node,
    const ExtractorEngine *engine
) const;
```

---

## Overview

`expandNode` is a hook in the document‑processing pipeline that allows you to perform in‑place expansions or transformations on a single document node, based on the current state or configuration of the extraction engine. This method is invoked after the initial parse of a node but before the node is emitted or serialized. By default, the base implementation is a no‑op; subclasses can override it to implement macro expansions, cross‑reference resolution, template injection, or any other node‑level augmentation.

---

## Parameters

| Parameter                | Type                         | Description                                                                                                                                          |
|--------------------------|------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `node`                   | `ExtractorDocumentNode &`    | The document node to be expanded or transformed. The method may modify the node’s content, children, attributes, or metadata in‑place.               |
| `engine`                 | `const ExtractorEngine *`    | Pointer to the extraction engine that holds global settings, symbol definitions, context stacks, and utilities needed for expansion logic.          |

---

## Return Value

| Return Type | Description                                                                           |
|-------------|---------------------------------------------------------------------------------------|
| `void`      | This method does not return a value; its effects are applied directly to the `node`. |

---

## Exceptions

This function does not throw exceptions in its base implementation. However, override implementations **may** throw in the following situations:

| Exception Type       | Condition                                                                                   |
|----------------------|---------------------------------------------------------------------------------------------|
| `std::invalid_argument` | If the `engine` pointer is null but required for the expansion logic.                  |
| `std::runtime_error` | If a macro expansion, cross‑reference lookup, or template instantiation fails unexpectedly. |
| `std::out_of_range`  | If the node’s internal data structures are inconsistent or missing required entries.        |

---

## Usage Examples

### Example 1: Expanding a Macro Node

In this example, a derived processor expands custom “@include” macros by injecting external content.

```cpp
class MyDocProcessor : public ExtractorDocumentProcessor {
public:
    void expandNode(ExtractorDocumentNode &node,
                    const ExtractorEngine *engine) const override
    {
        if (node.type() == ExtractorDocumentNode::Type::Macro &&
            node.name() == "include")
        {
            std::string filename = node.getAttribute("file");
            std::string fileContent = engine->loadFileContent(filename);
            node.replaceWithText(fileContent);
        }
    }
};

// Usage:
ExtractorEngine engine;
MyDocProcessor processor;
ExtractorDocumentNode macroNode = parser.parseMacro("@include(file=\"README.md\")");
processor.expandNode(macroNode, &engine);
// macroNode now holds the contents of README.md as plain text
```

---

### Example 2: Resolving Cross‑References

Here, we resolve in‑document cross‑references like `<<Section1>>` to actual URLs or anchors.

```cpp
class XRefExpander : public ExtractorDocumentProcessor {
public:
    void expandNode(ExtractorDocumentNode &node,
                    const ExtractorEngine *engine) const override
    {
        if (node.type() == ExtractorDocumentNode::Type::Text) {
            static const std::regex xrefPattern(R"(\<\<([^\>]+)\>\>)");
            std::string text = node.text();
            std::string replaced;
            std::sregex_iterator it(text.begin(), text.end(), xrefPattern), end;
            size_t lastPos = 0;

            for (; it != end; ++it) {
                replaced += text.substr(lastPos, it->position() - lastPos);
                std::string target = (*it)[1].str();
                std::string url = engine->resolveAnchor(target);
                replaced += "[" + target + "](" + url + ")";
                lastPos = it->position() + it->length();
            }
            replaced += text.substr(lastPos);
            node.replaceWithText(replaced);
        }
    }
};

// Usage:
ExtractorEngine engine;
engine.registerAnchor("Section1", "#sec-1");
XRefExpander processor;
ExtractorDocumentNode textNode("See <<Section1>> for more info.");
processor.expandNode(textNode, &engine);
// textNode now contains: "See [Section1](#sec-1) for more info."
```

---

## Notes

- **Default Behavior**: The base class implementation is a no‑operation (no‑op). If you do not override this method, nodes will remain unmodified.
- **Order of Invocation**: `expandNode` is typically called **after** node parsing and **before** any serialization or emission step in the pipeline.
- **Thread Safety**: Since this method is `const`, it must not modify any member variables of the processor. Any shared engine access should be treated as read‑only unless the engine itself provides thread‑safe mutation APIs.
- **Error Handling**: Override implementations should validate inputs (e.g., non‑null engine, expected node types) and throw descriptive exceptions if preconditions are violated.
- **Performance**: Because this method is called per node, keep expansions efficient. For complex transformations, consider caching lookups or limiting regex usage to avoid performance bottlenecks.
- **Extensibility**: You can chain multiple document processors in your pipeline. Each processor can override `expandNode` to apply its own set of rules without interfering with others.

---

> _End of `expandNode` documentation._

# reduceNode

```markdown
# `ExtractorDocumentProcessor::reduceNode`

## Overview

The `reduceNode` method aggregates the results of a document‐tree node’s children into the node itself. Specifically, it:

1. Appends each child’s extraction result to the parent node.
2. Updates the parent node’s `usedExtractor` to the last non‐empty extractor identifier encountered among its children.

This routine is typically invoked in the final post‑processing or tree‑reduction phase of document extraction, collapsing a hierarchy of `ExtractorDocumentNode` instances into a single consolidated node.

---

## Signature

```cpp
void ExtractorDocumentProcessor::reduceNode(ExtractorDocumentNode &node) const;
```

---

## Parameters

| Name   | Type                            | Description                                                                                 |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------- |
| `node` | `ExtractorDocumentNode &`       | Reference to the node into which all child results and extractor IDs will be merged.       |

---

## Returns

| Type   | Description                         |
| ------ | ----------------------------------- |
| `void` | No return value; `node` is modified in-place. |

---

## Exceptions / Errors

This method does not explicitly throw exceptions. However, the following situations may yield undefined or incorrect behavior:

- **Invalid Child Nodes**: If `node.childNodes()` contains corrupted or improperly constructed children.
- **Precondition Violations**: If the calls to `node.addResult()` or `node.setUsedExtractor()` internally expect non-null pointers or specific invariants that are not met.

Ensure that all nodes are fully initialized before invoking `reduceNode`.

---

## Examples

### Example 1: Basic Result Aggregation

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <iostream>

int main() {
    ExtractorDocumentProcessor processor;

    // Parent has no initial results/extractor.
    ExtractorDocumentNode parentNode;

    // Child #1
    ExtractorDocumentNode child1;
    child1.addResult("First result");
    child1.setUsedExtractor("ExtractorA");

    // Child #2
    ExtractorDocumentNode child2;
    child2.addResult("Second result");
    // child2.usedExtractor() remains empty.

    // Attach children to parent.
    parentNode.addChild(child1);
    parentNode.addChild(child2);

    // Merge children into parent.
    processor.reduceNode(parentNode);

    // parentNode now has both results, and "ExtractorA" as the usedExtractor.
    for (const auto &res : parentNode.results()) {
        std::cout << res << "\n";
    }
    // Output:
    // First result
    // Second result

    std::cout << "Used Extractor: "
              << parentNode.usedExtractor() << std::endl;  // ExtractorA

    return 0;
}
```

---

### Example 2: Overwriting the Extractor ID

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

// Demonstrates that the parent extractor ID is overwritten
// by the last non-empty child extractor.
void demoOverwriteExtractor() {
    ExtractorDocumentProcessor processor;
    ExtractorDocumentNode root;

    // Root has an initial result & extractor.
    root.addResult("Initial root result");
    root.setUsedExtractor("InitialExtractor");

    // Child A sets ExtractorA
    ExtractorDocumentNode childA;
    childA.addResult("Child A result");
    childA.setUsedExtractor("ExtractorA");

    // Child B sets ExtractorB (this will be the final extractor on root).
    ExtractorDocumentNode childB;
    childB.addResult("Child B result");
    childB.setUsedExtractor("ExtractorB");

    root.addChild(childA);
    root.addChild(childB);

    processor.reduceNode(root);

    // Final state of root:
    // Results: ["Initial root result", "Child A result", "Child B result"]
    // Used Extractor: "ExtractorB"
}
```

---

## Notes

- **Const‑Correctness**  
  Although `reduceNode` is marked `const`, it alters the passed‐in `node` reference. This signals that the processor’s own internal state is unchanged.

- **Iteration Order**  
  Children are processed in the order returned by `node.childNodes()`. This determines the sequence of result merging and extractor ID overwrites.

- **Empty Extractors**  
  If a child’s `usedExtractor()` is empty (`""` or equivalent), it is skipped; only non‐empty extractor IDs replace the parent’s.

- **Thread Safety**  
  Not thread‑safe: external synchronization is required if multiple threads may modify the same node or its subtree concurrently.

- **Performance**  
  Linear in the number of child nodes. For very large node‐trees, consider batching or parallel pre‑processing to minimize latency.

---

*Document generated on 2023‑10‑05 by the Documentation Team.*
```

# preExtract

# `preExtract`

---

## Overview

`preExtract` is a hook method in the `ExtractorDocumentProcessor` class that is invoked **before** the extraction process begins on a given document node. By default, this method has an empty implementation. Derived classes can override `preExtract` to perform custom preparations, validations, logging, or modifications to the document node (or to the extraction engine context) prior to the core extraction logic.

---

## Method Signature

```cpp
void ExtractorDocumentProcessor::preExtract(
    [[maybe_unused]] ExtractorDocumentNode &node,
    [[maybe_unused]] const ExtractorEngine *engine
) const;
```

---

## Parameters

| Name    | Type                                | Description                                                                                       |
|:-------:|:-----------------------------------:|:-------------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`           | A reference to the document node that is about to be processed. This object encapsulates metadata, content, and state for the current extraction unit. |
| `engine`| `const ExtractorEngine *`           | A pointer to the extraction engine instance, providing access to configuration settings, shared resources, logging, and helper utilities. |

---

## Returns

- **Return Type:** `void`  
- **Description:** This method does not return a value.

---

## Exceptions / Error Handling

- The **base implementation** of `preExtract` does **not** throw any exceptions.
- If you override this method in a derived class, you may throw exceptions to signal critical errors (for example, malformed input or failed resource initialization). Any thrown exception will propagate up the call stack unless caught internally.

---

## Examples

Below are two practical examples illustrating how to override `preExtract` in a subclass of `ExtractorDocumentProcessor`.

---

### Example 1: Logging Document Metadata

In this example, we log the document ID and timestamp right before extraction begins.

```cpp
#include "ExtractorDocumentProcessor.h"
#include "Logger.h"

class LoggingDocumentProcessor : public ExtractorDocumentProcessor {
public:
    void preExtract(ExtractorDocumentNode &node,
                    const ExtractorEngine *engine) const override
    {
        // Retrieve document metadata
        std::string docId      = node.getMetadata().get("DocumentID");
        std::time_t timestamp  = node.getMetadata().getTimestamp();

        // Log metadata via the engine's logging facility
        engine->getLogger().info(
            "[preExtract] Starting extraction for docID={} at {}",
            docId,
            std::asctime(std::localtime(&timestamp))
        );

        // Call base implementation (no-op by default, but good practice)
        ExtractorDocumentProcessor::preExtract(node, engine);
    }
};
```

---

### Example 2: Filtering Out Unwanted Nodes

This example demonstrates how to skip processing of document nodes that do not meet a specified criterion (e.g., `Status != "Active"`). If the node is to be skipped, we throw an exception or set a skip flag to short-circuit the pipeline.

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorExceptions.h"

class StatusFilteringProcessor : public ExtractorDocumentProcessor {
public:
    void preExtract(ExtractorDocumentNode &node,
                    const ExtractorEngine *engine) const override
    {
        // Check the 'Status' field in the node's metadata
        std::string status = node.getMetadata().get("Status");
        if (status != "Active") {
            // Option A: Throw an exception to abort processing of this node
            throw ExtractionSkippedException(
                "Document status is not 'Active'; skipping extraction."
            );

            // Option B: Alternatively, set a skip flag on the node instead of throwing:
            // node.setSkip(true);
        }

        // Proceed with default behavior
        ExtractorDocumentProcessor::preExtract(node, engine);
    }
};
```

---

## Notes

- **Empty Default Implementation:** The base `preExtract` method is intentionally empty, serving solely as an extension point.
- **`[[maybe_unused]]` Attributes:** Both parameters are marked `[[maybe_unused]]` to suppress compiler warnings when the default implementation does not utilize them.
- **Thread Safety:** If your override accesses shared or global data, ensure proper synchronization to avoid data races in multi-threaded environments.
- **Performance Considerations:** Keep the logic in `preExtract` as lightweight as possible. Heavy computations here will delay the start of the extraction pipeline.
- **Chaining to Base:** While the base class version does nothing, calling `ExtractorDocumentProcessor::preExtract(node, engine);` in your override is considered good practice to future-proof your code against upstream changes.

---

By overriding `preExtract`, you gain fine-grained control over the extraction pipeline’s behavior at the earliest stage of each document’s processing. This can be invaluable for validation, logging, filtering, or context initialization.

# matches

# `ExtractorDocumentProcessor::matches`

Determines whether a given document node’s content satisfies the criteria defined by an `ExtractorFilter`.  
It supports both Qt `QObject`‑based content (dynamic properties) and Qt‑style `Q_GADGET` content (static properties via `QMetaObject`).

---

## Overview

The `matches` method evaluates a single field of a document node against a filter. Internally, it performs two main checks:

1. **QObject content**  
   If the node’s content is or can be converted to a `QObject*`, the method retrieves the dynamic property specified by the filter’s field name at runtime and applies the filter’s matching logic to the string representation of that property.
2. **Q_GADGET content**  
   Otherwise, it assumes the content is a `Q_GADGET` (a value-based type with `Q_PROPERTY` members). It obtains the type’s `QMetaObject` and delegates matching to `matchesGadget()`, which inspects the gadget’s static properties.

---

## Method Signature

```cpp
bool ExtractorDocumentProcessor::matches(
    const ExtractorFilter &filter,
    const ExtractorDocumentNode &node
) const;
```

---

## Parameters

| Name   | Type                                        | Description                                                                                 |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `filter` | `const ExtractorFilter&`                  | The filter object that encapsulates:  
- **Field name** (`fieldName()`) to inspect on the content.  
- **Matching rule** (`matches(const QString&)`) to apply to the retrieved property value. |
| `node`   | `const ExtractorDocumentNode&`            | The document node whose `QVariant` content is to be tested. The content may wrap:  
- A `QObject*` (dynamic properties), or  
- A `Q_GADGET` type (static properties via `QMetaObject`). |

---

## Return Value

| Type    | Description                                      |
| ------- | ------------------------------------------------ |
| `bool`  | `true` if the node’s specified field matches the filter’s criteria; otherwise `false`. |

---

## Exceptions / Errors

This method does **not** throw exceptions explicitly. However, be aware of the following conditions:

- **Null `QObject*`**  
  If the content is convertible to `QObject*` but the pointer is null, the method returns `false`.
  
- **Unregistered Meta-Types**  
  If the content’s user type is not registered with Qt’s meta-type system or is not a proper `Q_GADGET`, `QMetaType(...).metaObject()` may return `nullptr`. In such cases, `matchesGadget()` should handle this gracefully (typically returning `false`).

- **Invalid Field Names**  
  If the field name does not exist on the `QObject` or the `Q_GADGET`, the property lookup yields an invalid or empty `QVariant`, and the filter will likely not match.

---

## Examples

### Example 1: Matching a Dynamic Property on a `QObject`

```cpp
#include <QCoreApplication>
#include <QObject>
#include <QString>
#include "ExtractorFilter.h"
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentProcessor.h"

class PersonObject : public QObject {
    Q_OBJECT
public:
    PersonObject(const QString& name, int age) {
        setProperty("name", name);
        setProperty("age", age);
    }
};

int main(int argc, char** argv) {
    QCoreApplication app(argc, argv);

    // 1. Create a QObject-based node
    PersonObject* person = new PersonObject("Alice", 30);
    ExtractorDocumentNode node;
    node.setContent(QVariant::fromValue(person));

    // 2. Prepare a filter that matches the 'name' property exactly "Alice"
    ExtractorFilter filter;
    filter.setFieldName("name");
    filter.setMatcher([](const QString& value) {
        return value == "Alice";
    });

    // 3. Perform the match
    ExtractorDocumentProcessor processor;
    bool isMatch = processor.matches(filter, node);
    // isMatch == true

    delete person;
    return isMatch ? 0 : 1;
}
```

### Example 2: Matching a Property on a `Q_GADGET`

```cpp
#include <QMetaType>
#include <QString>
#include "ExtractorFilter.h"
#include "ExtractorDocumentNode.h"
#include "ExtractorDocumentProcessor.h"

struct PersonGadget {
    Q_GADGET
    Q_PROPERTY(QString city MEMBER city)
public:
    QString city;
};
Q_DECLARE_METATYPE(PersonGadget)

int main() {
    // 1. Register the gadget type
    qRegisterMetaType<PersonGadget>();

    // 2. Create a gadget-based node
    PersonGadget pg;
    pg.city = "Barcelona";
    ExtractorDocumentNode node;
    node.setContent(QVariant::fromValue(pg));

    // 3. Build a filter to match 'city' starting with 'Barc'
    ExtractorFilter filter;
    filter.setFieldName("city");
    filter.setMatcher([](const QString& value) {
        return value.startsWith("Barc");
    });

    // 4. Match against the gadget
    ExtractorDocumentProcessor processor;
    bool matchResult = processor.matches(filter, node);
    // matchResult == true

    return matchResult ? 0 : 1;
}
```

---

## Notes

- **Dynamic vs. Static Introspection**  
  - For **`QObject*` content**, dynamic properties (set via `setProperty(...)`) are fetched at runtime using `QObject::property()`.  
  - For **`Q_GADGET` content**, properties must be declared with `Q_PROPERTY` and the type registered via `qRegisterMetaType<>();` so that `QMetaType(...).metaObject()` returns a valid `QMetaObject`.

- **Filter Implementation**  
  - The `ExtractorFilter` class is responsible for storing the field name (`fieldName()`) and providing a callable matching predicate (`matches(const QString&)`).  
  - You can implement sophisticated matchers (regular expressions, partial word matches, case-insensitive checks, etc.) inside your `ExtractorFilter`.

- **Null and Fallback Handling**  
  - A null `QObject*` or an unsupported/unregistered meta type leads to a safe `false` result without crashing.  
  - All property names and types must be consistent between the filter’s field name and the content’s declared properties to achieve a successful match.

- **Extensibility**  
  - The `matchesGadget()` helper (not shown) encapsulates the logic of iterating over gadget properties and invoking the filter’s matcher. If you need custom gadget behavior, extend or override that helper.

---

By centralizing the matching logic in `ExtractorDocumentProcessor::matches`, you can uniformly apply filtering rules across heterogeneous document nodes, whether they are Qt objects or plain data gadgets.

# matchesGadgetInternal

```markdown
# `matchesGadgetInternal`

## Overview
`matchesGadgetInternal` is a helper function designed to evaluate whether a nested property of a Qt gadget satisfies the constraints defined by an `ExtractorFilter`. It inspects a property hierarchy described by a dot-delimited `propName` and applies the filter against the final property's string representation. The function navigates `QMetaObject` metadata recursively when a property path contains dots, allowing deep matching inside nested gadget properties.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `filter` | `const ExtractorFilter &` | The filter that encapsulates matching rules. The filter is expected to handle string values produced by `QMetaProperty::readOnGadget`. |
| `propName` | `QStringView` | The name of the property (or nested property path) to evaluate. Dot notation (e.g., `"address.street"`) allows recursive descent. |
| `mo` | `const QMetaObject *` | Meta-object describing the gadget type containing the property named in `propName`. This object is used for property lookup and reflection. |
| `obj` | `const void *` | Pointer to the gadget instance from which the specified property is read. This must correspond with the type described by `mo`. |

## Returns
`bool` – `true` if the property (after traversing any nested fragments) exists, is readable, and the filter matches the property's string value; otherwise, `false`.

## Exceptions / Errors
- The function uses Qt’s warning mechanism. If `propName` is empty or begins with a dot (i.e., an invalid property path), it logs a warning via `qCWarning(Log)` and returns `false`.
- If `mo` is null, or if the top-level property cannot be found (`indexOfProperty` returns `-1`), the function returns `false` without logging.
- Recursive descent stops if a nested property resolves to a meta-type without a `QMetaObject` or if any intermediate property fails to match, returning `false`.

## Examples
### Example 1: Top-level property match
```cpp
ExtractorFilter filter("exactMatchValue");
QStringView propertyName = "status";
const QMetaObject *metaObject = gadget->metaObject();
const void *gadgetPtr = gadget;

bool result = matchesGadgetInternal(filter, propertyName, metaObject, gadgetPtr);
// result is true if gadget->status() equals "exactMatchValue"
```

### Example 2: Nested property match
```cpp
ExtractorFilter filter("New York");
QStringView propertyName = "address.city";
const QMetaObject *metaObject = gadget->metaObject();
const void *gadgetPtr = gadget;

bool result = matchesGadgetInternal(filter, propertyName, metaObject, gadgetPtr);
// The function reads gadget->address().city and checks if it matches "New York"
```

## Notes
- The function handles nested property paths by splitting `propName` on dots. For each segment it retrieves the intermediate property value as a `QVariant`, obtains the nested meta-object via `QMetaType(value.userType()).metaObject()`, and calls itself recursively with the remaining path.
- The recursion terminates when there are no remaining segments, at which point the property value is converted to a string (`value.toString()`) and evaluated with `filter.matches`.
- Because the function reads properties through `QMetaProperty::readOnGadget`, the gadget must be a Plain Old Data (POD) structure or an object that Qt can interpret as a gadget.
- The function does not allocate memory dynamically and relies on Qt’s meta-type system; it propagates `false` in case of any missing metadata or non-existent property paths.
```

# matchesGadget

```markdown
# `ExtractorDocumentProcessor::matchesGadget`

## Overview
The `matchesGadget` method is a thin wrapper around the internal helper `matchesGadgetInternal`. It uses the field name specified in an `ExtractorFilter` to inspect and match a property (or nested property path) on a Qt gadget. The matching logic—including recursive traversal of dot‑delimited property paths and evaluation of the final value as a string—is entirely handled by `matchesGadgetInternal`.

---

## Function Signature
```cpp
bool ExtractorDocumentProcessor::matchesGadget(
    const ExtractorFilter &filter,
    const QMetaObject      *mo,
    const void             *obj
);
```

---

## Parameters

| Name   | Type                        | Description                                                                                          |
| ------ | --------------------------- | ---------------------------------------------------------------------------------------------------- |
| filter | `const ExtractorFilter &`   | Encapsulates the matching rules. The field name (possibly nested via dot notation) is retrieved from `filter.fieldName()`, and the filter’s matching logic is applied to the property's string value. |
| mo     | `const QMetaObject *`       | The Qt meta‑object describing the gadget’s type. Used to look up properties via Qt’s reflection API.  |
| obj    | `const void *`              | Pointer to the gadget instance (must correspond to `mo`) from which the property value will be read. |

---

## Returns
`bool`  
- Returns `true` if all of the following hold:
  1. The property (or nested property path) identified by `filter.fieldName()` exists and is readable on the gadget.
  2. The final property's string value satisfies the matching criteria defined by the `ExtractorFilter`.  
- Returns `false` otherwise.

---

## Exceptions / Errors
`matchesGadget` itself does not throw C++ exceptions but delegates error handling to `matchesGadgetInternal`. In particular:

- If the field name is empty or begins with a dot, a Qt warning is emitted (`qCWarning`) and the function returns `false`.
- If `mo` is null, or the top‑level property index cannot be found in the meta‑object, the function returns `false` without logging.
- Any failure to resolve intermediate nested properties, or to match the final string value, causes an immediate `false` result.
- Warnings are emitted only for invalid property paths; lookup failures on valid paths fail silently (returning `false`).

---

## Examples

### Example 1: Top‑Level Property Match
Match a simple top‑level property named `"status"` against the filter’s expected value.
```cpp
// Suppose gadget->status() returns "active"
ExtractorFilter filter("active");          // Exact match filter
filter.setFieldName("status");             // Inspect the 'status' property

const QMetaObject *metaObject = gadget->metaObject();
const void *gadgetPtr = gadget;

bool isMatch = ExtractorDocumentProcessor::matchesGadget(filter, metaObject, gadgetPtr);
// isMatch == true
```

### Example 2: Nested Property Match
Match a nested property path `"address.city"` deep inside a gadget.
```cpp
// Suppose gadget->address().city returns "San Francisco"
ExtractorFilter filter("San Francisco");   // Exact match filter
filter.setFieldName("address.city");       // Inspect nested 'address.city'

const QMetaObject *metaObject = gadget->metaObject();
const void *gadgetPtr = gadget;

bool isMatch = ExtractorDocumentProcessor::matchesGadget(filter, metaObject, gadgetPtr);
// isMatch == true
```

### Example 3: No Match / Missing Property
Attempt to match a non‑existent or unreadable property `"foo.bar"`.
```cpp
ExtractorFilter filter("anything");
filter.setFieldName("foo.bar");

bool isMatch = ExtractorDocumentProcessor::matchesGadget(filter, gadget->metaObject(), gadget);
 // isMatch == false, and possibly a warning logged if the path is malformed.
```

---

## Notes
- **Delegation**: `matchesGadget` simply forwards its arguments to `matchesGadgetInternal`, supplying `filter.fieldName()` as the property path.
- **Dot Notation**: The property name may contain dots to specify nested gadget properties (e.g., `"person.address.street"`). `matchesGadgetInternal` handles the recursive traversal.
- **Meta‑Type Requirements**: Gadget types must be Plain‑Old‑Data (POD) or follow Qt’s gadget conventions to be read via `QMetaProperty::readOnGadget`.
- **Thread Safety**: Relies on Qt’s meta‑object system; ensure the gadget is not concurrently modified if you read its properties from multiple threads.
- **Performance**: Reflection and string conversions incur runtime overhead. Use judiciously in performance‑critical paths.
```

# postExtract

```markdown
# `ExtractorDocumentProcessor::postExtract`

---

## Overview

`postExtract` is a hook method that is invoked **after** a document has been extracted by the engine but **before** any further processing (such as indexing, serialization, or validation) takes place. The default implementation in `ExtractorDocumentProcessor` is a no‐op; you can override this method in your derived processor classes to implement custom post‐extraction logic, such as logging, metadata enrichment, or validation steps.

---

## Signature

```cpp
/// Called after a document node is extracted.
/// @param node   The document node that was just extracted.
/// @param engine Pointer to the extractor engine driving the process.
void ExtractorDocumentProcessor::postExtract(
    ExtractorDocumentNode &node,
    const ExtractorEngine     *engine
) const;
```

---

## Parameters

| Name    | Type                           | Description                                                                                                                                  |
|:--------|:-------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`      | Reference to the extracted document node. Use this to read or mutate the document’s content, metadata, or intermediate extraction data.      |
| `engine`| `const ExtractorEngine *`      | Pointer to the extractor engine that performed the extraction. Provides access to engine‐level services such as logging, metrics, or plugins. |

---

## Return Value

**Type:** `void`  
This method does not return a value. It is intended solely for side‑effect operations.

---

## Exceptions / Errors

- The default implementation **does not** throw.  
- Custom overrides **may** throw exceptions (e.g., `std::runtime_error`, `ValidationError`) if post‑extraction invariants are violated.  
- Ensure that thrown exceptions are handled at a higher level in the pipeline to avoid terminating the entire extraction process unexpectedly.

---

## Usage Examples

### Example 1: Logging Extracted Document Metadata

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorEngine.h"
#include "ExtractorDocumentNode.h"

class LoggingProcessor : public ExtractorDocumentProcessor {
public:
    void postExtract(ExtractorDocumentNode &node, const ExtractorEngine *engine) const override {
        // Log the document ID and title after extraction
        std::string docId    = node.getMetadata("document_id");
        std::string title    = node.getTitle();
        engine->logger().info(
            "PostExtract: Document ID = {}, Title = {}",
            docId, title
        );
    }
};
```

### Example 2: Enriching Document with Custom Checksum

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorEngine.h"
#include "ExtractorDocumentNode.h"
#include <openssl/sha.h>

class ChecksumEnrichmentProcessor : public ExtractorDocumentProcessor {
public:
    void postExtract(ExtractorDocumentNode &node, const ExtractorEngine *engine) const override {
        const auto &content = node.getContent();
        unsigned char hash[SHA256_DIGEST_LENGTH];
        SHA256(reinterpret_cast<const unsigned char*>(content.data()),
               content.size(), hash);

        // Store checksum as hex string in metadata
        std::ostringstream oss;
        for (auto b : hash) {
            oss << std::hex << std::setw(2) << std::setfill('0')
                << static_cast<int>(b);
        }
        node.setMetadata("sha256_checksum", oss.str());
        engine->metrics().incrementCounter("documents_with_checksum");
    }
};
```

---

## Notes & Implementation Details

- **Default Behavior**: The base implementation is empty, making it optional to override.
- **Thread Safety**: Depending on your engine’s configuration, `postExtract` may be invoked concurrently on multiple threads. Ensure your override is thread‐safe if shared resources are accessed.
- **Performance**: Keep heavy operations (e.g., large cryptographic computations or blocking I/O) to a minimum, or offload them to asynchronous tasks to prevent bottlenecking the extraction pipeline.
- **Exception Handling**: If you throw exceptions in your override, the engine may abort processing of the current document or the entire batch, depending on its error‐handling policy.
- **Chaining Processors**: When using multiple `ExtractorDocumentProcessor` implementations in a chain, they will be invoked in the order added to the engine. Be mindful of dependencies between processors (e.g., logging before modification).

---

## See Also

- `ExtractorDocumentProcessor::preExtract()` – Hook invoked **before** extraction.
- `ExtractorDocumentProcessor::preSerialize()` / `postSerialize()` – Hooks around the serialization step.
- `ExtractorEngine` – Core engine interface for logging, metrics, and plugin management.
```

---

*Document generated by an expert software engineer to assist in extending and customizing the post‐extraction phase of the document processing pipeline.*

# contentToScriptValue

```markdown
# `ExtractorDocumentProcessor::contentToScriptValue`

Converts the content of an `ExtractorDocumentNode` into a JavaScript value (`QJSValue`) by delegating the conversion to the provided `QJSEngine`.

---

## Overview

The `contentToScriptValue` method is a convenience wrapper around `QJSEngine::toScriptValue()`. It extracts the raw content from an `ExtractorDocumentNode` and transforms it into a `QJSValue` so that it can be passed into or manipulated by a JavaScript environment. This is useful whenever you need to expose document node contents (strings, numbers, custom types via `QVariant`, etc.) to QML or embedding JavaScript logic.

---

## Function Signature

```cpp
QJSValue ExtractorDocumentProcessor::contentToScriptValue(
    [[maybe_unused]] const ExtractorDocumentNode &node,
    QJSEngine *engine
) const;
```

---

## Parameters

| Parameter                            | Type                                      | Description                                                                                 |
|--------------------------------------|-------------------------------------------|---------------------------------------------------------------------------------------------|
| `node`                               | `const ExtractorDocumentNode &`           | The document node whose content you want to convert.                                        |
| `engine`                             | `QJSEngine *`                             | Pointer to the JavaScript engine used for the conversion. Must not be null.                 |

---

## Returns

**Type:** `QJSValue`

A JavaScript representation of the node’s content. The exact type inside the `QJSValue` depends on what `node.content()` returns:

- If it returns a `QString` or `std::string`, you’ll get a JavaScript string.
- If it returns an integral or floating-point type (via `QVariant`), you’ll get a JavaScript number.
- If it returns a custom `QMetaType`/`QVariant`, you’ll get a wrapped QObject or variant, depending on your metatype registrations.

---

## Exceptions / Errors

- **Null `engine` pointer**:  
  Calling this method with `engine == nullptr` leads to undefined behavior (typically a crash). Always ensure `engine` is a valid, initialized `QJSEngine` instance.
- **Conversion failures**:  
  If the node’s content type is not registered with the `QJSEngine` (via `qRegisterMetaType()` or custom type handlers), the returned `QJSValue` may be invalid or hold `undefined`.

---

## Examples

### 1. Converting a Simple Text Node

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include <QDebug>
// Assume ExtractorDocumentProcessor and ExtractorDocumentNode are properly included.

int main(int argc, char** argv) {
    QCoreApplication app(argc, argv);
    QJSEngine engine;

    ExtractorDocumentProcessor processor;
    ExtractorDocumentNode textNode("Hello, JavaScript!");

    // Convert the node’s content to a QJSValue (JS string).
    QJSValue jsValue = processor.contentToScriptValue(textNode, &engine);

    qDebug() << "JavaScript value type:" << jsValue.typeName()
             << ", value:" << jsValue.toString();
    // Output: JavaScript value type: QString , value: "Hello, JavaScript!"

    return app.exec();
}
```

### 2. Exposing Numeric Content to QML/JS

```cpp
// Suppose ExtractorDocumentNode.content() returns a QVariant containing an integer.
ExtractorDocumentNode numberNode;
numberNode.setContent(QVariant(42));

QJSEngine engine;
ExtractorDocumentProcessor processor;

QJSValue jsNumber = processor.contentToScriptValue(numberNode, &engine);
engine.globalObject().setProperty("theAnswer", jsNumber);

// Now in embedded JS:
QJSValue result = engine.evaluate("theAnswer * 2"); 
qDebug() << "theAnswer * 2 =" << result.toInt(); // Prints: theAnswer * 2 = 84
```

---

## Notes

- **`[[maybe_unused]]` Annotation**  
  The `[[maybe_unused]]` attribute suppresses compiler warnings in build configurations where the node might not be used. It has no effect on runtime behavior.
- **Metatype Registration**  
  If you need to convert custom types (e.g., your own structs or classes) via `QVariant`, register them with Qt’s meta‑object system:
  ```cpp
  qRegisterMetaType<MyCustomType>("MyCustomType");
  qJSValue = engine.toScriptValue(myCustomValue);
  ```
- **Thread Affinity**  
  `QJSEngine` is not thread‑safe. Always call `contentToScriptValue()` on the same thread/Qt event loop that owns the `QJSEngine`.
- **Performance**  
  Frequent conversions of large data structures can be expensive. Cache `QJSValue` instances if you will reuse them heavily in a script context.

---

*Generated on: 2023-11-29 — Documentation by an expert software engineer.*
```

# destroyNode

```markdown
# `destroyNode`

> **Category:** ExtractorDocumentProcessor — Node Cleanup Hook  
> **Declaration:**  
> ```cpp
> void ExtractorDocumentProcessor::destroyNode([[maybe_unused]] ExtractorDocumentNode &node) const;
> ```

---

## Overview

`destroyNode` is a cleanup hook in the `ExtractorDocumentProcessor` class intended to give you a single place to perform any required teardown or resource‐release logic for an `ExtractorDocumentNode`.  
By default, its implementation is a no‐op (no operation), but you can supply custom behavior (e.g., in a subclass or by modifying the implementation) to free memory, close handles, or break reference cycles held by a node.

---

## Parameters

| Name | Type                              | Description                                        |
|:----:|:----------------------------------|:---------------------------------------------------|
| node | `ExtractorDocumentNode &`          | Reference to the document node to be destroyed.    |

---

## Returns

`void`  
> This function does not return a value.

---

## Exceptions / Errors

This implementation does **not** throw any exceptions.  
If you extend or override it with custom logic, be mindful to handle or propagate any exceptions that may arise during your cleanup steps.

---

## Examples

### Example 1: Basic Cleanup of a Single Node

```cpp
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main() {
    ExtractorDocumentProcessor processor;
    // Suppose we dynamically allocate a node:
    auto *node = new ExtractorDocumentNode(/* constructor args */);

    // ... perform extraction / processing on node ...

    // Invoke destroyNode to allow any teardown logic.
    // Default implementation is a no-op, so we still manually delete.
    processor.destroyNode(*node);
    delete node;

    return 0;
}
```

### Example 2: Batch Cleanup in a Loop

```cpp
#include <vector>
#include "ExtractorDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

void cleanupAllNodes(ExtractorDocumentProcessor &processor,
                     std::vector<ExtractorDocumentNode*> &nodes)
{
    for (auto *ptr : nodes) {
        // Call the destruction hook for each node
        processor.destroyNode(*ptr);
        delete ptr;
    }
    nodes.clear();
}

int main() {
    ExtractorDocumentProcessor proc;
    std::vector<ExtractorDocumentNode*> allNodes = {
        new ExtractorDocumentNode(/*…*/), 
        new ExtractorDocumentNode(/*…*/)
    };

    // ... fill/process nodes ...

    cleanupAllNodes(proc, allNodes);
    return 0;
}
```

### Example 3: Customizing Cleanup via Subclassing

> **Note:** This assumes `destroyNode` is declared `virtual` in the class header. If it is not, you can still shadow or modify the base implementation directly.

```cpp
class MyDocumentProcessor : public ExtractorDocumentProcessor {
public:
    // Override the hook to add custom cleanup logic
    void destroyNode(ExtractorDocumentNode &node) const override {
        // Example: flush caches, free internal buffers, etc.
        if (node.hasTemporaryCache()) {
            node.clearTemporaryCache();
        }
        // Call base implementation (currently a no-op, but good practice)
        ExtractorDocumentProcessor::destroyNode(node);
    }
};

int main() {
    MyDocumentProcessor myProc;
    ExtractorDocumentNode node;
    // ... initialize / work with node ...

    // Will invoke custom cleanup logic
    myProc.destroyNode(node);

    return 0;
}
```

---

## Notes

- **No‑Op by Default**: The `[[maybe_unused]]` attribute on the parameter signals that the default implementation does not use the node, suppressing compiler warnings.
- **Customization Point**: Use this method as a single locus to add or change cleanup logic for all nodes processed by your extractor.
- **Thread Safety**: If your processor is used concurrently, ensure your custom cleanup logic is thread‑safe.
- **Memory Management**: Even after calling `destroyNode`, you are responsible for actually deleting or releasing the node object itself if it was allocated on the heap.
- **Exception Safety**: If you override this method, catch or propagate exceptions appropriately to avoid resource leaks during cleanup.
```

# matchesGadget

```markdown
# `matchesGadget` (template helper)

## Overview
`matchesGadget` is a convenience wrapper that lets you match an `ExtractorFilter` against a Qt gadget instance whose type is known at compile time. It forwards its arguments to the lower-level `ExtractorDocumentProcessor::matchesGadget`, supplying the gadget’s `QMetaObject` (via `T::staticMetaObject`) and instance pointer so the meta-object system can inspect the requested property (or nested property path). This helper removes the need to manually look up the meta-object when matching gadgets of concrete types.

---

## Function Signature
```cpp
template <typename T>
static inline bool matchesGadget(
    const ExtractorFilter &filter,
    const T *obj
);
```

---

## Parameters

| Name   | Type                 | Description |
| ------ | -------------------- | ----------- |
| `filter` | `const ExtractorFilter &` | Encapsulates the matching rules. `filter.fieldName()` specifies the property (or nested property path) to be read from the gadget, and the filter’s criteria are evaluated against the resulting string value. |
| `obj` | `const T *` | Pointer to the gadget instance to inspect. The template parameter `T` must correspond to a Qt gadget type (i.e., it exposes a `staticMetaObject`). |

---

## Returns
`bool`  
- Returns `true` if the field defined by `filter.fieldName()` exists and is readable on the gadget and its stringified value satisfies the filter’s matching requirements.
- Returns `false` when the property path cannot be resolved or the value does not match.

---

## Exceptions / Errors
`matchesGadget` itself does not throw exceptions; it simply delegates to `ExtractorDocumentProcessor::matchesGadget`, which handles any validation and logging. In particular:

- A Qt warning is emitted and `false` is returned if the field name is empty or begins with a dot.
- `false` is returned if the gadget pointer is null, the meta-object cannot be resolved, or any intermediate property in a nested path cannot be read.
- Matching failures (e.g., the final string value does not satisfy the filter) also result in `false`.
- Warnings are only emitted for syntactically invalid property paths; silent failures occur for missing properties.

---

## Examples

### Example 1: Matching a Top-Level Property
```cpp
struct StatusGadget {
    Q_GADGET
    Q_PROPERTY(QString status MEMBER m_status)
public:
    QString m_status;
};

StatusGadget gadget;
gadget.m_status = "active";

ExtractorFilter filter("active");
filter.setFieldName("status");

bool result = matchesGadget(filter, &gadget);
// result == true
```

### Example 2: Matching a Nested Property Path
```cpp
struct Address {
    Q_GADGET
    Q_PROPERTY(QString city MEMBER m_city)
public:
    QString m_city;
};

struct Person {
    Q_GADGET
    Q_PROPERTY(Address address MEMBER m_address)
public:
    Address m_address;
};

Person person;
person.m_address.m_city = "San Francisco";

ExtractorFilter filter("San Francisco");
filter.setFieldName("address.city");

bool result = matchesGadget(filter, &person);
// result == true
```

---

## Notes
- `T` must be a Qt gadget (it declares `Q_GADGET` and exposes `staticMetaObject`), so that `T::staticMetaObject` is available for property introspection.
- The helper simply forwards to `ExtractorDocumentProcessor::matchesGadget` with the gadget’s meta-object; all the nested property traversal, string conversion, and filter evaluation logic resides there.
- Dot-delimited field names (e.g., `"person.address.street"`) are permitted, and the nested properties are resolved sequentially by the underlying implementation.
- Because reflection is used, ensure the gadget instance is in a valid state and not concurrently modified when matching.
- Use this helper when you have a strong-typed gadget object—otherwise, call `ExtractorDocumentProcessor::matchesGadget` directly with an explicit `QMetaObject*`.
```