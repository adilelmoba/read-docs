# currentPen

```markdown
## `currentPen`

### Overview
`currentPen` constructs and returns a `QPen` object that reflects the stroke properties of a Poppler `GfxState`. It encapsulates the current line width, stroke color, cap style, join style, and miter limit so that Qt drawing operations mirror the PDF rendering state.

### Parameters
| Name | Type | Description |
| ---- | ---- | ----------- |
| `state` | `GfxState *` | Pointer to the Poppler graphics state whose stroke attributes (line width, RGB color, cap/join styles, and miter limit) are used to configure the pen. It must remain valid for the duration of the call.

### Returns
`QPen` – A Qt pen configured to match the input `GfxState` stroke settings, including width, color, cap style, join style, and miter limit.

### Exceptions / Errors
- This function does not throw exceptions.
- It assumes `state` is non-null; passing a null pointer results in undefined behavior.
- The line cap/join switch statements lack `default` branches, so unexpected enum values are ignored (the pen retains its default cap/join styles).

### Examples

#### Example 1: Using in a custom painter
```cpp
void MyPainter::drawStroke(GfxState *state, QPainter *painter) {
    QPen pen = PopplerUtils::currentPen(state);
    painter->setPen(pen);
    painter->drawPath(m_currentPath);
}
```
_Description_: Configures the painter with the current PDF stroke attributes before drawing a path.

#### Example 2: Logging stroke properties
```cpp
void logStroke(GfxState *state) {
    QPen pen = PopplerUtils::currentPen(state);
    qDebug() << "Stroke width:" << pen.widthF()
             << "Color:" << pen.color()
             << "Cap:" << pen.capStyle()
             << "Join:" << pen.joinStyle()
             << "Miter limit:" << pen.miterLimit();
}
```
_Description_: Retrieves a pen to read computed styling details for debugging or diagnostics.

### Notes
- `colToDbl` is used to convert the Poppler `GfxRGB` components to Qt’s floating-point color representation; the alpha channel is hardcoded to `1.0f`.
- Line cap and join styles are mapped from Poppler enums to Qt equivalents (`FlatCap`, `RoundCap`, `SquareCap`, `SvgMiterJoin`, `RoundJoin`, `BevelJoin`).
- The pen’s style is forced to `Qt::SolidLine`; dashed/stippled strokes from the PDF state are not handled here.
- Because the function relies on the `GfxState`, it should be called each time the stroke style may have changed to ensure accurate rendering.
```

# currentBrush

# `PopplerUtils::currentBrush`

Generate a `QBrush` reflecting the current fill color in a Poppler rendering state.

---

## Overview
`currentBrush` is a utility function that extracts the current fill color from a Poppler `GfxState` object and returns it as a Qt `QBrush` with a solid fill pattern. This is commonly used when painting PDF content in a Qt-based application (e.g., Poppler-Qt).

---

## Function Signature
```cpp
QBrush PopplerUtils::currentBrush(GfxState* state);
```

---

## Parameters

| Name   | Type         | Description                                                       |
|--------|--------------|-------------------------------------------------------------------|
| `state`| `GfxState*`  | Pointer to the Poppler graphics state, from which fill color is obtained. Must not be `nullptr`. |

---

## Returns

| Type    | Description                                                                                         |
|---------|-----------------------------------------------------------------------------------------------------|
| `QBrush`| A Qt brush configured with:<br>• **Style**: `Qt::SolidPattern`<br>• **Color**: the RGBA fill color from the `GfxState` (alpha always set to 1.0). |

---

## Errors / Exceptions

- This function does **not** throw C++ exceptions.  
- **Undefined Behavior** if `state` is `nullptr`. Always ensure a valid `GfxState*` is passed in.

---

## Examples

### Example 1: Using `currentBrush` in a Qt paint event

```cpp
#include <QWidget>
#include <QPainter>
#include <poppler-qt5.h>   // or suiting Poppler-Qt header
#include "PopplerUtils.h"

class PdfPageWidget : public QWidget {
  Q_OBJECT

public:
  PdfPageWidget(Poppler::Page* page, QWidget* parent = nullptr)
    : QWidget(parent), m_page(page) {}

protected:
  void paintEvent(QPaintEvent* event) override {
    if (!m_page) return;
    QPainter painter(this);

    // Assume we have a valid GfxState from Poppler internals
    GfxState* gfxState = /* retrieve from Poppler rendering backend */;
    QBrush brush = PopplerUtils::currentBrush(gfxState);
    painter.setBrush(brush);

    // Example: Draw a filled rectangle using the current PDF fill color
    painter.drawRect(10, 10, 200, 100);
  }

private:
  Poppler::Page* m_page;
};
```

### Example 2: Storing and reusing fill brushes

```cpp
#include <QVector>
#include "PopplerUtils.h"

// Imagine rendering multiple shapes with different GfxStates
void renderShapes(const QVector<GfxState*>& states, QPainter& painter) {
  for (auto* s : states) {
    // Obtain a brush for each state
    QBrush brush = PopplerUtils::currentBrush(s);
    painter.setBrush(brush);
    painter.drawEllipse(QPointF(50.0 * (&s - states.data()), 50.0), 30.0, 30.0);
  }
}
```

---

## Notes

1. **Solid Pattern**  
   The brush style is always set to `Qt::SolidPattern`. If you require a different pattern (e.g., cross-hatch), you must modify the returned `QBrush` after calling this function.

2. **Alpha Channel**  
   The implementation hardcodes the alpha channel to `1.0f` (fully opaque). If you need to respect PDF transparency in the fill color, you must manually adjust `brush.color().setAlphaF(...)` based on additional state (e.g., a PDF transparency group or graphics state’s alpha).

3. **Color Conversion**  
   Internally, `colToDbl()` converts Poppler’s `GfxRGB` color component (0–1 float) to a double in the same range. Ensure this utility remains consistent if the color space or precision semantics change upstream.

4. **Thread Safety**  
   Poppler’s rendering state (`GfxState`) is not inherently thread-safe. If you call `currentBrush()` from multiple threads, synchronize access to the underlying `GfxState`.

5. **Dependency**  
   - Qt (for `QBrush`, `QColor`, `Qt::SolidPattern`)  
   - Poppler core (for `GfxState`, `GfxRGB`)

---

*Document generated on* `2023-10-05` *(you can update date as appropriate)*.

# convertPath

```markdown
# `convertPath`

## Overview
`convertPath` transforms a `PopplerUtils::GfxPath` into a Qt `QPainterPath`, allowing Poppler’s vector representations (used for PDF rendering) to be utilized within Qt’s painting infrastructure. The function preserves the subpath start, straight segments, cubic Bézier curves, and fill-rule semantics, optionally closing subpaths that are marked as closed.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `path` | `const GfxPath *` | Pointer to the Poppler graphics path that should be converted. The path may contain multiple subpaths with linear and curved segments. |
| `fillRule` | `Qt::FillRule` | Fill rule (`Qt::OddEvenFill` or `Qt::WindingFill`) that should be applied to the resulting `QPainterPath`. Determines how overlapping areas are filled. |

## Returns
| Type | Description |
|------|-------------|
| `QPainterPath` | A Qt path mirroring the structure of the source Poppler path, with all subpaths, line segments, Bézier curves, and closure properties preserved under the specified fill rule. |

## Exceptions/Errors
- No exceptions are thrown directly by this function. It assumes that `path` is non-null and that it contains well-formed subpaths. Passing a `nullptr` or malformed data may result in undefined behavior or crashes, as there are no explicit safeguards.

## Examples

### Example 1: Rendering a Poppler path in a custom widget
```cpp
void MyWidget::paintEvent(QPaintEvent *)
{
    QPainter painter(this);
    auto popplerPath = document->getPathAtIndex(0); // hypothetical Poppler API
    QPainterPath qtPath = PopplerUtils::convertPath(popplerPath, Qt::WindingFill);
    painter.fillPath(qtPath, Qt::blue);
    painter.drawPath(qtPath);
}
```
This example converts a Poppler path and renders it with a blue fill and stroke using Qt’s painter.

### Example 2: Using fill rule to control overlap rendering
```cpp
QPainterPath filledPath = PopplerUtils::convertPath(popplerPath, Qt::OddEvenFill);
painter.setBrush(Qt::red);
painter.drawPath(filledPath);
```
Here, the `Qt::OddEvenFill` rule is specified to correctly render nested or self-intersecting paths according to the “odd-even” rule.

## Notes
- The conversion iterates over each subpath and begins each with `moveTo` to set the starting point.
- Points representing cubic curves are expected to follow Poppler’s convention: control points followed by the end point. The loop advances by three indices when a curve is encountered.
- Only `cubicTo` is used because Poppler’s `GfxPath` stores cubic Bézier curve segments explicitly—no quadratic or arc segments are directly converted.
- Subpaths marked as closed via `subpath->isClosed()` are explicitly closed in the resulting `QPainterPath`, ensuring fill and stroke behavior matches the source.
- Since the function depends on Qt and the Poppler `GfxPath` API, it should be used in codebases that link both libraries and manage their threading/context constraints appropriately.
```