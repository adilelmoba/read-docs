# aybeBarcode(

```markdown
# `aybeBarcode` Function Documentation

## Overview
`aybeBarcode` evaluates whether the provided PDF image is a plausible candidate for barcode decoding. It enforces multiple dimensional and format-related constraints—such as target width/height limits, aspect ratio, source size, and vector path complexity—to refine the set of barcode formats that remain viable. By adjusting the provided `hint` bitmask based on these heuristics, the function helps downstream barcode decoders focus on the most likely barcode types and discard infeasible ones early.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `img` | `const PdfImage &` | The PDF image to evaluate. The function uses the image’s width, height, source resolution, and vector-ness (path element count) to determine plausibility. |
| `hint` | `BarcodeDecoder::BarcodeTypes` | A bitmask representing the barcode types that are currently considered viable. The function prunes this bitmask based on size, aspect ratio, and format heuristics. |

## Returns
**Type:** `BarcodeDecoder::BarcodeTypes`

**Description:**  
Returns the refined set of barcode types still considered plausible after applying size, aspect ratio, and (for vector images) path complexity heuristics. If the image fails the initial dimensional constraints, the function returns `BarcodeDecoder::None`.

## Exceptions/Errors
- The function is not specified to throw exceptions. All checks are deterministic and return a pruned bitmask or `BarcodeDecoder::None`.
- Implicitly depends on constants such as `MinTargetImageWidth`, `MaxTargetImageHeight`, etc., which must be defined elsewhere and should not cause runtime errors if properly initialized.

## Examples

### Example 1: Rejecting an oversized raster image
```cpp
PdfImage img = loadPdfImage("large_scan.pdf");
BarcodeDecoder::BarcodeTypes hintedTypes = BarcodeDecoder::Any1D | BarcodeDecoder::Any2D;

auto plausibleTypes = PdfBarcodeUtil::aybeBarcode(img, hintedTypes);
// plausibleTypes will have fewer types (or be None) if the image exceeds required dimensions
```

### Example 2: Narrowing down uses for vector-based barcode candidates
```cpp
PdfImage vectorBarcode = loadPdfImage("vector_code.pdf");
BarcodeDecoder::BarcodeTypes hint = BarcodeDecoder::Any2D | BarcodeDecoder::QR;

auto result = PdfBarcodeUtil::aybeBarcode(vectorBarcode, hint);
// Vector images with too many path elements remove complex type hints
```

## Notes
- The initial dimension check ensures images outside the supported bounding boxes are immediately rejected (`BarcodeDecoder::None`).
- Subsequent width/height checks selectively remove 2D/1D hints depending on whether the image fall within their respective height/width ranges (`Any2D`, `Any1D` are typically combined with more specific barcode types).
- `BarcodeDecoder::isPlausibleSize` and `BarcodeDecoder::isPlausibleAspectRatio` apply further heuristics based on the image’s source resolution and aspect ratio to discard barcode types that would not match.
- For vector images, `isPlausiblePath` further refines the hint bitmask, potentially rejecting barcodes that would require more path complexity than available.
- Constants such as `MinTargetImageWidth`, `MaxTargetImageHeight`, etc., define acceptable size ranges and must be tuned to the target application’s requirements.

This approach ensures barcode decoding is attempted only when the candidate image satisfies multiple plausibility checks, reducing wasted computation on impossible or unsupported formats.
```

# sPlausiblePath(

```markdown
# `sPlausiblePath`

## Overview
`sPlausiblePath` evaluates whether a decoded barcode path with a given number of elements is plausible for the requested barcode type categories. By comparing the provided element count against configured minimum and maximum values for 1D and 2D barcodes, it removes unsupported barcode categories from the provided hint bitset. This helps downstream logic avoid attempting to decode a path with incompatible barcode types.

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `elementCount` | `int` | Number of elements detected in the barcode path. Used to determine whether the path could represent a valid 1D or 2D barcode. |
| `hint` | `BarcodeDecoder::BarcodeTypes` | Bitmask representing the barcode categories that are currently considered possible candidates (e.g., 1D, 2D, etc.). Categories inconsistent with the `elementCount` are cleared before returning. |

## Returns
`BarcodeDecoder::BarcodeTypes`  
A filtered version of the input `hint` bitmask with implausible barcode categories removed. If the element count falls outside the acceptable range for 2D barcodes, `BarcodeDecoder::Any2D` is cleared. Similarly, if the count is outside the 1D range, `BarcodeDecoder::Any1D` is cleared.

## Exceptions/Errors
- This function does not throw exceptions.
- No error codes are returned; invalid element counts simply reduce the set of plausible barcode types.

## Examples
### Example 1: Path too short for 2D barcodes
```cpp
int elementCount = 4;
auto hint = BarcodeDecoder::Any1D | BarcodeDecoder::Any2D;
auto plausibleTypes = PdfBarcodeUtil::isPlausiblePath(elementCount, hint);
// If MinPathElementCount2D == 6, then BarcodeDecoder::Any2D is cleared,
// leaving only BarcodeDecoder::Any1D in plausibleTypes.
```

### Example 2: Path exceeds both 1D and 2D maximums
```cpp
int elementCount = 500;
auto hint = BarcodeDecoder::Any1D | BarcodeDecoder::Any2D;
auto plausibleTypes = PdfBarcodeUtil::isPlausiblePath(elementCount, hint);
// If MaxPathElementCount1D == 255 and MaxPathElementCount2D == 255,
// both BarcodeDecoder::Any1D and BarcodeDecoder::Any2D are cleared,
// resulting in plausibleTypes == BarcodeDecoder::None.
```

## Notes
- `MinPathElementCount1D`, `MaxPathElementCount1D`, `MinPathElementCount2D`, and `MaxPathElementCount2D` are compile-time constants defining valid element count ranges for 1D and 2D barcodes, respectively.
- The function uses bitwise operations (`&= ~`) to clear flags from the hint bitmask, preserving other categories that remain plausible.
- This helper keeps decoding stages efficient by eliminating impossible candidates early.
- The function does not validate that `hint` initially includes any category — it simply removes implausible ones.
```