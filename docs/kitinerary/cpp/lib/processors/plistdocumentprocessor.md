# canHandleData

# `PListDocumentProcessor::canHandleData`

---

## Overview

`PListDocumentProcessor::canHandleData` is a convenience method that determines whether a given block of data represents a macOS/iOS Property List (plist) in either XML or binary format. Internally, it delegates the detection logic to `PListReader::maybePList`. This check allows higher‑level code to decide if a payload should be processed as a plist document.

---

## Method Signature

```cpp
bool PListDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    [[maybe_unused]] QStringView fileName
) const;
```

---

## Parameters

| Name         | Type                           | Description                                                                 |
|--------------|--------------------------------|-----------------------------------------------------------------------------|
| `encodedData`| `const QByteArray &`           | The raw data buffer to inspect. This should contain the full or partial contents of the plist file. |
| `fileName`   | `QStringView`                  | (Currently unused) A hint for the file name or extension. Reserved for future use (marked `[[maybe_unused]]`). |

---

## Returns

| Type  | Description                                                                                       |
|-------|---------------------------------------------------------------------------------------------------|
| `bool`| Returns `true` if `encodedData` appears to be a valid XML or binary Property List. Otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw exceptions. Any errors in format detection are handled internally by `PListReader::maybePList`, which simply returns `false` if the data is not recognized as a plist.

---

## Examples

### 1. Basic Usage

```cpp
#include <QFile>
#include <QByteArray>
#include "PListDocumentProcessor.h"

bool checkPlist(const QString &path) {
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Unable to open file:" << path;
        return false;
    }

    QByteArray data = file.readAll();
    PListDocumentProcessor processor;
    if (processor.canHandleData(data, path)) {
        qDebug() << path << "is a valid Property List.";
        return true;
    } else {
        qDebug() << path << "is NOT a Property List.";
        return false;
    }
}
```

### 2. Integrating into a Document Processing Pipeline

```cpp
#include "DocumentPipeline.h"
#include "PListDocumentProcessor.h"

void DocumentPipeline::registerProcessors() {
    // Other processors...
    m_processors.append(new PListDocumentProcessor);
}

// Later, when scanning incoming data:
bool DocumentPipeline::dispatch(const QByteArray &blob, QStringView name) {
    for (auto *proc : m_processors) {
        if (proc->canHandleData(blob, name)) {
            proc->process(blob, name);
            return true;
        }
    }
    return false; // No suitable processor found
}
```

---

## Notes

- **Heuristic Detection**  
  The actual data inspection is performed by `PListReader::maybePList()`, which checks for XML plist tags (`<?xml version="1.0"?>` followed by `<plist>`) or the binary header (`bplist00`).
  
- **`fileName` Parameter**  
  Although a `fileName` hint is accepted, it is currently annotated as `[[maybe_unused]]` and has no effect on the detection logic. This parameter is reserved for future extension (for example, to account for file extensions like `.plist`).

- **Thread Safety**  
  This method is `const` and does not modify any internal state. Assuming `PListReader::maybePList` is thread-safe, `canHandleData` may be called concurrently on the same `PListDocumentProcessor` instance.

- **Performance**  
  Detection is typically O(1) with respect to data size (only the file header/signature is examined). However, passing extremely large buffers when only a few bytes are needed may incur unnecessary memory copying—consider slicing the relevant prefix if size is a concern.

---

*End of documentation for `PListDocumentProcessor::canHandleData`.*


# createNodeFromData

```markdown
# `createNodeFromData`

---

## Overview

`createNodeFromData` is a convenience factory method on `PListDocumentProcessor` that wraps raw plist‐formatted bytes into an `ExtractorDocumentNode`. Under the hood, it constructs a `PListReader` (which performs a quick header check) and stores it in the node’s content as a `QVariant`. This allows deferred parsing and validation of the plist data at a later time.

---

## Method Signature

```cpp
ExtractorDocumentNode
PListDocumentProcessor::createNodeFromData(const QByteArray &encodedData) const;
```

---

## Parameters

| Name         | Type                    | Description                                                                                   |
|:-------------|:------------------------|:----------------------------------------------------------------------------------------------|
| `encodedData`| `const QByteArray &`    | A byte array containing the raw property list (plist) data. Supports both XML and binary formats. |

---

## Returns

**Type:** `ExtractorDocumentNode`

**Description:**  
A newly created document node whose content is set to a `QVariant` holding a `PListReader` instance. The `PListReader` was initialized with the provided `encodedData`, so you can retrieve it later and invoke parsing or validity checks.

---

## Exceptions / Errors

- This method itself does **not** throw any C++ exceptions.
- If `encodedData` does not resemble a valid plist, the internal `PListReader` will simply be in an invalid state. You must call `isValid()` on the reader to detect this condition (see Notes).

---

## Examples

### Example 1: Loading a Binary Plist from Disk

```cpp
#include <QFile>
#include <QDebug>
// … include PListDocumentProcessor and ExtractorDocumentNode headers …

PListDocumentProcessor processor;
QFile file("settings.bplist");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Unable to open binary plist file.";
    return;
}

// Create a node with the raw binary plist data
ExtractorDocumentNode node = processor.createNodeFromData(file.readAll());

// Extract the PListReader from the node’s content
PListReader reader = node.content().value<PListReader>();
if (!reader.isValid()) {
    qWarning() << "The data is not a valid binary plist.";
    return;
}

// Deferred parsing
auto dict = reader.parseDictionary();
qDebug() << "Configuration loaded:" << dict;
```

### Example 2: Wrapping an In‑Memory XML Plist String

```cpp
#include <QDebug>
// … include PListDocumentProcessor and ExtractorDocumentNode headers …

const char *xmlPlist = R"(
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
  "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>UserName</key>
    <string>alice</string>
  </dict>
</plist>)";

QByteArray xmlData(xmlPlist);

PListDocumentProcessor processor;
ExtractorDocumentNode node = processor.createNodeFromData(xmlData);

// Retrieve and validate the reader
PListReader reader = node.content().value<PListReader>();
if (reader.isValid()) {
    auto dict = reader.parseDictionary();
    qDebug() << "UserName =" << dict.value("UserName").toString();
} else {
    qWarning() << "Failed to recognize the XML plist header.";
}
```

---

## Notes

- **Deferred Parsing**:  
  The `PListReader` constructor only performs a quick header/magic‐bytes check (via `maybePList()`). It does _not_ parse the full plist structure. Always call `reader.isValid()` before any deep parsing calls (e.g., `parseDictionary()`, `parseArray()`, etc.).

- **QVariant Compatibility**:  
  To store `PListReader` in a `QVariant`, ensure you have declared it as a Qt metatype:

  ```cpp
  Q_DECLARE_METATYPE(PListReader)
  ```

  and registered it (once) before use, for example in `main()`:

  ```cpp
  qRegisterMetaType<PListReader>("PListReader");
  ```

- **Thread Safety**:  
  Neither `createNodeFromData()` nor the resulting `PListReader` is inherently thread‑safe. If you plan to share the node or reader across threads, apply your own synchronization.

- **Performance**:  
  By deferring full plist parsing, you avoid unnecessary work when only header validation or metadata inspection is required.

- **No Exceptions**:  
  This method and the `PListReader` constructor do not throw. Invalid data simply yields an “invalid” reader state.

---

> **See Also**  
> - [`PListReader`](#) – Lightweight wrapper for raw plist data  
> - `PListReader::isValid()` – Check if the data passed the header/magic‐bytes test  
> - `PListReader::parseDictionary()`, `PListReader::parseArray()`, `PListReader::parseValue()`  
> - [`ExtractorDocumentNode::setContent()`](#) / [`ExtractorDocumentNode::content()`](#)  
```

# searchSchemaOrgRecursive

```markdown
# `searchSchemaOrgRecursive`

## Overview
`searchSchemaOrgRecursive` traverses a nested JSON tree to collect all objects that represent Schema.org entities, identified by an `@type` property. The function operates recursively on both JSON objects and arrays, and accumulates every matching object into a provided result array. It is typically used when parsing rich metadata from JSON-LD or similar structured data embedded in web content.

## Parameters
| Name     | Type                         | Description |
|----------|------------------------------|-------------|
| `val`    | `const QJsonValue &`         | Root JSON value to search. It may be an object or array (including nested structures). Only objects or arrays are inspected for further traversal. |
| `result` | `QJsonArray &`                | Array that accumulates all Schema.org objects discovered. Each element added is the entire object that contains an `@type` property. The caller is responsible for providing and managing this array. |

## Returns
`void` — Results are returned indirectly by appending matching objects to the `result` parameter.

## Exceptions / Errors
- None. The function operates safely on `QJsonValue` types without throwing. However, malformed JSON structures that do not adhere to expected types simply result in no additions to `result`.

## Examples

### Example 1: Extracting top-level Schema.org entities
```cpp
QJsonDocument doc = QJsonDocument::fromJson(jsonString);
QJsonArray schemaObjects;
searchSchemaOrgRecursive(doc.object(), schemaObjects);

// `schemaObjects` now contains all objects with an @type property from the document.
```

### Example 2: Parsing nested arrays
```cpp
QJsonArray topArray = ...; // JSON array that contains nested Schema.org objects
QJsonArray foundEntities;
searchSchemaOrgRecursive(topArray, foundEntities);

// Nested objects are recursively searched; each object with @type is appended to foundEntities.
```

## Notes
- The function performs a depth-first traversal. When an object containing `@type` is found, its search branch is terminated early because the object itself is what the caller is interested in, not its nested children.
- It checks both objects and arrays, ensuring Schema.org data embedded at any level (including lists or mixed structures) is captured.
- The caller must initialize `result` before passing it and can reuse it to accumulate results from multiple invocations.
- No copy of the JSON structure is made; `QJsonValue` references are passed by reference, so ensure the source JSON outlives the search if references to the stored objects are needed later.
```

# expandNode

```markdown
# `PListDocumentProcessor::expandNode`

## Overview
`expandNode` inspects a property list-based document node, looks for Schema.org JSON-LD payloads buried inside, and normalizes the output into a JSON child node that downstream processors can easily consume. It first unwraps the node’s `PListReader` content, ensures the underlying structure is an object, and then attempts to harvest all Schema.org entities via `searchSchemaOrgRecursive`. If such entities are present, they are emitted as the child node payload; otherwise, the full keyed archive is preserved as-is. This allows the processor to surface structured metadata embedded in legacy plist formats as modern JSON nodes for further extraction.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `node` | `ExtractorDocumentNode &` | The document node that wraps a property list-based payload. `expandNode` reads from this node, inspects its retrieved `PListReader` data, and appends a JSON child node representing the expanded metadata. |
| `engine` | `const ExtractorEngine *` | Engine instance used to create new child nodes via `documentNodeFactory()`. This factory is required to convert the extracted JSON (either the full keyed archive or the filtered Schema.org array) into a standardized child node attached to `node`. |

## Returns
`void` — The function operates by modifying `node` in place and appending a child node when appropriate. No value is returned.

## Exceptions / Errors
- No exceptions are thrown. If the node’s content cannot be interpreted as a keyed archive object, the function exits early with no child appended.
- Any failure in `documentNodeFactory()->createNode` would typically be handled internally; this function assumes node creation succeeds.

## Examples

### Example 1: Preserving non-Schema.org plist content
```cpp
ExtractorDocumentNode node = ...; // contains keyed archive without Schema.org
PListDocumentProcessor processor;
processor.expandNode(node, engine);

// Node now has a single child containing the full keyed archive as application/json.
```

### Example 2: Prioritizing Schema.org JSON-LD fragments
```cpp
ExtractorDocumentNode node = ...; // contains keyed archive with JSON-LD schema objects
PListDocumentProcessor processor;
processor.expandNode(node, engine);

// Child node now contains an array of the Schema.org objects discovered via searchSchemaOrgRecursive.
```

## Notes
- `expandNode` depends on `PListReader::unpackKeyedArchive()` to get the underlying dictionary. If the result isn’t a JSON object, no expansion occurs.
- Schema.org discovery uses `searchSchemaOrgRecursive`. When `childData` is non-empty, only the filtered array is emitted; otherwise, the whole archive is serialized.
- The child node is always created with the MIME type `application/json`, reflecting the conversion from plist to JSON representation.
- This method does not mutate the original plist content; it only appends a new child while leaving the parent node intact.
```