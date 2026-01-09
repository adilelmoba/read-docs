# canHandleData

```markdown
# HtmlDocumentProcessor::canHandleData

## Overview
The `canHandleData` method provides a fast, heuristic check to determine whether a given byte buffer or filename likely represents an HTML document. It returns `true` if **any** of the following is detected:

1. The raw data (ignoring leading whitespace) begins with the `<` character.
2. The filename ends with `.html` (case‑insensitive).
3. The filename ends with `.htm` (case‑insensitive).

This allows an HTML processing pipeline to quickly route incoming data to the appropriate parser.

---

## Method Signature
```cpp
bool HtmlDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    QStringView       fileName
) const;
```

---

## Parameters

| Name         | Type                  | Description                                                                                   |
|--------------|-----------------------|-----------------------------------------------------------------------------------------------|
| encodedData  | `const QByteArray &`  | The raw content of the document as a byte array. Leading whitespace (spaces, tabs, newlines) is ignored when checking for a `<` character. |
| fileName     | `QStringView`         | The name (or path) of the file. Used to detect an `.html` or `.htm` extension in a case‑insensitive manner. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | `true` if the data is likely HTML (by tag or extension); `false` otherwise. |

---

## Exceptions / Errors

This method is exception-safe and does **not** throw. However, callers should ensure that:

- `encodedData` is a valid `QByteArray`.
- `fileName` is a valid `QStringView`.

No additional error conditions are generated internally.

---

## Examples

### Example 1: Detecting HTML from an In‑Memory Buffer
```cpp
#include <QDebug>
#include <QByteArray>
#include <QStringView>
#include "HtmlDocumentProcessor.h"

int main() {
    HtmlDocumentProcessor processor;
    QByteArray rawHtml = "\n   <html><body>Hello, Qt!</body></html>";
    QStringView dummyName;  // filename not used in this test

    if (processor.canHandleData(rawHtml, dummyName)) {
        qDebug() << "Detected HTML by starting tag.";
    } else {
        qDebug() << "Not HTML.";
    }

    return 0;
}
```

### Example 2: Detecting HTML by File Extension
```cpp
#include <QDebug>
#include <QByteArray>
#include <QStringView>
#include "HtmlDocumentProcessor.h"

int main() {
    HtmlDocumentProcessor processor;
    QByteArray someData = "Just some text or binary...";
    QStringView fileName = u"UserManual.HTML"_qs;  // uppercase extension

    if (processor.canHandleData(someData, fileName)) {
        qDebug() << fileName << "is treated as HTML (extension match).";
    } else {
        qDebug() << fileName << "is not HTML.";
    }

    return 0;
}
```

---

## Notes / Implementation Details

- **Whitespace skipping**: Uses `StringUtil::startsWithIgnoreSpace(encodedData, "<")` to skip spaces, tabs, and newline characters before testing for `<`.
- **Extension check**: Leverages `QStringView::endsWith(QLatin1StringView(".html"), Qt::CaseInsensitive)` (and similarly for `.htm`) to avoid expensive Unicode conversions and to handle mixed-case file extensions.
- **Heuristic only**: This routine does **not** perform full HTML parsing or validation. Any data (e.g., XML, SVG, template files) beginning with `<` will also match.
- **Performance**:  
  - Skipping whitespace in `encodedData` is O(n) in the worst case (where n is the number of leading whitespace bytes).  
  - Extension checks are O(m), where m is the length of the extension (constant in practice).
- **Limitations**:  
  - Files with other extensions but containing HTML (e.g., `.xhtml`, `.tpl`) will only be detected via the leading-tag check.  
  - Binary files that start with `<` (unlikely but possible) will be misclassified as HTML.

---

*End of documentation for `HtmlDocumentProcessor::canHandleData`.*
```

# nodeFromHtml

```markdown
# `nodeFromHtml`

```cpp
static ExtractorDocumentNode nodeFromHtml(HtmlDocument* html);
```

## Overview
The `nodeFromHtml` function is a simple factory that wraps an existing `HtmlDocument` pointer into an `ExtractorDocumentNode`. It performs a basic validity check on the HTML document—returning an empty (null) node if the input is invalid or has no content—otherwise it takes ownership of the document and returns a populated extractor node ready for downstream processing.

---

## Parameters

| Name | Type               | Description                                                                                 |
| ---- | ------------------ | ------------------------------------------------------------------------------------------- |
| html | `HtmlDocument *`   | A pointer to an existing `HtmlDocument` instance that you want to wrap in an extractor node. May be `nullptr` or an empty document. |

---

## Returns

**Type:** `ExtractorDocumentNode`

Returns an `ExtractorDocumentNode` instance that either:

- **Empty / Null**: if the input `html` pointer is `nullptr`, or if the document’s root element has no child nodes (i.e. effectively empty HTML).
- **Owned Node**: a valid extractor node that now owns the `HtmlDocument` pointer via an internal `OwnedPtr<HtmlDocument>`.

---

## Exceptions / Errors

This function does **not** throw any C++ exceptions. Errors or invalid states are signaled by returning a default-constructed (empty) `ExtractorDocumentNode`.

---

## Examples

### Example 1: Wrapping a Valid HTML Document
```cpp
#include "HtmlDocument.h"
#include "ExtractorDocumentNode.h"

// Parse or build your HTML document on the heap
HtmlDocument* html = HtmlDocument::parse("<html><body><p>Hello, world!</p></body></html>");

// Wrap it into an ExtractorDocumentNode
ExtractorDocumentNode node = nodeFromHtml(html);

// At this point, `node` owns `html`. You can start using extractor APIs on `node`.
if (!node.isNull()) {
    // Process the node...
}
```

### Example 2: Handling Null or Empty Documents
```cpp
#include "HtmlDocument.h"
#include "ExtractorDocumentNode.h"

// Case A: Passing a nullptr
ExtractorDocumentNode nullNode = nodeFromHtml(nullptr);
assert(nullNode.isNull());  // Node is empty

// Case B: Passing a document with no children
HtmlDocument* emptyDoc = new HtmlDocument(); // No content added
ExtractorDocumentNode emptyNode = nodeFromHtml(emptyDoc);
assert(emptyNode.isNull());  // Still empty

// No manual delete required; emptyNode took ownership if it weren’t empty.
```

---

## Notes

1. **Ownership Transfer**  
   The function uses `node.setContent<Internal::OwnedPtr<HtmlDocument>>(html);` to transfer ownership of the raw pointer into the returned `ExtractorDocumentNode`. Do **not** delete the `html` pointer after calling `nodeFromHtml`, or you will cause a double-free. If you pass in a stack‐allocated `HtmlDocument`, the behavior is undefined.

2. **Empty-Document Check**  
   An HTML document is considered “empty” if its root element has no child nodes (`html->root().firstChild().isNull()`). In such cases, the function returns a default-constructed (null) extractor node.

3. **No Exceptions Thrown**  
   The function is guaranteed to be non-throwing; invalid inputs are handled gracefully via an empty return value.

4. **Thread Safety**  
   Calling `nodeFromHtml` is thread-safe provided that the same `HtmlDocument` pointer is not concurrently modified by another thread.

5. **Use in Extraction Pipelines**  
   This helper is typically used at the start of an extraction pipeline to encapsulate raw HTML into the internal node abstraction. Downstream algorithms can uniformly operate on `ExtractorDocumentNode` without worrying about raw-document lifetime.

---
```

# createNodeFromData

## `createNodeFromData`

### Overview
`createNodeFromData` is a convenience helper provided by `HtmlDocumentProcessor` that converts raw, encoded HTML payloads into an `ExtractorDocumentNode`. Internally, it parses the given `QByteArray` through `HtmlDocument::fromData`, then forwards the resulting `HtmlDocument*` to `nodeFromHtml`. The function therefore encapsulates both HTML parsing and extractor-node creation in one step, making it suitable for ingestion pipelines that start from serialized or network-received HTML.

### Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `encodedData` | `const QByteArray &` | The raw HTML payload encoded as a byte array. The data is passed directly to `HtmlDocument::fromData`, which attempts to parse it into an `HtmlDocument`. |

### Returns
**Type:** `ExtractorDocumentNode`  
Returns an extractor node that either:

- Wraps a parsed `HtmlDocument` when `encodedData` contained valid HTML content.
- Is empty (null) when parsing failed, the data was empty, or the document had no meaningful content. This mirrors `nodeFromHtml`’s return semantics.

### Exceptions / Errors
`createNodeFromData` does **not** throw C++ exceptions. All error handling is performed via the return value: invalid, empty or unparsable data results in a default-constructed `ExtractorDocumentNode`.

### Examples

#### Example 1: Converting HTML bytes to an extractor node
```cpp
QByteArray htmlBytes = "<html><body><p>Hello, Extractor!</p></body></html>";
HtmlDocumentProcessor processor;

ExtractorDocumentNode node = processor.createNodeFromData(htmlBytes);
if (!node.isNull()) {
    // Proceed with extraction logic on `node`
}
```

#### Example 2: Handling invalid or empty HTML data
```cpp
QByteArray corrupted = "<html><body><unclosed>";
HtmlDocumentProcessor processor;

ExtractorDocumentNode invalidNode = processor.createNodeFromData(corrupted);
assert(invalidNode.isNull());  // Parsing failed, so node is empty

QByteArray empty;
ExtractorDocumentNode emptyNode = processor.createNodeFromData(empty);
assert(emptyNode.isNull());  // No content to parse
```

### Notes
1. **Ownership Semantics**  
   The function relies on `nodeFromHtml` to take ownership of the `HtmlDocument*` returned by `HtmlDocument::fromData`. Do not delete the document manually; ownership is transferred into the `ExtractorDocumentNode`. Passing stack-allocated documents into `nodeFromHtml` (and thus indirectly here) leads to undefined behavior.

2. **Input Encoding**  
   `HtmlDocument::fromData` accepts raw bytes and handles character-set detection or defaults internally. Ensure `encodedData` represents the intended document bytes, including any required BOM or encoding hints.

3. **Empty Document Detection**  
   If the parsed document contains no child nodes or is invalid, the resulting extractor node will be null. Consumers should guard against invalid nodes before dereferencing.

4. **Thread Safety**  
   `createNodeFromData` is thread-safe as long as the same `encodedData` buffer is not modified concurrently. Each call produces its own `HtmlDocument` and node.

5. **Typical Usage**  
   This helper is ideal at the start of extraction pipelines that consume raw HTML data (e.g., from network responses, files, or inter-process communication) and want to immediately begin structured content extraction without manual parsing steps.

# createNodeFromContent

```markdown
# `HtmlDocumentProcessor::createNodeFromContent`

## Overview
`HtmlDocumentProcessor::createNodeFromContent` is a specialized override that attempts to build an `ExtractorDocumentNode` from arbitrary decoded content. When the decoded data contains a `QString`, the method treats it as raw HTML, parses it into an `HtmlDocument`, and wraps it in an `ExtractorDocumentNode` via `nodeFromHtml`. For any other content types, it falls back to the generic implementation provided by `ExtractorDocumentProcessor`.

This allows HTML payloads that arrive as `QString` data to be immediately converted into the extractor’s canonical node representation, enabling downstream extraction logic to process HTML uniformly.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `decodedData` | `const QVariant &` | The already-decoded payload that should be transformed into an `ExtractorDocumentNode`. This could be any type, but the method has special handling for `QString` instances that represent raw HTML.

## Returns

**Type:** `ExtractorDocumentNode`

- If `decodedData` holds a `QString`, the method parses the string into an `HtmlDocument`, wraps it with `nodeFromHtml`, and returns the resulting node (which may be null/empty if the HTML is invalid or empty).
- For all other types, the method delegates to `ExtractorDocumentProcessor::createNodeFromContent`, effectively maintaining the base-class behavior.

## Exceptions / Errors

This function does **not** throw exceptions. Invalid HTML (e.g., empty strings) is reflected by `nodeFromHtml` returning a default-constructed (null) node. Any other decoding failures or unsupported types are handled by the base-class implementation, which is expected to fail gracefully.

## Examples

### Example 1: Handling HTML Payloads
```cpp
QVariant decodedData = QString("<html><body><p>Extract me!</p></body></html>");
HtmlDocumentProcessor processor;
ExtractorDocumentNode node = processor.createNodeFromContent(decodedData);

if (!node.isNull()) {
    // Proceed with extraction on the HTML document wrapped inside `node`.
}
```

### Example 2: Delegating Non-HTML Data
```cpp
QByteArray binaryPayload = /* some binary content */;
QVariant decodedData = binaryPayload;
HtmlDocumentProcessor processor;
ExtractorDocumentNode node = processor.createNodeFromContent(decodedData);

// Since the payload isn't a QString, behavior is inherited from ExtractorDocumentProcessor.
// The node may be empty, depending on the base implementation.
```

## Notes

1. **QString Detection**  
   The method checks `decodedData.userType()` against `QMetaType::QString`. Only when this check passes does it interpret the content as HTML.

2. **HTML Parsing**  
   The conversion uses `HtmlDocument::fromString(decodedData.toString())`, so any HTML parsing rules and cleanup performed by `HtmlDocument` apply.

3. **Ownership Transfer via `nodeFromHtml`**  
   `nodeFromHtml` takes ownership of the parsed `HtmlDocument`. The caller should not delete the document manually after the call.

4. **Fallback Behavior**  
   For any type other than `QString`, this override does not alter behavior—it simply forwards the request to `ExtractorDocumentProcessor::createNodeFromContent`.

5. **No Additional Error Reporting**  
   Errors in parsing are not surfaced as exceptions or status codes; they simply result in an empty extractor node, consistent with `nodeFromHtml` semantics.

6. **Thread Safety**  
   Thread safety depends on the underlying `HtmlDocument` parsing and the extractor node handling, but this method itself adds no extra thread-safety concerns beyond `nodeFromHtml` and the base class.
```

# expandNode

```markdown
## `HtmlDocumentProcessor::expandNode`

### Overview
`expandNode` is responsible for expanding a high-level representation of an HTML document node within the extractor pipeline. It resolves and embeds inline elements (such as images or other nested HTML fragments) recursively into the provided node, ensuring the node reflects the rendered HTML structure. After the inline expansion, it additionally appends a plain text fallback node that contains the recursive textual content of the HTML root, providing a text-based alternative for downstream consumers.

### Parameters

| Name      | Type                                         | Description |
|-----------|----------------------------------------------|-------------|
| `node`    | `ExtractorDocumentNode &`                    | The document node representing the content that should be expanded with inline HTML components and a fallback text representation. |
| `engine`  | `const ExtractorEngine *`                    | Engine instance providing utilities such as node factories and helper functions required by the expansion process. |

### Returns
- **Type**: `void`
- **Description**: This function does not return a value. Its effect is applied directly to the `node` by mutating it through child append operations.

### Exceptions/Errors
- There are no documented exceptions. However, the operation assumes that `node.content<HtmlDocument*>()` and `engine` are valid; invalid input (e.g., `nullptr` engine or malformed content) may lead to undefined behavior depending on the broader extractor framework. Error handling is expected to be performed by the caller or surrounding infrastructure.

### Examples

#### Example 1: Expanding a document node inside a processor
```cpp
ExtractorEngine *engine = ExtractorEngine::createDefault();
ExtractorDocumentNode rootNode = engine->documentNodeFactory()->createNode(nullptr, u"text/html");
HtmlDocumentProcessor processor;

processor.parseAndSetContent(rootNode, "<html><body><img src=\"example.png\"/></body></html>");
processor.expandNode(rootNode, engine);

// After this call, `rootNode` contains the inline image expansion plus a plain-text fallback.
```

#### Example 2: Handling transformed HTML before serialization
```cpp
HtmlDocumentProcessor processor;
ExtractorEngine *engine = /* already initialized engine */;

ExtractorDocumentNode documentNode = engine->documentNodeFactory()->createNode(nullptr, u"text/html");
// Assume `loadHtml` populates the node with an HtmlDocument internally.
processor.loadHtml(documentNode, "<p>Hello <strong>World</strong></p>");

// Expand inline elements and add fallback text before exporting
processor.expandNode(documentNode, engine);
auto serialized = processor.serialize(documentNode);
// You can now emit `serialized` with both HTML structure and fallback.
```

### Notes
- The function relies on `node.content<HtmlDocument*>()` providing a valid HTML document pointer. If the node contains a different type or is uninitialized, behavior is undefined.
- Inline expansion is delegated to `expandElementRecursive`, which recursively embeds any inline resources (such as images or embedded links). The expanded structure stays within the same logical node tree, preserving context.
- The plain text fallback node is created using `engine->documentNodeFactory()` with the MIME type `text/plain`, ensuring that downstream consumers always have a textual version of the document even if inline nodes cannot be interpreted or rendered.
- No explicit error handling is performed within `expandNode`; the caller is responsible for ensuring the prerequisites (non-null pointers, properly initialized engine and node) are met.
```

# isJsonLdTag

```markdown
# `isJsonLdTag`

```cpp
static bool isJsonLdTag(const HtmlElement &elem);
```

---

## Overview

`isJsonLdTag` is a utility function that inspects an HTML element and determines whether it is a `<script>` tag containing JSON‑LD data. JSON‑LD (JavaScript Object Notation for Linked Data) is a method of encoding linked data using JSON. This helper is commonly used when parsing or extracting schema‑related metadata from an HTML document in a Qt‑based environment.

---

## Parameters

| Name   | Type                       | Description                                                                                 |
| ------ | -------------------------- | ------------------------------------------------------------------------------------------- |
| `elem` | `const HtmlElement &`      | Reference to the HTML element to be tested. Typically represents a parsed node from an HTML document. |

---

## Returns

| Return Type | Description |
| ----------- | ----------- |
| `bool`      | Returns `true` if and only if:  
|             | 1. the element’s tag name is `"script"`, **and**  
|             | 2. its `type` attribute exactly equals `"application/ld+json"`.  
|             | Otherwise returns `false`. |

---

## Exceptions / Errors

This function does not throw exceptions and has no error side‑effects. It relies on the safe, non‑throwing Qt API calls:
- `elem.name()` (returns a `QLatin1StringView`)  
- `elem.attribute(QStringLiteral("type"))` (returns a `QString` or `QLatin1StringView` depending on your `HtmlElement` implementation)

Because both comparisons are done on Qt’s lightweight string‑view types, no heap allocations or exception conditions are introduced by this call.

---

## Examples

Below are two common usage scenarios:

### Example 1: Simple Check

```cpp
#include <QtCore/QStringLiteral>
#include "HtmlElement.h"    // hypothetical header
#include "YourParser.h"     // where isJsonLdTag might be declared

int main() {
    // Simulate a <script type="application/ld+json"> element
    HtmlElement scriptElem("script");
    scriptElem.setAttribute("type", "application/ld+json");
    scriptElem.setInnerText(R"({
        "@context": "https://schema.org",
        "@type": "Person",
        "name": "Jane Doe"
    })");

    if (isJsonLdTag(scriptElem)) {
        qDebug() << "Found JSON-LD script:";
        qDebug() << scriptElem.innerText();
    } else {
        qDebug() << "Not a JSON-LD script.";
    }

    return 0;
}
```

### Example 2: Filtering Through a Document Tree

```cpp
#include "HtmlParser.h"     // parses HTML into HtmlElement nodes
#include <vector>

void extractJsonLd(const QString &htmlContent) {
    HtmlParser parser;
    std::vector<HtmlElement> nodes = parser.parse(htmlContent);

    for (const HtmlElement &node : nodes) {
        if (isJsonLdTag(node)) {
            // Process or store the JSON-LD payload
            QString jsonLdPayload = node.innerText();
            processLinkedData(jsonLdPayload);
        }
    }
}
```

---

## Notes

- **Performance**:  
  - Both string comparisons use `QLatin1StringView`, which avoids expensive Unicode conversions or heap allocations for literal ASCII strings.  
  - Attribute lookup is generally O(1) or O(log n) depending on the underlying container in `HtmlElement`.

- **Case Sensitivity**:  
  - This function is case‑sensitive. The tag must be exactly `"script"` and the `type` attribute must exactly match `"application/ld+json"`.  
  - If you need case‑insensitive matching, normalize `elem.name()` and `elem.attribute("type")` to lowercase before comparison.

- **Dependencies**:  
  - Requires Qt Core (for `QStringLiteral`, `QLatin1StringView`) and whatever HTML‑parsing framework provides `HtmlElement`.  
  - Declared `static`, so it can be called without an instance (e.g., `YourClass::isJsonLdTag(elem)` if it lives inside a class).

- **Safety**:  
  - Since the method only reads from `elem`, there are no side effects or modifications to the document.

---

*End of `isJsonLdTag` documentation.*
```

# fixupJson

# `fixupJson`

A utility function that performs heuristic “fix‑ups” on JSON data commonly encountered from various third‑party APIs (e.g., airlines, ticketing platforms, home‑sharing services) which may emit slightly malformed JSON. It applies targeted string replacements to correct specific patterns so that downstream JSON parsers can consume the data without errors.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

Many third‑party providers ship top‑level JSON arrays or objects that are syntactically invalid due to missing commas, brackets, or unwanted entity encodings. The `fixupJson` function:

- Inserts missing commas between adjacent JSON objects (`}{` → `},{`).  
- Wraps top‑level objects in square brackets if the array delimiters are missing.  
- Removes stray commas before closing object braces (`",\n}` → `"\n}`) that some services insert.  
- Decodes XML-style entity encodings for quotes (e.g., `&quot;` → `"`).  

This allows you to take a raw `QByteArray` of JSON-like text from these sources and normalize it into parsable JSON.

---

## Function Signature

```cpp
static QByteArray fixupJson(const QByteArray &data);
```

---

## Parameters

| Name   | Type               | Description                                                                                      |
|:-------|:-------------------|:-------------------------------------------------------------------------------------------------|
| `data` | `const QByteArray&`| The raw JSON payload to normalize. This may already be valid JSON; in that case, it is returned unchanged (except for harmless replacements). |

---

## Return Value

**Type:** `QByteArray`

A new byte array containing the “fixed” JSON. If the input is empty, an empty `QByteArray` is returned immediately.

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- It performs in-place replacements and simple checks on the byte array. It does **not** perform full JSON validation—any remaining structural errors will have to be caught by your JSON parser of choice (e.g., `QJsonDocument::fromJson()`).

---

## Examples

### Example 1: Fixing a Top-Level Array Without Commas

```cpp
#include <QByteArray>
#include <QDebug>

// Raw input from “Eurowings”-style API (missing commas between objects)
QByteArray raw = R"(
{ "flight": "EW123", "status": "on-time" }
{ "flight": "EW456", "status": "delayed" }
)";

QByteArray fixed = fixupJson(raw);
qDebug().noquote() << fixed;

// Output:
// [
//   { "flight": "EW123", "status": "on-time" },
//   { "flight": "EW456", "status": "delayed" }
// ]
```

### Example 2: Wrapping Single Objects and Decoding Entities

```cpp
#include <QByteArray>
#include <QDebug>

// “Volotea”-style: no array brackets, plus an XML-encoded quote
QByteArray raw2 = R"(
{ &quot;city&quot;: &quot;Paris&quot;, &quot;available&quot;: true }
)";

QByteArray fixed2 = fixupJson(raw2);
qDebug().noquote() << fixed2;

// Output:
// [
//   { "city": "Paris", "available": true }
// ]
```

---

## Notes

- **Performance:**  
  All operations are performed in-place on a copy of the input buffer; worst‑case time complexity is linear in the size of the buffer for each replace/search pass.
  
- **Heuristics Only:**  
  This function is not a replacement for a full JSON sanitizer or parser. It targets *specific* malformations seen in a handful of known APIs. Any other structural issues (e.g., trailing commas, unmatched braces) are **not** handled.

- **Encoding Assumptions:**  
  The input and output are treated as UTF-8–encoded text in a `QByteArray`. Ensure you pass UTF-8 data to avoid corrupting multi‑byte characters.

- **Further Extensions:**  
  You may add additional pattern fixes (e.g., removing BOM, fixing extra commas in nested arrays) by extending the sequence of `replace` or search/modify loops in the implementation.

---

_End of documentation._

# output

```markdown
# Function: `output`

## Overview
Prints any streamable data to the standard output (`std::cout`), flushes the stream, and returns the number of characters successfully written.

> **Signature**  
> ```cpp
> template<typename T>
> auto output(const T& data) -> std::size_t;
> ```

---

## Parameters

| Name   | Type         | Description                                                      |
|--------|--------------|------------------------------------------------------------------|
| `data` | `const T&`   | The value or object to be sent to `std::cout`. Must support `operator<<`. |

---

## Returns
- **`std::size_t`**  
  The total number of characters that were written to `std::cout`.

---

## Exceptions / Errors
- **`std::ios_base::failure`**  
  May be thrown if an I/O error occurs during streaming *and* exceptions have been enabled on `std::cout` via `std::cout.exceptions(...)`.
- **Nothing**  
  If exceptions are **not** enabled on `std::cout`, the function will set the stream’s error state (`failbit`/`badbit`) but will not throw.

---

## Examples

### 1. Basic usage with fundamental types
```cpp
#include <iostream>
#include <string>

// Assume the output function is declared as above.

int main() {
    std::size_t count1 = output(12345);
    // Prints: 12345
    // count1 == 5

    std::size_t count2 = output(3.14159);
    // Prints: 3.14159
    // count2 == 7

    return 0;
}
```

### 2. Streaming a std::string or custom type
```cpp
#include <iostream>
#include <string>
#include <vector>

// Custom overload for std::vector<int>
std::ostream& operator<<(std::ostream& os, const std::vector<int>& v) {
    os << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        os << v[i];
        if (i + 1 < v.size()) os << ", ";
    }
    os << "]";
    return os;
}

int main() {
    std::string hello = "Hello, World!";
    std::size_t countStr = output(hello);
    // Prints: Hello, World!
    // countStr == 13

    std::vector<int> nums{1, 2, 3, 4, 5};
    std::size_t countVec = output(nums);
    // Prints: [1, 2, 3, 4, 5]
    // countVec ==  fifteen (including brackets and commas)

    return 0;
}
```

---

## Notes

- **Stream Requirements**  
  The template parameter `T` must have an `operator<<` overload for `std::ostream`. Otherwise, this function will fail to compile.
- **Flushing Behavior**  
  The function explicitly flushes `std::cout` after writing. If you require buffered output for performance reasons, consider removing the flush or using a different stream.
- **Thread Safety**  
  Concurrent calls to `output` from multiple threads may interleave on `std::cout`. Protect shared output with a mutex if atomicity is required.
- **Implementation Sketch**  
  ```cpp
  #include <iostream>
  #include <sstream>
  #include <string>

  template<typename T>
  auto output(const T& data) -> std::size_t {
      std::ostringstream oss;
      oss << data;                       // Serialize to a string buffer
      std::string s = oss.str();         // Extract the formatted string
      std::cout << s;                    // Write to console
      std::cout.flush();                 // Ensure immediate output
      return s.size();                   // Return character count
  }
  ```
- **Customization**  
  You can adapt this pattern to other output streams (e.g., `std::ofstream` for files) or extend it with formatting options (width, precision, fill, etc.).

---
```

# parseJson

# `parseJson`

## Overview
`parseJson` deserializes potentially malformed JSON payloads from a `QByteArray` into a `QJsonArray`, gracefully handling both array and object top-level documents. It first attempts to parse the raw data with `QJsonDocument::fromJson`. If parsing fails due to common encoding issues observed in third-party APIs (missing commas, stray XML entities, etc.), it forwards the data through `fixupJson` before retrying. Once a valid document is obtained, it flattens the contents into the provided `QJsonArray` output buffer:
- If the document is an array, all elements are appended to `result`.
- If the document is a single object, the object is appended directly.

This helper is ideal when consuming JSON from unreliable sources, such as airline or ticketing APIs, where small malformations would otherwise cause a complete failure.

## Parameters

| Name     | Type                      | Description |
|----------|---------------------------|-------------|
| `data`   | `const QByteArray &`      | Raw JSON payload that may contain subtle syntax errors or mix of top-level arrays and objects. |
| `result` | `QJsonArray &`            | Output array where the parsed JSON elements (array members or the single object) are appended. Must be provided by the caller and may already contain existing elements. |

## Returns
This function returns no value; instead, it appends parsed entries into the caller-supplied `result` array. On success, `result` reflects the normalized JSON content. If parsing fails, `result` is left untouched.

## Exceptions / Errors
- The function does **not** throw C++ exceptions.
- If both the initial parse and the `fixupJson` retry fail, the failure is logged via `qCDebug(Log)` with the raw data plus the parse error string and offset.
- In this failure case, nothing is added to `result`, and the caller must inspect the logs or handle the empty output accordingly.

## Examples

### Example 1: Parsing a mangled top-level array
```cpp
QByteArray raw = R"(
{ "flight": "EW123", "status": "on-time" }
{ "flight": "EW456", "status": "delayed" }
)";
QJsonArray flights;
parseJson(raw, flights);
// Afterward, `flights` contains two objects. `fixupJson` adds the missing commas/brackets before re-parsing.
```

### Example 2: Handling a single object with XML entities
```cpp
QByteArray raw = R"(
{ &quot;city&quot;: &quot;Paris&quot;, &quot;available&quot;: true }
)";
QJsonArray cities;
parseJson(raw, cities);
// `fixupJson` decodes `&quot;`, wraps the object in an array, and `cities` ends up with one object.
```

## Notes
- `fixupJson` is a lightweight heuristic preprocessor that corrects frequent structural problems (missing delimiters, stray commas, XML-style encodings) so that `QJsonDocument::fromJson` can succeed.
- The function writes debugging info only when a parse attempt fails. In debug builds, check the log channel defined by `Log` to inspect malformed payloads.
- The function assumes UTF-8 encoded input, as expected by `QJsonDocument`; any non-UTF-8 bytes may still lead to parsing failures.
- `result` grows by copying or moving JSON values, so ensure it is reset or reused appropriately by the caller to avoid unintended accumulation.
- This helper is especially useful when normalizing JSON feeds from unreliable providers before handing them off to stricter downstream logic.

# valueForItemProperty

# `valueForItemProperty`

```cpp
static QString valueForItemProperty(const HtmlElement &elem);
```

---

## Overview

`valueForItemProperty` is a helper routine that extracts the “value” of an HTML element when used as a microdata `itemprop` (microdata value extraction). It follows the rules defined in the [HTML Global Attributes: `itemprop` Values](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop#Values) section of the MDN documentation.  

Depending on the tag name and available attributes, it will:

- For `<meta>`: return the `content` attribute.
- For `<time>`: return the `datetime` attribute.
- For `<link>`, `<a>`, and `<img>`: try in order `href`, `content`, `src`, then fallback to the element’s recursive text content.
- For all other elements: return the recursive text content (i.e. the concatenated text of the element and its children).

---

## Parameters

| Name | Type                       | Description                                          |
|------|----------------------------|------------------------------------------------------|
| `elem` | `const HtmlElement&`     | The HTML element from which to extract the itemprop‑value. |

---

## Returns

**Type:** `QString`  

The extracted value of the element as a `QString`. If the relevant attribute or text content is missing, an empty `QString` is returned.

---

## Exceptions / Errors

This function does **not** throw exceptions.  

- If the element does not match any of the handled cases or lacks the expected attributes, the returned `QString` will simply be empty.
- It assumes that `elem.name()`, `elem.attribute()`, `elem.hasAttribute()` and `elem.recursiveContent()` are themselves safe and do not throw.

---

## Examples

### Example 1: Extracting a `<meta>` `itemprop`

```cpp
// HTML: <meta itemprop="description" content="A short description of the product">
HtmlElement metaElem = /* ... obtain element ... */;
QString desc = valueForItemProperty(metaElem);
// desc == "A short description of the product"
```

### Example 2: Extracting a `<time>` `itemprop`

```cpp
// HTML: <time itemprop="datePublished" datetime="2023-08-15">August 15, 2023</time>
HtmlElement timeElem = /* ... obtain element ... */;
QString published = valueForItemProperty(timeElem);
// published == "2023-08-15"
```

### Example 3: Handling `<a>`, `<link>`, `<img>` and fallback text

```cpp
// HTML: <a itemprop="url" href="https://example.com">Visit Example</a>
HtmlElement anchorElem = /* ... obtain element ... */;
QString url = valueForItemProperty(anchorElem);
// url == "https://example.com"

// HTML: <img itemprop="thumbnail" src="thumb.jpg" alt="Product thumbnail">
HtmlElement imgElem = /* ... obtain element ... */;
QString thumb = valueForItemProperty(imgElem);
// thumb == "thumb.jpg"

// HTML: <link itemprop="license">Creative Commons</link>
HtmlElement linkElem = /* ... obtain element ... */;
QString licenseText = valueForItemProperty(linkElem);
// licenseText == "Creative Commons"  (fallback to recursive text content)
```

---

## Notes

- **MDN Reference**: For the authoritative spec on how microdata values are extracted, see the MDN article on [Global Attributes: `itemprop` Values](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/itemprop#Values).
- **`recursiveContent()`**: This helper method should traverse the element’s children and concatenate all text nodes (including nested elements), effectively returning what users see when they read the element’s inner text.
- **Attribute Lookup Order**:  
  1. For `<meta>` → `content`  
  2. For `<time>` → `datetime`  
  3. For `<link>`, `<a>`, `<img>` → first `href`, then `content`, then `src`, finally fall back to text  
  4. Otherwise → text content  
- **Empty Results**: If none of the inspected attributes or text content are present, an empty `QString` is returned.
- **Encoding & Decoding**: Ensure that `elem.recursiveContent()` or attribute getters return properly decoded text (i.e. HTML entities are resolved) if that is required by your application.

---

*End of documentation for `valueForItemProperty`.*

# insertProperties

# `insertProperties`

## Overview
`insertProperties` is a utility helper that populates a `QJsonObject` with one or more named properties from a single key/value pair. It allows you to specify multiple property names at once via a space-delimited string and is intended to merge repeated insertions by converting scalar properties into arrays so that each occurrence is preserved.

> ⚠️ _Note_: Due to the current implementation, inserting the same property name more than once does **not** behave as intended—the conversion into an array never gets written back into the `QJsonObject`, so only the first insertion persists. See the **Notes** section for details.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `obj` | `QJsonObject &` | Reference to the JSON object that will be modified. The object is updated in place. |
| `prop` | `const QString &` | Space-separated list of property names under which to insert `val`. Each property name is treated independently. |
| `val` | `const QJsonValue &` | The JSON value to insert. When the same property name is encountered multiple times, the function is supposed to aggregate the values into an array. |

## Returns
`void`  
The function does not return a value; it mutates the provided `QJsonObject`.

## Exceptions / Errors
- No Qt exceptions are thrown.
- The function assumes `prop` contains valid property identifiers; invalid JSON property names will propagate as-is.
- **Known issue**: Aggregating repeated properties into an array is currently broken because the converted array is never written back to `obj`. Consequently, only the first insertion for a given property name has any effect.

## Examples

### Example 1: Basic insertion
```cpp
QJsonObject obj;
insertProperties(obj, QStringLiteral("name"), QJsonValue(QStringLiteral("Alice")));
// Resulting obj: { "name": "Alice" }
```

### Example 2: Inserting multiple properties at once
```cpp
QJsonObject obj;
insertProperties(obj, QStringLiteral("name age"), QJsonValue(QStringLiteral("Alice")));
insertProperties(obj, QStringLiteral("name age"), QJsonValue(30));
// Expected behavior:
// - obj["name"] and obj["age"] would each become arrays containing both values.
// Actual behavior (current code):
// - Only the first assignment survives; duplicates are ignored due to the bug described above.
```

## Notes
- `prop` is split on whitespace (`QLatin1Char(' ')`) and empty segments are skipped, allowing you to write `"name  age  location"` without extra handling.
- When a property does not exist, it is inserted directly with `obj.insert(p, val)`.
- The intended behavior is to detect repeated insertions (single value → array → multi-value array) and preserve all values. However, because `auto valRef = obj[p];` returns a copy of the stored `QJsonValue`, modifying `valRef` does not affect the object; the converted array needs to be written back to `obj[p]` before the function exits. Without this assignment, repeated properties are silently ignored after the first insertion.
- Consider revising the implementation to keep a reference or to explicitly reinsert `valRef` (or `array`) into `obj[p]` when handling duplicates.

# parseMicroData

# `parseMicroData`

```cpp
static void parseMicroData(const HtmlElement &elem, QJsonObject &obj, QJsonArray &result);
```

---

## Overview

`parseMicroData` recursively walks an HTML subtree rooted at `elem` and collects schema-related information embedded via HTML Microdata annotations (`itemprop`, `itemtype`, etc.), normalizing it into a `QJsonArray` of structured objects. It mirrors the microdata-to-JSON-LD transformation rules by:

1. Extracting `itemprop` values using `valueForItemProperty`.
2. Building nested JSON objects when encountering nodes with `itemtype` annotations that reference `schema.org`.
3. Propagating isolated microdata objects directly into the provided `result` array.
4. Falling back to extracting inline JSON-LD payloads via `isJsonLdTag` and `parseJson`.

This utility is typically used when scraping or ingesting metadata from HTML documents that mix Microdata and JSON-LD semantics.

---

## Parameters

| Name    | Type                      | Description |
|---------|---------------------------|-------------|
| `elem`  | `const HtmlElement &`     | Root HTML element of the current subtree. The parser inspects this node’s children to identify microdata annotations (`itemprop`, `itemtype`) and nested structures. |
| `obj`   | `QJsonObject &`           | Working JSON object representing the current microdata `itemscope`. Properties extracted from `itemprop` annotations are merged into this object via `insertProperties`. When encountering nested `itemtype` definitions, the contained data may be merged into this object or pushed into `result`. |
| `result` | `QJsonArray &`            | Accumulator for standalone or completed microdata entities, including nested items that declare their own `itemtype`. Entries may also include JSON-LD objects parsed through `parseJson` whenever `<script type="application/ld+json">` nodes are encountered. The caller provides an array that may already have existing entries.

---

## Returns

**Type:** `void`

The function does not return a value; it mutates `obj` and `result` in place. At the end of the traversal, `obj` contains merged microdata properties for the current scope, and `result` holds any complete objects discovered (nested `itemtype` definitions or JSON-LD payloads).

---

## Exceptions / Errors

- The function does **not** throw C++ exceptions.
- Errors during JSON-LD parsing are handled by `parseJson`. If that helper fails, it logs the failure (e.g., malformed JSON) and does not modify `result`.
- `insertProperties` currently has a known issue where repeated property insertions silently fail after the first value; therefore, callers should be aware that duplicate `itemprop` names within the same scope may not yield arrays as intended.

---

## Examples

### Example 1: Extract structured microdata into an existing array

```cpp
HtmlElement root = parseHtml("<div itemscope itemtype=\"https://schema.org/Product\">"
                             "<span itemprop=\"name\">Widget</span>"
                             "<span itemprop=\"offers\" itemscope itemtype=\"https://schema.org/Offer\">"
                             "<meta itemprop=\"price\" content=\"19.99\">"
                             "</span></div>");

QJsonObject current;
QJsonArray items;
parseMicroData(root, current, items);
// `items` now contains two objects:
// 1. A stand-alone Offer object inferred from the nested `itemscope`
// 2. Possibly the Product object if an `itemtype` node without `itemprop` was encountered.
// `current` holds any accumulated properties for the root scope (name, etc.)
```

### Example 2: Merging Microdata and inline JSON-LD

```cpp
// HTML contains microdata plus <script type="application/ld+json">...</script>
HtmlElement body = /* parsed root element */;

QJsonObject rootObj;
QJsonArray metadata;
parseMicroData(body, rootObj, metadata);

// If a JSON-LD script tag was found, parseJson would append its objects to `metadata`.
// Additionally, any microdata `itemprop`s in `body` are merged into `rootObj`.
```

### Example 3: Handling nested scopes without explicit properties

```cpp
// Example HTML:
// <div itemscope itemtype="https://schema.org/Person">
//   <div itemscope itemtype="https://schema.org/PostalAddress">
//     <span itemprop="streetAddress">123 Main St</span>
//   </div>
// </div>

QJsonObject parent;
QJsonArray extracted;
parseMicroData(personElement, parent, extracted);

// The nested PostalAddress is pushed directly into `extracted` because it has `itemtype` but no parent `itemprop`.
// The outer Person object properties stay in `parent`.
```

---

## Notes

- **Microdata propagation**: The function processes children sequentially. If a nested element declares both `itemtype` and `itemprop`, the nested JSON object is inserted under the parent’s property via `insertProperties`. If the nested `itemtype` lacks an `itemprop`, it is treated as a stand-alone item and appended to `result`.
- **Schema.org filtering**: Only `itemtype` values recognized as part of the schema.org namespace (checked through `JsonLd::isSchemaOrgNamespace`) trigger the creation of nested JSON objects. Other namespaces are traversed for properties but are not elevated into separate objects.
- **Value extraction**: `valueForItemProperty` centralizes the logic for deriving scalar values from HTML elements (e.g., preferring `href` for anchors, `content` for `<meta>`, etc.).
- **JSON-LD synergy**: When the traversal encounters `<script type="application/ld+json">`, `isJsonLdTag` and `parseJson` are used to feed additional schema data directly into `result`. This ensures mixed HTML annotations are normalized together.
- **Property aggregation limitation**: `insertProperties` is intended to convert repeated `itemprop` values into arrays, but due to a known bug, only the first occurrence survives. Until that helper is corrected, expect only the first value per property to persist.
- **Recursion strategy**: Nodes without `itemprop`/`itemtype` annotations are not ignored—they are recursively traversed so that deeply nested properties can still contribute to their ancestor’s `obj`.
- **Thread safety**: All data structures (`QJsonObject`, `QJsonArray`) are modified in the calling thread; no internal synchronization is performed.
- **Input assumptions**: The HTML tree (`HtmlElement`) should be fully parsed before calling `parseMicroData`.

---

This documentation covers the public-facing behavior and practical usage of `parseMicroData` when extracting microdata and embedded JSON-LD from HTML documents into Qt’s JSON types.

# typeUrl

# `typeUrl`

## Overview

A simple helper function that constructs a Qt `QUrl` object from a given type identifier string. By centralizing the call to `QUrl`’s constructor, `typeUrl` ensures consistent URL parsing and validation semantics across your codebase.

```cpp
#include <QUrl>

/// Constructs a QUrl from the provided type string.
QUrl typeUrl(const QString &type);
```

---

## Parameters

| Name | Type         | Description                                                                 |
|:----:|:-------------|:----------------------------------------------------------------------------|
| type | `QString`    | The string to be interpreted as a URL. This can be an absolute URL (`https://…`), a custom‑scheme URL (`myapp://resource`), or any other text you wish to wrap in a `QUrl`. |

---

## Returns

`QUrl`  
: A `QUrl` object constructed from the input `type` string.  
- If `type` is empty or malformed, the returned `QUrl` will be invalid (i.e. `QUrl::isValid()` will return `false`).

---

## Exceptions / Errors

This function does **not** throw C++ exceptions. Any parsing or validation errors are handled internally by `QUrl`, which will simply produce an invalid `QUrl`. Callers should check `QUrl::isValid()` before using the result.

---

## Examples

### Example 1: Creating a standard HTTPS URL

```cpp
QString webAddress = "https://www.openai.com/";
QUrl url = typeUrl(webAddress);

if (url.isValid()) {
    qDebug() << "Scheme:" << url.scheme();      // "https"
    qDebug() << "Host:"   << url.host();        // "www.openai.com"
    qDebug() << "Path:"   << url.path();        // "/"
}
```

### Example 2: Using a custom scheme

```cpp
QString customType = "myapp://settings/profile";
QUrl url = typeUrl(customType);

qDebug() << url.isValid();    // true
qDebug() << url.scheme();     // "myapp"
qDebug() << url.path();       // "/settings/profile"
```

### Example 3: Handling invalid input

```cpp
QString badInput = "not a url:::";
QUrl url = typeUrl(badInput);

if (!url.isValid()) {
    qWarning() << "Invalid URL:" << badInput;
}
```

---

## Notes

- **Thin Wrapper**: Internally, `typeUrl` simply forwards the provided string to `QUrl`’s constructor (`QUrl(type)`). No additional normalization, percent‑encoding, or validation logic is performed.
- **Validation**: Always call `QUrl::isValid()` (and optionally `QUrl::isRelative()` or `QUrl::isLocalFile()`) to guard against malformed inputs.
- **Encoding**: If you need to percent‑encode special characters or enforce a particular parsing mode (e.g. `QUrl::StrictMode`), apply those transformations on the returned `QUrl` or use `QUrl::fromUserInput()` directly.
- **Thread Safety**: `QUrl` is implicitly shared and reentrant; you may call `typeUrl` from multiple threads as long as the underlying Qt event loop and thread affinity rules are respected.

# extractRecursive

# `extractRecursive`

## Overview
`extractRecursive` walks an HTML element tree, extracting structured metadata embedded as JSON-LD or Microdata and normalizing it into a single `QJsonArray`. It is typically invoked on the root node (or any subtree) of a previously parsed HTML document to harvest schema.org semantics. The function first inspects each node to see if it represents a JSON-LD `<script>` block—if so, it parses that payload directly via `parseJson`. Otherwise, it recognizes schema.org `itemtype` nodes and delegates to `parseMicroData` to construct nested JSON objects, merging them back into the shared `result`. Any non-annotated nodes are recursively traversed so that deeply nested properties are not missed.

## Parameters

| Name    | Type              | Description |
|---------|-------------------|-------------|
| `elem`  | `const HtmlElement &` | Current HTML element being inspected. The function checks this node for JSON-LD markers (`<script type="application/ld+json">`) or Microdata annotations (`itemtype`, `itemprop`) before traversing its descendants. |
| `result` | `QJsonArray &`     | Accumulator that receives fully parsed JSON-LD objects and Microdata items. Entries are appended in discovery order, and the array may already contain results from other traversal branches. |

## Returns
**Type:** `void`  
The function does not return a value; instead, it mutates the provided `result` array in place. Upon completion, `result` contains any JSON-LD objects and normalized schema.org entries discovered within the subtree rooted at `elem`.

## Exceptions / Errors
- The function itself does not throw C++ exceptions.
- Errors from JSON-LD parsing are handled by `parseJson`. When `parseJson` cannot recover from malformed JSON, it logs the failure and leaves `result` unchanged for that branch.
- `parseMicroData` internally handles schema detection and may emit log messages if microdata is malformed; those errors do not propagate back to `extractRecursive`.

## Examples

### Example 1: Collecting mixed JSON-LD and Microdata from a document body
```cpp
HtmlElement body = parseHtmlDocument("<body>...mixed metadata...</body>");
QJsonArray metadata;
extractRecursive(body, metadata);

// `metadata` now contains all JSON-LD objects plus schema.org items harvested from microdata.
// Downstream code can iterate over `metadata` to normalize, deduplicate, or store the metadata.
```

### Example 2: Extracting structured data from a deeply nested HTML subtree
```cpp
HtmlElement articleSection = findElementById(root, "article-metadata");
QJsonArray structured;
extractRecursive(articleSection, structured);

// Even if schema.org annotations live deep inside <div> or <span> nodes, they are still captured.
// `structured` contains @context/@type enriched objects ready for downstream processing.
```

## Notes
- **JSON-LD handling**: The helper relies on `isJsonLdTag` to detect `<script type="application/ld+json">` nodes. When found, it delegates to `parseJson`, which can handle both arrays and objects, including mildly malformed payloads (via `fixupJson`), before appending them to `result`.
- **Microdata integration**: For elements with `itemtype` in the schema.org namespace, it delegates to `parseMicroData`. If the element also has an `itemprop`, the nested object is merged into its parent; otherwise, it is treated as a standalone entry appended to `result`. An `@context` of `http://schema.org` is injected for such entries, and the `@type` is derived from the `itemtype` URL’s file name.
- **Recursive traversal**: When an element does not match JSON-LD or schema.org microdata criteria, the function recurses into its children, ensuring no metadata is lost even if nested within unannotated wrapper elements.
- **Order preservation**: Items are appended to `result` in discovery order, so the resulting array reflects the traversal sequence of the HTML tree.
- **Threading**: The function assumes it is called from a single thread. `QJsonArray` and `QJsonObject` instances are modified directly without synchronization.

# typeUrl

# `typeUrl`

---

## Overview

The `typeUrl` function constructs a Qt `QUrl` object from a given item‑type string. It is typically used to turn a MIME‑type, resource identifier, or custom scheme into a well‑formed `QUrl` for downstream processing (e.g. network requests, resource lookups, logging, etc.).

---

## Syntax

```cpp
QUrl typeUrl(const QString &itemType);
```

---

## Parameters

| Name        | Type           | Description                                                                                              |
|-------------|----------------|----------------------------------------------------------------------------------------------------------|
| `itemType`  | `QString`      | A string representing the type or location of a resource. This can be a MIME type (`"image/png"`), an HTTP URL (`"http://example.com"`), a Qt resource (`"qrc:/images/logo.png"`), or any custom scheme. Must not be empty to produce a valid `QUrl`. |

---

## Return Value

| Type   | Description                                                                                      |
|--------|--------------------------------------------------------------------------------------------------|
| `QUrl` | A `QUrl` constructed from the input `itemType`. If the input is empty or malformed, the returned `QUrl` will be invalid (i.e. `url.isValid() == false`). |

---

## Exceptions / Error Handling

- **Exceptions:** This function does not throw C++ exceptions.
- **Invalid Input Handling:**  
  - If `itemType` is an empty string, the result is an invalid `QUrl`.  
  - If `itemType` contains characters or a format that `QUrl` cannot parse, `QUrl::isValid()` will return `false`. Always verify validity before use.

---

## Examples

### Example 1: Converting a MIME type to a URL

```cpp
#include <QCoreApplication>
#include <QDebug>
#include <QUrl>

QUrl typeUrl(const QString &itemType)
{
    // Internally calls QUrl(const QString &)
    const QUrl url(itemType);
    return url;
}

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    QString mimeType = "image/png";
    QUrl url = typeUrl(mimeType);

    if (url.isValid()) {
        qDebug() << "Constructed URL from MIME type:" << url.toString();
    } else {
        qWarning() << "Invalid URL for MIME type:" << mimeType;
    }

    return 0;
}
```

### Example 2: Building a Qt Resource URL

```cpp
#include <QDebug>
#include <QUrl>

QUrl typeUrl(const QString &itemType)
{
    const QUrl url(itemType);
    return url;
}

int main()
{
    // Reference a local Qt resource (qrc)
    QString resourcePath = "qrc:/icons/app-icon.svg";
    QUrl resourceUrl = typeUrl(resourcePath);

    if (resourceUrl.isValid()) {
        qDebug() << "Resource URL is valid:" << resourceUrl.toString();
    } else {
        qWarning() << "Failed to create resource URL from:" << resourcePath;
    }

    return 0;
}
```

---

## Notes

- **Underlying Implementation:**  
  The function simply wraps the `QUrl` constructor:
  ```cpp
  const QUrl url(itemType);
  ```
- **Scheme Awareness:**  
  - If you pass a string without an explicit scheme (e.g. `"my/custom/path"`), `QUrl` may interpret it as a relative file path.  
  - To enforce a specific scheme (e.g. HTTP), prepend it yourself before calling `typeUrl()` (e.g. `"https://example.com/" + itemType`).
- **Thread Safety:**  
  `QUrl` is a lightweight, implicitly shared Qt class; constructing and returning it by value is safe in multithreaded contexts as long as you do not modify shared data.
- **Performance:**  
  Since `QUrl` uses copy‑on‑write semantics, returning it by value imposes minimal overhead.
- **Validation Tip:**  
  Always call `url.isValid()` (and optionally examine `url.error()`) when you depend on a well‑formed URL for subsequent operations.

# preExtract

```markdown
# `preExtract`

## Overview
`preExtract` is part of the HTML extraction pipeline. It prepares structured metadata for downstream processing by walking the DOM of a parsed HTML document node. The method retrieves the `HtmlDocument` from an `ExtractorDocumentNode`, ensures the document is valid, then delegates to `extractRecursive` to traverse the document tree starting from the root. All JSON-LD payloads and schema.org microdata discovered during traversal are aggregated into a `QJsonArray` and added to the extractor node’s result set. This method is typically invoked just before schema normalization and indexing, ensuring that the extractor has a complete view of all structured data embedded in the document.

## Parameters

| Name   | Type                         | Description |
|--------|------------------------------|-------------|
| `node` | `ExtractorDocumentNode &`    | The document node that wraps the parsed content. This node is expected to contain an `HtmlDocument` instance accessible via `node.content<HtmlDocument*>()`. The method adds the aggregated structured data result back to this node. |
| `engine` | `const ExtractorEngine *` (unused) | Contextual engine reference passed for potential future use. It is currently marked `[[maybe_unused]]` because `preExtract` does not depend on the engine during extraction. |

## Returns
**Type:** `void`  
`preExtract` does not return a value. Instead, it appends the collected `QJsonArray` of structured metadata to the provided `ExtractorDocumentNode` through `node.addResult(result)` when the document has a valid root.

## Exceptions / Errors
- `Q_ASSERT(doc)` ensures the node actually contains an `HtmlDocument*`. In debug builds, a missing document triggers an assertion failure.
- `extractRecursive` handles any parsing issues internally; malformed JSON-LD or microdata entries are logged and skipped without bubbling up exceptions.
- Invalid HTML roots (`doc->root().isNull()`) result in the method doing nothing, preventing any null dereference.

## Examples

### Example 1: Running `preExtract` during pipeline processing
```cpp
ExtractorDocumentNode documentNode = parseExtractorNode(inputDocument);
HtmlDocumentProcessor processor;
processor.preExtract(documentNode, engine);

// After this call, documentNode contains a result array populated with all JSON-LD and schema.org objects found.
auto results = documentNode.results(); // downstream normalization can happen here
```

### Example 2: Guarding against documents without structured metadata
```cpp
ExtractorDocumentNode emptyDocumentNode = createNodeFromHtml("<html><body>No metadata</body></html>");
processor.preExtract(emptyDocumentNode, engine);

// extractRecursive will traverse the DOM but find no structured data.
// `emptyDocumentNode` will remain without additional results, avoiding unnecessary downstream processing.
```

## Notes
- `preExtract` short-circuits if the document has no root element, so callers do not need to verify the document before invoking it.
- The heavy lifting of harvesting metadata is performed by `extractRecursive`. This helper detects `<script type="application/ld+json">` blocks and schema.org microdata annotations (`itemtype`, `itemprop`), normalizes them into JSON objects, and appends them to the shared `QJsonArray`.
- Because `extractRecursive` is recursive, metadata nested inside multiple layers of unannotated elements is still captured.
- Results preserve discovery order. This makes it easier to correlate entries with their original positions in the HTML.
- Thread safety is not guaranteed; `preExtract` (and `extractRecursive`) assumes it is executed in a single thread context, mutating `QJsonArray`/`QJsonObject` instances directly.
- The `engine` parameter is currently unused but provided for future extensibility or logging needs.
```

# postExtract

```markdown
# `HtmlDocumentProcessor::postExtract`

## Overview
`postExtract` performs post-processing on an `ExtractorDocumentNode` after the main extraction phase. It ensures that meaningful child content exists before delegating further processing to `GenericPriceExtractorHelper::postExtract`, which typically handles price normalization or enrichment tasks using the text content of the node’s final child.

## Parameters
| Name   | Type | Description |
|--------|------|-------------|
| `node` | `ExtractorDocumentNode &` | The document node being processed. The method inspects the node’s child nodes and result, and will use the content of the last child node to perform the helper’s post-extraction logic. |
| `engine` | `[[maybe_unused]] const ExtractorEngine *` | Pointer to the extractor engine context. It is currently unused but accepted for compatibility and future extensibility. |

## Returns
`void` — This method does not return a value. It might modify the provided `node` indirectly via the helper call.

## Exceptions/Errors
- No explicit exceptions are thrown within this method.
- Assumes that `node.childNodes().back()` is safe because it is only accessed when `childNodes()` is not empty.
- Relies on `GenericPriceExtractorHelper::postExtract` behaving safely; any exceptions there would propagate outward.

## Examples
### Example 1: Processing a node with price information
```cpp
ExtractorDocumentNode priceNode = extractorDocument.root();
priceNode.appendChild(ExtractorDocumentNode("Price: $19.99"));
priceNode.setResult("price");

HtmlDocumentProcessor processor;
processor.postExtract(priceNode, extractorEngine);
// After execution, GenericPriceExtractorHelper may update priceNode with normalized price metadata.
```

### Example 2: Skipping processing when node is empty
```cpp
ExtractorDocumentNode emptyNode;
HtmlDocumentProcessor processor;
processor.postExtract(emptyNode, nullptr);
// No action is performed because the node has no child nodes or result data.
```

## Notes
- The method short-circuits if the node has no children or its extraction result is empty, avoiding unnecessary helper invocations.
- It extracts the textual content from the last child (`childNodes().back().content<QString>()`) and hands it to `GenericPriceExtractorHelper::postExtract`. This implies that the logical “target” content for post-processing is expected to reside in the final child node.
- The engine pointer is marked `[[maybe_unused]]`, signaling that it is retained purely for API consistency or future use without current dependence.
- Responsibility for handling the actual price or text normalization lies with `GenericPriceExtractorHelper::postExtract`; this method merely prepares and routes the relevant data.
```

# contentToScriptValue

# `contentToScriptValue`

```cpp
QJSValue HtmlDocumentProcessor::contentToScriptValue(
    const ExtractorDocumentNode &node,
    QJSEngine *engine
) const
{
    return engine->toScriptValue(node.content<HtmlDocument*>());
}
```

---

## Overview

Converts the `HtmlDocument*` payload stored in an `ExtractorDocumentNode` into a JavaScript value (`QJSValue`) using a given `QJSEngine`. This allows the native `HtmlDocument` pointer to be exposed to and manipulated within Qt’s JavaScript environment.

---

## Syntax

```cpp
QJSValue HtmlDocumentProcessor::contentToScriptValue(
    const ExtractorDocumentNode &node,
    QJSEngine *engine
) const;
```

---

## Parameters

| Name    | Type                                 | Description                                                                                      |
|---------|--------------------------------------|--------------------------------------------------------------------------------------------------|
| `node`  | `const ExtractorDocumentNode &`      | A wrapper object that holds extracted document data.  The template parameter `<HtmlDocument*>` is used to retrieve the underlying HTML document pointer. |
| `engine`| `QJSEngine*`                         | Pointer to a valid QtScript engine instance. Used to create a `QJSValue` from the native pointer. Must not be `nullptr`.    |

---

## Returns

**Type:** `QJSValue`  
**Description:**  
A script-level representation of the `HtmlDocument*` extracted from `node`. Under the hood, this calls `QJSEngine::toScriptValue`, which wraps the native pointer into a JavaScript object (or `null`/`undefined` if the pointer is null or the meta‑type is not registered).

---

## Exceptions / Errors

- **Engine validity**  
  Passing a null `engine` pointer leads to undefined behavior (likely a crash).  
- **Null content pointer**  
  If `node.content<HtmlDocument*>()` returns `nullptr`, the resulting `QJSValue` will represent a null JavaScript value.  
- **Meta‑type registration**  
  The conversion requires that `HtmlDocument*` is registered as a metatype with `qRegisterMetaType<HtmlDocument*>()` and, if used in QML, with `qmlRegisterType<HtmlDocument>("MyModule", 1, 0, "HtmlDocument")`. If not registered, you may get an “unregistered type” error or an `undefined`/`null` JS object.

---

## Examples

### Example 1: Basic Conversion

```cpp
#include <QJSEngine>
#include "HtmlDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

// Assume these classes are properly included and linked.

void exampleBasic()
{
    // 1. Prepare the node with an HtmlDocument*
    ExtractorDocumentNode node;
    HtmlDocument* doc = new HtmlDocument();
    node.setContent<HtmlDocument*>(doc);

    // 2. Create a QJSEngine
    QJSEngine engine;

    // 3. Convert native HtmlDocument* to QJSValue
    HtmlDocumentProcessor processor;
    QJSValue jsDoc = processor.contentToScriptValue(node, &engine);

    // 4. Use jsDoc in script context
    engine.globalObject().setProperty("htmlDoc", jsDoc);
    engine.evaluate("console.log(htmlDoc.title);");

    // Cleanup
    delete doc;
}
```

---

### Example 2: Injecting & Manipulating in QML/JS

```cpp
#include <QJSEngine>
#include <QQmlEngine>
#include "HtmlDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

// 1. Register HtmlDocument pointer for QML/JS
qRegisterMetaType<HtmlDocument*>("HtmlDocument*");
qmlRegisterType<HtmlDocument>("My.HtmlModule", 1, 0, "HtmlDocument");

void exampleQmlIntegration()
{
    ExtractorDocumentNode node;
    HtmlDocument* doc = new HtmlDocument();
    doc->setTitle("My Sample Page");
    node.setContent<HtmlDocument*>(doc);

    // 2. Setup QJSEngine (or QQmlEngine)
    QJSEngine engine;

    // 3. Convert and expose
    HtmlDocumentProcessor processor;
    auto jsValue = processor.contentToScriptValue(node, &engine);
    engine.globalObject().setProperty("sampleDoc", jsValue);

    // 4. Evaluate script that interacts with the native object
    engine.evaluate(R"(
        // Access the C++ HtmlDocument* via sampleDoc
        console.log("Document title from JS:", sampleDoc.title);
        sampleDoc.title = "Updated Title from JS";
    )");

    // 5. Verify the change back in C++
    qDebug() << "New C++ title:" << doc->title();

    delete doc;
}
```

---

## Notes

- **Thread safety**:  
  `QJSEngine` is not thread‑safe. Ensure conversions and script evaluations occur on the same thread that owns the engine (typically the GUI/main thread).

- **Lifetime management**:  
  The `HtmlDocument*` you pass must outlive the `QJSValue` that wraps it. Otherwise, the script object will dangle, leading to undefined behavior if accessed from JavaScript.

- **Meta‑type & ownership**:  
  Register `HtmlDocument*` as a Qt meta‑type before using `toScriptValue`. Decide on ownership semantics (e.g., parent‑child, smart pointer, or manual deletion) to avoid memory leaks or premature deletes.

- **Custom marshaling**:  
  If you need richer behavior (methods, properties, signals/slots) from `HtmlDocument` in JS, consider exposing it as a Q_GADGET/Q_OBJECT and registering its type with `qmlRegisterType` or customizing the `toScriptValue`/`fromScriptValue` handlers via `qRegisterMetaTypeStreamOperators`.

---

*Document version: 1.0.0*  
*Authored by HtmlDocumentProcessor Team*  
*Last updated: 2023-08-01*

# destroyNode

```markdown
# HtmlDocumentProcessor::destroyNode

```cpp
void HtmlDocumentProcessor::destroyNode(ExtractorDocumentNode &node) const;
```

---

## Overview

`destroyNode` safely releases and destroys a document-node object that was previously created or owned by the underlying `HtmlDocument`. Under the hood, it delegates to the helper template `destroyIfOwned<HtmlDocument>()`, ensuring that only nodes actually managed by this `HtmlDocumentProcessor` (and its associated `HtmlDocument`) are deleted. This prevents accidental deletion of nodes belonging to other document backends or processors.

---

## Parameters

| Name | Type                              | Description                                                                                     |
|------|-----------------------------------|-------------------------------------------------------------------------------------------------|
| node | `ExtractorDocumentNode &`         | A reference to the document node to be destroyed. Must have been created or owned by this processor’s `HtmlDocument`. |

---

## Returns

This function does not return a value.

| Return Type | Description |
|-------------|-------------|
| `void`      | No return value. Death of the node (if owned) happens as a side‑effect. |

---

## Exceptions / Errors

- **No exceptions** are thrown directly by `destroyNode`.
- If the downstream deletion logic in `destroyIfOwned<HtmlDocument>` throws (e.g. due to allocator failures or user‑defined destructor exceptions), they will propagate out of `destroyNode`.
- Passing a node **not** owned by this processor/`HtmlDocument` is safe: in that case `destroyIfOwned` simply does nothing, avoiding undefined behavior.

---

## Examples

### Example 1: Destroying a standalone leaf node

```cpp
// Suppose htmlProcessor has created a text node earlier:
HtmlDocumentProcessor htmlProcessor;
ExtractorDocumentNode* textNode = htmlProcessor.createTextNode("Hello, world!");

// ... process the text node ...

// Now that we no longer need it, destroy it to free memory:
htmlProcessor.destroyNode(*textNode);
// After this call, textNode is invalid and must not be dereferenced.
```

### Example 2: Cleaning up multiple section-nodes in a loop

```cpp
HtmlDocumentProcessor htmlProcessor;
// Split a document into section nodes for independent processing
std::vector<ExtractorDocumentNode*> sections = htmlProcessor.splitDocumentBySections(rootNode);

for (auto* section : sections) {
    processSection(*section);
    // Once processed, release the resources for this section node
    htmlProcessor.destroyNode(*section);
}
// After the loop, all section nodes have been safely destroyed.
```

---

## Notes

- **Ownership check**  
  The call to `destroyIfOwned<HtmlDocument>(node)` inspects internal metadata to verify that `node` was indeed created by the processor’s `HtmlDocument`. If not, the call is a no‑op.
  
- **Thread safety**  
  As a `const` method, `destroyNode` does not mutate the visible state of `HtmlDocumentProcessor`. Actual thread safety depends on the implementation of `destroyIfOwned` and the underlying document model’s synchronization guarantees.

- **Memory management**  
  This method is part of the manual memory management strategy for extracted-document nodes. Always pair your node‑creation calls (`createElement()`, `createTextNode()`, etc.) with a matching `destroyNode` when the node’s lifetime ends.

- **Exception safety**  
  No internal state is modified before destruction. If a destructor of the node or its children throws, the exception propagates; the `HtmlDocumentProcessor` remains in a valid state.

---

_End of documentation for `HtmlDocumentProcessor::destroyNode`._
```


# expandElementRecursive

# `expandElementRecursive`

## Overview
`expandElementRecursive` is a helper method used in HTML document processing to walk through an element tree recursively. Its primary purpose is to inspect each element, and whenever it encounters an `<img>` element whose `src` attribute contains an inline `data:` URI, it delegates to `expandDataUrl` to expand or replace that data URL within the current `ExtractorDocumentNode`. All descendant elements are traversed, ensuring that nested `<img>` tags with embedded data URLs are handled.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `node` | `ExtractorDocumentNode &` | The document node that represents the current processing context; updated by `expandDataUrl` when an inline image is expanded. |
| `elem` | `const HtmlElement &` | The HTML element currently being inspected. The method checks this element and all its descendants recursively. |
| `engine` | `const ExtractorEngine *` | Pointer to the extractor engine providing required configuration or services needed when expanding data URLs. |

## Returns
`void`  
This function does not return a value. Its effects are performed via side effects on `node` (and potentially through the extractor engine).

## Exceptions/Errors
- This method does not explicitly throw exceptions. Any exceptions would originate from invoked methods such as `expandDataUrl`, `elem.attribute`, or sibling traversal utilities; callers should ensure they handle exceptions thrown by those components if necessary.
- It assumes `elem` is a valid node; passing invalid or null elements may result in undefined behavior.

## Examples

### Example 1: Expanding data URL in an `<img>` element
```cpp
ExtractorDocumentNode node;
HtmlElement root = parseHtml("<html><body><img src=\"data:image/png;base64,...\" /></body></html>");
ExtractorEngine engine;

processor.expandElementRecursive(node, root, &engine);
```
This will locate the `<img>` element in the document, detect that the `src` attribute is a `data:` URI, and invoke `expandDataUrl` so the inline image data can be processed (e.g., converted to a binary attachment or cached resource).

### Example 2: Recursively processing nested elements
```cpp
HtmlElement root = parseHtml("<div><section><img src=\"data:image/svg+xml;base64,...\" /></section></div>");
processor.expandElementRecursive(node, root, &engine);
```
Even though the `<img>` lives inside several layers, the recursive traversal guarantees that it will be reached and expanded.

## Notes
- The recursion depth corresponds to the depth of the DOM tree; for very deep trees, ensure that the recursion stack is sufficient to avoid stack overflow.
- Only `<img>` elements with `src` attributes starting with `data:` are handled; other attributes or image sources are ignored intentionally.
- `expandDataUrl` is responsible for interpreting and storing the data URI. This method ensures it is called for every relevant element encountered in the tree.
- The method does not modify the structure of the tree itself; it simply traverses elements and triggers expansion logic when needed.

# expandDataUrl

## `expandDataUrl`

### Overview
`expandDataUrl` decodes a `data:` URI that embeds inline PNG image data and appends the decoded image as a child node to an existing `ExtractorDocumentNode`. It is used during HTML extraction to convert embedded PNG data URLs into concrete document nodes that downstream processing can consume.

### Parameters
| Name     | Type | Description |
|----------|------|-------------|
| `node` | `ExtractorDocumentNode &` | Reference to the parent document node that will receive the newly created child node containing the decoded image. |
| `data` | `QStringView` | The `data:` URI string to expand. The function expects the URI to begin with `data:` and to encode a PNG image. |
| `engine` | `const ExtractorEngine *` | Engine instance providing access to the document node factory used to create the new node. Must be non-null. |

### Returns
`void` – This method does not return a value. If the provided data cannot be processed (e.g., missing comma, unsupported MIME type), it exits early without modification.

### Exceptions / Errors
- No exceptions are explicitly thrown.
- Early returns occur when:
  - The URI lacks the comma separator between the header and data payload.
  - The header cannot be split into meaningful segments.
  - The MIME type is not `image/png`.
  - The `ExtractorEngine` or factory is expected to be valid (calling code should ensure this).

### Examples

#### Example 1: Expanding a Base64-encoded PNG data URI
```cpp
ExtractorDocumentNode rootNode;
QStringView pngDataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...";
processor.expandDataUrl(rootNode, pngDataUrl, engine);
// rootNode now contains a child node with the decoded PNG bytes
```
This example demonstrates processing a typical base64-encoded PNG data URI. The method strips the base64 marker, decodes the payload, and creates a child node with the extracted image data.

#### Example 2: Handling inline PNG data without base64
```cpp
ExtractorDocumentNode rootNode;
QStringView pngDataUrl = "data:image/png,%89PNG\r\n..."; // raw binary encoded as UTF-8 compatible stream
processor.expandDataUrl(rootNode, pngDataUrl, engine);
// Provided that the MIME type is "image/png", the raw payload is turned into a document node
```
Here, the data URI contains raw binary data (not flagged as base64). The function simply takes the payload directly, wraps it into a node, and appends it to the document tree.

### Notes
- Only `image/png` MIME type data URLs are supported. Any other MIME type causes an immediate return.
- The function locates the comma separator that splits the header from the payload. If the comma is missing or the header is empty, the function terminates silently.
- Base64-encoded payloads are detected by checking whether the last header component is `"base64"`. In that case, the payload undergoes base64 decoding. Otherwise, the payload is kept verbatim.
- The header extraction uses `data.mid(5, idx - 5)`, which assumes the `data:` prefix. Calling code should ensure that the provided `QStringView` starts with `data:` to avoid unexpected results.
- `ExtractorEngine::documentNodeFactory()` is used to create the resulting node. Any failure in the factory (e.g., returning `nullptr`) would be indicative of deeper issues; this method does not guard against such failures.
- Leading and trailing whitespace is removed from the payload before base64 decoding using `trimmed()`, ensuring valid base64 input.