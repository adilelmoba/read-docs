# idForContent

```markdown
# `DocumentUtil::idForContent`

---

## Overview

`DocumentUtil::idForContent` computes a unique, deterministic identifier for an arbitrary blob of data by applying the SHA‑256 cryptographic hash function and returning its hexadecimal representation. This is particularly useful for content-based deduplication, caching, or generating reproducible file/document IDs.

---

## Function Signature

```cpp
// In DocumentUtil.h
static QString idForContent(const QByteArray &data);
```

---

## Parameters

| Name   | Type                  | Description                                                                                  |
|--------|-----------------------|----------------------------------------------------------------------------------------------|
| `data` | `const QByteArray &`  | Raw binary payload whose SHA‑256 fingerprint will be computed. Can represent text, files, images, etc. |

---

## Returns

| Type       | Description                                                                                                                                   |
|------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| `QString`  | A 64‑character lowercase hexadecimal string corresponding to the SHA‑256 hash of the input data.                                              |

---

## Exceptions / Errors

- **No exceptions thrown** by this function itself.
- Under the hood, `QCryptographicHash` may fail if the system is out of memory, but it does not emit C++ exceptions.  
- If you feed extremely large payloads into `QByteArray`, you may run into memory limitations or fragmentation at the Qt or OS level.

---

## Examples

### 1. Hashing a Simple Text Payload

```cpp
#include <QByteArray>
#include <QString>
#include <QDebug>

// ...

QByteArray text = "Hello, Qt world!";
QString id = DocumentUtil::idForContent(text);
qDebug() << "Content ID for text:" << id;

// Example output:
// Content ID for text: "a591a6d40bf420404a011733cfb7b190d62c65bf0abea8b1f872e0e4e0b7e9e1"
```

### 2. Generating an ID for a File’s Contents

```cpp
#include <QFile>
#include <QDebug>
#include <QByteArray>
#include <QString>

// ...

QFile file("/path/to/my/document.pdf");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Failed to open file for reading.";
} else {
    QByteArray fileData = file.readAll();
    QString fileId = DocumentUtil::idForContent(fileData);
    qDebug() << "Document ID (SHA-256 hex):" << fileId;
    file.close();
}
```

---

## Notes

1. **Algorithm**  
   Internally, this method uses `QCryptographicHash::Sha256`. SHA‑256 produces a 32‑byte (256‑bit) digest, then `.result().toHex()` converts that digest to a 64‑character hex string.

2. **Hex Case**  
   The hex string is lowercase (e.g. `abcdef0123…`). If uppercase is desired, apply `QString::toUpper()` on the result.

3. **Empty Input**  
   Calling `idForContent(QByteArray{})` returns the SHA‑256 of an empty byte array:
   ```
   e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
   ```

4. **Performance & Memory**  
   - Be mindful of memory usage for very large payloads—reading the entire content into a `QByteArray` at once may not be ideal.  
   - For streaming or chunked processing, consider using `QCryptographicHash` incrementally:
     ```cpp
     QCryptographicHash hash(QCryptographicHash::Sha256);
     while (!device.atEnd()) {
         QByteArray chunk = device.read(8192);
         hash.addData(chunk);
     }
     QString id = QString::fromLatin1(hash.result().toHex());
     ```

5. **Collision Resistance**  
   While SHA‑256 is considered cryptographically secure against collisions for practical purposes, no hash function can guarantee absolute uniqueness. Use additional checks if you need 100% collision-proof identifiers.

---
```

# hash

# `hash`

```cpp
QCryptographicHash hash();
```

---

## Overview

The `hash()` function is a simple factory that constructs and returns a `QCryptographicHash` object pre‑configured to use the SHA‑256 algorithm. By centralizing the creation of SHA‑256 hashers, this helper avoids repetitive boilerplate and ensures consistency across your codebase.

---

## Parameters

This function does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type          | Description                                                     |
|----------------------|-----------------------------------------------------------------|
| `QCryptographicHash` | A ready-to-use hasher object configured with the SHA‑256 algorithm. |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- The `QCryptographicHash` constructor with a built‑in, supported algorithm (like `QCryptographicHash::Sha256`) is guaranteed to succeed in Qt. There are no runtime error conditions to handle here.

---

## Examples

### Example 1: Hashing a simple UTF-8 string

```cpp
#include <QCryptographicHash>
#include <QDebug>

int main()
{
    // Obtain a SHA‑256 hasher
    QCryptographicHash sha256 = hash();

    // Feed data (the ASCII/UTF-8 bytes of the string)
    sha256.addData("Hello, World!");

    // Finalize and retrieve the result as raw bytes
    QByteArray digest = sha256.result();

    // Convert to hexadecimal for display
    qDebug() << "SHA-256 Hash of \"Hello, World!\":"
             << digest.toHex();
    return 0;
}
```

### Example 2: Incremental hashing of a large file

```cpp
#include <QFile>
#include <QCryptographicHash>
#include <QDebug>

QByteArray fileSha256(const QString &filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open file for hashing:" << filePath;
        // Returns hash of empty data in case of failure
        return QByteArray();
    }

    // Create a SHA‑256 hasher
    QCryptographicHash sha256 = hash();

    // Read the file in 4 KB chunks to avoid high memory usage
    while (!file.atEnd()) {
        sha256.addData(file.read(4096));
    }

    return sha256.result().toHex();  // Return hex‑encoded digest
}

int main()
{
    QByteArray digest = fileSha256(":/resources/large_blob.bin");
    qDebug() << "File SHA-256:" << digest;
    return 0;
}
```

---

## Notes

- **Incremental vs. One‑Shot Hashing**  
  - Use `addData()` for streaming or large inputs.  
  - For small or single‐buffer data, you can also use the static convenience:
    ```cpp
    QByteArray oneShot = QCryptographicHash::hash(myByteArray, QCryptographicHash::Sha256);
    ```
- **Finalization**  
  - Calling `result()` finalizes the computation. Subsequent calls to `result()` return the same digest. To compute a new hash, call `hash()` again to obtain a fresh hasher.
- **Thread Safety**  
  - Distinct `QCryptographicHash` instances may be used on different threads without additional synchronization. Do **not** share one instance across threads.
- **Security Considerations**  
  - SHA‑256 is collision‑resistant and widely accepted. For password storage or high‑work‑factor use cases (e.g., key stretching), consider specialized algorithms like PBKDF2, bcrypt, or Argon2.
- **Supported Algorithms**  
  - `QCryptographicHash` also supports MD4, MD5, SHA‑1, SHA‑224, SHA‑384, SHA‑512, etc. This helper is specialized for SHA‑256 to enforce uniformity.

---

## Implementation

The entire implementation is a one‑liner:

```cpp
    QCryptographicHash hash(QCryptographicHash::Sha256);
```

Under the hood, you can imagine it as:

```cpp
QCryptographicHash hash()
{
    // Instantiate and return a SHA‑256 hasher
    return QCryptographicHash(QCryptographicHash::Sha256);
}
```

---

*End of documentation for `hash`.*


# idForPkPass

# `idForPkPass`

## Overview
`idForPkPass` constructs a unique identifier URL for a PKPass (Passbook/Wallet) file based on the provided pass type identifier and serial number. The function uses the `pkpass` URI scheme to ensure compatibility with wallet-handling APIs that expect this format.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `passTypeIdentifier` | `QString` | The pass type identifier, typically a reverse-DNS string that uniquely identifies the pass. This value becomes the host component of the generated URI. |
| `serialNumber` | `QString` | The serial number of the pass. This value becomes the path component of the URI, representing the specific instance of the pass. |

## Returns
**Type:** `QString`

Returns the constructed `pkpass` URI, combining the provided `passTypeIdentifier` as host and `serialNumber` as the path, e.g., `pkpass://com.example.pass/12345`.

## Exceptions / Errors
- The function does not throw explicit exceptions.
- Invalid or malformed input strings may lead to improperly formed URIs. In particular, characters that are not allowed in URL hosts or paths could lead to unexpected results.
- Callers should ensure that `passTypeIdentifier` is a valid host string (typically lowercase letters, digits, and dots) and that `serialNumber` does not contain characters requiring special encoding unless percent-encoded beforehand.

## Examples
```cpp
// Example 1: Standard pass identifier and serial number
QString url1 = DocumentUtil::idForPkPass("pass.com.example.loyalty", "ABC12345");
// url1 == "pkpass://pass.com.example.loyalty/ABC12345"
```

```cpp
// Example 2: Serial number with hyphens
QString url2 = DocumentUtil::idForPkPass("pass.com.example.boarding", "FL-98765");
// url2 == "pkpass://pass.com.example.boarding/FL-98765"
```

## Notes
- The function internally uses `QUrl`, setting the scheme to `pkpass`, the host to the `passTypeIdentifier`, and the path to `"/" + serialNumber`.
- `QUrl` automatically applies necessary escaping for the path component, but callers should still avoid characters in `passTypeIdentifier` that are invalid for hostnames. If needed, the input should be sanitized before calling this utility.
- The resulting string is suitable for deep linking into Wallet-related features that recognize the `pkpass` URI scheme.

# addDocumentId

# `addDocumentId`

Adds a new document identifier to the metadata of a `QVariant` object if it isn’t already present and the identifier string is non-empty.

---

## Overview

`DocumentUtil::addDocumentId` manages a list of document IDs stored inside a `QVariant` object (e.g., a document metadata map or wrapper). It retrieves the current list of IDs, checks for duplicates and emptiness, and appends the new ID when appropriate. This utility helps maintain a unique collection of document identifiers on any QVariant-based container.

---

## Function Signature

```cpp
bool DocumentUtil::addDocumentId(QVariant &obj, const QString &id);
```

---

## Parameters

| Name | Type           | Description                                                                                   |
|:----:|:--------------:|:----------------------------------------------------------------------------------------------|
| obj  | `QVariant &`   | Reference to the QVariant object which holds (or will hold) the list of document IDs.         |
| id   | `const QString &` | The document identifier to add. Must be non-empty and not already present in the list.     |

---

## Return Value

| Type  | Description                                                                                             |
|:-----:|:--------------------------------------------------------------------------------------------------------|
| bool  | **`true`** if the identifier was successfully added to the object’s document ID list.<br>**`false`** if the ID was empty or already existed in the list (no change made). |

---

## Errors & Exceptions

- This function **does not throw** exceptions.
- If `id` is an empty string or already exists in the list, the function simply returns `false` without modifying `obj`.

---

## Usage Examples

### Example 1: Adding a New ID

```cpp
#include <QVariant>
#include <QString>
#include <QDebug>

// Assume these functions are implemented somewhere in DocumentUtil:
// QList<QString> documentIds(const QVariant&);
// void setDocumentIds(QVariant&, const QList<QString>&);

int main()
{
    QVariant document;     // Suppose this QVariant wraps a map of metadata
    QString newId = "12345-ABC";

    bool added = DocumentUtil::addDocumentId(document, newId);
    if (added) {
        qDebug() << "Document ID added successfully.";
    } else {
        qDebug() << "Failed to add Document ID (duplicate or empty).";
    }

    return 0;
}
```

### Example 2: Attempting to Add a Duplicate ID

```cpp
QVariant document;
QString id = "XYZ-789";

// First addition should succeed
DocumentUtil::addDocumentId(document, id);  // returns true

// Second addition of the same ID will fail
bool addedAgain = DocumentUtil::addDocumentId(document, id);
qDebug() << "Second add attempt:" << (addedAgain ? "Success" : "Failure (duplicate)");
// Output: "Second add attempt: Failure (duplicate)"
```

### Example 3: Handling an Empty Identifier

```cpp
QVariant document;
QString emptyId;  // empty QString

bool result = DocumentUtil::addDocumentId(document, emptyId);
Q_ASSERT(!result);  // must be false, empty IDs are not allowed
```

---

## Notes

- **Idempotency**: Calling `addDocumentId` repeatedly with the same non-empty `id` will only modify `obj` once; subsequent calls return `false`.
- **Underlying Storage**: This function relies on two helper methods (not shown here):
  - `documentIds(const QVariant &obj)` → returns a `QList<QString>` of existing IDs.
  - `setDocumentIds(QVariant &obj, const QList<QString> &ids)` → writes the updated list back into the object.
- **Thread Safety**: If multiple threads may modify the same `QVariant` instance, external synchronization is required.
- **Copy-overwrite**: The list of IDs is copied out (`auto l = documentIds(obj)`), modified, then written back, so the original list isn’t modified in place.
- **No Side Effects on Failure**: If the ID is empty or a duplicate, the object `obj` remains unchanged.

---

*End of documentation.*

# removeDocumentId

# `removeDocumentId`

Removes a specific document identifier from the metadata stored in a `QVariant` object. If the identifier is found and successfully removed, the function updates the object’s internal list of document IDs and returns `true`; otherwise, it leaves the object unmodified and returns `false`.

---

## Synopsis

```cpp
bool DocumentUtil::removeDocumentId(QVariant &obj, const QString &id);
```

---

## Overview

`removeDocumentId` is a utility method in the `DocumentUtil` namespace/class designed to manage a collection of document identifiers associated with a generic `QVariant`. Internally, it:

1. Retrieves the current list of document IDs from `obj`.
2. Checks if the target ID exists.
3. Removes **all** occurrences of the target ID if found.
4. Writes the updated list back into `obj`.
5. Returns a boolean indicating whether any removal took place.

This method is useful when you need to ensure a particular document ID is no longer part of an object’s metadata.

---

## Parameters

| Name      | Type           | Description                                                                                      |
|:----------|:---------------|:-------------------------------------------------------------------------------------------------|
| `obj`     | `QVariant &`   | A reference to a `QVariant` that holds or represents an object containing a list of document IDs.|
| `id`      | `const QString &` | The document identifier (string) to remove from `obj`.                                         |

---

## Returns

| Type    | Description                                                                                          |
|:--------|:-----------------------------------------------------------------------------------------------------|
| `bool`  | `true` if **at least one** occurrence of `id` was found and removed; `false` if `id` was not present.|

---

## Exceptions / Error Handling

- **No exceptions** are thrown by this function itself.
- Underlying helper calls (`documentIds(obj)` and `setDocumentIds(obj, l)`) are assumed safe for the supported `QVariant` types.  
- If `obj` does not hold a structure recognized by `documentIds()`, the call will typically yield an empty list and return `false`.

---

## Examples

### Example 1: Removing an ID from a JSON-like QVariant

```cpp
#include <QJsonObject>
#include <QJsonArray>
#include <QVariant>
#include <QString>
#include "DocumentUtil.h"

int main() {
    // Construct a JSON-like QVariant holding an object with documentIds
    QJsonObject jsonObj;
    jsonObj["documentIds"] = QJsonArray{ "docA", "docB", "docC", "docB" };
    QVariant variantObj = jsonObj.toVariant();

    // Remove all occurrences of "docB"
    bool removed = DocumentUtil::removeDocumentId(variantObj, "docB");

    // Verify result
    if (removed) {
        // variantObj now has documentIds: ["docA", "docC"]
        qDebug() << "Removed docB successfully.";
    } else {
        qDebug() << "docB not found.";
    }

    return 0;
}
```

### Example 2: Cleaning up an object model in a Qt application

```cpp
#include <QVariantMap>
#include <QStringList>
#include <QVariant>
#include "DocumentUtil.h"

void cleanupDocument(QVariantMap &record) {
    QVariant variantRecord = record;

    // Suppose record["documentIds"] was set earlier using setDocumentIds()
    QString targetId = "REPORT_2022";

    // Attempt removal
    if (DocumentUtil::removeDocumentId(variantRecord, targetId)) {
        // Push the updated list of IDs back into our original map
        record = variantRecord.toMap();
        qDebug() << "Removed" << targetId << "from record.";
    } else {
        qDebug() << targetId << "was not present in record.";
    }
}
```

---

## Notes

1. **All occurrences are removed.** If the same ID appears multiple times, every instance is stripped out.
2. **In-place modification.** Because `obj` is passed by reference, the caller’s `QVariant` is updated directly.
3. **Helper functions required.**  
   - `documentIds(const QVariant &)` must return a `QStringList` (or equivalent) of IDs.  
   - `setDocumentIds(QVariant &, const QStringList &)` must write the updated list back into the object.  
4. **No validation on `id`.** An empty or invalid string simply results in a `false` return if not found, with no side effects.
5. **Thread safety.** This function is not thread-safe if multiple threads modify the same `QVariant` simultaneously. Synchronize externally if needed.
6. **Performance.** Removal uses `QStringList::removeAll`, which scans the entire list. For very large lists, consider alternative data structures if performance becomes critical.

---

*End of documentation.*

# documentIds

# `DocumentUtil::documentIds`

## Overview

`documentIds` is a utility function in the `DocumentUtil` class that extracts the `"subjectOf"` property from a JSON-LD object and returns it as a list of values. Under the hood, it leverages `JsonLdDocument::readProperty` to read the property and then converts the result into a `QVariantList`. This is useful when you need to retrieve all identifiers (or related items) declared under the `"subjectOf"` key in a JSON-LD document.

---

## Function Signature

```cpp
QVariantList DocumentUtil::documentIds(const QVariant &obj);
```

---

## Parameters

| Name | Type               | Description                                                                                 |
| ---- | ------------------ | ------------------------------------------------------------------------------------------- |
| obj  | `const QVariant&`  | A Qt variant representing a JSON-LD document (or fragment). The JSON-LD object must hold a property named `"subjectOf"`. |

---

## Returns

| Type             | Description                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `QVariantList`   | A list of values found under the `"subjectOf"` property. If the property is missing, not set, or not an array, an empty `QVariantList` is returned. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by this function itself.
- If `JsonLdDocument::readProperty(obj, "subjectOf")` fails to find the property or the data is not an array, it will yield an empty or invalid `QVariant`. Converting this to a list (`.toList()`) results in an empty `QVariantList`.
- Ensure that `obj` is a valid JSON-LD representation; otherwise, you will always get an empty list.

---

## Examples

### Example 1: Basic Usage with an In-Memory JSON-LD Object

```cpp
#include <QVariant>
#include <QVariantList>
#include <QJsonObject>
#include <QJsonArray>
#include "DocumentUtil.h"
#include "JsonLdDocument.h"

int main() {
    // Construct a simple JSON-LD object with a "subjectOf" array
    QJsonObject json;
    json["@context"] = "https://schema.org/";
    json["subjectOf"] = QJsonArray{ "doc1", "doc2", "doc3" };

    // Wrap it in a QVariant
    QVariant jsonVariant = json.toVariantMap();

    // Retrieve the document IDs
    QVariantList ids = DocumentUtil::documentIds(jsonVariant);

    // ids now contains: ["doc1", "doc2", "doc3"]
    for (const QVariant &id : ids) {
        qDebug() << id.toString();
    }

    return 0;
}
```

### Example 2: Reading from a JSON-LD File

```cpp
#include <QFile>
#include <QJsonDocument>
#include <QVariant>
#include <QVariantList>
#include "DocumentUtil.h"
#include "JsonLdDocument.h"

int main() {
    // Load a JSON-LD file from disk
    QFile file(":/data/sample.jsonld");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Unable to open JSON-LD file.";
        return -1;
    }

    // Parse into a QVariant
    QByteArray raw = file.readAll();
    QJsonDocument doc = QJsonDocument::fromJson(raw);
    QVariant jsonVariant = doc.toVariant();

    // Extract the subjectOf IDs
    QVariantList ids = DocumentUtil::documentIds(jsonVariant);

    // Process the list
    if (ids.isEmpty()) {
        qDebug() << "No subjectOf entries found.";
    } else {
        qDebug() << "Found subjectOf IDs:";
        for (const QVariant &id : ids) {
            qDebug() << "  -" << id.toString();
        }
    }

    return 0;
}
```

---

## Notes

- **Implementation Detail**: This function is a one-liner wrapper around `JsonLdDocument::readProperty(obj, "subjectOf")`. It simply returns the property’s value as a `QVariantList`.
- **Performance**: Because it always performs a property lookup and a conversion to a list, avoid calling it in tight loops for very large documents unless necessary.
- **Extensibility**: If your JSON-LD structure uses a different property name for linking to documents, you may adapt or overload this utility method accordingly.
- **Thread Safety**: The function itself is thread-safe assuming the underlying JSON-LD object (`obj`) is not being modified concurrently from another thread.

---

*End of documentation for `DocumentUtil::documentIds`.*


# setDocumentIds

# `DocumentUtil::setDocumentIds`

---

## Overview

The `setDocumentIds` function attaches one or more document identifiers to a JSON-LD document represented by a `QVariant`. Internally, it writes the property `"subjectOf"` with the provided list of document IDs using `JsonLdDocument::writeProperty`. This helper simplifies the process of adding metadata about related document(s) to an existing JSON-LD structure.

---

## Function Signature

```cpp
void DocumentUtil::setDocumentIds(QVariant &obj, const QVariantList &docIds);
```

---

## Parameters

| Name     | Type                 | Description                                                                                   |
|:---------|:---------------------|:----------------------------------------------------------------------------------------------|
| `obj`    | `QVariant &`         | A reference to a `QVariant` holding the JSON-LD document (typically a `QVariantMap`/`QJsonObject`).<br>After the call, this object will include (or replace) the `"subjectOf"` property. |
| `docIds` | `const QVariantList` | A list of document identifiers to associate with the JSON-LD document.<br>Each entry in the list is typically a `QString`, but can be any type valid for JSON-LD values (e.g., a map/object, URI node, etc.). |

---

## Returns

```cpp
void
```

This function does **not** return a value. The `obj` parameter is modified in place.

---

## Exceptions / Errors

`setDocumentIds` itself does not explicitly throw exceptions, but the underlying call to `JsonLdDocument::writeProperty` may raise exceptions (for example, in case of type mismatches or invalid JSON-LD structures). Typical exceptions include:

- **`std::invalid_argument`**  
  Thrown if `obj` is not a valid JSON-LD object or if `docIds` contains unsupported types.
- **`std::runtime_error`**  
  Thrown for generic write failures, such as internal consistency checks or write permissions.

> **Best Practice:**  
> Wrap calls in try/catch blocks if your application must remain robust in face of malformed input:
> ```cpp
> try {
>     DocumentUtil::setDocumentIds(docVariant, idList);
> } catch (const std::exception &ex) {
>     qWarning() << "Failed to set document IDs:" << ex.what();
> }
> ```

---

## Examples

### Example 1: Attaching a Single Document ID

```cpp
#include <QVariant>
#include <QVariantList>
#include "DocumentUtil.h"

// Prepare an empty JSON-LD document container
QVariantMap jsonLdDoc;
QVariant docVariant = QVariant::fromValue(jsonLdDoc);

// Define a single document identifier
QVariantList idList;
idList << QVariant("urn:uuid:123e4567-e89b-12d3-a456-426614174000");

// Attach the document ID under "subjectOf"
DocumentUtil::setDocumentIds(docVariant, idList);

// Resulting structure (as QJsonObject for illustration):
// {
//   "subjectOf": ["urn:uuid:123e4567-e89b-12d3-a456-426614174000"]
// }
```

### Example 2: Adding Multiple Complex IDs

```cpp
#include <QVariant>
#include <QVariantMap>
#include <QVariantList>
#include "DocumentUtil.h"

// Existing JSON-LD document
QVariantMap existingMap;
existingMap.insert("@context", QVariant("https://schema.org"));
existingMap.insert("@type", QVariant("Article"));
existingMap.insert("name", QVariant("Deep Dive into JSON-LD"));

QVariant docVariant = existingMap;

// Prepare multiple IDs, including an object node
QVariantList idList;
idList << QVariant("doc-001")
       << QVariant("http://example.com/docs/002");

// A more complex ID node with language-tagged label
QVariantMap complexIdNode;
complexIdNode.insert("@id", "http://example.org/docs/003");
complexIdNode.insert("rdfs:label", QVariant("Third Document"));
idList << QVariant(complexIdNode);

// Attach all IDs
DocumentUtil::setDocumentIds(docVariant, idList);

// The `docVariant` now includes a "subjectOf" array with mixed entries.
```

---

## Notes

- **Underlying Mechanism**  
  `setDocumentIds` is a convenience wrapper for:  
  ```cpp
  JsonLdDocument::writeProperty(obj, "subjectOf", docIds);
  ```
  It ensures that the `"subjectOf"` key is set (or overwritten) in the JSON-LD object referenced by `obj`.

- **QVariant / JSON-LD Mapping**  
  In Qt, `QVariantMap` and `QVariantList` seamlessly map to JSON objects and arrays, respectively. When serializing to a string or sending over the wire, ensure you convert the `QVariant` to `QJsonObject`/`QJsonDocument` or an equivalent JSON emitter.

- **Idempotency**  
  Calling `setDocumentIds` multiple times replaces the previous `"subjectOf"` value. If you wish to append rather than replace, retrieve the existing list via `JsonLdDocument::readProperty` (or similar) and merge lists before calling this function.

- **Type Safety**  
  Always validate or sanitize external input before adding to a JSON-LD document. Malformed or unexpected types in `docIds` may lead to runtime exceptions from the JSON-LD writer.

---

*End of Documentation*

# pkPassId

```markdown
# `DocumentUtil::pkPassId`

## Overview
`pkPassId` is a utility method that searches through document identifiers associated with the provided object and returns the first identifier that uses the `pkpass` URL scheme. This is useful when working with objects that may reference Apple Wallet pass files (PKPass) by URL and you need to extract the relevant identifier for further processing.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `obj` | `const QVariant &` | An object containing metadata about documents. The method internally uses `DocumentUtil::documentIds(obj)` to extract a list of document identifiers from this object. Each identifier is expected to be convertible to a `QString` that can be parsed into a `QUrl`. |

## Returns
| Type | Description |
| --- | --- |
| `QUrl` | Returns the first document identifier whose URL scheme is `pkpass`. If no such identifier exists, or if none of the document identifiers are string-convertible, an empty `QUrl` is returned. |

## Exceptions/Errors
- The method handles mismatched types gracefully by skipping any document identifier whose meta-type is not `QString`. No exceptions are thrown.
- If `DocumentUtil::documentIds(obj)` returns an empty list, the method will simply return an empty `QUrl`.

## Examples

### Example 1: Extracting a `pkpass` ID from a document object
```cpp
QVariant document = /* some document containing multiple IDs */;
QUrl passId = DocumentUtil::pkPassId(document);
if (!passId.isEmpty()) {
    qDebug() << "Found PKPass ID:" << passId.toString();
} else {
    qDebug() << "No PKPass identifier found.";
}
```

### Example 2: Using `pkPassId` to validate a pass URL before download
```cpp
QVariant docMetadata = /* metadata with document IDs */;
QUrl passUrl = DocumentUtil::pkPassId(docMetadata);
if (passUrl.isValid()) {
    downloadPkPass(passUrl);
} else {
    qWarning() << "Cannot download PKPass: identifier missing or invalid.";
}
```

## Notes
- The method relies on `DocumentUtil::documentIds(obj)` to retrieve a list of identifiers. Ensure that this helper returns a `QList<QVariant>` containing `QString` entries for PKPass URLs.
- The constant string literal `"pkpass"` is compared using Qt’s locale-aware literal `_L1`, ensuring efficient, compile-time QString creation.
- Since the method returns the first matching `pkpass` identifier, if multiple are present, only the first one encountered is returned.
- No additional validation is performed on the URL beyond its scheme; ensure any further validation is done by the caller if needed.
- The returned `QUrl` will be empty if no identifier with the `pkpass` scheme exists, so callers should always check `isEmpty()` or `isValid()` before usage.