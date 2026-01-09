# createNodeFromData

# `ImageDocumentProcessor::createNodeFromData`

Creates an `ExtractorDocumentNode` containing a decoded image from the provided raw byte array. If the data cannot be decoded into a valid `QImage`, an empty (null) node is returned.

---

## Overview

The `createNodeFromData` method is part of the `ImageDocumentProcessor` class. It accepts raw image data (e.g. PNG, JPEG, BMP, GIF, etc.) in the form of a `QByteArray`, attempts to convert it into a `QImage`, and wraps that image inside an `ExtractorDocumentNode`. This is useful in pipelines where images are received as raw bytes (from files, network, databases, etc.) and need to be represented uniformly as document nodes for further processing or extraction.

---

## Function Signature

```cpp
ExtractorDocumentNode ImageDocumentProcessor::createNodeFromData(const QByteArray &encodedData) const;
```

---

## Parameters

| Parameter     | Type             | Description                                                                                 |
|---------------|------------------|---------------------------------------------------------------------------------------------|
| `encodedData` | `const QByteArray &` | A byte array containing raw image data. Supported image formats depend on Qt build (PNG, JPEG, BMP, GIF, TIFF, etc.). |

---

## Returns

| Return Type               | Description                                                                                                                                           |
|---------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| `ExtractorDocumentNode`   | A document node wrapping the decoded `QImage`. If decoding fails (`QImage::isNull()`), returns a default-constructed (empty) `ExtractorDocumentNode`. |

---

## Errors & Exceptions

- **No Exceptions Thrown**  
  This method does not throw C++ exceptions.  
- **Decoding Failure**  
  If `QImage::fromData(encodedData)` fails to interpret the byte stream as a valid image, the resulting `QImage` is null and an empty `ExtractorDocumentNode` is returned.  
- **Invalid Input**  
  Passing an empty `QByteArray` will also result in a null `QImage` and thus an empty node.

---

## Examples

### Example 1: Loading an Image from a File

```cpp
#include <QFile>
#include <QByteArray>
#include "imagedocumentprocessor.h"
#include "extractordocumentnode.h"

void processImageFile(const QString &filePath) {
    // Read raw image data from disk
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open file:" << filePath;
        return;
    }
    QByteArray rawData = file.readAll();
    file.close();

    // Decode and wrap into a document node
    ImageDocumentProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromData(rawData);

    if (!node.isValid()) {
        qWarning() << "Failed to decode image from file data.";
        return;
    }

    // Proceed with further processing, e.g. OCR, resizing, etc.
    handleNode(node);
}
```

### Example 2: Loading an Image from a Base64‑Encoded String

```cpp
#include <QByteArray>
#include <QImage>
#include <QDebug>
#include "imagedocumentprocessor.h"
#include "extractordocumentnode.h"

// A Base64-encoded PNG image (truncated for brevity)
static const char *base64Png = 
    "iVBORw0KGgoAAAANSUhEUgAA..."; 

void processBase64Image() {
    QByteArray encodedData = QByteArray::fromBase64(base64Png);
    
    ImageDocumentProcessor processor;
    ExtractorDocumentNode node = processor.createNodeFromData(encodedData);

    if (node.isValid()) {
        qDebug() << "Successfully decoded Base64 image. Size:"
                 << node.content<QImage>().size();
    } else {
        qWarning() << "Base64 decoding or image parsing failed.";
    }
}
```

---

## Notes

- **Format Support**  
  The actual supported image formats depend on how Qt was built and which image plugins are available (e.g., PNG, JPEG, TIFF, BMP, GIF).
- **Memory Considerations**  
  Decoding large images may consume significant memory. Consider downsampling or streaming for very large assets.
- **Thread Safety**  
  `QImage::fromData()` is reentrant but not necessarily fully thread-safe if Qt image plugins are not. Ensure you initialize Qt’s image formats (via `QImageReader::supportedImageFormats()`) before using in multithreaded contexts.
- **Empty Node Handling**  
  Consumers of `ExtractorDocumentNode` should always check validity (e.g., `node.isValid()`) before attempting to access the image content.
- **Further Customization**  
  For more control (e.g. specifying image format, alignment, scaling), consider using `QImageReader` directly prior to wrapping the QImage into a document node.

---

*End of documentation for `ImageDocumentProcessor::createNodeFromData`.*


# expandNode

```markdown
# `expandNode`

## Overview
`expandNode` is responsible for extending an `ExtractorDocumentNode` that contains an image by attempting to decode any barcodes present within that image. It avoids redundant work by skipping nodes that already have child nodes (indicating barcodes might already have been extracted) and uses the associated `ExtractorEngine` hints to tune the barcode decoding process (for example, loosening aspect ratio constraints when dealing with full-page raster images).

## Parameters

| Name | Type | Description |
|---|---|---|
| `node` | `ExtractorDocumentNode &` | Reference to the document node that contains the image to be analyzed. This node may be populated with child nodes representing decoded barcode data. |
| `engine` | `const ExtractorEngine *` | Pointer to the engine providing contextual hints (such as whether full-page raster images should be treated differently). Used to determine decoder configuration. |

## Returns
- **Type**: `void`
- **Description**: This function does not return a value. It acts by populating the provided node with decoded barcode child nodes through `BarcodeDocumentProcessorHelper::expandNode`.

## Exceptions / Errors
- While `expandNode` itself does not throw, it delegates to `BarcodeDocumentProcessorHelper::expandNode`, which may throw exceptions originating from barcode decoding (e.g., invalid image data, resource allocation failures). Calling code should handle such exceptions according to the application’s error-handling strategy.
- If `engine` is `nullptr` (which is not validated within this method), dereferencing it would result in undefined behavior. The caller must ensure `engine` is valid.

## Examples

### Example 1: Processing a new node with a barcode image
```cpp
ExtractorDocumentNode node;
// ... node is initialized with an image containing a QR code ...
ExtractorEngine engine;
engine.setHints(ExtractorEngine::ExtractFullPageRasterImages);

ImageDocumentProcessor processor;
processor.expandNode(node, &engine);

// After this call, node.childNodes() should contain one or more children representing the decoded QR code.
```

### Example 2: Skipping barcode expansion when already processed
```cpp
ExtractorDocumentNode node;
node.appendChild(barcodeNode); // Simulate prior barcode extraction

ExtractorEngine engine;

ImageDocumentProcessor processor;
processor.expandNode(node, &engine);

// The function returns immediately; no additional barcode decoding occurs.
```

## Notes
- The method first checks if `node.childNodes()` is empty. If not, it assumes barcode extraction has already been performed (e.g., by another processor such as a PDF handler) and exits early to avoid duplication.
- Barcode decoding hints are initialized to allow both 1D and 2D barcode formats. When the `ExtractorEngine` indicates that full-page raster images are being processed, the method adds `BarcodeDecoder::IgnoreAspectRatio` to the hints to better handle wide or full-page scans.
- `BarcodeDecoder::maybeBarcode` further refines the hint set based on the image dimensions.
- Ultimately, barcode decoding and node expansion are delegated to `BarcodeDocumentProcessorHelper::expandNode`, which inserts decoded barcodes as child nodes into the supplied `ExtractorDocumentNode`.
```