# appendBarcodeResult

# `appendBarcodeResult`

## Overview
`appendBarcodeResult` processes a decoded barcode result and appends it into an `ExtractorDocumentNode` tree under the provided `parent` node. The function ensures the raw content (binary or textual) is preserved even when higher-level parsing yields a structured node, preventing automatic interpretation from obscuring the original data. It returns whether a barcode node was actually appended.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `result` | `const BarcodeDecoder::Result &` | The decoded barcode result, which contains both raw content and the detected content type(s). |
| `parent` | `ExtractorDocumentNode &` | The parent node to which the barcode content (or raw content wrapper) should be appended. |
| `engine` | `const ExtractorEngine *` | The extractor engine used for creating new document nodes via its document node factory. |

## Returns
| Type | Description |
| ---- | ----------- |
| `bool` | `true` if a barcode result was appended to the parent node; `false` if the barcode result had no recognizable content (i.e., `Result::None`). |

## Exceptions / Errors
- None. The function assumes that the provided `ExtractorEngine` and factory calls succeed.
- No explicit exception handling is performed; it relies on downstream components to handle allocation or factory errors if they occur.

## Examples

```cpp
// Example 1: Appending a textual barcode result
BarcodeDecoder::Result qrResult;
qrResult.contentType = BarcodeDecoder::Result::String | BarcodeDecoder::Result::Url;
qrResult.content = QStringLiteral("https://example.com");

ExtractorDocumentNode parentNode;
ExtractorEngine engine = createExtractorEngine(); // hypothetical factory
bool appended = appendBarcodeResult(qrResult, parentNode, &engine);
// Result: parentNode now contains a node wrapping the URL, with a raw text node inserted if parsed as QString.
```

```cpp
// Example 2: Appending binary barcode content (e.g., ticket with embedded byte array)
BarcodeDecoder::Result ticketResult;
ticketResult.contentType = BarcodeDecoder::Result::ByteArray;
ticketResult.content = QByteArray::fromHex("4a4b4c");

ExtractorDocumentNode parentNode;
const ExtractorEngine *engine = getExtractorEngineSingleton();
if (appendBarcodeResult(ticketResult, parentNode, engine)) {
    // The parent node now contains an "application/octet-stream" node wrapping the binary data.
}
```

## Notes
- The function checks `result.contentType` against `BarcodeDecoder::Result::None`. If a barcode contains no content, nothing is appended and `false` is returned.
- If the decoded content is raw data (`ByteArray`) or can be treated as a simple string, a direct child node is appended to the parent.
- When the decoded content yields a parsed node that is not raw (e.g., JSON parsed into a structure), the function injects an intermediate raw node (`text/plain` or `application/octet-stream`) that wraps the parsed node. This ensures the original byte/string data remains accessible even when the content is interpreted.
- The function relies on the extractor engine’s document node factory to create nodes, so the engine must be valid and functional.
- The raw content wrapper is only added when the initial child node is a structured type rather than raw string/byte array, avoiding redundant nesting.

# expandNode

```markdown
# `expandNode`

---

## Overview

`expandNode` is a helper method in `BarcodeDocumentProcessorHelper` that decodes one or more barcodes from a given image and appends the decoded results into an `ExtractorDocumentNode` tree. Depending on the provided barcode hint flags, the function either decodes a single barcode or performs a multi-barcode scan (ignoring aspect ratio constraints). All decoded results are forwarded to `appendBarcodeResult`, which inserts the appropriate child nodes under the specified parent.

---

## Function Signature

```cpp
bool BarcodeDocumentProcessorHelper::expandNode(
    const QImage &img,
    BarcodeDecoder::BarcodeTypes barcodeHints,
    ExtractorDocumentNode &parent,
    const ExtractorEngine* engine
);
```

---

## Parameters

| Name          | Type                                   | Description                                                                                     |
| ------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `img`         | `const QImage &`                       | The source image containing one or more barcodes to decode.                                      |
| `barcodeHints`| `BarcodeDecoder::BarcodeTypes`         | Bitmask of hints guiding the decoding process (e.g., expected formats, `IgnoreAspectRatio`).     |
| `parent`      | `ExtractorDocumentNode &`              | The document node under which decoded barcode results will be appended.                          |
| `engine`      | `const ExtractorEngine *`              | The extractor engine used to obtain the barcode decoder and node‐factory for building child nodes.|

---

## Returns

| Type   | Description                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bool` | Returns `true` if at least one barcode result was successfully decoded and appended to the `parent` node. Returns `false` otherwise.               |

---

## Exceptions / Errors

- **No explicit exceptions** are thrown by this function.  
- It assumes that `engine` is a valid pointer and that calls to `engine->barcodeDecoder()` and the document‐node factory will succeed.  
- Any low‑level errors (allocation failures, decoder internal errors) should be handled by downstream components of the extractor engine or decoder.

---

## Examples

### Example 1: Decode a Single Barcode

In the default mode, `expandNode` attempts to decode exactly one barcode using the provided hint flags. If successful, the decoded content is appended under `parentNode`.

```cpp
#include <QImage>
#include "BarcodeDocumentProcessorHelper.h"
#include "ExtractorEngine.h"

// Prepare image and engine
QImage barcodeImage(":/images/sample_qr.png");
ExtractorEngine engine = ExtractorEngine::create(); // hypothetical factory
ExtractorDocumentNode parentNode;

// Decode a single QR code (using default aspect ratio handling)
bool appended = BarcodeDocumentProcessorHelper::expandNode(
    barcodeImage,
    BarcodeDecoder::QrCode,
    parentNode,
    &engine
);

if (appended) {
    qDebug() << "One barcode decoded and appended successfully.";
} else {
    qDebug() << "No barcode detected.";
}
```

### Example 2: Multi‐Barcode Scan (Ignore Aspect Ratio)

When scanning documents that may contain multiple barcodes at arbitrary orientations, use the `IgnoreAspectRatio` hint to trigger a multi‐barcode scan. All detected barcodes are appended individually.

```cpp
#include <QImage>
#include "BarcodeDocumentProcessorHelper.h"
#include "ExtractorEngine.h"

// Prepare a document image containing multiple barcodes
QImage docImage(":/images/multi_barcode_page.jpg");
ExtractorEngine engine = ExtractorEngine::create();
ExtractorDocumentNode parentNode;

// Scan for multiple barcode types, ignoring aspect ratio to detect rotated or skewed codes
BarcodeDecoder::BarcodeTypes hints =
    BarcodeDecoder::QrCode |
    BarcodeDecoder::Code128 |
    BarcodeDecoder::IgnoreAspectRatio;

bool anyAppended = BarcodeDocumentProcessorHelper::expandNode(
    docImage,
    hints,
    parentNode,
    &engine
);

if (anyAppended) {
    qDebug() << "One or more barcodes detected and appended.";
} else {
    qDebug() << "No barcodes found in the document.";
}
```

---

## Notes

- **Single vs. Multi‐Decode**  
  The method distinguishes between single‐barcode and multi‐barcode modes by checking if the `IgnoreAspectRatio` bit is set in `barcodeHints`.  
  - **Multi‐barcode mode** (`IgnoreAspectRatio` set): calls `decodeMulti()`, iterates over all results, and invokes `appendBarcodeResult` on each—explicitly avoiding short‐circuiting to ensure every result is processed.  
  - **Single‐barcode mode** (any other hint): calls `decode()`, appending only the first (or only) result found.

- **Return Value Semantics**  
  - In multi‐barcode mode, `true` is returned if **any** of the decoded results yielded an appended node.  
  - In single‐barcode mode, the return value directly reflects whether the lone decode result was appended.

- **Dependency on `appendBarcodeResult`**  
  All actual node creation and insertion logic is delegated to `appendBarcodeResult()`. That function handles raw vs. structured content, wraps parsed nodes appropriately, and preserves original byte/string data.

- **Thread Safety**  
  The method itself is **not** thread‐safe. If invoked concurrently on shared `ExtractorEngine` or shared parent nodes, external synchronization is required.

- **Performance Consideration**  
  Multi‐barcode decoding can be more CPU‐intensive. Use `IgnoreAspectRatio` only when necessary (e.g., scanning rotated or multiple codes).

---
```