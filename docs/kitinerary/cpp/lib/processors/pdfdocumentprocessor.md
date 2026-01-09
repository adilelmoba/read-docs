# PdfDocumentProcessor

# PdfDocumentProcessor — Default Constructor

---

## Overview

The `PdfDocumentProcessor` default constructor initializes a new instance of the `PdfDocumentProcessor` class using its compiler-generated default settings. This object serves as the primary entry point for loading, parsing, and extracting content (text, images, and metadata) from PDF documents. By invoking this constructor, all internal processing subsystems and configuration fields are initialized to their library-defined defaults, ready for immediate use.

---

## Syntax

```cpp
PdfDocumentProcessor::PdfDocumentProcessor() = default;
```

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

This constructor does **not** return a value in the C++ sense. It produces a fully constructed `PdfDocumentProcessor` object, ready to be used.

| Return Type | Description                                |
|-------------|--------------------------------------------|
| —           | Constructs an instance of `PdfDocumentProcessor`. |

---

## Exceptions / Errors

This default constructor is **non-throwing**. It is guaranteed not to emit any exceptions (`noexcept` by default when all subobject constructors are non-throwing):

```cpp
static_assert(noexcept(PdfDocumentProcessor{}), 
              "PdfDocumentProcessor default constructor should be noexcept");
```

---

## Examples

### Example 1: Basic Usage

```cpp
#include "PdfDocumentProcessor.h"

int main() {
    // Create a PDF processor with default settings
    PdfDocumentProcessor processor;

    // Load a PDF file from disk
    if (!processor.loadFile("sample.pdf")) {
        std::cerr << "Failed to load PDF file.\n";
        return 1;
    }

    // Extract all text and print to stdout
    std::string fullText = processor.extractText();
    std::cout << fullText << std::endl;

    return 0;
}
```

### Example 2: Chaining Configuration and Processing

```cpp
#include "PdfDocumentProcessor.h"

int main() {
    // 1. Construct the processor
    PdfDocumentProcessor processor;

    // 2. Optionally customize processing options (e.g., password, page range)
    processor.setPassword("MySecretPassword");
    processor.setPageRange(1, 5);

    // 3. Load the protected PDF
    if (!processor.loadFile("protected_document.pdf")) {
        std::cerr << "Cannot open the PDF. Access denied or wrong password.\n";
        return -1;
    }

    // 4. Process images and extract metadata
    auto metadata = processor.extractMetadata();
    auto images   = processor.extractImages();

    std::cout << "Title: " << metadata.title << "\n";
    std::cout << "Extracted " << images.size() << " images\n";

    return 0;
}
```

---

## Notes

- **Implementation Detail**:  
  This constructor is defined as `= default`, meaning the compiler will generate the default implementation. No additional initialization logic is performed beyond what each data member's default constructor does.

- **Performance**:  
  - The cost of calling this constructor is minimal, as it only invokes each member’s default constructor.  
  - Heavy initialization (e.g., resource allocation, file parsing) is deferred to explicit member functions such as `loadFile()`, `extractText()`, etc.

- **Exception Safety**:  
  - As a defaulted constructor, it inherits the exception specification of its member subobjects. In typical implementations all members are `noexcept`-friendly, so the constructor itself is non-throwing.

- **Class Invariants**:  
  After construction, the following invariants hold true:  
  1. No PDF is loaded (`isLoaded() == false`).  
  2. Configuration parameters (password, page range, DPI, etc.) are set to library defaults.  
  3. Internal caches (text, images, metadata) are empty.

- **Recommended Workflow**:  
  1. Construct `PdfDocumentProcessor`.  
  2. Optionally tune processing parameters.  
  3. Load or open a PDF file.  
  4. Execute extraction or transformation methods (e.g., `extractText()`, `extractImages()`, `renderPage()`).  

---

*Document last updated: 2023-xx-xx*

# canHandleData

# `canHandleData`

Determines whether the given data or file name corresponds to a PDF document. This method is typically used by a PDF document processor to quickly filter out unsupported file types before attempting a full parse.

---

## Overview

`canHandleData` checks if the provided byte array appears to be a PDF (via a magic‐number test) **or** if the file name ends with the “.pdf” extension (case‑insensitive). It is a lightweight preflight test to decide if deeper PDF processing should be attempted.

---

## Signature

```cpp
bool PdfDocumentProcessor::canHandleData(
    const QByteArray &encodedData,
    QStringView     fileName
) const;
```

---

## Parameters

| Parameter      | Type            | Description                                                                 |
|----------------|-----------------|-----------------------------------------------------------------------------|
| `encodedData`  | `QByteArray &`  | Raw bytes of the file. Used to check for the PDF magic header (`%PDF-`).    |
| `fileName`     | `QStringView`   | The (optionally known) file name or path. Checked for a “.pdf” extension.    |

---

## Return Value

| Type    | Description                                                                                             |
|---------|---------------------------------------------------------------------------------------------------------|
| `bool`  | `true` if **either** the data appears to be PDF-formatted **or** the file name ends with “.pdf”; otherwise, `false`. |

---

## Exceptions / Errors

This function does **not** throw exceptions. Any malformed or truncated data simply yields a `false` result. Be sure to handle a `false` return appropriately in calling code (e.g., skip PDF processing).

---

## Examples

### 1. Detecting PDF via Magic Header

```cpp
QByteArray raw = loadFileBytes("document.dat");
QStringView name{ "document.dat" };

if (processor.canHandleData(raw, name)) {
    // The data block itself contains "%PDF-"
    qDebug() << "Looks like a PDF! Proceed with parsing.";
} else {
    qDebug() << "Not a PDF (or wrong extension).";
}
```

### 2. Detecting PDF via File Name Extension

```cpp
QByteArray emptyData;  // No data loaded yet
QStringView filename{ "report.PDF" };  // Uppercase extension

if (processor.canHandleData(emptyData, filename)) {
    // Even without data, the extension hints at a PDF
    qDebug() << "File name ends in .pdf — attempt to open.";
} else {
    qDebug() << "File is definitely not PDF.";
}
```

---

## Notes

- **Magic Header Check**  
  Internally calls `PdfDocument::maybePdf(encodedData)`, which inspects the first few bytes for the `%PDF-` signature. This is a quick, non‑destructive peek.

- **Case‑Insensitive Extension**  
  Uses `QStringView::endsWith(QLatin1StringView(".pdf"), Qt::CaseInsensitive)` to allow `.PDF`, `.Pdf`, etc.

- **Performance Considerations**  
  - Checking a byte array’s first few bytes is extremely fast.  
  - Extension check is trivial string comparison.  
  - No file I/O is performed here—only in-memory tests.

- **Usage Context**  
  Ideal as a preflight filter in document importers or viewers to avoid unnecessary parsing attempts on unsupported formats.

---

*End of documentation.*

# applyContextDateTime

```markdown
# `applyContextDateTime`

## Overview
`applyContextDateTime` validates and applies a meaningful modification timestamp from a PDF file to an extractor document node. The function treats certain known producer-related timestamps as unusable (e.g., broken Amadeus and specific PDFsharp instances), then selects the best available timestamp (modification time preferred, falling back to creation time). If the chosen timestamp is valid, newer than the year 2000, and not in the future, it updates the node with that context date/time.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `pdf` | `PdfDocument *` | Pointer to the parsed PDF document whose metadata is being analyzed. |
| `node` | `ExtractorDocumentNode &` | Reference to the extractor node that will receive the context date/time if a valid timestamp is found. |

## Returns
`void`  
The function does not return a value. Instead, it conditionally mutates the provided `node` by calling `setContextDateTime` when a valid timestamp exists.

## Exceptions / Errors
This function does not throw exceptions. However, it relies on the validity checks of `QDateTime` and assumes that the `pdf` and `node` pointers/references are valid and non-null (caller responsibility).

## Examples

### Example 1: Typical PDF with valid modification time
```cpp
PdfDocument* pdf = loadPdf("flight-ticket.pdf");
ExtractorDocumentNode node;

applyContextDateTime(pdf, node);
// node.setContextDateTime() is called only if pdf->modificationTime()
// is valid, within realistic bounds, and not filtered by producer rules.
```

### Example 2: Amadeus PDF with unreliable timestamps
```cpp
PdfDocument* amadeusPdf = loadPdf("amadeus-invoice.pdf");
ExtractorDocumentNode node;

applyContextDateTime(amadeusPdf, node);
// The function returns early because Amadeus PDFs with identical creation/modification
// times before or during 2013 are ignored, leaving node's context time untouched.
```

## Notes
- The function filters known invalid metadata produced by `Amadeus` and a specific `PDFsharp 1.32.2602-g` release, preventing these inaccurate timestamps from polluting document context.
- `modificationTime` is preferred, but `creationTime` is used as a fallback if the modification timestamp is invalid.
- Only timestamps newer than the year 2000, valid (`QDateTime::isValid`), and not in the future (`dt < QDateTime::currentDateTime()`) are accepted.
- Callers must ensure `pdf` is not `nullptr` and that `node` refers to a valid extractor state before invoking this helper.
- No logging or error reporting is performed; the function simply returns when no valid date is available.

# createNodeFromData

```markdown
# `PdfDocumentProcessor::createNodeFromData`

## Overview
Parses raw PDF data from a byte array and constructs an `ExtractorDocumentNode` containing the PDF content and its associated context date/time. The function guards against excessively large or malformed PDFs by checking the document’s page count and file size before proceeding. If the PDF is invalid or exceeds predefined limits, an empty node is returned to avoid unnecessary resource consumption.

---

## Parameters

| Name         | Type                   | Description                                                                 |
|--------------|------------------------|-----------------------------------------------------------------------------|
| `encodedData`| `const QByteArray &`   | The raw PDF data in encoded form. Typically obtained from file I/O or a network response. |

---

## Returns

`ExtractorDocumentNode`  
- **Valid PDF within limits**: Contains the parsed `PdfDocument` wrapped in an internal owned pointer, plus a context date/time (if available).  
- **Invalid or oversize PDF**: An empty/default-constructed node (no content).

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- If `PdfDocument::fromData(encodedData)` fails, or the document’s `pageCount()` or `fileSize()` exceeds the configured thresholds (`MaxPageCount`, `MaxFileSize`), the temporary `PdfDocument*` is deleted and an empty node is returned.  
- No logging or error messages are emitted; callers must inspect the returned node’s state to detect failures.

---

## Examples

### Example 1: Successful PDF node creation
```cpp
#include "PdfDocumentProcessor.h"

// Suppose 'data' was read from "invoice.pdf"
QByteArray data = readFile("invoice.pdf");
PdfDocumentProcessor processor;

ExtractorDocumentNode node = processor.createNodeFromData(data);
if (node.hasContent()) {
    // The PDF was parsed successfully and is within size limits.
    // node.contextDateTime() may hold the document’s modification/creation timestamp.
    processNode(node);
} else {
    qWarning() << "Failed to create document node (invalid or too large PDF).";
}
```

### Example 2: Handling oversized PDF data
```cpp
// This PDF has hundreds of pages or a large file size that exceeds thresholds
QByteArray largePdfData = readFile("large-manual.pdf");
PdfDocumentProcessor processor;

ExtractorDocumentNode node = processor.createNodeFromData(largePdfData);
assert(!node.hasContent()); // The function will reject oversized documents by design
```

### Example 3: Malformed or empty PDF input
```cpp
QByteArray corruptData; // empty or not a valid PDF
PdfDocumentProcessor processor;

ExtractorDocumentNode node = processor.createNodeFromData(corruptData);
if (!node.hasContent()) {
    // Gracefully handle parsing failure
    handleParseError("Input is not a valid PDF.");
}
```

---

## Notes
- **Size Limits**  
  The constants `MaxPageCount` and `MaxFileSize` define upper bounds for pages and bytes, respectively. Documents exceeding these thresholds are immediately discarded to conserve memory and CPU resources.
- **Ownership**  
  On success, the newly allocated `PdfDocument*` is transferred into the node via `node.setContent<Internal::OwnedPtr<PdfDocument>>(pdf)`. On failure, it is explicitly deleted.
- **Context Date/Time**  
  After setting the PDF content, the helper `applyContextDateTime(pdf, node)` is invoked to extract a valid modification or creation timestamp (see `applyContextDateTime` documentation for filtering rules).
- **No Side‑Effects**  
  The function does not log errors or throw exceptions; callers are responsible for checking whether the returned node contains valid content (`node.hasContent()`).
- **Thread Safety**  
  The method is `const` but not guaranteed thread-safe if the underlying `PdfDocument::fromData` or apply‑helpers use shared mutable state. Ensure proper synchronization when using across threads.
```


# createNodeFromContent

```markdown
# `createNodeFromContent`

## Overview
`createNodeFromContent` is responsible for transforming raw decoded data into an `ExtractorDocumentNode` when that data represents a PDF document suitable for further processing. It performs lightweight validation to filter out oversized documents—both by page count and file size—before encapsulating the `PdfDocument` instance within a node. Once the document is accepted, it delegates to `applyContextDateTime` to enrich the node with a meaningful context timestamp derived from the PDF metadata.

## Parameters

| Name        | Type               | Description |
|-------------|--------------------|-------------|
| `decodedData` | `const QVariant &` | A Qt variant that is expected to hold a pointer to a parsed `PdfDocument`. The function retrieves the `PdfDocument*` and uses it to populate the node. |

## Returns
`ExtractorDocumentNode`  
Returns a populated extractor node containing the parsed PDF document if it passes the validation checks. Returns a default-constructed (empty) node when `decodedData` does not hold a valid `PdfDocument*`, or when the PDF exceeds configured size or page count thresholds.

## Exceptions / Errors
This function does not throw exceptions. Instead, it performs internal guard checks:
- If `decodedData` does not contain a `PdfDocument*`, or if the pointer is `nullptr`, the function immediately returns an empty node.
- If the document’s page count exceeds `MaxPageCount` or its file size exceeds `MaxFileSize`, the function returns an empty node to avoid unnecessary processing of atypically large documents.

## Examples

### Example 1: Valid PDF document
```cpp
QVariant decoded = decodeBufferAsPdf(buffer);
ExtractorDocumentNode node = processor.createNodeFromContent(decoded);
if (!node.isEmpty()) {
    // node contains a PdfDocument pointer and possibly a context timestamp
    processNode(node);
}
```
In this example, a typical PDF that meets the size and page count constraints is converted into an extractor node, and `applyContextDateTime` is invoked to set any valid metadata timestamps.

### Example 2: Skipped due to excessive size
```cpp
PdfDocument* hugePdf = loadPdf("large-manual.pdf");
QVariant decoded = QVariant::fromValue(hugePdf);
ExtractorDocumentNode node = processor.createNodeFromContent(decoded);
// node is empty because hugePdf->fileSize() > MaxFileSize
```
Here, a document that exceeds the configured size limit is filtered out early, preventing wasted downstream work.

## Notes
- This method assumes `decodedData` contains a `PdfDocument*`; callers should ensure proper decoding before invoking it.
- The size guard (`MaxFileSize`) and page guard (`MaxPageCount`) help avoid loading excessively large PDFs that would consume disproportionate resources.
- When a document passes the guards, `applyContextDateTime` is called to set the best available timestamp (modification time preferred, creation time as fallback), subject to the validation rules described in the helper’s documentation.
- The returned `ExtractorDocumentNode` always holds the original `PdfDocument` pointer via `setContent`, but it is considered empty if validation fails (i.e., no document content is assigned).
- No logging or error reporting occurs in this function; it simply returns an empty node when the input is unsuitable.
```

# expandNode

```markdown
# `PdfDocumentProcessor::expandNode`

## Overview
`expandNode` inspects a PDF document node, discovers embedded images (particularly those that may be barcodes), and expands the node tree by creating child nodes for each relevant image. It prioritizes grayscale/black-and-white images for barcode detection, avoids duplicate processing via image object IDs, and offers a fallback plain-text node. Additionally, when the extractor engine is configured to capture full-page raster images and the page meets certain criteria, it captures that entire raster as a child node.

## Parameters

| Name | Type | Description |
|---|---|---|
| `node` | `ExtractorDocumentNode &` | The document node representing the PDF being processed; child nodes are appended to it for each discovered image or fallback text. |
| `engine` | `const ExtractorEngine *` | The extractor engine orchestrating the processing, providing factories, hints, and decoding configuration. |

## Returns
- **Type**: `void`
- **Description**: This method does not return a value; its effect is to mutate the provided `node` by appending new child nodes representing image content or fallback text.

## Exceptions / Errors
- This function assumes `node.content<PdfDocument*>()` returns a valid `PdfDocument *`. If the node does not contain a `PdfDocument`, dereferencing may undefined behavior.
- `img.image()` may return a null `QImage` if loading is aborted (e.g., due to color hints). The code safely checks for this and skips such images.
- The function does not throw C++ exceptions; however, underlying PDF or image handling may log errors/debug output (e.g., via `qDebug()`).

## Examples

### Example 1: Barcode Extraction from a Multi-image Page
```cpp
ExtractorEngine engine(...); // configured for barcode decoding
ExtractorDocumentNode pageNode = engine.documentNodeFactory()->createNode(pdfDocPtr, u"application/pdf");
PdfDocumentProcessor processor;
processor.expandNode(pageNode, &engine);

// After this call, pageNode contains child nodes for every barcode-capable image.
// Each child node can be further processed by barcode-expanding processors.
```

### Example 2: Full-page Raster Extraction
```cpp
engine.setHints(engine.hints() | ExtractorEngine::ExtractFullPageRasterImages);
ExtractorDocumentNode pageNode = ...; // node containing a PDF document with a single rasterized page
processor.expandNode(pageNode, &engine);

// Since the page contains only a single raster image and no text, a child node
// representing that full-page raster is appended to `pageNode`.
```

## Notes
- The method maintains a `m_imageIds` set to prevent processing the same PDF image object multiple times within a page, guarding against duplicate barcode scans.
- Barcode detection is guided by `PdfBarcodeUtil::maybeBarcode`, using both 1D and 2D decoder hints. Only images that potentially contain barcodes are added as child nodes.
- Image loading hints (`AbortOnColorHint`, `ConvertToGrayscaleHint`) enforce quick rejection of color images unlikely to be barcodes, while full-page raster extraction uses `NoHint` to allow color images.
- If barcode expansion fails for the base image, but the image has an aspect-ratio transform, a second attempt is made with the transformed image to improve decoding success.
- Regardless of barcode results, a fallback text node containing the document's text is always appended, ensuring compatibility with processors expecting textual content.
- The current implementation does not deduplicate repeated barcode child nodes beyond object ID checking; the comment suggests revisiting whether more aggressive deduplication is required.
```

# postExtract

# `PdfDocumentProcessor::postExtract`

---

## Overview

`postExtract` is a post‑processing hook in the PDF extraction pipeline. After initial data has been pulled into an `ExtractorDocumentNode`, this method:

1. **Optimizes extracted names** by applying `NameOptimizer::optimizeNameRecursive` against a contextual text snippet.  
2. **Optionally invokes price extraction** if there is a reasonable chance of unambiguous pricing information (i.e. only one result or a single‐page PDF).

This step refines raw extraction output—normalizing “names” (or labels) and discovering price data when it’s likely to be correct.

---

## Function Signature

```cpp
void PdfDocumentProcessor::postExtract(
    ExtractorDocumentNode &node,
    [[maybe_unused]] const ExtractorEngine *engine
) const;
```

---

## Parameters

| Name     | Type                          | Description                                                                                                                                   |
|:---------|:------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| `node`   | `ExtractorDocumentNode &`     | **[in/out]** The document‐level node carrying intermediate extraction results, child nodes, and the associated PDF document pointer.           |
| `engine` | `const ExtractorEngine *`     | **[in] (unused)** Pointer to the extraction engine. Present for potential future use/configuration but not referenced in the current routine. |

---

## Returns

```cpp
void
```

This method does **not** return a value; it mutates the contents of the provided `node`.

---

## Exceptions / Error Handling

- The method itself does **not** explicitly throw exceptions.
- Potential error sources:
  - **Qt container allocations** (`QList.reserve`, push‑back, etc.) may throw `std::bad_alloc` on memory exhaustion.
  - **`NameOptimizer::optimizeNameRecursive`** or **`GenericPriceExtractorHelper::postExtract`** could throw if their internal logic fails (e.g. unexpected data type conversions).
  - The checks on `.empty()` guard against invalid access to child nodes or empty results, preventing out‑of‑bounds or undefined behavior in this method.

---

## Examples

### Example 1: Basic name optimization

```cpp
#include "PdfDocumentProcessor.h"
#include "ExtractorEngine.h"

// 1. Load a PDF and run initial extraction
PdfDocument pdfDoc("report.pdf");
ExtractorEngine engine;
ExtractorDocumentNode node = engine.extract(&pdfDoc);

// 2. Post‑process to optimize names
PdfDocumentProcessor processor;
processor.postExtract(node, &engine);

// 3. Inspect optimized results
for (const QVariant &item : node.result().result()) {
    qDebug() << "Optimized Name:" << item.toString();
}
```

### Example 2: Single‑page invoice with price extraction

```cpp
#include "PdfDocumentProcessor.h"
#include "GenericPriceExtractorHelper.h"

// Assume invoice.pdf is a one‑page invoice containing exactly one line item.
// After initial extraction, postExtract will also invoke price extraction.
PdfDocument invoiceDoc("invoice.pdf");
ExtractorEngine engine;
ExtractorDocumentNode invoiceNode = engine.extract(&invoiceDoc);

PdfDocumentProcessor processor;
processor.postExtract(invoiceNode, &engine);

// Access the final result: optimized name + extracted price
for (const QVariant &entry : invoiceNode.result().result()) {
    qDebug() << "Entry:" << entry.toString();
}
```

---

## Notes

- **Early exit conditions**: If there are no child text nodes (`node.childNodes().empty()`) or no preliminary results (`node.result().isEmpty()`), nothing is done.
- **Text context**: The last child node’s `QString` content is used as context for name optimization:
  ```cpp
  const QString text = node.childNodes().back().content<QString>();
  ```
- **Name optimization**: Each raw result is fed through
  ```cpp
  NameOptimizer::optimizeNameRecursive(text, rawResult);
  ```
  producing a refined list of `QVariant`s which is then set back on `node`.
- **Price extraction trigger**: After name optimization, if
  - there is **exactly one** result, **or**
  - the PDF document has **only one page**  
  then `GenericPriceExtractorHelper::postExtract(text, node)` is invoked to attempt extracting price information from the same context text.
- The `engine` parameter is marked `[[maybe_unused]]`—it is included for API consistency but not used in the current implementation.  
- This method leverages Qt containers (`QList`, `QString`, `QVariant`) and relies on the upstream extraction framework to populate `ExtractorDocumentNode`.

# contentToScriptValue

# `contentToScriptValue`

Converts the PDF document associated with an `ExtractorDocumentNode` into a JavaScript‐accessible value (`QJSValue`) using a given `QJSEngine`. This allows you to manipulate the underlying `PdfDocument*` directly from QML/JavaScript.

---

## C++ Prototype

```cpp
QJSValue PdfDocumentProcessor::contentToScriptValue(
    const ExtractorDocumentNode &node,
    QJSEngine *engine
) const;
```

---

## Overview

The `contentToScriptValue` method extracts a `PdfDocument*` pointer from an `ExtractorDocumentNode` and wraps it into a `QJSValue` via `QJSEngine::toScriptValue()`. This is useful when you want to expose your C++ PDF‐processing objects to QML or any JavaScript context backed by Qt’s `QJSEngine`.

---

## Parameters

| Parameter | Type                        | Description                                                                                     |
|:---------:|:---------------------------:|:------------------------------------------------------------------------------------------------|
| `node`    | `const ExtractorDocumentNode&` | The document‐node container which holds (among other data) a pointer to a `PdfDocument`.        |
| `engine`  | `QJSEngine*`                | The JavaScript engine responsible for creating and managing `QJSValue` instances. Must be valid. |

---

## Return Value

**Type:** `QJSValue`  
**Description:**  
A script‐accessible wrapper around the pointer retrieved from `node.content<PdfDocument*>()`.  
- If the node does not contain a `PdfDocument*` (i.e., returns `nullptr`), the returned `QJSValue` will represent a JavaScript `null`.  
- If the type has not been registered with the engine, the call will yield an undefined or unconvertible value.

---

## Exceptions / Error Handling

- **Null Engine**  
  Passing a null `engine` pointer invokes undefined behavior (likely a crash). Always ensure the engine is valid.
- **Unregistered MetaType**  
  If `PdfDocument*` is not registered with `QJSEngine` (via `qRegisterMetaType` or `qmlRegisterType`), `toScriptValue()` cannot convert the pointer, resulting in an invalid/undefined JavaScript value.
- **Null Content**  
  If `node.content<PdfDocument*>()` returns `nullptr`, the resulting `QJSValue` will be equivalent to JavaScript `null`.

---

## Examples

### Example 1: Basic Usage in C++

```cpp
#include <QJSEngine>
#include "PdfDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include "PdfDocument.h"

// Register the PdfDocument* type with QJSEngine
static bool registerPdfDocumentMetaType() {
    qRegisterMetaType<PdfDocument*>("PdfDocument*");
    return true;
}
static bool dummy = registerPdfDocumentMetaType();

void exposePdfNodeToScript(const ExtractorDocumentNode &node) {
    QJSEngine engine;

    PdfDocumentProcessor processor;
    QJSValue jsPdfDoc = processor.contentToScriptValue(node, &engine);

    if (jsPdfDoc.isNull()) {
        qWarning() << "No PdfDocument available in the provided node.";
    } else {
        // Now you can pass jsPdfDoc to QML or evaluate scripts that manipulate the PDF
        engine.globalObject().setProperty("pdfDoc", jsPdfDoc);
        engine.evaluate("pdfDoc.loadPage(0);");
    }
}
```

### Example 2: Exposing to QML

```cpp
// main.cpp
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QJSEngine>
#include "PdfDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main(int argc, char *argv[]) {
    QGuiApplication app(argc, argv);

    // Ensure PdfDocument* is known to QML
    qRegisterMetaType<PdfDocument*>("PdfDocument*");

    // Simulate obtaining a document node
    ExtractorDocumentNode node = /* ... load or create node ... */;

    // Convert to QJSValue
    QJSEngine engine;
    PdfDocumentProcessor processor;
    QJSValue pdfValue = processor.contentToScriptValue(node, &engine);

    QQmlApplicationEngine qmlEngine;
    qmlEngine.rootContext()->setContextProperty("pdfDoc", pdfValue);
    qmlEngine.load(QUrl(QStringLiteral("qrc:/main.qml")));

    return app.exec();
}
```

```qml
// main.qml
import QtQuick 2.15
import QtQuick.Controls 2.15

ApplicationWindow {
    width: 800
    height: 600
    visible: true

    Button {
        text: "Print Number of Pages"
        onClicked: {
            if (pdfDoc) {
                console.log("PDF has", pdfDoc.pageCount(), "pages");
            } else {
                console.log("No PDF document available");
            }
        }
    }
}
```

---

## Notes

- **Metatype Registration**  
  Before calling `toScriptValue()` for `PdfDocument*`, ensure the pointer type is registered with Qt’s meta‐type system (`qRegisterMetaType<PdfDocument*>()`) and, if using QML, that it is exposed via `qmlRegisterType` or context properties.
- **`ExtractorDocumentNode::content<T>()`**  
  This template function must be specialized or able to return a `PdfDocument*`. If the node’s content does not match, it returns `nullptr`.
- **Engine Ownership**  
  `contentToScriptValue` does not take ownership of the engine or the document pointer. Lifetimes must be managed by the caller to avoid dangling pointers in the script environment.
- **Threading**  
  `QJSEngine` and its resulting `QJSValue` objects are **not** thread‐safe. Always interact with them on the same thread (typically the GUI/main thread).

---

*End of documentation for `PdfDocumentProcessor::contentToScriptValue`*

# destroyNode

# `PdfDocumentProcessor::destroyNode`

```cpp
void PdfDocumentProcessor::destroyNode(ExtractorDocumentNode &node) const
```

---

## Overview

The `destroyNode` method safely releases and destroys a document node that wraps a PDF resource, but only if this processor instance owns it. Internally, it delegates the destruction logic to a generic helper (`destroyIfOwned<T>`), ensuring type safety and avoiding accidental deletion of non‑PDF nodes.

Use this function when you have finished working with an `ExtractorDocumentNode` of type `PdfDocument` and you want to free any associated memory or handles.

---

## Parameters

| Name | Type                                          | Description                                                                                  |
| ---- | --------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `node` | `ExtractorDocumentNode &`                    | A reference to an existing document node. If this node encapsulates a `PdfDocument` owned by this processor, it will be destroyed. Otherwise, this call is a no‑op. |

---

## Returns

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **Type Mismatch**  
  If `node` does not hold a `PdfDocument` (i.e., it wraps a different document type), `destroyIfOwned<PdfDocument>(node)` will **not** perform any destruction; no exception is thrown.
- **Ownership Violation**  
  If the node holds a `PdfDocument` but is owned by another processor instance, no destruction occurs; this method remains a safe no‑op.
- **Resource Cleanup Errors**  
  Any exceptions propagated by the underlying PDF cleanup routines (e.g., file‑handle or memory deallocation failures) may bubble up. You may wish to catch them if you need to maintain strong exception safety.

---

## Examples

### Example 1: Destroy a Single PDF Node

```cpp
#include "PdfDocumentProcessor.h"
#include "ExtractorDocumentNode.h"

int main()
{
    PdfDocumentProcessor processor;
    ExtractorDocumentNode node = processor.openNode("/path/to/document.pdf");

    // ... use 'node' for text extraction, page manipulation, etc. ...

    // Explicitly destroy the PDF node when done
    processor.destroyNode(node);

    return 0;
}
```

### Example 2: Batch Cleanup of Multiple Nodes

```cpp
#include "PdfDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <vector>

void processAllNodes(PdfDocumentProcessor &processor, const std::string &pdfPath)
{
    // Extract all the sub‑nodes/pages/objects from a PDF
    std::vector<ExtractorDocumentNode> nodes = processor.extractAllNodes(pdfPath);

    // Process each node
    for (auto &n : nodes) {
        // Perform custom processing on 'n'...
        // e.g., text extraction, image retrieval, metadata reading
    }

    // Clean up to avoid memory & handle leaks
    for (auto &n : nodes) {
        processor.destroyNode(n);
    }
}
```

### Example 3: Scoped Cleanup with Exception Safety

```cpp
#include "PdfDocumentProcessor.h"
#include "ExtractorDocumentNode.h"
#include <exception>

void safeProcess(PdfDocumentProcessor &processor, const std::string &path)
{
    ExtractorDocumentNode node;

    try {
        node = processor.openNode(path);
        // ... do your processing ...
    }
    catch (const std::exception &ex) {
        // Handle parsing errors (e.g., corrupted PDF)
        std::cerr << "Error processing PDF: " << ex.what() << std::endl;
    }

    // Ensure cleanup regardless of success or failure
    processor.destroyNode(node);
}
```

---

## Notes

- **Implementation Detail**  
  This method is simply a thin wrapper around the template helper:
  ```cpp
  destroyIfOwned<PdfDocument>(node);
  ```
  The `destroyIfOwned<T>` utility:
  1. Checks if `node` actually contains a `PdfDocument`.
  2. Verifies that this processor instance is its owner.
  3. Destroys the underlying `PdfDocument` and resets the node to an empty state if both conditions are met.

- **Const Qualification**  
  The method is marked `const` because it does not modify the logical state of the `PdfDocumentProcessor` itself; it only affects the lifetime of the passed-in `ExtractorDocumentNode`.

- **Safety**  
  Calling `destroyNode` on a node that is already empty or not owned is safe and results in a no-op.

- **Related Functions**
  - `PdfDocumentProcessor::openNode(...)`
  - `PdfDocumentProcessor::extractAllNodes(...)`
  - `destroyIfOwned<T>(ExtractorDocumentNode &)`
  - `ExtractorDocumentNode::reset()`

---

*End of documentation for `PdfDocumentProcessor::destroyNode`.*