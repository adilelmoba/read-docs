# canHandleData

```markdown
# `canHandleData`

## Overview
`JsonLdDocumentProcessor::canHandleData` determines whether a given payload or filename likely represents a JSON or JSON-LD document. It makes this decision by inspecting the encoded data’s initial characters (after ignoring leading whitespace) and by checking if the provided filename ends with `.json` or `.jsonld`, in a case-insensitive manner.

## Parameters

| Name          | Type                     | Description |
|---------------|--------------------------|-------------|
| `encodedData` | `const QByteArray&`      | The raw payload that should be inspected to decide if it resembles JSON. Leading whitespace is ignored before checking the first character. |
| `fileName`    | `QStringView`            | Optional filename associated with the data. Used to recognize JSON/JSON-LD files based on their extension, ignoring case. |

## Returns
- **Type:** `bool`
- **Description:** Returns `true` if the data or filename indicates JSON/JSON-LD content; otherwise returns `false`.

## Exceptions/Errors
This function does not throw exceptions. It performs lightweight, deterministic checks and relies on QString and QByteArray operations that do not raise in this context.

## Examples

```cpp
// Example 1: Detecting JSON from data payload
QByteArray payload = R"(
  {
    "name": "Example"
  }
)";
bool result = processor.canHandleData(payload, {});
// result == true because payload starts with '{'
```

```cpp
// Example 2: Detecting JSON-LD based on file name only
QByteArray emptyPayload;
QStringView fileName = QStringLiteral("context.JSONLD");
bool result = processor.canHandleData(emptyPayload, fileName);
// result == true because filename ends with ".jsonld" (case-insensitive)
```

## Notes
- The implementation relies on `StringUtil::startsWithIgnoreSpace` to safely skip leading whitespace in the data before checking the first character.
- Filename checks use `QLatin1StringView` when comparing extensions to avoid unnecessary allocations and support case-insensitive matching via `Qt::CaseInsensitive`.
- The function is intentionally lightweight and does not parse the data; it only performs heuristic checks suitable for pre-filtering documents before deeper inspection.
```

# createNodeFromData

```markdown
# `createNodeFromData`

## Overview
`createNodeFromData` is a helper method used within `JsonLdDocumentProcessor` to parse JSON content from raw bytes, normalize it into an array of JSON objects, and wrap it within an `ExtractorDocumentNode`. It can handle both JSON objects and arrays, ensuring the resulting node always contains a predictable structure suitable for downstream processing.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `encodedData` | `const QByteArray &` | Byte sequence containing the serialized JSON-LD document to be processed. This data is parsed using Qt’s JSON facilities. |

## Returns
**Type**: `ExtractorDocumentNode`  
Returns an `ExtractorDocumentNode` populated with the parsed JSON array:
- If the input is a JSON object: that object is added as a single element array.
- If the input is a JSON array: the array is used directly.
- Otherwise (invalid JSON or unexpected root node): returns a default-constructed (empty) `ExtractorDocumentNode`.

## Exceptions/Errors
- If the JSON parsing fails (e.g., due to malformed JSON), the function logs the error message and offset via `qCDebug` using the `Log` category and returns an empty node.
- Non-object and non-array JSON roots (such as numbers, strings, or `null`) cause the function to return an empty node without logging.

## Examples

### Example 1: Parsing a JSON object
```cpp
QByteArray rawData = R"({
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Alice"
})";
ExtractorDocumentNode node = processor.createNodeFromData(rawData);
// The node now contains a single-element array with the Person object.
```

### Example 2: Parsing a JSON array
```cpp
QByteArray rawData = R"([
    {
        "@type": "Person",
        "name": "Bob"
    },
    {
        "@type": "Person",
        "name": "Carol"
    }
])";
ExtractorDocumentNode node = processor.createNodeFromData(rawData);
// The node now contains both Person objects as array entries.
```

## Notes
- The method relies on `QJsonDocument::fromJson` for JSON parsing; any Qt-supported JSON formatting is accepted.
- Logging is performed via `qCDebug(Log)` to capture parse errors while avoiding exceptions.
- The returned `ExtractorDocumentNode` is always initialized, even when parsing fails, allowing clients to safely check for emptiness.
- This function does not modify the incoming `encodedData`; it only reads and interprets it.

# preExtract

# `JsonLdDocumentProcessor::preExtract`

```cpp
void JsonLdDocumentProcessor::preExtract(ExtractorDocumentNode &node,
                                         [[maybe_unused]] const ExtractorEngine *engine) const;
```

---

## Overview

The `preExtract` method is part of the JSON‑LD document processing pipeline. It is invoked before the main extraction phase to **pass through** any JSON array data found in the document node. By calling `node.addResult(...)`, it makes the raw `QJsonArray` available as an extraction result, so that downstream components or post‑processing logic can further interpret or transform the JSON‑LD payload.

---

## Parameters

| Name     | Type                              | Description                                                                                                                                          |
|:---------|:----------------------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `node`   | `ExtractorDocumentNode &`         | Reference to the document node wrapper. This object holds the content (expected to be a `QJsonArray`) and accumulates extraction results via `addResult()`. |
| `engine` | `const ExtractorEngine *` _(unused)_ | Pointer to the extraction engine instance invoking this processor. Currently unused (annotated with `[[maybe_unused]]`), but provided for future engine‑specific logic. |

---

## Returns

```cpp
void
```

This method does **not** return a value. Instead, it side‑effects the supplied `node` by adding the JSON array content as one of its results.

---

## Exceptions / Errors

- **No exceptions are thrown** directly by `preExtract`.
- If the stored content in `node` is not convertible to a `QJsonArray`, `node.content<QJsonArray>()` will yield an empty `QJsonArray`. There is no explicit error handling in this method.

---

## Examples

### Example 1: Basic invocation in a processing pipeline

```cpp
#include <QJsonArray>
#include "JsonLdDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "ExtractorEngine.h"

// Assume `engine` and `docNode` are already instantiated and populated.
ExtractorEngine* engine = /* ... */;
ExtractorDocumentNode docNode;

// The document node was earlier loaded with JSON-LD payload (as a QJsonArray)
docNode.setContent(QJsonArray{ QJsonObject{{"key","value"}}, QJsonObject{{"foo","bar"}} });

// Create and invoke the JSON-LD pre‑extractor
JsonLdDocumentProcessor processor;
processor.preExtract(docNode, engine);

// Retrieve the pass‑through result
QList<QVariant> results = docNode.results();
for (const QVariant &r : results) {
    QJsonArray arr = r.value<QJsonArray>();
    qDebug() << "JSON-LD Array element count:" << arr.size();
}
```

### Example 2: Subclassing and extending `preExtract`

```cpp
#include "JsonLdDocumentProcessor.h"

class MyJsonLdProcessor : public JsonLdDocumentProcessor {
public:
    void preExtract(ExtractorDocumentNode &node, const ExtractorEngine *engine) const override {
        // First, preserve the raw JSON-LD array for post‑processing
        JsonLdDocumentProcessor::preExtract(node, engine);

        // Additional custom logic: log the raw JSON-LD for auditing
        QJsonArray raw = node.content<QJsonArray>();
        qDebug() << "[MyJsonLdProcessor] Raw JSON-LD:" << raw;

        // Potentially add a transformed version of the JSON as well
        QJsonArray filtered;
        for (auto v : raw) {
            if (v.toObject().contains("extra"))
                filtered.append(v);
        }
        node.addResult(filtered);
    }
};
```

---

## Notes

- **Pass‑through design**: The method does _not_ alter or interpret the JSON array. It simply appends it to the node’s result list so that specialized post‑processors can run on it.
- **Engine parameter**: The `engine` argument is marked `[[maybe_unused]]` because no engine-specific operations are currently performed. It is kept in the signature for future extensions where engine context may be required.
- **Content conversion**: Internally, `node.content<QJsonArray>()` attempts to cast or convert the underlying data to a `QJsonArray`. If the conversion is not possible, an empty array is returned.
- **Thread safety**: This method is `const` and makes no modifications to the processor’s internal state. Thread safety depends on the thread-safety guarantees of `ExtractorDocumentNode`.