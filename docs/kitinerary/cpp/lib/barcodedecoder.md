# BarcodeDecoder

```markdown
# `BarcodeDecoder` Class Documentation

## Overview
The `BarcodeDecoder` class provides functionality to decode various barcode formats (e.g., UPC, EAN, QR codes, Code 128) from image data. Its **default constructor** initializes an instance of `BarcodeDecoder` with out‑of‑the‑box settings and decoding algorithms, ready to process images as-is.

---

## Constructor

### `BarcodeDecoder::BarcodeDecoder() = default;`

#### Overview
Creates a new `BarcodeDecoder` instance using the compiler‑generated default constructor. All internal decoder settings, lookup tables, and state machines are initialized to their library defaults.

#### Parameters
This constructor does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | No parameters. |

#### Returns
Constructors do not have a return type. On successful construction, you obtain a fully‑formed `BarcodeDecoder` object.

#### Exceptions / Errors
This default constructor is `noexcept` under normal circumstances and does not throw exceptions. All internal resources are either statically allocated or lazily initialized when you invoke decoding methods.

---

## Examples

Below are two usage examples demonstrating how to instantiate `BarcodeDecoder` via its default constructor and perform barcode decoding in typical scenarios.

---

### Example 1: Decode a Barcode from an OpenCV Image

```cpp
#include <opencv2/opencv.hpp>
#include "BarcodeDecoder.h"

int main() {
    // 1. Load an image containing a barcode
    cv::Mat image = cv::imread("path/to/barcode.jpg", cv::IMREAD_GRAYSCALE);
    if (image.empty()) {
        std::cerr << "Failed to load image\n";
        return -1;
    }

    // 2. Instantiate the decoder using the default constructor
    BarcodeDecoder decoder;

    // 3. Decode the barcode
    std::string decodedText;
    bool success = decoder.decode(image, decodedText);

    if (success) {
        std::cout << "Decoded barcode: " << decodedText << "\n";
    } else {
        std::cout << "No barcode detected.\n";
    }

    return 0;
}
```

---

### Example 2: Batch‑Processing Multiple Barcode Images

```cpp
#include <vector>
#include "BarcodeDecoder.h"

int main() {
    // Paths to images containing barcodes
    std::vector<std::string> files = {
        "scan1.png",
        "scan2.png",
        "scan3.png"
    };

    // Default initialization of BarcodeDecoder
    BarcodeDecoder decoder;

    for (const auto& filePath : files) {
        std::string result;
        bool ok = decoder.decodeFromFile(filePath, result);
        if (ok) {
            std::cout << filePath << " => " << result << "\n";
        } else {
            std::cout << filePath << " => [Failed to decode]\n";
        }
    }

    return 0;
}
```

---

## Notes

- **Default Initialization:** This constructor is `= default;`, so any future extensions or optimizations in the class implementation are automatically picked up without changing client code.
- **Lazy Resource Allocation:** Heavy resources (e.g., decoding tables, thread pools) should be allocated on first use within decoding methods, not at construction time.
- **Thread Safety:** Constructing a `BarcodeDecoder` is cheap and can be done per‑thread. If you share one instance across threads, ensure you use external synchronization, unless the library explicitly documents thread‑safe methods.
- **Further Configuration:** For advanced users, consider using parameterized constructors or setter methods (if available) to tweak scanning modes, error‑correction levels, or to register custom barcode readers.

---

*End of `BarcodeDecoder` constructor documentation.*
```

# decode

```markdown
# `decode`

## Overview
`BarcodeDecoder::decode` attempts to read and interpret barcodes from the provided `QImage`, honoring the caller’s specified barcode type hints. It leverages an internal cache keyed by the image to avoid redundant decoding work, and it only returns a valid `Result` when at least one of the decoded barcode types matches the provided hint mask. Otherwise, it returns an empty `Result`.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `img` | `const QImage &` | The image that potentially contains one or more barcodes to decode. During decoding, the method uses the image’s cache key to store or reuse previous results. |
| `hint` | `BarcodeDecoder::BarcodeTypes` | A bitmask describing the types of barcodes the caller is interested in. `Any` represents all supported barcode types; passing `None` disables decoding. |

## Returns
| Type | Description |
| --- | --- |
| `BarcodeDecoder::Result` | If decoding succeeds and at least one decoded barcode type matches the provided hint, a populated `Result` is returned. Otherwise, an empty `Result` is returned (e.g., when the hint is `None`, the image is null, no barcode is found, or the decoded types fall outside the request). |

## Exceptions / Errors
- None explicitly thrown by this method. However, it gracefully handles early exit cases:
  - Returns an empty `Result` if `hint` does not request any barcode types (`(hint & Any) == None`).
  - Returns an empty `Result` if the provided image is null (`img.isNull()`).
- Any underlying decoding failure is represented by receiving an empty or non-matching `Result` instead of an exception.

## Examples

### Example 1: Decode QR-code from an image
```cpp
QImage image("qr_code.png");
BarcodeDecoder decoder;

auto result = decoder.decode(image, BarcodeDecoder::BarcodeType::QR);
if (!result.data.empty()) {
    qDebug() << "Decoded QR data:" << QString::fromStdString(result.data);
} else {
    qDebug() << "No QR code detected or the image did not match the hints.";
}
```

### Example 2: Attempt to decode any barcode type, reusing cache
```cpp
QImage image("multi_barcode.png");
BarcodeDecoder decoder;

// First attempt: will populate cache
auto firstResult = decoder.decode(image, BarcodeDecoder::Any);
// Later attempt: reuses cache if image unchanged
auto secondResult = decoder.decode(image, BarcodeDecoder::Any);
```

## Notes
- The decoder uses an internal cache (`m_cache`) keyed by `img.cacheKey()`. This helps prevent re-decoding the same image repeatedly.
- When multiple cached results exist for an image, this method returns an empty `Result`. It only decodes and returns the foremost cached result.
- Decoding occurs lazily via `decodeIfNeeded`, ensuring the operation happens only when the cache is empty or stale.
- The method enforces that the returned `Result` must have at least one positive barcode type in common with the requested `hint`; otherwise, it returns an empty result to signify a mismatch.
- Passing `hint = BarcodeDecoder::Any` is the most permissive option and will accept any decoded barcode type, while `None` disables decoding altogether.
```



# decodeMulti

```markdown
# `BarcodeDecoder::decodeMulti`

## Overview
`decodeMulti` attempts to decode all barcodes present in the given `QImage`, using the specified set of barcode type hints. It caches previous decoding results keyed by the image's cache key to avoid redundant work. This function is intended for use when multiple barcodes might exist within a single image, and it respects the caller’s barcode-type preferences via the `hint` mask.

## Parameters
| Name   | Type                            | Description                                                                 |
|--------|---------------------------------|-----------------------------------------------------------------------------|
| `img`  | `const QImage &`                | The image containing one or more barcodes to decode. Must not be null.      |
| `hint` | `BarcodeDecoder::BarcodeTypes`  | Bitmask specifying which barcode formats should be considered during decoding. `Any` indicates all supported types, whereas a value of `None` disables matching entirely. |

## Returns
`std::vector<BarcodeDecoder::Result>`  
A vector of decoded `Result` objects. If no barcodes match the requested `hint` types or the image is null/`None` is passed, an empty vector is returned. When only one cached result exists but it does not satisfy the requested hints (its `positive` mask does not overlap with `hint`), an empty vector is returned as well.

## Exceptions/Errors
- No exceptions are thrown directly by this method.
- Internally, `decodeMultiIfNeeded` may fail silently (e.g., when decoding fails or the image cannot be processed), resulting in an empty result vector.
- Passing `hint == None` or a null image causes the function to short-circuit and return an empty vector immediately.

## Examples
```cpp
QImage image("multi_barcode.png");
BarcodeDecoder decoder;
auto results = decoder.decodeMulti(image, BarcodeDecoder::Any);
for (const auto &result : results) {
    qDebug() << "Format:" << result.format << "Data:" << result.text;
}
```

```cpp
QImage image("pdf417_and_qr.png");
auto hints = BarcodeDecoder::PDF417 | BarcodeDecoder::QRCode;
auto selectedResults = decoder.decodeMulti(image, hints);
if (selectedResults.empty()) {
    qWarning() << "No matching barcodes found for the requested types.";
}
```

## Notes
- Results are cached per image using `QImage::cacheKey()`. Multiple calls with the same image and hint combination avoid redundant decoding work.
- The cache contains per-image results regardless of the `hint`. After decoding, the function re-validates whether the cached results actually match the requested hint mask (`positive` field in each result), and can return an empty vector even if cached data exists.
- Passing `hint == None` short-circuits: no decoding occurs, and an empty vector is returned immediately.
- Ensure the `QImage` is valid (non-null) before calling; otherwise, you get an immediate empty result.
```

# decodeBinary

```markdown
# `BarcodeDecoder::decodeBinary`

---

## Overview

`decodeBinary` is a member function of the `BarcodeDecoder` class that decodes a barcode (e.g. QR Code, EAN‑13, Code 128, etc.) from a Qt image and returns the raw binary payload as a `QByteArray`. Internally, it delegates to the more general `decode(const QImage&, BarcodeTypes)` method and simply extracts the underlying byte‐array representation of the decoded result.

---

## Declaration

```cpp
QByteArray decodeBinary(const QImage &img,
                        BarcodeDecoder::BarcodeTypes hint) const;
```

---

## Parameters

| Name  | Type                                  | Description                                                                                           |
|:-----:|:--------------------------------------|:------------------------------------------------------------------------------------------------------|
| `img` | `const QImage &`                      | The source image containing the barcode to decode. Supported formats are grayscale and RGB.            |
| `hint`| `BarcodeDecoder::BarcodeTypes`        | A bitmask hint indicating which barcode formats to attempt (e.g. `QR_CODE`, `EAN_13`, `CODE_128`, etc.).<br>Providing a hint can speed up decoding and improve reliability. |

---

## Returns

**Type:** `QByteArray`

A byte array containing the raw binary payload extracted from the first successfully decoded barcode in the image.  
- If decoding succeeds, the payload is returned verbatim (no interpretation as text).  
- If no barcode is found or decoding fails non‑critically, an empty `QByteArray` is returned.

---

## Exceptions / Error Handling

- Any exceptions thrown by the underlying `decode(const QImage&, BarcodeTypes)` call (for example, due to severe image‐format errors, resource allocation failures, or internal algorithm issues) will propagate through `decodeBinary`.
- The caller should be prepared to catch standard exceptions such as `std::runtime_error`, `std::invalid_argument`, or any custom exception types used by the decoder engine.
- Note that a non‑exceptional “no‐barcode‐found” scenario is simply signaled by returning an empty `QByteArray`.

---

## Examples

### Example 1 – Decoding a QR Code and Saving Binary Payload

```cpp
#include "BarcodeDecoder.h"
#include <QImage>
#include <QFile>
#include <QDebug>

int main()
{
    // Load an image that contains a QR code encoding arbitrary binary data.
    QImage qrImage(":/resources/my_qr_image.png");
    if (qrImage.isNull()) {
        qCritical() << "Failed to load image.";
        return -1;
    }

    BarcodeDecoder decoder;
    QByteArray payload;
    
    try {
        payload = decoder.decodeBinary(qrImage, BarcodeDecoder::QR_CODE);
    }
    catch (const std::exception &ex) {
        qCritical() << "Decoding error:" << ex.what();
        return -1;
    }

    if (payload.isEmpty()) {
        qWarning() << "No QR code found or payload is empty.";
        return 0;
    }

    // Write the binary payload to a file
    QFile outFile("decoded_payload.bin");
    if (outFile.open(QIODevice::WriteOnly)) {
        outFile.write(payload);
        outFile.close();
        qDebug() << "Payload successfully written to decoded_payload.bin";
    } else {
        qCritical() << "Could not open output file for writing.";
    }

    return 0;
}
```

---

### Example 2 – Attempting Multiple Barcode Formats

```cpp
#include "BarcodeDecoder.h"
#include <QImage>
#include <QDebug>

int main()
{
    // Image may contain either a Code 128 or EAN‑13 barcode.
    QImage img(":/images/multi_format_barcode.png");
    if (img.isNull()) {
        qCritical() << "Failed to load image.";
        return -1;
    }

    // Combine hints to try both formats in one pass.
    BarcodeDecoder::BarcodeTypes hint = BarcodeDecoder::CODE_128 | BarcodeDecoder::EAN_13;
    BarcodeDecoder decoder;
    QByteArray result;

    try {
        result = decoder.decodeBinary(img, hint);
    }
    catch (const std::exception &ex) {
        qCritical() << "Decoding exception:" << ex.what();
        return -1;
    }

    if (!result.isEmpty()) {
        qDebug() << "Decoded binary data (" << result.size() << " bytes):";
        qDebug().noquote() << result.toHex(' ');
    } else {
        qWarning() << "Failed to decode any supported barcode format.";
    }

    return 0;
}
```

---

## Notes

- **Internal delegation.**  
  `decodeBinary` simply calls `decode(const QImage&, BarcodeTypes)` and invokes `.toByteArray()` on its result. All parsing, error‑checking, and validation occur inside that underlying routine.

- **Text vs. Binary.**  
  If you only need a textual (UTF‑8) result, consider using a hypothetical `decodeText(...)` or convert the returned `QByteArray` with `QString::fromUtf8()`.

- **Performance considerations.**  
  Supplying an accurate `hint` bitmask can significantly speed up decoding, especially on high‑resolution images or when multiple barcode standards are supported by the library.

- **Thread safety.**  
  The method is declared `const` and does not modify shared state. Separate `BarcodeDecoder` instances can be used concurrently across threads without additional synchronization.

- **Image preconditions.**  
  For best results, feed the decoder a clean, well‑lit, non‑compressed image. If your source is in a different color space or suffers heavy compression artifacts, convert or preprocess (e.g. binarize, denoise) before calling `decodeBinary`.

- **Empty‐payload edge case.**  
  An empty `QByteArray` may indicate either “no barcode found” or “barcode with zero‐length payload.” If you need to distinguish these cases, use the lower‑level `decode(...)` API directly and inspect its error/status code.
```


# decodeString

```markdown
# `BarcodeDecoder::decodeString`

---

## Overview

`decodeString` is a convenience method of the `BarcodeDecoder` class that scans a `QImage` for a barcode (or other machine‑readable symbol) and returns the decoded identifier as a `QString`. Internally, it delegates to the core `decode` routine to obtain an `Id` object and then invokes `Id::toString()` to serialize that identifier.

---

## Declaration

```cpp
QString BarcodeDecoder::decodeString(
    const QImage& img,
    BarcodeDecoder::BarcodeTypes hint
) const;
```

---

## Parameters

| Name   | Type                                    | Description                                                                  |
|:------:|:---------------------------------------:|:----------------------------------------------------------------------------:|
| `img`  | `const QImage&`                         | Reference to the image containing the barcode (e.g., a photo or scan).        |
| `hint` | `BarcodeDecoder::BarcodeTypes` _(enum)_ | Enumeration value hinting at the expected barcode symbology or code type.     |

---

## Return Value

**Type:** `QString`

A `QString` representation of the decoded identifier. This is produced by calling `toString()` on the `Id` object returned by the underlying `decode` function.

---

## Exceptions / Error Handling

- All exceptions thrown by `decode(img, hint)` (e.g. if no valid barcode is found or if the barcode format is invalid) will propagate through `decodeString`.
- Typical exceptions include `std::invalid_argument` or custom exceptions thrown during parsing/validation in the `Id` constructor.
- No exceptions are thrown directly by `toString()`, but malformed `Id` instances should have already triggered exceptions in the decoding stage.

---

## Examples

### Example 1 – Basic Usage

```cpp
#include "BarcodeDecoder.h"
#include <QImage>
#include <QDebug>

int main()
{
    // Load an image containing a QR‑code:
    QImage barcodeImage(":/assets/sample_qrcode.png");
    BarcodeDecoder decoder;

    try {
        // Attempt to decode as a QR code:
        QString result = decoder.decodeString(barcodeImage, BarcodeDecoder::QRCode);
        qDebug() << "Decoded barcode string:" << result;
    }
    catch (const std::exception& e) {
        qWarning() << "Barcode decoding failed:" << e.what();
    }

    return 0;
}
```

### Example 2 – Trying Multiple Symbologies

```cpp
#include "BarcodeDecoder.h"
#include <QImage>
#include <QDebug>
#include <vector>

void processBatch(const std::vector<QImage>& images)
{
    BarcodeDecoder decoder;
    for (const auto& img : images) {
        // Try EAN‑13 first, then Code128
        for (auto type : { BarcodeDecoder::EAN13, BarcodeDecoder::Code128 }) {
            try {
                QString decoded = decoder.decodeString(img, type);
                qDebug() << "Decoded"
                         << (type == BarcodeDecoder::EAN13 ? "EAN-13:" : "Code128:")
                         << decoded;
                break;  // Stop after the first successful decode
            }
            catch (const std::exception&) {
                // If this type fails, try the next one
            }
        }
    }
}
```

---

## Notes

- **One‑liner implementation.**  
  ```cpp
  QString decodeString(const QImage& img, BarcodeTypes hint) const {
      return decode(img, hint).toString();
  }
  ```
- **Dependency on `decode`.**  
  See the `decode(const QImage&, BarcodeTypes)` documentation for details on barcode scanning, error handling, and `Id`‑object construction.
- **Thread safety.**  
  This method is `const` and does not modify internal state. It is thread‑safe provided that the input `QImage` is not mutated concurrently.
- **Performance.**  
  Only a single `Id` object is constructed and converted to a string. The dominant cost lies in the image‐scanning and parsing logic inside `decode()`.
- **Error propagation.**  
  Wrap calls to `decodeString` in a try‑catch block if you need to handle decoding or format errors gracefully.
```

# clearCache

# `BarcodeDecoder::clearCache()`

## Overview
Clears the internal cache of previously decoded barcodes.  
`BarcodeDecoder` implementations often cache intermediate results (e.g., normalized images, decode hints, or lookups) to speed up repeated decoding of the same or similar inputs. Calling `clearCache()` forces the decoder to drop all cached data and start fresh on subsequent decode requests.

---

## Declaration

```cpp
class BarcodeDecoder
{
public:
    /// Clears all entries in the internal decode cache.
    void clearCache();
    // …
};
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                        |
|:-----------:|------------------------------------|
| `void`      | Does not return a value. Always succeeds (barring low‑level exceptions). |

---

## Exceptions / Error Conditions

- **No explicit exceptions** are thrown by `clearCache()` itself.
- Underlying STL container operations (e.g., `std::vector::clear()` or `std::unordered_map::clear()`) are **no‑throw** for typical element types.  
- If stored elements’ destructors throw (which is highly discouraged), those exceptions will propagate according to normal C++ destructor‑invocation rules.

---

## Usage Examples

### Example 1: Basic Decode & Cache Reset
```cpp
#include "BarcodeDecoder.h"
#include <iostream>

int main()
{
    BarcodeDecoder decoder;

    // First decode: result is cached internally
    std::string code1 = decoder.decodeFromImage("barcode1.png");
    std::cout << "First decode: " << code1 << "\n";

    // Second decode of the same image: served from cache
    std::string code1_cached = decoder.decodeFromImage("barcode1.png");
    std::cout << "Second decode (cached): " << code1_cached << "\n";

    // Clear the cache to force a fresh decode next time
    decoder.clearCache();

    // Now this decode will recompute instead of hitting the cache
    std::string code1_fresh = decoder.decodeFromImage("barcode1.png");
    std::cout << "After clearCache(): " << code1_fresh << "\n";

    return 0;
}
```

### Example 2: Periodic Cache Flush in a Long‑Running Service
```cpp
#include "BarcodeDecoder.h"
#include <thread>
#include <chrono>

int main()
{
    BarcodeDecoder decoder;

    // Launch a background thread to flush cache every hour
    std::thread cacheFlusher([&decoder]() {
        using namespace std::chrono_literals;
        while (true) {
            std::this_thread::sleep_for(1h);
            decoder.clearCache();
            std::cout << "[CacheFlusher] Cleared barcode decode cache." << std::endl;
        }
    });

    // Main loop: decode incoming frames
    while (/* service is running */) {
        auto frame = acquireNextFrame();
        auto result = decoder.decodeFromFrame(frame);
        if (!result.empty()) {
            std::cout << "Decoded: " << result << std::endl;
        }
    }

    cacheFlusher.join();
    return 0;
}
```

---

## Notes

- **Thread Safety**  
  - `clearCache()` is not inherently thread-safe in all implementations. If multiple threads call `decodeFrom*()` concurrently with `clearCache()`, protect the calls via an external mutex or use a thread‑safe wrapper around `BarcodeDecoder`.
- **Performance Considerations**  
  - Frequent or unnecessary cache clears may degrade performance, especially if decoding is expensive. Use judiciously (e.g., after a known context switch or periodic maintenance).
- **Memory Usage**  
  - Clearing the cache frees up memory held by cached entries. Useful in long‑running processes to avoid unbounded memory growth.
- **Exception Guarantees**  
  - Generally provides the strong exception guarantee (either clears successfully, or no state change if an exception occurs in element destructors).

---

*Document generated on …*

# isPlausibleSize

```markdown
# `isPlausibleSize`

## Overview
`BarcodeDecoder::isPlausibleSize` evaluates whether an input image size is within acceptable bounds for barcode decoding. It normalizes the dimensions to landscape orientation (ensuring `width >= height`) and checks against preset minimum and maximum source image dimensions. When either the normal size constraints are met or the caller explicitly allows ignoring the aspect ratio, the provided `hint` is returned; otherwise, the function returns `None` to signal that the frame is too small, too large, or otherwise unsuitable for processing.

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `width` | `int` | The width of the source image (will be interpreted as the longer side after normalization). |
| `height` | `int` | The height of the source image (will be interpreted as the shorter side after normalization). |
| `hint` | `BarcodeDecoder::BarcodeTypes` | Decoder hints or flags that describe which barcode types should be considered. This value is returned unchanged when the size is deemed plausible. The special flag `IgnoreAspectRatio` can override the maximum dimension checks. |

## Returns
| Type | Description |
|------|-------------|
| `BarcodeDecoder::BarcodeTypes` | Returns the supplied `hint` when the normalized size is within the acceptable minimum and maximum bounds, or when `IgnoreAspectRatio` is set. Returns `None` otherwise, indicating that the image size is not suitable for decoding. |

## Exceptions/Errors
- This function does not throw exceptions.
- It relies on predefined constants (`MinSourceImageWidth`, `MinSourceImageHeight`, `MaxSourceImageWidth`, `MaxSourceImageHeight`) being valid. Ensure these are properly initialized before calling.

## Examples
```cpp
// Example 1: Valid size within bounds
auto result = decoder.isPlausibleSize(480, 320, BarcodeDecoder::BarcodeTypes::EAN13);
if (result != BarcodeDecoder::None) {
    // proceed with decoding
}
```

```cpp
// Example 2: Width/height too large but overriding aspect ratio check
auto result = decoder.isPlausibleSize(5000, 4000, BarcodeDecoder::BarcodeTypes::QrCode | BarcodeDecoder::IgnoreAspectRatio);
if (result != BarcodeDecoder::None) {
    // decoder accepts large frame due to IgnoreAspectRatio hint
}
```

## Notes
- The function normalizes the dimensions so the larger value is treated as `width`; this simplifies comparison against fixed minimum/maximum thresholds.
- `MinSourceImageWidth` and `MinSourceImageHeight` enforce a lower bound to avoid processing very small frames.
- `MaxSourceImageWidth` and `MaxSourceImageHeight` enforce an upper bound to skip impractically large images, but these checks can be bypassed with the `IgnoreAspectRatio` hint.
- Returning `hint` allows the caller to maintain a consistent set of decoder preferences when the size is acceptable.
```

# isPlausibleAspectRatio

```markdown
# `isPlausibleAspectRatio`

## Overview
Determines which barcode types remain plausible for a given image aspect ratio. The method analyzes the provided width and height, optionally ignoring or filtering out barcode families based on their expected aspect ratio ranges. It is typically used as a pre-filtering step to rule out unlikely barcode types and focus decoding efforts.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `width` | `int` | Width of the detected candidate barcode region, in pixels. |
| `height` | `int` | Height of the detected candidate barcode region, in pixels. |
| `hint` | `BarcodeDecoder::BarcodeTypes` | Bitmask representing the currently allowed barcode types (e.g., QR, Aztec, PDF417, 1D). Specific values such as `IgnoreAspectRatio`, `AnySquare`, `PDF417`, and `Any1D` control filtering behavior. |

## Returns
`BarcodeDecoder::BarcodeTypes`  
A potentially constrained bitmask indicating which barcode types still remain plausible after evaluating the normalized aspect ratio. If aspect-ratio filtering eliminates certain families, their bits are cleared from the returned hint.

## Exceptions / Errors
- This function does not throw exceptions and performs no explicit error checking. It relies on the caller to pass valid (positive) dimensions and an initialized `hint`.

## Examples
```cpp
// Example 1: Filtering a square-like region that might be a QR code or Aztec symbol
BarcodeDecoder::BarcodeTypes candidates = BarcodeDecoder::AnySquare | BarcodeDecoder::PDF417;
candidates = decoder.isPlausibleAspectRatio(500, 480, candidates);
// Small aspect ratio close to 1 removes the PDF417 bit, leaving square symbologies only.
```

```cpp
// Example 2: Tall rectangle likely representing a 1D barcode
BarcodeDecoder::BarcodeTypes candidates = BarcodeDecoder::Any1D | BarcodeDecoder::PDF417;
candidates = decoder.isPlausibleAspectRatio(120, 600, candidates);
// Normalizing and evaluating the high aspect ratio removes PDF417 if outside its range,
// preserving only 1D barcode candidates.
```

## Notes
- The method first checks for the `IgnoreAspectRatio` flag: if set, aspect ratio filtering is bypassed and the original hint is returned unchanged.
- Width and height values are normalized to landscape orientation (width ≥ height) before computing the aspect ratio.
- The method compares the calculated ratio against several predefined constants (`SQUARE_MAX_ASPECT`, `PDF417_MIN_ASPECT`, `PDF417_MAX_ASPECT`, `ANY1D_MIN_ASPECT`, `ANY1D_MAX_ASPECT`) to clear incompatible barcode type bits.
- It assumes that constants like `AnySquare`, `PDF417`, and `Any1D` are defined and represent corresponding barcode type masks.
- Since the function performs bitmask operations, callers can combine multiple barcode type hints and interpret the resulting mask to guide decoding strategies.
```

# maybeBarcode

# `maybeBarcode`

## Overview
`maybeBarcode` serves as a lightweight gatekeeper that determines whether a detected region has both a plausible size and a plausible aspect ratio for one or more barcode families. It composes the results of `isPlausibleSize` and `isPlausibleAspectRatio`, returning only the barcode type bits that remain valid after both pre-checks. This allows the decoder to quickly eliminate unlikely candidates before committing to heavier decoding workflows.

## Parameters

| Name   | Type | Description |
|--------|------|-------------|
| `width` | `int` | Width of the detected candidate region in pixels (interpreted as the longer edge after normalization inside helper functions). |
| `height` | `int` | Height of the detected candidate region in pixels (interpreted as the shorter edge after normalization inside helper functions). |
| `hint` | `BarcodeDecoder::BarcodeTypes` | Bitmask representing the barcode families that are currently acceptable. This hint propagates through both size and aspect ratio filtering and can include special flags such as `IgnoreAspectRatio`. |

## Returns
`BarcodeDecoder::BarcodeTypes`  
A bitmask containing only those barcode types that survived both the size and aspect ratio plausibility checks. If either check rejects the region (e.g., size out of range), the corresponding bits are cleared, potentially resulting in `None`.

## Exceptions / Errors
- This function does not throw exceptions.
- It assumes the caller supplies positive dimensions and a valid `hint`. Any invalid inputs may make the helper functions return `None` or an unexpected mask, but no explicit error handling is performed.

## Examples

```cpp
// Example 1: Start with a broad set of candidates, then narrow down
auto hint = BarcodeDecoder::AnySquare | BarcodeDecoder::PDF417 | BarcodeDecoder::Any1D;
auto candidates = decoder.maybeBarcode(640, 480, hint);
// If the region is square-ish, PDF417 may be cleared, leaving only square symbologies and 1D if plausible.
```

```cpp
// Example 2: Enforce stricter filtering for a tall, narrow region expected to be 1D
auto candidates = decoder.maybeBarcode(80, 600, BarcodeDecoder::Any1D | BarcodeDecoder::PDF417);
// Tall aspect ratio and size filtering may clear PDF417, leaving only 1D barcodes for decoding.
```

```cpp
// Example 3: Allow ignoring aspect ratio while still requiring size plausibility
auto hint = BarcodeDecoder::QR | BarcodeDecoder::IgnoreAspectRatio;
auto candidates = decoder.maybeBarcode(1200, 1000, hint);
// Because IgnoreAspectRatio is set, aspect ratio filtering is skipped but size constraints remain enforced.
```

## Notes
- The function performs a logical conjunction of the two helper results: `isPlausibleSize` must first confirm the normalized dimensions are within defined minimum/maximum bounds (unless `IgnoreAspectRatio` overrides the upper bound), and `isPlausibleAspectRatio` must then validate the normalized aspect ratio against predefined ranges for each barcode family.
- Each helper returns the input `hint` with incompatible bits cleared rather than throwing; `maybeBarcode` further reduces that mask by applying both filters sequentially.
- Callers can combine multiple barcode type flags in `hint` to represent complex decoding strategies; the returned mask should be interpreted as the remaining viable families for the current region.
- Because both helpers normalize dimensions to landscape orientation (larger value treated as width), the caller does not need to pre-sort the input width/height before invoking `maybeBarcode`.

# typeToFormats

# `typeToFormats`

Converts a set of internal barcode type flags (`BarcodeDecoder::BarcodeTypes`) to the corresponding ZXing barcode format flags (`ZXing::BarcodeFormats`) by consulting a predefined mapping table.

---

## Overview

`typeToFormats` is a utility function that translates the internal representation of barcode types used by `BarcodeDecoder` into the ZXing library’s `ZXing::BarcodeFormats` bitmask. This enables the decoder to invoke the underlying ZXing decoding routines with the correct format flags.

---

## Function Signature

```cpp
static auto typeToFormats(BarcodeDecoder::BarcodeTypes types) -> ZXing::BarcodeFormats;
```

---

## Parameters

| Name   | Type                                    | Description                                                                                                                                              |
|--------|-----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `types`| `BarcodeDecoder::BarcodeTypes`          | A bitmask specifying one or more barcode types supported by the internal `BarcodeDecoder`. Each bit in this mask corresponds to a specific barcode symbology. |

---

## Returns

| Type                     | Description                                                                                           |
|--------------------------|-------------------------------------------------------------------------------------------------------|
| `ZXing::BarcodeFormats`  | A bitmask of ZXing barcode format flags. The returned value is the bitwise OR of all ZXing formats that map to the input `types`. |

---

## Exceptions / Errors

This function does **not** throw exceptions and does not perform any dynamic memory allocation. It simply iterates over a static mapping table and accumulates flags.

---

## Detailed Description

Internally, the function relies on a compile-time/static structure named `zxing_format_map`, which associates each `BarcodeDecoder::BarcodeTypes` value with a corresponding `ZXing::BarcodeFormats` value:

```cpp
// Pseudo-definition of the mapping table (for illustration only)
static constexpr struct {
    BarcodeDecoder::BarcodeTypes type;
    ZXing::BarcodeFormats       zxingType;
} zxing_format_map[] = {
    { BarcodeDecoder::BarcodeTypes::EAN13,    ZXing::BarcodeFormat::Ean13 },
    { BarcodeDecoder::BarcodeTypes::UPC_A,    ZXing::BarcodeFormat::Upca },
    { /* ... more mappings ... */ }
};
```

The function iterates over this table and, for each entry, checks if the requested `types` bitmask includes that entry’s `type`. If so, it adds (`|=`) the corresponding ZXing format to the resulting bitmask.

---

## Notes

- **Performance**: The work complexity is proportional to the size of `zxing_format_map`. Because the table is typically small (just a handful of symbologies), this operation is very fast.
- **Extensibility**: To support additional barcode symbologies, simply extend the `zxing_format_map` with new pairs of (`BarcodeDecoder::BarcodeTypes`, `ZXing::BarcodeFormats`).
- **Zero-value handling**: If `types` is zero or contains no recognized bits, the function returns an empty `ZXing::BarcodeFormats` (i.e., no formats enabled).

---

## Examples

### Example 1: Converting a single barcode type

```cpp
#include <iostream>
#include "BarcodeDecoder.h"  // Defines BarcodeDecoder::BarcodeTypes
#include <ZXing/BarcodeFormat.h>

int main() {
    // Suppose we only want to decode EAN-13 barcodes
    BarcodeDecoder::BarcodeTypes requestedTypes = BarcodeDecoder::BarcodeTypes::EAN13;

    ZXing::BarcodeFormats zxFormats = typeToFormats(requestedTypes);

    // zxFormats now contains ZXing::BarcodeFormat::Ean13
    std::cout << "ZXing format flags: " << zxFormats << std::endl;
    return 0;
}
```

### Example 2: Converting multiple barcode types

```cpp
#include <iostream>
#include "BarcodeDecoder.h"
#include <ZXing/BarcodeFormat.h>

int main() {
    // Combine UPC-A and QR code decoding
    auto requestedTypes = BarcodeDecoder::BarcodeTypes::UPC_A
                        | BarcodeDecoder::BarcodeTypes::QRCODE;

    ZXing::BarcodeFormats zxFormats = typeToFormats(requestedTypes);

    // zxFormats now contains the bitwise OR of ZXing::BarcodeFormat::Upca and ZXing::BarcodeFormat::QrCode
    if (zxFormats & ZXing::BarcodeFormat::QrCode) {
        std::cout << "QR code decoding enabled." << std::endl;
    }
    if (zxFormats & ZXing::BarcodeFormat::Upca) {
        std::cout << "UPC-A decoding enabled." << std::endl;
    }
    return 0;
}
```

---

*Document generated on [Date]*  
*© [Your Company / Project Name], All rights reserved.*

# formatToType

```markdown
# `formatToType`

Map a ZXing barcode format to the internal `BarcodeDecoder::BarcodeType` enumeration.

---

## Overview

The `formatToType` function translates a barcode format defined by the ZXing library (`ZXing::BarcodeFormat`) into the corresponding `BarcodeDecoder::BarcodeType`. It iterates through a pre‑defined lookup table (`zxing_format_map`) and returns the matching internal type. If no match is found, it returns `BarcodeDecoder::None`.

This mapping is essential when you receive decoding results from ZXing and need to handle them using your application’s own barcode‐type identifiers.

---

## Function Signature

```cpp
BarcodeDecoder::BarcodeType formatToType(ZXing::BarcodeFormat format);
```

---

## Parameters

| Name     | Type                      | Description                                                           |
|:---------|:--------------------------|:----------------------------------------------------------------------|
| `format` | `ZXing::BarcodeFormat`    | The ZXing barcode format value you want to convert to an internal type. |

---

## Return Value

| Type                            | Description                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------|
| `BarcodeDecoder::BarcodeType`   | The corresponding internal barcode type if found in the lookup map; otherwise `None`.        |

---

## Exceptions / Errors

This function does **not** throw exceptions:

- If the input format is not present in the `zxing_format_map`, the function simply returns `BarcodeDecoder::None`.
- Access to `zxing_format_map` assumes it is properly initialized. If `zxing_format_map` is uninitialized or empty, the function still returns `BarcodeDecoder::None` safely.

---

## Usage Examples

Below are two practical examples showcasing how to call `formatToType` in common scenarios:

### Example 1: Standard Decode Flow

```cpp
#include "BarcodeDecoder.h"
#include <zxing/BarcodeFormat.h>

// Suppose you have already decoded an image via ZXing and obtained its format:
ZXing::BarcodeFormat zxingFormat = ZXing::BarcodeFormat::QR_CODE;

// Convert to your internal type:
BarcodeDecoder::BarcodeType myType = formatToType(zxingFormat);

if (myType == BarcodeDecoder::QR) {
    std::cout << "Detected a QR Code!" << std::endl;
} else if (myType == BarcodeDecoder::None) {
    std::cout << "Unrecognized or unsupported barcode format." << std::endl;
}
```

### Example 2: Bulk Format Conversion

```cpp
#include "BarcodeDecoder.h"
#include <zxing/BarcodeFormat.h>
#include <vector>

// A batch of ZXing formats returned by a multi-scan:
std::vector<ZXing::BarcodeFormat> batchFormats = {
    ZXing::BarcodeFormat::CODE_128,
    ZXing::BarcodeFormat::EAN_13,
    ZXing::BarcodeFormat::UPC_A,
    ZXing::BarcodeFormat::PDF_417 // Assume PDF_417 is unsupported in our map
};

for (auto fmt : batchFormats) {
    BarcodeDecoder::BarcodeType type = formatToType(fmt);
    std::cout << "ZXing format " << static_cast<int>(fmt)
              << " maps to internal type " << static_cast<int>(type) << "\n";
}
// Expected output (example):
// ZXing format 3 maps to internal type 4
// ZXing format 5 maps to internal type 2
// ZXing format 9 maps to internal type 3
// ZXing format 12 maps to internal type 0  <-- None
```

---

## Notes

- **Lookup Table**  
  The conversion relies on a globally defined or statically initialized `zxing_format_map`. Each entry typically pairs a `ZXing::BarcodeFormat` with your own `BarcodeDecoder::BarcodeType`. Example entry in the map:

  ```cpp
  struct FormatMapEntry {
      ZXing::BarcodeFormat zxingType;
      BarcodeDecoder::BarcodeType type;
  };

  static const std::vector<FormatMapEntry> zxing_format_map = {
      { ZXing::BarcodeFormat::QR_CODE,    BarcodeDecoder::QR    },
      { ZXing::BarcodeFormat::CODE_128,   BarcodeDecoder::Code128 },
      { ZXing::BarcodeFormat::EAN_13,     BarcodeDecoder::Ean13 },
      // ... other mappings ...
  };
  ```

- **Thread Safety**  
  If `zxing_format_map` is immutable (e.g., `const` and fully initialized before any threads access it), `formatToType` is thread‑safe.

- **Performance**  
  The function performs a linear search on `zxing_format_map`. If the map grows large, consider using an `std::unordered_map<ZXing::BarcodeFormat, BarcodeDecoder::BarcodeType>` for O(1) lookups.

- **Default Behavior**  
  Returning `BarcodeDecoder::None` provides a clear sentinel value indicating an unsupported or unknown format. Ensure calling code checks for `None` before proceeding to decode payloads or metadata.

---

*Document generated by the BarcodeDecoder team.*
```

# zxingImageFormat

## `zxingImageFormat`

### Overview
`zxingImageFormat` maps Qt’s `QImage::Format` enumeration values to the corresponding ZXing image formats. This function allows interoperability between Qt image representations and ZXing’s decoding pipeline by translating pixel layout expectations, taking into account endianness and ZXing version differences. It is typically used before passing `QImage` data to ZXing decoding routines.

### Parameters

| Name   | Type              | Description |
|--------|-------------------|-------------|
| `format` | `QImage::Format` | The Qt image format that needs to be translated into a ZXing format. Accepted values include common formats such as `Format_ARGB32`, `Format_RGB32`, `Format_RGB888`, `Format_RGBX8888`, `Format_RGBA8888`, and `Format_Grayscale8`. |

### Returns
`ZXing::ImageFormat` — The equivalent ZXing image format. Returns one of:
- `ZXing::ImageFormat::RGBA` or `ZXing::ImageFormat::RGBX` for 32-bit color formats, depending on ZXing version and byte order.
- `ZXing::ImageFormat::XRGB` for big-endian builds of 32-bit formats.
- `ZXing::ImageFormat::RGB` for `Format_RGB888`.
- `ZXing::ImageFormat::Lum` for grayscale images.
- `ZXing::ImageFormat::None` if the format is not recognized.

### Exceptions/Errors
- None. The function defaults to `ZXing::ImageFormat::None` for unsupported formats and guards against unreachable code paths with `Q_UNREACHABLE()`.

### Examples

#### Example 1: Preparing an ARGB32 image for ZXing decoding
```cpp
QImage image = QImage::fromData(...); // Suppose this is Format_ARGB32
ZXing::ImageFormat format = zxingImageFormat(image.format());

if (format != ZXing::ImageFormat::None) {
    ZXing::ImageView view(image.bits(), image.width(), image.height(), format);
    auto result = ZXing::ReadBarcode(view);
}
```

#### Example 2: Handling grayscale images
```cpp
QImage grayscaleImage(640, 480, QImage::Format_Grayscale8);
ZXing::ImageFormat format = zxingImageFormat(grayscaleImage.format());
// format will be ZXing::ImageFormat::Lum

ZXing::ImageView view(grayscaleImage.bits(), grayscaleImage.width(), grayscaleImage.height(), format);
auto result = ZXing::ReadBarcode(view);
```

### Notes
- Endianness sensitivity: On little-endian platforms, 32-bit ARGB/RGB formats are mapped to `RGBA` (or `RGBX` for older ZXing versions). On big-endian platforms, they map to `XRGB`.
- ZXing version compatibility: For versions prior to 2.3.0, `Format_ARGB32`/`Format_RGB32` and similar 32-bit formats are treated as `RGBX` to align with ZXing’s expectations for unused alpha bytes.
- Unsupported formats gracefully fall through to `ZXing::ImageFormat::None`, allowing callers to detect and handle unsupported images before passing them to ZXing.
- The `Q_UNREACHABLE()` call is defensive and indicates that all enum cases should be handled; it will catch future additions during development (it should never execute at runtime with current enumeration values).

# zxingImageView

## `zxingImageView`

### Overview
`zxingImageView` is a helper that bridges Qt’s `QImage` data with ZXing’s decoding interfaces. It constructs a `ZXing::ImageView` by reusing the raw pixel buffer held by the `QImage`, propagating the image dimensions, stride, and pixel format translated for ZXing via `zxingImageFormat`. This allows calling code to hand a `QImage` directly into ZXing decode routines without manual unpacking or format translation.

### Parameters

| Name | Type | Description |
|------|------|-------------|
| `img` | `const QImage &` | The Qt image whose pixels should be interpreted by ZXing. The caller must ensure that the image’s data remains valid for the lifetime of the returned `ZXing::ImageView`. |

### Returns
`ZXing::ImageView` — A ZXing-compatible view of the provided `QImage`, constructed from its pixel buffer (`bits()`), width, height, format (translated via `zxingImageFormat`), and bytes-per-line.

### Exceptions/Errors
- None. The function performs no validation of the format or data; it relies on `zxingImageFormat` and ZXing to handle unsupported or mismatched formats downstream.

### Examples

#### Example 1: Decoding a color image
```cpp
QImage image = QImage::fromData(imageData); // e.g., Format_ARGB32
ZXing::ImageView view = zxingImageView(image);
auto result = ZXing::ReadBarcode(view);

if (result.isValid()) {
    qDebug() << "Decoded text:" << result.text();
}
```

#### Example 2: Working with a grayscale image
```cpp
QImage grayscale(640, 480, QImage::Format_Grayscale8);
grayscale.fill(Qt::gray);

ZXing::ImageView view = zxingImageView(grayscale);
auto result = ZXing::ReadBarcode(view);
if (!result.isValid()) {
    qWarning() << "Failed to decode barcode from grayscale image";
}
```

### Notes
- `zxingImageView` internally relies on `zxingImageFormat()` to translate Qt’s `QImage::Format` enums into `ZXing::ImageFormat`. Make sure the image format is supported; otherwise, `ZXing::ImageFormat::None` will propagate into the `ImageView`, and ZXing decoding will fail.
- The `QImage` object must outlive the returned `ZXing::ImageView`, since `ImageView` references the `QImage`’s internal pixel buffer (`img.bits()`).
- Because the function constructs the `ZXing::ImageView` directly from existing memory without copying, it is efficient for real-time decoding scenarios but requires careful lifetime management.
- The function assumes the image is already in a ZXing-compatible orientation and does not perform rotation or mirroring adjustments.

# applyZXingResult

# `applyZXingResult`

A static helper function that transfers the decoding output from ZXing’s `ZXing::Barcode` representation into the internal `BarcodeDecoder::Result` structure. This bridges ZXing’s rich result metadata with the application’s uniform barcode‑decoding API.

---

## Function Signature

```cpp
static void applyZXingResult(
    BarcodeDecoder::Result&      result,
    const ZXing::Barcode&        zxingResult,
    BarcodeDecoder::BarcodeTypes format
);
```

---

## Overview

`applyZXingResult` populates a `BarcodeDecoder::Result` instance using the data obtained from a ZXing barcode scan (`ZXing::Barcode`).  It copies the decoded text, raw bytes, format information, and any auxiliary metadata (error correction level, orientation, etc.) from the ZXing result into your library’s unified `Result` object.

This function is typically invoked immediately after a successful call to ZXing’s decode routines, ensuring that your application’s consumers always interact with the same `BarcodeDecoder::Result` regardless of the underlying decoding engine.

---

## Parameters

| Name            | Type                                | Description                                                                                       |
|-----------------|-------------------------------------|---------------------------------------------------------------------------------------------------|
| `result`        | `BarcodeDecoder::Result&`           | **[out]** Reference to the application’s result object to be populated.                            |
| `zxingResult`   | `const ZXing::Barcode&`             | **[in]** The raw decoding result from ZXing. Contains text, raw bytes, format, position, metadata. |
| `format`        | `BarcodeDecoder::BarcodeTypes`      | **[in]** The barcode type enumeration used by the application (e.g., `UPC_A`, `QR_CODE`, etc.).    |

---

## Return Value

`void`

This function does not return a value. Instead, it directly modifies the `result` parameter.

---

## Exceptions / Errors

- **ZXing Exceptions**: If ZXing throws any exceptions during metadata access, they will propagate through this function.
- **Invalid Input**: Passing an uninitialized or corrupted `zxingResult` may lead to undefined behavior. Always ensure `zxingResult` represents a valid, successfully decoded barcode before calling.
- **No-Op**: If `zxingResult.text()` is empty or `zxingResult.isValid()` is false, `result` will be left in its default-constructed state (or with whatever fields it had prior to invocation).

---

## Examples

### Example 1: Basic Usage After ZXing Decode

```cpp
#include "BarcodeDecoder.h"
#include <ZXing/BarcodeReader.h>
#include <ZXing/BarcodeFormats.h>
#include <ZXing/ReadResult.h>

void decodeImageWithZXing(const ZXing::ImageView& image) {
    // Perform a ZXing decode operation
    ZXing::ReadResult zxingRead = ZXing::ReadBarcode(image, ZXing::BarcodeFormats::All);

    if (zxingRead.isValid()) {
        BarcodeDecoder::Result appResult;
        // Map ZXing’s result into our internal structure
        applyZXingResult(appResult, zxingRead.barcode(), BarcodeDecoder::BarcodeTypes::QR_CODE);

        // Now appResult contains:
        //  - text
        //  - raw bytes
        //  - corner points
        //  - format (set to QR_CODE)
        //  - any metadata (orientation, ECL, etc.)
        std::cout << "Decoded text: " << appResult.text << "\n";
    } else {
        std::cerr << "No barcode found.\n";
    }
}
```

### Example 2: Integrating into a Multi-Format Pipeline

```cpp
#include "BarcodeDecoder.h"
#include <ZXing/DecodeHints.h>
#include <ZXing/ReadBarcode.h>

// A wrapper that tries multiple formats and reports the unified result
BarcodeDecoder::Result decodeAnyFormat(const ZXing::ImageView& img) {
    ZXing::DecodeHints hints;
    hints.setTryHarder(true)
         .setFormats(ZXing::BarcodeFormats::OneD | ZXing::BarcodeFormats::QR_CODE);

    ZXing::ReadResult zResult = ZXing::ReadBarcode(img, hints);
    BarcodeDecoder::Result finalResult;

    if (zResult.isValid()) {
        BarcodeDecoder::BarcodeTypes type = BarcodeDecoder::toBarcodeType(zResult.format());
        applyZXingResult(finalResult, zResult.barcode(), type);
    } else {
        finalResult.text = "";
        finalResult.format = BarcodeDecoder::BarcodeTypes::UNKNOWN;
    }

    return finalResult;
}

// Usage
// ZXing::ImageView image = ...;
// auto result = decodeAnyFormat(image);
// if (!result.text.empty()) { /* process */ }
```

---

## Notes

- **Thread Safety**: This function is stateless and safe to call concurrently, provided separate `Result` objects are written in parallel.
- **Performance**: There is no deep copy of large buffers other than ZXing’s raw byte vector; most fields are moved or shallow‑copied.
- **Extensibility**: If you add new metadata (e.g., symbology identifiers or timestamp), extend both `BarcodeDecoder::Result` and this mapping function accordingly.
- **Error Correction Level (ECL)** and **Orientation**: ZXing may supply optional metadata entries. `applyZXingResult` will include these in `result.metadata` if present.
- **Format Consistency**: The `format` parameter ensures your application’s enums remain consistent, even if ZXing’s enumeration changes.

---

> **Author’s Note:** Keep this mapping function in sync with both ZXing updates and your internal `Result` schema to avoid dropped or mis-mapped fields.

# applyZXingResult

```markdown
# `applyZXingResult`

## Overview

`applyZXingResult` bridges ZXing’s decoding output with the application’s `BarcodeDecoder::Result` structure. It inspects the ZXing `Result` object, determines whether the payload is valid, infers the appropriate content type (string vs. byte array), and populates the internal `BarcodeDecoder::Result` accordingly. Valid formats are also translated through `formatToType`, allowing downstream logic to handle the decoded barcode type consistently. When ZXing fails to decode or produces an invalid result, the function marks the corresponding format as negative.

This helper is essential in the barcode decoding pipeline: it sanitizes ZXing’s outputs, performs content-type heuristics, and aggregates positive/negative format flags used by the broader decoder.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `result` | `BarcodeDecoder::Result &` | Mutable accumulator that receives the decoded content, inferred content type flags, and format acceptance/rejection bits. |
| `zxingResult` | `const ZXing::Result &` | Source result from ZXing’s decoder. Its validity, byte/text payload, and barcode format drive the updates. |
| `format` | `BarcodeDecoder::BarcodeTypes` | The expected or attempted barcode format used to update the `negative` bitmask when ZXing fails for that format. |

## Returns

This function returns `void`.

It updates the provided `result` reference in place—setting flags, choosing the correct payload representation, and converting ZXing’s format identifier via `formatToType`.

## Exceptions / Errors

`applyZXingResult` does **not** throw exceptions.

- The function relies on ZXing’s `Result` object being valid. If `zxingResult.isValid()` is `false`, the function simply marks the supplied `format` in `result.negative` and exits.
- No dynamic memory allocations are exposed to the caller beyond normal `std::string`/`QByteArray` usage.
- If the ZXing API changes or returns unexpected payloads, the heuristics (`contentType`, character range checks) may influence whether the content is treated as text or bytes, but they do not raise exceptions.

## Examples

### Example 1: Handling a Valid ZXing Result

```cpp
BarcodeDecoder::Result result;
ZXing::Result zxingResult = decoder.decode(image);
BarcodeDecoder::BarcodeTypes attemptedFormat = BarcodeDecoder::BarcodeTypes::QR;

applyZXingResult(result, zxingResult, attemptedFormat);

if (result.positive & formatToType(zxingResult.format())) {
    qDebug() << "Decoded content:" << result.content;
} else {
    qDebug() << "Format not accepted.";
}
```

In this scenario, a ZXing decoding pass is converted into a `BarcodeDecoder::Result`. The function automatically chooses between text and byte-array representations and sets the positive format bit once a valid decode is confirmed.

### Example 2: Aggregating Multiple Format Attempts

```cpp
BarcodeDecoder::Result aggregateResult;

for (auto format : supportedFormats) {
    ZXing::Result zxingResult = decoder.decodeWithFormat(image, format);
    applyZXingResult(aggregateResult, zxingResult, format);
}

if (aggregateResult.positive != BarcodeDecoder::Result::None) {
    qDebug() << "At least one format succeeded:" << aggregateResult.content;
} else {
    qDebug() << "All formats failed. Negative mask:" << aggregateResult.negative;
}
```

This loop tries multiple barcode formats and leverages `applyZXingResult` to build a combined result set. Any failure toggles the corresponding `negative` bit, allowing the calling code to decide whether to retry or report an error.

## Notes

- **ZXing Version Differences**  
  - For ZXing version ≥ 1.4.0, the function leverages `ZXing::ContentType` to distinguish between textual and binary data. Non-ASCII characters strip the byte-array access flag, preventing invalid reinterpretations. The actual payload is copied from `zxingResult.bytes()`.
  - On legacy versions, the function analyzes the wide-character string returned by `zxingResult.text()`, disabling `ByteArray` when characters exceed 0xFF or are control characters, and disabling `String` when control characters are present.

- **Content Type Flags**  
  `result.contentType` begins as `BarcodeDecoder::Result::Any`. Depending on the characters detected (ASCII range, control characters), bits for `String` or `ByteArray` are cleared so that callers only access the payload in safe formats.

- **Payload Assignment**  
  When retaining byte content, the function copies the ZXing byte vector into a `QByteArray`. For string content, it converts from either UTF-8 (`fromStdString`) or wide string (`fromStdWString`), depending on the ZXing API availability.

- **Format Mapping**  
  If the ZXing result is valid, the function calls `formatToType(zxingResult.format())` and marks this type in `result.positive`. Otherwise, it flags the attempted `format` in `result.negative`, enabling the caller to detect which barcode types consistently fail.

- **Thread Safety**  
  Provided that `BarcodeDecoder::Result` is not shared concurrently without synchronization and `formatToType` is thread-safe, `applyZXingResult` itself is safe to call from multiple threads.

- **Performance Considerations**  
  The function performs small payload copies and character inspections. In performance-critical paths, minimize redundant conversions by caching the set of ZXing results or reusing pre-allocated structures if supported by your platform.

*Document generated by the BarcodeDecoder team.*
```

# decodeIfNeeded

```markdown
# `BarcodeDecoder::decodeIfNeeded`

## Overview
`decodeIfNeeded` is a convenience helper that inspects an existing `BarcodeDecoder::Result` and, if the requested barcode `hint` has not already been decoded (or explicitly marked impossible), runs ZXing’s decode pipeline on the provided `QImage`. It configures ZXing’s decoding hints, ensures the image is in a ZXing-compatible format, and merges the ZXing `Barcode` result back into the shared `Result` object via `applyZXingResult`. This keeps repeated decode attempts efficient and centralized in one place.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `img` | `const QImage &` | Input image that may contain one or more barcodes. The function internally converts it to grayscale if ZXing cannot consume its native format. |
| `hint` | `BarcodeDecoder::BarcodeTypes` | Bitmask representing the barcode symbologies the caller wants to decode (e.g., `QR_CODE`, `EAN13`). The function will bail out immediately if this hint is already marked as positive or negative in `result`. |
| `result` | `BarcodeDecoder::Result &` | Result container that accumulates decoding information. `decodeIfNeeded` may short-circuit if the requested hint has already been resolved, otherwise the ZXing result is merged into this object via `applyZXingResult`. |

## Returns
`void`  
The function writes its output directly into the provided `result`. No value is returned.

## Exceptions / Errors
- **ZXing decode errors**: If ZXing throws during `ReadBarcode`, the exception propagates outward. Callers should be prepared to handle ZXing’s exceptions.
- **Invalid image formats**: When the image format cannot be mapped to a ZXing format (`zxingImageFormat` returns `None`), the function first converts the image to `QImage::Format_Grayscale8`. This conversion should always succeed unless the input image is invalid.
- **No result available**: If ZXing is unable to decode a barcode, `applyZXingResult` leaves `result` unchanged except for the negative hint flags.

## Examples

### Example 1: On-demand QR decoding with caching
```cpp
BarcodeDecoder decoder;
BarcodeDecoder::Result result;

// First call attempts to decode QR codes
decoder.decodeIfNeeded(image, BarcodeDecoder::BarcodeTypes::QRCODE, result);
if (!result.text.empty()) {
    qDebug() << "QR content:" << result.text;
}

// Second call with the same hint is a no-op because result already contains the QR result
decoder.decodeIfNeeded(image, BarcodeDecoder::BarcodeTypes::QRCODE, result);
```
This demonstrates how repeated calls with the same hint avoid redundant decoding.

### Example 2: Trying multiple formats in sequence
```cpp
BarcodeDecoder decoder;
BarcodeDecoder::Result result;

// Try 1D barcodes first
decoder.decodeIfNeeded(image, BarcodeDecoder::BarcodeTypes::EAN13 | BarcodeDecoder::BarcodeTypes::UPC_A, result);

if (result.text.empty()) {
    // Fallback to QR codes if no 1D barcode was found
    decoder.decodeIfNeeded(image, BarcodeDecoder::BarcodeTypes::QRCODE, result);
}

if (!result.text.empty()) {
    processDecodedBarcode(result);
} else {
    qWarning() << "No supported barcode found.";
}
```
This shows sequential decoding with escalating hints, reusing the same result object.

## Notes
- **Hint bitmask checking**: The function short-circuits if the requested `hint` is already marked positive (`result.positive & hint`) or entirely negative (`(result.negative & hint) == hint`), preventing redundant work.
- **ZXing hints setup**: It sets ZXing’s format hints via `typeToFormats`, fixes the binarizer to `FixedThreshold`, and marks the image as “pure” when `IgnoreAspectRatio` is not requested.
- **Image format handling**: For unsupported formats (`zxingImageFormat` returns `None`), the method converts the image to `QImage::Format_Grayscale8` before decoding. This conversion happens lazily and only as needed.
- **Version differences**: The code conditionally uses `ZXing::ReaderOptions` or `ZXing::DecodeHints` depending on the ZXing version to maintain compatibility between releases.
- **Result merging**: After decoding, `applyZXingResult` handles updating `result` with decoded text, raw bytes, format flags, and metadata. This ensures the rest of the application works with a consistent `BarcodeDecoder::Result`.
- **Thread safety**: The function is `const` and doesn’t modify member state, making it safe to call concurrently if each thread uses its own `Result` object.
```

# res

```markdown
# `res`

Creates a `ZXing::Result` object initialized with the specified decode status. This helper function is a concise way to wrap a `ZXing::DecodeStatus` into a full `ZXing::Result` instance, typically used to signal success or various failure modes in a barcode/QR‑code decoding pipeline.

---

## Signature

```cpp
ZXing::Result res(ZXing::DecodeStatus status) noexcept;
```

---

## Overview

The `res` function constructs and returns a `ZXing::Result` object whose only content is the provided `ZXing::DecodeStatus`. It is useful when you want to quickly produce a result that carries no payload (text, raw bytes, metadata, etc.) but does convey a success or error state.

---

## Parameters

| Name     | Type                       | Description                                                                                       |
| -------- | -------------------------- | ------------------------------------------------------------------------------------------------- |
| `status` | `ZXing::DecodeStatus`      | The decode status to embed in the returned `ZXing::Result`. See the `ZXing::DecodeStatus` enum for possible values (e.g. `Success`, `NotFound`, `FormatError`, `ChecksumError`, etc.). |

---

## Return Value

- **Type:** `ZXing::Result`  
- **Description:** A newly constructed `ZXing::Result` object that holds the given `status`.  
  - If `status == ZXing::DecodeStatus::Success`, the caller is responsible for populating any payload (decoded text or binary data) afterward.  
  - For any non‑`Success` status, the returned `Result` will carry no decoded payload and `.isValid()` will return `false`.

---

## Exceptions / Error Handling

This function is guaranteed not to throw exceptions (`noexcept`), assuming the underlying `ZXing::Result` constructor is also `noexcept`. Any error condition is purely communicated via the returned `DecodeStatus`.

---

## Examples

### Example 1: Signaling “Not Found”

```cpp
#include <iostream>
#include <ZXing/Result.h>
#include <ZXing/DecodeStatus.h>

// Create a Result indicating that no barcode was found
ZXing::Result resultNotFound = res(ZXing::DecodeStatus::NotFound);

if (!resultNotFound.isValid()) {
    std::cout << "Decode Status: "
              << static_cast<int>(resultNotFound.status())
              << " (NotFound)\n";
    // Handle "no code found" case...
}
```

### Example 2: Wrapping a Format Error

```cpp
#include <cassert>
#include <ZXing/Result.h>
#include <ZXing/DecodeStatus.h>

// Construct a Result to represent a format error
ZXing::Result resultFmtErr = res(ZXing::DecodeStatus::FormatError);

// Assert that the result is invalid and inspect the status
assert(!resultFmtErr.isValid());
std::cout << "Decode failed with status: "
          << static_cast<int>(resultFmtErr.status())
          << " (FormatError)\n";
```

---

## Notes

- **Thin Wrapper:** This function is simply a convenience alias for calling the `ZXing::Result` constructor that takes a `ZXing::DecodeStatus`.  
  ```cpp
  // Equivalent to:
  ZXing::Result direct = ZXing::Result(ZXing::DecodeStatus::NotFound);
  ```
- **No Payload:** When you use `res(...)` with an error status, you get a `Result` with no decoded text or bytes. If you pass `Success`, remember to fill in `text()`, `rawBytes()`, and any other fields before using it.
- **Performance:** Being a small, inline, no‑throw factory, this helper introduces virtually zero overhead.
- **See Also:**  
  - [`ZXing::Result`](https://github.com/nu-book/zxing-cpp/blob/master/core/src/ZXing/Result.h)  
  - [`ZXing::DecodeStatus`](https://github.com/nu-book/zxing-cpp/blob/master/core/src/ZXing/DecodeStatus.h)

---
```

**Source code snippet referenced:**
```cpp
ZXing::Result res(ZXing::DecodeStatus::NotFound);
```
```

# decodeMultiIfNeeded

# `decodeMultiIfNeeded`

## Overview
`decodeMultiIfNeeded` is responsible for performing a ZXing multi-barcode scan on a Qt `QImage` when more barcode data may be available for the requested symbologies. It acts defensively by first checking previously collected `results` to see if the current `hint` set (desired barcode types) has already been resolved (`positive`) or ruled out (`negative`). If decoding is still needed, it configures ZXing reader hints, coerces the `QImage` into a ZXing-compatible format if necessary, invokes ZXing’s multi-read API, and merges any discovered barcodes into the shared `results` vector. When no barcodes are found, the hint mask is marked as negative so future callers know that the symbologies were exhausted.

This function abstracts the platform-specific image handling, version differences in ZXing, and internal result bookkeeping so that callers do not need to rerun expensive multi-read operations or manage ZXing interactions directly.

## Parameters

| Name     | Type | Description |
|----------|------|-------------|
| `img`    | `const QImage &` | Source image that should be inspected for barcodes. The image is passed through `zxingImageFormat()` / `zxingImageView()` so its format must be compatible or be convertible (e.g., to `Format_Grayscale8`). |
| `hint`   | `BarcodeDecoder::BarcodeTypes` | Bitmask representing the barcode symbologies to (re-)attempt decoding for. This value is converted to ZXing decode formats via `typeToFormats()` and also used to annotate `Result::positive`/`Result::negative` flags. |
| `results`| `std::vector<BarcodeDecoder::Result> &` | Aggregated results from previous decoding attempts. This function appends new `Result` entries (via `applyZXingResult`) or marks the requested symbologies as negative if ZXing reports no hits. The caller must provide a mutable vector that persists across multiple decode passes. |

## Returns
`void`

The function does not return a value, but it mutates the provided `results` parameter. On success, newly decoded barcodes from ZXing are appended. On failure (no barcodes for the requested hint), a `Result` with the `negative` mask set is appended so the caller knows the symbologies have already been ruled out.

## Exceptions / Errors
- **ZXing Exceptions**: Any exception thrown by ZXing when accessing or interpreting barcode data, creating image views, or invoking `ReadBarcodes` will propagate out of this function.
- **Unsupported Image Format**: If `zxingImageFormat(img.format())` returns `ZXing::ImageFormat::None`, the image is explicitly converted to grayscale before decoding. If the conversion fails (e.g., due to allocation failure), the call can throw `std::bad_alloc` or Qt image-conversion errors.
- **Old ZXing Versions**: When compiled against ZXing 1.2 (or standards prior to multi-decode support), the function cannot perform any real decoding—it immediately records the hint as negative (simulating a “no hit”). Consumers should be aware of this limitation in legacy builds.

## Examples

### Example 1: Progressive decode with cached results
```cpp
void scanImageForAllSymbologies(const QImage &image) {
    std::vector<BarcodeDecoder::Result> results;

    // First try QR codes
    decoder.decodeMultiIfNeeded(image, BarcodeDecoder::BarcodeTypes::QRCODE, results);

    // Later, try 1D formats without re-scanning results that already succeeded
    decoder.decodeMultiIfNeeded(image, BarcodeDecoder::BarcodeTypes::EAN13 | BarcodeDecoder::BarcodeTypes::UPC_A, results);

    for (const auto &res : results) {
        if (!res.text.empty()) {
            qDebug() << "Decoded barcode:" << res.text;
        }
    }
}
```
In this example, the second call to `decodeMultiIfNeeded` will skip any hint bits that were already marked as positive or negative from the first call, avoiding redundant ZXing invocations.

### Example 2: Handling an unsupported QImage format
```cpp
QImage source = loadBitmapSomehow(); // maybe Format_ARGB32_Premultiplied
std::vector<BarcodeDecoder::Result> scanResult;

// Force a scan for DataMatrix and QR codes together
decoder.decodeMultiIfNeeded(source, BarcodeDecoder::BarcodeTypes::DATAMATRIX | BarcodeDecoder::BarcodeTypes::QRCODE, scanResult);

for (const auto &res : scanResult) {
    if (!res.text.isEmpty()) {
        processDecodedText(res.text);
    } else if (res.isNegativeFor(BarcodeDecoder::BarcodeTypes::QRCODE)) {
        qWarning() << "No QR code found in the image.";
    }
}
```
Here, `decodeMultiIfNeeded` internally converts the image to `Format_Grayscale8` if ZXing cannot handle the native format, ensuring that decoding still proceeds.

### Example 3: Integration with result metadata
```cpp
std::vector<BarcodeDecoder::Result> results;
decoder.decodeMultiIfNeeded(image, BarcodeDecoder::BarcodeTypes::PDF417, results);

// Each result produced by applyZXingResult includes orientation, raw bytes, etc.
for (const auto &res : results) {
    if (!res.text.isEmpty() && (res.format & BarcodeDecoder::BarcodeTypes::PDF417)) {
        qDebug() << "PDF417 text:" << res.text;
        if (res.metadata.contains("PDF417ErrorCorrectionLevel")) {
            qDebug() << "ECL:" << res.metadata["PDF417ErrorCorrectionLevel"];
        }
    }
}
```

## Notes
- **Result bookkeeping**: Before doing any decoding work, the function inspects `results` for the requested `hint` bits. If any result already has `positive` bits set for the hint, or if the negative mask fully matches the hint, decoding is skipped. This allows callers to orchestrate multi-phase scans without redundant ZXing calls.
- **ZXing version differences**: The implementation uses `ZXing::ImageFormat` translation, `ReadBarcodes`, and reader options conditionally depending on the ZXing version macros (`ZXING_VERSION`, `QT_VERSION_CHECK`). It always configures the `Binarizer` to `FixedThreshold` and sets `isPure` to false, ensuring consistent decoding behavior.
- **Image conversion**: If `zxingImageFormat(img.format())` reports `None`, the image is converted to `QImage::Format_Grayscale8` before passing to ZXing. This conversion avoids unsupported format issues while keeping the decoded data faithful to the original.
- **Result merging**: ZXing may return multiple barcode detections. For each `ZXing::Barcode`, `applyZXingResult` is invoked to translate ZXing metadata into the shared `BarcodeDecoder::Result` structure, preserving text, raw bytes, corner positions, and format flags aligned to the requested `hint`.
- **Negative marking**: When ZXing finds no barcodes, the function creates a `Result` with the `negative` mask ORed with `hint`, enabling callers to understand that these symbologies have been exhausted for the current image.
- **Thread safety**: The function itself performs no shared mutation outside of `results`. It can be invoked concurrently as long as each caller supplies a distinct `results` vector or otherwise synchronizes access.

> **Implementation Tip:** Keep `results` reserved ahead of appending when expecting multiple barcodes to avoid repeated reallocations, as demonstrated by the `results.reserve(zxingResults.size());` line inside the function.