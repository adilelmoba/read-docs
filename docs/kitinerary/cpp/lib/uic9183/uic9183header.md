# isZlibHeader

# `isZlibHeader`

Determine whether a given position in a `QByteArray` marks the beginning of a zlib-compressed data block by checking for the standard zlib header bytes (`0x78 0x9C` or `0x78 0xDA`).

---

## Overview

The `isZlibHeader` function inspects two consecutive bytes at a specified offset in a `QByteArray` and returns `true` if they match one of the two common zlib header signatures:

- **`0x78 0x9C`** – Default compression
- **`0x78 0xDA`** – Maximum compression

This is useful when scanning raw data or protocol payloads for embedded zlib streams.

---

## Syntax

```cpp
static bool isZlibHeader(const QByteArray &data, int offset);
```

---

## Parameters

| Name    | Type                    | Description                                                                                       |
|---------|-------------------------|---------------------------------------------------------------------------------------------------|
| `data`  | `const QByteArray &`    | The byte buffer to inspect, typically containing raw or file data.                                 |
| `offset`| `int`                   | Zero-based index into `data` where the function will check for the zlib header. Must satisfy `0 ≤ offset ≤ data.size() - 2`. |

---

## Returns

| Type    | Description                                                                                             |
|---------|---------------------------------------------------------------------------------------------------------|
| `bool`  | `true` if the two bytes at positions `offset` and `offset + 1` form a recognized zlib header; otherwise `false`. |

---

## Exceptions / Errors

- **Out-of-Bounds Access**  
  The function uses `QByteArray::operator[]` without explicit bounds checking. If `offset` is negative or `offset + 1 ≥ data.size()`, accessing `data[offset]` or `data[offset + 1]` may read invalid memory. Depending on Qt’s implementation, this can lead to unexpected results or a segmentation fault.  
  **Recommendation:** Always validate that `offset` is within the valid range before calling this function:
  ```cpp
  if (offset < 0 || offset + 1 >= data.size()) {
      // Handle error or return false
  }
  ```

- **No Exceptions Thrown**  
  This function does not throw C++ exceptions on its own.

---

## Examples

### Example 1: Quick Check at Beginning of Buffer

```cpp
#include <QByteArray>
#include <QFile>
#include <QDebug>

// Assume isZlibHeader is declared in the same scope

QByteArray buffer;
QFile file("data.bin");
if (file.open(QIODevice::ReadOnly)) {
    buffer = file.readAll();
    file.close();
}

if (isZlibHeader(buffer, 0)) {
    qDebug() << "Found a zlib header at offset 0.";
} else {
    qDebug() << "No zlib header at the start of file.";
}
```

### Example 2: Scanning for Embedded Zlib Blocks

```cpp
#include <QByteArray>
#include <QFile>
#include <QDebug>
#include <vector>

// Find all positions of zlib headers in a large data blob
std::vector<int> findAllZlibHeaders(const QByteArray &data) {
    std::vector<int> positions;
    const int maxOffset = data.size() - 2;
    for (int i = 0; i <= maxOffset; ++i) {
        if (isZlibHeader(data, i)) {
            positions.push_back(i);
        }
    }
    return positions;
}

int main() {
    QFile file("mixed_payloads.bin");
    if (!file.open(QIODevice::ReadOnly))
        return -1;

    QByteArray blob = file.readAll();
    file.close();

    auto headers = findAllZlibHeaders(blob);
    for (int pos : headers) {
        qDebug() << "Zlib header found at byte offset:" << pos;
    }
    return 0;
}
```

---

## Notes

1. **Byte Values**  
   - The first byte `0x78` indicates the deflate compression method with default window size.
   - The second byte is either `0x9C` for default compression or `0xDA` for maximum compression.

2. **Endianess**  
   This check is byte-oriented and does not depend on the host system’s endianness.

3. **Performance**  
   - A single-byte lookup and comparison is very fast; scanning large buffers remains efficient.
   - For large data streams, consider reading in chunks and maintaining overlap of at least one byte between chunks to avoid missing headers on chunk boundaries.

4. **Alternatives**  
   If you require more robust header validation (e.g., checksum of the zlib header or deeper inspection of CMF/FLG fields), consider using a full zlib parsing library or Qt’s `qUncompress()` error checking.

---

*End of documentation.*

# Uic9183Header

# `Uic9183Header::Uic9183Header()`

---

## Overview

The default constructor for the `Uic9183Header` class.  
This constructor initializes a new, empty UIC 9183 header object with all fields set to their default-constructed values. It is defined as a compiler‑generated (=`default`) constructor, ensuring a trivial, constexpr‑friendly, and no‑throw initialization.

---

## Syntax

```cpp
// In header (.hpp/.h):
class Uic9183Header {
public:
    Uic9183Header();  // Default constructor
    // … other members …
};

// In source (.cpp):
Uic9183Header::Uic9183Header() = default;
```

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| –         | –    | No parameters. |

---

## Returns

This constructor does **not** return a value.  
It constructs an instance of `Uic9183Header` in place.

---

## Exceptions / Error Handling

This constructor is `noexcept` (implicitly, due to being a trivial/defaulted constructor) and will not throw any exceptions.

---

## Examples

### Example 1: Default construction and field assignment
```cpp
#include "Uic9183Header.hpp"

int main() {
    // Create a header with default values
    Uic9183Header header;

    // Set individual header fields via setter methods
    header.setProtocolVersion(1);
    header.setMessageType(Uic9183MessageType::Request);
    header.setRailwayCode("DB");
    header.setSequenceNumber(42);

    // Later: serialize to a byte buffer
    std::vector<uint8_t> buffer;
    header.serialize(buffer);

    return 0;
}
```

### Example 2: Brace‑initialization and copy usage
```cpp
#include "Uic9183Header.hpp"

// A utility function that logs header information
void logHeader(const Uic9183Header& hdr);

int main() {
    // Brace‑initialize the header (same as default constructor)
    Uic9183Header hdr{};

    // Suppose we receive a header from network, then parse it
    std::array<uint8_t, 16> rawData = receiveRawHeaderFromNetwork();
    hdr.parse(rawData.data(), rawData.size());

    // Pass the header by const reference
    logHeader(hdr);

    // Copying the header to another instance (shallow/trivial copy)
    Uic9183Header hdrCopy = hdr;
    // hdrCopy now holds the same values as hdr

    return 0;
}
```

---

## Notes

- **Triviality & constexpr**:  
  Being defined as `= default;`, this constructor is trivial and can be evaluated in a `constexpr` context (provided all member types themselves support `constexpr` default construction).
- **ABI stability**:  
  Providing an out‑of‑line definition (`= default` in the `.cpp`) can help maintain ABI compatibility across different compilation units.
- **No hidden logic**:  
  There is no custom initialization logic here. All header fields are initialized by their own default constructors (e.g., integers become zero, `std::string` becomes empty, enums pick their zero‐value, etc.).
- **Exception safety**:  
  Defaulted constructors do not throw (i.e. they are `noexcept` by default), which makes the class safer to use in contexts requiring strong exception guarantees (e.g., in containers).

# Uic9183Header

# Uic9183Header Constructor

Constructs and validates a UIC 918‑3 message header from a raw byte buffer.  
All checks (length, prefix, version, suffix/signature layout, zlib header) are performed up‑front; if any check fails, the object is left in an “invalid” state (`m_data` is cleared).

---

## Syntax

```cpp
explicit Uic9183Header(const QByteArray &data);
```

---

## Overview

The `Uic9183Header` constructor parses and verifies the fixed‐format header of a UIC 918‑3 message:

1. **Minimum Length Check**  
2. **Prefix Verification** (`"#UT"` or `"OTI"`)  
3. **ASCII‑Encoded Version** (`1` or `2`)  
4. **Signature & Suffix Layout** (differs between version 1 and 2)  
5. **Zlib Header Presence** at the computed payload offset  

On success, the entire input `data` is stored internally in `m_data`. On any failure, the constructor returns early and leaves `m_data` empty. Consumers must check the object’s validity before proceeding with payload decompression or further processing.

---

## Parameters

| Name   | Type                   | Description                                                                                 |
| ------ | ---------------------- | ------------------------------------------------------------------------------------------- |
| `data` | `const QByteArray &`   | Raw byte sequence expected to contain a UIC 918‑3 header followed by a zlib‑compressed body. |

---

## Return Value

This is a constructor; it does **not** return a value.  
To detect whether parsing succeeded, check the header’s validity after construction:

```cpp
Uic9183Header header(rawBuffer);
if (!header.isValid()) {
    // Handle invalid header…
}
```

> **Note:** It is assumed your class offers an `isValid()` (or equivalent) that tests whether `m_data` is non‑empty.  

---

## Errors & Logging

- **No C++ exceptions are thrown.**  
- **Early Returns:** Any validation failure simply returns from the constructor, leaving the object invalid.
- **Warning Log:**  
  If the zlib header at the computed offset is incorrect, a warning is emitted:
  ```cpp
  qCWarning(Log) << "UIC 918-3 payload has wrong zlib header.";
  ```

---

## Examples

### Example 1: Basic Header Validation

```cpp
#include <QFile>
#include <QDebug>
#include "Uic9183Header.h"

int main() {
    QFile file("message.uic");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open file";
        return -1;
    }

    QByteArray rawData = file.readAll();
    Uic9183Header header(rawData);

    if (!header.isValid()) {
        qWarning() << "Invalid UIC 918‑3 header";
        return -1;
    }

    qDebug() << "Header parsed successfully";
    // Proceed with payload extraction/decompression…
    return 0;
}
```

### Example 2: Extracting & Decompressing the Payload

```cpp
#include <QFile>
#include <QDebug>
#include <QByteArray>
#include <QtZlib>      // or use <zlib.h> directly
#include "Uic9183Header.h"

int main() {
    QFile file("payload.uic");
    if (!file.open(QIODevice::ReadOnly)) {
        qFatal("Cannot open payload file");
    }

    QByteArray buffer = file.readAll();
    Uic9183Header header(buffer);
    if (!header.isValid()) {
        qFatal("Header validation failed");
    }

    int offset = header.compressedMessageOffset();
    QByteArray compressedData = buffer.mid(offset);
    QByteArray uncompressed = qUncompress(compressedData);

    if (uncompressed.isEmpty()) {
        qWarning() << "Decompression produced no data or failed";
    } else {
        qDebug() << "Decompressed size:" << uncompressed.size();
        // …process uncompressed payload…
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **Constant Sizes** (defined in class scope or a utility header):
  - `PrefixSize` (e.g. 3 bytes for `"#UT"` or `"OTI"`)
  - `SignatureSizeV1` / `SignatureSizeV2`
  - `SuffixSize`
  - `ZlibHeaderSize` (always 2 bytes: standard zlib header)

- **Version Parsing**  
  - The ASCII‑encoded version resides at bytes 3–4.  
  - Only values `1` or `2` are accepted; all others result in early return.

- **Offset Computation**  
  - A preliminary offset check ensures there’s room for a zlib header.  
  - `compressedMessageOffset()` performs additional workarounds for messages that claim the wrong version in their ASCII fields.

- **Zlib Header Check**  
  - Delegated to `isZlibHeader(data, offset)`, which validates bytes `{0x78, 0x9C}` or `{0x78, 0xDA}`.

- **Performance**  
  - All header checks run in constant or linear time over very small segments.  
  - Actual payload decompression (e.g. via `qUncompress`) is typically the dominant cost.

- **Error Handling**  
  - No exceptions are propagated.  
  - Always call `isValid()` (or equivalent) to guard against invalid/partial data.

---

*End of `Uic9183Header` documentation.*

# isValid

```markdown
# `Uic9183Header::isValid`

---

## Overview

The `isValid()` method checks whether the `Uic9183Header` object currently holds any raw header data. It provides a quick way to determine if the header has been populated (e.g., after parsing or manually setting data) before attempting to read fields or further process the header.

---

## Declaration

```cpp
bool Uic9183Header::isValid() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

- **Type:** `bool`  
- **Description:**  
  - Returns `true` if the internal data buffer (`m_data`) is **not** empty (i.e., contains one or more bytes).  
  - Returns `false` if the internal data buffer is empty, indicating that no header data is present.

---

## Exceptions / Errors

This function is simple and does **not** throw any exceptions. It merely checks the emptiness of an internal container.

---

## Examples

### Example 1: Verifying Header After Parsing

```cpp
#include "Uic9183Header.h"
#include "Uic9183Parser.h"
#include <QDebug>

void processStream(QIODevice& stream) {
    Uic9183Parser parser;
    Uic9183Header header = parser.parseHeader(stream);

    if (!header.isValid()) {
        qWarning() << "Failed to parse a valid UIC9183 header.";
        return;
    }

    // Safe to continue decoding payload...
    qDebug() << "Header is valid. Continuing processing.";
}
```

### Example 2: Manually Setting and Checking Header Data

```cpp
#include "Uic9183Header.h"
#include <QByteArray>
#include <iostream>

int main() {
    Uic9183Header header;
    
    // Simulate raw header bytes (example data)
    QByteArray rawBytes = QByteArray::fromHex("AA55FF00");
    header.setData(rawBytes);

    if (header.isValid()) {
        std::cout << "Header successfully set. Byte count: "
                  << header.data().size() << std::endl;
    } else {
        std::cout << "Header is empty!" << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Internal Data (`m_data`)**  
  The `m_data` member is typically a container (e.g., `QByteArray`) holding the raw header bytes of the UIC9183 protocol.  
- **Shallow Check**  
  `isValid()` **only** verifies that `m_data` is not empty. It does **not** perform any deeper validation of header fields, length consistency, checksums, or protocol-specific rules.  
- **Complex Validation**  
  For full protocol compliance, additional checks (e.g., signature bytes, length fields, CRC) should be implemented elsewhere or via dedicated validation routines.  
- **Performance**  
  This method runs in **O(1)** time and is marked `const`, guaranteeing no side effects on the object state.
```

# signatureSize

# `Uic9183Header::signatureSize`

## Overview
Determines how many bytes the signature field occupies within the current header, choosing the correct size based on the header’s declared version and, when necessary, by inspecting the actual data payload for a zlib signature. This protects against malformed or misreported headers (e.g., buffers labeled as version 2 but actually containing version 1 data) by validating the beginning of the compressed payload.

## Parameters
This method is parameterless. It inspects the state of the `Uic9183Header` instance, including `m_data` and the version reported by `version()`.

| Name | Type | Description |
|------|------|-------------|
| — | — | — |

> **Note:** The method is `const`, so it can be called on constant instances without mutating any state.

## Returns

| Type | Description |
|------|-------------|
| `int` | The number of bytes reserved for the signature: `SignatureSizeV1`, `SignatureSizeV2`, or `0` if the version is unrecognized. When the declared version is `2`, it may return `SignatureSizeV1` if the data actually contains a version-1 layout (due to the embedded zlib header check). |

## Exceptions / Errors
- **None.**  
  The method performs only deterministic operations: it calls `version()`, compares integers, and optionally calls `isZlibHeader`. All of these operations are safe and do not throw exceptions.  
- **Note:** A fallback `return 0;` exists in case no known version is matched; callers should handle `0` as an invalid or unknown signature size.

## Examples

### Example 1: Safely slicing the signature region
```cpp
const Uic9183Header header = reader.currentHeader();
const int sigSize = header.signatureSize();
if (sigSize == 0) {
    qWarning() << "Unknown header version; cannot read signature.";
    return;
}

QByteArray signature = header.data().mid(PrefixSize, sigSize);
qDebug() << "Extracted signature (" << sigSize << " bytes):" << signature.toHex();
```

### Example 2: Dispatching based on signature length
```cpp
void processSignature(const Uic9183Header& header) {
    switch (header.signatureSize()) {
    case SignatureSizeV1:
        handleLegacySignature(header, SignatureSizeV1);
        break;
    case SignatureSizeV2:
        handleCurrentSignature(header, SignatureSizeV2);
        break;
    default:
        qWarning() << "Received header with unsupported signature size.";
        break;
    }
}
```

## Notes
- When the header reports version `1`, the method returns `SignatureSizeV1` unconditionally.
- For version `2`, it first checks whether the data at `PrefixSize + SignatureSizeV2 + SuffixSize` starts with a zlib header (using `isZlibHeader`). If that check fails but the payload at `PrefixSize + SignatureSizeV1 + SuffixSize` does start with zlib, the method assumes the buffer is actually version 1 and returns `SignatureSizeV1`. This guards against mislabelled data while avoiding a hard failure.
- If the zlib checks both fail, the method defaults to `SignatureSizeV2`—this prioritizes the advertised version while still attempting a sanity check.
- The final `return 0;` handles unexpected `version()` outputs; callers should treat `0` as “unknown signature layout.”
- Because `isZlibHeader` requires at least two bytes at the inspected offset, ensure that `m_data` is large enough before calling `signatureSize` if using the result to slice buffers.

# compressedMessageSize

# `Uic9183Header::compressedMessageSize`

## Overview
Retrieves the encoded length of the compressed payload embedded within the current header. The header stores this length as an ASCII-encoded number, so `compressedMessageSize()` delegates to `Uic9183Utils::readAsciiEncodedNumber` to locate and parse the four-byte field that immediately follows the fixed header prefix and the signature region. This value is essential for consumers that need to know how many bytes to read when extracting the compressed body.

## Parameters
This method takes no parameters. It relies on the internal state of the `Uic9183Header` instance (`m_data` and the previously computed signature size via `signatureSize()`).

| Name | Type | Description |
|------|------|-------------|
| — | — | — |

## Returns

| Type | Description |
|------|-------------|
| `int` | The number of bytes that comprise the compressed message body as specified by the header. The result is parsed from the ASCII-encoded length field located after `PrefixSize + signatureSize()` bytes and spans 4 characters. |

## Exceptions / Errors
- **None.**  
  The method performs deterministic, non-throwing operations: it calls `signatureSize()` (which itself operates without throwing), computes a fixed offset, and invokes `Uic9183Utils::readAsciiEncodedNumber`. All of these are expected to handle invalid data gracefully according to their own documented behavior.
- **Note:** If the buffer does not contain enough bytes to cover the offset plus four ASCII digits, `readAsciiEncodedNumber`’s behavior determines the result (typically returning `0` or an error placeholder). Callers should ensure `m_data.size()` exceeds the computed offset before relying on the value.

## Examples

### Example 1: Reading the compressed payload
```cpp
const Uic9183Header header = reader.currentHeader();
const int compressedSize = header.compressedMessageSize();
if (compressedSize <= 0) {
    qWarning() << "Compressed size invalid or header malformed.";
    return;
}

const int payloadOffset = header.payloadOffset(); // hypothetical helper
QByteArray compressedPayload = header.data().mid(payloadOffset, compressedSize);
processCompressedPayload(compressedPayload);
```

### Example 2: Validating buffer completeness before decompression
```cpp
void ensureBufferReady(const Uic9183Header& header, const QByteArray& buffer) {
    const int payloadStart = PrefixSize + header.signatureSize() + 4; // data start right after length field
    const int compressedSize = header.compressedMessageSize();
    if (compressedSize < 0 || buffer.size() < payloadStart + compressedSize) {
        qWarning() << "Buffer is too short for declared compressed payload.";
        return;
    }

    QByteArray payload = buffer.mid(payloadStart, compressedSize);
    decompressAndHandle(payload);
}
```

## Notes
- The method relies on `signatureSize()` to calculate where the ASCII-encoded length field begins. If `signatureSize()` returns `0` because the version is unknown, the computed offset may be incorrect; callers should validate the signature size first if possible.
- `Uic9183Utils::readAsciiEncodedNumber` expects ASCII digits and reads exactly 4 bytes. If any byte is missing or not a digit, the underlying utility defines the returned value (often `0`). Therefore, always ensure the header buffer is large enough before calling this method.
- Because the method is `const`, it can be safely used on read-only references to `Uic9183Header`.
- There is no explicit error signaling in this method, so downstream code should handle suspicious sizes (e.g., negative values or excessively large results) defensively.

# compressedMessageOffset

```markdown
# `Uic9183Header::compressedMessageOffset`

```cpp
int Uic9183Header::compressedMessageOffset() const;
```

## Overview
Calculates the byte‐offset, from the start of the header buffer, at which the compressed payload begins. Internally, this is the sum of three components:

- A fixed **prefix** (`PrefixSize`)  
- A variable **signature** field (`signatureSize()`)  
- A fixed **suffix** (`SuffixSize`)  

Use this offset when slicing out or seeking to the compressed message portion of a UIC‑9183 frame.

---

## Parameters

This method takes no parameters. It inspects only the internal state of the `Uic9183Header` instance (including its version, raw data buffer, etc.).

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Type | Description |
|------|-------------|
| `int`| The offset (in bytes) from the start of the header buffer to the first byte of the compressed message payload. |

---

## Exceptions / Errors

This method is `const` and performs only integer arithmetic and calls to other `const` methods (e.g. `signatureSize()`). It does **not** throw exceptions under normal operation.  
However, callers should guard against the following:

- **Invalid signature size**: If `signatureSize()` returns `0` (unknown or unsupported version), the returned offset may not point to a valid compressed payload.  
- **Out‐of‐bounds slicing**: Ensure your buffer is large enough before using the offset to extract or decompress data.

---

## Examples

### Example 1: Extracting the compressed payload for decompression

```cpp
const Uic9183Header header = reader.currentHeader();
// Determine where the compressed payload starts
int offset = header.compressedMessageOffset();

// Guard against invalid offset or too‐small buffer
if (offset < 0 || header.data().size() <= offset) {
    qWarning() << "Header too small; cannot extract compressed payload.";
    return;
}

// Slice out the compressed data
QByteArray compressed = header.data().mid(offset);
qDebug() << "Compressed payload (" << compressed.size() << " bytes) starting at offset" << offset;
```

### Example 2: Seeking in an input stream to read/decompress

```cpp
const Uic9183Header header = reader.currentHeader();
// Skip ahead in the stream to the compressed payload
std::istream& in = reader.inputStream();
in.clear();  // Clear any eof/fail bits
in.seekg(header.compressedMessageOffset(), std::ios::cur);

// Decompress from the current stream position
std::vector<uint8_t> uncompressed;
decompressStream(in, std::back_inserter(uncompressed));
qDebug() << "Decompressed payload size:" << uncompressed.size();
```

---

## Notes

1. **Fixed vs. variable parts**  
   ‑ `PrefixSize` and `SuffixSize` are compile‑time constants defined by the UIC‑9183 header layout.  
   ‑ `signatureSize()` may return `SignatureSizeV1`, `SignatureSizeV2`, or `0` (unknown), depending on the header version and an optional zlib‐signature sanity check.

2. **`signatureSize()` sanity checks**  
   When the header declares version 2, `signatureSize()` will inspect the underlying buffer to see if it actually contains a version‑1 layout (via `isZlibHeader`). If that check passes, it “falls back” to `SignatureSizeV1` to guard against mis‑reported headers.

3. **Buffer safety**  
   Because the offset is computed dynamically, always verify that your buffer or stream is large enough before slicing or seeking to avoid out‑of‑bounds reads.

4. **Integer overflow**  
   While extremely unlikely in practice (header sizes are small), be aware that adding `PrefixSize + signatureSize() + SuffixSize` is performed in a 32‑bit `int`.  

---

*End of documentation for `Uic9183Header::compressedMessageOffset`.*  
```