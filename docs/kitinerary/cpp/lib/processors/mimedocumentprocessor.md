# contentMightBeEmail

```markdown
# `contentMightBeEmail`

## Overview
`contentMightBeEmail` inspects the beginning of a `QByteArray` to heuristically determine whether the data likely represents an email message. The function first checks for patterns typical of raw email headers (letters or hyphen characters followed by a colon) and, if that fails, falls back to detecting the traditional mbox “From ” separator line. This lightweight heuristic can be used to quickly gate email-specific processing without parsing the entire message.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `data` | `const QByteArray &` | Binary data whose prefix is evaluated to determine whether it represents email content. The function only inspects the initial bytes to make this decision.

## Returns
| Type | Description |
|------|-------------|
| `bool` | Returns `true` if the examined bytes resemble either a raw email header (letters or hyphen characters followed by a colon) or an mbox-style “From ” line; returns `false` otherwise.

## Exceptions/Errors
This function does not throw exceptions and does not produce error conditions. It performs constant-time inspection bounded by the leading portion of the data.

## Examples
```cpp
QByteArray rawHeader = "Subject: Welcome to Example\n...";
bool probablyEmail = contentMightBeEmail(rawHeader);
// probablyEmail == true
```

```cpp
QByteArray mboxEntry = "From sender@example.com Sun Jan  1 00:00:00 2023\n...";
bool mightBeMbox = contentMightBeEmail(mboxEntry);
// mightBeMbox == true
```

```cpp
QByteArray arbitrary = "{ \"name\": \"Example\" }";
bool isEmail = contentMightBeEmail(arbitrary);
// isEmail == false
```

## Notes
- The raw email detection loop only accepts alphabetic characters and hyphen (`-`) until it encounters a colon (`:`). This mirrors standard header syntax like `Subject:` or `Content-Type:`.
- The fallback uses `QByteArray::startsWith` to detect the mbox delimiter line “From ”, which is commonly used in mailbox files.
- This is a heuristic function meant for quick identification; it is not a full MIME parser and does not guarantee the content is a valid email.

# findHeader

```markdown
# `findHeader<T>`

```cpp
template <typename T>
const T* findHeader(const KMime::Content* content);
```

---

## Overview

`findHeader<T>` is a small, recursive helper function that walks up a MIME content tree (a `KMime::Content` and its ancestors) to locate the first occurrence of a specific header type `T`. If the header is not present in the given `content`, the function recurses into the parent until either the header is found or the root of the tree is reached.

This utility is particularly useful when you have a deeply nested MIME part (for example, in a multipart/alternative or multipart/mixed structure) and you need to locate a header that may have been defined on an enclosing part or at the top-level message.

---

## Template Parameters

| Parameter | Description                                                                  |
|:---------:|:-----------------------------------------------------------------------------|
| `T`       | The header class type to search for. Must inherit from `KMime::Headers::Generic`. Examples include `KMime::Headers::Subject`, `KMime::Headers::MessageID`, `KMime::Headers::ContentType`, etc. |

---

## Parameters

| Name      | Type                          | Description                                                                           |
|:---------:|:------------------------------|:--------------------------------------------------------------------------------------|
| `content` | `const KMime::Content*`       | Pointer to the `KMime::Content` instance where the search should begin. Must not be `nullptr`. |

---

## Return Value

| Type      | Description                                                                                               |
|:---------:|:----------------------------------------------------------------------------------------------------------|
| `const T*`| A pointer to the first header of type `T` found in `content` or one of its parents. Returns `nullptr` if no such header exists. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by this function.
- **Undefined Behavior** occurs if `content` is a null pointer (dereferencing a null pointer). It is the caller’s responsibility to ensure `content != nullptr`.
- A missing header is indicated by returning `nullptr` rather than throwing an exception.

---

## Examples

### Example 1: Retrieve the Subject Header

```cpp
#include <KMime/Content>
#include <KMime/Headers/Subject>
#include <iostream>

void printSubject(const KMime::Content* emailContent)
{
    // Attempt to find the Subject header in the current part or any parent
    const auto* subjectHdr = findHeader<KMime::Headers::Subject>(emailContent);

    if (subjectHdr) {
        std::cout << "Subject: "
                  << subjectHdr->asUnicodeString().toStdString()
                  << std::endl;
    } else {
        std::cout << "No Subject header found." << std::endl;
    }
}
```

### Example 2: Find Message‑ID in a Nested MIME Structure

```cpp
#include <KMime/Content>
#include <KMime/Headers/MessageID>
#include <iostream>

// Given a deeply nested part, locate the top-level Message‑ID header
void showMessageID(const KMime::Content* nestedPart)
{
    const auto* msgIdHdr = findHeader<KMime::Headers::MessageID>(nestedPart);

    if (msgIdHdr) {
        std::cout << "Message‑ID: "
                  << msgIdHdr->id().toString().toStdString()
                  << std::endl;
    } else {
        std::cout << "Message‑ID header not found anywhere in the tree." << std::endl;
    }
}
```

---

## Notes

- **Tail Recursion**: The implementation is tail‑recursive. It first checks the current content for the header; if not found and a parent exists, it recurses into the parent.
- **Single Instance**: Only the first instance of the header type `T` is returned. If a part contains multiple headers of the same type, only the first is considered.
- **Recursion Depth**: In extremely deep MIME hierarchies, recursion may lead to a stack overflow. Typical email structures are shallow enough that this is not a concern.
- **Pointer Lifetime**: The returned pointer is owned by the `KMime::Content` tree. Do **not** delete it or store it beyond the lifetime of the original `KMime::Content` object.
- **Preconditions**: Always ensure `content` is not `nullptr` before calling `findHeader<T>`, otherwise undefined behavior will occur.

---

## Source Code

```cpp
template <typename T>
const T* findHeader(const KMime::Content* content)
{
    // Attempt to retrieve header of type T in the current content
    const auto header = content->header<T>();
    
    // If we found it here, or there is no parent to search, return it (possibly nullptr)
    if (header || !content->parent()) {
        return header;
    }
    
    // Otherwise recurse into the parent
    return findHeader<T>(content->parent());
}
```
```

# canHandleData

# `MimeDocumentProcessor::canHandleData`

## Overview
Determines whether the `MimeDocumentProcessor` is capable of processing a given data blob by using lightweight heuristics. The method returns `true` if the binary content resembles an email message or if the provided filename has a recognized email-related extension (`.eml` or `.mbox`). This check is a gating step before attempting more expensive parsing operations, ensuring that only plausible email inputs are fed into the processor.

## Parameters

| Name         | Type                          | Description |
|--------------|-------------------------------|-------------|
| `encodedData` | `const QByteArray &`          | Binary payload whose prefix is inspected to infer whether it might already represent email content. The heuristic uses `contentMightBeEmail` to perform this analysis. |
| `fileName`    | `QStringView`                 | Optional filename associated with the data. The function checks whether the filename ends with `.eml` or `.mbox` (case-insensitive) to further determine if the data should be handled as an email document. |

## Returns

| Type | Description |
|------|-------------|
| `bool` | Returns `true` if either the data appears to be email content (per `contentMightBeEmail`) or the filename has an email-centric extension (`.eml`/`.mbox`). Returns `false` otherwise, indicating the processor should not handle the data. |

## Exceptions/Errors
This method is exception-safe and does not throw. It relies on constant-time checks (`contentMightBeEmail` inspection and `QStringView::endsWith`) and therefore will not produce runtime errors under normal circumstances.

## Examples

```cpp
QByteArray rawHeader = "Subject: Meeting\nFrom: alice@example.com\n...\n";
QString fileName = "invitation.eml";
MimeDocumentProcessor processor;
bool canProcess = processor.canHandleData(rawHeader, fileName);
// canProcess == true because the data looks like email and filename has .eml extension
```

```cpp
QByteArray jsonData = "{ \"name\": \"Example\" }";
QString fileName = "data.json";
MimeDocumentProcessor processor;
bool canProcess = processor.canHandleData(jsonData, fileName);
// canProcess == false because neither content nor filename indicate email
```

## Notes
- The `contentMightBeEmail` helper performs the core heuristic: it checks for typical email header syntax (letters and hyphens followed by a colon) and an mbox “From ” delimiter.
- Filename checks use `QStringView::endsWith` with `Qt::CaseInsensitive` and `QLatin1StringView` to ensure extension matching is robust across locales and case variations.
- This method is designed as a quick filter; subsequent processing stages should still validate and parse the content fully before further actions.

# createNodeFromData

### `createNodeFromData`

#### Overview
`createNodeFromData` constructs an `ExtractorDocumentNode` from raw MIME message data, decoding the content, validating message structure, parsing headers, and capturing the message date (if any). This method is part of `MimeDocumentProcessor` and is used to convert encoded MIME payloads into structured nodes that downstream extractors or processors can consume.

#### Parameters
| Name | Type | Description |
| --- | --- | --- |
| `encodedData` | `const QByteArray &` | Raw MIME content that is CRLF-terminated. The method converts CRLF line endings to LF, initializes a `KMime::Message`, and parses headers/body from this byte sequence. |

#### Returns
- **Type**: `ExtractorDocumentNode`
- **Description**: A node that wraps the parsed `KMime::Message`, holding ownership via `Internal::OwnedPtr`. If the provided data lacks a valid header or body, the method returns an empty node. When the MIME message contains a `Date` header, the node’s context datetime is set accordingly.

#### Exceptions / Errors
- No exceptions are thrown explicitly within this method.
- The method returns an empty `ExtractorDocumentNode` if the MIME data does not produce both a message header and body. Clients should check for validity before usage.
- Responsibility for clean-up of the allocated `KMime::Message` is transferred to the node via `Internal::OwnedPtr`; however, if the data is invalid (missing header/body), the message is deleted to avoid leaks.

#### Examples

**Example 1 – Basic usage**
```cpp
MimeDocumentProcessor processor;
QByteArray rawMessage = ...; // MIME message read from file or network
ExtractorDocumentNode node = processor.createNodeFromData(rawMessage);

if (node.isValid()) {
    // proceed with extraction logic
    auto date = node.contextDateTime();
    // ...
}
```

**Example 2 – Handling invalid data**
```cpp
MimeDocumentProcessor processor;
QByteArray corruptData = "Not a MIME message";
ExtractorDocumentNode node = processor.createNodeFromData(corruptData);

if (!node.isValid()) {
    qWarning() << "Failed to create node: invalid MIME structure";
    // fallback logic
}
```

#### Notes
- The method relies on `KMime::CRLFtoLF` to normalize line endings before parsing.
- Header and body presence are validated before calling `parse()` to avoid unnecessary work on malformed input.
- When a `Date` header is found, it populates the node’s context date-time, facilitating chronological processing further down the pipeline.
- Ownership of the parsed message is handed over to the node using `Internal::OwnedPtr<const KMime::Content>`, ensuring exception-safe lifetime management without requiring manual deletions.

# createNodeFromContent

# `createNodeFromContent`

## Overview
`createNodeFromContent` is a helper method in `MimeDocumentProcessor` responsible for constructing an `ExtractorDocumentNode` from decoded MIME data. It safely extracts either a `KMime::Content` or `KMime::Message` pointer from the provided `QVariant`, initializes the node with that content, and propagates the message’s Date header (if available) into the node’s contextual metadata. This is useful when transforming decoded MIME payloads into a canonical representation for further processing (e.g., indexing or metadata extraction).

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `decodedData` | `const QVariant &` | A variant that holds decoded MIME data. The method expects this to contain either `const KMime::Content*`, `const KMime::Message*`, or their non-const equivalents. |

## Returns
| Type | Description |
| --- | --- |
| `ExtractorDocumentNode` | A document node initialized with the extracted MIME content. If the input does not contain any valid content pointers, an empty/default-constructed node is returned. The node’s context date/time is set when the underlying MIME content exposes a `Date` header. |

## Exceptions / Errors
- This method does not throw exceptions.
- Instead of throwing, it performs null checks: if no valid `KMime` content/message pointer can be extracted, it returns an empty `ExtractorDocumentNode`.

## Examples

### Example 1 – Basic usage
```cpp
QVariant decoded = ...; // Received from a decoder that returns KMime::Message*
ExtractorDocumentNode node = processor.createNodeFromContent(decoded);
if (node.isEmpty()) {
    qWarning() << "Failed to build document node from decoded data";
} else {
    // Process with extractor framework
}
```

### Example 2 – Working with Date context
```cpp
KMime::Content *content = parseMimeContent(rawMimeData);
QVariant decoded = QVariant::fromValue(content);
ExtractorDocumentNode node = processor.createNodeFromContent(decoded);
if (!node.isEmpty()) {
    qDebug() << "Content date context:" << node.contextDateTime();
}
```

## Notes
- The method relies on `QVariant::value<T>()` to retrieve pointers. Both const and non-const variants are queried for backward compatibility (`const KMime::Content*`, `const KMime::Message*`, followed by non-const counterparts).
- The TODO comment indicates that non-const retrievals exist for legacy support and may be removed in the future once callers are updated to provide const pointers.
- Date propagation depends on `findHeader<KMime::Headers::Date>(content)`; if the header is missing, the resulting node simply lacks contextual date metadata.
- Empty nodes are returned in case of missing content rather than signaling an error status, keeping the API lightweight and side-effect-free.

# expandContentNode

# `expandContentNode`

Expands a given MIME content part into an `ExtractorDocumentNode` child and appends it to a parent node. Based on the content’s type, disposition, and structure (plain text, HTML, embedded message, or attachment), it picks an appropriate representation (text, HTML, binary, or nested message) and returns the newly created child node.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Usage Examples](#usage-examples)  
7. [Notes](#notes)  

---

## Overview

The `expandContentNode` function processes a single `KMime::Content` part and generates an appropriate `ExtractorDocumentNode` based on:

- **MIME type** (plain text vs. HTML vs. message/rfc822),
- **Filename** (from `Content-Type` or `Content-Disposition`),  
- **Nested messages** (RFC‑822 encapsulated messages),
- Fallback to raw body data for attachments and binary parts.

The newly created node is appended as a child to the given parent node and also returned for further chaining or inspection.

---

## Function Signature

```cpp
static ExtractorDocumentNode
expandContentNode(ExtractorDocumentNode &parent,
                  const KMime::Content *content,
                  const ExtractorEngine *engine);
```

---

## Parameters

| Name     | Type                                     | Description                                                                                      |
|:---------|:-----------------------------------------|:-------------------------------------------------------------------------------------------------|
| `parent` | `ExtractorDocumentNode &`                | Reference to the parent document node to which the generated child will be appended.             |
| `content`| `const KMime::Content *`                 | Pointer to the MIME content part to be expanded. Must not be `nullptr`.                          |
| `engine` | `const ExtractorEngine *`                | Pointer to the extraction engine (used to create new nodes via its `DocumentNodeFactory`).       |

---

## Return Value

**Type:** `ExtractorDocumentNode`

Returns the newly created child node that was appended to `parent`. This child node represents the processed content part.

---

## Exceptions / Error Handling

- **Undefined Behavior** if `content == nullptr` or `engine == nullptr`.  
- Underlying calls may throw (e.g., `createNode()` might throw if memory allocation fails).  
- No explicit exception is thrown by `expandContentNode` itself; invalid or missing MIME data simply lead to the “raw body” fallback branch.

> **Recommendation:** Validate that both `content` and `engine` are non-null before calling this function to avoid undefined behavior.

---

## Usage Examples

### Example 1: Expanding a Plain‑Text Part

```cpp
#include <KMime/Content>
#include <ExtractorEngine>
#include <ExtractorDocumentNode>

// Assume engine and topLevelNode are already set up:
ExtractorDocumentNode topLevelNode;
const ExtractorEngine *engine = /* ... */;
KMime::Content::Ptr plainPart = /* build or parse a text/plain part */;

// Expand and retrieve the generated plain-text node:
ExtractorDocumentNode plainChild =
    expandContentNode(topLevelNode, plainPart.get(), engine);

// Inspect or further modify
qDebug() << "Appended child media type:" << plainChild.mediaType();
```

### Example 2: Handling an HTML Part and an Attachment

```cpp
#include <KMime/Content>
#include <ExtractorEngine>
#include <ExtractorDocumentNode>

// Setup
ExtractorDocumentNode emailNode;
const ExtractorEngine *engine = /* ... */;

// 1. HTML body
KMime::Content::Ptr htmlPart = /* Content with text/html payload */;
ExtractorDocumentNode htmlChild =
    expandContentNode(emailNode, htmlPart.get(), engine);

// 2. File attachment (application/pdf)
KMime::Content::Ptr pdfPart = /* Content with application/pdf and filename “invoice.pdf” */;
ExtractorDocumentNode attachmentChild =
    expandContentNode(emailNode, pdfPart.get(), engine);

// Output appended nodes count
qDebug() << "Total children:" << emailNode.childCount();
```

---

## Notes

1. **Filename Determination**  
   - First attempts to use `Content-Type: name="..."`.  
   - If empty, falls back to `Content-Disposition: filename="..."`.  
   - If still empty and the part is not plain text or HTML, it uses an empty string (raw data).

2. **Content-Type Branching**  
   ```cpp
   if ((isPlainText && noFilename) || (noContentType && isTopLevel))
       → plain text
   else if (isHTMLText)
       → HTML
   else if (bodyIsMessage)
       → nested RFC‑822 message
   else
       → raw body (attachments, binary)
   ```

3. **Top‑Level Fallback**  
   If the content has no MIME type but is marked top‑level (e.g., the entire message is treated as one part), it is treated as plain text.

4. **DocumentNodeFactory**  
   All new nodes are created via:
   ```cpp
   engine->documentNodeFactory()->createNode(payload, mediaTypeOrFilename);
   ```
   Ensure the factory is properly initialized in your `ExtractorEngine`.

5. **Performance Considerations**  
   - `decodedText()` and `decodedBody()` perform decoding (e.g., Base64, Quoted‑Printable).  
   - For large attachments, you may want to stream or buffer them rather than holding the entire payload in memory.

6. **Thread Safety**  
   This function is **not** inherently thread‑safe. Synchronize access to shared nodes or engines if used across threads.

---

*Document generated on: YYYY-MM-DD*  
*© Your Company / Project Name*

# expandContentNodeRecursive

# `expandContentNodeRecursive`

Recursively expands a MIME content tree (`KMime::Content`) into an `ExtractorDocumentNode` hierarchy.  
At each node, it delegates leaf‐node processing (plain text, HTML, attachments, nested messages) to `expandContentNode`.  
It also provides special handling for `multipart/related` HTML bodies by inlining image parts into the corresponding HTML node.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Usage Examples](#usage-examples)  
   - [Example 1: Simple Recursion with Text and Attachment Parts](#example-1-simple-recursion-with-text-and-attachment-parts)  
   - [Example 2: Handling `multipart/related` with Inline Images](#example-2-handling-multipartrelated-with-inline-images)  
7. [Notes](#notes)  

---

## Overview

`expandContentNodeRecursive` traverses a MIME part tree and builds a parallel tree of `ExtractorDocumentNode` instances. For each part:

- **Leaf or no‐type parts**: Delegates directly to `expandContentNode`.
- **Nested messages** (`message/rfc822`): Creates a dedicated node and does **not** recurse inside.
- **General multipart**: Recursively descends into each child.
- **Special case**: For `multipart/related` bodies with `type="text/html"`, it first expands the HTML part, then inlines all other parts (typically images) under the HTML node, setting their CID as the node location.

This function allows the extractor engine to coherently represent complex MIME structures—including attachments, inline images, and embedded messages—in a tree of document nodes.

---

## Function Signature

```cpp
static void expandContentNodeRecursive(
    ExtractorDocumentNode &parent,
    const KMime::Content    *content,
    const ExtractorEngine   *engine
);
```

---

## Parameters

| Name      | Type                           | Description                                                                                                          |
|:----------|:-------------------------------|:---------------------------------------------------------------------------------------------------------------------|
| `parent`  | `ExtractorDocumentNode &`      | The parent document node under which new children will be appended.                                                  |
| `content` | `const KMime::Content *`       | Pointer to the MIME content part to process. Must not be `nullptr`.                                                  |
| `engine`  | `const ExtractorEngine *`      | Pointer to the extractor engine, used to create new document nodes via its `DocumentNodeFactory`. Must not be `nullptr`. |

---

## Return Value

**Type:** `void`  

This function does not return a value. All newly created child nodes are appended to the supplied `parent` node.

---

## Exceptions / Error Handling

- **Undefined Behavior** if `content == nullptr` or `engine == nullptr`.  
- Underlying calls to `expandContentNode(...)` or the document‐node factory may throw (e.g., memory allocation failures).  
- Malformed or unexpected MIME structure simply leads to fallback branches in `expandContentNode`. No additional exceptions are raised by this function itself.

> **Tip:** Always validate pointers before calling and surround calls with appropriate exception handling if your environment may throw on allocation or decoding errors.

---

## Usage Examples

### Example 1: Simple Recursion with Text and Attachment Parts

This example demonstrates processing a basic email with a plain‐text body and a PDF attachment.

```cpp
#include <KMime/Content>
#include <ExtractorEngine>
#include <ExtractorDocumentNode>

// Assume `engine` and `rootNode` are already initialized:
ExtractorDocumentNode rootNode;
const ExtractorEngine *engine = /* ... */;

// Parse or build your MIME message:
KMime::Content::Ptr message = parseMimeMessage(rawEmailData);

// Recursively expand all parts under rootNode:
expandContentNodeRecursive(rootNode, message.get(), engine);

// After this call, rootNode will have children for the text body and the PDF attachment.
// You can inspect or process them further:
for (auto &child : rootNode.children()) {
    qDebug() << "Child media type:" << child.mediaType()
             << "Filename/location:" << child.location();
}
```

---

### Example 2: Handling `multipart/related` with Inline Images

This example shows how an HTML part with inline images is handled—all images become children of the HTML node, and their Content-ID is set as the node location.

```cpp
#include <KMime/Content>
#include <ExtractorEngine>
#include <ExtractorDocumentNode>

// Setup engine and top‐level node:
ExtractorDocumentNode emailNode;
const ExtractorEngine *engine = /* ... */;

// Parse a MIME message containing multipart/related (HTML + images):
KMime::Content::Ptr relatedPart = parseMimeMessage(rawHtmlWithInlineImages);

// Recursively expand. The inline images will appear under the HTML node.
expandContentNodeRecursive(emailNode, relatedPart.get(), engine);

// Locate the HTML node and its images:
for (auto &child : emailNode.children()) {
    if (child.mediaType() == QLatin1String("text/html")) {
        qDebug() << "Found HTML node with" << child.childCount() << "inline image(s):";
        for (auto &imgNode : child.children()) {
            qDebug() << " - Image CID/location:" << imgNode.location();
        }
    }
}
```

---

## Notes

1. **Dependency**  
   Internally, this function calls `expandContentNode(parent, content, engine)` to handle individual leaf parts (text, HTML, attachments, nested messages).

2. **Stopping Criteria**  
   - If a part has **no Content-Type** or **no children**, it is treated as a leaf.  
   - If `child->bodyIsMessage()` is true (i.e., `message/rfc822`), it is **not** recursed into; instead, a standalone node is created.

3. **`multipart/related` Special Logic**  
   - Only applies when `Content-Type: multipart/related; type="text/html"` and at least two children.  
   - The first child must be an HTML part. That HTML node becomes the parent for all subsequent parts (images).  
   - Each image node’s `location` is set to its `Content-ID`, enabling proper inline‐image resolution in HTML.

4. **Performance**  
   - Deeply nested or large multipart messages may cause significant recursion depth.  
   - Decoding and node creation may allocate large buffers for attachments—consider streaming large binaries if memory is a concern.

5. **Thread Safety**  
   - **Not thread-safe** by itself. Synchronize access if multiple threads share the same `ExtractorDocumentNode` tree or engine.

6. **Literal Suffix `_L1`**  
   The code uses a Qt literal operator (`"text/html"_L1`) for efficient `QByteArray` or `QLatin1String` construction.

---

*Document generated on: YYYY‑MM‑DD*  
*© Your Company / Project Name*

# expandNode

# `MimeDocumentProcessor::expandNode`

Recursively expands a MIME‐based `ExtractorDocumentNode` by delegating to the internal MIME‐tree walker.  
`expandNode` is the entry point that ties an `ExtractorDocumentNode` to its underlying `KMime::Content` and then builds out the full node hierarchy (text, HTML, attachments, inline images, nested messages, etc.).

---

## Function Signature

```cpp
void MimeDocumentProcessor::expandNode(
    ExtractorDocumentNode &node,
    const ExtractorEngine *engine
) const;
```

---

## Overview

`expandNode` is a thin wrapper that:

1. Retrieves the `KMime::Content*` stored in the given `ExtractorDocumentNode`.  
2. Invokes the recursive expansion routine `expandContentNodeRecursive`, which walks the entire MIME tree and generates a parallel hierarchy of document nodes for text bodies, HTML bodies, attachments, inline images, nested messages, and other MIME parts.

Use this method when you have already created or parsed an `ExtractorDocumentNode` whose `content()` points to a valid `KMime::Content` and you want to fully populate its children.

---

## Parameters

| Name     | Type                          | Description                                                                                     |
|:---------|:------------------------------|:------------------------------------------------------------------------------------------------|
| `node`   | `ExtractorDocumentNode &`     | The target document node. Must already wrap a valid `KMime::Content*`. New child nodes will be appended here. |
| `engine` | `const ExtractorEngine *`     | Pointer to the extractor engine, used to create new document nodes and to drive content decoding. Must not be `nullptr`. |

---

## Return Value

**Type:** `void`  
<br>
This method does **not** return a value. All newly created nodes are appended as children of `node`.

---

## Exceptions / Error Handling

- **Undefined Behavior** if:
  - `node.content<const KMime::Content*>()` returns `nullptr`.
  - `engine` is `nullptr`.
- Underlying calls to `expandContentNodeRecursive` (and ultimately `expandContentNode`) may throw on memory allocation failures or malformed MIME data.
- No internal `try/catch` is performed; callers should ensure pointers are valid and may wrap the call in exception‐safety constructs if desired.

---

## Usage Examples

### Example 1: Expanding a Parsed MIME Message

Process a parsed MIME message into an `ExtractorDocumentNode` tree. After expansion, you can inspect or transform each part:

```cpp
#include <KMime/Content>
#include <ExtractorEngine>
#include <ExtractorDocumentNode>
#include <MimeDocumentProcessor>

// Assume you have raw email data and an initialized engine:
QByteArray rawEmailData = loadEmailFromDisk();
const ExtractorEngine *engine = /* … */;

// Parse the raw data into a KMime tree:
KMime::Content::Ptr topLevelContent = KMime::Content::Ptr(new KMime::Content);
topLevelContent->setContent(rawEmailData);
topLevelContent->parse();

// Create the root document node and attach the parsed content:
ExtractorDocumentNode rootNode(/* parent = nullptr, factory = engine->documentNodeFactory() */);
rootNode.setContent(topLevelContent.data());

// Expand the entire MIME tree under rootNode:
MimeDocumentProcessor processor;
processor.expandNode(rootNode, engine);

// Iterate through the top‐level parts:
for (const auto &child : rootNode.children()) {
    qDebug() << "Part media type:" << child.mediaType()
             << " filename/location:" << child.location();
}
```

### Example 2: Handling `multipart/related` HTML with Inline Images

An HTML email with embedded (inline) images will produce an HTML node whose children are the image parts (with their CIDs as locations):

```cpp
#include <KMime/Content>
#include <ExtractorEngine>
#include <ExtractorDocumentNode>
#include <MimeDocumentProcessor>

// Setup:
const ExtractorEngine *engine = /* … */;
ExtractorDocumentNode emailNode(/* parent = nullptr, factory = engine->documentNodeFactory() */);

// Parse a multipart/related message from raw data:
KMime::Content::Ptr relatedMsg = parseMimeMessage(rawHtmlWithInlineImages);

// Associate the parsed content:
emailNode.setContent(relatedMsg.data());

// Expand the MIME tree; inline images will be nested under the HTML node:
MimeDocumentProcessor processor;
processor.expandNode(emailNode, engine);

// Find the HTML node and list its inline images:
for (auto &child : emailNode.children()) {
    if (child.mediaType() == QLatin1String("text/html")) {
        qDebug() << "HTML node found with" << child.childCount() << "inline images:";
        for (auto &imgNode : child.children()) {
            qDebug() << "  - Image CID/location:" << imgNode.location();
        }
    }
}
```

---

## Notes

1. **Delegation to Recursive Walker**  
   Internally, `expandNode` calls:
   ```cpp
   const auto content = node.content<const KMime::Content*>();
   expandContentNodeRecursive(node, content, engine);
   ```
   All of the heavy lifting (leaf‐node extraction, multipart handling, nested messages, inline images in `multipart/related`, etc.) is performed by `expandContentNodeRecursive`.

2. **Leaf vs. Multipart**  
   - **Leaf parts** (plain text, HTML, attachments) and `message/rfc822` are handled by `expandContentNode`.  
   - **Multipart parts** are descended into recursively.  
   - **`multipart/related` with `type="text/html"`** inlines images under the HTML node and sets each image node’s location to its Content‑ID.

3. **Pointer Validity**  
   - `node` must already wrap a valid `KMime::Content*` (non‐null).  
   - `engine` must be a valid pointer to an initialized `ExtractorEngine`.

4. **Performance & Memory**  
   - Deep MIME trees will increase recursion depth.  
   - Large attachments may consume significant memory—consider streaming large payloads if supported.

5. **Thread Safety**  
   - Not thread‐safe if the same `ExtractorDocumentNode` tree or `ExtractorEngine` is accessed concurrently.  
   - Synchronize externally if needed.

---

*Document generated on: YYYY‑MM‑DD*  
*© Your Company / Project Name*

# matchHeader

```markdown
# `matchHeader` Documentation

## Overview
`matchHeader` traverses a MIME structure to determine whether a specific header of interest matches the criteria defined by an `ExtractorFilter`. It inspects the immediate headers of a `KMime::Content` node and, if no match is found, recursively checks parent nodes until it either finds a matching header or exhausts the ancestry. This helper allows filters to be applied consistently throughout nested MIME parts.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `content` | `const KMime::Content *` | Pointer to the MIME content node whose headers should be inspected. If `nullptr`, the function immediately returns `false`. |
| `headerType` | `QByteArrayView` | The type/name of the header (e.g., `"Subject"` or `"From"`) to look for within each inspected content node. The comparison uses the KMime header-type matching logic. |
| `filter` | `const ExtractorFilter &` | Filter object that encapsulates the matching logic (typically a string search, regex, or other predicate) to be applied against the textual representation of each header encountered. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if any inspected header (on the current content or any ancestor) both matches the specified `headerType` and satisfies the provided `filter`; `false` otherwise. |

## Exceptions / Errors
- The function itself does not throw exceptions.
- It implicitly handles invalid inputs by returning `false` when `content` is `nullptr` or when the header traversal does not find a match.
- It relies on `KMime::Content` methods (`headers()`, `parent()`, `asUnicodeString()`) and assumes they are well-behaved; any exceptions emitted by those methods would propagate to the caller depending on KMime implementation.

## Examples

### Example 1: Searching for a Subject Matching a Keyword
```cpp
const KMime::Content *messageContent = ...; // previously parsed email
ExtractorFilter filter = ExtractorFilter::fromSubstring("Urgent");

if (matchHeader(messageContent, "Subject", filter)) {
    qDebug() << "The message has an urgent subject!";
}
```
In this example, the function searches starting from `messageContent` and walks up through parent MIME parts to see if any `"Subject"` header contains the substring `"Urgent"`.

### Example 2: Verifying the Presence of a Specific From Address
```cpp
const KMime::Content *replyPart = ...; // nested MIME part within a reply
ExtractorFilter filter = ExtractorFilter::fromRegex(QRegularExpression(".*@example\\.com$"));

if (!matchHeader(replyPart, "From", filter)) {
    qDebug() << "This thread does not originate from an example.com address.";
}
```
Here, the function checks every `"From"` header from the provided part up to the root message, confirming whether the sender matches the specified regular expression.

## Notes
- The function is `[[nodiscard]]`, emphasizing that the boolean result should not be ignored when calling it.
- Header comparison uses KMime’s header-type system (`hdr->is(headerType)`) to support case-insensitive matching and header equivalence semantics.
- `asUnicodeString()` is used to obtain a `QString` representation before passing it to `ExtractorFilter::matches`, allowing filters to operate in a Unicode-aware context.
- Recursion terminates when either a matching header is found or when `content` becomes `nullptr` (after climbing past the root), preventing infinite loops.
- Because it inspects ancestors, the function is suitable for cases where headers might be inherited or repeated in nested MIME parts.
```

# matches

```markdown
# `MimeDocumentProcessor::matches`

## Overview
The `matches` method of `MimeDocumentProcessor` checks whether a given MIME document node contains a header whose name and value satisfy the criteria defined by an `ExtractorFilter`. Internally, it retrieves the `KMime::Content` pointer from the document node and delegates the actual header‑matching logic to the `matchHeader` helper, which traverses the MIME part (and its ancestors) to find a matching header.

---

## Function Signature
```cpp
bool MimeDocumentProcessor::matches(
    const ExtractorFilter &filter,
    const ExtractorDocumentNode &node
) const;
```

---

## Parameters

| Name    | Type                             | Description                                                                                                                                         |
|---------|----------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| filter  | `const ExtractorFilter &`        | Defines both **which header** to look up (`filter.fieldName()`) and **how** to match its value (e.g., substring, regex, or other predicate).        |
| node    | `const ExtractorDocumentNode &`  | Represents a node in the parsed MIME document tree.  Provides access to the underlying `KMime::Content*` from which header inspection begins.       |

---

## Returns

| Type    | Description                                                                                                                           |
|---------|---------------------------------------------------------------------------------------------------------------------------------------|
| `bool`  | `true` if **any** inspected header (on the specified node **or** any of its ancestor MIME parts) both matches the header name (`fieldName`) and satisfies the filter; `false` otherwise. |

---

## Exceptions / Errors

- The method itself is **non‑throwing**—it does not explicitly throw any exceptions.
- If `node.content<const KMime::Content*>()` yields `nullptr`, the call to `matchHeader` will immediately return `false`.
- Any exceptions from `KMime::Content` methods (e.g., malformed headers) or from `ExtractorFilter` evaluation (e.g., invalid regex) will propagate to the caller.

---

## Examples

### Example 1: Simple Subject‑Line Filter
```cpp
#include "MimeDocumentProcessor.h"
#include "ExtractorFilter.h"
#include "ExtractorDocumentNode.h"

// ...

// 1. Instantiate the processor and parse your email/message into a document node.
MimeDocumentProcessor processor;
ExtractorDocumentNode rootNode = parseMimeMessage(rawData);

// 2. Build an ExtractorFilter for the Subject header containing "Urgent".
ExtractorFilter subjectFilter = ExtractorFilter::fromSubstring("Urgent");
subjectFilter.setFieldName("Subject");

// 3. Test for a matching header.
if (processor.matches(subjectFilter, rootNode)) {
    qDebug() << "This email has an urgent subject line!";
} else {
    qDebug() << "No urgent subject found.";
}
```

### Example 2: Regex‑Based From‑Address Check on a Nested Part
```cpp
#include <QRegularExpression>

// ...

MimeDocumentProcessor processor;
ExtractorDocumentNode nestedNode = findNestedMimePart(rootNode, /*some criteria*/);

// Create a regex filter for "From" headers ending in "@example.com"
ExtractorFilter fromFilter = ExtractorFilter::fromRegex(QRegularExpression(".*@example\\.com$"));
fromFilter.setFieldName("From");

if (processor.matches(fromFilter, nestedNode)) {
    qDebug() << "Found a sender from example.com in this part or its ancestors.";
} else {
    qDebug() << "No example.com sender detected here.";
}
```

---

## Notes
- **Delegation to `matchHeader`**  
  This method simply pulls the `KMime::Content*` out of the document node and calls `matchHeader(...)`, which performs a recursive header lookup.
- **UTF‑8 Encoding of Header Name**  
  The header name is taken from `filter.fieldName().toUtf8()` to satisfy KMime’s header‑type lookup requirements.
- **Ancestor Traversal**  
  Because `matchHeader` climbs up through parent MIME parts, headers inherited or repeated in nested parts will all be inspected.
- **Const‑Correctness & Side‑Effects**  
  The method is marked `const` and does not modify the `MimeDocumentProcessor` or the document node.
- **Early Return on Null Content**  
  If the document node does not wrap any `KMime::Content` (i.e. returns `nullptr`), the result is immediately `false`.

---
```

---

### Related
For full details on how header traversal and comparison is implemented, see the [`matchHeader(const KMime::Content*, QByteArrayView, const ExtractorFilter&)`](#matchHeader) documentation.
```

# destroyNode

```markdown
# `destroyNode`

---

## Overview

The `destroyNode` method is part of the `MimeDocumentProcessor` class. It is responsible for safely releasing (i.e. destroying) a parsed MIME node when that node is owned by the processor. Internally, it delegates the deletion logic to the `destroyIfOwned<const KMime::Content>` helper, ensuring that only nodes which the processor originally allocated will be freed. This helps prevent double‐deletion and dangling‐pointer scenarios when working with `KMime::Content` objects in a larger MIME parsing workflow.

---

## Declaration

```cpp
void MimeDocumentProcessor::destroyNode(ExtractorDocumentNode &node) const;
```

---

## Parameters

| Name | Type                                | Description                                                                 |
|------|-------------------------------------|-----------------------------------------------------------------------------|
| node | `ExtractorDocumentNode &`           | A reference to the document‐node to be destroyed. If this node wraps a pointer to a `KMime::Content` object that this processor owns, the content will be deleted and the node invalidated. |

---

## Returns

**Type:** `void`

This function does not return any value.

---

## Exceptions / Errors

- This method itself does **not** throw exceptions under normal operation.
- Any exception behavior would be inherited from `destroyIfOwned` (which, in typical implementations, simply checks ownership and deletes; it does not throw).
- It is the caller’s responsibility to ensure that `node` is a valid, non-null `ExtractorDocumentNode` reference.

---

## Examples

Below are two typical usage scenarios for `destroyNode`.

### Example 1: Cleaning up a single node

```cpp
#include "MimeDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <memory>

int main()
{
    MimeDocumentProcessor processor;

    // Imagine you have parsed a MIME part into an ExtractorDocumentNode:
    ExtractorDocumentNode contentNode = processor.parseContentPart(someMimeContent);
    
    // … use contentNode for extraction or indexing …

    // Once done, explicitly destroy it to free KMime::Content if owned:
    processor.destroyNode(contentNode);

    // contentNode is now invalidated; do not use it after this point.
    return 0;
}
```

### Example 2: Batch destruction of multiple nodes

```cpp
#include "MimeDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <vector>

void cleanupAllNodes(MimeDocumentProcessor &processor,
                     std::vector<ExtractorDocumentNode> &nodes)
{
    for (auto &node : nodes) {
        // Only destroy nodes that wrap KMime::Content the processor owns.
        processor.destroyNode(node);
    }
    // After this call, each node in 'nodes' is invalidated.
}

int main()
{
    MimeDocumentProcessor processor;
    std::vector<ExtractorDocumentNode> nodes = processor.parseAllParts(rawMimeMessage);

    // Process nodes...
    
    // Clean up at once:
    cleanupAllNodes(processor, nodes);
    return 0;
}
```

---

## Notes

- **Ownership semantics**  
  - `destroyIfOwned<T>` will only delete the underlying `KMime::Content` pointer if this processor originally allocated it. Nodes borrowed or referenced from an outside context will remain untouched.
  - After calling `destroyNode`, the `ExtractorDocumentNode` should be considered invalid (the internal pointer may be set to null).

- **Thread safety**  
  - This method is `const` with respect to the `MimeDocumentProcessor` instance, but it mutates the passed‐in `ExtractorDocumentNode`. If you share nodes across threads, ensure proper synchronization.

- **Integrations**  
  - This fits into a larger MIME‐parsing pipeline: you typically parse a tree of `ExtractorDocumentNode` instances (via methods such as `parseContentPart` or `parseAllParts`), extract or index the payload, and then tear down the owned nodes to reclaim memory.

- **Performance considerations**  
  - Deletion cost is proportional to the size of the `KMime::Content` object being freed. Batch‐destroying a large number of nodes at once may have a more predictable performance profile than interleaving deletion and parsing.

---

*End of documentation for `destroyNode`.*
```