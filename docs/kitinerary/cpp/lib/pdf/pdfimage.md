# isColor

```markdown
# `isColor`

```cpp
static inline bool isColor(GfxRGB rgb);
```

Detects whether a given RGB pixel should be treated as a “colored” pixel (i.e. having a significant chromatic component) rather than a pure grayscale or nearly identical‑channel value. This is especially useful for handling anti‑aliased or tinted barcodes where simple R=G=B checks or exact black/white filtering fail.

---

## Overview

`isColor` examines the red, green, and blue components of a `GfxRGB` struct and returns `true` if any pair of channels differ by more than a preset threshold (72 in 8‑bit scale, scaled by 256 for sub‑byte precision). Otherwise, it returns `false`, indicating the pixel is effectively grayscale (or too close to grayscale to be considered colored).

---

## Parameters

| Name | Type    | Description |
|:----:|:-------:|:------------|
| `rgb` | `GfxRGB` | A struct containing the red, green, and blue components of a pixel. Each channel (`rgb.r`, `rgb.g`, `rgb.b`) is stored as a `GfxComp` (an integer equal to the 0–255 value multiplied by 256). |

---

## Returns

| Type   | Description |
|:------:|:------------|
| `bool` | `true` if the pixel is considered colored (any two channels differ by more than the threshold), `false` otherwise. |

---

## Exceptions / Errors

This function does **not** throw any exceptions and has no error conditions. It performs simple integer arithmetic and comparisons.

---

## Examples

### Example 1: Grayscale Pixel

```cpp
#include <cassert>

GfxRGB grayPixel = {128 * 256, 128 * 256, 128 * 256};
bool result = isColor(grayPixel);
assert(result == false); // All channels equal ⇒ not considered color
```

### Example 2: Pure Red Pixel

```cpp
#include <cassert>

GfxRGB redPixel = {255 * 256, 0 * 256, 0 * 256};
bool result = isColor(redPixel);
assert(result == true); // R vs. G/B far exceed the threshold ⇒ colored
```

### Example 3: Lightly Tinted Barcode Pixel

```cpp
#include <iostream>

GfxRGB tintedPixel = {100 * 256,  96 * 256, 102 * 256};
if (isColor(tintedPixel)) {
    std::cout << "This pixel is treated as colored.\n";
} else {
    std::cout << "This pixel is treated as grayscale.\n";
}
// Differences are small; likely prints "grayscale".
```

---

## Notes

- **Threshold Constant**  
  Internally, the function uses:
  ```cpp
  enum { Threshold = 72 * 256 }; // 72 in 8-bit color scale, scaled by 256
  ```
  − `72` was chosen empirically to filter out anti‑aliased edges and subtly tinted barcodes.

- **Why Not R=G=B?**  
  Some barcode images (e.g., SNCF, Renfe) are anti‑aliased in gray; others (KLM/AF) are tinted. A strict `R == G == B` test or pure black/white threshold fails to detect these reliably.

- **Performance**  
  Declared `static inline` to encourage compile‑time inlining and minimize call-overhead in performance‑sensitive image‑processing loops.

- **Dependencies**  
  Requires `<cmath>` for `std::abs`. Ensure `GfxRGB` and `GfxComp` are defined (typically in your graphics/renderer headers).

---

**Author:** Your Name • **Date:** YYYY‑MM‑DD  
```

# load

# `PdfImagePrivate::load`

## Overview
`load` reconstructs a `QImage` from a PDF image stream (`Stream*`). It supports both monochrome bitmask images (`QImage::Format_Mono`) and general raster images by decoding colors through a `GfxImageColorMap`. The function honors hints such as aborting if a colored pixel is detected (`AbortOnColorHint`) and optionally converts the result to grayscale (`ConvertToGrayscaleHint`). After decoding, it caches the image either in the document’s image map (when the image has a reference) or in `m_inlineImageData` for inline images.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `str` | `Stream*` | Stream pointing to the raw image data in the PDF. Must remain valid through the call. |
| `colorMap` | `GfxImageColorMap*` | Map describing how to interpret bytes from the stream (number of components, bit depth, color conversion). Required for non-mono images. |

## Returns
| Type | Description |
| --- | --- |
| `QImage` | Decoded image. If an early abort condition is triggered (e.g., colored pixel detected while `AbortOnColorHint` is set), an empty `QImage` is returned. |

## Exceptions / Errors
- No C++ exceptions are thrown.
- If `AbortOnColorHint` is set and a colored pixel is detected (via `isColor`), the function stops decoding and returns an empty `QImage`.
- Invalid parameters or corrupt streams will likely result in undefined behavior; callers should ensure the stream and color map are valid.

## Examples

### Example 1: Loading a monochrome mask
```cpp
Stream* maskStream = ...;
GfxImageColorMap* colorMap = ...; // unused for Format_Mono
PdfImagePrivate image;
image.m_format = QImage::Format_Mono;
image.m_sourceWidth = 256;
image.m_sourceHeight = 256;

QImage mask = image.load(maskStream, colorMap);
if (!mask.isNull()) {
    // Use the mask as alpha channel or stencil
}
```
The function reads the bitmask row by row, inverting bits (`xor 0xff`), and caches the result.

### Example 2: Loading an RGB image with color abort
```cpp
Stream* rgbStream = ...;
auto colorMap = createColorMapForRgb(); // returns GfxImageColorMap*
PdfImagePrivate image;
image.m_format = QImage::Format_RGB888;
image.m_loadingHints = PdfImage::AbortOnColorHint;

QImage img = image.load(rgbStream, colorMap);
if (img.isNull()) {
    // A colored pixel was detected, processing was aborted.
} else {
    // Safe to treat as grayscale image
}
```
The method decodes each pixel through `colorMap->getRGB`, checks `isColor`, and either stores RGB bytes or, if grayscale conversion is requested, stores only the green channel.

## Notes
- **Monochrome Handling**: `Format_Mono` images bypass the color map. The stream is (re)wound, and bits are read one byte at a time. Inverted bytes are directly written to the image buffer.
- **ImageStream**: For non-mono images, the helper `ImageStream` handles line buffering, considering the number of components and bit depth.
- **Hints**:
  - `PdfImage::ConvertToGrayscaleHint` forces output into `Format_Grayscale8`.
  - `PdfImage::AbortOnColorHint` causes an early return with an empty image when `isColor` detects chromatic content.
- **Caching**: If `m_ref` is valid, the decoded image is stored in `m_page->m_doc->m_imageData[m_ref]`; otherwise, it is stored in `m_inlineImageData`.
- **Compatibility**: Handles both `str->reset()` (older Poppler versions) and `str->rewind()` (newer versions) to reposition the stream before decoding rows.
- **Performance**: The inner loops minimize allocations by writing directly to `QImage::scanLine` buffers and using `colToByte` to normalize channel data.

# load

```markdown
## `PdfImagePrivate::load`

### Overview
Loads the cached Poppler-backed image for the current PDF page reference (`m_ref`). The method first checks the document’s image cache (`m_doc->m_imageData`) and returns any previously decoded `QImage`. If the image is not cached, it fetches the Poppler object corresponding to the image or mask reference, decodes the stream via the internal `load` helper, and caches the resulting `QImage`. The method supports three reference types — `Image`, `Mask`, and `SMask` — and gracefully returns an empty `QImage` when the reference cannot be decoded.

### Parameters
This method does not accept any parameters. It uses member state (`m_ref`, `m_page`, `m_colorMap`, etc.) to perform its work.

### Returns
- `QImage` — The decoded image associated with `m_ref`. If the image has previously been decoded, this method returns the cached `QImage`. If decoding fails (e.g., unsupported type or missing stream), it returns a default-constructed, null `QImage`.

### Exceptions / Errors
- This method does not throw exceptions. If the referenced Poppler object is missing or the stream cannot be decoded, it returns an empty `QImage`.
- If the reference type is unrecognized (outside `Image`, `Mask`, `SMask`), the method falls through and returns an empty `QImage`.

### Examples

#### Retrieve a standard XObject image
```cpp
PdfImagePrivate imagePrivate(pageSharedPtr, imageRef, colorMapSharedPtr);
QImage image = imagePrivate.load();
if (!image.isNull()) {
    displayImage(image);
}
```

#### Fetch an SMask (soft mask) image for blending operations
```cpp
PdfImagePrivate softMaskRef(page, softMaskPdfRef, colorMap);
QImage maskImage = softMaskRef.load();
if (!maskImage.isNull()) {
    applySoftMask(baseImage, maskImage);
}
```

### Notes
- The method creates a `PopplerGlobalParams` instance when decoding an uncached image. This ensures Poppler has the global configuration it needs for stream decoding.
- When encountering `Mask` or `SMask` references, it looks for a nested stream named `Mask` or `SMask` in the dictionary before decoding. If the nested object isn’t a stream, it returns an empty image.
- Cached entries in `m_doc->m_imageData` avoid redundant decoding by returning previously processed `QImage` instances.
- The helper `load(QSharedPointer<Stream>, ColorMap *)` (not shown here) is responsible for interpreting the raw PDF stream and the associated color map to produce the final `QImage`.
- The method relies on `refNum()` and `refGen()` of `m_ref` to fetch the correct PDF object from Poppler’s cross-reference table.
```

# PdfImage

# PdfImage Constructor

```cpp
PdfImage::PdfImage()
    : d(new PdfImagePrivate)
{
}
```

## Overview

The `PdfImage` constructor initializes a new instance of the `PdfImage` class. Internally, it allocates and sets up a private implementation (`PdfImagePrivate`) to hide implementation details (PIMPL idiom), enabling binary compatibility and reducing compile‐time dependencies.

---

## Parameters

This constructor does **not** take any parameters.

| Name | Type | Description |
|:-----|:-----|:------------|
| —    | —    | —          |

---

## Returns

This is a constructor; it does not return a value. After successful execution, you have a fully constructed `PdfImage` object with its private data initialized.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if the allocation of `PdfImagePrivate` fails (i.e., insufficient memory).

No other exceptions are propagated by this constructor.

---

## Examples

Below are two common usage scenarios demonstrating how to create and work with `PdfImage`.

### Example 1: Stack Allocation and Basic Usage

```cpp
#include "PdfImage.h"
#include <iostream>

int main()
{
    // Create a PdfImage on the stack
    PdfImage image;

    // Hypothetical API calls on PdfImage
    if (image.loadFromFile("diagram.png")) {
        std::cout << "Image loaded successfully.\n";
        image.renderToPdf("output.pdf");
    } else {
        std::cerr << "Failed to load image.\n";
    }

    return 0;
}
```

### Example 2: Heap Allocation and Smart Pointer Management

```cpp
#include "PdfImage.h"
#include <memory>

int main()
{
    // Create a PdfImage on the heap and manage it with a smart pointer
    auto imagePtr = std::make_unique<PdfImage>();

    // Perform operations on the image
    imagePtr->setScale(0.75);
    if (imagePtr->loadFromData(rawImageData, rawImageSize)) {
        imagePtr->embedInPdfPage(pdfPage);
    }

    // imagePtr is automatically deleted when it goes out of scope
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  The constructor allocates a private implementation object (`PdfImagePrivate`). This hides internal data members and improves compile‐time encapsulation.

- **Binary Compatibility**  
  Using a d-pointer (`d`) preserves binary compatibility when the internals of `PdfImagePrivate` change between library versions.

- **Exception Safety**  
  If `new PdfImagePrivate` fails, the constructor will propagate `std::bad_alloc`. No partial state is exposed because the object’s lifetime did not begin.

- **Default Initialization**  
  All public members of `PdfImage` (if any) should be considered in their default-initialized state immediately after construction. Further method calls (e.g., `loadFromFile`, `setScale`) are required to populate or configure the image before rendering or embedding.

---

*End of PdfImage Constructor Documentation*

# PdfImage

# `PdfImage` Copy Constructor (`PdfImage::PdfImage(const PdfImage&) = default;`)

---

## Overview

The copy constructor for the `PdfImage` class performs a member‐wise (shallow) copy of an existing `PdfImage` instance. By defaulting this constructor, the compiler-generated routine is used, ensuring that all data members of the source object are copied into the new object. This is useful when you need to duplicate an image object—along with its associated metadata and handles—without manually reinitializing every field.

---

## Declaration

```cpp
// In PdfImage.h
class PdfImage {
public:
    // ...
    PdfImage(const PdfImage&) = default;
    // ...
};
```

---

## Parameters

| Parameter | Type                 | Description                                     |
| :-------- | :------------------- | :---------------------------------------------- |
| `other`   | `const PdfImage &`   | Reference to the existing `PdfImage` instance to copy. |

---

## Returns

This constructor does not return a value. Instead, it initializes a newly created `PdfImage` object as a copy of the `other` instance.

---

## Exceptions

This defaulted copy constructor is `noexcept` if and only if all of the class’s data members’ copy constructors are `noexcept`. In typical implementations:

- **Does not throw** under normal circumstances.
- Propagates exceptions if any member’s copy constructor throws.

---

## Usage Examples

### Example 1: Simple Duplication

```cpp
#include "PdfImage.h"

int main() {
    // Assume loadFromFile returns a valid PdfImage
    PdfImage original = PdfImage::loadFromFile("logo.png");

    // Copy-construct a new object
    PdfImage copy = original;

    // Both original and copy can now be used independently
    copy.setPosition(100, 200);
    original.drawOnPage(page1);
    copy.drawOnPage(page2);

    return 0;
}
```

### Example 2: Passing by Value into a Function

```cpp
#include "PdfDocument.h"
#include "PdfImage.h"

// Function that takes ownership of a PdfImage copy
void embedLogo(PdfDocument& doc, PdfImage logoImage) {
    // logoImage is a local copy
    logoImage.scale(0.5);
    doc.addImage(logoImage);
}

int main() {
    PdfDocument doc;
    PdfImage logo = PdfImage::loadFromFile("company_logo.png");

    // Pass by value: invokes the default copy constructor
    embedLogo(doc, logo);

    doc.save("output.pdf");
    return 0;
}
```

---

## Notes

- **Shallow vs. Deep Copy**  
  The defaulted copy constructor performs a shallow (member-wise) copy of all data members. If `PdfImage` internally manages large image buffers or GPU/operating‐system resources, those handles/pointers are copied as-is.  
  - If you require a deep copy of the image data (i.e., duplicating pixel buffers), consider implementing a custom copy constructor or providing a dedicated `clone()` method.

- **Rule of Zero/Three/Five**  
  Because this constructor is explicitly defaulted, you should verify whether you also need to explicitly define (or delete) other special member functions (destructor, move constructor, move assignment, copy assignment) to satisfy the Rule of Three or Rule of Five for correct resource management.

- **`noexcept` Qualification**  
  If all members of `PdfImage` are `noexcept`‐copyable, you may mark the copy constructor as `noexcept` to enable stronger exception safety guarantees:
  ```cpp
  PdfImage(const PdfImage&) noexcept = default;
  ```

- **Compiler-Generated Behavior**  
  By using `= default;`, you delegate the generation of the function body to the compiler. This ensures consistency with future changes to the class’s data members, reducing maintenance overhead.

---

> _For more advanced usage (deep cloning, thread safety, handle-sharing), refer to the `PdfImage` class reference or the library’s extension guidelines._

# height

# `PdfImage::height`

```cpp
int PdfImage::height() const;
```

---

## Overview

Retrieves the height of the PDF image in integer units, accounting for any transformation that has been applied.  
- If the underlying `QImage` format is `Format_Invalid`, it simply returns a stored “raw” height value (`d->m_height`).  
- Otherwise, it uses the internal `QTransform` (`d->m_transform`) to map a unit rectangle `(0,0)-(1,-1)`, computes its bounding rectangle, and returns its height (truncated to `int`).

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type | Description |
| ---- | ----------- |
| `int` | The height of the image in transformed units. If the image format is `QImage::Format_Invalid`, this is the raw height stored in the object; otherwise it is the height of the bounding rectangle after applying the transform. |

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- If the image is uninitialized or marked invalid (`QImage::Format_Invalid`), no error is raised; the stored raw height is returned.

---

## Examples

### Example 1: Basic Usage with Raw Height

```cpp
PdfImage img;
// Suppose img.d->m_format == QImage::Format_Invalid
// and img.d->m_height was initialized to 480 somewhere.
int h = img.height();
qDebug() << "Raw image height (no QImage data):" << h;  // Outputs: 480
```

### Example 2: Applying a Scale Transform

```cpp
PdfImage img;
img.load("diagram.pdf");                    // load sets d->m_format != Format_Invalid
img.setTransform(QTransform().scale(2.0, 3.0));
// A unit rectangle (1×1) scaled by (2×3) → height = 3.0 → truncated to 3
int scaledH = img.height();
qDebug() << "Scaled image height:" << scaledH;         // Outputs: 3
```

### Example 3: Applying a Rotation Transform

```cpp
PdfImage img;
img.load("logo.pdf");                        // ensure valid QImage format
// Rotate 90 degrees clockwise: original unit-rectangle height becomes width in the bounding box
img.setTransform(QTransform().rotate(90));
int rotatedH = img.height();
qDebug() << "Rotated image height (90°):" << rotatedH;
```

---

## Notes

- **Raw vs. Transformed Height**  
  - When `d->m_format == QImage::Format_Invalid`, no image data is present; the method bypasses any transform logic and returns `d->m_height`.  
  - Otherwise, it computes the height of the transformed unit-rectangle `(0,0)-(1,-1)`.
- **Why `(1, -1)`?**  
  The rectangle `(0,0)→(1,-1)` represents a unit height in the PDF Y‑axis direction (PDF’s Y-axis typically points **upwards**, whereas Qt’s Y-axis points **downwards**).  
- **Bounding Rectangle**  
  Using `map(QRectF(…)).boundingRect().height()` ensures that any rotation, skew, or compound transform yields a positive height enclosing the entire transformed shape.
- **Integer Truncation**  
  The result of `boundingRect().height()` is a floating‑point value that is implicitly converted to `int`, truncating any fractional part.  
- **Const-Correctness**  
  This member function is `const` and does **not** modify the internal state of the `PdfImage` object.

---

*End of `PdfImage::height` documentation.*

# width

# `PdfImage::width() const`

---

## Overview

Retrieves the effective width of a PDF-backed image after any applied geometric transform.  
- If the underlying image format is invalid (indicating that the PDF page/image has not been rasterized into a `QImage`), it returns the raw stored width (`d->m_width`).  
- Otherwise, it computes the horizontal span of a unit rectangle transformed by the image’s current `QTransform`, effectively giving the image’s width in device (or output) coordinates.

---

## Syntax

```cpp
int PdfImage::width() const;
```

---

## Parameters

This member function takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Type | Description |
|------|-------------|
| `int` | The width of the PDF image. <br><br>**Case 1**: If the internal format is `QImage::Format_Invalid`, returns the stored logical width (`d->m_width`). <br>**Case 2**: Otherwise, returns the width of the transformed unit rectangle in device coordinates (i.e., `transform.map(QRectF(0,0,1,-1)).boundingRect().width()`). |

---

## Exceptions / Errors

This function does **not** throw C++ exceptions.  
- All Qt calls (`QTransform::map()`, `boundingRect()`, etc.) used internally are exception-safe and will not propagate exceptions.  
- If the transform is degenerate (e.g., zero scale), the computed width may be zero.

---

## Examples

### Example 1: Basic Usage
```cpp
// Assume `pageImage` is a PdfImage loaded from a PDF document
PdfImage pageImage = pdfDocument.page(0).renderToImage();

// Query the current width in device coordinates
int currentWidth = pageImage.width();
qDebug() << "Rendered PDF page width:" << currentWidth << "pixels";
```

### Example 2: After Applying a Rotation & Scale Transform
```cpp
// Create a PdfImage and apply a 45° rotation + 2× scale transform
PdfImage rotatedImage = pdfDocument.page(1).renderToImage();
QTransform transform;
transform.rotate(45);
transform.scale(2.0, 2.0);
rotatedImage.setTransform(transform);

// Now compute the transformed width
int transformedWidth = rotatedImage.width();
qDebug() << "Rotated & scaled PDF width:" << transformedWidth << "device units";
```

---

## Notes

- **Unit Rectangle Mapping**  
  The call to  
  ```cpp
  d->m_transform.map(QRectF(0, 0, 1, -1))
  ```  
  maps the rectangle spanning one logical unit in the PDF’s X direction and one logical unit in the negative Y direction into device space. The `boundingRect()` of this mapped polygon yields the axis-aligned envelope; its `width()` is taken as the effective horizontal dimension.

- **Rounding / Conversion**  
  `boundingRect().width()` returns a `qreal` (double), which is implicitly converted to `int` on return. Fractional values are truncated toward zero. If you require a different rounding policy (e.g., ceiling or floor), apply it explicitly:

  ```cpp
  int w = std::ceil(d->m_transform.map(QRectF(0,0,1,-1))
                          .boundingRect()
                          .width());
  ```

- **Invalid Format Shortcut**  
  If `d->m_format == QImage::Format_Invalid`, the method skips the transform step and directly returns the stored width (`d->m_width`). This is often used when the PDF image is kept in vector form (not yet rasterized).

- **No Negative Width**  
  Because `boundingRect().width()` always returns a non-negative value, the returned width will never be negative.

- **Performance Consideration**  
  Invoking `width()` is relatively cheap but does involve a small amount of geometry computation when a valid image format is present. Cache the result if you call it repeatedly without changing the transform.

---

*End of Documentation*

# sourceHeight

# `PdfImage::sourceHeight()`

## Overview
Retrieves the original (unscaled) height of the image data loaded from a PDF. This value represents the height in pixels as it was read from the PDF page—before any further scaling, transformations, or rendering adjustments are applied.

---

## Declaration
```cpp
int PdfImage::sourceHeight() const;
```

---

## Parameters
This method does not take any parameters.

---

## Returns
- **int**  
  The height of the source image in pixels.  
  If no image has been loaded or if the source height is unavailable, this function returns `0`.

---

## Exceptions / Errors
This function is guaranteed **not** to throw any C++ exceptions.  
Any internal failure (for example, if the object was not properly initialized) is signaled by returning `0`.

---

## Examples

### Example 1: Basic Usage
```cpp
#include <iostream>
#include "PdfImage.h"

int main() {
    // Load the first page of the PDF as an image
    PdfImage img;
    if (!img.load("example.pdf", 0)) {
        std::cerr << "Failed to load PDF image\n";
        return 1;
    }

    int height = img.sourceHeight();
    std::cout << "Original image height: " << height << " px\n";
    return 0;
}
```

### Example 2: Guarding Against Missing Source Data
```cpp
#include <iostream>
#include "PdfImage.h"

void processImage(const PdfImage& img);

int main() {
    PdfImage img;
    // Suppose load() was not called or failed earlier in the code
    int originalHeight = img.sourceHeight();

    if (originalHeight <= 0) {
        std::cerr << "No valid source height. Aborting processing.\n";
        return 1;
    }

    // Safe to proceed—height is positive
    processImage(img);
    return 0;
}
```

---

## Notes
- **PIMPL Idiom**: Internally, this method simply returns the value of `d->m_sourceHeight`.  
- **Const–Correctness**: Marked `const`, so it can be called on read‑only instances without modifying the object’s state.  
- **Performance**: O(1) operation; very fast and no heap allocations.  
- **Usage Precondition**: To obtain a meaningful height, ensure that the PDF image has been successfully loaded or initialized (e.g., via `load()` or an equivalent method) before calling `sourceHeight()`.  
- **Thread Safety**: Calling this const method is thread‑safe provided no other thread is modifying the same `PdfImage` instance concurrently.

# sourceWidth

# `PdfImage::sourceWidth()`

Returns the width of the source image (in pixels) as stored in the internal data representation of a `PdfImage` object.

---

## Overview

The `sourceWidth()` member function is a simple accessor that retrieves the original (source) width of the image associated with this `PdfImage` instance. It does not perform any calculations or I/O; it merely returns the value previously set or loaded into the object’s private data.

---

## Declaration

```cpp
class PdfImage {
public:
    // ...

    /**
     * @brief Retrieves the width (in pixels) of the source image.
     * @return The width of the source image in pixels.
     */
    int sourceWidth() const;

    // ...
};
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This function does not require any arguments. |

---

## Returns

| Type | Description                                      |
|------|--------------------------------------------------|
| int  | The width of the source image, in pixels.        |

---

## Exceptions / Error Handling

This function is guaranteed not to throw any exceptions. It simply returns a stored integer value.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "PdfImage.h"
#include <iostream>

int main() {
    PdfImage img;
    // Suppose this image was loaded or initialized elsewhere:
    // img.loadFromFile("legend.png");
    
    int width = img.sourceWidth();
    std::cout << "Source image width: " << width << " px\n";
    return 0;
}
```

### Example 2: Using `sourceWidth()` in a Rendering Routine

```cpp
#include "PdfImage.h"

void drawImageWithBorder(PdfImage &image, int borderThickness) {
    int imgW = image.sourceWidth();
    int imgH = image.sourceHeight();  // analogous accessor for height
    
    // Draw a border around the image based on its original dimensions
    drawRectangle(0, 0, imgW + 2 * borderThickness, imgH + 2 * borderThickness);
    drawImage( borderThickness, borderThickness, img );  // place image inside border
}

int main() {
    PdfImage img;
    // ... load or set up img ...
    drawImageWithBorder(img, 5);
    return 0;
}
```

---

## Notes

- **Implementation Detail**:  
  Internally, `PdfImage` uses the PIMPL (Pointer to IMPLementation) idiom. The call  
  ```cpp
  return d->m_sourceWidth;
  ```  
  simply returns the value of the private member `m_sourceWidth` from the implementation class (`d`).

- **Thread Safety**:  
  As an immutable accessor, `sourceWidth()` is thread-safe provided that the `PdfImage` object is not being modified concurrently by other threads.

- **Performance**:  
  This method is an inline, O(1) operation. No heavy computation or memory allocation occurs.

- **Related Methods**:  
  - `int PdfImage::sourceHeight() const;`  
  - `void PdfImage::setSourceSize(int width, int height);`  
  - `QSize PdfImage::sourceSize() const;`  

---

*End of `PdfImage::sourceWidth()` documentation.*

# transform

# `transform`

Retrieves the current transformation matrix applied to this `PdfImage` instance.

---

## Overview

The `transform()` method returns the `QTransform` object that represents the geometric transformation (translation, scaling, rotation, shearing) applied to this `PdfImage`. This matrix can be used for coordinate conversions, drawing operations, or further composition with other transforms.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| –    | –    | –           |

---

## Returns

| Type        | Description                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------- |
| `QTransform`| A copy of the internal transformation matrix (`d->m_transform`) currently associated with the image. |

---

## Exceptions / Errors

This function is guaranteed not to throw exceptions under normal operation. If the private data pointer (`d`) is invalid (e.g., due to a corrupted `PdfImage` object), behavior is undefined; however, in a well-formed `PdfImage` instance, no errors occur.

---

## Examples

### Example 1: Querying and using the transform for drawing

```cpp
#include <QPainter>
#include "pdfimage.h"

void drawPdfImage(QPainter& painter, const PdfImage& pdfImg)
{
    // Retrieve the transformation matrix from the PdfImage
    QTransform tx = pdfImg.transform();

    // Apply the transform to the painter
    painter.setTransform(tx, /*combine=*/ true);

    // Draw the image contents (assume PdfImage provides a draw() method)
    pdfImg.draw(&painter);
}
```

### Example 2: Composing transforms

```cpp
#include <QTransform>
#include "pdfimage.h"

void rotateAndScaleImage(PdfImage& pdfImg, qreal angleDeg, qreal scaleFactor)
{
    // Get the existing transform
    QTransform baseTx = pdfImg.transform();

    // Create a rotation + scaling transform
    QTransform modTx;
    modTx.rotate(angleDeg);
    modTx.scale(scaleFactor, scaleFactor);

    // Combine them: first the existing transform, then new rotation+scale
    QTransform combined = baseTx * modTx;

    // Apply the combined transform back to the PdfImage
    // (Assuming PdfImage has a setter: setTransform(QTransform))
    pdfImg.setTransform(combined);
}
```

---

## Notes

- **Internal storage**: The method simply returns the private member `d->m_transform` by value. This means callers receive a copy of the transform, so modifying the returned `QTransform` does *not* alter the internal state of the `PdfImage`.
- **Pimpl Idiom**: The `d` pointer refers to the private implementation (PIMPL). This ensures binary compatibility and encapsulation of private members.
- **Thread safety**: Reading the transform is reentrant-safe as long as no other thread is concurrently modifying the same `PdfImage` instance. If you need to mutate the transform in a multithreaded context, ensure proper synchronization.
- **Qt Compatibility**: `QTransform` is part of the Qt Gui module. Make sure you have included `<QTransform>` and linked against the Qt Gui library when using this function.
- **No exceptions**: This accessor is noexcept-like in practice; it does not perform memory allocations or complex logic that could fail.

# setLoadingHints

```markdown
# `PdfImage::setLoadingHints`

---

## Overview

The `setLoadingHints` method allows you to specify one or more hints that influence how a `PdfImage` object loads PDF image data. Loading hints can be used to optimize for speed, memory usage, or rendering quality when retrieving or rasterizing embedded images in a PDF document.

---

## Declaration

```cpp
void PdfImage::setLoadingHints(LoadingHints hints);
```

---

## Parameters

| Name   | Type          | Description                                                                                         |
|:-------|:--------------|:----------------------------------------------------------------------------------------------------|
| `hints`| `LoadingHints`| A bitwise combination of `LoadingHints` flags indicating desired loading behavior (speed, memory, quality, etc.). |

**`LoadingHints`** is typically an enum or enum class defined within the library, for example:

```cpp
enum class LoadingHints {
    None            = 0x00,  ///< No special hints; use default behavior.
    PreferSpeed     = 0x01,  ///< Optimize for a faster load.
    PreferMemory    = 0x02,  ///< Optimize for lower memory consumption.
    PreferQuality   = 0x04   ///< Optimize for highest image quality.
};
```

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Error Conditions

- **No exceptions are thrown** by this setter.  
- If an invalid or unsupported combination of hints is passed, the implementation will typically ignore unrecognized bits and apply only the supported flags.

---

## Usage Examples

### Example 1: Optimize for Rendering Speed

```cpp
#include "PdfImage.h"

int main() {
    PdfImage image;
    // Instruct PdfImage to prioritize loading speed
    image.setLoadingHints(LoadingHints::PreferSpeed);

    // ...later, when you load or render the image,
    // it will use the speed-optimized loading path.
    image.loadFromPage(pageNumber);
    return 0;
}
```

### Example 2: Combine Multiple Hints

```cpp
#include "PdfImage.h"

int main() {
    PdfImage image;
    // Combine hints: reduce memory footprint and prioritize speed
    LoadingHints hints = static_cast<LoadingHints>(
        static_cast<int>(LoadingHints::PreferMemory) |
        static_cast<int>(LoadingHints::PreferSpeed)
    );
    image.setLoadingHints(hints);

    // The image loader will now attempt to conserve memory and
    // still load the image as quickly as possible.
    image.loadFromPage(pageNumber);
    return 0;
}
```

### Example 3: Default (No Special Hints)

```cpp
#include "PdfImage.h"

int main() {
    PdfImage image;
    // Explicitly clear any custom loading hints (use default behavior)
    image.setLoadingHints(LoadingHints::None);

    image.loadFromPage(pageNumber);  // Uses default loading behavior
    return 0;
}
```

---

## Notes

- **Internal Storage**: This method simply updates the internal data pointer (`d->m_loadingHints`) with the new hints. No loading or validation occurs at this point.
- **When It Takes Effect**: Hints set by `setLoadingHints()` will be honored the next time you call a loading or rendering function (e.g., `loadFromPage()`, `renderToBitmap()`, etc.).
- **Thread Safety**: If you access the same `PdfImage` instance from multiple threads, ensure proper synchronization when changing loading hints and invoking load/render operations.
- **Default Behavior**: If you never call `setLoadingHints()`, the object typically defaults to `LoadingHints::None`, meaning “use the library’s default loading strategy.”
- **Extensibility**: Future versions of the library may introduce additional `LoadingHints` flags. Unrecognized flags will be ignored, preserving backward compatibility.

---

*Document generated on `<YYYY-MM-DD>` by the PDF Imaging Library Documentation Tool.*
```

# image

# `PdfImage::image`

Retrieves the rendered `QImage` representation of the PDF image stored in this `PdfImage` object. Depending on how the image was created or loaded, it will:

1. Return the embedded (inline) raster data, if present.  
2. If no inline raster data exists but the internal format is invalid, render a stored vector picture into a bitmap image.  
3. Otherwise, load the image from its source (e.g., a file, a stream, or another backend).

---

## Overview

```cpp
QImage PdfImage::image() const;
```

`PdfImage::image()` is the primary accessor to obtain a Qt `QImage` from a PDF-backed image object. It handles three cases internally:

| Case                                             | Action                                      |
|--------------------------------------------------|---------------------------------------------|
| **Inline raster data is available**              | Return `d->m_inlineImageData` (cached QImage) |
| **Format == `QImage::Format_Invalid`**           | Render `d->m_vectorPicture` to a `QImage`   |
| **Otherwise**                                    | Call `d->load()` to load the image resource |

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QImage`    | A `QImage` instance representing the PDF image. If no image could be produced (e.g., malformed data or failed load/render), the returned `QImage` may be null or invalid. |

---

## Exceptions / Error Handling

- This method itself does **not** throw C++ exceptions.
- In error scenarios (failed load, corrupted data), it will return a null/invalid `QImage`. You can check for validity via `QImage::isNull()` or `QImage::format()`.

---

## Examples

### Example 1: Displaying in a `QLabel`

```cpp
#include <QApplication>
#include <QLabel>
#include <QPixmap>
#include "PdfImage.h"  // Hypothetical header for PdfImage

int main(int argc, char *argv[])
{
    QApplication app(argc, argv);

    // Load a PDF image resource (constructor details omitted).
    PdfImage pdfImg("/path/to/document.pdf", /*page=*/2, /*dpi=*/150);

    // Get the rendered image
    QImage img = pdfImg.image();
    if (img.isNull()) {
        qWarning() << "Failed to render PDF image.";
        return -1;
    }

    // Show it in a QLabel using QPixmap
    QLabel label;
    label.setPixmap(QPixmap::fromImage(img));
    label.setWindowTitle("PDF Page Preview");
    label.resize(img.size());
    label.show();

    return app.exec();
}
```

### Example 2: Saving to a PNG File

```cpp
#include <QImage>
#include <QDebug>
#include "PdfImage.h"

void savePdfPageAsPng(const QString &pdfFilePath, int pageNumber, const QString &pngFilePath)
{
    PdfImage pdfImg(pdfFilePath, pageNumber, /*dpi=*/300);
    QImage result = pdfImg.image();

    if (result.isNull()) {
        qCritical() << "Error: Could not render page" << pageNumber << "of" << pdfFilePath;
        return;
    }

    // Save the QImage to disk as PNG
    if (!result.save(pngFilePath, "PNG")) {
        qCritical() << "Error: Failed to save image to" << pngFilePath;
    } else {
        qDebug() << "Saved page" << pageNumber << "to" << pngFilePath;
    }
}
```

---

## Notes

- **Inline Image Data (`m_inlineImageData`)**  
  If the PDF stream already contains raster image bytes (JPEG/PNG/etc.), they are stored in `d->m_inlineImageData`. This is preferred for fidelity and speed.
- **Vector Picture Rendering**  
  When the PDF data is vector-based (e.g., embedded PostScript or PDF content streams) and no raster data is available, `m_vectorPicture` (a `QPicture` or custom vector canvas) is rendered into a bitmap at the specified resolution.
- **Format Invalid Check**  
  `d->m_format == QImage::Format_Invalid` is the sentinel for “no direct raster format known,” triggering vector rendering. Otherwise, the format hints that the image data can be directly loaded.
- **Lazy Loading & Caching**  
  - `d->load()` is only invoked if no inline data is cached and the format is valid.  
  - Subsequent calls to `image()` will still return the inline data or already-rendered result, minimizing repeated expensive rendering or I/O.
- **Thread Safety**  
  - `QImage` is implicitly shared and reentrant, but ensure that `PdfImage` instances are not modified concurrently from multiple threads without external synchronization.
- **Performance Considerations**  
  - For large vector images or high DPI, rendering can be CPU-intensive. Consider caching the result if reused frequently.
  - To reduce memory usage, you may downsample the image after loading/rendering.

---

*End of `PdfImage::image` documentation.*

# hasObjectId

# `PdfImage::hasObjectId`

```cpp
bool PdfImage::hasObjectId() const;
```

---

## Overview

Determines whether this `PdfImage` instance has already been assigned an indirect object identifier (object ID) in the PDF’s cross‐reference table. In many PDF libraries, images and other resources are stored as indirect objects; this method returns **true** if the image has been serialized or registered in a `PdfDocument` (i.e. it has a valid `PdfReference`), and **false** otherwise.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns

| Return Type | Description |
| ----------- | ----------- |
| `bool`      | **true** if the `PdfImage` has an associated indirect object ID (non‑null reference); **false** if it has not yet been added to any PDF document or its reference is null. |

---

## Exceptions / Errors

This method is **`noexcept`** in practice (it does not throw any exceptions). It simply checks an internal reference; there are no failure modes to handle in user code.

---

## Examples

### Example 1 – Checking a newly created image

```cpp
#include "PdfImage.h"
#include <iostream>

int main() {
    // Construct a PdfImage from a file
    PdfImage img("images/logo.png");

    // Immediately after construction, no object ID is assigned
    if (!img.hasObjectId()) {
        std::cout << "Image has no object ID yet.\n";
    }
    return 0;
}
```

### Example 2 – After adding the image to a PdfDocument

```cpp
#include "PdfDocument.h"
#include "PdfImage.h"
#include <iostream>

int main() {
    PdfDocument doc;
    PdfImage img("images/photo.jpg");

    // At this point, img.hasObjectId() == false
    doc.addImage(img);                  // Registers the image in the document
    doc.write("output.pdf");            // Serializes objects to the PDF file

    // Now the image has an indirect object ID assigned
    if (img.hasObjectId()) {
        std::cout << "Image has been added to the PDF and has an object ID.\n";
    }
    return 0;
}
```

---

## Notes

- **Implementation detail**: Internally, `PdfImage` uses the PIMPL (pointer‑to‑implementation) idiom. `hasObjectId()` simply returns the negation of `d->m_ref.isNull()`, where `m_ref` is the underlying `PdfReference` object.
- A `PdfImage` will not have an object ID until it is explicitly added to a `PdfDocument` (or another container that registers it with the PDF cross‑reference table).
- Calling `hasObjectId()` does **not** trigger any serialization or document modifications; it is purely an inspection method.
- This method is thread‐safe for concurrent reads of the same `PdfImage` instance, provided no other thread is mutating the document or image reference.

# objectId

```markdown
# `PdfImage::objectId()`

```cpp
PdfImageRef PdfImage::objectId() const;
```

## Overview
Retrieves the internal PDF object reference (object ID) corresponding to this image.  
This ID uniquely identifies the image stream within the PDF’s object cross‑reference table, allowing for low‑level access or comparison of image objects inside the document.

## Parameters
This method takes no parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

## Returns
| Return Type | Description |
|-------------|-------------|
| `PdfImageRef` | A handle (object reference) to the underlying PDF image object. This reference can be used to inspect, compare, or manipulate the raw image entry in the PDF structure. |

## Exceptions / Errors
This function is exception‑safe and does not throw under normal circumstances. However, be aware of the following:

- If the `PdfImage` instance is invalid (e.g., default‑constructed or already destroyed), the returned `PdfImageRef` may be null or invalid.  
- Downstream calls using an invalid `PdfImageRef` can lead to undefined behavior when you attempt to access the PDF’s object table.

## Examples

### Example 1: Retrieve and print the image’s PDF object ID
```cpp
// Assume 'doc' is a valid PdfDocument and 'imgFile' is a valid image path.
PdfImage image = doc->createImage(imgFile);
PdfImageRef ref = image.objectId();
std::cout << "Image object ID in PDF: " << ref.objNum() << std::endl;
```

### Example 2: Compare two images for caching reuse
```cpp
// Loading the same image twice
PdfImage img1 = doc->createImage("logo.png");
PdfImage img2 = doc->createImage("logo.png");

// If the library reuses identical image streams, their object IDs will match
if (img1.objectId() == img2.objectId()) {
    std::cout << "Images share the same PDF object; using cache." << std::endl;
} else {
    std::cout << "Distinct image objects created for each call." << std::endl;
}
```

## Notes
- This method is marked `const`, so it does not modify the `PdfImage` or the underlying PDF document.
- Internally, it simply returns the private member `d->m_ref` (part of the PIMPL pattern).  
- Use the returned `PdfImageRef` for advanced operations (e.g., inspecting the raw PDF dictionary or reusing cached images across pages).  
- Always validate the reference before using it in lower‑level PDF API calls to avoid invalid dereferencing.
```


# isVectorImage

# `PdfImage::isVectorImage`

## Overview

The `isVectorImage` method checks whether the `PdfImage` instance encapsulates a vector-based representation (such as a PDF drawing or QPicture) instead of (or in addition to) a raster bitmap. This can be useful when deciding how to render, export, or process the image—vector images often scale without loss of quality and can be output to formats like SVG or PDF more efficiently than bitmaps.

---

## Function Signature

```cpp
bool PdfImage::isVectorImage() const;
```

---

## Parameters

This method does **not** accept any parameters.

| Parameter | Type | Description            |
|-----------|------|------------------------|
| –         | –    | N/A (no parameters)    |

---

## Returns

| Return Type | Description                                                                              |
|-------------|------------------------------------------------------------------------------------------|
| `bool`      | `true` if the image has an underlying vector representation (i.e., `m_vectorPicture` is non-null).<br>`false` otherwise. |

---

## Exceptions / Errors

- This function is guaranteed not to throw exceptions.
- It performs a simple null-check on an internal pointer; error handling for missing or invalid image data should be managed elsewhere in the `PdfImage` API.

---

## Examples

### Example 1: Basic usage

Check whether a loaded `PdfImage` is vector or bitmap before rendering:

```cpp
#include "PdfImage.h"
#include <iostream>

void renderImage(const PdfImage& img) {
    if (img.isVectorImage()) {
        std::cout << "Rendering as vector graphic for best scalability.\n";
        // renderVector(img);
    } else {
        std::cout << "Rendering as raster bitmap.\n";
        // renderBitmap(img);
    }
}

int main() {
    PdfImage pageImg = PdfImage::loadFromFile("pageWithDiagram.pdf");
    renderImage(pageImg);
    return 0;
}
```

### Example 2: Conditional export

Export only those images that are vector-based into a separate PDF:

```cpp
#include "PdfDocument.h"
#include "PdfImage.h"
#include <vector>

void exportVectorImages(const PdfDocument& doc, const std::string& outDir) {
    std::vector<PdfImage> images = doc.extractAllImages();
    for (const auto& img : images) {
        if (img.isVectorImage()) {
            std::string filename = outDir + "/vector_image_" + std::to_string(img.id()) + ".pdf";
            img.saveAsPdf(filename);
        }
    }
}

int main() {
    PdfDocument document("fullReport.pdf");
    exportVectorImages(document, "./vectors");
    return 0;
}
```

---

## Notes

1. **PIMPL Idiom**  
   Internally, `PdfImage` uses the PIMPL (pointer to implementation) pattern. The vector-check simply evaluates:
   ```cpp
   return !d->m_vectorPicture.isNull();
   ```
   where `d` is the private implementation pointer, and `m_vectorPicture` is a Qt or PDF-specific container for vector data.

2. **Constant-Time Check**  
   The call is very lightweight (O(1)), as it only tests whether the internal vector container is non-null.

3. **Thread Safety**  
   This method is `const` and performs no modifications. It is safe for concurrent use provided the same `PdfImage` instance is not being modified simultaneously by another thread.

4. **Usage Consideration**  
   - If you require the raw vector data for further manipulation (e.g., converting to SVG), verify that `isVectorImage()` returns `true` to avoid runtime errors.
   - For purely bitmap-only images, consider using `isVectorImage()` to skip unnecessary vector-export code paths.

---

*End of documentation for `PdfImage::isVectorImage`.*


# pathElementsCount

```markdown
# `PdfImage::pathElementsCount`

```cpp
int PdfImage::pathElementsCount() const;
```

---

## Overview

The `pathElementsCount()` member function returns the total number of path elements (lines, curves, subpaths, etc.) contained within the `PdfImage`’s internal vector picture representation. This count can be used to iterate over or inspect individual path elements in a PDF image.

---

## Parameters

This method takes no parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type | Description |
|------|-------------|
| `int`| The number of path elements present in the PDF image’s vector picture. |

- A return value of 0 indicates that there are no path elements (either the image has none or it has not been parsed/loaded).

---

## Exceptions / Error Handling

This function does not throw any exceptions directly. However, be aware of the following:

- If the underlying `d->m_vectorPicture` object is in an invalid state, you may get undefined behavior (typically, class invariants in `PdfImage` ensure `d` and `m_vectorPicture` are valid).
- No range checks or validations are performed here; this method simply forwards the call to `m_vectorPicture.pathElementsCount()`.

---

## Examples

### Example 1: Simple Retrieval

```cpp
#include "PdfImage.h"
#include <iostream>

int main()
{
    PdfImage image;
    // Assume image has been loaded or constructed at this point
    int totalPaths = image.pathElementsCount();
    std::cout << "The PDF image contains " << totalPaths << " path elements.\n";
    return 0;
}
```

### Example 2: Iterating Over Path Elements

```cpp
#include "PdfImage.h"
#include "PathElement.h"  // Hypothetical header for path element access
#include <vector>

void processImagePaths(const PdfImage &image)
{
    int count = image.pathElementsCount();
    for (int i = 0; i < count; ++i) {
        PathElement elem = image.pathElementAt(i);  // e.g. a getter for each element
        // Perform custom processing on each PathElement...
        doSomethingWith(elem);
    }
}
```

---

## Notes

- **Implementation detail**:  
  This method is a thin wrapper that forwards the call to the private data member’s `m_vectorPicture.pathElementsCount()`. It incurs minimal overhead.

- **Complexity**:  
  Calling `pathElementsCount()` is constant-time, O(1), assuming the underlying container already stores its size.

- **Thread safety**:  
  The method itself is marked `const` and does not modify object state. However, thread safety depends on the broader `PdfImage` and `VectorPicture` implementations. Concurrent reads are safe, but concurrent modifications to the same `PdfImage` instance may require external synchronization.

- **Usage scenario**:  
  Commonly used before retrieving or manipulating individual path elements to preallocate buffers or to drive loops that operate on each element.

- **Designer’s note**:  
  By exposing only the count here, the class encourages clients to first query for the number of elements, then retrieve or render them in a controlled manner without exposing internal data structures directly.
```


# hasAspectRatioTransform

# `PdfImage::hasAspectRatioTransform()`

```cpp
bool PdfImage::hasAspectRatioTransform() const;
```

---

## Overview

`hasAspectRatioTransform` determines whether the current PDF image has been resized in a way that changes its aspect ratio relative to its original (source) dimensions. In other words, it returns `true` if the image format is valid **and** either its width or height (or both) differ from the source width/height, indicating an aspect ratio transformation has been applied.

---

## Parameters

This method does **not** take any parameters.

---

## Returns

| Type | Description |
|:----:|-------------|
| `bool` | `true` if the image format is valid **and** the width and/or height differ from the source dimensions; otherwise, `false`. |

---

## Exceptions / Errors

This function is marked `noexcept` in practice (it does not throw C++ exceptions). It simply performs internal state checks:

- **No exceptions** are thrown by this method.
- If the internal image format is invalid (`QImage::Format_Invalid`), the method immediately returns `false` (i.e., no aspect-ratio transform is considered).

---

## Examples

### Example 1: Image loaded without scaling
```cpp
PdfImage img;
img.load("diagram.png");          // load a PNG at its natural size
// sourceWidth == width && sourceHeight == height
if (!img.hasAspectRatioTransform()) {
    qDebug() << "No aspect ratio transformation applied.";
} else {
    qDebug() << "Unexpected transform detected!";
}
```

### Example 2: Image loaded and then scaled non-uniformly
```cpp
PdfImage img;
img.load("photo.jpg");            // Suppose this loads at 800×600
img.setWidth(1024);               // change width, keep height = 600
// Now width != sourceWidth
if (img.hasAspectRatioTransform()) {
    qDebug() << "Aspect ratio has been transformed.";
} else {
    qDebug() << "Aspect ratio unchanged.";
}
```

### Example 3: Uniform scaling (preserves aspect ratio)
```cpp
PdfImage img;
img.load("logo.svg");             // Suppose this loads at 200×100
img.setWidth(400);                // also sets height proportionally to 200
// width == 400, height == 200, sourceWidth == 200, sourceHeight == 100
if (img.hasAspectRatioTransform()) {
    // Although the image was scaled, the aspect ratio is still the same.
    // This function only flags changes to the ratio, not uniform scaling.
    qDebug() << "No aspect ratio distortion detected.";
} else {
    qDebug() << "Aspect ratio remains correct.";
}
```

---

## Notes

- **Internal check**: The method uses a private data pointer (`d`) to access:
  - `d->m_format` (the QImage format),
  - `d->m_width`/`d->m_height` (current dimensions),
  - `d->m_sourceWidth`/`d->m_sourceHeight` (original dimensions).
- **Format validation**: If `d->m_format == QImage::Format_Invalid`, the function returns `false`, since an invalid format implies no meaningful image to compare.
- **Aspect-ratio logic**: It only flags changes when **either** width **or** height deviates from its source. Uniform scaling (same ratio) will not trigger a “true” result unless one dimension alone is modified.
- **Does not detect** rotations, cropping, or other transformations—only mismatches in width/height relative to the source.
- Ideal for quick checks before exporting or rendering PDFs where preserving the original aspect ratio is critical.

# applyAspectRatioTransform

```markdown
# `PdfImage::applyAspectRatioTransform`

```cpp
QImage PdfImage::applyAspectRatioTransform(const QImage &image) const;
```

---

## Overview

`applyAspectRatioTransform` is a helper method in the `PdfImage` class that takes an existing `QImage` and scales it to the target width and height configured in the `PdfImage` instance. Internally, it uses Qt’s `QImage::scaled()` API to perform the transformation. This function is typically used to normalize image sizes before embedding them into a PDF document or preparing them for further layout.

---

## Parameters

| Name    | Type               | Description                                                                                           |
|---------|--------------------|-------------------------------------------------------------------------------------------------------|
| `image` | `const QImage &`   | The source image to be scaled. It must be a valid, non-null `QImage`.                                 |

---

## Returns

| Type    | Description                                                                                                                |
|---------|----------------------------------------------------------------------------------------------------------------------------|
| `QImage`| A new `QImage` instance scaled to the width (`d->m_width`) and height (`d->m_height`) stored in this `PdfImage` object.    |

---

## Exceptions / Error Handling

- **Invalid Source Image**  
  - If `image` is a null or invalid `QImage`, the returned `QImage` will also be null.  
- **Out‑of‑memory**  
  - In low‑memory conditions, `QImage::scaled()` may fail to allocate the required buffer and will return a null image.  
- **Invalid Dimensions**  
  - If `d->m_width` or `d->m_height` is non‑positive (≤ 0), Qt will produce a null (empty) result or may assert in debug builds.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QImage>
#include "PdfImage.h"

// Assume PdfImage is already constructed with a target size of 200×150.
PdfImage pdfImage(/* width=200, height=150 */);
QImage original(":/resources/photo.jpg");

QImage scaled = pdfImage.applyAspectRatioTransform(original);

if (!scaled.isNull()) {
    scaled.save("scaled_photo.jpg");
}
```

### Example 2: Integrating into a PDF Render Workflow

```cpp
#include <QPdfWriter>
#include <QPainter>
#include "PdfImage.h"

void addImageToPdf(const QString &pdfFilePath, const QImage &inputImage) {
    // Create a PDF writer with a fixed page size
    QPdfWriter writer(pdfFilePath);
    writer.setPageSize(QPagedPaintDevice::A4);
    QPainter painter(&writer);

    // Prepare PdfImage with target dimensions (e.g., 300×300)
    PdfImage pdfImg(300, 300);
    QImage pageImage = pdfImg.applyAspectRatioTransform(inputImage);

    // Draw the scaled image at the top-left corner of the PDF page
    painter.drawImage(0, 0, pageImage);
    painter.end();
}

// Usage:
QImage highRes("diagram.png");
addImageToPdf("output.pdf", highRes);
```

---

## Notes

1. **Aspect Ratio Behavior**  
   - Although named `applyAspectRatioTransform`, this implementation uses the default `Qt::IgnoreAspectRatio` mode. As a result, the image may be stretched or squashed to exactly fit `m_width`×`m_height`.  
   - To preserve the original aspect ratio, consider overloading or modifying this method to call:
     ```cpp
     image.scaled(d->m_width, d->m_height,
                  Qt::KeepAspectRatio,
                  Qt::SmoothTransformation);
     ```
2. **Transformation Quality**  
   - The default transform mode is `Qt::FastTransformation`. For higher‑quality results (at the cost of performance), use `Qt::SmoothTransformation`.  
3. **D‑Pointer (Pimpl) Pattern**  
   - This function relies on the private data pointer `d` (the Pimpl idiom) to fetch target dimensions (`m_width`, `m_height`). Ensure that `d` is properly initialized before calling this method.  
4. **Thread Safety**  
   - `QImage::scaled()` is reentrant but not inherently thread-safe if the same `QImage` is accessed from multiple threads without synchronization. Clone or serialize access when using across threads.

---

*End of Documentation for `PdfImage::applyAspectRatioTransform`*
```

# type

```markdown
# `PdfImage::type()`

Retrieves the image‐format type of this PDF image object.

---

## Overview

The `type()` member function returns the internal image‐type enumeration for a `PdfImage` instance. This is useful when you need to inspect or branch logic based on how the image is encoded or stored within the PDF (e.g. JPEG, PNG, CCITT, JBIG2, etc.).

```cpp
PdfImageType PdfImage::type() const
{
    return d->m_ref.m_type;
}
```

---

## Declaration

```cpp
// In PdfImage.h (or relevant header)
class PdfImage {
public:
    /// Returns the internal image‐type of this PdfImage.
    PdfImageType type() const;
    // ...
};
```

---

## Parameters

This method takes no parameters.

| Name | Type | Description           |
| ---- | ---- | --------------------- |
| —    | —    | **No parameters.**    |

---

## Returns

| Return Type      | Description                                                                 |
| ---------------- | --------------------------------------------------------------------------- |
| `PdfImageType`   | The enumeration value indicating how the image data is encoded in the PDF.   |

Typical `PdfImageType` enum values might include:

| Enumerator                   | Description                                         |
| ---------------------------- | --------------------------------------------------- |
| `PdfImageType::Unknown`      | Image type is not set or unrecognized.              |
| `PdfImageType::JPEG`         | JPEG‐encoded image data.                            |
| `PdfImageType::PNG`          | PNG‐encoded image data.                             |
| `PdfImageType::CCITT`        | CCITT Group 3/4 fax‐encoded monochrome image.       |
| `PdfImageType::JBIG2`        | JBIG2‐encoded monochrome image.                     |
| `PdfImageType::JBIG2Globals` | JBIG2 global data dictionary.                       |
| (other values as defined)    | ...                                                 |

---

## Exceptions / Error Handling

This function does **not** throw any exceptions and has no error states:

- It simply returns a stored enumeration value.
- Underlying PIMPL pointer (`d`) is assumed to be valid. Misuse or an uninitialized `PdfImage` object could lead to undefined behavior, but this is true for most member calls on an invalid object.

---

## Usage Examples

### Example 1: Branching on Image Type

```cpp
#include "PdfImage.h"
#include "PdfDocument.h"

void processImage(const PdfImage& img) {
    switch (img.type()) {
        case PdfImageType::JPEG:
            std::cout << "Processing a JPEG image\n";
            // ... JPEG‐specific handling ...
            break;
        case PdfImageType::PNG:
            std::cout << "Processing a PNG image\n";
            // ... PNG‐specific handling ...
            break;
        case PdfImageType::CCITT:
            std::cout << "Processing a CCITT‐encoded image\n";
            // ... fax decode logic ...
            break;
        default:
            std::cout << "Unknown or unsupported image type\n";
            break;
    }
}

int main() {
    PdfDocument doc("example.pdf");
    PdfPage page = doc.page(0);
    PdfImage img = page.image(0);
    processImage(img);
    return 0;
}
```

### Example 2: Logging and Diagnostics

```cpp
#include <iostream>
#include "PdfImage.h"

std::string imageTypeToString(PdfImageType t) {
    switch (t) {
        case PdfImageType::JPEG:            return "JPEG";
        case PdfImageType::PNG:             return "PNG";
        case PdfImageType::CCITT:           return "CCITT";
        case PdfImageType::JBIG2:           return "JBIG2";
        case PdfImageType::JBIG2Globals:    return "JBIG2 Globals";
        default:                            return "Unknown";
    }
}

void logImageInfo(const PdfImage& img) {
    std::cout << "Image type: " << imageTypeToString(img.type()) << "\n";
    // Further diagnostic code...
}

// ...
```

---

## Notes

- **PIMPL Pattern**: Internally, `PdfImage` uses the Pointer‐to‐Implementation (PIMPL) idiom. The call `d->m_ref.m_type` simply returns the stored enum value without additional computation.
- **Const‐Correctness**: The method is marked `const`, guaranteeing it does not modify the `PdfImage` object.
- **No Side Effects**: Invoking `type()` has zero side effects—no memory allocations, no I/O, and no state changes.
- **Thread Safety**: If multiple threads share the same `PdfImage` instance for read‐only operations, calling `type()` concurrently is safe (assuming the underlying library is properly initialized).

---

*End of Documentation for `PdfImage::type()`*  
```