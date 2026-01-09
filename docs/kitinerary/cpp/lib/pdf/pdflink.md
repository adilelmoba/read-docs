# PdfLink

# `PdfLink` Constructor

---

## Overview

The `PdfLink` constructor initializes a new instance of the `PdfLink` class, which represents a hyperlink (an interactive link annotation) within a PDF document. Internally, it uses the PIMPL (Pointer to IMPLementation) idiom to hide implementation details in `PdfLinkPrivate`. This approach keeps the public API clean and allows the implementation to change without impacting client code.

---

## Signature

```cpp
PdfLink::PdfLink();
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

This is a constructor; it does not return a value.

---

## Exceptions / Errors

| Exception Type       | Condition                                                           |
|----------------------|----------------------------------------------------------------------|
| `std::bad_alloc`     | Thrown if memory allocation for the internal `PdfLinkPrivate` fails. |

> **Note:** Depending on your platform or custom memory allocators, other low‑level allocation errors may be propagated.

---

## Examples

### Example 1: Creating a Default Link

```cpp
#include "PdfLink.h"

int main() {
    // Construct a default PdfLink object
    PdfLink link;

    // At this point, link.d points to a freshly allocated PdfLinkPrivate instance.
    return 0;
}
```

### Example 2: Using `PdfLink` in a PDF-Composition Workflow

```cpp
#include "PdfDocument.h"
#include "PdfPage.h"
#include "PdfLink.h"

int main() {
    // 1. Create a new PDF document and add a page
    PdfDocument doc;
    PdfPage& page = doc.addPage();

    // 2. Instantiate a link annotation on that page
    PdfLink link;                        // Default construction
    link.setRectangle({100, 100, 200, 120});   // Set the clickable area
    link.setDestination("chapter2");     // Link target within the document
    
    // 3. Add the link to the page
    page.addAnnotation(link);

    // 4. Save the PDF
    doc.save("output.pdf");

    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  The line `: d(new PdfLinkPrivate)` allocates a private implementation object and stores it in the `d` pointer (commonly named “d-pointer”). All real data members and implementation details live in `PdfLinkPrivate`, which is invisible to users of the public API.
  
- **Ownership & Lifetime**  
  The `PdfLink` object owns the `PdfLinkPrivate` instance. When the `PdfLink` destructor runs, it must delete `d` to avoid memory leaks. Ensure that copying or moving `PdfLink` objects properly handles deep vs. shallow copying of the private data pointer (depending on whether copy/move constructors are defined).

- **Thread Safety**  
  Unless explicitly documented otherwise, `PdfLink` instances are **not** guaranteed to be thread-safe. If you need to manipulate link annotations from multiple threads, you must provide your own synchronization.

- **Error Handling**  
  The only anticipated exception in this constructor is `std::bad_alloc` due to the `new` operation. All other failures (e.g., invalid rectangle or destination) should be detected later when setting properties on the link, typically via setter methods that perform parameter validation.

---

*End of `PdfLink` constructor documentation.*

# PdfLink

# `PdfLink` Constructor

Creates a new PDF hyperlink object that, when added to a PDF page, renders a clickable region linking to an external URI (e.g., web page, email address, etc.).

---

## Overview

The `PdfLink` constructor initializes a hyperlink with a target URL and a rectangular region on the PDF page where the link will be active. Internally, it employs the PIMPL (Pointer to Implementation) pattern to hide private data and maintain binary compatibility.

---

## Syntax

```cpp
PdfLink::PdfLink(const QString& url, const QRectF& area);
```

---

## Parameters

| Name   | Type      | Description                                                                                                                   |
| ------ | --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `url`  | `QString` | The destination URI of the link. Supported schemes include `http`, `https`, `ftp`, `mailto`, etc.                             |
| `area` | `QRectF`  | The clickable region on the PDF page, expressed in user-space coordinates (origin at bottom-left). Specify `(x, y, width, height)`. |

---

## Returns

This is a constructor; it does **not** return a value.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if memory allocation for the internal `PdfLinkPrivate` data fails.
- **Invalid URL**  
  No URL syntax validation is performed. Passing a malformed URI yields undefined link‑activation behavior at runtime.
- **Zero or negative area dimensions**  
  If `area.width()` or `area.height()` ≤ 0, the link region may be invisible or non‑interactive.

---

## Examples

### Example 1: Adding a Web Link to a PDF Page

```cpp
#include "PdfPage.h"
#include "PdfLink.h"

void addWebLink(PdfPage* page) {
    // Define a rectangular area at (50, 700) with width=200 and height=20
    QRectF linkArea(50.0, 700.0, 200.0, 20.0);

    // Create a hyperlink to an external website
    PdfLink webLink("https://www.openai.com", linkArea);

    // Attach the link to the page
    page->addLink(webLink);
}
```

### Example 2: Creating an Email Link in a PDF

```cpp
#include "PdfPage.h"
#include "PdfLink.h"

void addEmailLink(PdfPage* page) {
    // Define the clickable area for the email link
    QRectF emailLinkArea(100.0, 650.0, 150.0, 15.0);

    // Use the mailto: scheme for email addresses
    PdfLink emailLink("mailto:support@example.com", emailLinkArea);

    // Insert the email hyperlink into the page
    page->addLink(emailLink);
}
```

---

## Notes

- **Coordinate System**  
  PDF user-space coordinates originate at the **bottom-left** corner of the page. Convert from other frameworks’ top-left origins if needed.
- **PIMPL Idiom**  
  The implementation details are hidden in `PdfLinkPrivate`, preserving a stable ABI even if internals change.
- **Advanced Link Types**  
  For internal navigation or file attachments, see related classes such as `PdfInternalLink` or `PdfFileAttachmentLink`.
- **Link Activation**  
  Actual behavior depends on the PDF viewer’s support for the specified URI scheme and the validity of the target resource.

---

*End of Documentation for `PdfLink` Constructor*

# PdfLink

# PdfLink Copy Constructor (`PdfLink::PdfLink(const PdfLink& other) = default;`)

---

## Overview

The copy constructor for the **PdfLink** class creates a new `PdfLink` object by performing a member‑wise copy of an existing instance. It is explicitly **defaulted**, ensuring that all built‑in and user‑defined members of the class are copied exactly as they appear in the source object. This constructor is useful whenever you need to duplicate a hyperlink annotation in a PDF document without altering the original.

---

## Declaration

```cpp
PdfLink::PdfLink(const PdfLink& other) = default;
```

---

## Parameters

| Name   | Type                | Description                                       |
| ------ | ------------------- | ------------------------------------------------- |
| other  | `const PdfLink&`    | The existing `PdfLink` instance to copy from.     |

---

## Return Value

This is a constructor. It does **not** return a value in the conventional sense; instead, it initializes a new `PdfLink` object that is a member-wise copy of `other`.

---

## Exceptions / Error Handling

- **Exception Safety**:  
  - The defaulted copy constructor does **not** throw exceptions on its own (it has a `noexcept`‑like behavior if **all** member copy constructors are themselves `noexcept`).  
  - If any member’s copy constructor can throw (for example, a `std::string` or `std::vector` allocating memory), those exceptions will propagate out of this constructor.

---

## Usage Examples

### Example 1: Simple Copy

```cpp
#include "PdfLink.hpp"

int main() {
    // Assume `firstLink` is a valid PdfLink pointing to page 5, rectangle [100,100,200,150]:
    PdfLink firstLink = PdfLink::MakeInternal(5, {100, 100, 200, 150});

    // Use the default copy constructor to create a second link with identical settings:
    PdfLink secondLink(firstLink);

    // Both links now point to the same destination and have the same appearance settings.
    return 0;
}
```

### Example 2: Passing and Returning PdfLink

```cpp
#include "PdfLink.hpp"

// Function that transforms a link (e.g., offsetting its rectangle) and returns a copy
PdfLink TranslateLink(const PdfLink& original, double dx, double dy) {
    PdfLink copyLink(original);  // Invokes the default copy constructor
    auto rect = copyLink.GetRectangle();
    rect.x1 += dx; rect.y1 += dy;
    rect.x2 += dx; rect.y2 += dy;
    copyLink.SetRectangle(rect);
    return copyLink;            // Copy elision / move optimization may apply here
}

int main() {
    PdfLink linkA = PdfLink::MakeInternal(2, {50, 50, 150, 100});
    PdfLink linkB = TranslateLink(linkA, 10, 20);

    // linkA remains unchanged; linkB is an offset copy.
    return 0;
}
```

---

## Notes

- **Member‑Wise (Shallow) Copy**  
  Since this constructor is defaulted, each data member of `PdfLink` is copied in turn. If `PdfLink` holds smart pointers (e.g., `std::shared_ptr`) or references to underlying PDF document structures, those pointers/references are copied, **not** deep‑cloned.
  
- **Performance**  
  - Typical complexity is **O(1)** for pointer/reference members or **O(n)** for container/string members whose copy constructors allocate and copy elements.
  - In many cases, modern compilers will perform [copy elision](https://en.cppreference.com/w/cpp/language/copy_elision) or utilize the move constructor when returning by value.

- **When to Override**  
  If `PdfLink` acquires resources that require deep copy semantics (e.g., unique raw pointers or handles that cannot be shared), you must provide a custom implementation instead of the defaulted one.

- **Rule of Zero / Five**  
  By explicitly defaulting the copy constructor and relying on compiler‑generated special members, `PdfLink` adheres to the **Rule of Zero** (no manual memory management in user code). If you later define a custom destructor, move constructor, or copy assignment operator, review your special‑member definitions to maintain consistency and exception safety.

---

*End of `PdfLink::PdfLink(const PdfLink&)` documentation.*

# url

```markdown
# `PdfLink::url() const`

Retrieves the web (or file) URL associated with this PDF link object.

---

## Overview

The `url()` member function of the `PdfLink` class returns the URL that this link object points to. It is a simple, read‑only accessor (getter) for the internally stored URL string. Call this function when you need to inspect, validate, or navigate to the target address of a PDF link.

---

## Parameters

This method does not take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type     | Description                                              |
|----------|----------------------------------------------------------|
| `QString`| The URL associated with this `PdfLink`.                   |

- If no URL was set on this link, an empty `QString` (`""`) is returned.

---

## Exceptions / Error Handling

This function is guaranteed not to throw exceptions. It simply returns a copy of the internally stored `QString`.

---

## Examples

### Example 1: Retrieve and print the link URL

```cpp
#include <QDebug>
#include <QString>
#include "PdfLink.h"   // Adjust include path as needed

void printLinkUrl(const PdfLink &link) {
    QString linkUrl = link.url();
    if (linkUrl.isEmpty()) {
        qDebug() << "This link has no URL.";
    } else {
        qDebug() << "Link URL:" << linkUrl;
    }
}
```

### Example 2: Open the link in the default web browser

```cpp
#include <QDesktopServices>
#include <QUrl>
#include "PdfLink.h"

void openLinkInBrowser(const PdfLink &link) {
    QString rawUrl = link.url();
    if (!rawUrl.isEmpty()) {
        // Convert the raw string into a QUrl and launch it
        QUrl qurl = QUrl::fromUserInput(rawUrl);
        if (qurl.isValid()) {
            QDesktopServices::openUrl(qurl);
        } else {
            qWarning() << "Invalid URL:" << rawUrl;
        }
    } else {
        qWarning() << "Cannot open an empty URL.";
    }
}
```

---

## Notes

- **Const-correctness**: This method is marked `const`, so it does not modify the state of the `PdfLink` object.
- **Internal implementation**: Under the hood, this getter simply returns the private `d->url` member (using the Qt “d‑pointer” pattern). Consumers should not rely on any direct pointer dereferencing.
- **Thread safety**: Calling this function on a shared `PdfLink` instance from multiple threads for read-only purposes is safe as long as no other thread is concurrently modifying the same object.
- **URL format**: The returned `QString` may represent absolute or relative URIs. It is the caller’s responsibility to validate or normalize it (e.g., via `QUrl::fromUserInput()` or `QUrl::fromEncoded()`).

---

```cpp
// Implementation reference (for maintainers):
QString PdfLink::url() const
{
    return d->url;
}
```
```

# area

# `PdfLink::area`

Retrieves the clickable region of a PDF link as a rectangle in page‑coordinate space.

---

## Overview

The `area()` function returns the axis‑aligned bounding box that defines the clickable region of this PDF link. This rectangle is expressed in the coordinate system of the PDF page (typically with origin in the bottom-left corner, depending on the PDF library’s conventions). You can use this rectangle for hit‑testing, rendering link outlines, or computing layout adjustments in a viewer.

---

## Syntax

```cpp
QRectF PdfLink::area() const;
```

---

## Parameters

This method takes no parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | — |

---

## Returns

| Type   | Description |
|--------|-------------|
| `QRectF` | The bounding rectangle of the link in page coordinates. If the link has no defined region, the returned rectangle’s width and height will both be zero (i.e., it will be an “empty” rectangle). |

---

## Exceptions / Errors

- This function is guaranteed not to throw any C++ exceptions.
- If the link object has not been properly initialized or parsed (e.g., an invalid PDF structure), an empty `QRectF` will be returned. No explicit error is generated.

---

## Examples

### Example 1: Basic retrieval and validity check

```cpp
#include <QRectF>
#include <QDebug>
#include "PdfLink.h"

// Assume `link` is a valid PdfLink instance obtained from a PDF page.
PdfLink link = page.linkAtIndex(0);
QRectF linkRect = link.area();

if (!linkRect.isEmpty()) {
    qDebug() << "Link rectangle:" << linkRect;
} else {
    qDebug() << "No area defined for this link.";
}
```

### Example 2: Drawing link outlines in a custom widget

```cpp
#include <QPainter>
#include "PdfLink.h"
#include "PdfPageView.h"

void PdfPageView::paintEvent(QPaintEvent* event) {
    QPainter painter(this);
    // Render the PDF page first (omitted for brevity)
    // ...

    // Overlay all link areas with a semi‑transparent rectangle.
    for (const PdfLink& link : pdfPage().links()) {
        QRectF r = link.area();
        if (!r.isEmpty()) {
            painter.setBrush(QColor(0, 128, 255, 50));  // semi‑transparent blue
            painter.setPen(QPen(QColor(0, 128, 255), 1));
            // Map page coordinates to widget coordinates if needed:
            QRectF widgetRect = pageToWidget(r);
            painter.drawRect(widgetRect);
        }
    }
}
```

---

## Notes

- **Coordinate system**: The returned `QRectF` is in the PDF page’s native coordinate system. You may need to transform it (e.g., with a matrix) to widget or device coordinates for rendering.
- **Immutable**: This method is `const`‑qualified and does not modify the internal state of the `PdfLink` object.
- **Underlying storage**: Internally, the link area is stored in a private data structure (`d->area`). This implementation detail may change, but the public API guarantees this constant‑time access.
- **Empty rectangles**: If the PDF link was not parsed correctly or has no explicit area (rare in well‑formed PDFs), you will receive an empty `QRectF` (i.e., `width() == 0` and `height() == 0`).
- **Threading**: Calling this function concurrently on the same `PdfLink` instance is safe, provided no other thread is mutating the underlying document or its private data.

# toRatio

```markdown
# `toRatio`

Normalize a value within a numeric range to a ratio between 0.0 and 1.0.

---

## Overview

The `toRatio` function computes the relative position (ratio) of a given `value` within the interval defined by `low` (the lower bound) and `high` (the upper bound). The result is a floating‑point number representing how far `value` is between `low` (0.0) and `high` (1.0). This is commonly used for data normalization, interpolation, progress bars, and any scenario where you need to map a value linearly into the [0,1] domain.

---

## Function Signature

```cpp
static double toRatio(double low,
                      double high,
                      double value);
```

---

## Parameters

| Name   | Type    | Description                                                                                                           |
| ------ | ------- | --------------------------------------------------------------------------------------------------------------------- |
| `low`  | `double`| The minimum (lower) bound of the range.                                                                               |
| `high` | `double`| The maximum (upper) bound of the range.                                                                               |
| `value`| `double`| The input value to be normalized. Can be inside or outside the `[low, high]` interval.                                 |

---

## Returns

**Type:** `double`

A floating‑point ratio computed as:

```
ratio = (value - low) / (high - low)
```

- Returns `0.0` if `value == low`.
- Returns `1.0` if `value == high`.
- Returns values `< 0.0` or `> 1.0` if `value` lies outside the `[low, high]` interval.
- Returns a special value (`±∞` or `NaN`) if `high == low` (division by zero).

---

## Exceptions / Errors

This function does **not** throw C++ exceptions by itself, but you should be aware of:

- **Division by zero**: If `high == low`, the denominator becomes zero and the result is undefined (in practice you will get `±∞` or `NaN`).
- **Floating‑point precision**: Very large or very small ranges can introduce rounding errors.

**Recommendation:** Validate that `high != low` before calling, or handle the special-case yourself (e.g., clamp the result or assert).

---

## Examples

### Example 1: Simple percentage normalization

Normalize a temperature value (°C) into the [0,1] range for shader input:

```cpp
#include <iostream>

static double toRatio(double low, double high, double value)
{
    return (value - low) / (high - low);
}

int main()
{
    double tempMin = -40.0;
    double tempMax = 60.0;
    double currentTemp = 20.0;

    double normalized = toRatio(tempMin, tempMax, currentTemp);
    std::cout << "Normalized temperature: " << normalized << std::endl;
    // Output: Normalized temperature: 0.6
    return 0;
}
```

### Example 2: Mapping a slider value

Map a GUI slider position (range 0–255) to an opacity value (0.0–1.0):

```cpp
#include <iostream>

static double toRatio(double low, double high, double value)
{
    return (value - low) / (high - low);
}

int main()
{
    int sliderPos = 128;            // halfway on a 0–255 slider
    double opacity = toRatio(0.0, 255.0, static_cast<double>(sliderPos));
    std::cout << "Opacity: " << opacity << std::endl;
    // Output: Opacity: 0.501961
    return 0;
}
```

### Example 3: Handling out‑of‑range and zero‑width range

```cpp
#include <cassert>
#include <iostream>

static double toRatio(double low, double high, double value)
{
    assert(high != low && "Range must not be zero-width");
    return (value - low) / (high - low);
}

int main()
{
    // Clamping out‑of‑range values
    double clippedValue = std::clamp(toRatio(0.0, 100.0, 150.0), 0.0, 1.0);
    std::cout << "Clamped ratio: " << clippedValue << std::endl; // 1.0

    // Handling zero-width range safely
    double x = 5.0, y = 5.0, z = 7.0;
    if (y == x) {
        std::cout << "Zero‑width range; cannot normalize." << std::endl;
    } else {
        std::cout << toRatio(x, y, z) << std::endl;
    }

    return 0;
}
```

---

## Notes

- **No clamping**: This function does **not** clamp the result to [0,1]. If you require a bounded output, apply `std::clamp(ratio, 0.0, 1.0)` afterwards.
- **Precision**: Floating‑point division may introduce small errors; consider `long double` if extended precision is critical.
- **Thread safety**: The function is stateless and therefore thread‑safe.
- **Performance**: A single subtraction and division—very cheap in most numeric workloads.
- **Use cases**: Normalizing sensor readings, driving UI animations, interpolation factors for graphics and physics.

---

&mdash; End of Documentation &mdash;
```

# convertToPageRect

```markdown
# `PdfLink::convertToPageRect`

## Overview

Transforms the internal link area coordinates (`d->area`) from absolute page-space values into normalized ratios relative to the provided `PDFRectangle`. Each side of the area (left/right/top/bottom) is mapped into the `[0.0, 1.0]` interval by computing its position between the corresponding edges of `pageRect`. This ensures the link region is expressed in page-normalized coordinates, which is useful when persisting or transferring link metadata that must scale with different page sizes.

## Parameters

| Name       | Type                     | Description |
|------------|--------------------------|-------------|
| `pageRect` | `const PDFRectangle *`   | Pointer to the rectangle that defines the page boundaries (`x1`, `x2`, `y1`, `y2`). The supplied rectangle provides the reference range used when normalizing the link area coordinates. The pointer is expected to be valid for the duration of the method call (no ownership is transferred). |

## Returns

**Type:** `void`

This method does not return a value. Instead, it updates `d->area` in-place so each edge becomes the ratio of its position relative to the matching edge of `pageRect`.

## Exceptions / Errors

- There are **no exceptions thrown** directly by this method.
- **Division by zero risk**: `toRatio` divides by `(high - low)`. If the provided `PDFRectangle` has zero width (`x1 == x2`) or zero height (`y1 == y2`), the normalized value becomes undefined (`±∞` or `NaN`). Callers should ensure the rectangle represents a valid area before invoking `convertToPageRect`.
- **Out-of-range inputs**: Coordinates in `d->area` outside the `[x1,x2]` or `[y1,y2]` ranges will yield normalized values below `0.0` or above `1.0`. This is intentional and reflects their relative positioning beyond the page boundaries.

## Examples

### Example 1: Normalizing a link on a standard page

```cpp
PDFRectangle page{0.0, 612.0, 0.0, 792.0}; // A standard 8.5"x11" PDF page in points
PdfLink myLink;
myLink.d->area.setLeft(100.0);
myLink.d->area.setRight(200.0);
myLink.d->area.setTop(700.0);
myLink.d->area.setBottom(650.0);

myLink.convertToPageRect(&page);
// Now myLink.d->area values are in the [0.0, 1.0] range relative to the page dimensions.
```

### Example 2: Preparing link data for PDF serialization

```cpp
void serializeLink(const PdfLink &link, const PDFRectangle &page)
{
    PdfLink normalizedLink = link; // copy to avoid mutating original
    normalizedLink.convertToPageRect(&page);
    // Store normalizedLink.d->area values (0.0–1.0) in metadata so resizing the page will scale the link correctly.
}
```

## Notes

- Internally, each call to `toRatio` performs `(value - low) / (high - low)` where `low`/`high` correspond to the page bounds supplied through `pageRect`. As such, the method is dependent on proper bounds ordering (`x1 < x2`, `y1 < y2`); otherwise, ratios may be inverted.
- No clamping is performed; caller must clamp normalized coordinates to `[0.0, 1.0]` if they must stay within the visible page.
- Because the method mutates `d->area`, callers should ensure they operate on a mutable `PdfLink` object (not `const`).
- This routine is frequently used before exporting link metadata to formats that expect resolutions-independent coordinates (e.g., HTML annotations or serialized JSON).
```