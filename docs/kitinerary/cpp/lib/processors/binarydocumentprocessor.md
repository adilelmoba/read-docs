# canHandleData

```markdown
# `BinaryDocumentProcessor::canHandleData`

---

## Overview

The `canHandleData` method determines whether the `BinaryDocumentProcessor` is capable of processing a given block of binary data (and an optional file name or extension hint). This default implementation always returns `true`, effectively making the processor a “catch-all” handler for any data. Subclasses can override this method to implement more fine‑grained filtering (for example, checking magic numbers, file signatures, or extensions).

---

## Signature

```cpp
bool canHandleData(
    [[maybe_unused]] const QByteArray &data,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Parameters

| Name       | Type                  | Description                                                                                 |
|------------|-----------------------|---------------------------------------------------------------------------------------------|
| `data`     | `const QByteArray &`  | The raw binary data to be examined. This parameter is marked `[[maybe_unused]]` because the default implementation does not inspect it, but subclasses may use it to peek at file headers or magic bytes. |
| `fileName` | `QStringView`         | An optional file name or extension hint (e.g., `"image.png"`). Marked `[[maybe_unused]]` in the base class. Subclasses can utilize it to filter by extension or pattern matching. |

---

## Return Value

| Type   | Description                                                                                   |
|--------|-----------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if this processor can handle the provided data. In the base class, this is always `true`. |

---

## Exceptions / Errors

This method does **not** throw any exceptions. It always returns a boolean result. If you override it, ensure that any errors in your custom checks are handled gracefully (e.g., by returning `false` rather than throwing).

---

## Examples

### Example 1: Default Behavior

```cpp
#include <QByteArray>
#include <QStringView>
#include <iostream>

class BinaryDocumentProcessor {
public:
    bool canHandleData([[maybe_unused]] const QByteArray &data,
                       [[maybe_unused]] QStringView fileName) const
    {
        return true;
    }
};

int main() {
    BinaryDocumentProcessor processor;
    QByteArray blob = /* read some file into QByteArray */;
    bool result = processor.canHandleData(blob, u"unknown.bin");
    std::cout << std::boolalpha
              << "Can handle data? " << result << std::endl;
    // Output: Can handle data? true
    return 0;
}
```

### Example 2: Using a Derived Class with Custom Logic

```cpp
#include <QByteArray>
#include <QStringView>
#include <iostream>

class CustomBinaryProcessor : public BinaryDocumentProcessor {
public:
    bool canHandleData(const QByteArray &data, QStringView fileName) const override {
        // Only handle files with ".custom" extension
        if (!fileName.endsWith(u".custom", Qt::CaseInsensitive))
            return false;

        // Check a simple magic header (e.g., first two bytes == 0xCA, 0xFE)
        if (data.size() >= 2 && static_cast<unsigned char>(data[0]) == 0xCA
            && static_cast<unsigned char>(data[1]) == 0xFE)
        {
            return true;
        }
        return false;
    }
};

int main() {
    QByteArray blob = /* read custom file data */;
    CustomBinaryProcessor customProcessor;

    bool ok1 = customProcessor.canHandleData(blob, u"example.custom");
    bool ok2 = customProcessor.canHandleData(blob, u"example.jpg");
    std::cout << std::boolalpha
              << "example.custom → " << ok1 << "\n"
              << "example.jpg    → " << ok2 << std::endl;
    // Expected Output (depending on blob content):
    // example.custom → true
    // example.jpg    → false

    return 0;
}
```

---

## Notes

- **Default Implementation**  
  The base `BinaryDocumentProcessor::canHandleData` always returns `true`. It effectively acts as a fallback handler for any binary content.
  
- **Overriding**  
  Subclasses should override this method to provide meaningful filtering logic based on data signatures, file extensions, MIME types, or other heuristics.
  
- **`[[maybe_unused]]` Attributes**  
  Both parameters are tagged `[[maybe_unused]]` in the base class to suppress compiler warnings. Derived classes are free to remove or ignore these attributes if they use the parameters.
  
- **Thread Safety**  
  This method is `const` and does not modify any internal state. It is safe to call concurrently from multiple threads if your overridden logic also does not mutate shared data.
  
- **Performance Considerations**  
  If your implementation inspects large data buffers, consider only reading the minimal number of bytes (e.g., magic numbers) to keep `canHandleData` fast and non‑blocking.

---
```

# createNodeFromData

```markdown
# `createNodeFromData`

---

## Overview

`createNodeFromData` is a convenience factory method in the `BinaryDocumentProcessor` class that creates and returns an `ExtractorDocumentNode` object whose content is initialized from a binary data buffer. This function is typically used when you already have the serialized or encoded data representation (for example, a compressed or encrypted payload) and you want to wrap it into your document‐processing pipeline.

---

## Signature

```cpp
ExtractorDocumentNode BinaryDocumentProcessor::createNodeFromData(
    const QByteArray &encodedData
) const;
```

---

## Parameters

| Name         | Type            | Description                                                                                  |
| ------------ | --------------- | -------------------------------------------------------------------------------------------- |
| `encodedData`| `QByteArray &`  | A reference to a `QByteArray` containing the binary (encoded) data that will back the node. |

---

## Returns

| Type                    | Description                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `ExtractorDocumentNode` | A newly constructed document node whose internal content buffer is set to `encodedData`. |

---

## Exceptions / Errors

This method does **not** throw exceptions directly. However, be mindful of the following conditions:

- If `encodedData` is extremely large, you may encounter **std::bad_alloc** (or platform-specific allocation failures) when the `QByteArray` or `ExtractorDocumentNode` attempts to allocate memory.
- If `encodedData` is empty, the returned node will contain an empty payload. This is not an error, but may not be valid in all processing contexts.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QByteArray>
#include "BinaryDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main()
{
    // 1. Prepare some encoded data (for example, from a network read or in-memory buffer).
    QByteArray rawData = QByteArray::fromHex("48656C6C6F2C20576F726C6421"); // "Hello, World!"

    // 2. Instantiate the processor.
    BinaryDocumentProcessor processor;

    // 3. Create a document node from the binary data.
    ExtractorDocumentNode node = processor.createNodeFromData(rawData);

    // 4. The node now contains the exact bytes of rawData.
    //    You can pass this node further down your extraction/analysis pipeline.
    return 0;
}
```

### Example 2: Wrapping File Contents

```cpp
#include <QFile>
#include <QByteArray>
#include <QDebug>
#include "BinaryDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

ExtractorDocumentNode loadBinaryFileAsNode(const QString &filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open file:" << filePath;
        return ExtractorDocumentNode();  // Return an empty node on error
    }

    // Read all bytes from the file into a QByteArray
    QByteArray fileData = file.readAll();
    file.close();

    // Use BinaryDocumentProcessor to wrap the raw file data in a node
    BinaryDocumentProcessor processor;
    return processor.createNodeFromData(fileData);
}

int main()
{
    ExtractorDocumentNode pdfNode = loadBinaryFileAsNode("sample.pdf");
    // Continue processing pdfNode...
    return 0;
}
```

---

## Notes

- **Copy / Move Semantics**  
  The function returns an `ExtractorDocumentNode` by value. Thanks to C++11 move semantics (and potential return-value optimization), this is efficient and avoids unnecessary deep copies in most modern compilers.
  
- **Immutable Operation**  
  `createNodeFromData` is declared `const`. It does **not** modify the state of the `BinaryDocumentProcessor` instance, making it safe to call from multiple threads concurrently (assuming the other methods of `BinaryDocumentProcessor` are also thread-safe or immutable).

- **Payload Integrity**  
  This method does **not** validate or decode the contents of `encodedData`; it merely wraps the raw bytes. Any further interpretation or validation (e.g., decompressing, decrypting, or parsing headers) must be performed by downstream components in your extraction pipeline.

- **Memory Considerations**  
  If you expect to handle very large binary payloads, monitor memory usage and consider streaming or chunked processing strategies rather than loading the entire file into a single `QByteArray`.

---
```

# matches

# `BinaryDocumentProcessor::matches`

---

## Overview

The `matches` method checks whether the content of a binary document node satisfies the criteria defined by an `ExtractorFilter`. Internally, it:

1. Retrieves the raw byte buffer (`QByteArray`) from the document node.
2. Converts those bytes to a `QString` using Latin‑1 (ISO‑8859‑1) encoding.
3. Delegates the matching logic to the provided filter’s `matches(const QString&)` method.

This is useful when you have binary blobs that actually represent text in Latin‑1 encoding, and you want to apply substring searches or regular‑expression matches on that text.

---

## Declaration

```cpp
// binarydocumentprocessor.h

#include <QString>
#include <QByteArray>
#include "extractorfilter.h"
#include "extractordocumentnode.h"

class BinaryDocumentProcessor {
public:
    // ...

    /**
     * @brief Tests if the textual content of a document node matches the given filter.
     * @param filter The filter object encapsulating matching rules.
     * @param node   The document node containing the binary payload.
     * @return True if filter.matches(...) returns true for the node's decoded text; false otherwise.
     */
    bool matches(const ExtractorFilter &filter,
                 const ExtractorDocumentNode &node) const;
    
    // ...
};
```

---

## Parameters

| Name   | Type                              | Description                                                                                  |
| ------ | --------------------------------- | -------------------------------------------------------------------------------------------- |
| filter | `const ExtractorFilter &`         | The filter instance that defines matching criteria (e.g., substring search, regex test, etc.). |
| node   | `const ExtractorDocumentNode &`   | The document node whose binary content is to be decoded and tested against the filter.        |

---

## Return Value

`bool`  
- **`true`** if the filter accepts the decoded text (i.e., `filter.matches(...)` returns `true`).  
- **`false`** otherwise.

---

## Exceptions / Error Handling

- **This method does not throw** any exception directly.  
- If `ExtractorFilter::matches(const QString &)` throws an exception (e.g., due to an internally invalid state), that exception will propagate to the caller.  
- Converting with `QString::fromLatin1()` is guaranteed not to throw.

---

## Examples

### Example 1: Substring Filter

```cpp
#include <QDebug>
#include "binarydocumentprocessor.h"
#include "extractorfilter.h"
#include "extractordocumentnode.h"

int main() {
    BinaryDocumentProcessor processor;
    ExtractorFilter filter; 
    filter.setSubstring("WARNING");    // Configure the filter to look for the word "WARNING"

    ExtractorDocumentNode node;
    node.setContent(QByteArray("Disk space WARNING on /dev/sda."));  // Latin‑1 text

    if (processor.matches(filter, node)) {
        qDebug() << "Alert: the log entry contains a warning.";
    } else {
        qDebug() << "OK: no warning found.";
    }

    return 0;
}
```

### Example 2: Regular Expression Filter

```cpp
#include <QCoreApplication>
#include <QRegularExpression>
#include <QDebug>
#include "binarydocumentprocessor.h"
#include "extractorfilter.h"
#include "extractordocumentnode.h"

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);

    BinaryDocumentProcessor processor;
    // Match ISO‑8601 dates (YYYY-MM-DD)
    QRegularExpression dateRegex(R"(\b\d{4}-\d{2}-\d{2}\b)");
    ExtractorFilter regexFilter(dateRegex);

    ExtractorDocumentNode node;
    node.setContent(QByteArray("Report generated on 2023-08-15 at midnight."));

    if (processor.matches(regexFilter, node)) {
        qDebug() << "Found a date stamp in the document.";
    } else {
        qDebug() << "No date stamp detected.";
    }

    return app.exec();
}
```

---

## Notes

- **Latin‑1 Decoding**  
  The method uses `QString::fromLatin1(const char *data, int size)` to perform a direct one‑to‑one mapping of byte values to Unicode code points U+0000 through U+00FF. If your data is in UTF‑8 or another encoding, you must convert it appropriately (e.g., `QString::fromUtf8`) or adjust this implementation.
  
- **Binary vs. Textual Content**  
  If the `QByteArray` holds non‑textual (pure binary) data, the resulting `QString` will contain characters in the U+0000…U+00FF range, which may not be meaningful for human‑readable filters.
  
- **Filter Performance**  
  The overall performance depends heavily on the complexity of `ExtractorFilter::matches()`. For large blobs or heavy regular‑expression usage, consider pre‑filtering or caching results.
  
- **Thread Safety**  
  This method is `const` and does not modify the state of the `BinaryDocumentProcessor` instance. However, ensure that the shared `ExtractorFilter` and `ExtractorDocumentNode` instances are used in a thread‑safe manner if accessed concurrently.

---

*End of documentation.*

# contentToScriptValue

```markdown
# `BinaryDocumentProcessor::contentToScriptValue`

## Overview

The `contentToScriptValue` method converts the binary content stored in an `ExtractorDocumentNode` into a `QJSValue` so that it can be exposed and manipulated inside a Qt JavaScript environment (`QJSEngine`).  Under the hood, the function wraps a `QByteArray` payload in a `QVariant` and hands it off to `QJSManagedValue`/`QJSValue`.  In a script context, this typically becomes an `ArrayBuffer` or `TypedArray` containing the raw bytes.

```cpp
QJSValue
BinaryDocumentProcessor::contentToScriptValue(const ExtractorDocumentNode &node,
                                              QJSEngine               *engine) const
{
    return QJSValue(
        QJSManagedValue(
            QVariant(node.content<QByteArray>()),
            engine
        )
    );
}
```

---

## Parameters

| Name    | Type                              | Description                                                                                 |
|:--------|:----------------------------------|:--------------------------------------------------------------------------------------------|
| `node`  | `const ExtractorDocumentNode&`    | Reference to the document-node object that holds the binary payload.                        |
| `engine`| `QJSEngine*`                      | Pointer to the target JavaScript engine. Must point to a valid, living `QJSEngine` object. |

---

## Returns

**Type:** `QJSValue`  
**Description:**  
A JavaScript-accessible representation of the node’s binary content. In most engines, the result maps to an `ArrayBuffer` (or a similar binary‐typed object).  
- If `node.content<QByteArray>()` is empty or invalid, the returned `QJSValue` will represent an empty/undefined value.  
- If `engine` is null or invalid, behavior is undefined (likely a crash or invalid `QJSValue`).

---

## Exceptions / Errors

This function does **not** throw C++ exceptions. However, be aware of the following pitfalls:

| Condition                                    | Result                                                                                          |
|:---------------------------------------------|:------------------------------------------------------------------------------------------------|
| `engine == nullptr`                          | **Undefined behavior** (accessing a null `QJSEngine` pointer).                                   |
| `node.content<QByteArray>()` yields no data  | Returns a valid `QJSValue` that represents an empty/zero‐length binary object in the script.    |

---

## Examples

### Example 1: Exposing Binary Data to a Script

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include "BinaryDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main(int argc, char** argv)
{
    QCoreApplication app(argc, argv);
    QJSEngine engine;
    BinaryDocumentProcessor processor;

    // Assume we have an ExtractorDocumentNode with raw file bytes.
    ExtractorDocumentNode node = loadNodeFromDocument("image.png");

    // Convert to QJSValue and set as a global property "rawImage"
    QJSValue jsValue = processor.contentToScriptValue(node, &engine);
    engine.globalObject().setProperty("rawImage", jsValue);

    // In the embedded script, you can now do:
    //   console.log("Image byte length:", rawImage.byteLength);
    engine.evaluate(R"(
        if (typeof rawImage !== "undefined") {
            console.log("Byte length:", rawImage.byteLength);
        }
    )");

    return app.exec();
}
```

### Example 2: Packaging Multiple Nodes into a JavaScript Object

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include <QJSValue>
#include "BinaryDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    QJSEngine engine;
    BinaryDocumentProcessor processor;

    // Example: load several document nodes
    QList<ExtractorDocumentNode> nodes = loadAllNodesFromDocument("archive.bin");

    // Create a JS object and attach each node under a unique key
    QJSValue jsRoot = engine.newObject();
    for (int i = 0; i < nodes.size(); ++i) {
        QString key = QStringLiteral("node%1").arg(i);
        QJSValue val = processor.contentToScriptValue(nodes[i], &engine);
        jsRoot.setProperty(key, val);
    }

    engine.globalObject().setProperty("documents", jsRoot);

    // Iterate in script
    engine.evaluate(R"(
        for (let k in documents) {
            console.log(k, "=>", documents[k].byteLength);
        }
    )");

    return app.exec();
}
```

---

## Notes

- **QVariant → QJSManagedValue**  
  We wrap the `QByteArray` in a `QVariant` so that Qt’s meta-type machinery can automatically convert it into a JavaScript ArrayBuffer (or Uint8Array) in the engine.
- **Engine Lifetime**  
  All `QJSValue` instances returned by this method hold an internal reference to the provided `QJSEngine`. Ensure that `engine` outlives any script values you intend to use.
- **Thread Safety**  
  Neither `QJSEngine` nor `QJSValue` is thread‑safe. Always interact with them from a single (typically GUI) thread.
- **Empty Content**  
  If the node’s content is empty, you will still get a valid `QJSValue`, but its `byteLength` (or equivalent property) will be zero.
- **Error Handling**  
  Since Qt scripting classes do not throw, check for `engine == nullptr` before calling and verify the returned `QJSValue` is not `undefined` in your scripts when necessary.
```