# load

# `PdfPagePrivate::load`

## Overview
`PdfPagePrivate::load` is responsible for initializing and loading all necessary data for a PDF page within the `PdfPagePrivate` context. This includes rendering the page slice, extracting text and images, resolving interactive links, and storing the extracted content for later use. To prevent redundant work, it respects a guard (`m_loaded`) ensuring the operation only occurs once per instance.

## Parameters
This method takes **no parameters**.

## Returns
- **Type**: `void`
- **Description**: No return value. The function populates member variables (`m_text`, `m_images`, `m_links`, etc.) and sets the `m_loaded` flag.

## Exceptions / Errors
- The method does not explicitly throw exceptions. However, any underlying Poppler operations (such as `displayPageSlice`, `processLinks`, `getPage`, or `getText`) may emit errors or lead to undefined behavior if the document is invalid.
- Ensure `m_doc` and `m_doc->m_popplerDoc` are valid before invoking this function; otherwise, dereferencing null pointers may result in segmentation faults.
- Text extraction behavior is guarded by preprocessor checks for different versions of Poppler (`KPOPPLER_VERSION`), which may introduce incompatibilities if the version macros are incorrectly defined.

## Examples

### Example 1: Lazy-loading a page on demand
```cpp
PdfPagePrivate* page = document->pagePrivate(pageIndex);
page->load();
// After this call, page->m_text, page->m_images, and page->m_links are populated.
```

### Example 2: Preparing a page for rendering and interaction
```cpp
PdfPagePrivate* page = document->pagePrivate(pageIndex);
if (!page->isLoaded()) { // hypothetical helper checking m_loaded
    page->load();
}
// Now safe to access extracted text and links for UI display.
```

## Notes
- The method uses `PopplerGlobalParams` to ensure Poppler is correctly initialized for the scope of the call.
- A `PdfExtractorOutputDevice` collects rendering output (text, images, links); its lifecycle is limited to the method to avoid stale data.
- Text extraction relies on the page crop box coordinates; these coordinates are obtained via `getPage(...)->getCropBox()`.
- Compatibility with different Poppler versions is handled via `#if` / `#elif` blocks, ensuring extracted text is handled according to available APIs (`GooString`, `QString`, or newer bounding rectangle structures).
- Images and links are moved (via `std::move`) into the owning page object to avoid copying and maintain ownership semantics.
- Each image’s `m_page` pointer is updated so that image-dependent logic knows which page they belong to.
- Links are converted into page-relative rectangles for accurate hit-testing or rendering.
- The final `m_loaded = true` ensures subsequent calls exit early, avoiding redundant work and maintaining idempotence.

# PdfPage

# `PdfPage` Constructor

---

## Overview

The `PdfPage` constructor initializes a new `PdfPage` instance. Internally, it allocates a private data structure (`PdfPagePrivate`) to manage page-specific details (such as content streams, resources, and metadata) in a PIMPL (Pointer to IMPLementation) idiom. This separation of interface and implementation helps keep the public API stable while allowing the internal representation to evolve.

```cpp
PdfPage::PdfPage()
    : d(new PdfPagePrivate)
{
}
```

---

## Syntax

```cpp
PdfPage::PdfPage();
```

---

## Parameters

This constructor takes no parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | No parameters. |

---

## Returns

This is a constructor. It does not return a value but creates and initializes a new `PdfPage` object.

---

## Exceptions / Errors

| Exception Type     | Condition                                        |
|--------------------|--------------------------------------------------|
| `std::bad_alloc`   | Thrown if memory allocation for `PdfPagePrivate` fails. |

---

## Examples

### Example 1: Basic Creation

```cpp
#include "PdfPage.h"

int main() {
    // Construct a default PdfPage.
    PdfPage page;

    // ... use 'page' to add content, set size, etc. ...
    return 0;
}
```

### Example 2: Adding the Page to a Document

```cpp
#include "PdfDocument.h"
#include "PdfPage.h"

int main() {
    PdfDocument document;

    // Create a new page and add it to the document.
    PdfPage* page = new PdfPage();
    document.addPage(page);

    // Optionally configure page properties.
    page->setSize(612, 792); // 8.5" x 11" in points.

    // Save the document to disk.
    document.save("output.pdf");

    delete page;  // Clean up (or rely on document destructor if it takes ownership).
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  The class uses the PIMPL (Pointer to IMPLementation) pattern to hide implementation details in `PdfPagePrivate`. This reduces compilation dependencies and helps maintain binary compatibility when the internals change.
  
- **Memory Ownership**  
  The `new PdfPagePrivate` call dynamically allocates the private data. Ensure that the corresponding destructor (not shown here) correctly deletes `d` to avoid memory leaks.
  
- **Exception Safety**  
  If the allocation of `PdfPagePrivate` fails, a `std::bad_alloc` exception is propagated. Callers should be prepared to handle this exception if they are running in a low-memory environment.
  
- **Further Configuration**  
  Constructing a `PdfPage` only sets up the internal data structures. To make a page useful in a PDF, you typically need to:
  1. Set the page size and orientation.  
  2. Add content streams (text, graphics).  
  3. Define resources (fonts, images).  
  4. Insert the page into a `PdfDocument`.

---

*End of `PdfPage` constructor documentation.*

# PdfPage

```markdown
# PdfPage Copy Constructor

```cpp
PdfPage::PdfPage(const PdfPage&) = default;
```

## Overview
The copy constructor for the `PdfPage` class creates a new `PdfPage` object as a (default) copy of an existing one. This operation duplicates the page’s internal state, including its content streams, resource dictionaries, annotations, and any other page-level metadata. Since it is defaulted, it relies on the compiler-generated behavior, performing a member-wise copy of all subobjects.

---

## Syntax

| Signature                               | C++11 onward             |
|-----------------------------------------|--------------------------|
| `PdfPage::PdfPage(const PdfPage& other)` | `= default` (implicit)   |

---

## Parameters

| Name     | Type           | Description                                                                 |
|----------|----------------|-----------------------------------------------------------------------------|
| `other`  | `const PdfPage&` | A reference to the existing `PdfPage` instance to copy from.              |

---

## Returns

This constructor does not return a value in the traditional sense. Instead, it initializes a newly allocated `PdfPage` object as a copy of `other`.

---

## Exceptions

| Exception Type | Condition                                                                                             |
|----------------|-------------------------------------------------------------------------------------------------------|
| `std::bad_alloc` | Thrown if memory allocation fails while copying internal data structures (e.g., content streams). |
| —              | No other exceptions are guaranteed by the defaulted constructor itself.                              |

---

## Examples

### Example 1: Cloning and Modifying a Page
```cpp
#include "PdfDocument.h"
#include "PdfPage.h"

int main() {
    PdfDocument doc("input.pdf");
    // Load page #1 (0-based index)
    PdfPage original = doc.loadPage(0);

    // Create a copy of the page
    PdfPage copyPage = original;

    // Draw a stamp or watermark on the copied page
    copyPage.canvas().drawText(100, 200, "CONFIDENTIAL");

    // Insert the modified copy as page #3
    doc.insertPage(copyPage, /*position=*/2);
    doc.save("output_with_watermark.pdf");
    return 0;
}
```

### Example 2: Bulk Page Duplication in a Container
```cpp
#include <vector>
#include "PdfDocument.h"
#include "PdfPage.h"

void duplicateAllPages(const std::string& inFile, const std::string& outFile) {
    PdfDocument srcDoc(inFile);
    PdfDocument dstDoc;

    std::vector<PdfPage> pages;
    // Load all pages from the source document
    for (size_t i = 0; i < srcDoc.pageCount(); ++i) {
        pages.push_back(srcDoc.loadPage(i));
    }

    // Duplicate each page into the destination document
    for (const PdfPage& pg : pages) {
        dstDoc.insertPage(pg, dstDoc.pageCount());
    }

    dstDoc.save(outFile);
}

int main() {
    duplicateAllPages("source.pdf", "duplicated.pdf");
    return 0;
}
```

---

## Notes

- **Member-wise Copy**  
  As a defaulted copy constructor, the compiler performs a shallow, member-wise copy of all data members. Ensure that any pointer-based or handle-based members either manage their own deep-copy logic (e.g., via smart pointers) or are safe to share between copies.

- **Performance Considerations**  
  Copying large pages with extensive content streams or high-resolution images can be expensive. If you only need to reference the same page without modification, consider using a shared handle or reference rather than copying.

- **Implicitly-Declared Behavior**  
  Because the constructor is `= default`, any future changes to the class’s data members (adding new members) will be automatically incorporated into the copy behavior, preserving consistency.

- **Exception Safety**  
  The operation provides a strong exception guarantee: if a `std::bad_alloc` (or any other exception) is thrown during allocation, no partial state is committed, and the program remains in a valid state.

---

*End of PdfPage Copy Constructor Documentation*
```

# text

# `PdfPage::text()`

Retrieves the extracted textual content of the PDF page, loading it lazily on first access and returning any cached result on subsequent calls.

---

## Overview

The `text()` method returns all the text contained on this PDF page as a Qt `QString`. Internally, it triggers a lazy load of the page’s text data (if it has not already been loaded) and caches the result. This allows you to extract searchable or displayable text from within a PDF without manually managing the loading process.

---

## Declaration

```cpp
QString PdfPage::text() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Return Value

| Return Type | Description |
|-------------|-------------|
| `QString`   | The full extracted text for this PDF page. If text extraction fails or the page is empty, an empty string is returned. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by this function itself.
- If the underlying text‐loading operation fails (e.g., corrupt PDF data or unsupported font encoding), `text()` will return an empty `QString`. You may want to verify that the result is non-empty before relying on its content.

---

## Examples

### Example 1: Print page text to the debug console

```cpp
#include <QDebug>

// Assume `pdfDoc` is a previously opened PdfDocument and pageIndex is valid.
PdfPage page = pdfDoc.page(pageIndex);
QString pageText = page.text();

if (!pageText.isEmpty()) {
    qDebug() << "Page" << pageIndex << "text content:\n" << pageText;
} else {
    qDebug() << "No text found on page" << pageIndex;
}
```

### Example 2: Search for a keyword in the page content

```cpp
// Open the document and fetch the first page.
PdfPage page = pdfDoc.page(0);
QString content = page.text();

// Perform a simple case-insensitive search.
QString keyword = "Invoice";
if (content.contains(keyword, Qt::CaseInsensitive)) {
    qDebug() << "The keyword" << keyword << "was found on page 0.";
} else {
    qDebug() << "Keyword not found.";
}
```

### Example 3: Save the page text to a UTF‑8 file

```cpp
#include <QFile>
#include <QTextStream>

PdfPage page = pdfDoc.page(2);
QString textToSave = page.text();

QFile outFile("page2_text.txt");
if (outFile.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
    QTextStream stream(&outFile);
    stream.setCodec("UTF-8");
    stream << textToSave;
    outFile.close();
    qDebug() << "Page text saved to page2_text.txt";
} else {
    qWarning() << "Failed to open file for writing.";
}
```

---

## Notes

- **Lazy loading & caching**  
  The first call to `text()` triggers `d->load()`, which performs the heavyweight text‐extraction operation. The extracted text is stored in the private member `d->m_text`. Subsequent calls simply return the cached `QString` without re‑parsing the PDF.

- **Thread safety**  
  Calling `text()` concurrently from multiple threads on the same `PdfPage` instance is **not** guaranteed to be safe unless external synchronization is applied. Use mutexes or call from the same thread.

- **Performance considerations**  
  - **First access** may incur I/O and CPU overhead as fonts are decoded and glyphs are mapped back to characters.
  - **Subsequent accesses** are very fast (cached in memory).
  - If you only need a subset of the text (e.g., a single word or region), consider using a more granular text-extraction API if available.

- **Empty or malformed pages**  
  If a page has no extractable text (e.g., fully image‑based scan with no OCR layer), `text()` will return an empty string. You can combine this with an OCR library or check the PDF for embedded text layers.

---

**End of documentation for `PdfPage::text()`**.

# ratio

```markdown
# `ratio`

---

## Overview

The `ratio` function performs a **linear interpolation** (or extrapolation) between two double‑precision values, `begin` and `end`, based on a specified interpolation factor (`ratio`). It is sometimes referred to as a “lerp” operation. Given a `ratio` of 0.0, the function returns `begin`; given a `ratio` of 1.0, it returns `end`; values in between yield the corresponding intermediate point. Values outside the [0.0, 1.0] range will produce an extrapolated result.

---

## Function Signature

```cpp
static double ratio(double begin,
                    double end,
                    double ratio);
```

---

## Parameters

| Name    | Type    | Description                                                                                 |
|:--------|:--------|:--------------------------------------------------------------------------------------------|
| `begin` | `double`| The starting value (when `ratio == 0.0`).                                                    |
| `end`   | `double`| The ending value   (when `ratio == 1.0`).                                                    |
| `ratio` | `double`| The interpolation factor. Typically in the range [0.0, 1.0]. Values outside this range will **extrapolate**. |

---

## Returns

**Type:** `double`  
  
The interpolated (or extrapolated) value computed as:  
```
begin + (end - begin) * ratio
```

---

## Exceptions / Error Handling

This function does **not** throw C++ exceptions on its own. However, users should be aware of:

- **Floating‑point overflow/underflow:** If the computed intermediate value exceeds the representable range of `double`, the result may become `+∞`, `-∞`, or `NaN`.
- **NaN propagation:** If any of the inputs (`begin`, `end`, or `ratio`) is `NaN`, the return value will also be `NaN` according to IEEE‑754 rules.

---

## Examples

### Example 1: Simple interpolation (midpoint)
```cpp
#include <iostream>

// forward declaration
static double ratio(double begin, double end, double ratio);

int main() {
    double a = 10.0;
    double b = 20.0;
    double mid = ratio(a, b, 0.5);
    std::cout << "Midpoint between " << a << " and " << b << " is " << mid << "\n";
    // Output: Midpoint between 10 and 20 is 15
    return 0;
}

static double ratio(double begin, double end, double ratio) {
    return begin + (end - begin) * ratio;
}
```

### Example 2: Extrapolation beyond the range
```cpp
#include <iostream>

static double ratio(double begin, double end, double ratio);

int main() {
    double start = 0.0;
    double finish = 100.0;
    double beyond = ratio(start, finish, 1.5);  // 50% past the end
    std::cout << "150% from " << start << " to " << finish << " is " 
              << beyond << "\n";
    // Output: 150% from 0 to 100 is 150
    return 0;
}

static double ratio(double begin, double end, double ratio) {
    return begin + (end - begin) * ratio;
}
```

### Example 3: Decreasing range
```cpp
#include <iostream>

static double ratio(double begin, double end, double ratio);

int main() {
    double high = 100.0;
    double low  = 0.0;
    double val  = ratio(high, low, 0.25);  // 25% down from high to low
    std::cout << "25% between " << high << " and " << low << " is " << val << "\n";
    // Output: 25% between 100 and 0 is 75
    return 0;
}

static double ratio(double begin, double end, double ratio) {
    return begin + (end - begin) * ratio;
}
```

---

## Notes

- **Common alias:** This operation is widely known as _linear interpolation_ or _lerp_.
- **Precision considerations:**  
  Floating‑point arithmetic may introduce small rounding errors. If extreme precision is required (e.g., in financial or safety‑critical code), consider specialized libraries or fixed‑point arithmetic.
- **Domain of `ratio`:**  
  Although typical use cases clamp `ratio` to [0.0, 1.0], this function does not enforce clamping; it will naturally extrapolate for values outside that interval.
- **Performance:**  
  This implementation is branch‑free and consists of a single subtraction, multiplication, and addition—ideal for performance‑critical loops or real‑time applications.
- **Thread safety:**  
  The function is `static` and does not use any shared or global state, making it inherently thread-safe.

---

*End of documentation for `ratio`*  
```

**Author:** OpenAI – ChatGPT  
**Last Updated:** 2023-11-29  
```

# textInRect

```markdown
# `PdfPage::textInRect`

## Overview
`textInRect` extracts the textual content located within a specified rectangular region on a PDF page. It uses Poppler’s rendering pipeline to map normalized coordinates (`left`, `top`, `right`, `bottom`) to the page’s crop box and accounts for the page’s rotation. The method returns the concatenated text that lies inside the mapped rectangle, handling both text layout and encoding concerns via Poppler’s `TextOutputDev`. An optional `rotate` argument can be supplied to control the orientation of the text extraction.

## Parameters

| Name    | Type    | Description |
|---------|---------|-------------|
| `left`  | `double` | Left edge of the desired rectangle, expressed as a ratio relative to the page crop box. Values are interpolated within the crop box using the helper `ratio`. |
| `top`   | `double` | Top edge of the rectangle, following the same normalized coordinate system as `left`. |
| `right` | `double` | Right edge of the rectangle, normalized to the crop box span. |
| `bottom`| `double` | Bottom edge of the rectangle, normalized similarly. |
| `rotate` | `int`   | Rotation (in degrees) applied to the Poppler rendering context when extracting text. This controls how Poppler renders the page slice before querying text within the mapped rectangle. |

## Returns
**Type:** `QString`  
The textual content extracted from the requested rectangle after Poppler renders the relevant page slice. If the page rotation is not supported, or if no text exists within the region, an empty `QString` is returned.

## Exceptions / Errors
- Writes a `qCWarning` log if the underlying page rotation is neither `0°` nor `90°`, and returns an empty string (`{}`) as the operation is not supported in other rotation cases.
- Relies on Poppler’s internal handling for memory and rendering issues; any errors or warnings emitted by Poppler (e.g., corrupted PDF, missing fonts) propagate through Poppler’s diagnostics rather than throwing C++ exceptions from this method.

## Examples

### Example 1: Extracting centered paragraph text from an upright page
```cpp
auto page = pdfDocument.page(5); // assume PdfPage wrapper
auto text = page.textInRect(0.25, 0.25, 0.75, 0.5, 0);
// Retrieves the text from the central, non-rotated region of the page.
qDebug() << "Central content:" << text;
```

### Example 2: Handling a 90-degree rotated page slice
```cpp
auto rotatedText = page.textInRect(0.1, 0.2, 0.4, 0.8, 90);
// This maps the normalized rectangle based on the page’s 90° rotation
// before extracting text, useful for landscape or rotated scanned pages.
qDebug() << "Rotated slice text:" << rotatedText;
```

## Notes
- The method internally creates a `PopplerGlobalParams` instance and leverages `TextOutputDev` to render a page slice at 72 DPI in both horizontal and vertical directions.
- Rectangle edges are mapped to actual PDF coordinates using the `ratio` helper, which interpolates between the crop box’s min/max values. This allows clients to specify the rectangle in normalized [0,1] space regardless of the actual page size.
- The function currently supports only page rotations of 0° and 90°. Other rotations log a warning and return an empty string.
- Depending on the version of `kpoppler`, `TextOutputDev::getText` accepts either parameters `(l, t, r, b)` or a `PDFRectangle`. The implementation guards these differences with version checks to ensure compatibility.
- Text is always returned with Unix-style line endings (`\n`) because `device.setTextEOL(eolUnix)` is explicitly set before capturing the text.
```

# imageCount

# `PdfPage::imageCount`

Retrieves the total number of embedded images on a PDF page. This method ensures that the page’s content is loaded (if not already) and then returns the size of the internal image list.

---

## Overview

```cpp
int PdfPage::imageCount() const;
```

`imageCount()` provides a quick way to determine how many image objects (e.g., JPEGs, PNGs, inline images) are present on the given PDF page. Internally, it lazily loads the page’s resources (if they haven’t been loaded already) and then counts the entries in the image container.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------|
| —    | —    | —           |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------|
| `int`       | The total number of images found on the page. If no images are present, returns `0`. |

---

## Exceptions / Errors

Although `imageCount()` itself does not explicitly throw exceptions, it may propagate errors from the underlying PDF-loading layer:

- **`std::bad_alloc`**  
  Thrown if memory allocation fails while loading page resources.

- **PDF parsing errors**  
  Depending on the PDF backend (e.g., QPDF, Poppler), loading a malformed or corrupted PDF page may result in a library-specific exception or error code. These will bubble up unless caught.

> **Note**: It is recommended to wrap calls in a try/catch block if you are working with untrusted or potentially corrupted PDF files.

---

## Examples

### Example 1: Simple usage

```cpp
#include <iostream>
#include "PdfDocument.h"   // hypothetical header for PdfDocument/PdfPage

int main() {
    PdfDocument document("report.pdf");
    if (!document.isOpen()) {
        std::cerr << "Failed to open PDF document." << std::endl;
        return 1;
    }

    // Get the first page
    PdfPage page = document.page(0);
    int count = page.imageCount();

    std::cout << "Page 1 contains " << count << " image"
              << (count == 1 ? "" : "s") << "." << std::endl;
    return 0;
}
```

### Example 2: Iterating through all pages and tallying images

```cpp
#include <iostream>
#include "PdfDocument.h"

int main() {
    PdfDocument doc("slides.pdf");
    if (!doc.isOpen()) {
        std::cerr << "Cannot open PDF file." << std::endl;
        return 1;
    }

    int totalImages = 0;
    for (int i = 0; i < doc.pageCount(); ++i) {
        const PdfPage page = doc.page(i);
        int imgCount = page.imageCount();
        std::cout << "Page " << (i + 1) 
                  << ": " << imgCount << " image"
                  << (imgCount == 1 ? "" : "s") << std::endl;
        totalImages += imgCount;
    }

    std::cout << "Total images in document: " << totalImages << std::endl;
    return 0;
}
```

---

## Notes

- **Lazy Loading**:  
  Internally, `imageCount()` calls `d->load()`. This ensures that all page resources (including images) are parsed and stored in `d->m_images`. If the page was already loaded, this is a no-op.
- **Thread Safety**:  
  The method is `const`, but it may modify internal state (lazy load). Ensure you do **not** call it concurrently on the same `PdfPage` object from multiple threads without proper synchronization.
- **Performance**:  
  - The first invocation of `imageCount()` on a given page may incur a parsing overhead. Subsequent calls are fast (constant time) as they simply return the size of the already-populated container.
  - If you only need the existence of images (not the exact count), consider calling a hypothetical `hasImages()` (not shown here) if your API provides it, to avoid building the entire image list.
- **Const-Correctness**:  
  Although the method is marked `const`, it modifies the private implementation’s load state. This is a common pattern for “logical constness” (lazy initialization).

---

*Document generated on: `2023-XX-XX`*  
*Author: Expert Software Engineer Documentation Team*

# image

# `PdfPage::image(int index) const`

Retrieves a specific image from a PDF page by its zero-based index. If the page’s image data has not yet been loaded, this method triggers a lazy load so that the images become available.

---

## Overview

The `image` method provides access to embedded images on a given PDF page. When called, it ensures the page’s image resources are loaded (if they aren’t already) and then returns the requested `PdfImage` object from an internal collection.

---

## Syntax

```cpp
PdfImage PdfPage::image(int index) const;
```

---

## Parameters

| Name    | Type  | Description                                                     |
|:-------:|:-----:|:----------------------------------------------------------------|
| `index` | `int` | Zero-based index of the image to retrieve on the current page.  |

---

## Return Value

| Type       | Description                                               |
|:----------:|:----------------------------------------------------------|
| `PdfImage` | The image at the specified index within the page.         |

---

## Exceptions / Errors

| Exception Type     | Condition                                                                          |
|:------------------:|:-----------------------------------------------------------------------------------|
| `std::out_of_range`| Thrown if `index` is less than 0 or greater than or equal to the number of images on the page. |

> **Note:** Underlying image decoding errors (e.g., corrupted image streams) may also propagate as library-specific exceptions or error codes, depending on the PDF library’s internal implementation.

---

## Examples

### Example 1: Retrieve the first image on a page

```cpp
#include <iostream>
#include "PdfDocument.h"
#include "PdfPage.h"
#include "PdfImage.h"

int main() {
    PdfDocument doc("sample.pdf");
    PdfPage page = doc.page(0);  // Load the first page

    try {
        // Get the first image (index = 0)
        PdfImage img = page.image(0);
        std::cout << "Image 0 dimensions: "
                  << img.width() << "x" << img.height() << '\n';

        // Optionally, save it to disk
        img.save("extracted_image_0.png");
    }
    catch (const std::out_of_range& e) {
        std::cerr << "Error: No image at index 0 on this page.\n";
    }

    return 0;
}
```

### Example 2: Iterate over all images on a page

```cpp
#include <iostream>
#include <vector>
#include "PdfDocument.h"
#include "PdfPage.h"
#include "PdfImage.h"

int main() {
    PdfDocument doc("presentation.pdf");
    PdfPage page = doc.page(2);  // Third page of the document

    // Determine how many images the page contains
    int imageCount = page.imageCount(); // assume this method exists

    std::cout << "Total images on page 3: " << imageCount << "\n";

    // Loop through and save each image
    for (int i = 0; i < imageCount; ++i) {
        try {
            PdfImage img = page.image(i);
            std::string filename = "page3_image_" + std::to_string(i) + ".jpg";
            img.save(filename);
            std::cout << "Saved " << filename << '\n';
        }
        catch (const std::out_of_range&) {
            std::cerr << "Invalid image index: " << i << '\n';
        }
    }

    return 0;
}
```

---

## Notes

- **Lazy Loading**  
  Internally, the first call to `image(...)` invokes `d->load()` to parse and cache all image resources for the page. Subsequent calls are fast lookups in the cached `m_images` vector.

- **Zero-based Index**  
  The `index` parameter uses zero-based numbering: the first image is at index `0`, the second at `1`, and so on.

- **Thread Safety**  
  This method is **not** guaranteed to be thread-safe if multiple threads attempt to load or modify the same `PdfPage` object concurrently. Synchronize externally if needed.

- **Image Format Support**  
  The returned `PdfImage` may represent various formats (JPEG, PNG, JBIG2, etc.), depending on how the image was embedded in the PDF. Use the `PdfImage` API to inspect format, color space, and to export to common image formats.

- **Performance Consideration**  
  For pages with many or large images, calling `imageCount()` + repeated `image(i)` calls may consume significant memory. Consider streaming or on-demand processing if working with extremely large documents.

---

*End of documentation for `PdfPage::image(int index) const`.*

# imagesVariant

## `PdfPage::imagesVariant`

### Overview
`imagesVariant()` returns a `QVariantList` containing all image objects discovered on the PDF page. Each entry is the `QVariant` wrapper around a `PdfImage`, making it convenient to expose page images to Qt model/view systems or scripting environments that prefer `QVariant` containers. Before assembling the list, it ensures that the page’s resources are loaded so that all images are discovered.

### Parameters
This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

### Returns
| Return Type     | Description |
|-----------------|-------------|
| `QVariantList`  | A list of `QVariant` entries, each wrapping a `PdfImage`. The list will have as many elements as there are embedded images on the page. If no images are found, the list is empty. |

### Exceptions / Errors
While `imagesVariant()` itself does not throw explicitly, it may propagate errors that occur during page loading:

- **`std::bad_alloc`**  
  Can be thrown if the system runs out of memory while loading page resources (e.g., while populating the image list).

- **PDF parsing/loading errors**  
  Depending on the underlying PDF backend (Poppler, QPDF, etc.), loading a malformed PDF page might raise backend-specific exceptions or error states. These propagate unless handled by the caller.

> **Recommendation**: When working with untrusted documents, wrap calls to `imagesVariant()` in try/catch blocks to handle potential parsing or allocation failures gracefully.

### Examples

#### Example 1: Counting images via variant list
```cpp
#include <QVariantList>
#include <iostream>
#include "PdfDocument.h"

int main() {
    PdfDocument document("photos.pdf");
    if (!document.isOpen()) {
        std::cerr << "Unable to open PDF document." << std::endl;
        return 1;
    }

    const PdfPage page = document.page(0);
    QVariantList imageVariants = page.imagesVariant();

    std::cout << "Page 1 contains " << imageVariants.size() << " image"
              << (imageVariants.size() == 1 ? "" : "s") << "." << std::endl;

    return 0;
}
```

#### Example 2: Converting variants back to `PdfImage`
```cpp
#include <QVariantList>
#include <QVariant>
#include <iostream>
#include "PdfDocument.h"

int main() {
    PdfDocument document("annual_report.pdf");
    if (!document.isOpen()) {
        std::cerr << "Cannot open document." << std::endl;
        return 1;
    }

    const PdfPage page = document.page(2);
    QVariantList imageVariants = page.imagesVariant();

    for (int i = 0; i < imageVariants.size(); ++i) {
        PdfImage image = imageVariants.at(i).value<PdfImage>();
        std::cout << "Image " << (i + 1) << ": "
                  << "format=" << image.format() << ", "
                  << "resolution=" << image.resolution().width() << "x"
                  << image.resolution().height() << std::endl;
    }

    return 0;
}
```

### Notes
- **Lazy Loading**: Internally, `imagesVariant()` calls `d->load()` (the same helper used by `imageCount()`), ensuring all resources for the page are parsed before constructing the list. The first invocation may trigger parsing overhead; subsequent calls reuse the cached image list.
- **Underlying Storage**: The method iterates over `d->m_images`, converting each `PdfImage` into a `QVariant`. The resulting `QVariantList` preserves the order of discovery.
- **Const-Correctness**: Although marked `const`, the method modifies internal lazy-load state to perform the resource load. This pattern exhibits “logical constness,” so avoid concurrent access from multiple threads unless externally synchronized.
- **Integration**: The `QVariantList` return type makes this method suitable for use with Qt models, script bindings (e.g., QML), or places where `QVariant` containers are required.
- **Performance Advice**: If you only need the count of images, prefer `imageCount()` to avoid populating the full `QVariantList`. Use `imagesVariant()` when you need to inspect or hand off the actual image objects.

# imagesInRect

```markdown
# `PdfPage::imagesInRect`

---

## Overview

`PdfPage::imagesInRect` scans a PDF page and returns all images whose placement origins fall within a user‑specified sub‑rectangle of the page. The rectangle is defined in **normalized coordinates** (fractions of the crop‑box extents), allowing you to specify regions like the top‑left quarter, the center strip, or any arbitrary sub‑area of the page in a resolution‑independent way.

Under the hood, each image on the page has an associated transformation matrix (`img.d->m_transform`) that contains translation components (`dx()` and `dy()`). The method:

1. Ensures the page data is loaded.
2. Retrieves the page’s crop‑box in user‑space coordinates.
3. Converts the normalized rectangle bounds (`left`, `top`, `right`, `bottom`) into actual user‑space X/Y coordinates using a linear interpolation helper (`ratio`).
4. Collects every image whose translation origin (`dx`, `dy`) lies within those calculated bounds.
5. Returns the matched images as a `QVariantList` (each entry wrapping the image object for easy use in Qt/QML).

---

## Function Signature

```cpp
QVariantList PdfPage::imagesInRect(double left,
                                   double top,
                                   double right,
                                   double bottom) const;
```

---

## Parameters

| Name    | Type    | Description                                                                                                                                                             |
|:--------|:--------|:------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `left`  | `double`| Normalized horizontal coordinate of the left edge of the search rectangle. <br>(0.0 → left edge of the crop‑box, 1.0 → right edge)                                         |
| `top`   | `double`| Normalized vertical coordinate of the top edge of the search rectangle. <br>(0.0 → bottom of the crop‑box, 1.0 → top of the crop‑box)                                       |
| `right` | `double`| Normalized horizontal coordinate of the right edge of the search rectangle.                                                                                              |
| `bottom`| `double`| Normalized vertical coordinate of the bottom edge of the search rectangle.                                                                                               |

> **Normalization note:** Coordinates are not clamped. Values outside `[0.0, 1.0]` will extrapolate beyond the crop‑box via linear interpolation.

---

## Returns

**Type:** `QVariantList`  
A list of image objects (`PdfImage` or similar) wrapped in `QVariant`. Each entry corresponds to an image whose translation origin lies inside the specified sub‑rectangle.

---

## Exceptions / Error Handling

- This method does **not** throw C++ exceptions by itself.
- If the page or its crop‑box cannot be retrieved (e.g. corrupt PDF or invalid page index), Poppler may abort or return null pointers. In a production setting, you should ensure the `PdfPage` instance is valid and the underlying Poppler document was loaded successfully.
- Passing `left > right` or `bottom > top` will simply yield an empty list (no images will satisfy the bounds).

---

## Examples

### Example 1: Find all images in the top‑left quarter of a page

```cpp
// Assume `page` is a valid PdfPage* pointing to the first page of the document.
QVariantList imagesTopLeft = page->imagesInRect(
    /* left   */ 0.0,
    /* top    */ 1.0,
    /* right  */ 0.5,
    /* bottom */ 0.5
);

qDebug() << "Found" << imagesTopLeft.size() << "images in the top-left quarter";
for (const QVariant &v : imagesTopLeft) {
    PdfImage img = v.value<PdfImage>();
    // Process or display img...
}
```

### Example 2: Retrieve every image on the page (full‑page search)

```cpp
// Search the entire crop-box from corner to corner (0.0 → 1.0 covers whole area).
QVariantList allImages = page->imagesInRect(0.0, 1.0, 1.0, 0.0);
qDebug() << "Total images on page:" << allImages.size();
```

### Example 3: Scan a horizontal banner region (e.g. a footer 10% high)

```cpp
// Define a banner 10% tall along the bottom edge of the page.
double bannerHeight = 0.10;
QVariantList footerImages = page->imagesInRect(
    /* left   */ 0.0,
    /* top    */ bannerHeight,
    /* right  */ 1.0,
    /* bottom */ 0.0
);
qDebug() << "Images in footer region:" << footerImages.size();
```

---

## Notes

- **Coordinate mapping with `ratio`**  
  Internally, `imagesInRect` uses a helper function `ratio(begin, end, factor)` to perform linear interpolation:
  ```cpp
  static double ratio(double begin, double end, double factor) {
      return begin + (end - begin) * factor;
  }
  ```
  This maps your normalized `[0.0, 1.0]` inputs to actual user‑space X/Y coordinates within the page’s crop‑box.
- **Image origin vs. image bounding box**  
  This method only tests the image’s translation origin (its insertion point). It does **not** consider the full extent or rotation of the image. If you need to test bounding‑box overlap, additional geometry checks are required.
- **Performance**  
  Complexity is _O(n)_ in the number of images on the page. For pages containing hundreds of images, calls to `imagesInRect` remain performant but should be batched or cached if you are querying many overlapping regions.
- **Thread safety**  
  `PdfPage::imagesInRect` is `const` and does not modify shared state. However, Poppler’s global parameters (`PopplerGlobalParams`) are re‑initialized on each call to ensure thread safety when rendering/examining pages in parallel.

---

*End of `PdfPage::imagesInRect` documentation.*
```

# linkCount

```markdown
# `PdfPage::linkCount`

```cpp
int PdfPage::linkCount() const;
```

## Overview
`PdfPage::linkCount()` returns the number of hyperlink annotations (links) present on the PDF page. Internally, it triggers a lazy‐load of the page’s link data (if not already loaded) and then returns the size of the internal link container. This method is `const` and does not modify visible page contents; it only initializes or inspects internal data.

---

## Parameters
This function takes no parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns
**Type:** `int`  
**Description:** The total count of hyperlink annotations on this page.

---

## Exceptions / Errors
Although `linkCount()` itself does not explicitly throw, it calls `d->load()`, which may raise exceptions under certain conditions:

| Exception Type        | Condition                                                                                     |
|-----------------------|-----------------------------------------------------------------------------------------------|
| `PdfException`        | Thrown if the page or its resources cannot be loaded due to I/O errors or a corrupted PDF.    |
| `std::runtime_error`  | Thrown if an unexpected internal error occurs during parsing of link annotations.            |
| Other standard errors | May propagate standard C++ exceptions (e.g., bad allocation) if low‐level operations fail.    |

---

## Examples

### Example 1: Simple Link Count
Load a document, get the first page, and print how many links it contains.

```cpp
#include <iostream>
#include "PdfDocument.h"
#include "PdfPage.h"

int main()
{
    PdfDocument doc("sample.pdf");
    PdfPage *page = doc.page(0);

    try {
        int count = page->linkCount();
        std::cout << "Page 1 contains " << count << " link(s)." << std::endl;
    }
    catch (const PdfException &e) {
        std::cerr << "Error loading links: " << e.what() << std::endl;
        return 1;
    }

    return 0;
}
```

---

### Example 2: Iterating Through Link Annotations
Combine `linkCount()` with `linkAt()` to enumerate and print details for each link on a page.

```cpp
#include <iostream>
#include "PdfDocument.h"
#include "PdfPage.h"
#include "PdfLinkAnnotation.h"

void printAllLinks(const PdfPage &page)
{
    for (int i = 0; i < page.linkCount(); ++i) {
        auto *link = page.linkAt(i);
        if (link) {
            std::cout
                << "Link #" << i
                << " | URI: " << link->uri()
                << " | Rect: " << link->boundingBox()
                << std::endl;
        }
    }
}

int main()
{
    PdfDocument doc("user_guide.pdf");
    const PdfPage &page = *doc.page(2);  // Third page

    try {
        printAllLinks(page);
    }
    catch (const std::exception &e) {
        std::cerr << "Failed to enumerate links: " << e.what() << std::endl;
        return 1;
    }

    return 0;
}
```

---

## Notes
- **Lazy‐loading behavior**:  
  On the first call, `d->load()` parses the page’s link annotations into `d->m_links`. Subsequent calls to `linkCount()` are O(1) and do not re‑parse data unless the page is explicitly invalidated.
- **Annotation scope**:  
  Only hyperlink annotations (e.g., URIs, Go‑To actions) are counted. Other annotation types (text highlights, comments, form fields) are excluded.
- **Performance considerations**:  
  - Initial call incurs parsing overhead.  
  - Afterwards, retrieving the count is very fast.
- **Thread safety**:  
  This method is **not** thread‑safe. If multiple threads may access the same `PdfPage` instance, synchronization is required.
- **Pimpl idiom**:  
  Internally uses a private implementation pointer (`d`) and stores results in `d->m_links`.

---

*End of Documentation for `PdfPage::linkCount()`*
```

# link

# `PdfPage::link`

Returns a specific hyperlink annotation from a PDF page by its index.

---

## Overview

The `link` method retrieves a hyperlink (annotation) from the current PDF page. Internally, it ensures that the page’s link data has been loaded before returning the requested `PdfLink` object.

---

## Prototype

```cpp
PdfLink PdfPage::link(int index) const;
```

---

## Parameters

| Name   | Type | Description                                                   |
|--------|------|---------------------------------------------------------------|
| `index`| `int`| Zero-based index of the hyperlink to retrieve from the page.  |

---

## Returns

**Type:** `PdfLink`  
**Description:**  
An object representing the hyperlink annotation at the specified index on the page.  

---

## Exceptions / Errors

- **`std::out_of_range`**  
  Thrown if `index` is negative or is greater than or equal to the number of links on the page (i.e., `index < 0 || index >= page.linkCount()`).

- **`PdfError` (or library-specific error)**  
  May be thrown if the underlying PDF data cannot be loaded or parsed (e.g., corrupted PDF structure).

---

## Examples

### Example 1: Iterating through all links on a page

```cpp
PdfDocument document("sample.pdf");
PdfPage page = document.page(0);
int linkCount = page.linkCount();

for (int i = 0; i < linkCount; ++i) {
    try {
        PdfLink link = page.link(i);
        std::cout << "Link " << i
                  << ": URI = " << link.uri()
                  << ", Rect = " << link.rect().toString()
                  << std::endl;
    } catch (const std::out_of_range& e) {
        std::cerr << "Invalid link index: " << e.what() << std::endl;
    }
}
```

### Example 2: Handling a single link safely

```cpp
PdfDocument doc("report.pdf");
PdfPage page = doc.page(2);

if (page.linkCount() > 0) {
    try {
        PdfLink firstLink = page.link(0);
        if (firstLink.isValid()) {
            // e.g., open the link in a browser
            openUrl(firstLink.uri());
        }
    } catch (const std::exception& e) {
        std::cerr << "Failed to retrieve link: " << e.what() << std::endl;
    }
} else {
    std::cout << "No hyperlinks found on page 3." << std::endl;
}
```

---

## Notes

- **Lazy Loading**: The call to `d->load()` ensures that link annotations are loaded from the PDF only once. Subsequent calls to `link()` simply return data from the already-populated `m_links` container.
- **Index Validation**: Always check `page.linkCount()` before calling `link(index)` to avoid out-of-range errors.
- **Const-Correctness**: This method is `const`—it does not modify the visible state of the `PdfPage` object.
- **Thread Safety**: The underlying PDF data structure is not guaranteed to be thread-safe. If you plan to access the same `PdfPage` from multiple threads, synchronize externally.
- **Performance**: Accessing links by index is constant time (`O(1)`), but the initial load may involve parsing the page’s annotation dictionary (`O(N)` where N is the number of annotations).

# linksVariant

# `PdfPage::linksVariant`

Retrieves all link annotations on a PDF page as a `QVariantList` of `PdfLink` objects. This method ensures the page has been loaded before collecting link data.

---

## Overview

`linksVariant` provides a convenient way to expose PDF link annotations (e.g., internal page jumps, external URLs) to Qt view layers (such as QML) or any other API that consumes `QVariantList`. Internally, it:

1. Lazily loads the page content if not already loaded.
2. Transforms each `PdfLink` instance into a `QVariant`.
3. Returns the entire list of links wrapped in a `QVariantList`.

---

## Signature

```cpp
QVariantList PdfPage::linksVariant() const;
```

---

## Parameters

This method takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type    | Description                                                                                 |
|----------------|---------------------------------------------------------------------------------------------|
| `QVariantList` | A list of `QVariant`-wrapped `PdfLink` objects representing all link annotations on the page. |

Each entry in the returned list can be converted back to a `PdfLink` if needed:

```cpp
PdfLink link = item.value<PdfLink>();
```

---

## Exceptions / Errors

- **Page Loading Errors**:  
  - Calling `d->load()` may throw an exception (e.g., if the underlying PDF stream is corrupted or cannot be read).  
  - Ensure proper exception handling around `linksVariant()` if your application needs to recover from such errors.

- **Metatype Requirements**:  
  - `PdfLink` must be registered with Qt’s meta-object system (`Q_DECLARE_METATYPE(PdfLink)`) before converting to/from `QVariant`.  
  - Failure to register will result in undefined behavior when using `QVariant::fromValue(link)`.

---

## Examples

### Example 1: Iterating in C++

```cpp
#include <QVariantList>
#include <QDebug>
#include "PdfPage.h"
#include "PdfLink.h"

void printPageLinks(const PdfPage &page) {
    try {
        QVariantList linkVariants = page.linksVariant();
        for (const QVariant &var : linkVariants) {
            PdfLink link = var.value<PdfLink>();
            qDebug() << "Link type:" << link.type()
                     << "Target:" << link.target()
                     << "Rect:" << link.boundingBox();
        }
    } catch (const std::exception &e) {
        qWarning() << "Failed to load links:" << e.what();
    }
}
```

### Example 2: Exposing to QML

```cpp
// main.cpp
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include "PdfPage.h"

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);

    qmlRegisterUncreatableType<PdfPage>("MyPdf", 1, 0, "PdfPage", "Reference only");
    qmlRegisterMetaType<PdfLink>("MyPdf");

    PdfPage page;
    // ... set up page source, load document, etc.

    QQmlApplicationEngine engine;
    engine.rootContext()->setContextProperty("pdfPage", &page);
    engine.load(QUrl(QStringLiteral("qrc:/main.qml")));

    return app.exec();
}
```

```qml
// main.qml
import QtQuick 2.12
import MyPdf 1.0

ListView {
    width: 400; height: 300
    model: pdfPage.linksVariant()

    delegate: Rectangle {
        width: parent.width; height: 40
        border.color: "gray"

        Text {
            text: "Link to " + modelData.target   // modelData is a PdfLink stored in a QVariant
            anchors.centerIn: parent
        }
    }
}
```

---

## Notes

- **Lazy Loading**:  
  The call to `d->load()` ensures that link annotations are parsed only once. If the page data was already loaded, this is a no-op.

- **Memory Reservation**:  
  `l.reserve(d->m_links.size())` pre-allocates memory for all links, minimizing reallocations for performance.

- **Thread Safety**:  
  This method is **not** inherently thread-safe. If you access the same `PdfPage` instance from multiple threads, synchronize calls to `linksVariant()` (and other mutating operations) externally.

- **Meta-Type Registration**:  
  Before using `PdfLink` in `QVariantList`, register it in your application:
  ```cpp
  Q_DECLARE_METATYPE(PdfLink)
  qRegisterMetaType<PdfLink>("PdfLink");
  ```
  Without this, `QVariant::fromValue(link)` will trigger a runtime warning and the conversion will fail.

- **Performance Considerations**:  
  - Calling `linksVariant()` repeatedly on the same page is cheap after the first call, since `d->load()` will detect an already-loaded state.
  - If you only need raw `PdfLink` objects in C++, consider using `PdfPage::links()` (if available) to avoid boxing/unboxing overhead.

---

*Document generated by an expert software engineer.*

# linksInRect

```markdown
# `linksInRect`

## Overview
`linksInRect` retrieves all PDF links on the current page that intersect a specified rectangular area. It loads the page metadata if needed, filters the cached link objects to only those whose clickable areas overlap the query rectangle, and returns the results sorted by their vertical (top) position and then horizontal (left) position. This is useful for hit-testing or building custom UI for link inspection within a viewport.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `double left` | `double` | The X-coordinate of the left edge of the query rectangle in page coordinates. |
| `double top` | `double` | The Y-coordinate of the top edge of the query rectangle in page coordinates. |
| `double right` | `double` | The X-coordinate of the right edge of the query rectangle in page coordinates. |
| `double bottom` | `double` | The Y-coordinate of the bottom edge of the query rectangle in page coordinates. |

The rectangle is defined by its top-left and bottom-right corners and is used to determine which links intersect that area.

## Returns
- **Type:** `QVariantList`
- **Description:** A list of `PdfLink` objects wrapped in `QVariant`, containing every link whose hit area intersects the provided rectangle. The list is sorted by the link area’s top coordinate (ascending), and then by left coordinate within rows to provide a deterministic ordering.

## Exceptions/Errors
- This method does not explicitly throw exceptions, but it assumes that the internal `PdfPage` data (`d->m_links`) has been initialized. The call to `d->load()` ensures the internal link data is populated; any failure during that loading process (e.g., unable to read the PDF page) would depend on the broader application’s error handling strategy and is not reported directly from this function.

## Examples

### Example 1: Finding linked annotations within a viewport
```cpp
PdfPage page = document.page(0);
double viewLeft = 100.0;
double viewTop = 200.0;
double viewRight = 400.0;
double viewBottom = 500.0;

QVariantList links = page.linksInRect(viewLeft, viewTop, viewRight, viewBottom);
for (const QVariant &linkVariant : links) {
    PdfLink link = linkVariant.value<PdfLink>();
    qDebug() << "Link target:" << link.target() << "Area:" << link.area();
}
```
This retrieves all links that intersect the visible area of a viewport and logs their target destinations.

### Example 2: Highlighting links for accessibility feedback
```cpp
auto highlightLinks = [&](const PdfPage &page, QRectF highlightArea) {
    QVariantList links = page.linksInRect(highlightArea.left(), highlightArea.top(),
                                          highlightArea.right(), highlightArea.bottom());

    for (const QVariant &linkVariant : links) {
        PdfLink link = linkVariant.value<PdfLink>();
        drawHighlight(link.area());
    }
};
```
Here, the function is used to collect all links within an accessibility spotlight and render visual highlights for them.

## Notes
- The rectangle coordinates use page coordinate space, so you may need to transform viewport coordinates if the page is zoomed or rotated.
- The method internally sorts the resulting links. Links with identical `top` values are ordered by `left`, which ensures consistent ordering when rendering or iterating.
- Filtering is conservative: it includes any link whose area intersects the bounding box, not just fully contained ones. Use this to capture partial overlaps.
- Calling `d->load()` ensures lazy loading of page objects; the underlying implementation may cache link data for future calls to avoid repeated parsing.
```

# bbox

# bbox

## Overview

Creates an axis‑aligned bounding rectangle (`QRectF`) defined by the specified left, top, right, and bottom coordinates. Internally, it constructs two corner points (`QPointF`) and leverages Qt’s built‑in rectangle constructor to normalize the rectangle so that its width and height are non‑negative. This helper is useful for quickly generating a rectangular region (e.g., for hit‑testing, drawing, cropping, or layout calculations) from raw coordinate values.

```cpp
#include <QRectF>
#include <QPointF>

/**
 * @brief Constructs a bounding box (QRectF) from the given edges.
 *
 * @param left   The x‑coordinate of the left edge.
 * @param top    The y‑coordinate of the top edge.
 * @param right  The x‑coordinate of the right edge.
 * @param bottom The y‑coordinate of the bottom edge.
 * @return       A QRectF whose top‑left corner is (left, top) and
 *               bottom‑right corner is (right, bottom), normalized
 *               so that width ≥ 0 and height ≥ 0.
 */
inline QRectF bbox(qreal left, qreal top, qreal right, qreal bottom)
{
    return QRectF(QPointF(left, top), QPointF(right, bottom));
}
```

---

## Parameters

| Name    | Type   | Description                                              |
|:-------:|:------:|:---------------------------------------------------------|
| left    | qreal  | The x‑coordinate of the left (minimum x) edge of the box. |
| top     | qreal  | The y‑coordinate of the top (minimum y) edge of the box.  |
| right   | qreal  | The x‑coordinate of the right (maximum x) edge of the box.|
| bottom  | qreal  | The y‑coordinate of the bottom (maximum y) edge of the box.|

---

## Returns

**QRectF**

A normalized rectangle whose **top‑left** point is `(left, top)` and whose **bottom‑right** point is `(right, bottom)`. Under the hood, the `QRectF(const QPointF&, const QPointF&)` constructor ensures that the returned rectangle has non‑negative width and height (i.e., it swaps coordinates if necessary).

---

## Exceptions / Errors

- This function does **not** throw exceptions.
- Passing non‑finite values (`NaN`, `±∞`) for any edge may lead to undefined behavior when the rectangle is used in painting or hit‑testing.

---

## Examples

### Example 1: Basic rectangle creation

```cpp
#include <QDebug>

// Create a 100×50 rectangle at the origin:
QRectF r1 = bbox(0.0, 0.0, 100.0, 50.0);
qDebug() << "r1 =" << r1;  // QRectF(0, 0, 100, 50)
```

### Example 2: Handling inverted coordinates

```cpp
#include <QDebug>

// Order of edges doesn’t matter: bbox() normalizes internally.
QRectF r2 = bbox(200.0, 150.0,  50.0,  20.0);
qDebug() << "r2 =" << r2;  // QRectF(50, 20, 150, 130)
```

### Example 3: Using bbox() for hit‑testing in a widget

```cpp
void MyWidget::paintEvent(QPaintEvent* /*event*/)
{
    QPainter painter(this);
    // Define a user‑select rectangle:
    QRectF userSelection = bbox(m_startX, m_startY, m_endX, m_endY);
    painter.setPen(QPen(Qt::DashLine));
    painter.drawRect(userSelection);
}
```

---

## Notes

- **Normalization**: `QRectF(const QPointF&, const QPointF&)` automatically adjusts the rectangle so that `width() >= 0` and `height() >= 0`. You can pass coordinates in any order; the helper will always produce a “proper” rectangle.
- **Precision**: Uses `qreal` (typically `double` on modern Qt builds) for sub‑pixel precision.
- **Includes**: To use this helper, include `<QRectF>` and `<QPointF>`.
- **Performance**: This is a thin, inlined wrapper around two `QPointF` constructions and one `QRectF` construction, so it incurs minimal overhead.
- **Alternative**: If you already have two `QPointF` instances (`p1`, `p2`), you can skip this helper and call `QRectF(p1, p2)` directly. This helper is most useful when you have raw coordinate values rather than point objects.

# pdfToMM

# `pdfToMM`

Converts a measurement in PDF “points” (1/72 of an inch) to millimeters. This constexpr helper lets you perform the conversion at compile time or runtime with minimal overhead.

---

## Syntax

```cpp
static constexpr inline double pdfToMM(double points);
```

---

## Overview

The PDF specification defines 1 point (pt) as 1/72 of an inch. Since 1 inch equals exactly 25.4 mm, this function multiplies the input value in points by 25.4 and divides by 72 to yield an equivalent length in millimeters.

- **Compile‑time**: Declared `constexpr`, so conversions can be evaluated at compile time when used in constant expressions.
- **Inline**: Hint for the compiler to inline the function, eliminating call overhead.

---

## Parameters

| Name    | Type   | Description                                     |
|:--------|:-------|:------------------------------------------------|
| `points`| `double` | Length in PDF points (1 pt = 1/72 inch).       |

---

## Returns

| Type     | Description                                          |
|:---------|:-----------------------------------------------------|
| `double` | Equivalent length in millimeters (mm).               |

---

## Exceptions / Errors

This function is:
- `constexpr`, `inline`, and `noexcept` by nature of its implementation.
- **No runtime exceptions** are thrown.
- It performs a simple floating‑point computation; negative or zero inputs are handled naturally.

---

## Examples

### Example 1: Basic conversion

Convert a standard 12 pt font size to millimeters:

```cpp
#include <iostream>

int main() {
    double fontSizePt = 12.0;
    double fontSizeMM = pdfToMM(fontSizePt);

    std::cout << "12 pt is " << fontSizeMM << " mm\n";
    // Expected output: "12 pt is 4.23333 mm"
    return 0;
}
```

### Example 2: Compile‑time constant

Use in a `constexpr` context for static array sizing:

```cpp
#include <array>
#include <iostream>

// Assume we need a ruler with tick marks every 5 mm,
// and we know the ticks in points at compile time:
constexpr double tickIntervalPoints = 5.0 * 72.0 / 25.4; // back-calc ~14.1732 pt
constexpr double tickIntervalMM     = pdfToMM(tickIntervalPoints);

static_assert(tickIntervalMM == 5.0, "Tick interval must be exactly 5 mm");

int main() {
    std::cout << "Tick interval: " << tickIntervalMM << " mm\n"; // prints 5 mm
    return 0;
}
```

---

## Notes

- **Precision**: Standard IEEE‑754 `double` arithmetic is used; very large point values may incur floating‑point rounding.
- **Compile‑time evaluation**: Because it’s `constexpr`, the compiler can fold the result into your binary, avoiding any function-call overhead.
- **Units reminder**:  
  - 1 inch = 25.4 mm  
  - 1 point = ¹⁄₇₂ inch  
  Hence:  
  \[
    \text{mm} = \text{points} \times \frac{25.4}{72.0}
  \]

---

*End of documentation for `pdfToMM`*

# width

# `PdfPage::width`

## Overview
`PdfPage::width()` returns the width of the current PDF page in millimeters, taking the page rotation into account. It queries the underlying Poppler `Page` object for its crop box dimensions and selects the appropriate dimension based on the page’s rotation (0/180 vs. 90/270 degrees). The resulting measurement in PDF points is converted to millimeters via the `pdfToMM` helper before being returned.

## Parameters
This method takes no parameters.

## Returns
| Type | Description |
| --- | --- |
| `int` | The width of the page’s crop area in millimeters. The floating-point conversion from `pdfToMM` is truncated to an `int`, so the returned value is the width rounded toward zero. |

## Exceptions / Errors
This method does not throw C++ exceptions. It assumes that:
- `d->m_doc` and the associated Poppler document are valid.
- `getPage()` successfully returns a Poppler `Page`.
If those assumptions are violated elsewhere, the behavior is guarded by the surrounding application’s lifetime management rather than this accessor.

## Examples

### Example 1: Querying the page width for layout purposes
```cpp
void setupPrintLayout(const PdfPage &page)
{
    int pageWidthMM = page.width();
    std::cout << "The printable width is " << pageWidthMM << " mm.\n";
    // Use pageWidthMM to determine column sizes, margins, etc.
}
```

### Example 2: Detecting unexpected rotation by comparing height/width
```cpp
void analyzePageGeometry(const PdfPage &page)
{
    int pageWidth = page.width();
    int pageHeight = page.height(); // assume PdfPage::height() exists
    if (pageWidth < pageHeight) {
        std::cout << "Portrait layout\n";
    } else {
        std::cout << "Landscape layout\n";
    }
    // Width already accounts for rotation, so this comparison reflects the physical dimensions.
}
```

## Notes
- Internally, the method queries Poppler’s `Page::getRotate()` to determine whether the page has a rotation of 90° or 270°; in those cases the crop height represents the physical width.
- The conversion from PDF points to millimeters is done via the `pdfToMM` helper, so the returned value tracks the physical size rather than the raw point count.
- Because the method returns an `int`, fractional millimeter precision is lost; callers that require sub-millimeter precision should modify the implementation to return a floating-point value.

# height

```markdown
# `PdfPage::height()`

Retrieve the height of a PDF page’s **crop box** in millimetres, automatically taking page rotation into account.

---

## Overview

`PdfPage::height()` returns the physical height of the current page (its crop box) in **millimetres** (mm). Internally it:

1. Obtains the Poppler `Page` object.
2. Reads the page’s rotation angle.
3. Swaps width/height for 90° or 270° rotations.
4. Converts the resulting dimension (in PDF “points”) to millimetres via `pdfToMM()`.

This is useful for layout calculations, printing, UI display of page sizes, and any scenario where you need the page’s size in metric units.

---

## Signature

```cpp
int PdfPage::height() const;
```

---

## Parameters

This member function takes **no** parameters.

---

## Return Value

| Type | Description |
|:-----|:------------|
| `int` | Height of the page’s crop box in millimetres, after rotation. The value is obtained by converting the raw PDF point measurement to millimetres and then truncating any fractional part. |

---

## Exceptions / Errors

- Does **not** throw any C++ exceptions.
- **Undefined behavior** may occur if:
  - The underlying Poppler document pointer is null.
  - The page index (`d->m_pageNum`) is out of range for the document.  
  Ensure the `PdfPage` was constructed from a valid `PdfDocument` and a valid page number.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>
#include "pdfdocument.h"  // hypothetical API headers
#include "pdfpage.h"

int main() {
    PdfDocument doc("example.pdf");
    PdfPage page = doc.page(0);            // First page (zero‑based)
    int heightMM = page.height();          // Query height in mm
    std::cout << "Page 1 height: " << heightMM << " mm\n";
    return 0;
}
```

### Example 2: Computing printable area after margins

```cpp
#include <iostream>
#include "pdfdocument.h"
#include "pdfpage.h"

int main() {
    PdfDocument doc("report.pdf");
    PdfPage page = doc.page(2);            // Third page
    constexpr int marginTopMM    = 15;
    constexpr int marginBottomMM = 15;

    int fullHeightMM    = page.height();
    int usableHeightMM  = fullHeightMM - marginTopMM - marginBottomMM;

    std::cout << "Full page height:      " << fullHeightMM   << " mm\n"
              << "Usable (printable) area:" << usableHeightMM << " mm\n";
    return 0;
}
```

### Example 3: Handling rotated pages

```cpp
// For pages rotated by 90° or 270°, height() will internally use
// the crop width so that the returned value always represents
// the shorter edge of the physical page.
PdfPage rotatedPage = myPdfDoc.page(5);
int measuredHeightMM = rotatedPage.height();
// measuredHeightMM corresponds to the vertical extent in millimetres.
```

---

## Notes

- **Rotation logic**  
  - **0° or 180°** → uses `page->getCropHeight()`.  
  - **90° or 270°** → uses `page->getCropWidth()` (width becomes height).
- **Unit conversion**  
  Uses the helper `pdfToMM(double points)`, which performs:
  \[
    \text{mm} = \text{points} \times \frac{25.4}{72.0}
  \]
- **Truncation**  
  Because `height()` returns an `int`, any fractional millimetre is truncated (rounded toward zero). For sub‑millimetre precision, call `pdfToMM(...)` directly on the raw crop dimension.
- **Performance**  
  Each call interacts with Poppler’s API (`getPage()`, `getRotate()`, `getCropHeight()/getCropWidth()`). If you need repeated measurements, cache the result.
- **Preconditions**  
  - The `PdfPage` object must reference a valid, opened `PdfDocument`.  
  - `d->m_pageNum` must lie within `[0, document.pageCount() - 1]`.

---

*End of documentation for `PdfPage::height()`*  
```

# PdfDocument

```markdown
# PdfDocument Constructor

```cpp
// Declaration (in pdfdocument.h)
explicit PdfDocument(QObject *parent = nullptr);

// Definition (in pdfdocument.cpp)
PdfDocument::PdfDocument(QObject *parent)
    : QObject(parent)
    , d(new PdfDocumentPrivate)
{
}
```

---

## Overview

The `PdfDocument` constructor creates a new PDF document object within the Qt object‑model hierarchy. It:

- Initializes the QObject base class with an optional parent.
- Allocates and attaches the private implementation (`PdfDocumentPrivate`) using the PIMPL pattern.
- Prepares the instance for subsequent PDF‐generation or document‐manipulation calls.

---

## Parameters

| Name     | Type       | Description                                                                 |
|:--------:|:-----------|:----------------------------------------------------------------------------|
| `parent` | `QObject*` | **Optional.** Owner in the Qt object tree. When the parent is destroyed, this object is deleted automatically. Defaults to `nullptr`. |

---

## Returns

This is a constructor; it does not return a value. After construction, the new `PdfDocument` instance is ready for use.

---

## Exceptions / Error Conditions

- **Memory allocation failure**:  
  If the call to `new PdfDocumentPrivate` fails, the standard `std::bad_alloc` exception may be thrown.
- **Qt object-tree rules**:  
  Passing an invalid `QObject*` as `parent` is undefined behavior (Qt will not guard against arbitrary pointers).

---

## Examples

### Example 1: Creating a standalone PDF document

```cpp
#include <QCoreApplication>
#include "pdfdocument.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // No parent → manual deletion required (or let it leak until app exit)
    PdfDocument doc;
    // ... configure and generate content into `doc`
    return app.exec();
}
```

### Example 2: Using a QObject parent for automatic cleanup

```cpp
#include <QWidget>
#include "pdfdocument.h"

class MainWindow : public QWidget
{
    Q_OBJECT
public:
    MainWindow()
    {
        // 'this' becomes the parent of the PdfDocument.
        // When MainWindow is deleted, doc_ is deleted too.
        doc_ = new PdfDocument(this);

        // ... set up PDF pages, add text, images, etc.
    }

private:
    PdfDocument *doc_;
};
```

### Example 3: Heap‐allocated PDF with nullptr parent

```cpp
#include "pdfdocument.h"

// Caller is responsible for deleting the document later.
auto *doc = new PdfDocument(nullptr);
// Use the document...
// delete doc;  // ensure proper cleanup
```

---

## Notes

1. **PIMPL Pattern**  
   The private data and implementation details of `PdfDocument` live in `PdfDocumentPrivate`. This constructor allocates that private instance (`d` member), hiding internal members from consumers.

2. **QObject Parent–Child Ownership**  
   Passing a valid `QObject* parent` hooks this object into Qt’s parent–child memory management. If no parent is provided, you must delete the `PdfDocument` instance yourself (or allow it to live until application shutdown).

3. **Copy Semantics**  
   As with most `QObject`‑derived types, copy construction and assignment are disabled. Use pointers, `QSharedPointer<PdfDocument>`, or similar smart‐pointer wrappers if you need shared ownership semantics.

4. **Thread Affinity**  
   A `PdfDocument` instance lives in the thread in which it was created (per QObject rules). All subsequent method calls should occur from that same thread unless you explicitly move the object via `QObject::moveToThread()`.

5. **Exception Safety**  
   Qt itself does not throw exceptions; the only exception risk here is from the C++ heap allocation (`new`). If you need a no‐throw guarantee, consider using a nothrow new (`new (std::nothrow)`) and handle a null `d` pointer appropriately (though that is not the default behavior).

---

*End of documentation for `PdfDocument::PdfDocument(QObject *parent)`*
```

# text

```markdown
## `text`

### Overview
`PdfDocument::text()` aggregates and returns the concatenated textual content of all pages within a PDF document. It iterates through each `PdfPage` stored internally and appends their text in sequence, ensuring that individual page contents are separated by a newline only when necessary. This method is useful for retrieving the entire textual representation of the document for searching, exporting, or indexing purposes.

### Parameters
This method does not accept any parameters.

### Returns
- **Type:** `QString`
- **Description:** A single string containing the combined text of every page in the document. If the document has multiple pages, the method inserts a newline character between page texts when the accumulated result does not already end with one.

### Exceptions/Errors
- **None:** This method does not throw exceptions directly. Any exception would originate from the used page text accessors or underlying container operations in other parts of the class.

### Examples

```cpp
// Example 1: Retrieve full text of a loaded document and print it.
PdfDocument document = PdfDocument::fromFile("report.pdf");
QString fullText = document.text();
std::cout << fullText.toStdString() << std::endl;
```

```cpp
// Example 2: Use document text for keyword searching.
PdfDocument invoice = PdfDocument::fromFile("invoice.pdf");
QString invoiceText = invoice.text();
if (invoiceText.contains("Due Date")) {
    // handle due date logic
}
```

### Notes
- The method avoids adding redundant newline characters by checking if the aggregated text already ends with a newline before appending one.
- Internal iteration relies on `std::ranges::for_each`, capturing the accumulator (`text`) by reference to build the result efficiently.
- If the document has no pages, an empty `QString` is returned.
```

# pageCount

```markdown
# `PdfDocument::pageCount()`

---

## Overview

The `pageCount()` member function returns the total number of pages in the PDF document. It is a **const** method and delegates directly to Poppler’s internal `getNumPages()` call.

---

## Signature

```cpp
int pageCount() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No input parameters. |

---

## Returns

| Return Type | Description                                                                                   |
|-------------|-----------------------------------------------------------------------------------------------|
| `int`       | The total number of pages in the PDF document.                                                |

---

## Exceptions / Errors

- This function itself does **not** throw C++ exceptions.
- If the underlying Poppler document (`d->m_popplerDoc`) is not initialized or has failed to load, the behavior is undefined (it may return `0`, an incorrect count, or even crash).  
  - **Recommendation**: Always verify that the PDF document was successfully loaded—e.g. via your wrapper’s `load()` or `isValid()` method—before calling `pageCount()`.

---

## Examples

### Example 1: Basic Usage

Load a PDF file and print its page count:

```cpp
#include <iostream>
#include "PdfDocument.h"

int main()
{
    PdfDocument pdf;
    if (!pdf.load("example.pdf")) {
        std::cerr << "Error: Failed to open example.pdf\n";
        return 1;
    }

    std::cout << "This document has " << pdf.pageCount() << " pages.\n";
    return 0;
}
```

### Example 2: Iterating Over All Pages

Use the page count to iterate through every page in the document:

```cpp
#include <iostream>
#include "PdfDocument.h"
#include "PdfPage.h"

void processPage(const PdfPage& page);

int main()
{
    PdfDocument pdf;
    if (!pdf.load("report.pdf")) {
        std::cerr << "Failed to load report.pdf\n";
        return -1;
    }

    const int total = pdf.pageCount();
    for (int i = 0; i < total; ++i) {
        PdfPage page = pdf.page(i);
        processPage(page);
    }

    return 0;
}
```

---

## Notes

- **Delegation**: Internally calls `d->m_popplerDoc->getNumPages()`.
- **Performance**: O(1) operation — retrieving the page count is a constant-time call.
- **Thread Safety**:  
  - Poppler documents are generally **not** thread‑safe.  
  - Ensure all document operations (including `pageCount()`) occur on the same thread that loaded the document.
- **Constness**: The method is marked `const`, guaranteeing it does not modify the `PdfDocument` object’s observable state.
- **Dependencies**:  
  - Requires linking against the Poppler library (`libpoppler`).
  - Requires a properly initialized `PdfDocumentPrivate` instance (`d->m_popplerDoc`).

---

## See Also

- `PdfDocument::load(const std::string& path)`
- `PdfDocument::isValid()`
- `PdfDocument::page(int index)`
```

---

### Changelog

| Version | Date       | Notes                                 |
|:-------:|:----------:|---------------------------------------|
| 1.0     | 2023-10-15 | Initial documentation for `pageCount` |
```

# page

# `PdfDocument::page`

Retrieves a single page from a `PdfDocument` by its zero-based index.

---

## Overview

The `page` method provides direct access to a specific `PdfPage` object stored within a `PdfDocument`. This is a constant (read‐only) accessor—calling it does **not** modify the document itself. Underneath, it simply returns the page at the given index from an internal page list.

---

## Signature

```cpp
PdfPage PdfDocument::page(int index) const;
```

---

## Parameters

| Name    | Type | Description                                          |
|:-------:|:----:|:-----------------------------------------------------|
| `index` | `int`| Zero-based index of the page to retrieve from the document. |

---

## Returns

- **Type:** `PdfPage`  
- **Description:** A copy (or handle, depending on implementation) of the page at position `index`. The returned `PdfPage` can be used to inspect or manipulate page contents, metadata, annotations, etc.

---

## Exceptions / Error Handling

| Condition                       | Behavior                                             |
|:--------------------------------|:-----------------------------------------------------|
| `index < 0` or `index >= size`  | **Undefined Behavior** — accessing out of range via `operator[]` on the internal container. |

> **Note:** This method does **not** perform bounds checking. It is the caller’s responsibility to ensure `index` is within valid range (`0 ≤ index < PdfDocument::pageCount()`).

---

## Examples

### Example 1: Accessing the First and Last Page

```cpp
#include "PdfDocument.h"
#include "PdfPage.h"
#include <iostream>

int main() {
    PdfDocument doc("sample.pdf");
    int totalPages = doc.pageCount();

    if (totalPages > 0) {
        // Get first page (index 0)
        PdfPage firstPage = doc.page(0);
        std::cout << "First page width: "  << firstPage.width()
                  << ", height: " << firstPage.height() << "\n";

        // Get last page (index totalPages-1)
        PdfPage lastPage = doc.page(totalPages - 1);
        std::cout << "Last page rotation: " << lastPage.rotation() << "\n";
    }
    
    return 0;
}
```

### Example 2: Iterating Over All Pages

```cpp
#include "PdfDocument.h"
#include "PdfPage.h"
#include <vector>
#include <iostream>

void printPageSummaries(const PdfDocument& doc) {
    int count = doc.pageCount();
    for (int i = 0; i < count; ++i) {
        PdfPage page = doc.page(i);
        std::cout << "Page " << (i + 1) << ": "
                  << page.width() << "x"
                  << page.height() << ", "
                  << page.objectCount() << " objects\n";
    }
}

int main() {
    PdfDocument doc("report.pdf");
    printPageSummaries(doc);
    return 0;
}
```

---

## Notes

- **No Bounds Checking:** Internally uses `d->m_pages[index]` (i.e., `std::vector::operator[]`), so requesting an invalid index results in undefined behavior.  
- **Const Method:** Because it’s declared `const`, it guarantees not to modify the `PdfDocument` instance.  
- **Performance:** Returns a `PdfPage` by value; depending on the underlying implementation, this may be a lightweight handle or a full copy.  
- **Thread Safety:** Concurrent reads are safe as long as no other thread mutates the document (and the underlying container is not reallocated).  

---

*End of Documentation*

# fileSize

```markdown
# `PdfDocument::fileSize() const`

---

## Overview

The `fileSize` method returns the current size (in bytes) of the in‑memory PDF data buffer maintained by a `PdfDocument` instance. This is typically the number of bytes in the PDF file representation that has been loaded or generated so far.

---

## Signature

```cpp
int fileSize() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method is parameterless. |

---

## Returns

| Type | Description |
|------|-------------|
| `int` | The size of the PDF data buffer in bytes. Returns the result of `d->m_pdfData.size()`, cast to an `int`. |

---

## Exceptions / Errors

This function is `noexcept`-style in behavior (though not explicitly marked `noexcept`), and it does not throw any C++ exceptions under normal operation.

| Condition                     | Behavior           |
|-------------------------------|--------------------|
| Underlying data present       | Returns the size.  |
| No data (empty document)      | Returns `0`.       |
| Internal pointer `d` invalid* | Undefined behavior |

_\* In a properly constructed `PdfDocument`, `d` should always be valid. If you bypass typical construction, you may risk undefined behavior._

---

## Examples

### Example 1: Simple Size Check

```cpp
#include "PdfDocument.h"
#include <iostream>

int main() {
    PdfDocument doc;
    doc.loadFromFile("report.pdf");            // Suppose this loads internal buffer
    int sizeInBytes = doc.fileSize();
    
    std::cout << "Loaded PDF size: " << sizeInBytes 
              << " bytes" << std::endl;
    return 0;
}
```

### Example 2: Guarding Against Too‑Large Documents

```cpp
#include "PdfDocument.h"
#include <stdexcept>
#include <iostream>

void processPdf(const std::string& path) {
    PdfDocument doc;
    doc.loadFromFile(path);
    
    const int MAX_ALLOWED_SIZE = 10 * 1024 * 1024; // 10 MB
    if (doc.fileSize() > MAX_ALLOWED_SIZE) {
        throw std::runtime_error("PDF too large to process in memory.");
    }
    
    // Continue processing safely…
    std::cout << "PDF size is acceptable: " << doc.fileSize() << " bytes\n";
}

int main() {
    try {
        processPdf("large-document.pdf");
    }
    catch (const std::exception& ex) {
        std::cerr << "Error: " << ex.what() << std::endl;
    }
    return 0;
}
```

---

## Notes

- **Pimpl usage**: Internally, `PdfDocument` uses the Pimpl idiom (`d` pointer) to hide implementation details. This function simply proxies to `d->m_pdfData.size()`.
- **Type considerations**:  
  - The underlying container’s `size()` method typically returns a `size_t`. Casting that down to `int` can overflow if the PDF exceeds `INT_MAX` bytes (usually around 2 GB). If your application must handle larger PDFs, consider modifying the API to return `std::size_t` or a 64‑bit integer type.
- **Performance**:  
  - Calling `fileSize()` is O(1); it does not copy the buffer, it only returns the stored size.
- **Const‑correctness**:  
  - This method is marked `const`, ensuring that it does not modify the state of the `PdfDocument`.
- **Thread safety**:  
  - If you share a `PdfDocument` instance across threads, ensure proper synchronization when one thread may be modifying or loading data. Concurrent reads after data is fully loaded are generally safe.

---

*End of documentation for `PdfDocument::fileSize()`*  
```

# parsePdfDateTime

```markdown
# `parsePdfDateTime`

## Overview
`parsePdfDateTime` interprets a PDF-style date/time string and converts it into a `QDateTime`. PDF date strings follow the format `D:YYYYMMDDHHmmSSOHH'mm'` (where `O` is the time zone sign). This helper parses the components, validates them, and returns a properly offset `QDateTime`. It is typically used when extracting metadata or timestamps from PDF documents.

## Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `str` | `const GooString *` | Pointer to a `GooString` that contains the PDF-formatted date/time string. The function expects the string to conform to the PDF specification (e.g., `D:20230310123045-05'00'`). |

## Returns
- **Type:** `QDateTime`
- **Description:** Returns a `QDateTime` constructed from the parsed date, time, and timezone information. If the string is missing, malformed, or the resulting date/time is invalid, an empty `QDateTime` (`QDateTime{}`) is returned.

## Exceptions / Errors
This function does not throw exceptions but performs defensive checks:
- Returns an empty `QDateTime` if `parseDateString` fails to parse the string.
- Returns an empty `QDateTime` if the parsed date or time is invalid (e.g., month=13, hour=25).
- Time zone offsets are applied only if the PDF string provides a sign (`+` or `-`). If no sign is present, UTC is assumed.

## Examples
```cpp
// Example 1: UTC timestamp
GooString pdfDate("D:20230310123045");
QDateTime dt = parsePdfDateTime(&pdfDate);
// dt represents 2023-03-10 12:30:45 UTC

// Example 2: Timestamp with negative offset (e.g., Eastern Standard Time)
GooString pdfDateTZ("D:20230310123045-05'00'");
QDateTime dtEST = parsePdfDateTime(&pdfDateTZ);
// dtEST represents 2023-03-10 12:30:45 with a -05:00 offset from UTC
```

## Notes
- Internally, `parsePdfDateTime` relies on `parseDateString`, which extracts year, month, day, hour, minute, second, timezone sign (`+`, `-`, or unspecified), and offset components (`tzHours`, `tzMins`).
- Date and time validity are verified through `QDate::isValid()` and `QTime::isValid()` to prevent creating nonsensical `QDateTime` objects.
- The timezone offset is computed in seconds and then converted to a `QTimeZone` using `QTimeZone::fromSecondsAheadOfUtc`.
- If the timezone sign is missing (common in some PDF metadata), UTC is assumed by default.
```

# date

```markdown
# `date`

Constructs a date object for a specified year, month, and day using Qt’s `QDate` class.

---

## Overview

The `date` function is a simple factory/helper that builds a `QDate` instance given three integral components: year, month, and day. It encapsulates the common pattern of instantiating a `QDate` object and makes code that works with dates more expressive and self‑documenting.

---

## Signature

```cpp
#include <QDate>

/**
 * @brief Creates a QDate from year, month, and day components.
 *
 * @param year  The year (in the proleptic Gregorian calendar).
 * @param month The month number [1‒12].
 * @param day   The day of the month [1‒31].
 * @return QDate object representing the specified date. May be invalid if the
 *         inputs are out of range.
 */
QDate date(int year, int month, int day);
```

---

## Parameters

| Parameter | Type | Description                                                                            |
|:---------:|:----:|:---------------------------------------------------------------------------------------|
| `year`    | int  | The year in the **proleptic Gregorian calendar**. Valid range is typically  
<br>`QDate::minDate().year()` (−4713) through `QDate::maxDate().year()` (9999). |
| `month`   | int  | The month number (1 = January, …, 12 = December).                                     |
| `day`     | int  | The day of the month. Must be in the range 1–the number of days in that month.        |

---

## Returns

**Type:** `QDate`

Returns a `QDate` object representing the specified year/month/day.  
- If all three parameters are within valid ranges, the returned `QDate` is valid (`.isValid() == true`).  
- If any parameter is out of range, the returned `QDate` is invalid (`.isValid() == false`).

---

## Exceptions / Errors

- **Debug assertions**: In debug builds, constructing an invalid `QDate` may trigger a `Q_ASSERT` failure.  
- **No C++ exceptions thrown**: The function itself does not throw; invalid input produces an invalid `QDate` which you can detect via `.isValid()`.

---

## Examples

### Example 1: Basic valid date construction

```cpp
#include <QCoreApplication>
#include <QDate>
#include <QDebug>

// Factory function
QDate date(int year, int month, int day)
{
    return QDate(year, month, day);
}

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QDate newYear = date(2023, 1, 1);
    if (newYear.isValid()) {
        qDebug() << "Happy New Year:" << newYear.toString(Qt::ISODate);
    } else {
        qDebug() << "Invalid date!";
    }

    return 0;
}
```

**Output:**
```
Happy New Year: "2023-01-01"
```

---

### Example 2: Detecting and handling invalid dates

```cpp
#include <QDate>
#include <QDebug>

QDate date(int year, int month, int day)
{
    return QDate(year, month, day);
}

int main()
{
    QDate impossible = date(2021, 2, 29);

    if (!impossible.isValid()) {
        qWarning() << "Error: Date out of range or invalid.";
    } else {
        qDebug() << "Valid date:" << impossible.toString(Qt::TextDate);
    }

    return 0;
}
```

**Output:**
```
Warning: "Error: Date out of range or invalid."
```

---

## Notes

- **Proleptic Gregorian Calendar**: Qt’s `QDate` uses the Gregorian calendar for all dates, including those before its historical introduction in 1582.
- **Range**: Valid years run from **−4713** (4714 BC) through **9999**, months 1–12, and days determined by the month (including leap‑year rules).
- **Invalid dates**: Always check `QDate::isValid()` before using date arithmetic or formatting.  
- **Thread safety**: `QDate` is an immutable value class and safe to use across threads once constructed.
- **Performance**: Construction is lightweight; no heap allocation occurs in `QDate`’s internal representation.
```

---

*End of documentation.*

# time

```markdown
# `time`

Constructs and returns a `QTime` object representing a specific clock time (hour, minute, second).

---

## Overview

The `time` function is a simple factory/helper that wraps the Qt [`QTime`](https://doc.qt.io/qt-5/qtime.html) three‑parameter constructor. It produces a `QTime` instance for the given hour, minute, and second values (with milliseconds defaulting to `0`). If any of the input parameters fall outside their valid ranges, the returned `QTime` object will be invalid (i.e. `QTime::isValid()` will return `false`).

---

## Function Signature

```cpp
#include <QTime>

/**
 * @brief Constructs a QTime instance for the specified hour, minute, and second.
 *
 * @param hour   Hour of the day [0–23].
 * @param minute Minute of the hour [0–59].
 * @param second Second of the minute [0–59].
 * @return QTime Initialized QTime object (invalid if parameters are out of range).
 */
QTime time(int hour, int minute, int second);
```

---

## Parameters

| Name    | Type | Description                                |
|---------|------|--------------------------------------------|
| hour    | int  | Hour of the day, in the range 0–23.       |
| minute  | int  | Minute of the hour, in the range 0–59.    |
| second  | int  | Second of the minute, in the range 0–59.  |

---

## Returns

**Type:** `QTime`  
**Description:**  
A `QTime` object set to the specified hour, minute, and second, with milliseconds set to 0.  
- If all three parameters are within their valid ranges, the returned `QTime` is valid.  
- If any parameter is out of range, the `QTime` object will be invalid (`QTime::isValid() == false`).

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- Invalid input values do **not** raise runtime errors; instead, they yield an invalid `QTime` object. Use `QTime::isValid()` to check validity.

---

## Examples

### Example 1: Creating and using a valid time

```cpp
#include <QTime>
#include <QDebug>

int main() {
    QTime t1 = time(14, 30, 45);
    if (t1.isValid()) {
        qDebug() << "The time is" << t1.toString("HH:mm:ss");
    } else {
        qDebug() << "Failed to create a valid time object.";
    }
    return 0;
}
```
**Output:**
```
The time is "14:30:45"
```

---

### Example 2: Detecting invalid parameters

```cpp
#include <QTime>
#include <QDebug>

int main() {
    // Invalid hour (24 is out of range)
    QTime t2 = time(24, 0, 0);

    if (!t2.isValid()) {
        qWarning() << "Invalid time parameters:"
                   << "(hour =" << 24
                   << ", minute =" << 0
                   << ", second =" << 0 << ")";
    }
    return 0;
}
```
**Output:**
```
Invalid time parameters: (hour = 24, minute = 0, second = 0)
```

---

## Notes

- **Milliseconds**: This helper sets milliseconds to `0`. If you need sub‐second precision, use the four‑parameter `QTime` constructor (`QTime(hour, minute, second, msec)`).
- **Time Rollover**: This function does not perform any date arithmetic or rollover handling (e.g., 23:59:59 → 00:00:00). It purely constructs the specified time.
- **Thread Safety**: `QTime` is a value type and is safe to pass between functions/threads as a copy.  
- **Alternative**: To obtain the current system time, use `QTime::currentTime()`.

---

*Documentation generated on* `%(date)s`  
*Qt version tested against:* **Qt 5.x / Qt 6.x**
```

# creationTime

# `PdfDocument::creationTime`

## Overview
Retrieves the creation date and time metadata stored in a PDF document. Internally, this function queries the underlying Poppler document for its “CreationDate” entry, parses the PDF‐style date/time string, and returns it as a `QDateTime`. If no creation date is present or the stored string is malformed, an empty (invalid) `QDateTime` is returned.

---

## Signature
```cpp
QDateTime PdfDocument::creationTime() const;
```

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns
**Type:** `QDateTime`  
**Description:**  
- A `QDateTime` representing the creation timestamp of the PDF, **including** any timezone offset specified in the document’s metadata.  
- If the PDF has **no** creation-date metadata or the metadata cannot be parsed into a valid date/time, this function returns an **empty** (invalid) `QDateTime` (i.e. `QDateTime{}`).

---

## Exceptions / Errors
This function is **no-throw** and performs defensive checks internally:

1. If `getDocInfoCreatDate()` returns a null/empty string, we immediately return an empty `QDateTime`.  
2. If `parsePdfDateTime()` fails to parse the PDF-formatted date string or the parsed components produce an invalid date/time, it likewise returns an empty `QDateTime`.  
3. No C++ exceptions are propagated by this method.

---

## Examples

### Example 1: Basic retrieval and validity check
```cpp
PdfDocument doc("/path/to/sample.pdf");
QDateTime creation = doc.creationTime();
if (creation.isValid()) {
    qDebug() << "PDF creation time (UTC):" << creation.toString(Qt::ISODate);
} else {
    qWarning() << "No valid creation date found in PDF metadata.";
}
```

### Example 2: Converting to local timezone and custom formatting
```cpp
PdfDocument doc("/path/to/report.pdf");
QDateTime creationUtc = doc.creationTime();
if (creationUtc.isValid()) {
    // Convert from the embedded timezone (or UTC) to the system’s local time
    QDateTime creationLocal = creationUtc.toLocalTime();
    // Format as: "yyyy-MM-dd HH:mm:ss"
    QString formatted = creationLocal.toString("yyyy-MM-dd HH:mm:ss");
    qInfo() << "Report created on:" << formatted;
}
```

---

## Notes
- **Underlying retrieval**:  
  This method calls `d->m_popplerDoc->getDocInfoCreatDate()`, which returns a `GooString*` containing the raw PDF date/time string (e.g. `D:20230310123045-05'00'`).
- **Parsing**:  
  It delegates parsing to the helper function `parsePdfDateTime(const GooString*)`, which understands the PDF date format `D:YYYYMMDDHHmmSSOHH'mm'`.  
- **Time zone handling**:  
  - If the PDF date string specifies a timezone offset (`+` or `-`), that offset is applied.  
  - If no sign is provided, the date is assumed to be in UTC.  
- **Invalid dates**:  
  Both `QDate::isValid()` and `QTime::isValid()` checks in `parsePdfDateTime` ensure that nonsensical dates (e.g., month=13 or hour=25) result in an empty `QDateTime`.  
- **Empty `QDateTime`**:  
  Use `QDateTime::isValid()` to determine whether a returned timestamp is meaningful before using it in your application.  

---

## See Also
- **Dependency:** [`parsePdfDateTime(const GooString *)`](#)  
- **Qt Classes:** [`QDateTime`](https://doc.qt.io/qt-5/qdatetime.html), [`QTimeZone`](https://doc.qt.io/qt-5/qtimezone.html)
- **Poppler API:** [`getDocInfoCreatDate()`](https://poppler.freedesktop.org/) for retrieving raw metadata strings.

# modificationTime

```markdown
# `PdfDocument::modificationTime`

## Overview
Retrieves the modification timestamp from the PDF document’s metadata.  
This method queries the underlying Poppler document for its “ModDate” entry, converts the raw PDF‑style date string into a `QDateTime` via the helper `parsePdfDateTime`, and returns it. If the PDF does not contain a modification date or if the date string cannot be parsed, the method returns an invalid (empty) `QDateTime`.

---

## Declaration
```cpp
QDateTime PdfDocument::modificationTime() const;
```

---

## Parameters
This method takes no parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| —    | —    | —           |

---

## Returns
| Type       | Description |
| ---------- | ----------- |
| `QDateTime` | The document’s modification date/time, including any PDF‑specified timezone offset. If there is no modification date entry or the date string is malformed, returns an invalid (empty) `QDateTime` (`QDateTime{}`). |

---

## Exceptions / Errors
This function is exception‑safe and will not throw. Instead:
- If the Poppler call to retrieve the modification date returns `nullptr`, an empty `QDateTime` is returned.
- If `parsePdfDateTime` fails to parse or yields an invalid date/time, an empty `QDateTime` is returned.

---

## Examples

### Example 1: Basic usage
```cpp
PdfDocument pdf("myfile.pdf");
QDateTime modTime = pdf.modificationTime();

if (modTime.isValid()) {
    qDebug() << "Document was last modified on:"
             << modTime.toString(Qt::ISODate);
} else {
    qDebug() << "No modification date available in PDF metadata.";
}
```

### Example 2: Converting to local time and custom format
```cpp
PdfDocument pdf("report.pdf");
QDateTime modTimeUtc = pdf.modificationTime();

if (modTimeUtc.isValid()) {
    // Convert to the user’s local timezone and display in a human‑friendly format
    QDateTime modTimeLocal = modTimeUtc.toLocalTime();
    QString formatted = modTimeLocal.toString("dddd, MMM d, yyyy hh:mm:ss ap");
    qDebug() << "Last modified (local time):" << formatted;
}
```

---

## Notes
- Internally, this method calls Poppler’s `getDocInfoModDate()` to read the `ModDate` string from the PDF Info dictionary.
- A `std::unique_ptr<GooString>` is used to manage the lifetime of the raw PDF date string.
- The actual parsing is delegated to `parsePdfDateTime(const GooString*)`, which supports the PDF date format `D:YYYYMMDDHHmmSSOHH'mm'` (see its documentation for details).
- If the PDF date string is missing, malformed, or yields invalid date/time components, `parsePdfDateTime` returns an empty `QDateTime`, which is propagated by this method.
- Always check `QDateTime::isValid()` before using the returned value.
```

# title

```markdown
# `PdfDocument::title()`

```cpp
QString PdfDocument::title() const;
```

---

## Overview

Retrieves the **Title** metadata field of the PDF file currently loaded into this `PdfDocument` instance. Internally, this method delegates to Poppler’s document‑info API and converts the raw `GooString` (Poppler’s internal string type) into a Qt `QString` with proper Unicode handling.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| ‒    | ‒    | ‒           |

---

## Returns

| Type      | Description                                                                                                                                           |
|-----------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QString` | The PDF’s title as stored in its metadata. If the document has no title entry (or if retrieval fails), an empty `QString` is returned. |

---

## Exceptions / Errors

- This method does **not** throw C++ exceptions.
- In case the Poppler backend cannot retrieve the title (e.g. document has no title record or internal error), the method simply returns an empty `QString`.

---

## Examples

Below are two usage scenarios for obtaining a PDF’s title.

### Example 1: Basic Retrieval

```cpp
#include <QDebug>
#include "PdfDocument.h"

int main()
{
    PdfDocument doc;
    if (doc.load("report.pdf")) {
        QString title = doc.title();
        if (!title.isEmpty()) {
            qDebug() << "PDF Title:" << title;
        } else {
            qDebug() << "No title metadata found.";
        }
    } else {
        qWarning() << "Failed to load PDF file.";
    }
    return 0;
}
```

### Example 2: Integrating with a GUI Label

```cpp
#include <QApplication>
#include <QLabel>
#include "PdfDocument.h"

int main(int argc, char** argv)
{
    QApplication app(argc, argv);

    PdfDocument document;
    if (!document.load("user_manual.pdf")) {
        return -1;
    }

    // Display the title in a QLabel
    QLabel titleLabel;
    titleLabel.setText(document.title().isEmpty()
                       ? QObject::tr("Untitled Document")
                       : document.title());
    titleLabel.setWindowTitle(QObject::tr("PDF Viewer"));
    titleLabel.show();

    return app.exec();
}
```

---

## Notes

- **Backend Dependency**  
  The implementation relies on Poppler’s `getDocInfoTitle()` call. If you link against a different Poppler version, ensure that function is available and behaves consistently.

- **Unicode Conversion**  
  Internally, the raw `GooString` (often encoded in PDF’s internal PDFDocEncoding or UTF‑16BE) is converted to a Qt `QString` via `gooStringToUnicode()`. This handles multi‑byte and wide‑character encodings correctly.

- **Performance Consideration**  
  Calling `title()` repeatedly incurs the Poppler lookup and string conversion each time. If you need to access the title multiple times in performance‑critical code, consider caching the result.

- **Empty Title**  
  An empty return does **not** indicate an error in your code—it simply means the PDF metadata did not specify a Title entry.

---
```

**Generated by:** YourName – Expert Software Engineer  
**Date:** 2023‑11‑28  
```

# producer

# `producer`

Retrieves the “Producer” metadata field from the underlying PDF document and returns it as a Unicode `QString`.

---

## Overview

The `producer()` method accesses the PDF producer information (i.e. the software or library that generated the PDF) from the Poppler document and converts it into a Qt-friendly `QString`. If no producer information is present, an empty string is returned.

---

## Declaration

```cpp
QString PdfDocument::producer() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type     | Description                                                                                  |
|----------|----------------------------------------------------------------------------------------------|
| `QString`| The producer string from the PDF’s metadata, converted to Unicode. Returns an empty string if the producer field is missing. |

---

## Exceptions / Errors

- **No exceptions are thrown** by this method.
- If the underlying Poppler document pointer (`d->m_popplerDoc`) is invalid or uninitialized, calling this function **may** result in undefined behavior. Ensure that the `PdfDocument` instance is properly constructed/loaded before invoking `producer()`.

---

## Examples

### Example 1: Simple metadata retrieval

```cpp
#include <QDebug>
#include "PdfDocument.h"

int main()
{
    PdfDocument pdf("report.pdf");
    if (pdf.isValid()) {
        QString producer = pdf.producer();
        qDebug() << "PDF Producer:" << (producer.isEmpty() ? "Unknown" : producer);
    } else {
        qWarning() << "Failed to open PDF document.";
    }
    return 0;
}
```

### Example 2: Displaying in a Qt Widget

```cpp
// In your Qt widget header:
class InfoWidget : public QWidget
{
    Q_OBJECT
public:
    explicit InfoWidget(const QString& pdfPath, QWidget* parent = nullptr);

private:
    QLabel* m_producerLabel;
};

// In your widget implementation:
#include "InfoWidget.h"
#include <QVBoxLayout>
#include <PdfDocument.h>

InfoWidget::InfoWidget(const QString& pdfPath, QWidget* parent)
    : QWidget(parent),
      m_producerLabel(new QLabel(this))
{
    PdfDocument doc(pdfPath);
    QString producer = doc.producer();

    auto layout = new QVBoxLayout(this);
    layout->addWidget(new QLabel("<b>PDF Producer:</b>", this));
    layout->addWidget(m_producerLabel);

    m_producerLabel->setText(producer.isEmpty()
                             ? tr("N/A")
                             : producer);
}
```

---

## Notes

- **Implementation Detail**  
  Internally, this method calls Poppler’s [`getDocInfoProducer()`](https://poppler.freedesktop.org/) (which returns a `GooString*`) and then uses the helper `gooStringToUnicode()` to perform a UTF‑8 (or Latin‑1) conversion into a `QString`.

- **Empty Producer Field**  
  If the PDF does not include a “Producer” entry in its document information dictionary, an empty `QString` is returned.

- **Thread Safety**  
  Poppler document objects are not inherently thread‑safe. Ensure you only call `producer()` on the same thread that loaded/opened the PDF, unless you have your own synchronization.

- **Performance**  
  Converting from `GooString` to `QString` incurs a small allocation and encoding pass. Cache the result if you need repeated access.

---

*End of documentation.*

# creator

```markdown
# PdfDocument::creator

```cpp
QString PdfDocument::creator() const;
```

---

## Overview

Retrieves the **Creator** entry from the PDF document’s metadata (the document information dictionary).  
The Creator field typically identifies the application or tool that originally generated or last modified the PDF.

---

## Parameters

This method does **not** take any parameters.

---

## Returns

**Type:** `QString`  
Returns the Unicode‑normalized value of the PDF’s Creator metadata.  
- If the PDF does **not** define a Creator entry, or if conversion fails, an empty `QString` is returned.

---

## Exceptions / Errors

- This method does **not** throw C++ exceptions.
- If the underlying Poppler document pointer (`d->m_popplerDoc`) is not properly initialized (e.g. the document failed to load), calling this function may lead to undefined behaviour (such as a segmentation fault).  
  **Ensure** you have successfully loaded or opened the document before invoking `creator()`.

---

## Examples

### Example 1: Simple retrieval and print

```cpp
#include "PdfDocument.h"
#include <QDebug>

void printPdfCreator(const QString& filePath)
{
    PdfDocument pdf(filePath);
    if (!pdf.load()) {
        qWarning() << "Cannot load PDF:" << filePath;
        return;
    }

    QString creator = pdf.creator();
    if (creator.isEmpty()) {
        qDebug() << "No creator metadata found.";
    } else {
        qDebug() << "PDF Creator:" << creator;
    }
}
```

### Example 2: Storing metadata for later use

```cpp
#include "PdfDocument.h"
#include <QFile>
#include <QTextStream>

void saveCreatorToFile(const QString& pdfPath, const QString& outTextFile)
{
    PdfDocument doc(pdfPath);
    if (!doc.load()) {
        qCritical() << "Failed to open PDF:" << pdfPath;
        return;
    }

    QString creator = doc.creator();
    QFile file(outTextFile);
    if (file.open(QIODevice::WriteOnly | QIODevice::Text)) {
        QTextStream ts(&file);
        ts << "Creator: " << (creator.isEmpty() ? QStringLiteral("Unknown") : creator) << "\n";
        file.close();
    }
}
```

---

## Notes

- **Implementation detail:** Internally, this function calls Poppler’s `getDocInfoCreator()` (returns a `GooString*`) and then uses `gooStringToUnicode()` to convert it into a proper `QString` (UTF‑8/Unicode aware).
- This method is marked `const` and does not modify the state of the `PdfDocument`.
- Because PDF metadata can be absent or incomplete, always check for an empty return value before using it in your UI or logging. 
- Ensure that any Poppler dependencies are correctly linked and initialized in your build environment so that `d->m_popplerDoc` is valid.
```

---

**End of Documentation**  
```

# author

# `PdfDocument::author()`

Retrieves the **Author** metadata entry from a PDF’s Info dictionary, converting it into a Qt `QString`. Internally, this method queries Poppler for the raw author string and then runs it through `gooStringToUnicode()` to produce a properly‐encoded Unicode `QString`.

---

## Declaration

```cpp
class PdfDocument {
public:
    /// Returns the Author entry from the PDF’s Info dictionary.
    QString author() const;
    // …
};
```

---

## Overview

PDF files can store basic metadata (Title, Author, Subject, Keywords, etc.) in an Info dictionary.  
`PdfDocument::author()` provides a convenient, Qt‐friendly way to fetch the **Author** field:

- It calls Poppler’s `getDocInfoAuthor()` to get the raw C‐string.
- It converts that C‐string (PDFDocEncoded) to UTF‑16 via `gooStringToUnicode()`.
- It returns the result as a `QString`.

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type     | Description                                                                                     |
|----------|-------------------------------------------------------------------------------------------------|
| `QString`| The value of the **Author** entry from the PDF’s Info dictionary.<br>Returns an empty string if no author is set or if retrieval fails. |

---

## Exceptions / Errors

- **No C++ exceptions** are thrown by this method.
- If Poppler cannot find an Author entry (or encounters an internal error), it returns a null/empty C‐string; `gooStringToUnicode()` then yields an empty `QString`.
- For **encrypted** PDFs with restricted permissions, metadata access may be denied—check that the document is opened with appropriate rights/password before calling this method.

---

## Examples

### Example 1: Console Application

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "PdfDocument.h"

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    PdfDocument doc("example.pdf");
    QString authorName = doc.author();

    if (!authorName.isEmpty()) {
        qDebug() << "PDF Author:" << authorName;
    } else {
        qDebug() << "No author metadata found.";
    }

    return 0;
}
```

### Example 2: Displaying in a Qt Widget

```cpp
#include "mainwindow.h"
#include "ui_mainwindow.h"
#include "PdfDocument.h"

MainWindow::MainWindow(QWidget *parent)
    : QMainWindow(parent)
    , ui(new Ui::MainWindow)
{
    ui->setupUi(this);

    PdfDocument pdfDoc("report.pdf");
    QString author = pdfDoc.author();

    // Show “Unknown Author” if the field is empty
    ui->authorLineEdit->setText(
        author.isEmpty() ? tr("Unknown Author") : author
    );
}

MainWindow::~MainWindow()
{
    delete ui;
}
```

---

## Notes

- **Encoding conversion**: Poppler returns PDFDocEncoded (Latin-1 / PDFDocEncoded) C‑strings.  
  `gooStringToUnicode()` handles PDF escape sequences and maps them into a valid Qt UTF‑16 `QString`.
- The method is marked `const`, guaranteeing it does not modify the `PdfDocument` instance.
- For a more complete metadata overview, see related member functions:
  `title()`, `subject()`, `keywords()`, `producer()`, `creationDate()`, `modDate()`, etc.
- On certain PDFs (especially encrypted ones), Info dictionary access may fail silently—always verify permissions/passwords before querying metadata.

# pagesVariant

# `PdfDocument::pagesVariant()`

---

## Overview

The `pagesVariant()` method returns a Qt-friendly list of all pages in the PDF document. Internally, each `PdfPage` object is wrapped into a `QVariant` so that it can be easily consumed by Qt’s meta‑object system (for example, in QML or other dynamic contexts).

---

## Signature

```cpp
QVariantList pagesVariant() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No input parameters. |

---

## Returns

| Return Type    | Description                                                                                   |
|----------------|-----------------------------------------------------------------------------------------------|
| `QVariantList` | A list of `QVariant` objects, each encapsulating a `PdfPage`. The list size is equal to the document’s page count. |

---

## Exceptions / Errors

- This method itself does **not** throw C++ exceptions.
- If the document is not loaded or invalid (e.g. `PdfDocument::isValid()` returns `false`), the returned list will be empty.
- **Note**: Make sure you have successfully loaded or validated the document before calling this method to avoid returning an empty list.

---

## Examples

### Example 1: Iterate Through All Pages in C++

```cpp
#include <QVariantList>
#include <QDebug>
#include "PdfDocument.h"
#include "PdfPage.h"

int main()
{
    PdfDocument pdf;
    if (!pdf.load("report.pdf")) {
        qWarning() << "Failed to load report.pdf";
        return -1;
    }

    QVariantList variants = pdf.pagesVariant();
    for (const QVariant& var : variants) {
        // Extract PdfPage from QVariant
        PdfPage page = var.value<PdfPage>();
        qDebug() << "Processing page:" << page.pageNumber();
        // ... do something with page ...
    }

    return 0;
}
```

### Example 2: Exposing Pages to QML

```cpp
// C++ side: register types and expose the list
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QQmlContext>
#include "PdfDocument.h"

int main(int argc, char **argv)
{
    QGuiApplication app(argc, argv);
    PdfDocument pdf;
    if (!pdf.load("manual.pdf")) {
        qFatal("Cannot load manual.pdf");
    }

    QQmlApplicationEngine engine;
    engine.rootContext()->setContextProperty("pageModel", QVariant::fromValue(pdf.pagesVariant()));
    engine.load(QUrl(QStringLiteral("qrc:/main.qml")));

    return app.exec();
}
```

```qml
// QML side: display page count in a ListView
import QtQuick 2.15
import QtQuick.Controls 2.15

ListView {
    width: 400; height: 600
    model: pageModel
    delegate: Text {
        text: "Page " + modelData.pageNumber
    }
}
```

---

## Notes

- **Meta‑type Registration**  
  - Ensure `PdfPage` is registered with Qt’s meta‑object system:
    ```cpp
    Q_DECLARE_METATYPE(PdfPage)
    qRegisterMetaType<PdfPage>("PdfPage");
    ```
- **Performance**  
  - The method reserves space for all pages (`l.reserve(pageCount())`), leading to **O(n)** time and **O(n)** extra memory, where *n* is the number of pages.
- **Underlying Data**  
  - Iterates over the internal `d->m_pages` container and converts each `PdfPage` to `QVariant` via `QVariant::fromValue()`.
- **Thread Safety**  
  - Poppler-based PDF access is generally **not** thread-safe. All calls—including `pagesVariant()`—should occur on the same thread that loaded the document.
- **Constness**  
  - Marked `const`, guaranteeing it does not modify the observable state of the `PdfDocument` object.
- **Dependencies**  
  - Requires QtCore (`QVariantList`, `QVariant`) and the Poppler‑based `PdfPage`/`PdfDocument` implementation.

---

## See Also

- `PdfDocument::pageCount()`
- `PdfDocument::page(int index)`
- `PdfDocument::isValid()`
- `QVariantList` and `QVariant::fromValue()` in Qt Documentation

# fromData

```markdown
# `PdfDocument::fromData`

## Overview
Creates a `PdfDocument` instance from raw PDF bytes. This static factory method initializes Poppler global parameters, wraps the provided data in a `MemStream`, and constructs the underlying Poppler `PDFDoc`. On success, it populates the document’s page metadata cache so that consumer code can immediately inspect and render individual pages without redundant initialization. Invalid or corrupted PDF data is detected via Poppler’s `isOk()` check, in which case the method logs an error and returns `nullptr`.

## Parameters

| Name     | Type                     | Description |
|----------|--------------------------|-------------|
| `data`   | `const QByteArray &`     | Raw PDF data. The bytes must represent a valid PDF stream. The method stores a copy internally and passes a pointer to the Poppler stream. |
| `parent` | `QObject *` (optional)   | QObject parent for the newly created `PdfDocument`. Ownership semantics follow Qt’s parent/child mechanism; pass `nullptr` if there is no QObject-based parent. |

## Returns
- **Type:** `PdfDocument *`
- **Description:** Pointer to a newly created `PdfDocument` that owns the Poppler document and page metadata. Responsibility for deletion is transferred to the caller. Returns `nullptr` if the input data does not represent a valid PDF.

## Exceptions / Errors
- The method does not throw C++ exceptions. Instead, it:
  - Logs a warning via `qCWarning(Log)` if Poppler reports the PDF is invalid.
  - Returns `nullptr` when `popplerDoc->isOk()` fails (i.e., the data could not be parsed as a valid PDF).
- It is the caller’s responsibility to check for `nullptr` before using the returned pointer.

## Examples

### Example 1: Loading from QByteArray in a document viewer
```cpp
QByteArray pdfData = ...; // PDF data loaded from network or disk
PdfDocument *document = PdfDocument::fromData(pdfData, mainWindow);
if (!document) {
    qWarning() << "Failed to open PDF document";
    return;
}
// Use document to populate UI, render pages, etc.
// document will be deleted automatically if parent is set,
// otherwise delete it when no longer needed.
```

### Example 2: Passing data received over a network connection
```cpp
void handleDownloadFinished(const QByteArray &downloadedBytes) {
    PdfDocument *doc = PdfDocument::fromData(downloadedBytes, nullptr);
    if (!doc) {
        qWarning() << "Received corrupted PDF from server";
        return;
    }

    // Access metadata
    int pageCount = doc->pageCount();
    qDebug() << "Downloaded PDF has" << pageCount << "pages";

    // Remember to delete the document if no parent was provided
    delete doc;
}
```

## Notes
- The method constructs a `MemStream` over a copy of the provided `QByteArray`. `PDFDoc` assumes ownership of the stream, which means the data must remain valid for the lifetime of the Poppler document. This implementation keeps the QByteArray alive by storing it in `doc->d->m_pdfData`.
- All pages are initialized lazily but registered in `doc->d->m_pages` with their zero-based indices and back-pointers to the owning document. This enables efficient access later.
- Before returning, the Poppler `PDFDoc` is moved into the document’s private implementation (`doc->d->m_popplerDoc`), ensuring transfer of ownership. The method then releases the `unique_ptr` to hand the raw `PdfDocument*` to the caller.
- Logging relies on `qCWarning(Log)` and `popplerDoc->getErrorCode()` to aid debugging of invalid PDF sources.

# maybePdf

```markdown
# `PdfDocument::maybePdf`

---

## Overview

The `maybePdf` method provides a quick heuristic to determine whether a given block of raw data likely represents a PDF document. It does this by checking for the standard PDF header signature (`%PDF`) at the very beginning of the byte stream.

---

## Declaration

```cpp
bool PdfDocument::maybePdf(const QByteArray &data);
```

---

## Parameters

| Name | Type            | Description                                                           |
| ---- | --------------- | --------------------------------------------------------------------- |
| data | `QByteArray`    | The raw data buffer to be inspected. Typically, this will contain the first bytes of a file or network payload. |

---

## Returns

| Type  | Description                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------- |
| bool  | Returns `true` if the provided `data` begins with the PDF magic header sequence `%PDF`. Returns `false` otherwise. |

---

## Exceptions / Errors

- **None**  
  This function does not throw any exceptions and does not modify its input. It simply performs a prefix check on the byte array.

---

## Examples

### Example 1: Checking a File on Disk

```cpp
#include <QFile>
#include <QByteArray>
#include <QDebug>

// ...

QFile file("example.pdf");
if (!file.open(QIODevice::ReadOnly)) {
    qWarning() << "Failed to open file for reading.";
    return;
}

// Read just the first few bytes (e.g. 5 bytes to cover "%PDF-")
QByteArray header = file.read(5);

PdfDocument pdfDoc;
if (pdfDoc.maybePdf(header)) {
    qDebug() << "This file looks like a PDF.";
} else {
    qDebug() << "This file is NOT a PDF.";
}

file.close();
```

### Example 2: Inspecting Network Payload

```cpp
#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QByteArray>
#include <QDebug>

// ...

QNetworkAccessManager* manager = new QNetworkAccessManager(this);
connect(manager, &QNetworkAccessManager::finished, this,
        [&](QNetworkReply* reply) {
            QByteArray data = reply->read(4);  // Only need the first 4 bytes

            PdfDocument pdfDoc;
            if (pdfDoc.maybePdf(data)) {
                qDebug() << "Remote payload is a PDF document.";
            } else {
                qDebug() << "Remote payload is not a PDF.";
            }
            reply->deleteLater();
        });

// Issue a request
manager->get(QNetworkRequest(QUrl("https://example.com/document.pdf")));
```

---

## Notes

- **Signature Length**: The PDF file signature is at least four characters long (`%PDF`). This method only checks that prefix. It does not validate the entire structure of the PDF.
- **Performance**: Very lightweight—only examines the first few bytes. Suitable for quick filtering of file types without incurring the cost of full file parsing.
- **False Positives/Negatives**:  
  - **False Positive**: Very unlikely, unless some non-PDF content deliberately starts with `%PDF`.  
  - **False Negative**: If fewer than four bytes are available in `data`, `startsWith("%PDF")` will return `false`.
- **Thread Safety**: This method does not modify shared state and can be called concurrently from multiple threads, provided the same `PdfDocument` instance is not being modified elsewhere.
- **Dependencies**: Requires QtCore module (`<QByteArray>`).

---

*End of documentation.*  
```