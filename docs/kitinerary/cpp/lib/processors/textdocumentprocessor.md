# canHandleData

# `canHandleData`

Determines whether a given data buffer or file name suggests a text document that can be processed. It checks for the absence of non‑whitespace control characters in the raw data or the `.txt` file extension (case‑insensitive).

---

## Overview

`TextDocumentProcessor::canHandleData` inspects the provided byte array (`encodedData`) to detect any non‑whitespace control characters. If none are found, it assumes the data is textual and thus “handleable.” Independently, if the file name ends with `.txt` (case‑insensitive), the function also returns `true`, regardless of the raw data contents.

---

## Declaration

```cpp
class TextDocumentProcessor {
public:
    bool canHandleData(const QByteArray &encodedData, QStringView fileName) const;
};
```

---

## Parameters

| Name           | Type                                 | Description                                                                                              |
|----------------|--------------------------------------|----------------------------------------------------------------------------------------------------------|
| `encodedData`  | `const QByteArray &`                 | Raw byte buffer representing the file’s contents. Used to detect non‑printable control characters.       |
| `fileName`     | `QStringView`                        | Name or path of the file. Used to check for a `.txt` extension in a case‑insensitive manner.             |

---

## Return Value

| Type   | Description                                                                                                                                       |
|--------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if **either**<br>- No non‑whitespace control characters are found in `encodedData`<br>**OR**<br>- `fileName` ends with `.txt` (case-insensitive).<br><br>`false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw exceptions under normal operation. All operations (standard algorithms, character classification, and Qt string checks) used internally are noexcept or safe for the given inputs.

---

## Examples

### Example 1: Checking an in‑memory data buffer

```cpp
#include <QByteArray>
#include <QStringView>
#include <QDebug>

// Suppose we have a TextDocumentProcessor instance.
TextDocumentProcessor processor;

// Sample data containing only printable characters and whitespace.
QByteArray asciiData = "Hello, world!\nThis is a test.\r\n";

// File name does not end in .txt, but data itself is pure text.
bool canHandle = processor.canHandleData(asciiData, QStringView("document.data"));
qDebug() << "Can handle asciiData:" << canHandle; // Outputs: true
```

### Example 2: Forcing text mode by .txt extension

```cpp
#include <QByteArray>
#include <QStringView>
#include <QDebug>

TextDocumentProcessor processor;

// Binary-looking data with possible control bytes.
QByteArray binaryData;
binaryData.append(char(0x00)); // Null byte
binaryData.append("PNG HEADER");

// But the file is named .txt, so we still treat it as text.
bool canHandle = processor.canHandleData(binaryData, QStringView("image_as_text.TXT"));
qDebug() << "Can handle binaryData with .txt extension:" << canHandle; // Outputs: true
```

### Example 3: Rejecting non‑textual data and non‑txt file

```cpp
#include <QByteArray>
#include <QStringView>
#include <QDebug>

TextDocumentProcessor processor;

// Data containing a genuine control character (e.g., BEL = '\x07').
QByteArray noisyData = "Hello\x07World";

// File name without a .txt extension.
QStringView fileName("alert.bin");

bool canHandle = processor.canHandleData(noisyData, fileName);
qDebug() << "Can handle noisyData with .bin:" << canHandle; // Outputs: false
```

---

## Notes

- **Control‑character detection**  
  Uses `std::iscntrl(c)` to identify control characters, but treats whitespace (`std::isspace(c)`) as acceptable (e.g., `\t`, `\n`, `\r`).
- **Encoding assumptions**  
  Checks are performed on raw bytes; multi‑byte encodings (e.g., UTF‑16) are not explicitly detected. If your data uses a multi‑byte charset, ensure it does not embed unwanted control bytes.
- **File extension match**  
  The `.txt` suffix check is performed with `QStringView::endsWith(".txt"_L1, Qt::CaseInsensitive)`, making it tolerant of case variations (e.g., `.TXT`, `.Txt`).
- **Performance**  
  - The `std::none_of` algorithm runs in O(_N_), where _N_ is the size of `encodedData`.  
  - The extension check is O(_M_), where _M_ is the length of the file name.
- **Thread safety**  
  The method does not modify any internal state and can be called concurrently on the same `TextDocumentProcessor` instance.

---

*End of documentation for `TextDocumentProcessor::canHandleData`.*


# createNodeFromData

# `createNodeFromData`

Creates an `ExtractorDocumentNode` by decoding UTF‑8–encoded raw data into a `QString` and assigning it as the node’s content.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`TextDocumentProcessor::createNodeFromData` is a convenience method for constructing an `ExtractorDocumentNode` from a block of UTF‑8–encoded bytes (`QByteArray`). Internally, it converts the raw data to a `QString` via `QString::fromUtf8()` and stores that string in the newly created node.

---

## Function Signature

```cpp
ExtractorDocumentNode TextDocumentProcessor::createNodeFromData(
    const QByteArray &encodedData
) const;
```

---

## Parameters

| Name          | Type                  | Description                                                  |
| ------------- | --------------------- | ------------------------------------------------------------ |
| `encodedData` | `const QByteArray &`  | A buffer of bytes representing UTF‑8–encoded text.           |

---

## Returns

**Type:** `ExtractorDocumentNode`

Returns an `ExtractorDocumentNode` whose content has been set to the UTF‑8–decoded string extracted from `encodedData`.

---

## Exceptions / Error Handling

This function does **not** throw exceptions on invalid UTF‑8 sequences. Instead, `QString::fromUtf8()` will replace any malformed byte sequences with the Unicode replacement character (U+FFFD). No other error conditions are propagated.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "TextDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <QDebug>

int main()
{
    TextDocumentProcessor processor;
    QByteArray rawData = "Hello, world! 🌍";
    
    ExtractorDocumentNode node = processor.createNodeFromData(rawData);
    qDebug() << node.content(); 
    // Output: "Hello, world! 🌍"
    
    return 0;
}
```

### Example 2: Reading from a File

```cpp
#include "TextDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <QFile>
#include <QDebug>

void processFile(const QString &filePath)
{
    TextDocumentProcessor processor;
    QFile file(filePath);
    
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open file:" << file.errorString();
        return;
    }

    QByteArray fileData = file.readAll();
    ExtractorDocumentNode docNode = processor.createNodeFromData(fileData);

    // Now you can work with docNode, e.g., index it, display it, etc.
    qDebug() << "Document content length:" << docNode.content().length();
}

int main()
{
    processFile("examples/document.txt");
    return 0;
}
```

---

## Notes

- **UTF‑8 Conversion**  
  Uses `QString::fromUtf8()` under the hood. Invalid UTF‑8 sequences are quietly replaced with U+FFFD (�).  
- **`const`-qualified**  
  The method is marked `const`, so it does not modify the internal state of the `TextDocumentProcessor`.  
- **Performance**  
  Conversion from `QByteArray` to `QString` will allocate memory proportional to the length of `encodedData`. For very large documents, consider streaming or chunked processing if memory usage is a concern.  
- **Use Cases**  
  - Constructing document nodes from network payloads (HTTP responses, sockets).  
  - Wrapping file contents directly into an `ExtractorDocumentNode`.  
  - Quickly building in‑memory document representations for indexing, searching, or rendering.  
- **Alternatives**  
  If you need to preserve the raw bytes or use a different encoding, you may need to implement a custom factory method that sets both raw data and a specified codec.

# matches

# `TextDocumentProcessor::matches`

Determines whether a given document node’s text content satisfies the criteria defined by an `ExtractorFilter`. This method simply extracts the node’s textual content (as a `QString`) and delegates the match-check to the filter.

---

## Synopsis

```cpp
bool TextDocumentProcessor::matches(
    const ExtractorFilter &filter,
    const ExtractorDocumentNode &node
) const;
```

---

## Overview

The `matches` method provides a concise way to test if the text contained in an `ExtractorDocumentNode` meets the conditions of an `ExtractorFilter`. Internally, it retrieves the node’s content (as a `QString`) and calls `filter.matches(...)` on that string. This enables filtering or searching document nodes based on arbitrary text-based criteria.

---

## Parameters

| Name   | Type                          | Description                                                                                     |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------------------- |
| `filter` | `const ExtractorFilter&`      | The filter instance encapsulating pattern(s), rules, or predicates used to evaluate the text.   |
| `node`   | `const ExtractorDocumentNode&` | The document node whose textual content is to be tested against the filter’s criteria.          |

---

## Return Value

| Type   | Description                                                                                  |
| ------ | -------------------------------------------------------------------------------------------- |
| `bool` | `true` if the `node`’s content satisfies the filter; `false` otherwise.                      |

---

## Exceptions / Errors

This function does **not** throw exceptions. Any exception safety or error handling is the responsibility of the caller or the underlying `filter.matches(...)` implementation if it throws.

---

## Examples

### Example 1: Basic usage

```cpp
#include "TextDocumentProcessor.h"
#include "ExtractorFilter.h"
#include "ExtractorDocumentNode.h"

int main() {
    // Create a filter that matches any line containing "error" (case-insensitive).
    ExtractorFilter errorFilter = ExtractorFilter::fromRegex("(?i)error");

    // Create a document node with some content.
    ExtractorDocumentNode node = ExtractorDocumentNode::fromString("Fatal ERROR: unable to open file");

    // Instantiate the processor.
    TextDocumentProcessor processor;

    // Check if the node matches the filter.
    if (processor.matches(errorFilter, node)) {
        std::cout << "Match found: \"" << node.content<QString>().toStdString() << "\"\n";
    } else {
        std::cout << "No match.\n";
    }

    return 0;
}
```

### Example 2: Filtering a list of nodes

```cpp
#include <vector>
#include <algorithm>
#include "TextDocumentProcessor.h"
#include "ExtractorFilter.h"
#include "ExtractorDocumentNode.h"

int main() {
    // Prepare a filter that only matches nodes starting with "TODO:".
    ExtractorFilter todoFilter = ExtractorFilter::startsWith("TODO:");

    // Prepare a list of document nodes.
    std::vector<ExtractorDocumentNode> nodes = {
        ExtractorDocumentNode::fromString("TODO: Refactor this method"),
        ExtractorDocumentNode::fromString("NOTE: This part is critical"),
        ExtractorDocumentNode::fromString("TODO: Add unit tests")
    };

    TextDocumentProcessor processor;

    // Collect all nodes matching the TODO filter.
    std::vector<ExtractorDocumentNode> todos;
    std::copy_if(nodes.begin(), nodes.end(),
                 std::back_inserter(todos),
                 [&](const ExtractorDocumentNode &n) {
                     return processor.matches(todoFilter, n);
                 });

    std::cout << "Found " << todos.size() << " TODO item(s).\n";
    for (const auto &todoNode : todos) {
        std::cout << " - " << todoNode.content<QString>().toStdString() << "\n";
    }

    return 0;
}
```

---

## Notes

- **Delegation**: The method does not implement any matching logic itself; it relies entirely on `ExtractorFilter::matches(const QString&)`.
- **Immutable Operation**: Marked `const`, indicating that invoking this method has no side effects on `TextDocumentProcessor`.
- **Content Extraction**: The node’s content is retrieved via `node.content<QString>()`. Ensure that `ExtractorDocumentNode` is correctly configured to return the desired text type.
- **Filter Flexibility**: `ExtractorFilter` may support regex, substring, prefix/suffix, or custom predicate matching. Behavior depends on the specific filter configuration.
- **Thread Safety**: Thread safety is determined by the thread-safety guarantees of `ExtractorFilter`, `ExtractorDocumentNode`, and `QString`. This wrapper does not add synchronization.

---

*Document generated for TextDocumentProcessor version 1.0.0.*

# postExtract

# `TextDocumentProcessor::postExtract`

```cpp
void TextDocumentProcessor::postExtract(ExtractorDocumentNode &node,
                                        [[maybe_unused]] const ExtractorEngine *engine) const
{
    GenericPriceExtractorHelper::postExtract(node.content<QString>(), node);
}
```

---

## Overview

The `postExtract` method in `TextDocumentProcessor` serves as a post‐processing hook that is invoked after the core extraction phase. Its primary purpose is to delegate price‐related adjustments and enrichments to the `GenericPriceExtractorHelper`. It extracts the textual content of the document node as a `QString` and then performs any necessary price parsing, normalization, or validation on that content.

---

## Parameters

| Name    | Type                                 | Description                                                                                   |
|---------|--------------------------------------|-----------------------------------------------------------------------------------------------|
| `node`  | `ExtractorDocumentNode &`            | Reference to the document node that has just been processed. Contains the raw or interim data. |
| `engine`| `const ExtractorEngine *` (unused)   | Pointer to the extraction engine driving the process. Currently not used in this implementation but reserved for future contextual needs. |

---

## Returns

```cpp
void
```

This method does not return a value. It modifies the provided `node` in place by applying price‐postprocessing logic.

---

## Exceptions / Errors

- **None thrown directly by `postExtract`**  
  The method itself does not perform any exception handling.

- **May propagate exceptions from `GenericPriceExtractorHelper::postExtract`**, for example:
  - `std::invalid_argument` if the textual content cannot be interpreted as a valid price.
  - Domain‐specific exceptions (e.g., `PriceFormatException`) defined within the helper or extraction framework.

---

## Examples

### Example 1: Basic Post-Extraction Flow

```cpp
#include "TextDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "ExtractorEngine.h"

// Suppose we've already created a node and engine:
ExtractorDocumentNode node = ...;     // populated by preExtract/extract steps
ExtractorEngine *engine = ...;        // extraction engine in use

TextDocumentProcessor processor;
processor.postExtract(node, engine);

// At this point, node has had all price‐related details normalized and validated.
// You can now inspect node for updated price metadata.
```

### Example 2: Integrating with a Full Extraction Pipeline

```cpp
#include "ExtractorDocumentNode.h"
#include "ExtractorEngine.h"
#include "TextDocumentProcessor.h"

void runExtractionPipeline(const QString &rawText) {
    // 1. Initialize the extraction engine
    ExtractorEngine engine;

    // 2. Build the document node from raw input
    ExtractorDocumentNode rootNode = ExtractorDocumentNode::fromRawText(rawText);

    // 3. Perform the main extraction phase
    TextDocumentProcessor extractor;
    extractor.extract(rootNode, &engine);

    // 4. Invoke post-extraction for price-related adjustments
    extractor.postExtract(rootNode, &engine);

    // 5. Use the finalized output (e.g., printing or storing results)
    qDebug() << "Processed prices:" << rootNode.priceMetadata();
}
```

---

## Notes

- **Helper Delegation**  
  The actual logic for interpreting and normalizing prices resides in `GenericPriceExtractorHelper::postExtract`. This method is purely a forwarding function to keep `TextDocumentProcessor` focused on orchestrating extraction phases.

- **`node.content<QString>()`**  
  The call to `content<QString>()` retrieves the node’s textual payload as a Qt `QString`, which the helper uses to parse numeric values, currency symbols, decimal separators, etc.

- **`[[maybe_unused]] engine`**  
  The second parameter, `engine`, is marked `[[maybe_unused]]`, indicating potential future use (for context‑aware rules, locale info, or logging) without producing compiler warnings today.

- **Thread Safety**  
  `postExtract` itself does not introduce mutable shared state. Parallel invocations on distinct `ExtractorDocumentNode` instances are safe provided that `GenericPriceExtractorHelper` is thread‑safe.

- **Extensibility**  
  To customize price‐parsing behavior (e.g., supporting new currency formats), extend or override `GenericPriceExtractorHelper` rather than modifying this forwarding method.

---

*Document generated by [Your Documentation Generator] on 2023‑11‑28.*