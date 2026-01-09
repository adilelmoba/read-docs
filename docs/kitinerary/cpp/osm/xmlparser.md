# XmlParser

# `XmlParser` Constructor

## Overview

The `XmlParser` constructor initializes an XML parser instance that will populate the provided `DataSet` object with parsed XML content. It enforces a non-null pointer contract at construction time to ensure the parser always has a valid `DataSet` to work with.

```cpp
XmlParser::XmlParser(DataSet* dataSet);
```

---

## Syntax

```cpp
XmlParser::XmlParser(DataSet* dataSet)
    : m_dataSet(dataSet)
{
    assert(dataSet);
}
```

---

## Parameters

| Name      | Type       | Description                                                                                 |
|-----------|------------|---------------------------------------------------------------------------------------------|
| `dataSet` | `DataSet*` | Pointer to an existing `DataSet` instance that will receive the results of XML parsing.    |

---

## Return Value

This is a constructor; it does **not** return a value. Upon successful construction, you obtain a fully initialized `XmlParser` object.

---

## Errors / Exceptions

| Condition               | Behavior                                                                                   |
|-------------------------|---------------------------------------------------------------------------------------------|
| `dataSet == nullptr`    | Triggers an assertion failure (`assert(dataSet);`) in debug builds, aborting the program. In release builds, behavior is undefined. |

> **Note:** No C++ exceptions are thrown by this constructor. If you need to handle null pointers at runtime, wrap the constructor call with your own checks and throw an exception or handle the error gracefully.

---

## Examples

### 1. Basic Usage with a Heap‑Allocated `DataSet`

```cpp
#include "XmlParser.h"
#include "DataSet.h"

int main()
{
    // Allocate DataSet on the free store
    DataSet* ds = new DataSet();

    // Construct XmlParser with a non-null DataSet pointer
    XmlParser parser(ds);

    // Example parse call (assuming parse() is a member of XmlParser)
    parser.parse("example.xml");

    // Use ds->… to inspect parsed data…

    delete ds; // Caller remains responsible for cleanup
    return 0;
}
```

---

### 2. Stack‑Allocated `DataSet` and Safe Lifetime Management

```cpp
#include "XmlParser.h"
#include "DataSet.h"

void loadConfiguration(const std::string& filename)
{
    // Allocate DataSet on the stack
    DataSet configData;

    // XmlParser must not outlive configData
    XmlParser parser(&configData);

    // Perform the parsing operation
    parser.parseFile(filename);

    // configData now contains the parsed XML settings
    // No manual deletion required when going out of scope
}
```

---

### 3. Using Smart Pointers for Automatic Cleanup

```cpp
#include <memory>
#include "XmlParser.h"
#include "DataSet.h"

int main()
{
    // Use unique_ptr to manage DataSet lifetime automatically
    auto dataSetPtr = std::make_unique<DataSet>();

    // Pass raw pointer from smart pointer to XmlParser
    XmlParser parser(dataSetPtr.get());

    parser.parse("config.xml");

    // dataSetPtr is automatically destroyed when it goes out of scope
    return 0;
}
```

---

## Notes

- **Ownership Semantics:**  
  The constructor does *not* take ownership of the `DataSet` pointer. You remain responsible for creating and destroying the `DataSet` object.
  
- **Pointer Validity:**  
  Ensure the `DataSet` instance remains alive and valid for the entire lifetime of the `XmlParser` object.

- **Debug vs. Release Builds:**  
  The `assert(dataSet);` check is active only in debug builds. In release builds, passing `nullptr` leads to undefined behavior. If null pointers are a possibility at runtime, consider adding explicit validation and error handling before calling the constructor.

- **Thread Safety:**  
  Construction itself is not thread-safe if multiple threads attempt to instantiate `XmlParser` with the same `DataSet` pointer concurrently. Guard against data races using your synchronization primitives or by providing separate `DataSet` instances per thread.

- **Extensibility:**  
  You can extend `XmlParser` to accept other data sinks (e.g., callbacks or streams) by overloading constructors or adding factory methods while following similar non-null pointer checks.


# parse

# `XmlParser::parse`

## Overview
`XmlParser::parse` drives the XML parsing workflow for OpenStreetMap-style data (or other XML documents containing `node`, `way`, `relation`, and `remark` elements). It reads tokens from the provided `QIODevice`, dispatches each recognized top-level element to the appropriate handler (`parseNode`, `parseWay`, `parseRelation`), and captures any `remark` text as an error condition. The method leverages `QXmlStreamReader` to efficiently stream through the XML without loading the entire document into memory.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `io` | `QIODevice *` | Device (e.g., `QFile`, `QBuffer`, `QNetworkReply`) providing read access to the XML stream. Must remain valid for the duration of the call. Ownership is **not** transferred to `XmlParser`; the caller retains responsibility for managing the device’s lifecycle. |

## Returns
| Type | Description |
| ---- | ----------- |
| `void` | The method does not return a value. Results of parsing are conveyed through side effects (e.g., invoking `parseNode`, storing parsed data internally, or setting `m_error`). |

## Exceptions / Errors
- **XML parsing errors**: If `QXmlStreamReader` encounters malformed XML, the reader’s `hasError()` becomes `true`. Callers should inspect `reader.error()` and `reader.errorString()` after parsing to diagnose issues.
- **`remark` elements**: When the parser encounters a `<remark>` element, it reads the element’s text into `m_error` and immediately stops further parsing (`return`). This is treated as a terminal error flag for the parser.
- **Invalid or empty device**: If `io` is null, closed, or cannot be read, the reader will report errors when attempting to read tokens.

## Examples

### Example 1: Parsing a File from Disk
```cpp
QFile file(QStringLiteral("data.osm"));
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Failed to open file:" << file.errorString();
    return;
}

XmlParser parser;
parser.parse(&file);

if (!parser.error().isEmpty()) {
    qWarning() << "Parsing error:" << parser.error();
}
```
*This example opens an OSM XML file on disk and passes it to `XmlParser::parse`. Any remark or parsing error will be accessible via `parser.error()` (assuming such a getter exists).*

### Example 2: Parsing In-Memory XML Data
```cpp
const QByteArray xmlData = R"(
<osm>
  <node id="1" lat="0" lon="0" />
  <way id="10">
    <nd ref="1" />
  </way>
  <relation id="100">
    <member type="node" ref="1" role=""/>
  </relation>
</osm>
)";

QBuffer buffer(&xmlData);
buffer.open(QIODevice::ReadOnly);

XmlParser parser;
parser.parse(&buffer);
```
*This demonstrates parsing XML content held in-memory via `QBuffer`, useful for testing or handling network-loaded data.*

## Notes
- The parser treats only `StartElement` tokens; other token types (end elements, comments, text outside elements) are ignored.
- Each of the delegation methods (`parseNode`, `parseWay`, `parseRelation`) is expected to consume the rest of their respective element; callers should ensure these methods leave the reader positioned at the corresponding `EndElement`.
- The parser stops as soon as it encounters a `<remark>` element and records the text in `m_error`. Subsequent XML content is ignored, so no further parsing occurs.
- Clients should check the parser’s internal error state or inspect the underlying `QXmlStreamReader` after calling `parse` to detect I/O or XML format errors.
- The method assumes the XML document uses UTF-8 (the default for `QXmlStreamReader`) unless an explicit encoding declaration is provided.

# reader

```markdown
# `reader`

Constructs a streaming XML parser that reads from a `QIODevice`. This pull‑based parser allows you to traverse XML tokens (elements, attributes, text nodes, etc.) in a forward‑only, memory‑efficient manner.

---

## Overview

The `reader` call below instantiates a **QXmlStreamReader** object, binding it to an existing `QIODevice`. As the device (for example, a file, network reply, or any other `QIODevice` subclass) supplies data, the reader emits XML tokens which you can inspect, skip, or process on the fly. This is particularly useful for:

- Parsing very large XML files without loading the entire document into memory.
- Incremental/asynchronous parsing of XML data from network sockets or HTTP replies.
- Simple forward‑only traversal when you only need to read (not modify) the XML.

```cpp
QXmlStreamReader reader(io);
```

---

## Parameters

| Parameter | Type           | Description                                                    |
|:---------:|:--------------:|:---------------------------------------------------------------|
| `io`      | `QIODevice*`   | Pointer to an already‑opened `QIODevice` supplying the XML data. Must be opened in read mode (`QIODevice::ReadOnly`). |

---

## Returns

| Return Type           | Description                                                                                               |
|-----------------------|-----------------------------------------------------------------------------------------------------------|
| `QXmlStreamReader`    | A newly constructed XML stream reader object that is ready to read from the supplied `io`.               |

---

## Error Handling

`QXmlStreamReader` does **not** throw C++ exceptions by default. Instead, it reports errors via its own API:

| Method                          | Description                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------|
| `reader.hasError()`             | Returns `true` if a fatal parsing error has occurred.                                        |
| `reader.error()`                | Returns the `QXmlStreamReader::Error` enum value (e.g., `PrematureEndOfDocumentError`).       |
| `reader.errorString()`          | Returns a human‑readable description of the parse error.                                     |
| `reader.atEnd()`                | Returns `true` if the end of the XML document has been reached (even if no errors).           |

**Tip:** Always check `!reader.atEnd()` and `!reader.hasError()` in your parsing loop to ensure you detect incomplete documents and handle errors gracefully.

---

## Examples

### Example 1: Reading XML from a File

```cpp
#include <QFile>
#include <QXmlStreamReader>
#include <QDebug>

void parseXmlFile(const QString& filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open XML file:" << file.errorString();
        return;
    }

    // Create the XML stream reader bound to the file
    QXmlStreamReader reader(&file);

    // Iterate through the XML document
    while (!reader.atEnd() && !reader.hasError()) {
        QXmlStreamReader::TokenType token = reader.readNext();

        if (token == QXmlStreamReader::StartElement) {
            qDebug() << "Found element:" << reader.name().toString();
        }
    }

    if (reader.hasError()) {
        qWarning() << "XML parse error:" << reader.errorString();
    }

    file.close();
}
```

---

### Example 2: Parsing XML from an HTTP Reply

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QXmlStreamReader>
#include <QDebug>

void onHttpReplyFinished(QNetworkReply* reply)
{
    // Check for network errors first
    if (reply->error() != QNetworkReply::NoError) {
        qWarning() << "Network error:" << reply->errorString();
        reply->deleteLater();
        return;
    }

    // Bind the XML reader directly to the QNetworkReply (a QIODevice)
    QXmlStreamReader reader(reply);

    // Read only start elements and skip their contents
    while (!reader.atEnd() && !reader.hasError()) {
        if (reader.readNextStartElement()) {
            qDebug() << "Start tag:" << reader.name().toString();
            reader.skipCurrentElement();  // Jump over this element’s subtree
        }
    }

    if (reader.hasError()) {
        qWarning() << "XML parse error:" << reader.errorString();
    }

    reply->deleteLater();
}
```

---

## Notes & Considerations

- **Forward‑Only Parsing**  
  `QXmlStreamReader` supports only forward traversal. It does **not** build a DOM or allow random access to previously parsed parts of the document. For full DOM support, consider `QDomDocument`.

- **Memory Efficiency**  
  Ideal for large documents because it only retains the current token and minimal buffers.

- **Encoding Detection**  
  Automatically detects UTF‑8, UTF‑16 (big/little endian), and other encodings indicated by the XML declaration.

- **Thread Affinity**  
  As with most Qt I/O classes, the reader and its underlying `QIODevice` must be used in the thread where they were created (unless you explicitly move them to another thread).

- **Asynchronous/Non‑Blocking**  
  When paired with a `QNetworkReply` or `QTcpSocket`, you can parse incrementally in response to `readyRead()` signals, making it suitable for event‑driven parsing.

---
```

# parseNode

# `XmlParser::parseNode`

Parses a single `<node>` element from an XML stream (for example, an OpenStreetMap file), extracts its attributes (`id`, `lat`, `lon`), processes any nested `<tag>` elements, and appends the resulting `Node` object into the parser’s internal data set.

---

## Table of Contents

1. [Overview](#overview)  
2. [Syntax & Signature](#syntax--signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions & Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
    - [1. Basic Parsing Loop](#1-basic-parsing-loop)  
    - [2. Error Checking & Post‑Processing](#2-error-checking--post‑processing)  
7. [Notes & Implementation Details](#notes--implementation-details)  

---

## Overview

`parseNode` is a private helper method of `XmlParser` that:

- Reads the `id`, `lat`, and `lon` attributes of a `<node>` start element.
- Constructs a `Node` object with the extracted identifier and geographic `Coordinate`.
- Iterates over any nested `<tag>` child elements, delegating their parsing to `parseTag`.
- Skips over any other unknown or unsupported child elements.
- Inserts the fully built `Node` into the parser’s internal `DataSet`.

This method is typically invoked within a larger XML‑read loop that dispatches based on element names.

---

## Syntax & Signature

```cpp
// XmlParser.h
class XmlParser {
    // ...
private:
    void parseNode(QXmlStreamReader &reader);
    // ...
};
```

---

## Parameters

| Name     | Type                             | Description                                                                                     |
|----------|----------------------------------|-------------------------------------------------------------------------------------------------|
| `reader` | `QXmlStreamReader &`             | A reference to an initialized Qt XML stream reader. The reader **must** be positioned on a `<node>` start element before calling this function. |

---

## Return Value

**Type:** `void`

This function does not return a value. Instead, it appends the parsed `Node` to the parser’s internal data set (via `m_dataSet->addNode(std::move(node))`).

---

## Exceptions & Error Handling

- **Exceptions**: This method does **not** throw C++ exceptions by itself.
- **XML Errors**: All low‑level parsing errors (malformed XML, unexpected end of document, etc.) are captured in the `QXmlStreamReader` instance.  
  - After calling `parseNode`, you should inspect `reader.hasError()` or `reader.error()` to detect and handle any XML-specific issues.
- **Attribute Conversion**:
  - Missing or non‑numeric `id`, `lat`, or `lon` attributes default to `0` (via `toLongLong()` / `toDouble()`).

---

## Examples

### 1. Basic Parsing Loop

The following snippet demonstrates how `parseNode` might be used inside a loop that walks through an OSM XML document:

```cpp
#include <QFile>
#include <QXmlStreamReader>

void XmlParser::parseDocument(const QString &osmFilePath)
{
    QFile file(osmFilePath);
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        qWarning() << "Cannot open file" << osmFilePath;
        return;
    }

    QXmlStreamReader reader(&file);
    while (!reader.atEnd() && !reader.hasError()) {
        reader.readNext();
        if (reader.tokenType() != QXmlStreamReader::StartElement)
            continue;

        // Dispatch parsing based on element name
        if (reader.name() == QLatin1String("node")) {
            parseNode(reader);
        }
        // handle other elements: <way>, <relation>, etc.
    }

    if (reader.hasError()) {
        qCritical() << "XML parsing error:" << reader.errorString();
    }
}
```

### 2. Error Checking & Post‑Processing

This example shows checking for reader errors immediately after parsing each node and demonstrates how you might access the stored nodes:

```cpp
void XmlParser::loadNodes(const QString &filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly))
        throw std::runtime_error("Unable to open input XML file.");

    QXmlStreamReader reader(&file);
    while (!reader.atEnd()) {
        reader.readNext();
        if (reader.tokenType() == QXmlStreamReader::StartElement &&
            reader.name() == QLatin1String("node"))
        {
            parseNode(reader);

            if (reader.hasError()) {
                // Handle or log the error, then break or continue
                qWarning() << "Error parsing <node>:" << reader.errorString();
                break;
            }
        }
    }

    // Access parsed nodes from the data set
    const auto &nodes = m_dataSet->nodes();
    for (const auto &node : nodes) {
        qDebug() << "Parsed Node ID:" << node.id
                 << "Position:" << node.coordinate.toString();
    }
}
```

---

## Notes & Implementation Details

- **Attribute Access**:  
  Uses `reader.attributes().value(QLatin1StringView("id"))` for zero‑allocation, UTF‑8–aware lookup.
- **Coordinate Construction**:  
  Constructs a `Coordinate(lat, lon)` immediately after reading attributes.
- **Loop Termination**:  
  Continues reading until the matching `</node>` end element is encountered:
  ```cpp
  while (!reader.atEnd() && reader.readNext() != QXmlStreamReader::EndElement) { ... }
  ```
- **Tag Parsing**:  
  On encountering a `<tag>` start element, delegates to `parseTag(reader, node)`. All other child elements are skipped via `reader.skipCurrentElement()`.
- **Move Semantics**:  
  Uses `std::move(node)` when adding to the data set to avoid copying the `Node`.
- **Performance Considerations**:  
  - Skips non‑start elements quickly (e.g., whitespace, comments).  
  - Uses `QLatin1StringView` to minimize temporary `QString` allocations.
- **Error Propagation**:  
  Does **not** perform its own error recovery. It relies on the caller to check `QXmlStreamReader::hasError()` after parsing.

---

**Author**: Expert Software Engineer  
**Last Updated**: 2023-11-17  
**License**: MIT-style (see project LICENSE)

# parseWay

```markdown
# `XmlParser::parseWay`

---

## Overview

Parses an OpenStreetMap (OSM) `<way>` element from a `QXmlStreamReader`, constructs an internal `Way` object (including its ID, node references, tags, and optional bounds), and finally adds it to the parser’s dataset. This method consumes the entire `<way>` subtree—advancing the XML reader to the corresponding end tag—before returning.

---

## Signature

```cpp
void XmlParser::parseWay(QXmlStreamReader &reader);
```

---

## Parameters

| Name    | Type                           | Description                                                                                 |
|---------|--------------------------------|---------------------------------------------------------------------------------------------|
| `reader`| `QXmlStreamReader &`           | Reference to an XML stream reader positioned on a `<way>` start element. Must be a valid, open reader. |

---

## Returns

`void`

This function does not return a value. Instead, it appends the newly parsed `Way` object into the parser’s internal `m_dataSet` via `m_dataSet->addWay(std::move(way))`.

---

## Errors / Exceptions

This method does **not** throw C++ exceptions on its own. However, callers should be aware of:

| Condition                            | Behavior                                                                                                                   |
|--------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| Malformed XML (e.g., missing tags)   | `QXmlStreamReader` transitions to `QXmlStreamReader::Error` state. After calling `parseWay()`, check `reader.error()`/`.errorString()`. |
| Unexpected element or structure      | Elements other than `<nd>`, `<tag>`, or `<bounds>` are skipped automatically by `skipCurrentElement()`.                    |
| Missing or invalid `id` attribute    | `toLongLong()` will return `0` if the attribute is missing or cannot be converted.                                        |

> **Note:** It is the caller’s responsibility to verify `reader.error() == QXmlStreamReader::NoError` after parsing.

---

## How It Works

1. **Read Way ID**  
   Extracts the `id` attribute from the `<way>` start element:
   ```cpp
   way.id = reader.attributes()
                .value(QLatin1StringView("id"))
                .toLongLong();
   ```
2. **Iterate Over Child Elements**  
   Advances through the subtree until the corresponding `</way>` end element is encountered:
   ```cpp
   while (!reader.atEnd() && reader.readNext() != QXmlStreamReader::EndElement) {
       // ...
   }
   ```
3. **Handle Known Child Elements**  
   - `<nd ref="...">`: Reads a node reference and appends it to `way.nodes`.  
   - `<tag k="..." v="...">`: Delegates to `parseTagOrBounds(reader, way)` to capture key/value pairs.  
   - `<bounds>`: Delegates to `parseBounds(reader, way)` to populate a bounding box on the `Way`.  
4. **Skip Unhandled Subtrees**  
   Uses `reader.skipCurrentElement()` to efficiently bypass any nested XML that is not explicitly handled.
5. **Store the Way**  
   Moves the fully populated `Way` object into the dataset:
   ```cpp
   m_dataSet->addWay(std::move(way));
   ```

---

## Usage Examples

### Example 1: Parsing a Single `<way>` in a Larger OSM Stream

```cpp
#include <QFile>
#include <QXmlStreamReader>
#include "XmlParser.h"

// ... assume `dataSet` is a valid pointer to your DataSet implementation
XmlParser parser(dataSet);

QFile file("map.osm");
if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
    qWarning() << "Cannot open file for reading.";
    return;
}

QXmlStreamReader xml(&file);
while (!xml.atEnd()) {
    xml.readNextStartElement();
    if (xml.name() == QLatin1StringView("way")) {
        parser.parseWay(xml);
        // After parseWay returns, xml is positioned right after </way>.
    } else {
        xml.skipCurrentElement();
    }
}

if (xml.hasError()) {
    qCritical() << "XML parse error:" << xml.errorString();
}
```

---

### Example 2: Integrating `parseWay()` into a Generic OSM Parser

```cpp
void XmlParser::parseOSM(QXmlStreamReader &reader)
{
    while (!reader.atEnd()) {
        reader.readNextStartElement();
        const auto elementName = reader.name();

        if (elementName == QLatin1StringView("node")) {
            parseNode(reader);
        }
        else if (elementName == QLatin1StringView("way")) {
            parseWay(reader);
        }
        else if (elementName == QLatin1StringView("relation")) {
            parseRelation(reader);
        }
        else {
            reader.skipCurrentElement();
        }
    }

    if (reader.hasError()) {
        qWarning() << "Error reading OSM data:" << reader.errorString();
    }
}
```

---

## Notes & Considerations

- **Reader Position**:  
  Caller **must** ensure the `QXmlStreamReader` is positioned on a `<way>` start element before invoking `parseWay()`. Otherwise, the behavior is undefined (you may end up skipping unintended XML content).

- **Performance**:  
  - Uses `QLatin1StringView` for tag and attribute names to minimize temporary `QString` allocations.  
  - Employs `std::move` when adding the `Way` to avoid unnecessary copies.

- **Extensibility**:  
  If your application needs to handle additional child elements within `<way>`, extend the `if/else if` chain before the `skipCurrentElement()` call.

- **Thread Safety**:  
  This method is **not** thread-safe with respect to the shared `m_dataSet`. Synchronize externally if parsing on multiple threads.

- **Error Handling Strategy**:  
  This implementation leaves error checking to the caller. In high-reliability systems, consider wrapping calls to `parseWay()` in your own checks or exception-handling logic.

---

*Document last updated: 2023‑MM‑DD*  
```

---

**End of Documentation**  


# parseRelation

# `XmlParser::parseRelation`

## Overview
`parseRelation` is responsible for parsing an `<relation>` element from an OpenStreetMap (OSM) XML stream and transforming it into an internal `Relation` object. It reads the relation’s ID, collects tags, bounds (if present, such as in Overpass responses), and member references (nodes, ways, or nested relations). Once parsing is complete, it registers the populated relation with the parser’s dataset (`m_dataSet`).

## Parameters

| Name     | Type                     | Description |
|----------|--------------------------|-------------|
| `reader`  | `QXmlStreamReader &`    | An XML stream reader positioned at the start of a `<relation>` element. The method consumes the `<relation>` element’s contents. |

## Returns
`void`  
The method does not return a value. It populates a `Relation` object and stores it inside the parser’s dataset via `m_dataSet->addRelation`.

## Exceptions / Errors
- The function itself does not throw exceptions but relies on `QXmlStreamReader`. If the XML is malformed, `reader.error()` will be set. Callers should verify `reader.error()` after parsing to ensure the stream remains valid.
- The method assumes `reader` is valid and pointing at a `<relation>` start element; incorrect positioning may result in incorrect parsing or indefinite loops.

## Examples

### Example 1: Parsing a relation within an XML parsing loop
```cpp
QXmlStreamReader reader(xmlInput);
// advance to the next element
while (!reader.atEnd()) {
    reader.readNext();
    if (reader.isStartElement() && reader.name() == QLatin1StringView("relation")) {
        parser.parseRelation(reader);
    }
    if (reader.isEndElement()) {
        reader.readNext();
    }
}
if (reader.hasError()) {
    qWarning() << "XML parsing error:" << reader.errorString();
}
```
This snippet demonstrates how `parseRelation` integrates into a loop that iterates through XML elements and parses each `<relation>` encountered.

### Example 2: Building a dataset from an Overpass API response
```cpp
XmlParser parser;
QFile osmFile("overpass-response.osm");
osmFile.open(QIODevice::ReadOnly);
QXmlStreamReader reader(&osmFile);

while (!reader.atEnd()) {
    reader.readNext();
    if (reader.isStartElement() && reader.name() == QLatin1StringView("relation")) {
        parser.parseRelation(reader);
    }
}
if (reader.hasError()) {
    throw std::runtime_error(reader.errorString().toStdString());
}
```
Here the parser processes an Overpass-style response. Relations may include a `<bounds>` element, which `parseRelation` handles via `parseBounds`.

## Notes
- `parseRelation` expects the reader to be at the start of a `<relation>` element when invoked. It consumes the entire relation, including nested tags, bounds, and members.
- Tags and bounds are delegated to `parseTagOrBounds` and `parseBounds`, allowing reuse across element types.
- Member roles are stored as strings; consider replacing them with a shared value pool if memory pressure becomes problematic.
- Member types are inferred from the `type` attribute fields: `"node"`, `"way"`, and any other value is treated as `Relation`.
- After parsing, the relation is moved into `m_dataSet` using `addRelation`, so no copies remain in scope.
- The method calls `reader.skipCurrentElement()` after handling each child to ensure nested structures do not cause re-entry into already-processed sections.

# parseTag

# `XmlParser::parseTag`

```cpp
template<typename T>
void XmlParser::parseTag(QXmlStreamReader &reader, T &elem);
```

---

## Overview

`parseTag` is a helper method in the `XmlParser` class designed to extract the `k` (key) and `v` (value) attributes from the current XML `<tag>` element in a Qt XML stream and assign them to an OpenStreetMap (OSM) element. Under the hood, it delegates to `OSM::setTagValue()` to store the key/value pair in the target object.

This function is typically invoked when iterating through an OSM XML file (e.g. `.osm`) and you encounter a `<tag>` element. It does **not** advance the XML reader beyond the current element—it merely reads its attributes.

---

## Template Parameters

| Name | Description |
|------|-------------|
| `T`  | The type of the OSM element (e.g., `OSM::Node`, `OSM::Way`, `OSM::Relation`) that will receive the parsed tag. This type **must** be compatible with the `OSM::setTagValue(T&, QString, QString)` overload. |

---

## Parameters

| Name              | Type                      | Description |
|-------------------|---------------------------|-------------|
| `reader`          | `QXmlStreamReader &`      | A reference to an active Qt XML stream reader positioned on a `<tag>` start element. The method reads the element’s `k` and `v` attributes. |
| `elem`            | `T &`                     | A reference to the OSM element that will be updated. The key/value pair is stored via `OSM::setTagValue(elem, key, value)`. |

---

## Return Value

```cpp
void
```

This function does not return a value. It modifies the `elem` argument in-place by adding or updating a tag entry.

---

## Error Handling

- **XML Reader Errors**  
  `parseTag` itself does not throw exceptions. Any low‑level XML parsing issues (malformed XML, I/O errors, etc.) are signaled by the `QXmlStreamReader` instance. Always check:
  ```cpp
  if (reader.hasError()) {
      // Handle error: reader.error() / reader.errorString()
  }
  ```
- **Missing Attributes**  
  If either the `k` or `v` attribute is absent on the `<tag>` element, the corresponding `QString` passed to `OSM::setTagValue` will be empty (`""`). It is up to `OSM::setTagValue` (or the caller) to decide how to handle empty keys or values.
- **Type Constraints**  
  Template type `T` must support the tag‑setting mechanism used by `OSM::setTagValue`. A static assertion inside that function or a compile‑time error will occur otherwise.

---

## Examples

### Example 1: Parsing Tags for an OSM Node

```cpp
#include <QXmlStreamReader>
#include "XmlParser.h"
#include "OsmElements.h"

void parseOsmNodeTags(QIODevice* device, OSM::Node &node) {
    QXmlStreamReader reader(device);
    XmlParser parser;

    while (!reader.atEnd()) {
        reader.readNext();

        // If we find a <tag> element, extract its attributes into node.tags
        if (reader.isStartElement() && reader.name() == QLatin1String("tag")) {
            parser.parseTag(reader, node);
        }
    }

    if (reader.hasError()) {
        qWarning() << "XML parse error:" << reader.errorString();
    }
}
```

### Example 2: Reading Tags for an OSM Way

```cpp
#include <QFile>
#include <QXmlStreamReader>
#include "XmlParser.h"
#include "OsmElements.h"

int main() {
    QFile file("roads.osm");
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        qFatal("Unable to open OSM file");
    }

    QXmlStreamReader reader(&file);
    XmlParser parser;
    OSM::Way way;

    // Advance to the first <way> element
    while (!reader.atEnd() && !(reader.isStartElement() && reader.name() == "way")) {
        reader.readNext();
    }

    // Iterate over children of <way>
    while (!reader.atEnd()) {
        reader.readNext();

        // Stop when we leave the </way> scope
        if (reader.isEndElement() && reader.name() == "way") {
            break;
        }

        if (reader.isStartElement() && reader.name() == "tag") {
            parser.parseTag(reader, way);
        }
    }

    if (reader.hasError()) {
        qWarning() << "XML parse error:" << reader.errorString();
    } else {
        // way.tags() now contains all key/value pairs for this way
        for (auto it = way.tags().constBegin(); it != way.tags().constEnd(); ++it) {
            qDebug() << it.key() << "=" << it.value();
        }
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **No Reader Advancement**  
  `parseTag` only inspects attributes; it does _not_ call `reader.readNext()`. The caller must manage reader progression.
- **Efficient String Lookup**  
  Uses `QLatin1StringView("k")` and `QLatin1StringView("v")` to avoid unnecessary conversions from a literal to `QString`.  
- **Tight Coupling to OSM API**  
  Relies on the existence of an `OSM::setTagValue(T&, const QString&, const QString&)` function. Ensure that your OSM element types (`Node`, `Way`, `Relation`, etc.) integrate with this API.
- **Attribute Fallback**  
  If the XML tag does not have a `k` or `v` attribute, `reader.attributes().value(...)` returns a null `QString`, which serializes to an empty string when passed to `OSM::setTagValue`.
- **Thread Safety**  
  `QXmlStreamReader` is _not_ thread-safe by itself. If you parse OSM data in parallel, use separate readers (and separate `XmlParser` instances) per thread.

---

**Author:** OpenAI‑Generated Documentation  
**Last Updated:** 2023‑10‑03

# parseTagOrBounds

# `XmlParser::parseTagOrBounds`

Parses either an OSM-style `<tag>` element or an **osmconvert**-style bounding box attribute and applies it to the target element. If the `k` attribute equals `"bBox"`, it will split the comma‑separated `v` attribute into four coordinates (south, west, north, east) and assign them to `elem.bbox`. Otherwise, it delegates to `parseTag()` to handle a regular key/value tag.

---

## Template Parameters

| Name | Description |
|:----:|-------------|
| `T`  | The type of the OSM element (e.g., `OSM::Node`, `OSM::Way`, `OSM::Relation`) or any type that provides a `bbox` member with `min` and `max` fields of type `Coordinate`. |

---

## Function Signature

```cpp
template<typename T>
void XmlParser::parseTagOrBounds(QXmlStreamReader &reader, T &elem);
```

---

## Parameters

| Name     | Type                       | Description |
|:--------:|----------------------------|-------------|
| `reader` | `QXmlStreamReader &`       | An active Qt XML stream reader positioned on a `<tag>` start element. The function inspects its attributes (`k` and `v`). |
| `elem`   | `T &`                      | The OSM element (or a compatible struct) that will be updated. It **must** have a `bbox` member with `.min` and `.max` of type `Coordinate`. |

---

## Return Value

```cpp
void
```
This method does not return a value; it modifies `elem` in place.

---

## Error Handling

- **Malformed Bounding Box**  
  If the `k="bBox"` tag’s `v` attribute does **not** split into exactly 4 comma‑separated values, the bounding box is **not** set. No exception is thrown; the call is simply a no-op for `elem.bbox`.
- **XML Reader Errors**  
  `parseTagOrBounds()` does not perform error checking on the stream reader itself. Always verify after parsing:
  ```cpp
  if (reader.hasError()) {
      // handle reader.error() or reader.errorString()
  }
  ```
- **Missing Attributes**  
  If the `<tag>` element lacks `k` or `v`, `reader.attributes().value(...)` returns an empty string.  
  - For `k != "bBox"`, this is passed on to `parseTag()`, which in turn delegates to `OSM::setTagValue()` with potentially empty key/value.
  - For `k == "bBox"`, an empty or malformed `v` means `v.split(',')` won’t yield 4 parts, so the bounding box is ignored.

---

## Examples

### Example 1: Parsing an OSM Element with Optional Bounding Box

```cpp
#include <QXmlStreamReader>
#include "XmlParser.h"
#include "OsmElements.h"  // Defines OSM::Node, OSM::Way, etc.

void parseElement(QXmlStreamReader &reader, OSM::Node &node) {
    XmlParser parser;

    // Assume reader is positioned on a <tag> element
    if (reader.isStartElement() && reader.name() == QLatin1String("tag")) {
        parser.parseTagOrBounds(reader, node);
    }
}

// Usage inside a larger parsing loop:
QFile file("map.osm");
file.open(QIODevice::ReadOnly | QIODevice::Text);
QXmlStreamReader reader(&file);
OSM::Node node;

while (!reader.atEnd()) {
    reader.readNextStartElement();
    if (reader.name() == QLatin1String("tag")) {
        parseElement(reader, node);
    }
}
```

In this example, if the parser encounters  
```xml
<tag k="bBox" v="minLon,minLat,maxLon,maxLat"/>
```
it will populate `node.bbox.min` and `node.bbox.max`. Otherwise, it will call `parseTag()` to record a regular key/value pair.

---

### Example 2: Accumulating Tags and Bounds for a Way

```cpp
#include <QFile>
#include <QXmlStreamReader>
#include "XmlParser.h"
#include "OsmElements.h"

int main() {
    QFile file("roads.osm");
    if (!file.open(QIODevice::ReadOnly | QIODevice::Text)) {
        qFatal("Failed to open OSM file");
    }

    QXmlStreamReader reader(&file);
    XmlParser parser;
    OSM::Way way;

    // Find <way> start
    while (!reader.atEnd() && !(reader.isStartElement() && reader.name() == "way")) {
        reader.readNext();
    }

    // Iterate through <way> children
    while (!reader.atEnd()) {
        reader.readNext();
        if (reader.isEndElement() && reader.name() == "way") {
            break;
        }
        if (reader.isStartElement() && reader.name() == "tag") {
            parser.parseTagOrBounds(reader, way);
        }
    }

    if (reader.hasError()) {
        qWarning() << "XML parse error:" << reader.errorString();
    } else {
        // Print regular tags
        for (auto it = way.tags().cbegin(); it != way.tags().cend(); ++it) {
            qDebug() << it.key() << "=" << it.value();
        }
        // Print bounding box if set
        if (way.bbox.min.isValid() && way.bbox.max.isValid()) {
            qDebug() << "BoundingBox:" 
                     << way.bbox.min << way.bbox.max;
        }
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **No Reader Advancement**  
  `parseTagOrBounds()` only inspects attributes; it does _not_ call `reader.readNext()`. The caller is responsible for advancing the XML stream.
- **osmconvert Bounding Box Format**  
  The code expects the `v` attribute for `k="bBox"` to be in the form  
  ```
  "minLon,minLat,maxLon,maxLat"
  ```
  and maps it to:
  ```cpp
  elem.bbox.min = Coordinate(minLat,  minLon);
  elem.bbox.max = Coordinate(maxLat,  maxLon);
  ```
- **Efficient Literal Handling**  
  Uses `QLatin1StringView("k")` / `QLatin1StringView("v")` / `QLatin1StringView("bBox")` to avoid costly UTF‑16 conversions for static literals.
- **Coordinate Conversion**  
  Converts each substring to `double` via `QString::toDouble()`. If conversion fails, `toDouble()` yields `0.0`. There is no explicit check, so invalid numeric data results in a degenerate bounding box.
- **Type Requirements**  
  Template parameter `T` **must** have a public member `bbox` with `.min` and `.max` fields of type `Coordinate`, and also be compatible with `XmlParser::parseTag(reader, elem)`. Otherwise, you will encounter a compile‑time error.
- **Thread Safety**  
  `QXmlStreamReader` (and by extension `XmlParser`) instances are _not_ thread‑safe. Use separate parser/reader pairs when parsing in parallel.

---

**Author:** OpenAI‑Generated Documentation  
**Last Updated:** 2023‑10‑04

# parseBounds

## Overview
`XmlParser::parseBounds` populates the bounding box of the supplied element using attributes from an XML `<bounds>` (or equivalent) element that follows the Overpass-style coordinate specification. It extracts the minimum and maximum latitude/longitude values from the XML reader and assigns them to the element’s `bbox` member as `Coordinate` objects.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `reader` | `QXmlStreamReader &` | A reference to a `QXmlStreamReader` positioned at a `<bounds>` XML element. The method reads the attributes `minlat`, `minlon`, `maxlat`, and `maxlon` from the current element. |
| `elem` | `T &` | A reference to an element whose `bbox` member will be filled in. The element must expose a `bbox` object with `min` and `max` members that accept `Coordinate` instances. `T` is a template parameter representing the concrete element type. |

## Returns
`void` – The method operates by side-effect, filling in the bounding box on the provided element.

## Exceptions/Errors
- No explicit exceptions are thrown by `parseBounds`.
- If any of the required attributes (`minlat`, `minlon`, `maxlat`, `maxlon`) are missing or cannot be converted to double, `QXmlStreamReader::attributes().value()` returns an empty string, and `toDouble()` yields `0.0`. Ensure the XML source provides valid numeric values to avoid unintended bounding boxes.
- If the reader is not positioned on an element that contains the expected attributes, the resulting bounding box may be incorrect.

## Examples

### Example 1: Parsing Overpass bounds into a node container
```cpp
struct NodeElement {
    BoundingBox bbox;
    // ...
};

QXmlStreamReader reader(xmlData);
NodeElement node;

if (reader.readNextStartElement() && reader.name() == QLatin1String("bounds")) {
    parser.parseBounds(reader, node);
}

// node.bbox.min and node.bbox.max now represent the bounds from XML
```

### Example 2: Filling bounds for a custom area object
```cpp
struct Area {
    struct {
        Coordinate min;
        Coordinate max;
    } bbox;
    // Additional fields...
};

Area area;
reader.readNextStartElement(); // assume reader now on <bounds>
parser.parseBounds(reader, area);

// area.bbox.min/max populated with lat/lon values from the XML
```

## Notes
- The method expects the XML element to follow the Overpass bounding box attribute naming convention (`minlat`, `minlon`, `maxlat`, `maxlon`). Attributes are read via `QXmlStreamReader::attributes()`.
- The element type `T` must provide a `bbox` member whose `min` and `max` fields accept assignment from `Coordinate`.
- If attribute values use a locale-specific decimal separator, `toDouble()` assumes the default C locale (dot as decimal separator). Ensure XML uses a dot to denote decimals to avoid parsing issues.
- This helper is typically used while iterating over XML data that describes map metadata or spatial extents and complements other `XmlParser` helper functions for nodes, ways, or relations.

# error

```markdown
# `XmlParser::error`

---

## Overview

`XmlParser::error()` is a simple accessor method that retrieves the last error message recorded by an `XmlParser` instance. If no error has occurred since the last parse attempt, this method will return an empty `QString`. It does **not** reset or clear the stored error message; it simply provides read‑only access to the internal error state.

---

## Syntax

```cpp
QString XmlParser::error() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | No parameters. |

---

## Return Value

| Type       | Description                                                     |
|------------|-----------------------------------------------------------------|
| `QString`  | The last error message recorded by the parser.                 |
|            | Returns an empty string (`""`) if the parser has no recorded error. |

---

## Exceptions / Error Handling

- This method does **not** throw C++ exceptions.
- It merely returns the internal error string (`m_error`), which may be empty.
- All error-reporting logic is handled elsewhere in the parsing routine—calling `error()` will never alter internal parser state.

---

## Usage Examples

### Example 1: Basic Parsing and Error Check

```cpp
#include "XmlParser.h"
#include <QDebug>

int main()
{
    XmlParser parser;
    if (!parser.parse("<root><item>value</item></root>")) {
        // Something went wrong during parsing
        qWarning() << "XML parse error:" << parser.error();
        return 1;
    }

    qDebug() << "Parsing succeeded!";
    return 0;
}
```

### Example 2: Looping Over Multiple Documents

```cpp
#include "XmlParser.h"
#include <QStringList>
#include <QDebug>

void processXmlFiles(const QStringList &filePaths)
{
    XmlParser parser;
    for (const QString &path : filePaths) {
        if (!parser.loadFromFile(path)) {
            qCritical() << "Failed to open file:" << path << "–" << parser.error();
            continue;
        }

        if (!parser.parse()) {
            qCritical() << "Parse error in" << path << ":" << parser.error();
            continue;
        }

        // At this point, parsing succeeded – continue with processing
        qDebug() << "Successfully parsed" << path;
    }
}
```

---

## Notes

- **Implementation Detail**  
  Internally, `XmlParser` stores its error state in a private member `m_error` (of type `QString`). Calling `error()` simply returns a copy of that string.

- **QString Copy-on-Write Semantics**  
  Returning a `QString` by value is efficient thanks to Qt’s implicit sharing (copy-on-write). No deep copy of the string data is made until you attempt to modify the returned `QString`.

- **Thread Safety**  
  The method itself is `const` and does not modify parser state. However, if multiple threads share the same `XmlParser` instance, external synchronization (e.g., a mutex) is required to avoid data races when parsing or querying errors.

- **Error Persistence**  
  Calling `error()` does **not** clear the stored error message. If you need to reset the error state, you must do so explicitly (for example, via a hypothetical `clearError()` method, if provided, or by creating a new `XmlParser` instance).

- **Localization**  
  The error strings returned by this method may contain user‑readable messages. If you intend to display them in a user interface, consider using Qt’s translation framework (`tr()`) or other localization mechanisms.

---

*Document generated for XmlParser version 1.0.*
```