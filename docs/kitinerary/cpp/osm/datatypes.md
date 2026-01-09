# addNode

# `DataSet::addNode`

---

## Overview

The `addNode` method inserts a `Node` into a `DataSet`’s internal collection of nodes while maintaining ascending order by `Node::id`. If a node with the same `id` already exists, the new node is discarded. This function takes ownership of the supplied node (via move semantics) to minimize copies.

---

## Declaration

```cpp
// Inserts a new node into the dataset if its id is not already present.
// The internal container 'nodes' is kept sorted by ascending id.
void DataSet::addNode(Node&& node);
```

---

## Parameters

| Name  | Type     | Description                                                                 |
|:------|:---------|:----------------------------------------------------------------------------|
| `node` | `Node&&` | An rvalue reference to the `Node` to insert. The node will be moved into the dataset if its `id` is unique. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. On duplicate `id`, it simply returns without modifying the dataset.

---

## Exceptions / Error Conditions

| Exception Type      | Condition                                                                                       |
|---------------------|-------------------------------------------------------------------------------------------------|
| `std::bad_alloc`    | Thrown if internal memory allocation fails during `std::vector::insert`.                        |
| Any thrown by:      | • `Node`’s move constructor or move assignment operator<br>• `Node` comparison (`operator<`)     |

> **Note:** If a node with the same `id` already exists, the method returns silently without throwing.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>
#include "DataSet.h"

int main() {
    DataSet ds;

    // Insert three nodes with unique ids
    ds.addNode(Node{"Alpha", 1});
    ds.addNode(Node{"Gamma", 3});
    ds.addNode(Node{"Beta", 2});

    // Attempt to insert a duplicate id (id = 2). This will be ignored.
    ds.addNode(Node{"BetaDuplicate", 2});

    // Print all stored nodes in ascending id order: 1 → 2 → 3
    for (const auto& n : ds.getNodes()) {
        std::cout << "Node id=" << n.id
                  << ", name=\"" << n.name << "\"\n";
    }
    return 0;
}
```

### Example 2: Moving nodes from a temporary collection

```cpp
#include <vector>
#include "DataSet.h"

void ingestNodes(DataSet& ds, std::vector<Node>& buffer) {
    for (auto& n : buffer) {
        // Move each node into the dataset (avoids copies).
        ds.addNode(std::move(n));
    }
    // 'buffer' elements are now in a moved-from state and should not be reused.
}

int main() {
    DataSet ds;
    std::vector<Node> bufferedNodes = {
        Node{"NodeX", 10},
        Node{"NodeY", 5}
    };

    ingestNodes(ds, bufferedNodes);

    // ds.getNodes() is now sorted by id: (5 → "NodeY"), (10 → "NodeX")
    return 0;
}
```

---

## Notes

- **Sorted container**: Internally, `nodes` is assumed to be a `std::vector<Node>` (or similar) sorted by ascending `Node::id`.
- **Search & insertion**:
  1. Uses `std::lower_bound` (O(log n)) to locate the correct insertion position.
  2. Checks for duplicates by comparing `(*it).id` to `node.id`.
  3. If no duplicate is found, calls `nodes.insert(it, std::move(node))` (amortized O(n)).
- **Duplicate handling**: Current implementation silently discards nodes whose `id` already exists.  
  _Future enhancement:_ You may choose to merge payloads or update existing nodes instead of dropping them.
- **Thread-safety**: Not inherently thread‑safe. Synchronize externally if concurrent inserts or reads are expected.
- **Exception safety**: Strong guarantee for duplicate case (no change, no throw). In insertion case, may throw (e.g., `std::bad_alloc`), leaving the container in a valid state.

# addWay

### `addWay`

#### Overview
`addWay` inserts a `Way` object into the dataset’s sorted collection of ways. It maintains the container in ascending order by `Way` identifier and prevents duplicate entries by checking whether a way with the same `id` already exists before inserting.

#### Parameters

| Name | Type | Description |
|------|------|-------------|
| `way` | `Way&&` | An rvalue reference to the `Way` instance to add. Ownership of the `Way` is transferred into the dataset if it is inserted. |

#### Returns
- `void` – This function does not return a value.

#### Exceptions / Errors
- This function itself does not throw exceptions explicitly. However, inserting or moving the `Way` into the internal container could potentially throw if the `Way`’s move constructor or the container’s allocator throws (e.g., `std::bad_alloc` if memory allocation fails). These exceptions propagate to the caller.

#### Examples

```cpp
DataSet dataset;
Way highway{42, {/* nodes, tags, etc. */}};
dataset.addWay(std::move(highway)); // Inserts the way if ID 42 is not already present
```

```cpp
DataSet dataset;
// Suppose we build or load ways from another source
Way firstWay{1, {...}};
Way secondWay{2, {...}};
dataset.addWay(std::move(firstWay));
dataset.addWay(std::move(secondWay)); // Maintains sorted order and prevents duplicates
```

#### Notes
- The method uses `std::lower_bound` to find the correct insertion point based on the current ordering of `ways`, minimizing the search cost in a sorted sequence.
- Comparison relies on whatever `operator<` is defined for `Way`; typically, this compares `id` values.
- If a `Way` with the same `id` is already present, the function returns immediately without modifying the container, ensuring uniqueness of `Way` identifiers.
- `std::move` is used when inserting so that the contents of the provided `Way` are efficiently transferred into the dataset without unnecessary copying.

# addRelation

# `DataSet::addRelation`

## Overview
The `addRelation` method inserts a new `Relation` object into the `DataSet`’s internal collection of relations, maintaining the collection in ascending order by `id`. If a relation with the same `id` already exists, the method silently skips insertion (preventing duplicates).

---

## Parameters

| Name      | Type              | Description                                                                                 |
|-----------|-------------------|---------------------------------------------------------------------------------------------|
| `rel`     | `Relation &&`     | An rvalue reference to the `Relation` to be added. The method will move this object, avoiding an extra copy. |

---

## Returns

```cpp
void
```
This function does not return a value. It either inserts the relation (by move) or does nothing if a duplicate `id` is detected.

---

## Exceptions / Errors

| Exception Type         | Condition                                                                                              |
|------------------------|--------------------------------------------------------------------------------------------------------|
| `std::bad_alloc`       | Thrown by `std::vector::insert` if memory allocation for the new element fails.                        |
| `std::length_error`    | May be thrown by `std::vector::insert` if the resulting size would exceed `vector::max_size()`.        |
| —                      | **Precondition:** The `relations` container **must** remain sorted by `Relation::id`.                  |

---

## Examples

### Example 1: Basic Insertion
```cpp
#include "DataSet.hpp"
#include "Relation.hpp"

int main() {
    DataSet ds;

    // Construct a Relation with id = 10
    Relation r1{10, /* other members */};

    // Insert r1 into ds
    ds.addRelation(std::move(r1));

    // Attempt to insert another Relation with the same id (10)
    Relation r1Duplicate{10, /* other members */};
    ds.addRelation(std::move(r1Duplicate));  // This will be ignored (no duplicate)

    return 0;
}
```

### Example 2: Insertion of Multiple Relations
```cpp
#include "DataSet.hpp"
#include "Relation.hpp"

int main() {
    DataSet ds;

    Relation rA{2, /* … */};
    Relation rB{5, /* … */};
    Relation rC{3, /* … */};

    // Insert in arbitrary order; internal vector remains sorted by id: [2, 3, 5]
    ds.addRelation(std::move(rB));
    ds.addRelation(std::move(rA));
    ds.addRelation(std::move(rC));

    // Iterate and print relation IDs to verify sorted order
    for (const auto &rel : ds.getRelations()) {
        std::cout << rel.id << " ";
    }
    // Output: 2 3 5

    return 0;
}
```

---

## Notes

- **Sorted Insertion**  
  Uses `std::lower_bound` on the `relations` vector to find the correct insertion position in O(log n) time, followed by a (potentially) O(n) `vector::insert`.

- **Duplicate Handling**  
  If a relation with the same `id` already exists (`(*it).id == rel.id`), the method returns early without inserting or merging.  
  ```cpp
  if (it != relations.end() && (*it).id == rel.id) {
      // Duplicate found: no insertion performed.
      return;
  }
  ```

- **Move Semantics**  
  The parameter is an rvalue reference (`Relation&&`), and `std::move(rel)` is used to avoid an extra copy when inserting.

- **Potential Extension**  
  The comment `// do we need to merge something here?` suggests a possible future enhancement: merging the contents of the new `Relation` with the existing one when duplicate `id`s are found.

- **Complexity**  
  - **Time**: O(log n) for `lower_bound` + O(n) for `vector::insert` in the worst case.  
  - **Memory**: May allocate additional memory when growing the internal vector.

---

*End of Documentation*

# saver

# saver

## Overview

`saver` is a scoped RAII helper (via the Qt class **QDebugStateSaver**) that captures the current formatting state of a `QDebug` instance upon construction and automatically restores it when it goes out of scope. This is especially useful when you need to temporarily modify debug formatting flags—such as disabling quoting or spacing, changing numeric base or precision—and guarantee that the original state is reinstated regardless of how the scope is exited.

```cpp
#include <QDebug>

// Construct a QDebugStateSaver to save/restore `debug`’s state
QDebugStateSaver saver(debug);
```

---

## Parameters

| Name    | Type        | Description                                                                       |
|:--------|:------------|:----------------------------------------------------------------------------------|
| `debug` | `QDebug &`  | Reference to the `QDebug` object whose internal formatting state will be saved and restored. |

---

## Returns

This is a **constructor** call that creates a **QDebugStateSaver** object on the stack. When the `saver` object is destroyed (at the end of its scope), the previously saved state of `debug` is automatically restored.  
_No explicit return value._

---

## Exceptions/Errors

- This helper does **not** throw exceptions.
- **Undefined behavior** will occur if the referenced `QDebug` object (`debug`) becomes invalid (e.g., goes out of scope) before the `saver` is destroyed.

---

## Examples

### Example 1: Temporarily disabling quotes and spaces

```cpp
#include <QDebug>

void printVector(const QVector<int>& vec)
{
    QDebug debug = qDebug();
    debug << "Default formatting:" << vec;

    {
        // Save current state, then disable quotes and spaces
        QDebugStateSaver saver(debug);
        debug.noquote().nospace();
        debug << vec;   // Prints something like [1,2,3] without quotes/spaces
    }

    // Upon leaving the inner scope, formatting is restored
    debug << vec;       // Prints with default spacing/quoting, e.g. [ 1, 2, 3 ]
}
```

### Example 2: Changing numeric base, precision, field width, and pad character

```cpp
#include <QDebug>

void debugFormattedNumbers()
{
    QDebug debug = qDebug();
    debug << "Default formatting:" << 123.456 << 255;

    {
        // Save formatting, then apply temporary numeric settings
        QDebugStateSaver saver(debug);
        debug.setRealNumberPrecision(2)
             .setFieldWidth(8)
             .setPadChar('0')
             .setIntegerBase(16);

        debug << 123.456   // Printed with precision = 2
              << 255;     // Printed in hexadecimal (0x00ff)
    }

    // Original formatting restored here
    debug << 123.456 << 255;
}
```

---

## Notes

- **Header**:  
  ```cpp
  #include <QDebug>
  ```
- **Non‑copyable**: `QDebugStateSaver` disables copy construction and assignment to prevent multiple restorations of the same state.
- **Scoped usage**: Relies on C++ scope exit. Ensure the `saver` object remains in scope for as long as you want the modified formatting to apply.
- You can chain most `QDebug` formatting calls (e.g., `.noquote()`, `.nospace()`, `.setIntegerBase()`) directly on the `debug` instance.
- Always pass a **valid** `QDebug&`; dangling references result in undefined behavior.

# saver

```markdown
# saver

```cpp
QDebugStateSaver saver(debug);
```

## Overview

`saver` is a scope-based RAII helper that captures the current state of a `QDebug` stream and automatically restores it when the `saver` object goes out of scope (i.e., is destroyed). This ensures that any temporary modifications you make to the debug output formatting—such as turning off spaces, changing quote behavior, or adjusting field widths—are confined to a local block and do not “leak” into the rest of your code.

---

## Signature

```cpp
QDebugStateSaver saver(QDebug &debug);
```

---

## Parameters

| Name   | Type       | Description                                                                 |
|:-------|:-----------|:----------------------------------------------------------------------------|
| debug  | `QDebug &` | Reference to the `QDebug` stream whose formatting state you wish to save.   |

---

## Returns

This is a constructor call that returns a **temporary** `QDebugStateSaver` object. It does not return a value in the conventional sense—its purpose is to manage state via its constructor and destructor.

---

## Exceptions / Errors

- This constructor does **not** throw exceptions.
- Internally, Qt does not emit warnings or errors when saving/restoring `QDebug` state.
- Usage of `QDebugStateSaver` assumes `debug` is a valid, properly initialized `QDebug` object.

---

## Examples

### 1. Temporarily disabling spaces and quotes

```cpp
#include <QDebug>
#include <QDebugStateSaver>

void exampleNoSpaceNoQuote()
{
    QDebug debug = qDebug();
    debug << "Default formatting:"
          << "one" << 2 << 3.14;

    {
        // Save current debug formatting
        QDebugStateSaver saver(debug);

        // Temporarily disable spaces and quotes
        debug.nospace().noquote()
             << "Modified:" << "one" << 2 << 3.14;
        // Output might look like: Modified:one23.14
    }

    // Original formatting is restored automatically here
    debug << "Back to default formatting:"
          << "one" << 2 << 3.14;
}
```

### 2. Changing field width and alignment locally

```cpp
#include <QDebug>
#include <QDebugStateSaver>

void exampleWidthAlignment()
{
    QDebug debug = qDebug();
    debug << "Columns with default width:" << 1 << 12 << 123;

    {
        // Create a saver to restore width and flags later
        QDebugStateSaver saver(debug);

        // Set a fixed field width and right alignment
        debug.width(5).right() << 1 << 12 << 123;
        // Example output (each number takes 5 characters, right-aligned):
        // Columns with default width:    1   12  123
    }

    // After saver goes out of scope, width and alignment revert
    debug << "Back to default columns:" << 1 << 12 << 123;
}
```

---

## Notes

- **Header**: To use `QDebugStateSaver`, include the header:
  ```cpp
  #include <QDebug>
  #include <QDebugStateSaver>
  ```
- **Scope-based**: Because `saver` restores the state in its destructor, you should declare it in the smallest possible scope where you need temporary formatting changes.
- **Non‑copyable**: `QDebugStateSaver` objects cannot be copied or moved—this prevents accidental multiple restorations of the same saved state.
- **Performance**: The overhead of saving/restoring debug state is minimal; it is intended for debugging and not for performance‑critical release code.
- **Availability**: Introduced in Qt 5.2. If you target an earlier Qt version, verify if a similar facility is provided or consider custom RAII wrappers.

---

*End of documentation for `saver`.*
```

# widthF

```markdown
# `PdfPage::widthF`

## Overview
`widthF()` is a convenience accessor that returns the current PDF page’s width as a floating-point value in millimeters. Unlike `width()`, which truncates the result to an integer, `widthF()` preserves fractional millimeter precision by dividing the millimeter value returned by `width()` by `10 000 000.0`. This makes it useful when fine-grained layout calculations, scaling factors, or precise measurements are required.

## Parameters
This method takes no parameters.

## Returns
| Type | Description |
| --- | --- |
| `double` | The width of the page’s crop area in millimeters, expressed as a floating-point value. Because `width()` already accounts for page rotation, `widthF()` reports the physical width irrespective of rotation and keeps fractional precision by scaling down the integer millimeter value. |

## Exceptions / Errors
This method does not throw C++ exceptions. It relies on `PDFPage::width()` and therefore inherits its assumptions:
- `d->m_doc` and the associated Poppler document must remain valid.
- `getPage()` must succeed in retrieving the underlying Poppler `Page`.

If those conditions are violated elsewhere in the application, any resulting behavior is handled by the broader application lifecycle management rather than this accessor.

## Examples

### Example 1: High-precision layout calculations
```cpp
void configureLayout(const PdfPage &page)
{
    double pageWidthMM = page.widthF();
    double targetColumnWidth = pageWidthMM / 3.0;
    std::cout << "Using columns of width " << targetColumnWidth << " mm.\n";
    // Use targetColumnWidth for precise column placement on the page.
}
```

### Example 2: Scaling PDF content to match a physical width
```cpp
void scaleToPhysicalSize(PdfPage &page, double desiredWidthMM)
{
    double currentWidthMM = page.widthF();
    double scaleFactor = desiredWidthMM / currentWidthMM;
    std::cout << "Scaling content by " << scaleFactor << " to reach " << desiredWidthMM << " mm.\n";
    // Apply scaleFactor to rendering transforms or annotations.
}
```

## Notes
- Internally, `widthF()` divides the integer result from `width()` by `10 000 000.0`. If `width()` returns the page width truncated to an integer millimeter, `widthF()` converts that integer into a precise fixed-point scale.
- Because the conversion happens after `width()` accounts for page rotation (0/180 vs. 90/270 degrees), `widthF()` reports the physical width regardless of how the page is rotated.
- The precision of `widthF()` is limited by the precision of `width()`’s millimeter measurement; it does not gain additional precision beyond what Poppler supplies, but it avoids the truncation that occurs when casting to `int`.
- Callers that require precision beyond the Poppler-provided millimeter resolution would need to bypass `width()`/`widthF()` and use Poppler’s raw point-based dimensions with their own conversions.
```

# heightF

# `PdfPage::heightF()`

```cpp
[[nodiscard]] constexpr inline double heightF() const;
```

---

## Overview

`heightF()` is the **floating‑point** variant of `PdfPage::height()`.  It returns the height of the page’s crop box (already taking rotation into account) as a `double`, by scaling down the integer‑millimetre result of `height()` by a factor of 10 000 000.0. This “F‑unit” representation is useful in any API or algorithm that requires sub‑millimetre precision in a `double`, or that works in the internal 1 × 10⁻⁷ mm coordinate system.

---

## Parameters

This member function takes **no** parameters.

---

## Returns

| Type     | Description |
|:--------:|:------------|
| `double` | The page’s crop‑box height (as returned by `height()`) divided by **10 000 000.0**. In other words, it converts the integer millimetre measurement into a floating‐point value in “F‑units” (1 F‑unit = 1 × 10⁻⁷ mm). |

---

## Exceptions / Errors

- **Does _not_ throw** any C++ exceptions.
- **Undefined behavior** may occur if:
  - The underlying Poppler `Page` pointer is null.
  - The `d->m_pageNum` index is outside the valid range for the document.
  - The `PdfPage` was not constructed from a valid, opened `PdfDocument`.

> **Note:** All of the above caveats are inherited directly from `PdfPage::height()`.

---

## Examples

### Example 1: Printing the floating‑point page height

```cpp
#include <iostream>
#include "pdfpage.h"

void printHeightF(const PdfPage& page) {
    // heightF() is [[nodiscard]]; don't ignore the result.
    double hf = page.heightF();
    std::cout << "Page height (F‑units): " << hf << "\n";
}

int main() {
    PdfDocument doc("example.pdf");
    PdfPage page = doc.page(0);
    printHeightF(page);
    return 0;
}
```

### Example 2: Computing the page’s aspect ratio

```cpp
#include "pdfpage.h"

// Assume widthF() is implemented analogously to heightF().
double aspectRatio(const PdfPage& page) {
    double w = page.widthF();
    double h = page.heightF();
    return (h != 0.0) ? (w / h) : 0.0;
}

int main() {
    PdfDocument doc("report.pdf");
    PdfPage page = doc.page(2);
    double ar = aspectRatio(page);
    // ar > 1.0 ⇒ landscape; ar < 1.0 ⇒ portrait
    return 0;
}
```

---

## Notes

- **Precision & Truncation**  
  Because `height()` returns an **integer** number of millimetres (truncating any fractional part), `heightF()` cannot recover sub‑millimetre information lost at that stage. It merely re‑expresses the truncated millimetre value in floating‑point “F‑units.”
- **Compile‑time & Inlining**  
  Marked `constexpr inline`, calls to `heightF()` can be folded at compile time (when all inputs are known) and will incur no extra function‑call overhead.
- **Rotation Handling**  
  The rotation logic (0°, 90°, 180°, 270°) is already applied inside `height()`.  You do **not** need to account for page rotation again.
- **Performance**  
  Internally, `heightF()` calls `height()`, which in turn consults Poppler’s API (`getPage()`, `getRotate()`, etc.).  If you need this value repeatedly, cache the `double` result rather than calling `heightF()` in a tight loop.
- **F‑Unit Definition**  
  The constant `10 000 000.0` comes from the internal convention of expressing dimensions in increments of 1 × 10⁻⁷ mm (i.e. 100 nm).  This allows a uniform fixed‑point basis for high‑precision layout and rendering.

# center

## `center`

### Overview
Computes the geometric center point within the current rectangular extent by averaging the minimum coordinates with half of the overall width and height. This is useful for layout calculations that need a canonical “middle point,” such as centering overlays, annotations, or alignment helpers relative to the page’s crop box once rotation has been taken into account via `PdfPage::width()` and `PdfPage::height()`.

### Parameters
This method takes **no** parameters.

### Returns
| Type | Description |
| --- | --- |
| `Coordinate` | A `Coordinate` struct representing the point whose latitude is `min.latitude + height() / 2` and whose longitude is `min.longitude + width() / 2`. Both `width()` and `height()` already account for the page’s rotation and return values in millimetres, so the result reflects the physical center of the crop box. |

### Exceptions / Errors
This method:
- Does **not** throw C++ exceptions.
- Assumes the `min` coordinate and the page dimensions (`width()`/`height()`) are valid. Any undefined behavior from invalid page state (e.g., invalid `PdfPage`) originates from those lower-level helpers rather than `center()` itself.

### Examples

#### Example 1: Centering an annotation
```cpp
PdfAnnotation annotation;
Coordinate pageCenter = page.center();
annotation.setPosition(pageCenter);
// Position the annotation so it is centered within the page’s crop box.
```

#### Example 2: Aligning a custom overlay
```cpp
void drawOverlay(const PdfPage &page, Canvas &canvas)
{
    Coordinate center = page.center();
    canvas.drawCircle(center, 10.0); // draw circle centered on the page
}
```

### Notes
- The method relies on `PdfPage::width()` and `PdfPage::height()`, which already convert from PDF points to millimetres and adjust for rotations (see their documentation for details).
- Because both width and height are truncated to integers, `center()` works on the truncated millimetre grid, so there may be half-millimetre deviations from the precise mathematical center if the page has odd millimetre dimensions.
- `center()` is marked `[[nodiscard]]` and `constexpr inline`, making it suitable for compile-time evaluation whenever the inputs are constexpr and for use in expression contexts that should not discard the returned coordinate.
- `Coordinate` is expected to be a simple struct with `latitude`/`longitude`; ensure it uses the same units as `width()`/`height()` (millimetres).

# setTagValue

```markdown
# `setTagValue`

```cpp
inline void setTagValue(Elem &elem, const QString &key, const QString &value);
```

---

## Overview

`setTagValue` is a small helper function that attaches or updates a tag on the given element by specifying a key/value pair. Internally, it constructs a `Tag` object from the given `key` and `value` and then forwards that tag to the underlying `setTag` routine. This is a convenience wrapper designed to simplify common code paths where you only need to set a tag’s textual value.

---

## Parameters

| Name    | Type                 | Description                                                                 |
|:-------:|:---------------------|:----------------------------------------------------------------------------|
| `elem`  | `Elem &`             | Reference to the element on which you want to set or update the tag.         |
| `key`   | `const QString &`    | The identifier (name) of the tag.                                            |
| `value` | `const QString &`    | The text value to assign to the tag.                                         |

---

## Returns

```cpp
void
```

There is no return value. The function operates by mutating the provided `elem`.

---

## Exceptions / Errors

- **No exceptions thrown directly.**  
  `setTagValue` itself does not throw, but the underlying `setTag` call or the `Tag` constructor could throw if they internally allocate memory or validate inputs.  
- **Precondition**: `elem` must refer to a valid, mutable element.

---

## Examples

### 1. Basic Tag Setting

```cpp
#include "Element.h"    // hypothetical header for Elem
#include "TagHelper.h"  // contains setTagValue

Elem myElement;
// Tag the element with a simple “id” => “1234”
setTagValue(myElement, "id", "1234");
```

### 2. Overwriting an Existing Tag

```cpp
Elem config;
setTagValue(config, "mode", "read-only");
// Later on, we need to switch to read/write mode:
setTagValue(config, "mode", "read-write");
// The second call replaces the previous “mode” tag’s value.
```

### 3. Storing Multi‐Line or Special Text

```cpp
Elem description;
QString multiLine = "Line1\nLine2\nLine3";
setTagValue(description, "notes", multiLine);
// Useful for embedding user‐provided or formatted text.
```

---

## Notes

- **Inline Definition**  
  Declaring this function `inline` suggests it is lightweight and performance‐sensitive, reducing call‐overhead in hot code paths.
- **Move Semantics**  
  A temporary `Tag` object is constructed and then `std::move`d into the `setTag` call. This allows `Tag` to take ownership of any internal buffers (e.g., stored `QString`s) without unnecessary copies.
- **Behavior of `setTag`**  
  The actual insertion, update, or removal logic lives in `setTag(Elem&, Tag&&)`. Typically, `setTag` will:
  1. Search for an existing tag with the same `key`.  
  2. Replace it if found, or append a new one otherwise.  
  3. Possibly enforce uniqueness or ordering constraints as defined by your element model.
- **Thread Safety**  
  Unless otherwise documented by the `Elem` or `Tag` implementations, this function is **not** thread‑safe on the same `elem` instance. External synchronization is required if multiple threads may mutate the same object concurrently.
- **Validation**  
  If your domain requires checking that `key` or `value` conforms to a certain format (e.g., no spaces in the key), you should perform those checks prior to calling `setTagValue` or extend this helper to include validation logic.

---

*Document generated on YYYY‑MM‑DD by the Documentation Team.*  
```

# widthF

# `PdfPage::widthF`

## Overview
`widthF` provides the width of the current PDF page's crop area as a floating-point value in millimeters, mirroring the behavior of `PdfPage::width()` but retaining sub-millimeter precision. Like `width()`, it accounts for the page rotation by querying Poppler’s `Page` object and converting the resulting measurement from PDF points to millimeters. The resulting value is suitable for layouts or calculations that require more precision than the integer-based `width()` offers.

## Parameters
This method does not take any parameters.

## Returns
| Type | Description |
| --- | --- |
| `double` | The physical width of the page’s crop area in millimeters, as a floating-point value. The result reflects the true width after considering page rotation and unit conversion, so fractional millimeters are preserved. |

## Exceptions / Errors
This method does not throw C++ exceptions. It assumes the same invariants as `width()`:
- A valid Poppler document is associated with the `PdfPage`.
- `getPage()` successfully returns a `Page`.
If those conditions are violated elsewhere, any resulting issues are handled by the surrounding application’s lifetime management rather than this accessor.

## Examples

### Example 1: Calculating a precise margin
```cpp
void setupPreciseMargin(const PdfPage &page)
{
    double pageWidthMM = page.widthF();
    double margin = pageWidthMM * 0.05;
    std::cout << "Applying a 5% margin of " << margin << " mm for precise layout.\n";
    // Use margin for tight layout constraints that need fractional measurements.
}
```

### Example 2: Comparing with other floating-point dimensions
```cpp
void comparePageSizes(const PdfPage &page)
{
    double physicalWidth = page.widthF();
    double physicalHeight = page.heightF(); // assume PdfPage::heightF() exists
    if (physicalWidth < physicalHeight) {
        std::cout << "Portrait orientation (floating-point aware).\n";
    } else {
        std::cout << "Landscape orientation (floating-point aware).\n";
    }
}
```

## Notes
- Internally, `widthF()` calls `width()` and divides by `10'000'000.0` to convert the internally stored value (presumably in hundred-thousandths of a millimeter) into millimeters. Because `width()` already accounts for rotation, no additional rotation logic is necessary here.
- Use `widthF()` when you need the physical width with sub-millimeter precision; for integer-only widths, prefer `width()` to avoid the overhead of floating-point arithmetic.
- The method is `constexpr` and `inline`, allowing it to be evaluated at compile time when the surrounding context permits.

# heightF

```markdown
# `PdfPage::heightF()`

```cpp
[[nodiscard]] constexpr inline double PdfPage::heightF() const;
```

---

## Overview

`heightF()` returns the height of the current PDF page’s **crop box** as a floating‑point value, scaled to a fixed‑point resolution of **1 / 10 000 000** (i.e. ten‑millionths of a millimetre). Internally it calls `height()` (which yields an integer millimetre measurement) and divides by **10 000 000.0** to produce a `double`. This is primarily useful when you need a high‑precision, fractional representation of the page height for content‑stream generation or metadata output.

---

## Parameters

This member function takes **no** parameters.

---

## Returns

| Type     | Description                                                                                     |
|:---------|:------------------------------------------------------------------------------------------------|
| `double` | The page’s crop‑box height in **scaled units** (millimetres divided by 10 000 000).             |

---

## Exceptions / Errors

- **Does not** throw any C++ exceptions.
- **Undefined behavior** may occur if:
  - The underlying Poppler document pointer is null.
  - The page index (`d->m_pageNum`) is out of range for the document.  
  Ensure the `PdfPage` object was constructed from a valid `PdfDocument` and a valid page number.

> **See also:** Documentation for [`PdfPage::height()`], which details the same preconditions.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>
#include "pdfdocument.h"
#include "pdfpage.h"

int main() {
    PdfDocument doc("example.pdf");
    PdfPage   page = doc.page(0);          // First page (zero‑based)
    double    heightScaled = page.heightF();

    std::cout << "Page 1 height (scaled 1e‑7 mm): "
              << heightScaled << "\n";
    return 0;
}
```

_Output (example):_
```
Page 1 height (scaled 1e‑7 mm): 2.9700000e-05
```

### Example 2: Computing a relative annotation height

Suppose you want to size an annotation so that it occupies 25% of the page’s height in PDF fixed units:

```cpp
#include "pdfdocument.h"
#include "pdfpage.h"
#include <iostream>
#include <iomanip>

int main() {
    PdfDocument doc("report.pdf");
    PdfPage   page = doc.page(2);            // Third page

    // Get the full page height in scaled units (1/10,000,000 mm)
    double pageH = page.heightF();

    // Compute an annotation height equal to 25% of the page height
    double annotationH = pageH * 0.25;

    std::cout << std::fixed << std::setprecision(7)
              << "Full page height (scaled): "   << pageH         << "\n"
              << "Annotation height (25%): "     << annotationH   << "\n";
    return 0;
}
```

---

## Notes

- **Underlying call**  
  `heightF()` simply invokes `height()` and then divides the result by the constant **10 000 000.0**:
  ```cpp
  constexpr inline double PdfPage::heightF() const
  {
      return height() / 10'000'000.0;
  }
  ```
- **Precision & rounding**  
  - Since `height()` returns an **`int`** number of millimetres, any sub‑millimetre detail is already lost.  
  - The division produces a `double` with up to seven decimal places (ten‑millionth‑mm resolution).
- **Use cases**  
  - Emitting page metrics into a PDF content stream or metadata where fixed‑point (1 / 10 000 000) representation is expected.  
  - Calculating relative sizes (e.g. annotations, overlays) in “scaled‐mm” units.
- **Performance**  
  - This is a trivial, inline, constexpr operation—there is effectively no runtime overhead beyond the integer divide and double conversion.
- **Preconditions**  
  - The `PdfPage` must reference a valid, opened `PdfDocument`.  
  - `d->m_pageNum` must lie within `[0, document.pageCount() - 1]`.  
  Violation may trigger undefined behavior inside the underlying Poppler API.

---

*End of documentation for `PdfPage::heightF()`*
```

---

[^1]: See the documentation of [`PdfPage::height()`] for details on how the millimetre value is computed (rotation handling, unit conversion, truncation, etc.).  
[^2]: PDF numeric literals in content streams often use up to seven decimal places; dividing by 10 000 000.0 aligns with that convention.
```markdown
# `PdfPage::heightF()`

```cpp
[[nodiscard]] constexpr inline double PdfPage::heightF() const;
```

---

## Overview

`heightF()` returns the height of the current PDF page’s **crop box** as a floating‑point value, scaled to a fixed‑point resolution of **1 / 10 000 000** (i.e. ten‑millionths of a millimetre). Internally it calls `height()` (which yields an integer millimetre measurement) and divides by **10 000 000.0** to produce a `double`. This is primarily useful when you need a high‑precision, fractional representation of the page height for content‑stream generation or metadata output.

---

## Parameters

This member function takes **no** parameters.

---

## Returns

| Type     | Description                                                                                     |
|:---------|:------------------------------------------------------------------------------------------------|
| `double` | The page’s crop‑box height in **scaled units** (millimetres divided by 10 000 000).             |

---

## Exceptions / Errors

- **Does not** throw any C++ exceptions.
- **Undefined behavior** may occur if:
  - The underlying Poppler document pointer is null.
  - The page index (`d->m_pageNum`) is out of range for the document.  
  Ensure the `PdfPage` object was constructed from a valid `PdfDocument` and a valid page number.

> **See also:** Documentation for [`PdfPage::height()`], which details the same preconditions.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>
#include "pdfdocument.h"
#include "pdfpage.h"

int main() {
    PdfDocument doc("example.pdf");
    PdfPage   page = doc.page(0);          // First page (zero‑based)
    double    heightScaled = page.heightF();

    std::cout << "Page 1 height (scaled 1e‑7 mm): "
              << heightScaled << "\n";
    return 0;
}
```

_Output (example):_
```
Page 1 height (scaled 1e‑7 mm): 2.9700000e-05
```

### Example 2: Computing a relative annotation height

Suppose you want to size an annotation so that it occupies 25% of the page’s height in PDF fixed units:

```cpp
#include <iostream>
#include <iomanip>
#include "pdfdocument.h"
#include "pdfpage.h"

int main() {
    PdfDocument doc("report.pdf");
    PdfPage   page = doc.page(2);            // Third page

    // Get the full page height in scaled units (1/10,000,000 mm)
    double pageH = page.heightF();

    // Compute an annotation height equal to 25% of the page height
    double annotationH = pageH * 0.25;

    std::cout << std::fixed << std::setprecision(7)
              << "Full page height (scaled): " << pageH       << "\n"
              << "Annotation height (25%): "   << annotationH << "\n";
    return 0;
}
```

---

## Notes

- **Underlying call**  
  `heightF()` simply invokes `height()` and then divides the result by the constant **10 000 000.0**:
  ```cpp
  constexpr inline double PdfPage::heightF() const {
      return height() / 10'000'000.0;
  }
  ```
- **Precision & rounding**  
  - Since `height()` returns an **`int`** number of millimetres, any sub‑millimetre detail is already lost.  
  - The division produces a `double` with up to seven decimal places (ten‑millionth‑mm resolution).
- **Use cases**  
  - Emitting page metrics into a PDF content stream or metadata where fixed‑point (1 / 10 000 000) representation is expected.  
  - Calculating relative sizes (e.g. annotations, overlays) in “scaled‑mm” units.
- **Performance**  
  - This is a trivial, inline, constexpr operation—there is effectively no runtime overhead beyond the integer divide and double conversion.
- **Preconditions**  
  - The `PdfPage` must reference a valid, opened `PdfDocument`.  
  - `d->m_pageNum` must lie within `[0, document.pageCount() - 1]`.  
  Violation may trigger undefined behavior inside the underlying Poppler API.

---

*End of documentation for `PdfPage::heightF()`*

---

[^1]: See the documentation of [`PdfPage::height()`] for details on how the millimetre value is computed (rotation handling, unit conversion, truncation, etc.).  
[^2]: PDF numeric literals in content streams often use up to seven decimal places; dividing by 10 000 000.0 aligns with that convention.
```

# center

# `PdfPage::center()`

## Overview
`PdfPage::center()` computes the geometric center of the page’s crop box and returns it as a `Coordinate` in **millimetres**. Internally, it uses the page’s minimum (top/left) coordinate plus half of the page’s height and width—both of which already account for the page’s rotation—to derive the central point. This is useful for positioning annotations, overlaying graphics, or aligning UI elements relative to the physical center of the page.

## Parameters
This method takes **no** parameters.

## Returns
| Type | Description |
| --- | --- |
| `Coordinate` | The center point of the page’s crop box, expressed in millimetres. The `latitude` and `longitude` fields are computed as `min.latitude + height() / 2` and `min.longitude + width() / 2`, so the values reflect the page’s metric center after rotation-aware dimension queries. Note that `height()` and `width()` both return `int`, so any fractional millimetre components are truncated before centering. |

## Exceptions / Errors
- Does **not** throw C++ exceptions.
- Undefined behaviour may occur if the underlying `PdfPage` object is not valid (e.g., if it was constructed from an invalid `PdfDocument`, or if its page index is out of range). Ensure the `PdfPage` instance references an open document and a valid page number before calling this method.

## Examples

### Example 1: Centering an annotation
```cpp
void addCenteredWatermark(PdfPage &page)
{
    Coordinate centerPoint = page.center();
    Annotation watermark = Annotation::createText("Draft");
    watermark.setPosition(centerPoint);
    watermark.setAlignment(Alignment::Center);
    page.addAnnotation(std::move(watermark));
}
```
This example calculates the page center and places a watermark annotation at that coordinate so it always appears in the physical center, regardless of rotation.

### Example 2: Guiding layout for overlays
```cpp
void drawCenteredRectangle(PdfPage &page, GraphicsContext &gc)
{
    Coordinate center = page.center();
    constexpr int boxSizeMM = 40;
    gc.setStrokeColor(Color::Red);
    gc.drawRect(center.latitude - boxSizeMM / 2,
                center.longitude - boxSizeMM / 2,
                boxSizeMM,
                boxSizeMM);
}
```
Here the method is used to draw a rectangle centered on the page. The rectangle remains centered even if the page has been rotated because `center()` already considers rotation-aware dimensions.

## Notes
- The returned `Coordinate` uses the page’s `min` coordinate (typically the crop box’s top-left) as the origin, then offsets by half of `height()` and `width()`. Both helper methods internally account for rotation (swapping dimensions for 90°/270°) and convert PDF points to millimetres via `pdfToMM()`.
- Because `height()` and `width()` return `int`, fractional millimetre precision is lost before the center calculation. For sub-millimetre accuracy, consider extending `PdfPage` to expose the raw `pdfToMM()` results and recomputing the center yourself.
- This method assumes a cartesian coordinate system where `latitude` increases downward and `longitude` increases to the right; confirm the `Coordinate` semantics align with your rendering pipeline.