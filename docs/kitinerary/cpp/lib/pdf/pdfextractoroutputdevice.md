# PdfExtractorOutputDevice

```markdown
# PdfExtractorOutputDevice

A specialized output device for extracting plain text from PDF documents.  
`PdfExtractorOutputDevice` is a thin wrapper around `TextOutputDev` (from the Poppler/Ghostscript PDF library family) that configures the engine for text‐only extraction and forces Unix‐style end‐of‐line markers (`\n`).

---

## Overview

The `PdfExtractorOutputDevice` class constructor sets up a text extraction device with sensible defaults:

- **No external file**: Text is captured in‐memory (or printed to stdout) rather than written to a file.
- **Physical layout enabled**: Retains PDF’s original columns, paragraphs, and spacing.
- **Default text flags**: No special flags (e.g., hyphenation or ligature merging) are applied.
- **Raw order disabled**: Characters are returned in logical reading order, not raw glyph order.
- **Character sizing**: Relies on PDF’s own character size hints, without additional guessing.
- **Unix‑style EOL**: All lines end with `\n`.

This device is typically paired with a `PDFDoc` (or equivalent) to walk through pages and extract their text content.

---

## Constructor

```cpp
PdfExtractorOutputDevice::PdfExtractorOutputDevice();
```

### Parameters

This constructor takes **no** arguments.

| Name | Type | Description |
|:-----|:-----|:------------|
| –    | –    | –           |

### Returns

This is a constructor; it does **not** return a value.

### Exceptions / Errors

The constructor itself does not throw PDF‐specific exceptions, but:

- **std::bad_alloc**  
  May be thrown if underlying memory allocation fails.

Subsequent text‐extraction calls (e.g., rendering a page) may raise library‐specific errors such as parsing or I/O failures.

---

## Examples

Below are two usage scenarios demonstrating how to extract plain text from a PDF document.

---

### Example 1: Extract text from a single page to stdout

```cpp
#include <poppler/TextOutputDev.h>
#include <poppler/PDFDoc.h>
#include <poppler/GlobalParams.h>
#include <iostream>

int main(int argc, char** argv) {
    if (argc != 3) {
        std::cerr << "Usage: extract_text <pdf-file> <page-number>\n";
        return 1;
    }

    const char* pdfFile   = argv[1];
    int         pageNum   = std::atoi(argv[2]);

    // Initialize global PDF parameters (required by Poppler/Ghostscript).
    GlobalParams params;

    // Open the PDF document.
    PDFDoc doc(pdfFile);
    if (!doc.isOk()) {
        std::cerr << "Error: Cannot open PDF file: " << pdfFile << "\n";
        return 1;
    }

    // Create our specialized text‐extraction device.
    PdfExtractorOutputDevice textDev;

    // Render page content into the device (extracts text).
    doc.displayPage(pageNum, &textDev, nullptr, /* drawAnnots= */ false, /*flags=*/0);

    // Retrieve the extracted text and print to stdout.
    std::string pageText = textDev.getText();
    std::cout << pageText;

    return 0;
}
```

---

### Example 2: Extract full-document text into a C++ string

```cpp
#include <poppler/TextOutputDev.h>
#include <poppler/PDFDoc.h>
#include <poppler/GlobalParams.h>
#include <iostream>
#include <string>

std::string extractPdfText(const std::string& filePath) {
    GlobalParams params;
    PDFDoc doc(filePath.c_str());
    if (!doc.isOk()) {
        throw std::runtime_error("Failed to open PDF: " + filePath);
    }

    PdfExtractorOutputDevice textDev;
    int numPages = doc.getNumPages();

    for (int p = 1; p <= numPages; ++p) {
        // Append a form feed between pages for clarity.
        if (p > 1) {
            textDev.getText().push_back('\f');
        }
        doc.displayPage(p, &textDev, nullptr, /* drawAnnots= */ false, /*flags=*/0);
    }

    return textDev.getText();
}

int main() {
    try {
        std::string allText = extractPdfText("report.pdf");
        // You now have the entire document’s text in allText.
        std::cout << allText << "\n";
    } catch (const std::exception& e) {
        std::cerr << "Extraction error: " << e.what() << "\n";
        return 1;
    }
    return 0;
}
```

---

## Notes

- **EOL Configuration**  
  After delegating to `TextOutputDev(nullptr, true, 0, false, false)`, the constructor calls:
  ```cpp
  setTextEOL(eolUnix);
  ```
  This ensures every extracted line ends with `\n`, regardless of host‐platform conventions.

- **Physical Layout vs. Raw Order**  
  - `physicalLayout = true` preserves the visual grouping of text (columns, paragraphs).  
  - `raworder = false` reorders glyphs to match natural reading order.

- **In‑Memory vs. File Output**  
  Passing `nullptr` for the `TextOutputDev` file pointer means no external file is used. Text may be buffered internally and accessed via `getText()` (or printed directly to stdout if the implementation chooses).

- **Thread Safety**  
  Instances are not guaranteed thread‑safe. If you need to extract text from multiple pages in parallel, use separate `PdfExtractorOutputDevice` objects per thread.

- **Error Handling**  
  While the constructor is lightweight, rendering pages may throw PDF library errors. Wrap `displayPage()` or subsequent calls in try/catch blocks as needed.

---

*Document generated by an expert software engineer. For any questions or improvements, please refer to the Poppler/Ghostscript library documentation or the source code comments in `TextOutputDev.h`.*
```

# addRasterImage

```markdown
## `addRasterImage`

### Overview
`addRasterImage` is part of the PDF extraction pipeline and is responsible for capturing raster (bitmap) images encountered in a PDF document. It validates the incoming image data, determines the appropriate `QImage::Format` based on the image color space and bit depth, stores the transformation metadata, and enqueues the image for later processing or extraction. This method handles image scaling adjustments when the current transformation matrix (CTM) does not preserve the source image’s aspect ratio.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `state` | `GfxState *` | Current graphics state, used to inspect the current transformation matrix (CTM) and other drawing-related settings. |
| `ref` | `Object *` | Optional reference to the image object in the PDF file. If provided, a `PdfImageRef` is created to identify the source image. |
| `str` | `Stream *` | Image stream containing raw pixel data; required when `ref` is not available. |
| `width` | `int` | Width of the source image, in pixels. |
| `height` | `int` | Height of the source image, in pixels. |
| `colorMap` | `GfxImageColorMap *` | Color map associated with the image. Provides color space information and pixel component details. |
| `type` | `PdfImageType` | Enumerated value describing the kind of image (e.g., regular image, mask). Impacts validation rules and format selection. |

### Returns
This function does not return a value (`void`). Raster images that pass validation are stored internally in `m_images`.

### Exceptions / Errors
- **Early exit**: The function silently returns without storing an image if:
  - `colorMap` is null when expecting a normal image (`type == PdfImageType::Image`).
  - `colorMap` is invalid (`!colorMap->isOk()`).
  - `ref` is provided but does not reference an object (`!ref->isRef()`).
  - Neither `ref` nor `Stream` (`str`) is provided.
  - The color map’s mode or bit depth is unsupported for automatic format selection.

No exceptions are thrown; unsupported scenarios are handled by safely returning before modifying internal state.

### Examples

#### Example 1: Capturing an Indexed Image
```cpp
GfxState *state = ...; // current graphics state
Object *ref = ...; // reference to an embedded indexed image
Stream *imageStream = nullptr;
GfxImageColorMap *colorMap = indexedColorMap;
PdfImageType type = PdfImageType::Image;

pdfExtractorOutputDevice.addRasterImage(state, ref, imageStream, 512, 256, colorMap, type);
```
This stores an indexed-color image by creating a `PdfImage` entry with the appropriate format (`QImage::Format_RGB888`) and transformation matrix metadata derived from `state`.

#### Example 2: Loading a Mask Image from Stream
```cpp
GfxState *state = ...;
Object *ref = nullptr;
Stream *maskStream = ...; // raw mask data without an object reference
int width = 200;
int height = 400;
GfxImageColorMap *maskColorMap = maskColorMapInstance;
PdfImageType type = PdfImageType::Mask;

pdfExtractorOutputDevice.addRasterImage(state, ref, maskStream, width, height, maskColorMap, type);
```
Used for mask images; the function sets the format to `QImage::Format_Mono` and calls `load` since no reference is provided, ensuring the stream data is decoded immediately.

### Notes
- Format selection relies heavily on the properties of `GfxImageColorMap` (color space mode and bits per component). The function only supports monochrome masks, indexed images, 8-bit grayscale, and 24-bit RGB images; other combinations silently cause the image to be skipped.
- Aspect-ratio preservation: When the CTM distorts the source aspect ratio (non-square scaling without rotation/shear), the method adjusts the stored width or height to maintain proportional scaling. This is detected by comparing the source aspect ratio with the target aspect ratio derived from the CTM and only applies when there is no rotation or shear (`CTM[1]` and `CTM[2]` nearly zero).
- When an image reference is provided, the method records a `PdfImageRef` but defers loading the pixel stream until later (e.g., when the data is needed). If no reference exists, it immediately calls `load` with the provided stream.
- The resulting `PdfImage` contains metadata such as `m_transform` (from `PopplerUtils::currentTransform(state)`) and format, which downstream consumers use when rendering or exporting the image.
```

# drawImageMask

# `PdfExtractorOutputDevice::drawImageMask`

## Overview
`drawImageMask` is invoked during PDF processing when an image mask (monochrome stencil) is encountered—either as a referenced XObject or an inline image. It acts as a thin wrapper that validates the presence of image data and then delegates the actual mask‐extraction and storage to `addRasterImage` with the `PdfImageType::Mask` flag. Image masks are 1‑bit (monochrome) bitmaps used in PDFs to define clipping or stencil operations.

---

## Parameters

| Name          | Type         | Description                                                                                                            |
|---------------|--------------|------------------------------------------------------------------------------------------------------------------------|
| `state`       | `GfxState *` | Current graphics state. Provides the current transformation matrix (CTM) and drawing parameters for proper placement.  |
| `ref`         | `Object *`   | Optional reference to a PDF image XObject. If non‑null and a valid reference, the mask XObject will be tracked by ref. |
| `str`         | `Stream *`   | Stream containing the raw mask image data. Required when `ref` is null or immediate decoding is needed.               |
| `width`       | `int`        | Width of the mask image in pixels.                                                                                     |
| `height`      | `int`        | Height of the mask image in pixels.                                                                                    |
| `invert`      | `bool`       | Whether to invert the mask bits. **Currently ignored** (`Q_UNUSED`).                                                   |
| `interpolate` | `bool`       | Whether to interpolate (smooth) the mask when scaling. **Currently ignored** (`Q_UNUSED`).                             |
| `inlineImg`   | `bool`       | `true` if the mask originates from an inline image in the content stream—forces immediate decoding.                     |

---

## Returns
`void`  
This method does not return a value. On valid input, it forwards the mask to `addRasterImage`. In certain cases (no data or inline‑flag false), it exits without side effects.

---

## Exceptions / Errors
This function does **not** throw exceptions. Error or unsupported scenarios are handled via early returns:

- If **neither** `str` **nor** `inlineImg` is set, the method returns immediately—no mask is recorded.
- Any further image‐handling errors or unsupported bit depths/colorspaces are managed silently by the underlying `addRasterImage` (see below).

---

## Examples

### Example 1: Mask from an XObject Stream
```cpp
GfxState *state      = /* current graphics state */;
Object   *maskRef    = /* reference to a mask XObject */;
Stream   *maskStream = /* raw 1-bit mask stream data */;
int        w         = 300;
int        h         = 400;
bool       invert    = false;
bool       interp    = false;
bool       inlineImg = false;

pdfExtractorOutputDevice.drawImageMask(
    state,
    maskRef,
    maskStream,
    w,
    h,
    invert,
    interp,
    inlineImg
);
// The mask will be passed to addRasterImage as PdfImageType::Mask.
```

### Example 2: Inline Image Mask
```cpp
GfxState *state           = /* current graphics state */;
Object   *noRef           = nullptr;
Stream   *inlineMaskStream= /* inline-image mask data */;
int        width          = 100;
int        height         = 50;
bool       invertMask     = true;  // currently ignored
bool       doInterpolate  = true;  // currently ignored
bool       inlineFlag     = true;

pdfExtractorOutputDevice.drawImageMask(
    state,
    noRef,
    inlineMaskStream,
    width,
    height,
    invertMask,
    doInterpolate,
    inlineFlag
);
// Inline masks always trigger immediate loading as monochrome images.
```

---

## Notes
- **Ignored Flags**: The `invert` and `interpolate` parameters are marked with `Q_UNUSED` and have no effect in the current implementation. They are reserved for potential future enhancements (e.g., mask inversion or smoothing).
- **Early Exit**: If there is no image stream (`str == nullptr`) **and** the mask is not flagged as inline (`inlineImg == false`), the function returns immediately without invoking `addRasterImage`.
- **Delegation to `addRasterImage`**: The call  
  ```cpp
  addRasterImage(state, ref, str, width, height, nullptr, PdfImageType::Mask);
  ```  
  passes `nullptr` for the `GfxImageColorMap` (mask¹s color mapping) and marks the image type as `Mask`.  
- **Monochrome Masks**: PDF image masks are always 1‑bit-per-pixel. `addRasterImage` enforces `QImage::Format_Mono` and handles CTM-based transformation, loading, and storage.

---

## Dependency Documentation

### `addRasterImage`

#### Overview
`addRasterImage` is part of the PDF extraction pipeline and is responsible for capturing raster (bitmap) images encountered in a PDF document. It validates the incoming image data, determines the appropriate `QImage::Format` based on the image color space and bit depth, stores the transformation metadata, and enqueues the image for later processing or extraction. This method handles image scaling adjustments when the current transformation matrix (CTM) does not preserve the source image’s aspect ratio.

#### Parameters
| Name      | Type                   | Description                                                                      |
|-----------|------------------------|----------------------------------------------------------------------------------|
| `state`   | `GfxState *`           | Current graphics state, used to inspect the current transformation matrix (CTM) and other drawing-related settings. |
| `ref`     | `Object *`             | Optional reference to the image object in the PDF file. If provided, a `PdfImageRef` is created to identify the source image. |
| `str`     | `Stream *`             | Image stream containing raw pixel data; required when `ref` is not available.     |
| `width`   | `int`                  | Width of the source image, in pixels.                                           |
| `height`  | `int`                  | Height of the source image, in pixels.                                          |
| `colorMap`| `GfxImageColorMap *`   | Color map associated with the image. Provides color space information and pixel component details. |
| `type`    | `PdfImageType`         | Enumerated value describing the kind of image (e.g., regular image, mask). Impacts validation rules and format selection. |

#### Returns
`void`  
Raster images that pass validation are stored internally in `m_images`.

#### Exceptions / Errors
- **Early exit**: The function silently returns without storing an image if:
  - `colorMap` is null when expecting a normal image (`type == PdfImageType::Image`).
  - `colorMap` is invalid (`!colorMap->isOk()`).
  - `ref` is provided but does not reference an object (`!ref->isRef()`).
  - Neither `ref` nor `Stream` (`str`) is provided.
  - The color map’s mode or bit depth is unsupported for automatic format selection.

No exceptions are thrown; unsupported scenarios are handled by safely returning before modifying internal state.

#### Examples

**Example 1: Capturing an Indexed Image**
```cpp
GfxState *state = /* current graphics state */;
Object *ref = /* reference to an embedded indexed image */;
Stream *imageStream = nullptr;
GfxImageColorMap *colorMap = indexedColorMap;
PdfImageType type = PdfImageType::Image;

pdfExtractorOutputDevice.addRasterImage(
    state, ref, imageStream, 512, 256, colorMap, type
);
```

**Example 2: Loading a Mask Image from Stream**
```cpp
GfxState *state = /* current graphics state */;
Object *ref = nullptr;
Stream *maskStream = /* raw mask data without an object reference */;
int width = 200;
int height = 400;
GfxImageColorMap *maskColorMap = maskColorMapInstance;
PdfImageType type = PdfImageType::Mask;

pdfExtractorOutputDevice.addRasterImage(
    state, ref, maskStream, width, height, maskColorMap, type
);
```

#### Notes
- Format selection relies heavily on the properties of `GfxImageColorMap` (color space mode and bits per component). The function only supports monochrome masks, indexed images, 8‑bit grayscale, and 24‑bit RGB images; other combinations silently cause the image to be skipped.
- Aspect‐ratio preservation: When the CTM distorts the source aspect ratio (non‑square scaling without rotation/shear), the method adjusts the stored width or height to maintain proportional scaling.
- When an image reference is provided, the method records a `PdfImageRef` but defers loading the pixel stream until later. If no reference exists, it immediately calls `load` with the provided stream.
- The resulting `PdfImage` contains metadata such as `m_transform` (from `PopplerUtils::currentTransform(state)`) and format, which downstream consumers use when rendering or exporting the image.

# drawImage

## `drawImage`

### Overview
`drawImage` is invoked by the PDF rendering pipeline when a raster image is encountered in the content stream. It acts as a thin wrapper that validates the presence of image data (either through a stream or as an inline image) and then delegates all image handling, validation, transformation, and storage responsibilities to `addRasterImage`. This ensures that every embedded image is captured consistently for downstream extraction or rendering.

### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `state` | `GfxState*` | Current graphics state, from which transformation matrices and other drawing context are derived. |
| `ref` | `Object*` | Optional reference to the image object in the PDF. When provided, `addRasterImage` can defer decoding until necessary. |
| `str` | `Stream*` | Stream that contains the raw image data. Required when there is no object reference. |
| `width` | `int` | Width of the source image in pixels. Passes through to `addRasterImage`. |
| `height` | `int` | Height of the source image in pixels. |
| `colorMap` | `GfxImageColorMap*` | Color map describing the image’s color space and component depth. Required for normal images. |
| `interpolate` | `bool` | Ignored by this implementation (`Q_UNUSED`). Interpolation decisions are deferred elsewhere. |
| `maskColors` | `PopplerMaskColors*` | Ignored by this implementation (`Q_UNUSED`). Mask color handling is managed by `addRasterImage` if needed. |
| `inlineImg` | `bool` | Indicates whether the image is provided inline in the content stream. When `true`, a missing `str` is acceptable because the image data already resides in the operator stream. |

### Returns
`void`  
`drawImage` does not return a value; it either registers the image for extraction via `addRasterImage` or exits early when no image data is available.

### Exceptions / Errors
This function performs minimal validation and relies on `addRasterImage` to perform comprehensive checks. The only error condition handled locally is an early exit when:
- Both `str` is `nullptr` **and** `inlineImg` is `false`. In that case, there is no image data to process, so the function returns without invoking `addRasterImage`.

Any additional validation failures (e.g., invalid `colorMap`, unsupported formats, missing references) are handled silently inside `addRasterImage`, which simply skips the image.

### Examples

#### Example 1: Drawing a referenced image object
```cpp
GfxState *state = ...;
Object *imageRef = ...; // Reference to an embedded PDF image
Stream *imageStream = nullptr;
GfxImageColorMap *colorMap = ...; // valid color map describing the image
bool interpolate = true;
bool inlineImg = false;

pdfExtractorOutputDevice.drawImage(state, imageRef, imageStream, 640, 480, colorMap, interpolate, nullptr, inlineImg);
```
This registers the referenced image (no immediate stream) for later extraction. `addRasterImage` will use the reference to decode the image only when needed.

#### Example 2: Drawing an inline JPEG image
```cpp
GfxState *state = ...;
Object *ref = nullptr;
Stream *inlineStream = ...; // JPEG data embedded in the content stream
GfxImageColorMap *colorMap = ...;
bool inlineImg = true;

pdfExtractorOutputDevice.drawImage(state, ref, inlineStream, 300, 200, colorMap, false, nullptr, inlineImg);
```
Since the image is inline, the stream is already available and `inlineImg` is `true`, so `drawImage` forwards the data to `addRasterImage` for immediate processing.

### Notes
- `drawImage` does not process interpolation or mask colors directly. Those flags are marked as unused because the downstream `addRasterImage` logic either ignores them or handles them internally.
- The only guard performed here is to ensure an image stream is available unless the image is inline. All other validation (color space compatibility, bit depth checks, transformation adjustments) is centralized in `addRasterImage`.
- Inline images still need a valid `colorMap`, width, and height to be processed correctly.
- No exceptions are thrown: missing data merely causes the function to return early, ensuring robustness during PDF parsing.

# drawMaskedImage

```markdown
# `drawMaskedImage`

## Overview
The `drawMaskedImage` method handles the extraction of a PDF image that may have an associated explicit mask (soft mask). It forwards the main image—and, if present, its mask stream—to the raster‐image extraction pipeline by calling `addRasterImage`. The main image is always processed, while the mask image is only captured when the image object’s dictionary contains a `/Mask` stream entry.

---

## Parameters

| Name               | Type                   | Description                                                                                                                                   |
|--------------------|------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| `state`            | `GfxState *`           | Current graphics state; provides the current transformation matrix (CTM) and rendering parameters.                                            |
| `ref`              | `Object *`             | Reference to the PDF image object. If non-null and the image dictionary has a `/Mask` stream, that mask will be extracted.                    |
| `str`              | `Stream *`             | Stream containing the raw pixel data of the main image.                                                                                        |
| `width`            | `int`                  | Pixel width of the main image.                                                                                                                 |
| `height`           | `int`                  | Pixel height of the main image.                                                                                                                |
| `colorMap`         | `GfxImageColorMap *`   | Color map for the main image; defines its color space and bits per component.                                                                 |
| `interpolate`      | `bool`                 | PDF‐level interpolation flag for the main image (currently unused).                                                                            |
| `maskStr`          | `Stream *`             | Stream containing the raw mask data, if the image has an explicit `/Mask` entry.                                                               |
| `maskWidth`        | `int`                  | Pixel width of the mask image.                                                                                                                 |
| `maskHeight`       | `int`                  | Pixel height of the mask image.                                                                                                                |
| `maskInvert`       | `bool`                 | Inversion flag for the mask image (currently unused).                                                                                          |
| `maskInterpolate`  | `bool`                 | PDF‐level interpolation flag for the mask image (currently unused).                                                                            |

---

## Returns
`void`  

This function does not return a value. It enqueues the main image (and, conditionally, its mask) via `addRasterImage` for later processing or export.

---

## Exceptions / Errors
- **No exceptions thrown.**  
- If `ref` is `nullptr` or the image dictionary’s `/Mask` entry is not a stream, the mask parameters are silently ignored.  
- The parameters `interpolate`, `maskInvert`, and `maskInterpolate` are currently unused (`Q_UNUSED`).

---

## Examples

### Example 1: Extracting an Image with an Explicit Soft Mask
```cpp
// Setup PDF graphics state and image references
GfxState *state           = /* current graphics state */;
Object   *refImageObj     = /* reference to an embedded image object */;
Stream   *mainImageStream = /* raw image data stream */;
int       imgWidth        = 640;
int       imgHeight       = 480;
GfxImageColorMap *colorMap = /* initialized color map for RGB image */;

// Soft‐mask stream and its dimensions
Stream *maskStream = /* raw soft‑mask data stream */;
int maskWidth  = 640;
int maskHeight = 480;

// Interpolation / inversion flags (unused)
bool interpolate     = true;
bool maskInvert      = false;
bool maskInterpolate = false;

// Invoke drawMaskedImage: will enqueue both the RGB image and its mask
pdfExtractorOutputDevice.drawMaskedImage(
    state,
    refImageObj,
    mainImageStream,
    imgWidth,
    imgHeight,
    colorMap,
    interpolate,
    maskStream,
    maskWidth,
    maskHeight,
    maskInvert,
    maskInterpolate
);
```

### Example 2: Extracting an Inline Image without a Mask
```cpp
// Inline image (no PDF object reference)
GfxState *state             = /* current graphics state */;
Object   *noRef             = nullptr;
Stream   *inlineImageStream = /* raw inline image bytes */;
int       inlineWidth       = 200;
int       inlineHeight      = 100;
GfxImageColorMap *grayMap   = /* grayscale color map instance */;

// Mask parameters are ignored when ref == nullptr
pdfExtractorOutputDevice.drawMaskedImage(
    state,
    noRef,
    inlineImageStream,
    inlineWidth,
    inlineHeight,
    grayMap,
    false,   // interpolate
    nullptr, // maskStr
    0,       // maskWidth
    0,       // maskHeight
    false,   // maskInvert
    false    // maskInterpolate
);
```

---

## Notes
- **Unused Flags**: The parameters `interpolate`, `maskInvert`, and `maskInterpolate` are marked with `Q_UNUSED` and have no effect in the current implementation.  
- **Mask Extraction Condition**: A mask is only enqueued if `ref` is non-null and the image’s dictionary (`str->getDict()`) contains a `/Mask` entry that is a stream (`maskObj.isStream()`).  
- **Pipeline Delegation**: Both the main image and mask image (when processed) are forwarded to `addRasterImage`, which handles validation, format selection, and transformation metadata capture.  
- **Mask Color Map**: The mask is passed to `addRasterImage` with a `nullptr` color map, causing it to be treated as a monochrome mask (`PdfImageType::Mask`), whereas the main image is passed with its `colorMap` and `PdfImageType::Image`.  
```
```

# drawSoftMaskedImage

# `drawSoftMaskedImage`

## Overview

`drawSoftMaskedImage` is part of the PDF image‐extraction pipeline in `PdfExtractorOutputDevice`. It handles images that include a **soft mask** (SMask) stream, extracting both the base image and its corresponding mask for downstream processing. Internally, it leverages `addRasterImage` to register and enqueue the primary image and, if present, its soft‐mask image.

---

## Function Signature

```cpp
void PdfExtractorOutputDevice::drawSoftMaskedImage(
    GfxState *state,
    Object   *ref,
    Stream   *str,
    int       width,
    int       height,
    GfxImageColorMap *colorMap,
    bool      interpolate,
    Stream   *maskStr,
    int       maskWidth,
    int       maskHeight,
    GfxImageColorMap *maskColorMap,
    bool      maskInterpolate
);
```

---

## Parameters

| Name               | Type                    | Description                                                                                                                                                            |
|--------------------|-------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `state`            | `GfxState *`            | The current graphics state. Provides the current transformation matrix (CTM) and other drawing context needed by `addRasterImage`.                                       |
| `ref`              | `Object *`              | Optional PDF object reference for the base image. If non-null and valid, the image and its mask are recorded by reference (deferred loading) rather than loaded immediately. |
| `str`              | `Stream *`              | Stream containing raw pixel data for the base image.                                                                                                                   |
| `width`            | `int`                   | Width of the base image, in pixels.                                                                                                                                     |
| `height`           | `int`                   | Height of the base image, in pixels.                                                                                                                                   |
| `colorMap`         | `GfxImageColorMap *`    | Color map for the base image, defining its color space, bit depth, and component layout.                                                                                |
| `interpolate`      | `bool`                  | Flag indicating whether to interpolate (smooth) the base image on scaling. **Currently ignored** (unused).                                                              |
| `maskStr`          | `Stream *`              | Stream containing raw pixel data for the soft‐mask image (SMask).                                                                                                       |
| `maskWidth`        | `int`                   | Width of the soft‐mask image, in pixels.                                                                                                                               |
| `maskHeight`       | `int`                   | Height of the soft‐mask image, in pixels.                                                                                                                              |
| `maskColorMap`     | `GfxImageColorMap *`    | Color map for the soft‐mask image, defining its color space, bit depth, and component layout.                                                                           |
| `maskInterpolate`  | `bool`                  | Flag indicating whether to interpolate the mask image on scaling. **Currently ignored** (unused).                                                                        |

---

## Returns

This function returns no value (`void`).  

Its side effects are:

- Registers the base image via `addRasterImage(...)` with `PdfImageType::Image`.
- If the base image object dictionary contains an `SMask` entry that is a stream, registers the mask image via `addRasterImage(...)` with `PdfImageType::SMask`.

---

## Exceptions / Errors

`drawSoftMaskedImage` itself does **not** throw exceptions. Error handling and validation are delegated to `addRasterImage`. Possible early exits in `addRasterImage` include:

- Invalid or null `colorMap`.
- Unsupported color space or bit depth.
- Invalid `ref` (when provided but not a true PDF reference).
- Missing stream data.

In all such cases, the image (base or mask) is simply **not recorded**, and execution continues without interruption.

---

## Examples

### Example 1: Base Image with Soft Mask

```cpp
// Assume state, ref, and raw streams have been extracted from the PDF parser:
GfxState *state = /* current graphics state */;
Object   *ref   = /* PDF object reference for the image */;
Stream   *imgStream = /* stream for base image */;
Stream   *maskStream = /* stream for soft-mask image */;
int width       = 800;
int height      = 600;
int maskW       = 800;
int maskH       = 600;

// Color maps prepared from the PDF’s color space definitions:
GfxImageColorMap *imgColorMap  = /* e.g. RGB color map */;
GfxImageColorMap *maskColorMap = /* typically a grayscale color map */;

// The interpolation flags are ignored by this implementation.
pdfExtractorOutputDevice.drawSoftMaskedImage(
    state,
    ref,
    imgStream,
    width,
    height,
    imgColorMap,
    /*interpolate=*/false,
    maskStream,
    maskW,
    maskH,
    maskColorMap,
    /*maskInterpolate=*/false
);

// Result: Two raster entries enqueued—one for the base image and one for its SMask.
```

### Example 2: Base Image without a Valid SMask Entry

```cpp
GfxState *state       = /* current graphics state */;
Object   *imgRef      = /* PDF object reference for the image */;
Stream   *imgStream   = /* stream for base image */;
int imgW             = 400;
int imgH             = 300;
GfxImageColorMap *cm = /* grayscale colormap */;

// Provide a dummy mask stream even if SMask is not present:
Stream *dummyMaskStream = /* some stream, but unused if no actual SMask dict */;

pdfExtractorOutputDevice.drawSoftMaskedImage(
    state,
    imgRef,
    imgStream,
    imgW,
    imgH,
    cm,
    /*interpolate=*/true,
    dummyMaskStream,
    /*maskWidth=*/0,
    /*maskHeight=*/0,
    /*maskColorMap=*/nullptr,
    /*maskInterpolate=*/true
);

// Result: Only the base image is recorded. No mask image
// is added because the underlying PDF image dictionary
// did not include a valid SMask stream.
```

---

## Notes

- **Interpolation flags** (`interpolate`, `maskInterpolate`) are currently unused (`Q_UNUSED`), as smoothing is handled at render‑time or by downstream consumers.
- The primary image is **always** recorded first via:
  ```cpp
  addRasterImage(state, ref, str, width, height, colorMap, PdfImageType::Image);
  ```
- The soft mask is recorded **only if**:
  1. A valid `ref` to the image object exists.
  2. The image’s dictionary contains an `"SMask"` entry.
  3. That entry is a stream (`maskObj.isStream()`).
- Soft‐mask images (`PdfImageType::SMask`) are typically 8‑bit grayscale images defining per‑pixel transparency.  
- Any validation (null pointers, invalid color maps, unsupported bit depths) is performed in `addRasterImage`, which silently skips invalid image data rather than throwing.
- This method does **not** merge the mask into the image; it simply makes both streams available to the extraction pipeline. Downstream logic is responsible for blending or exporting a composite.

# saveState

```markdown
# `PdfExtractorOutputDevice::saveState`

## Overview
`saveState` records a **push graphic state** operation in the internal vector‑operation queue of `PdfExtractorOutputDevice`. This corresponds to the PDF content‑stream operator `q`, which saves the current graphics state (coordinate system, clipping path, color, line width, etc.) onto a stack. Later, you can call `restoreState` (equivalent to PDF’s `Q`) to revert to this saved state. 

Although a pointer to the current `GfxState` is passed in for API consistency, it is **not** used in the current implementation.

---

## Declaration
```cpp
void PdfExtractorOutputDevice::saveState(GfxState *state);
```

---

## Parameters

| Parameter | Type         | Description                                |
|:---------:|:------------:|:-------------------------------------------|
| `state`   | `GfxState*`  | Pointer to the current graphic state. <br>*(Currently unused; present for API consistency.)* |

---

## Return Value
This function returns nothing (`void`).

---

## Exceptions / Errors
- This method does **not** throw exceptions.
- The macro `Q_UNUSED(state)` is used to silence compiler warnings about the unused parameter.

---

## Examples

### Example 1: Simple State Push
```cpp
#include "PdfExtractorOutputDevice.h"
#include "GfxState.h"

int main() {
    PdfExtractorOutputDevice device;
    GfxState *currentState = /* obtained from your PDF parser */;

    // Save the current graphic state on the stack
    device.saveState(currentState);

    // ... perform further drawing or extraction operations ...

    return 0;
}
```

### Example 2: saveState() and restoreState() Workflow
```cpp
#include "PdfExtractorOutputDevice.h"
#include "GfxState.h"

void drawScaledRectangles(PdfExtractorOutputDevice &device, GfxState *state) {
    // 1) Save the current graphic state
    device.saveState(state);

    // 2) Apply a scaling transform and draw a rectangle
    device.concatState(2.0, 0.0, 0.0, 2.0, 10.0, 20.0);
    device.drawRect(0, 0, 100, 50);

    // 3) Restore the previous graphic state
    device.restoreState(state);
}

int main() {
    PdfExtractorOutputDevice device;
    GfxState *state = /* ... */;
    drawScaledRectangles(device, state);
    return 0;
}
```

---

## Notes
- The `Q_UNUSED(state)` macro signals that the `state` parameter is intentionally unused, preventing compiler warnings.
- Internally, `saveState` appends a `VectorOp` entry of type `PushState` (with empty data arrays) into the `m_vectorOps` member:
  ```cpp
  m_vectorOps.push_back(VectorOp{ VectorOp::PushState, {}, {} });
  ```
- A corresponding `restoreState` call pushes a `VectorOp::PopState`. Together, they mirror PDF’s `q`/`Q` operators.
- You can retrieve the recorded sequence of operations (including pushes and pops) via your device’s accessor (e.g., `getVectorOps()`), then replay or analyze them for rendering or extraction.
- **Thread Safety:** This method is not thread‑safe if called concurrently on the same `PdfExtractorOutputDevice` instance without external synchronization.
```


# restoreState

```markdown
## `restoreState`

### Overview
`restoreState` manages the internal vector operation stack used by `PdfExtractorOutputDevice` to track graphic state changes. When called, it simulates a state restore by either popping a previously pushed state or adding an explicit `PopState` operation if the last recorded operation is not a push. This helps maintain a correct sequence of vector operations when interpreting PDF content.

### Parameters
| Name  | Type        | Description |
|-------|-------------|-------------|
| `state` | `GfxState *` | Pointer to a graphic state object. This parameter is currently unused within the implementation (`Q_UNUSED(state)`), but it exists for interface compatibility and future extensibility. |

### Returns
`void`  
No value is returned. The function works by modifying the internal `m_vectorOps` container.

### Exceptions/Errors
No exceptions are thrown, and the function safely handles empty `m_vectorOps`. The only early exit is when no operations have been recorded yet, in which case the function simply returns without modifying anything.

### Examples

#### Example 1: Balancing a prior push
```cpp
PdfExtractorOutputDevice device;
// Simulation: a push was recorded earlier.
device.restoreState(currentState);  // This will remove the last PushState entry and avoid adding a redundant PopState.
```

#### Example 2: Handling unmatched restores
```cpp
PdfExtractorOutputDevice device;
// No prior push recorded; the stack is empty.
device.restoreState(currentState);  // No operation is added but if the stack had other operations, a PopState would be appended.
```

### Notes
- The method inspects `m_vectorOps` to determine whether the last operation is a `PushState`. If so, it simply removes that entry, effectively canceling the previous push without needing an explicit pop.
- If the last entry is not a `PushState` (or if the stack already contains unmatched operations), the method appends a new `PopState` operation. This ensures every `restoreState` call is mirrored by a recordable pop when necessary.
- `Q_UNUSED(state)` indicates that the `state` pointer is intentionally unused in the current implementation; the parameter exists for compatibility with interfaces that expect a `GfxState` pointer during state restoration.
- Since the function works solely by adjusting `m_vectorOps`, there are no side effects outside this container, and no resource allocations occur.
```

# isRelevantStroke

```markdown
# `isRelevantStroke` Function Documentation

## Overview
The `isRelevantStroke` function is a simple utility that determines whether a given `QPen` represents a “relevant” stroke for drawing operations. In this context, a stroke is considered relevant if it meets **both** of the following criteria:

1. The pen’s width is non-zero (within floating‑point tolerance).  
2. The pen’s color is exactly black (`Qt::black`).

This can be useful when filtering pens for rendering only visible (non‑hairline) strokes in black, or when you want to exclude zero‑width or colored strokes from a particular drawing pipeline.

---

## Function Prototype
```cpp
#include <QPen>
#include <Qt>        // For Qt::GlobalColor
#include <QtGlobal>  // For qFuzzyCompare

static bool isRelevantStroke(const QPen &pen);
```

---

## Parameters

| Name | Type      | Description                                                                                  |
|------|-----------|----------------------------------------------------------------------------------------------|
| pen  | `QPen &`  | A constant reference to the `QPen` object that you want to evaluate. Provides stroke width, color, and other pen attributes. |

---

## Returns

| Type   | Description                                                                              |
|--------|------------------------------------------------------------------------------------------|
| `bool` | Returns `true` if **both** conditions are met:                                           |
|        | 1. The pen’s width (floating‑point) is not zero (using `qFuzzyCompare`).                  |
|        | 2. The pen’s color is exactly `Qt::black`.                                               |
|        | Otherwise, returns `false`.                                                              |

---

## Exceptions / Errors
This function does **not** throw any exceptions and does not produce error states. It relies solely on value comparisons of the `QPen` object.

---

## Examples

Below are two practical usage examples showing how you might use `isRelevantStroke` in a Qt application.

### Example 1: Filtering a List of Pens
```cpp
#include <QPen>
#include <QList>
#include <QDebug>

// Suppose you have a list of various pens...
QList<QPen> allPens = {
    QPen(Qt::black, 2.0),
    QPen(Qt::red,   1.0),
    QPen(Qt::black, 0.0),  // hairline: effectively no stroke
    QPen(Qt::black, 0.5)
};

QList<QPen> relevantPens;
for (const QPen &pen : allPens) {
    if (isRelevantStroke(pen)) {
        relevantPens.append(pen);
    }
}

// Print out how many relevant pens we found
qDebug() << "Relevant (black & non-zero) pens count:" << relevantPens.size();
// Expected output: Relevant (black & non-zero) pens count: 2
```

### Example 2: Custom Paint Event in a QWidget
```cpp
#include <QWidget>
#include <QPainter>
#include <QPen>

class StrokeWidget : public QWidget {
    Q_OBJECT

protected:
    void paintEvent(QPaintEvent *event) override {
        Q_UNUSED(event);
        QPainter painter(this);

        // Define a set of test pens
        QVector<QPen> pens = {
            QPen(Qt::black, 3.0),
            QPen(Qt::black, 0.0),
            QPen(Qt::blue,  5.0),
            QPen(Qt::black, 1.5)
        };

        int y = 20;
        for (const QPen &pen : pens) {
            if (isRelevantStroke(pen)) {
                painter.setPen(pen);
                painter.drawLine(10, y, width() - 10, y);
                y += 20;
            }
        }
    }
};
```

---

## Notes

- **Floating‑Point Comparison**  
  The function uses `qFuzzyCompare(pen.widthF(), 0.0)` to safely compare the pen’s floating‑point width against zero. This avoids pitfalls of direct `==` comparisons with floating‑point values.
  
- **Strict Color Matching**  
  The color comparison (`pen.color() == Qt::black`) is exact. Pens with any other shade (e.g., dark gray, custom RGB black variants) will **not** be considered relevant—only the enum `Qt::black`.

- **No Side Effects**  
  The function does not modify the `QPen` or any global state.

- **Header Requirements**  
  Make sure to `#include <QPen>`, `<Qt>` (for `Qt::GlobalColor`), and `<QtGlobal>` (for `qFuzzyCompare`) before calling this function.

- **Use Cases**  
  - Filtering drawing instructions in a rendering pipeline.  
  - Skipping hairline or non‑black strokes when exporting vector graphics.  
  - Validating user input for custom drawing tools that only allow black, visible strokes.
```



# isRectangularPath

# `isRectangularPath`

Determines whether a given `QPainterPath` consists **only** of horizontal and vertical line segments (and move operations), i.e. an orthogonal (“rectangular”) path. Any diagonal lines or Bézier curves will cause the function to reject the path.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Errors & Debug Messages](#errors--debug-messages)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`isRectangularPath` iterates through all elements of a `QPainterPath` and verifies that each segment is either:

- A **move** operation (no drawing, simply repositioning the cursor), or  
- A **horizontal** line (y‐coordinate unchanged), or  
- A **vertical** line (x‐coordinate unchanged).

If it encounters any segment that is diagonal (both x and y change simultaneously) or any Bézier curve element, it logs a debug message and immediately returns `false`. Otherwise, after processing all elements successfully, it returns `true`.

---

## Function Signature

```cpp
static bool isRectangularPath(const QPainterPath &path);
```

---

## Parameters

| Name | Type                                | Description                                                   |
|------|-------------------------------------|---------------------------------------------------------------|
| `path` | `const QPainterPath &`           | The Qt path to analyze. The function does **not** modify it.  |

---

## Return Value

| Type   | Description                                                                                   |
|--------|-----------------------------------------------------------------------------------------------|
| `bool` | `true` if the path contains **only** orthogonal line segments (horizontal/vertical) and moves;<br>`false` otherwise. |

---

## Errors & Debug Messages

This function does **not** throw exceptions. Instead, it uses Qt’s debugging stream to report why a path was rejected:

| Condition                              | Debug Output                               |
|----------------------------------------|---------------------------------------------|
| Diagonal line detected                 | `path contains diagonal line, discarding`   |
| Bézier curve detected (`CurveTo`)      | `path contains a curve, discarding`         |

---

## Examples

### Example 1: Simple Rectangle

A classic rectangle path should pass the test:

```cpp
#include <QApplication>
#include <QPainterPath>
#include <QDebug>

// Assume isRectangularPath is in scope

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);

    QPainterPath rectPath;
    rectPath.moveTo(10, 10);
    rectPath.lineTo(110, 10);
    rectPath.lineTo(110, 60);
    rectPath.lineTo(10, 60);
    rectPath.closeSubpath();  // closes back to (10,10)

    bool ok = isRectangularPath(rectPath);
    qDebug() << "Is rectangular?" << ok;  // Expected output: true

    return 0;
}
```

### Example 2: Path with a Diagonal Line

Introducing a diagonal segment causes a rejection:

```cpp
#include <QPainterPath>
#include <QDebug>

// Assume isRectangularPath is in scope

void testDiagonal()
{
    QPainterPath diagPath;
    diagPath.moveTo(0, 0);
    diagPath.lineTo(50, 50);  // diagonal!

    bool ok = isRectangularPath(diagPath);
    qDebug() << "Diagonal path rectangular?" << ok;  
    // Logged output:
    // path contains diagonal line, discarding
    // diagonal path rectangular? false
}
```

### Example 3: Path with a Curve

Any Bézier curve element is also rejected:

```cpp
#include <QPainterPath>
#include <QDebug>

// Assume isRectangularPath is in scope

void testCurve()
{
    QPainterPath curvePath;
    curvePath.moveTo(0, 0);
    curvePath.cubicTo(25, 25, 50, 25, 75, 0);

    bool ok = isRectangularPath(curvePath);
    qDebug() << "Curve path rectangular?" << ok;
    // Logged output:
    // path contains a curve, discarding
    // curve path rectangular? false
}
```

---

## Notes

- **Floating‐point comparison**  
  The implementation uses a direct comparison (`x != elem.x && y != elem.y`) on `qreal` values. In high‐precision or transformed coordinate systems, you may wish to introduce an epsilon tolerance.
  
- **Supported Elements**  
  Only the following `QPainterPath::ElementType`s are accepted:
  - `MoveToElement`
  - `LineToElement`

  The function immediately rejects:
  - `CurveToElement`
  - `CurveToDataElement`

- **Closed Subpaths**  
  Calling `closeSubpath()` in `QPainterPath` implicitly adds a line back to the first point of the current subpath. If that line is neither strictly horizontal nor vertical, it will trigger rejection.

- **Debugging**  
  To suppress or redirect the debug messages (`qDebug()`), configure Qt’s message handler accordingly.

---

*End of Documentation*

# stroke

```markdown
# `PdfExtractorOutputDevice::stroke` Documentation

## Overview
`stroke` is part of the PDF extraction pipeline and is responsible for capturing only those stroke operations that are **relevant** (non-zero black pen) and **orthogonal** (rectangular) within the current graphics state. It filters out all other strokes to ensure that only clean, rectangular vector data is recorded. When a stroke passes the filters, it is transformed into a normalized path representation (using a winding fill rule) and stored alongside the current transformation matrix for later processing.

## Parameters

| Name  | Type        | Description |
|-------|-------------|-------------|
| `state` | `GfxState*` | Pointer to the current graphics state, which encapsulates the current path, pen, and transformation matrix from the Poppler rendering context. |

## Returns
This function returns `void`. The result of a successful stroke is stored in the internal `m_vectorOps` list; otherwise, no action is taken.

## Exceptions / Errors
- The function does **not** throw exceptions.
- If the current pen or path does not satisfy the internal criteria (`isRelevantStroke` and `isRectangularPath`), the stroke is silently ignored.
- Any failure in path conversion or other utilities is assumed to be handled internally by the helper functions (`PopplerUtils::convertPath`, etc.).

## Examples

### Example 1: Capturing a Valid Rectangular Stroke
Assume `state` contains a black stroke (non-zero width) along a rectangular path. When `stroke(state)` is invoked, the path is converted via `PopplerUtils`, validated, and appended to `m_vectorOps`.

```cpp
void PdfExtractorOutputDevice::exampleValidStroke(GfxState *state)
{
    // State is prepared with a rectangular path and a black thick pen.
    stroke(state);

    // After invocation, a VectorOp::Path entry is appended to m_vectorOps
    // containing the transformed path, the pen, and an empty brush.
}
```

### Example 2: Ignoring Irrelevant or Non-Rectangular Strokes
If the state’s pen is red or zero-width, or the path contains diagonal segments, the stroke is ignored.

```cpp
void PdfExtractorOutputDevice::exampleIgnoredStroke(GfxState *state)
{
    // State contains either a non-black pen, zero-width pen,
    // or a complex path (e.g., diagonal/cubic segments).
    stroke(state);

    // No new entry is added to m_vectorOps in these cases.
}
```

## Notes
- **Pen Filtering**: The function relies on `isRelevantStroke` to exclude hairline strokes or any color other than `Qt::black`.
- **Path Validation**: `PopplerUtils::convertPath` is used to transform the Poppler path into a `QPainterPath` with a `Qt::WindingFill` rule. `isRectangularPath` then ensures the path only contains horizontal/vertical segments and `moveTo` operations.
- **Transformation Persistence**: The current transformation matrix (`PopplerUtils::currentTransform(state)`) is stored with the path so that downstream consumers can reconstruct the stroke in the correct coordinate space.
- **Vector Operation Recording**: When all checks pass, the stroke is recorded as a `VectorOp::Path` entry containing the path, keep pen color, and an empty `QBrush` (since this is a stroke-only operation).
- **No Side Effects on Irrelevant Strokes**: If any condition fails, the method exits early without mutating `m_vectorOps`, avoiding unnecessary data for later stages.

This method is useful in scenarios like extracting only the clean rectangular outlines from a PDF for vectorization or pattern recognition while ignoring stylistic or decorative strokes.

# isRelevantFill

# `isRelevantFill`

Determines whether a given `QBrush` uses the “relevant” fill color (specifically, black). Commonly used in drawing or rendering pipelines to filter or highlight items that should be drawn with a black fill.

---

## Overview

The `isRelevantFill` function inspects the color of a Qt brush and reports whether it matches `Qt::black`. This simple utility can be used in rendering logic, style checks, or any scenario where black fills are treated specially (e.g., as a “relevant” or “highlighted” fill).

---

## Signature

```cpp
static bool isRelevantFill(const QBrush &brush);
```

---

## Parameters

| Name   | Type             | Description                                                |
|--------|------------------|------------------------------------------------------------|
| brush  | `const QBrush&`  | The brush whose fill color is to be tested for black.      |

---

## Returns

| Type   | Description                                                      |
|--------|------------------------------------------------------------------|
| `bool` | `true` if `brush.color()` is exactly `Qt::black`; `false` otherwise. |

---

## Exceptions / Errors

This function is exception-safe and does not throw.  
- It performs a simple color comparison and relies on Qt’s `QColor` `operator==`.  
- No error states or runtime faults are possible under normal use.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QBrush>
#include <QColor>
#include <Qt>

bool result1 = isRelevantFill(QBrush(Qt::black));   // true
bool result2 = isRelevantFill(QBrush(Qt::white));   // false

qDebug() << "Black brush relevant? " << result1;    // Output: Black brush relevant? true
qDebug() << "White brush relevant? " << result2;    // Output: White brush relevant? false
```

### Example 2: Filtering a List of Brushes

```cpp
#include <QBrush>
#include <QList>
#include <QColor>
#include <Qt>

// Suppose we have a list of brushes with different colors
QList<QBrush> brushes = {
    QBrush(Qt::black),
    QBrush(Qt::red),
    QBrush(QColor(0, 0, 0, 128)),  // semi-transparent black
    QBrush(Qt::blue),
    QBrush(Qt::black)
};

// Collect only those brushes considered “relevant” (pure, opaque black)
QList<QBrush> relevantBrushes;
for (const QBrush &b : brushes) {
    if (isRelevantFill(b)) {
        relevantBrushes.append(b);
    }
}

// relevantBrushes now contains only the brushes with color == Qt::black
qDebug() << "Number of relevant brushes:" << relevantBrushes.size(); 
// Output: Number of relevant brushes: 2
```

---

## Notes

- **Static Function**: Declared `static` to restrict linkage to the translation unit (source file) in which it is defined. If you intend to expose it in a header for wide use, remove `static` or place it within an appropriate namespace/class.
- **Color Comparison**: Uses `QColor::operator==` under the hood. This comparison checks RGBA equality, so brushes with the same RGB but different alpha values (transparency) will be considered _not_ relevant.
- **Dependencies**:  
  ```cpp
  #include <QBrush>
  #include <QColor>
  #include <Qt>          // for Qt::GlobalColor constants
  ```
- **Performance**: Extremely lightweight—suitable for per-item checks in rendering loops or UI logic.

---

*End of documentation for `isRelevantFill`.*


# fill

# `PdfExtractorOutputDevice::fill`

```cpp
void PdfExtractorOutputDevice::fill(GfxState *state);
```

---

## Overview

This method is invoked by Poppler’s rendering engine when a PDF “fill” operation (e.g. `f`, `f*`, `B`, etc.) is encountered in the content stream. Its primary purpose is to:

1. **Filter** out non‑“relevant” fills (via `isRelevantFill`, typically pure black brushes).  
2. **Convert** the current Poppler path into a `QPainterPath` using the non‑zero winding fill rule.  
3. **Discard** degenerate or empty paths (zero width/height).  
4. **Record** valid fill operations into the internal `m_vectorOps` list for later playback, analysis, or export.

---

## Parameters

| Name   | Type           | Description                                                                                 |
| ------ | -------------- | ------------------------------------------------------------------------------------------- |
| state  | `GfxState*`    | Pointer to the current Poppler graphics state. Contains the active path, brush, transform, etc. |

---

## Returns

| Type   | Description                                                  |
| ------ | ------------------------------------------------------------ |
| `void` | This function does not return a value.                       |

---

## Exceptions / Errors

This implementation is exception‑safe and does not throw.  
- Early `return` statements silently skip non‑relevant brushes or empty paths.  
- There are no runtime errors under normal operation.

---

## Examples

### Example 1: Overriding `fill()` in a PDF‐to‐Vector Extractor

```cpp
#include "PdfExtractorOutputDevice.h"
#include "PopplerUtils.h"
#include <QPainterPath>
#include <QPen>
#include <QBrush>

// Assume VectorOp and isRelevantFill(...) are defined elsewhere.

void PdfExtractorOutputDevice::fill(GfxState *state)
{
    // 1. Get the current brush from the graphics state
    const QBrush brush = PopplerUtils::currentBrush(state);

    // 2. Only record fills with a “relevant” brush (e.g. pure black)
    if (!isRelevantFill(brush)) {
        return;
    }

    // 3. Convert the Poppler path to a QPainterPath using non-zero winding rule
    QPainterPath path = PopplerUtils::convertPath(state->getPath(), Qt::WindingFill);

    // 4. Discard degenerate or empty paths
    QRectF bbox = path.boundingRect();
    if (bbox.width() == 0 || bbox.height() == 0) {
        return;
    }

    // 5. Capture the current transformation matrix
    QTransform transform = PopplerUtils::currentTransform(state);

    // 6. Record the vector fill operation for later use
    m_vectorOps.push_back(
        VectorOp{
            VectorOp::Path,
            transform,
            { path, QPen(), brush }
        }
    );
}
```

### Example 2: Playing Back Recorded Fills with `QPainter`

```cpp
#include <QImage>
#include <QPainter>
#include "PdfExtractorOutputDevice.h"

// After processing a page with PdfExtractorOutputDevice `device`,
// `device.m_vectorOps` contains all recorded fill operations.

QImage canvas(800, 600, QImage::Format_ARGB32_Premultiplied);
canvas.fill(Qt::white);

QPainter painter(&canvas);
painter.setRenderHint(QPainter::Antialiasing, true);

for (const VectorOp &op : device.m_vectorOps) {
    if (op.type == VectorOp::Path) {
        // Apply the original transform
        painter.setWorldTransform(op.transform);
        // Set pen (default) and brush (black)
        painter.setPen(op.args.pen);
        painter.setBrush(op.args.brush);
        // Draw the filled path
        painter.drawPath(op.args.path);
    }
}

canvas.save("extracted_black_fills.png");
```

---

## Notes

- **Winding‐Rule**: Uses `Qt::WindingFill` (non‑zero winding rule) to match PDF’s default fill behavior.
- **Brush Filtering**: Only brushes passing `isRelevantFill()` (pure, opaque black) are recorded. Transparent or colored brushes are skipped.
- **Degenerate Paths**: Paths with zero width or height are ignored to avoid meaningless operations.
- **Storage**: `m_vectorOps` is a `std::vector<VectorOp>` (or equivalent) that accumulates drawing commands. You can replay these operations with a `QPainter`, export them to SVG/Canvas, or analyze them further.
- **Exception Safety**: No exceptions are thrown; the method relies entirely on early exits for control flow.

---

*End of documentation for `PdfExtractorOutputDevice::fill`*

# eoFill

## `eoFill`

### Overview
`eoFill` performs an even-odd fill operation using the current graphics state. It is part of a PDF rendering pipeline where only certain fills are considered "relevant" (e.g., black fills). The method inspects the current brush, verifies that the fill is relevant, converts the current path into a Qt `QPainterPath`, ensures the path is non-empty, and records the vector drawing operation with the current transformation. This lets downstream consumers reproduce or analyze the filled geometry while respecting the even–odd fill rule.

### Parameters

| Name   | Type        | Description |
|--------|-------------|-------------|
| `state` | `GfxState*` | Pointer to the current Poppler graphics state, which provides access to the current path, brush, and transformation matrix. |

### Returns

| Type | Description |
|------|-------------|
| `void` | This function does not return a value. It records a vector operation when appropriate or no-ops otherwise. |

### Exceptions / Errors
- `eoFill` is exception-safe; it performs only conditional checks and push operations on a vector and does not throw.
- All checks (brush relevancy, bounding rectangle size) guard against invalid or empty drawings, so the method safely handles degenerate geometry.

### Examples

#### Example 1: Recording a Valid Even-Odd Fill
```cpp
GfxState *state = ...; // Poppler state with a path and brush
PdfExtractorOutputDevice device;

device.eoFill(state);
// If state has a black brush, non-empty bounds, and a valid path,
// a VectorOp describing that even-odd filled path will be appended to device.m_vectorOps.
```
This demonstrates calling `eoFill` when the current path and brush represent a valid fill. Only black fills with non-zero bounds will be recorded.

#### Example 2: Ignoring Non-Relevant Fills
```cpp
GfxState *state = ...; // Setup with a red brush
PdfExtractorOutputDevice device;

device.eoFill(state);
// Since the brush is not Qt::black, the method exits early.
// No VectorOp is added, keeping m_vectorOps focused on “relevant” geometry.
```
This shows how `eoFill` uses `isRelevantFill` to skip irrelevant colors such as red or blue, ensuring downstream consumers only see the filtered operations.

### Notes
- **Brush Filtering**: The helper `isRelevantFill` (defined elsewhere) is used to restrict recorded fills to those matching `Qt::black`. This is useful when only dark, possibly editorial, content is desired.
- **Conversion to `QPainterPath`**: `PopplerUtils::convertPath` converts the Poppler path to a Qt `QPainterPath`, setting the fill rule to `Qt::OddEvenFill`. This ensures consistent interpretation of overlapping contours.
- **Bounding Box Guard**: The bounding rectangle’s width and height are checked to avoid recording degenerate fills (e.g., single points or empty paths) that don’t render visibly.
- **Vector Recording**: When all checks pass, the method stores a `VectorOp` with the current transformation, empty pen, and the relevant brush. This vector operation can later be replayed or analyzed.
- **State Access**: It relies on `state->getPath()` and `PopplerUtils::currentTransform(state)` to access the current drawing context, so callers must ensure `state` reflects the intended graphics state before invoking `eoFill`.

# finalize

```markdown
## `PdfExtractorOutputDevice::finalize`

### Overview
`finalize` post-processes the recorded vector drawing operations collected by `PdfExtractorOutputDevice`. It condenses redundant state pushes and pops, merges adjacent path definitions when possible, and packages the resulting strokes into `PdfVectorPicture` instances that are handed off to the rendering/import pipeline via `addVectorImage`. This method is typically invoked once all PDF drawing commands have been processed and before any aggregated vector images are exported or rendered.

### Parameters
This method does not accept any parameters.

### Returns
This method does not return a value (`void`).

### Exceptions / Errors
- The method assumes that vector operations are well-formed; if underlying data structures are corrupted or manually modified, undefined behavior may occur.
- When encountering sequential `VectorOp::Path` records with differing transforms, the later strokes are silently skipped. No explicit error is raised, but users should be aware that strokes with non-matching transforms are not preserved by `finalize`.

### Examples

#### Example 1: Finalizing after parsing PDF vector streams
```cpp
PdfExtractorOutputDevice device;
// ... during PDF parsing, device records push/pop/path VectorOps ...
device.finalize(); // Consolidates the recorded strokes into vector pictures
```
Use this when you have finished capturing vector operations and need to aggregate them for rendering or exporting.

#### Example 2: Integrating with a custom exporter
```cpp
PdfExtractorOutputDevice extractor;
// after processing a page:
extractor.finalize();
auto images = extractor.vectorImages(); // hypothetical getter
exporter.add(images);
```
Call `finalize` before querying the collected vector images so that all available strokes are merged and stored properly.

### Notes
- The method first removes trivial state groups that only wrap a single path with a `PushState`/`PopState` pair. This prevents unnecessary nesting and enables adjacent path merges.
- It preserves the first transform encountered and rejects subsequent paths that use different transforms, avoiding the complexity of maintaining multiple coordinate spaces within a single picture.
- Strokes are accumulated into `PdfVectorPicture` objects. Each time a non-path operation is encountered (`PushState`, `PopState`, etc.) or at the end of the loop, any collected strokes are flushed via `addVectorImage`.
- Because transforms must match exactly for strokes to be combined, ensure that operations intended to be merged share identical transform matrices to avoid unexpected drops.
- This function should be called only once all vector operations for a given context/page have been recorded.

# addVectorImage

```markdown
# `PdfExtractorOutputDevice::addVectorImage`

## Overview
`addVectorImage` is responsible for registering a vector-based picture within the output device’s internal image collection. It first verifies that the vector path is plausibly decodable as a barcode, and only when this validation passes does it wrap the provided `PdfVectorPicture` into a `PdfImage` structure and store it. This method is typically used when extracting embedded vector graphics that may represent barcodes or similar features from PDF content.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `pic` | `const PdfVectorPicture &` | A reference to a vector picture representing the graphic to capture. It contains metadata such as dimensions, source size, transformation matrix, and the raw vector representation itself. |

## Returns
- **Type**: `void`
- **Description**: This method does not return a value. Its success is evidenced by the presence of an additional `PdfImage` entry in the device’s internal list when the vector picture passes the plausibility check.

## Exceptions / Errors
- This method does not throw exceptions in its current implementation.
- If `PdfBarcodeUtil::isPlausiblePath` determines that the vector picture cannot represent a plausible barcode path, the method simply returns early and does not record the image. This acts as a silent validation failure rather than an exception.

## Examples

### Example 1: Capturing a Barcode-like Vector Graphic
```cpp
PdfVectorPicture vectorPic = extractVectorGraphicFromPage(page);
if (vectorPic.isValid()) {
    outputDevice.addVectorImage(vectorPic);
}
```
*Explanation*: After extracting a vector graphic from a page, we delegate to `addVectorImage`. If the path looks like a barcode, it will be stored for later processing.

### Example 2: Processing Multiple Vector Graphics
```cpp
std::vector<PdfVectorPicture> graphics = parser.getVectorPictures();
for (const auto &graphic : graphics) {
    outputDevice.addVectorImage(graphic);
}
```
*Explanation*: Iterate through multiple vector pictures (e.g., from a PDF stream) and add each one that resembles a plausible barcode path.

## Notes
- The method depends on `PdfBarcodeUtil::isPlausiblePath` with the `BarcodeDecoder::Any` decoder mask to filter out vector shapes that are unlikely to represent barcodes.
- When a vector picture passes validation, a new `PdfImage` is configured using the picture’s dimensions, source dimensions, transform matrix, and the vector picture itself before it is appended to `m_images`.
- `PdfImage` objects store both raster-related metadata and the original vector picture, allowing later stages to interpret the image either as vector data or as a rasterized graphic if needed.
- No memory management concerns arise here because `img` is copied by value into `m_images`, which assumes a working copy semantics for `PdfImage`.

```

# processLink

# `processLink`

```cpp
void PdfExtractorOutputDevice::processLink(AnnotLink *link);
```

---

## Overview

The `processLink` method is responsible for handling link annotations (`AnnotLink`) encountered in a PDF document during text extraction. It delegates initial processing to the base class (`TextOutputDev`), filters out non-URI or invalid links, converts the annotation’s device‑space rectangle into user‑space coordinates, and then stores the discovered URI link (along with its bounding rectangle) in the device’s internal link list (`m_links`). This enables downstream consumers to retrieve a list of all URI links and their positions on the page.

---

## Parameters

| Name | Type          | Description                                                                          |
|:----:|:-------------:|:------------------------------------------------------------------------------------:|
| link | `AnnotLink*`  | Pointer to an annotation object representing a link annotation in the PDF page.     |

---

## Return Value

This function returns `void`.  
If the annotation is not a valid URI link, the method simply returns early without doing any insertion into the link list.

---

## Exceptions / Error Handling

- **Null Pointer Dereference**:  
  The method assumes `link` is not `nullptr`. Passing a `nullptr` will result in undefined behavior.
- **Invalid Annotation**:  
  - If `link->isOk()` returns `false`, or  
  - If `link->getAction()` returns `nullptr`, or  
  - If the action kind is not `actionURI`,  
  then the function returns immediately without throwing an exception.
- **Qt Exceptions**:  
  Converting the URI string to `QString` via `QString::fromStdString` is noexcept for well-formed UTF-8 strings; malformed data may result in unexpected string contents but will not throw.

---

## Detailed Behavior

1. **Base Class Processing**  
   Calls `TextOutputDev::processLink(link)` to allow any standard text‑extraction behavior to occur.
2. **Validation**  
   Checks that:
   - The annotation is valid (`link->isOk()`).
   - There is an associated action (`link->getAction()` is non-null).
   - The action kind is `actionURI`.
3. **Rectangle Extraction**  
   Retrieves the annotation’s device-space bounding rectangle via `link->getRect(&xd1, &yd1, &xd2, &yd2)`.
4. **Coordinate Conversion**  
   Transforms each corner from device-space (`xd*`, `yd*`) to user-space (`xu*`, `yu*`) coordinates by calling `cvtDevToUser`.
5. **Rectangle Normalization**  
   Computes the normalized `QRectF` that properly orders top/bottom and left/right by using `std::min`/`std::max`.
6. **Link Recording**  
   Constructs a `PdfLink` object containing:
   - The URI string (`QString::fromStdString(uriLink->getURI())`)
   - The normalized rectangle (`QRectF(...)`)
   
   and moves it into the member vector `m_links`.

---

## Examples

### Example 1: Basic PDF Link Extraction

```cpp
#include "PdfExtractorOutputDevice.h"
#include "GfxState.h"
#include "GlobalParams.h"
#include "StringUtil.h"

// Instantiate the PDF output device
PdfExtractorOutputDevice outDev;

// Assume 'page' is a valid PDF page object and 'links' holds its annotations
AnnotList *annotList = page->getAnnots();
if (annotList) {
    for (int i = 0; i < annotList->getNumAnnots(); ++i) {
        Annot *annot = annotList->getAnnot(i);
        if (annot->getKind() == annotLink) {
            // Process each link annotation
            outDev.processLink(static_cast<AnnotLink*>(annot));
        }
    }
}

// Retrieve the extracted links
auto extractedLinks = outDev.links();
for (const PdfLink &l : extractedLinks) {
    qDebug() << "Found link:" << l.uri() << "at rect" << l.rect();
}
```

### Example 2: Overriding for Custom Behavior

```cpp
class MyLinkExtractor : public PdfExtractorOutputDevice {
public:
    void processLink(AnnotLink *link) override {
        // Call base implementation to filter and record URI links
        PdfExtractorOutputDevice::processLink(link);

        // Custom hook: log every valid URI link
        if (!links().empty()) {
            const PdfLink &last = links().back();
            qInfo() << "[MyLinkExtractor] Captured link" << last.uri() 
                    << "at" << last.rect();
        }
    }
};

// Usage:
MyLinkExtractor extractor;
// ... (load PDF, traverse pages, call extractor.processLink for each link)
```

---

## Notes & Implementation Considerations

- **Coordinate Systems**  
  PDF annotations are defined in device coordinates (points relative to the rendered page). To map them to the PDF’s user coordinate system (which may be transformed or rotated), `cvtDevToUser` must be used.
- **Rectangle Normalization**  
  The code uses `std::min`/`std::max` to ensure `QRectF` is well‑formed (i.e., left < right, top < bottom), regardless of the annotation’s orientation.
- **Performance**  
  - `std::move` is used when pushing back the `PdfLink` into `m_links` to avoid unnecessary copies of the `QString` and `QRectF`.
  - Skipping non‑URI actions early (via the `if (!… ) return;` guard) reduces overhead when processing large documents with many non‑link annotations.
- **Thread Safety**  
  This method (and `PdfExtractorOutputDevice` in general) is **not** thread‑safe. All calls should be made from the same thread that owns the device instance.
- **Extensibility**  
  Subclasses can override `processLink` to implement custom filtering, logging, or modification of the link data before or after calling the base implementation.

---  
*End of documentation.*