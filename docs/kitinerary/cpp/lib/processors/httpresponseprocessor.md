# expandNode

# `HttpResponseProcessor::expandNode`

```cpp
void HttpResponseProcessor::expandNode(
    ExtractorDocumentNode &node,
    const ExtractorEngine     *engine
) const;
```

---

## Overview

The `expandNode` method is responsible for “unwrapping” an `ExtractorDocumentNode` that holds an `HttpResponse` object, creating a new document node for the raw HTTP body content, and attaching that new node as a child of the original node. In practice, this allows higher‑level document processing pipelines to drill down into the HTTP response payload (e.g., JSON, XML, text) and continue extraction or transformation on the actual content.

---

## Parameters

| Parameter | Type                                     | Description                                                                                  |
|:---------:|:----------------------------------------:|:---------------------------------------------------------------------------------------------|
| `node`    | `ExtractorDocumentNode &`                | A reference to an existing document node whose underlying payload is an `HttpResponse`.       |
| `engine`  | `const ExtractorEngine *`                | Pointer to the extractor engine used to create new document nodes via its node factory.      |

---

## Returns

This method does **not** return a value (`void`). Instead, it mutates the input `node` by appending a newly created child node.

---

## Exceptions / Error Conditions

While `expandNode` itself does not explicitly throw custom exceptions, the following runtime errors may occur:

| Condition | Possible Exception                     | Description                                                                                                 |
|:---------:|:---------------------------------------|:------------------------------------------------------------------------------------------------------------|
| Bad cast  | `std::bad_cast`                        | If `node.content<HttpResponse>()` fails because the stored content is not actually an `HttpResponse`.       |
| Null ptr  | `std::runtime_error` (or UB)           | If `engine` is `nullptr`, or if `engine->documentNodeFactory()` returns a null pointer, dereferencing is UB. |
| Factory   | Implementation‑defined (e.g. assert)   | If the factory is unable to create a node for the HTTP body content (e.g. unsupported type).               |

> **Tip:** You may want to guard against a null `engine` or invalid node content before calling `expandNode`.

---

## Examples

### Example 1: Basic JSON Response Expansion

```cpp
#include "HttpResponseProcessor.hpp"
#include "ExtractorEngine.hpp"
#include "ExtractorDocumentNode.hpp"

// Assume HttpResponse has an API: std::string HttpResponse::content() const
HttpResponse httpResp = performHttpGet("https://api.example.com/data.json");

// Wrap the HttpResponse in a document node:
ExtractorDocumentNode rootNode(httpResp);

// Prepare your extractor engine (with a JSON‐aware factory):
std::unique_ptr<ExtractorEngine> engine = ExtractorEngine::createDefault();

// Process and expand the node to expose the JSON payload as a child:
HttpResponseProcessor processor;
processor.expandNode(rootNode, engine.get());

// Now rootNode has one child that contains the JSON body.
// You can continue to parse/traverse the JSON as needed.
for (auto &child : rootNode.children()) {
    std::cout << "JSON payload:\n" 
              << child.content<std::string>() << std::endl;
}
```

---

### Example 2: XML Response with Custom Node Factory

```cpp
#include "HttpResponseProcessor.hpp"
#include "ExtractorEngine.hpp"
#include "ExtractorDocumentNode.hpp"
#include "XmlDocumentNodeFactory.hpp"

int main() {
    // Simulate an HTTP call returning XML:
    HttpResponse xmlResp = performHttpGet("https://api.example.com/data.xml");
    ExtractorDocumentNode xmlNode(xmlResp);

    // Use a custom extractor engine that knows how to parse XML bodies:
    auto engine = ExtractorEngine::create();
    engine->setDocumentNodeFactory(std::make_shared<XmlDocumentNodeFactory>());

    // Expand the HTTP node to create an XML DOM node underneath:
    HttpResponseProcessor processor;
    processor.expandNode(xmlNode, engine.get());

    // xmlNode.children()[0] now represents the root of the XML document.
    auto &xmlRoot = xmlNode.children().front();
    std::cout << "Root tag of XML payload: "
              << xmlRoot.name() << std::endl;

    return 0;
}
```

---

## Notes

- **Content Extraction**  
  The call to `node.content<HttpResponse>()` performs a type‐safe extraction (often via `std::any_cast` or a custom variant mechanism). Ensure that `node` was originally constructed with an `HttpResponse`.

- **Factory Usage**  
  The `ExtractorEngine` must have a valid `documentNodeFactory()`. That factory is responsible for interpreting the raw body (e.g., string, JSON, XML, binary) and producing a child node of the correct type.

- **Thread Safety**  
  `expandNode` is marked `const`, but it mutates the contents of `node`. If multiple threads share the same node, external synchronization is required.

- **Error Handling**  
  Consider validating both `node` and `engine` before calling `expandNode` to provide more robust error messages or fallbacks in your application.

- **Extensibility**  
  You can subclass `HttpResponseProcessor` to override `expandNode` if you need custom preprocessing (e.g., trimming whitespace, decompressing content) before handing off to the node factory.

---

**Author:** OpenAI · **Last Updated:** 2023‑11‑10  
**See Also:** `HttpResponse`, `ExtractorEngine::documentNodeFactory()`, `ExtractorDocumentNode` documentation.

# canHandleData

# `canHandleData`

```cpp
bool HarDocumentProcessor::canHandleData([[maybe_unused]] const QByteArray &encodedData,
                                         QStringView fileName) const;
```

---

## Overview

The `canHandleData` member function of `HarDocumentProcessor` determines whether the processor is capable of handling a given file based solely on its filename extension. In its current implementation, it checks if the provided `fileName` ends with the “.har” suffix. The raw data (`encodedData`) is accepted as a parameter for future extensibility (e.g., content inspection) but is not used in the present version.

---

## Parameters

| Name          | Type                            | Description                                                                 |
| ------------- | ------------------------------- | --------------------------------------------------------------------------- |
| `encodedData` | `const QByteArray &`            | Raw binary data of the document. Marked `[[maybe_unused]]` since it is not used in this implementation. |
| `fileName`    | `QStringView`                   | The name (or path) of the file. Used to determine if the extension is “.har”.        |

---

## Returns

| Type   | Description                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------- |
| `bool` | Returns `true` if `fileName` ends with the `.har` extension (case-sensitive). Otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw exceptions. It relies solely on Qt’s lightweight string-view operations for suffix checking and has no error conditions in its logic.

---

## Examples

### Example 1: Simple Filename Check

```cpp
HarDocumentProcessor harProcessor;
QByteArray dummyData;  // not used in current implementation

bool result1 = harProcessor.canHandleData(dummyData, QStringView("session.har"));
bool result2 = harProcessor.canHandleData(dummyData, QStringView("log.txt"));

qDebug() << "session.har →" << (result1 ? "handled" : "skipped"); // handled
qDebug() << "log.txt →"   << (result2 ? "handled" : "skipped"); // skipped
```

### Example 2: Full Path and Relative Path

```cpp
HarDocumentProcessor harProcessor;
QByteArray rawBuffer;  // Placeholder for potential future content checks

// Full absolute path
QString fullPath = "/home/user/network_traces/capture.har";
bool canHandleFullPath = harProcessor.canHandleData(rawBuffer, fullPath);

// Relative path
QString relativePath = "../archives/old_capture.har";
bool canHandleRelativePath = harProcessor.canHandleData(rawBuffer, relativePath);

qInfo() << "Full path can be handled?     " << canHandleFullPath;      // true
qInfo() << "Relative path can be handled? " << canHandleRelativePath; // true
```

---

## Notes

- **Case Sensitivity**: The check uses `QStringView::endsWith(QLatin1StringView(".har"))`, which is case-sensitive. Files named “report.HAR” or “data.Har” will return `false`. Adjust to a case-insensitive check if needed (e.g., via `toLower()` or passing a `Qt::CaseInsensitive` flag).
- **`[[maybe_unused]] encodedData`**: Explicitly marks the `encodedData` parameter as unused to avoid compiler warnings. In future versions you might inspect the payload (for example, by parsing JSON) to ensure it is a valid HAR document.
- **Performance**: Using `QStringView` and `QLatin1StringView` keeps the suffix check allocation-free and efficient.
- **Extensibility**: You can extend this method to perform content-based validation (e.g., a quick JSON schema check) after confirming the extension, combining both filename and data checks to improve robustness.

# createNodeFromData

# `HarDocumentProcessor::createNodeFromData`

Create an `ExtractorDocumentNode` instance from raw (or encoded) data. This utility function wraps a `QByteArray` payload into a new document node, ready for downstream processing or extraction.

---

## Syntax

```cpp
ExtractorDocumentNode HarDocumentProcessor::createNodeFromData(
    const QByteArray &encodedData
) const;
```

---

## Overview

The `createNodeFromData` method encapsulates a blob of binary or encoded data into an `ExtractorDocumentNode` object. It is a simple factory-style helper on the `HarDocumentProcessor` class that:

- Instantiates an empty `ExtractorDocumentNode`.
- Sets its internal content to the provided byte array.
- Returns the newly created node by value, leaving the original processor unchanged.

This function is useful whenever you need to convert raw document payloads (e.g., compressed data, serialized messages, or any arbitrary binary blob) into a standardized node for further HAR‐based processing or extraction.

---

## Parameters

| Name          | Type                   | Description                                                                 |
| ------------- | ---------------------- | --------------------------------------------------------------------------- |
| `encodedData` | `const QByteArray &`   | A byte‐array holding raw or encoded content (e.g., JSON, compressed streams, serialized objects). |

---

## Return Value

| Type                          | Description                                                      |
| ----------------------------- | ---------------------------------------------------------------- |
| `ExtractorDocumentNode`       | A newly created document node whose `.content` member is set to the provided `encodedData`. |

---

## Exceptions / Errors

This method does not explicitly throw exceptions. However, be mindful of the following:

- **Memory Allocation Failures**: If the system runs out of memory when copying or storing the byte array, a `std::bad_alloc` may be thrown by Qt’s internal data structures.
- **Invalid Data**: The function does not validate the content of `encodedData`. Any necessary validation (e.g., format checking, decompressing) should be performed before or after calling this method.

---

## Examples

### Example 1: Wrapping a JSON Payload

```cpp
#include <QJsonDocument>
#include <QByteArray>

// Assume HarDocumentProcessor and ExtractorDocumentNode are available
HarDocumentProcessor processor;

// Suppose we have a JSON object we want to feed into the extractor pipeline
QJsonObject obj;
obj["name"] = "Alice";
obj["age"]  = 30;

// Serialize to compact JSON
QByteArray jsonData = QJsonDocument(obj).toJson(QJsonDocument::Compact);

// Create the node
ExtractorDocumentNode node = processor.createNodeFromData(jsonData);

// Now `node` contains the JSON bytes; you can pass it further downstream
```

### Example 2: Handling Compressed Data

```cpp
#include <QByteArray>
#include <QBuffer>
#include <QGzipCompressor> // hypothetical compressor interface

HarDocumentProcessor processor;

// Load a binary payload from disk or network
QByteArray rawData = loadBinaryFile("report.pdf");

// Compress it (using a hypothetical gzip interface)
QByteArray compressedData = QGzipCompressor::compress(rawData);

// Create an ExtractorDocumentNode for compressed PDF data
ExtractorDocumentNode compressedNode = processor.createNodeFromData(compressedData);

// Later, another component can detect compression and decompress accordingly
```

---

## Notes

1. **Const‐Correctness**  
   This method is marked `const`, ensuring that calling it does not modify the internal state of the `HarDocumentProcessor` instance.

2. **Copy Semantics**  
   The `ExtractorDocumentNode` is returned by value. Modern C++ compilers will typically perform return-value optimization (RVO), so this is efficient.

3. **Content Ownership**  
   After calling `setContent(encodedData)`, the `ExtractorDocumentNode` holds its own copy of the data. Mutating the original `QByteArray` passed in (`encodedData`) will not affect the node’s content.

4. **Validation & Decoding**  
   - This method does **not** perform any decoding, validation, or integrity checks on the payload.  
   - If downstream logic requires decompression, checksum verification, or format validation, implement those steps before or after node creation.

5. **Use Cases**  
   - Wrapping HTTP response bodies (e.g., HAR entries) for extraction  
   - Preparing arbitrary binary blobs for a unified extractor framework  
   - Encapsulating serialized protobufs, images, or encrypted data  

---

*End of Documentation*

# expandNode

# `HarDocumentProcessor::expandNode`

---

## Overview

The `expandNode` method parses HTTP responses from a HAR (HTTP Archive) payload stored in a document node and appends each response as a new child node. Internally, it:

1. Extracts raw HAR JSON bytes from the given `node`.
2. Uses `HttpResponse::fromHarFile` to parse all HTTP request/response entries.
3. For each `HttpResponse`, creates a child document node of type `"internal/http-response"`.
4. Copies the request timestamp into the child node’s context.
5. Attaches each child node back to the original node.

This allows downstream processors to work with each HTTP transaction individually.

---

## Function Signature

```cpp
void HarDocumentProcessor::expandNode(
    ExtractorDocumentNode &node,
    const ExtractorEngine   *engine
) const;
```

---

## Parameters

| Name    | Type                           | Description                                                                                                                                           |
|---------|--------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`      | Reference to the parent document node. Its content must be a `QByteArray` containing valid HAR JSON. New child nodes (one per HTTP response) will be added here. |
| `engine`| `const ExtractorEngine *`      | Pointer to the extractor engine. Used to create new child nodes via the document node factory. Must _not_ be `nullptr`.                                |

---

## Returns

```cpp
void
```

This function does **not** return a value. It mutates the provided `node` by appending new children.

---

## Exceptions / Error Handling

`expandNode` may propagate exceptions thrown by its callees. Typical error scenarios include:

| Source                                    | Possible Exception           | Condition                                                         |
|-------------------------------------------|------------------------------|-------------------------------------------------------------------|
| `HttpResponse::fromHarFile(...)`          | `std::runtime_error`<br/>`std::invalid_argument` | HAR JSON is malformed or missing required fields.                 |
| `engine->documentNodeFactory()->createNode` | Implementation-defined       | Failure to allocate or initialize a new document node.            |
| `ExtractorDocumentNode::appendChild`      | Implementation-defined       | If internal validation of the child node fails.                   |

> **Precondition:**  
> - `engine` must be a valid, non-null pointer.  
> - `node.content<QByteArray>()` must contain well-formed HAR JSON.

---

## Examples

### Example 1 – Basic Usage

```cpp
#include "hardocumentprocessor.h"
#include "extractorengine.h"
#include "extractordocumentnode.h"
#include <QFile>
#include <QDebug>

void processHarFile(const QString &harFilePath, ExtractorEngine *engine)
{
    // Read the HAR file into a QByteArray
    QFile inFile(harFilePath);
    if (!inFile.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open HAR file:" << harFilePath;
        return;
    }
    QByteArray harData = inFile.readAll();
    inFile.close();

    // Create a root document node carrying the HAR payload
    ExtractorDocumentNode rootNode(
        /*mimeType=*/ u"application/json+har",
        harData
    );

    // Expand the HAR entries into individual HTTP-response child nodes
    HarDocumentProcessor harProcessor;
    try {
        harProcessor.expandNode(rootNode, engine);
    }
    catch (const std::exception &ex) {
        qWarning() << "Failed to expand HAR node:" << ex.what();
        return;
    }

    // Iterate over each HTTP-response child
    for (const auto &child : rootNode.children()) {
        qDebug()
            << "Response URL:" << child.metadata("url").toString()
            << "Status:"       << child.metadata("status").toInt();
    }
}
```

---

### Example 2 – Error Handling & Metadata Inspection

```cpp
#include "hardocumentprocessor.h"
#include "extractorengine.h"
#include "extractordocumentnode.h"
#include <QDateTime>
#include <iostream>

void safeExpandAndInspect(const QByteArray &harBytes, ExtractorEngine *engine)
{
    ExtractorDocumentNode harNode(u"application/har", harBytes);
    HarDocumentProcessor processor;

    try {
        // May throw on invalid HAR content
        processor.expandNode(harNode, engine);
    }
    catch (const std::exception &err) {
        std::cerr << "Error parsing HAR content: " << err.what() << "\n";
        return;
    }

    // Process each extracted HTTP-response node
    for (const auto &responseNode : harNode.children()) {
        // Retrieve timestamp set by expandNode()
        QDateTime dt = responseNode.contextDateTime();
        QString url    = responseNode.metadata("url").toString();
        int status     = responseNode.metadata("status").toInt();

        std::cout
            << dt.toString(Qt::ISODate).toStdString()
            << " | " << url.toStdString()
            << " | HTTP/" << status
            << std::endl;
    }
}
```

---

## Notes

- **HAR Parsing**  
  `HttpResponse::fromHarFile` performs the actual JSON parsing and validation of the HAR file format. If the HAR is invalid or missing mandatory fields (like `request`/`response` objects), it will typically throw.

- **Node Type**  
  Child nodes are created with the internal type tag `"internal/http-response"`. This tag is reserved for downstream components and should not be manually altered.

- **Context Date/Time**  
  The timestamp of each HTTP request (`requestDateTime()`) is propagated into the child node’s context. Consumers can rely on `ExtractorDocumentNode::contextDateTime()` for chronological ordering.

- **Thread Safety**  
  The method is `const` and does not modify `HarDocumentProcessor`’s internal state. However, concurrent calls sharing the same `ExtractorEngine` or document nodes should ensure external synchronization if the engine or node factory is not thread-safe.

- **Performance**  
  For very large HAR files, parsing and node creation can be resource-intensive. Consider streaming or chunk-based processing if memory is constrained.

---

*End of Documentation*