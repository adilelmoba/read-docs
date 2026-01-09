# UPERDecoder

# UPERDecoder::UPERDecoder

```cpp
UPERDecoder::UPERDecoder(BitVectorView data)
    : m_data(data)
{
}
```

---

## Overview

The `UPERDecoder` constructor initializes a UPER (Unaligned Packed Encoding Rules) decoder with a raw bit‐stream view. This decoder object serves as the entry point for all subsequent ASN.1 UPER decoding operations. Internally, it stores a lightweight view (`BitVectorView`) over the encoded bits but does **not** copy or validate them at construction time.

---

## Parameters

| Name | Type           | Description                                                                                 |
|------|----------------|---------------------------------------------------------------------------------------------|
| data | `BitVectorView`| A view over a sequence of bits representing an ASN.1 UPER‐encoded payload.                  |

> **Note:** The lifetime of the data buffer referenced by `BitVectorView` **must** outlive the `UPERDecoder` instance. The constructor only stores a shallow view; it does *not* make a deep copy of the underlying memory.

---

## Returns

This is a constructor; no return value. On successful construction, you obtain a fully initialized `UPERDecoder` instance ready for decoding calls.

---

## Exceptions / Error Handling

- **None thrown by this constructor.**  
  The constructor performs no validation or parsing of `data`; it cannot fail under normal circumstances.  
- **Subsequent decoding operations** may throw decoding exceptions (e.g., `UPERDecodeError`, `std::out_of_range`) if the bit stream is malformed or incomplete.

---

## Examples

Below are two practical examples demonstrating how to create and use a `UPERDecoder` to decode ASN.1 structures.

### Example 1: Decoding a Simple ASN.1 INTEGER

```cpp
#include "UPERDecoder.h"
#include "BitVector.h"
#include "MyAsn1Definitions.h"

int main() {
    // Suppose we loaded raw UPER bits from a file or network:
    BitVector rawBits = loadFromFile("integer.uper");  
    BitVectorView view(rawBits);

    // Construct the decoder:
    UPERDecoder decoder(view);

    // Decode an ASN.1 INTEGER (MyIntegerType) from the bit stream.
    MyIntegerType value = MyIntegerType::decode(decoder);

    std::cout << "Decoded INTEGER value = " << value.get() << std::endl;
    return 0;
}
```

### Example 2: Decoding a Nested SEQUENCE

```cpp
#include "UPERDecoder.h"
#include "BitVector.h"
#include "MessageProtocol.h"

void processMessage(const std::vector<uint8_t>& packet) {
    // Wrap raw byte vector into a bit-level view
    BitVector bitvec(packet.begin(), packet.end());
    BitVectorView view(bitvec);

    // Initialize the UPER decoder
    UPERDecoder decoder(view);

    // Decode a complex ASN.1 SEQUENCE (MyProtocolMessage)
    MyProtocolMessage msg = MyProtocolMessage::decode(decoder);

    // Handle decoded fields
    std::cout << "Message ID: " << msg.header().messageId() << "\n"
              << "Payload length: " << msg.payload().size() << std::endl;
}

int main() {
    std::vector<uint8_t> wireData = receivePacket();
    try {
        processMessage(wireData);
    }
    catch (const UPERDecodeError& e) {
        std::cerr << "UPER decoding failed: " << e.what() << std::endl;
    }
    return 0;
}
```

---

## Notes

- **Zero-copy view**: `BitVectorView` is a non-owning reference to a bit container. The constructor’s shallow copy ensures minimal overhead.
- **No upfront validation**: All semantic checks (length, ranges, constraints) are deferred until actual decode calls (`decode<T>()`, `readXxx()`, etc.).
- **Thread safety**: Each `UPERDecoder` instance is independent. However, the underlying buffer must not be mutated while decoding.
- **Performance**: For high‐throughput scenarios, reuse or pre‐allocate the bit buffer outside of tight loops to avoid repeated allocations.
- **Portability**: The class relies only on bit‐level operations and standard C++ types—no platform‐specific dependencies.

---

*End of `UPERDecoder::UPERDecoder` documentation.*

# offset

```markdown
# `UPERDecoder::offset`

```cpp
UPERDecoder::size_type offset() const;
```

Returns the current read offset (in bits) of the unaligned PER bit‐stream being decoded. This can be used to inspect how many bits have been consumed so far or to verify that the entire buffer/message has been processed.

---

## Overview

The `offset()` member function provides the current reading position (offset) in the UPER (Unaligned Packed Encoding Rules) bit‐stream. It simply returns the value of the internal index (`m_idx`), which tracks how many bits have been consumed since the beginning of the bit‐stream.

Use this function for:

- Debugging and logging decoding progress.
- Validating that the full bit‐stream (or a known number of bits) has been consumed.
- Performing sanity checks before or after decoding complex ASN.1 structures.

---

## Parameters

This function takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type                   | Description                                                                 |
|:------------------------------|:----------------------------------------------------------------------------|
| `UPERDecoder::size_type`      | The zero‐based bit offset (`m_idx`) indicating how many bits have been read. |

> **Note:**  
> - `size_type` is typically an alias for `std::size_t` (an unsigned integral type).  
> - The offset is measured in **bits**. To get the number of fully consumed bytes, divide by 8 (e.g. `offset() / 8`).

---

## Exceptions / Errors

This function is `noexcept` with respect to error conditions—there are no runtime checks or exceptions thrown. It simply returns an internal value.

---

## Examples

### Example 1: Basic usage and debugging

```cpp
#include "UPERDecoder.hpp"
#include <iostream>

int main() {
    // Suppose we have a UPER-encoded buffer:
    const uint8_t buffer[] = { 0xA3, 0x5F, 0xC0, /* ... */ };
    const std::size_t bufferSize = sizeof(buffer);

    // Create a decoder instance over the bit-stream.
    UPERDecoder decoder(buffer, bufferSize);

    // Decode an INTEGER (for example, takes 5 bits)
    long value = decoder.decodeInteger(5);
    std::cout << "Decoded INTEGER: " << value << "\n";

    // Check how many bits we've consumed so far
    std::cout << "Bits consumed: " << decoder.offset() << "\n";
    // → "Bits consumed: 5"
    return 0;
}
```

### Example 2: Verifying full-message consumption

```cpp
#include "UPERDecoder.hpp"
#include <cassert>
#include <iostream>

void parseMessage(const uint8_t* data, std::size_t length) {
    UPERDecoder decoder(data, length);

    // Decode header (e.g., fixed 24 bits)
    auto header = decoder.decodeUnsigned(24);

    // Decode payload (variable length)
    auto payloadLen = decoder.decodeUnsigned(8);
    auto payload    = decoder.decodeOctetString(payloadLen);

    // Decode checksum (16 bits)
    auto checksum = decoder.decodeUnsigned(16);

    // Ensure we consumed the entire bit-stream
    std::size_t consumedBits = decoder.offset();
    std::size_t totalBits    = length * 8;
    assert(consumedBits == totalBits && "Did not consume entire UPER message!");

    std::cout << "Message parsed successfully, bits consumed = "
              << consumedBits << "\n";
}

int main() {
    // ... load or receive a UPER-encoded message into `msgData`
    // parseMessage(msgData, msgLength);
    return 0;
}
```

---

## Notes

- **Thread Safety**:  
  Since `offset()` is a `const` member function and does not modify any state, it is thread‐safe provided no other thread is mutating the same `UPERDecoder` instance concurrently.
- **Performance**:  
  This call is very cheap (likely inlined) as it only returns the value of an internal member (`m_idx`).
- **Bit vs. Byte Offset**:  
  Unaligned PER operates at the bit level. If your application logic prefers byte counts, remember to convert:  
  ```cpp
  size_t bytesConsumed = decoder.offset() / 8;
  size_t extraBits     = decoder.offset() % 8;
  ```
- **Internal Implementation**:  
  The function simply reads from the private member `m_idx`:
  ```cpp
  UPERDecoder::size_type UPERDecoder::offset() const {
      return m_idx;
  }
  ```
- **Use Cases**:  
  - Logging or debugging precise decoding steps.  
  - Validating that you have neither under‐read nor over‐read the UPER buffer.  
  - Determining alignment padding bits in custom protocols.

---
```

# seek

# `UPERDecoder::seek`

Repositions the internal read cursor of the `UPERDecoder` to a specified bit index. This allows subsequent decoding operations to begin at the new position in the encoded bit stream.

---

## Synopsis

```cpp
void UPERDecoder::seek(UPERDecoder::size_type index);
```

---

## Overview

The `seek` method updates the decoder’s current position (`m_idx`) to the provided bit index. This is useful when you need to skip ahead or rewind in the UPER‑encoded bitstream before performing further decode operations.

---

## Parameters

| Parameter | Type                        | Description                                                                          |
|-----------|-----------------------------|--------------------------------------------------------------------------------------|
| `index`   | `UPERDecoder::size_type`    | The zero-based bit position to which the internal cursor should be moved.           |

---

## Returns

| Return Type | Description                                    |
|-------------|------------------------------------------------|
| `void`      | No return value. Updates the internal cursor.  |

---

## Exceptions / Errors

This implementation does _not_ perform range checking. It will **not** throw an exception if `index` is beyond the size of the underlying bit buffer.  
- **Undefined Behavior**: Subsequent reads at an out‑of‑range position may read invalid memory or produce spurious decode results.
- **Recommendation**: Before calling `seek()`, validate that `index` falls within the valid range:
  ```cpp
  if (index <= decoder.sizeInBits()) {
      decoder.seek(index);
  } else {
      // Handle error: index out of range
  }
  ```

---

## Examples

### Example 1: Skipping Header Bits

```cpp
#include "UPERDecoder.h"

// Assume we have a UPER-encoded message in 'data' of length 'dataSize'
std::vector<uint8_t> data = /* ... UPER-packed data ... */;
UPERDecoder decoder(data.data(), data.size());

// Skip the 16-bit header and start decoding the payload
constexpr UPERDecoder::size_type headerBits = 16;
if (headerBits <= decoder.sizeInBits()) {
    decoder.seek(headerBits);
    auto payloadValue = decoder.decodeInteger(/* bitLength= */ 32);
    // Process payloadValue...
}
```

### Example 2: Rewind and Re‑decode

```cpp
#include "UPERDecoder.h"

// Decode a sequence element twice for validation
UPERDecoder decoder(encodedBuffer, bufferLength);

// Initial decode from start
auto firstValue = decoder.decodeInteger(/* bitLength= */ 8);

// Suppose we detect a format mismatch and want to re‑read the same 8 bits
decoder.seek(0);
auto retryValue = decoder.decodeInteger(/* bitLength= */ 8);

// Compare or log the values
assert(firstValue == retryValue);
```

---

## Notes

- **No Boundary Checks**: The current implementation simply assigns `m_idx = index;`. It does not guard against out‑of‑bounds indices.  
- **Performance**: Direct assignment incurs minimal overhead, making `seek()` constant time (O(1)).
- **Thread Safety**: Not thread‑safe. Synchronization is required if multiple threads access the same `UPERDecoder` instance.
- **Integration**: Use `seek()` in conjunction with `sizeInBits()` or custom range checks to ensure the cursor remains valid.
- **Use Cases**:  
  - Random access within a UPER bitstream  
  - Re‑decoding for validation or error recovery  
  - Conditional skipping (e.g., optional fields, extensions)

---

*Document generated on:* 2023‑08‑16  
*Author:* UPERDecoder Library Documentation Team

# readConstrainedWholeNumber

### `readConstrainedWholeNumber`

#### Overview
`readConstrainedWholeNumber` reads an ASN.1 constrained whole number from the underlying UPER (Unaligned Packed Encoding Rules) bit stream managed by the decoder. Given a lower (`minimum`) and upper (`maximum`) bound, it calculates the smallest number of bits required to represent the full range, reads that many bits from the current position, and returns the decoded value scaled back into the expected range.

#### Parameters
| Name       | Type       | Description |
|------------|------------|-------------|
| `minimum`  | `int64_t`  | Inclusive lower bound of the constrained whole number. |
| `maximum`  | `int64_t`  | Inclusive upper bound of the constrained whole number. Must be greater than or equal to `minimum`. |

#### Returns
| Type       | Description |
|------------|-------------|
| `int64_t`  | The decoded whole number, guaranteed to lie between `minimum` and `maximum`, inclusive. |

#### Exceptions / Errors
- **Assertion failure (`assert(minimum <= maximum)`):** Triggered if the provided bounds are invalid (i.e., `minimum` is greater than `maximum`). This is a debug-time check and typically only active when assertions are enabled.

#### Examples

```cpp
// Example 1: Decode a value constrained between 0 and 127.
const int64_t minValue = 0;
const int64_t maxValue = 127;
int64_t decoded = decoder.readConstrainedWholeNumber(minValue, maxValue);
// 'decoded' now holds a value in [0, 127].
```

```cpp
// Example 2: Decode a negative constrained range.
const int64_t minValue = -50;
const int64_t maxValue = 50;
int64_t decoded = decoder.readConstrainedWholeNumber(minValue, maxValue);
// Works with asymmetric ranges; result lies between -50 and 50.
```

#### Notes
- The method calculates the number of bits required to represent the range `[minimum, maximum]` by computing `range = maximum - minimum` and using `64 - std::countl_zero(range)` to find the position of the most significant 1-bit.
- Values are retrieved from the bit stream using `m_data.valueAtMSB<int64_t>(m_idx, bits)` and the reading index (`m_idx`) is advanced by the number of bits read.
- The read value is offset by `minimum` to convert the zero-based encoded value back into the original constrained range.
- If `minimum == maximum`, no bits are read (`bits` becomes 0), so the function simply returns `minimum`.

# readUnconstrainedWholeNumber

```markdown
# `UPERDecoder::readUnconstrainedWholeNumber`

## Overview
Reads an unconstrained ASN.1 INTEGER value from the underlying UPER-encoded bitstream and returns it as a signed 64-bit integer. The function first retrieves the length determinant (number of octets used to encode the integer), validates that the length fits within 64 bits, and then loads the corresponding bytes starting from the current read index. This method is suitable for decoding positive INTEGER fields that do not exceed 64 bits in length.

## Parameters
This method does not take any external arguments. It operates on the decoder’s internal state:
- **Internal state**
  - `m_data`: Encapsulates the byte buffer being decoded.
  - `m_idx`: Current bit offset/index in the buffer.
  - `readLengthDeterminant()`: Helper that consumes and returns the length (in octets) of the upcoming integer value.

## Returns
- **Type:** `int64_t`
- **Description:** The decoded integer value as read from the stream. If the encoded length exceeds 8 bytes, the function returns `0` after recording an error. Negative values are currently returned unchanged and require additional handling (see Notes).

## Exceptions / Errors
- If the length determinant indicates an INTEGER encoded with more than 8 bytes, the method calls `setError("Encountered INTEGER bigger than 64bit, not implemented.");` and returns `0`. Larger integers are not supported by this implementation.
- There is no explicit exception thrown; error reporting relies on the decoder’s `setError` mechanism.

## Examples

### Example 1: Decoding a small positive integer
```cpp
UPERDecoder decoder(bitstreamData);
int64_t value = decoder.readUnconstrainedWholeNumber();
// value now holds the decoded INTEGER; bit index has advanced by 8 * lengthDeterminant bytes.
```

### Example 2: Handling unsupported large integers
```cpp
UPERDecoder decoder(bitstreamDataWithLargeInteger);
int64_t value = decoder.readUnconstrainedWholeNumber();
if (decoder.hasError()) {
    // Length was > 8 bytes; re-evaluate input or signal failure.
}
```

## Notes
- `readUnconstrainedWholeNumber` assumes the INTEGER is encoded using the minimum number of octets needed to represent it (no fixed size constraint) and relies on the initial length determinant to know how many bytes to read.
- The implementation uses `valueAtMSB<int64_t>` to read bytes in big-endian order and grows `m_idx` by the number of consumed bits (`8 * len`).
- Negative INTEGER values are currently returned as read from the buffer; additional logic is required to perform two’s-complement conversion for correct signed interpretation.
- Byte lengths greater than 8 are explicitly rejected to avoid overflow and signal unsupported values.
```

# readLengthDeterminant

```markdown
# `UPERDecoder::readLengthDeterminant`

```cpp
UPERDecoder::size_type UPERDecoder::readLengthDeterminant();
```

## Overview
Reads an ASN.1 **length determinant** from the Unaligned Packed Encoding Rules (UPER) bit‑stream. The length determinant indicates how many bytes of data follow for a length‐specified field. This method implements the UPER length‐determinant encoding rules:

1. **Short form** (single octet):
   - If the most‐significant bit (MSB) of the first octet is `0`, the remaining 7 bits represent the length directly (0–127).
2. **Two‐octet form** (extended short form):
   - If the two MSBs of the first octet are `10`, the lower 7 bits of the first octet and the next octet (0–255) form a 15‑bit length (128–16 383).
3. **Reserved forms** (fixed lengths):
   - First octet values `0xC1`–`0xC4` map to the fixed lengths 16 384, 32 768, 49 152, and 65 536 respectively.
4. **Error**:
   - Any other first octet value is invalid and triggers an error.

## Parameters
This method takes no explicit parameters. It advances and reads from the decoder’s internal bit‑stream state (`m_idx` and `m_data`).

| Name | Type               | Description                                         |
| ---- | ------------------ | --------------------------------------------------- |
| –    | –                  | Implicitly uses `m_idx` (bit index) and `m_data`    |

## Returns
| Type                            | Description                                                      |
| ------------------------------- | ---------------------------------------------------------------- |
| `UPERDecoder::size_type`        | The decoded length (in octets) as specified by the length determinant. If an error occurs, returns `0`. |

## Exceptions / Errors
| Condition                                                                                       | Behavior                                              |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Invalid first‐octet pattern (not matching 0xxxxxxx, 10xxxxxx, or 0xC1–0xC4)                    | Calls `setError("Encountered invalid length determinant.")` and returns `0`. |
| Errors propagated from `readConstrainedWholeNumber` when reading the second octet in extended form | Error state is set inside `readConstrainedWholeNumber`. |

## Examples

### Example 1 – Decoding a short-form length (0–127)
```cpp
// Suppose the next 8 bits are: 0b0100'1010 (0x4A = 74).
// MSB = 0 → short form ⇒ length = 0x4A = 74 bytes.
UPERDecoder decoder(bitBuffer);
auto length = decoder.readLengthDeterminant();
if (decoder.hasError()) {
    // handle error...
} else {
    std::cout << "Short-form length = " << length << " bytes\n";
    // Now read 'length' bytes of content...
}
```

### Example 2 – Decoding an extended short form length (128–16383)
```cpp
// First octet: 0b1000'0010 (0x82).
//   → Bits 7-6 = 10 → extended form.
//   → Lower 7 bits = 0x02.
// Next octet read via readConstrainedWholeNumber(0,255) returns, say, 0x40 (64).
// Computed length = (0x02 << 8) | 0x40 = 0x240 = 576 bytes.
UPERDecoder decoder(bitBuffer);
auto length = decoder.readLengthDeterminant();
if (!decoder.hasError()) {
    std::cout << "Extended-form length = " << length << " bytes\n";
    // Proceed to read 576 bytes...
}
```

### Example 3 – Reserved form lengths (16 384–65 536)
```cpp
// First octet 0xC2 → reserved for length 32768.
UPERDecoder decoder(bitBuffer);
auto length = decoder.readLengthDeterminant();
// length == 32768
```

## Notes
- **Bit‐order**: This method reads the first octet with `m_data.valueAtMSB<size_type>(m_idx, 8)` and then advances `m_idx` by 8 bits.
- **Extended form**: The second‐octet value is obtained via  
  `readConstrainedWholeNumber(0, 255)`, which reads exactly 8 bits.
- **Reserved lengths**: The switch‐case covers only four reserved values (`0xC1`–`0xC4`). If the UPER specification is extended in the future, this logic must be updated.
- **Error handling**: On encountering an invalid pattern, `setError(...)` is invoked and the method returns `0`. Always check `hasError()` (or equivalent) after calling this function.
- For general decoding of constrained whole numbers, see [`readConstrainedWholeNumber`](#readConstrainedWholeNumber).

---
```markdown
### `readConstrainedWholeNumber`

#### Overview
`readConstrainedWholeNumber` reads an ASN.1 constrained whole number from the underlying UPER bit stream managed by the decoder. Given a lower (`minimum`) and upper (`maximum`) bound, it calculates the smallest number of bits required to represent the full range, reads that many bits from the current position, and returns the decoded value scaled back into the expected range.

#### Parameters
| Name       | Type       | Description |
|------------|------------|-------------|
| `minimum`  | `int64_t`  | Inclusive lower bound of the constrained whole number. |
| `maximum`  | `int64_t`  | Inclusive upper bound of the constrained whole number. Must be greater than or equal to `minimum`. |

#### Returns
| Type       | Description |
|------------|-------------|
| `int64_t`  | The decoded whole number, guaranteed to lie between `minimum` and `maximum`, inclusive. |

#### Exceptions / Errors
- **Assertion failure (`assert(minimum <= maximum)`):** Triggered if the provided bounds are invalid (i.e., `minimum` is greater than `maximum`). This is a debug-time check and typically only active when assertions are enabled.

#### Examples

```cpp
// Example 1: Decode a value constrained between 0 and 127.
const int64_t minValue = 0;
const int64_t maxValue = 127;
int64_t decoded = decoder.readConstrainedWholeNumber(minValue, maxValue);
// 'decoded' now holds a value in [0, 127].
```

```cpp
// Example 2: Decode a negative constrained range.
const int64_t minValue = -50;
const int64_t maxValue = 50;
int64_t decoded = decoder.readConstrainedWholeNumber(minValue, maxValue);
// Works with asymmetric ranges; result lies between -50 and 50.
```

#### Notes
- The method calculates the number of bits required to represent the range `[minimum, maximum]` by computing `range = maximum - minimum` and using `64 - std::countl_zero(range)` to find the position of the most significant 1-bit.
- Values are retrieved from the bit stream using `m_data.valueAtMSB<int64_t>(m_idx, bits)` and the reading index (`m_idx`) is advanced by the number of bits read.
- The read value is offset by `minimum` to convert the zero-based encoded value back into the original constrained range.
- If `minimum == maximum`, no bits are read (`bits` becomes 0), so the function simply returns `minimum`.
```
```


# readUtf8String

```markdown
# `UPERDecoder::readUtf8String`

## Overview
`readUtf8String` decodes a length-prefixed UTF-8 string from the UPER (Unaligned Packed Encoding Rules) bit stream managed by `UPERDecoder`. It first reads an ASN.1 length determinant (via `readLengthDeterminant`), then consumes that number of octets from the underlying bit buffer, interprets them as UTF-8 encoded bytes, and returns the resulting `QString`. The method also advances the decoder’s bit index (`m_idx`) accordingly.

## Parameters
This method takes no explicit parameters. It operates on the decoder’s internal state:

| Name | Type | Description |
| ---- | ---- | ----------- |
| – | – | Implicitly reads from the bit index `m_idx` and the bit-buffer accessor `m_data`. |

## Returns
| Type | Description |
| ---- | ----------- |
| `QString` | The decoded UTF-8 string. If an error occurs while reading the length determinant or bytes, the returned string may be empty and the decoder enters an error state. |

## Exceptions / Errors
| Condition | Behavior |
| --------- | -------- |
| Any error reported by `readLengthDeterminant()` (e.g., invalid first octet, out-of-range length) | The decoder’s error state is set, and the function returns an empty string. Subsequent calls should check `hasError()` (or equivalent). |
| Reading past the available data (`m_data.byteArrayAt` requests more bytes than available) | Assumes `byteArrayAt` handles bounds checking; if it fails internally, the decoder should already be in an error state. |

## Examples

### Example 1 – Reading a short UTF-8 string
```cpp
// Bitstream contains:
// - Length determinant (short form): 0x05 (5 bytes)
// - UTF-8 bytes for "Hello".
UPERDecoder decoder(bitBuffer);
QString text = decoder.readUtf8String();

if (decoder.hasError()) {
    // Handle decode failure
} else {
    qDebug() << "Decoded string:" << text; // Outputs "Hello"
}
```

### Example 2 – Decoding a longer, extended-length string
```cpp
// Bitstream:
// - Length determinant (extended form): first octet 0x82, second octet 0x10 (total length 0x0210 = 528 bytes).
// - Followed by 528 bytes of UTF-8 payload.
UPERDecoder decoder(bitBuffer);
QString longText = decoder.readUtf8String();
if (!decoder.hasError()) {
    qDebug() << "Decoded UTF-8 payload of length" << longText.size();
    // Process the payload...
}
```

## Notes
- **Length Determinant**: The number of bytes to read is determined by `readLengthDeterminant()`, which implements the UPER length encoding (short form, extended form, or reserved fixed lengths). Always verify `hasError()` after calling this method because an invalid length determinant immediately puts the decoder into an error state.
- **Bit Index Advancement**: After reading `len` octets, the method advances the internal bit index `m_idx` by `len * 8` bits to reflect the consumed bytes.
- **UTF-8 Decoding**: `QString::fromUtf8` is used to convert the raw bytes into a `QString`, so invalid UTF-8 sequences are handled per Qt’s conversion rules (typically replaced with the replacement character).
- **Empty Strings**: A zero length determinant is valid and results in an empty string without consuming additional bytes.
- **Error Handling Strategy**: This method does not throw exceptions; instead, it relies on the decoder’s internal error tracking. Callers should check `hasError()` (or similar) to detect failures rather than inspecting the returned string alone.
- **Dependency**: Relies on `m_data.byteArrayAt(m_idx, len)` fetching `len` bytes starting at the current bit position. Ensure the decoder buffer contains enough data before calling this method to avoid undefined behavior.

# readBoolean

# `UPERDecoder::readBoolean`

Reads a single boolean value from the underlying UPER‑encoded data stream. Internally, it checks the next byte in the data buffer, advances the read index by one, and interprets any non‑zero byte as `true` (zero as `false`).

---

## Overview

In Unaligned Packed Encoding Rules (UPER), a boolean value is represented by a single bit (0 = `FALSE`, 1 = `TRUE`). The `readBoolean` method provides a simple way to extract one byte at a time from the decoder’s internal buffer, treating non‑zero bytes as `true` and zero bytes as `false`. This method advances the internal cursor (`m_idx`) by one byte on each call.

---

## Signature

```cpp
bool UPERDecoder::readBoolean();
```

---

## Parameters

This method does **not** take any explicit parameters. It operates on the decoder’s internal state:

| Member Variable | Type                | Description                                              |
| --------------- | ------------------- | -------------------------------------------------------- |
| `m_data`        | `std::vector<uint8_t>` (or `std::vector<char>`) | Buffer holding the raw UPER‑encoded bytes. |
| `m_idx`         | `std::size_t`       | Current read index into `m_data`.                        |

---

## Returns

| Return Type | Description                                                                                   |
| ----------- | --------------------------------------------------------------------------------------------- |
| `bool`      | The boolean value read:  
- `false` if the byte at the current index is zero (`0x00`).  
- `true` if the byte is any non‑zero value.                                                   |

---

## Exceptions / Errors

| Exception Type       | Condition                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `std::out_of_range`  | Thrown by `m_data.at(m_idx++)` if `m_idx` is beyond the end of the `m_data` buffer.           |

---

## Examples

### Example 1: Basic Boolean Extraction

```cpp
#include <iostream>
#include <vector>

// Assume UPERDecoder is already defined and included
// UPERDecoder decoder(data);

int main() {
    // Prepare a buffer: 0x00 → false, 0x01 → true, 0xFF → true (non-zero)
    std::vector<uint8_t> data = { 0x00, 0x01, 0xFF };
    UPERDecoder decoder(data);

    bool b0 = decoder.readBoolean();  // false
    bool b1 = decoder.readBoolean();  // true
    bool b2 = decoder.readBoolean();  // true

    std::cout << std::boolalpha
              << "b0 = " << b0 << "\n"
              << "b1 = " << b1 << "\n"
              << "b2 = " << b2 << "\n";
    return 0;
}
```

**Output:**
```
b0 = false
b1 = true
b2 = true
```

---

### Example 2: Reading Multiple Flags in a Protocol Structure

```cpp
#include <vector>

// Example ASN.1–like structure representing two feature flags
struct FeatureFlags {
    bool featureA;
    bool featureB;
};

FeatureFlags parseFeatureFlags(UPERDecoder &decoder) {
    FeatureFlags flags;
    flags.featureA = decoder.readBoolean();
    flags.featureB = decoder.readBoolean();
    return flags;
}

int main() {
    // Byte values: 0x01 → featureA = true, 0x00 → featureB = false
    std::vector<uint8_t> rawData = { 0x01, 0x00 };
    UPERDecoder decoder(rawData);

    FeatureFlags ff = parseFeatureFlags(decoder);
    // Now ff.featureA == true, ff.featureB == false

    return 0;
}
```

---

## Notes

- **Byte‑level vs. Bit‑level**  
  While UPER boolean values are conceptually single bits, this implementation reads at the **byte** granularity. It stores each boolean as a separate byte in `m_data`. Any non‑zero byte is equivalent to UPER’s `TRUE` (bit = 1).

- **Index Management**  
  The post‑increment operator (`m_idx++`) ensures that after reading the current byte, the internal index advances by one. Calling `readBoolean` multiple times sequentially will consume consecutive bytes.

- **Bounds Checking**  
  Using `std::vector::at()` provides automatic bounds checking. If the decoder attempts to read past the end of `m_data`, `std::out_of_range` will be thrown, helping catch malformed or truncated input early.

- **Performance Consideration**  
  For very high‑performance decoding (e.g., decoding millions of booleans), you might switch from `at()` to `operator[]` and add manual bounds checks or assume pre‑validated data to eliminate the extra range‑check overhead.

---

*End of documentation for `UPERDecoder::readBoolean`*

# readIA5StringData

```markdown
# `readIA5StringData`

## Overview
`readIA5StringData` is a helper method from the `UPERDecoder` class used to read a fixed number of IA5 (ASCII) characters from the underlying UPER (Unaligned Packed Encoding Rules) bitstream. Each character is stored as a 7-bit value; the method sequentially extracts each character from the bit buffer, advances the read index by 7 bits per character, and returns the resulting byte array. This is typically used when decoding ASN.1 IA5String fields encoded with UPER.

## Parameters
- `size_type len`  
  The number of IA5 (7-bit ASCII) characters to read from the current position in the bitstream. This value determines how many 7-bit chunks will be consumed from the buffer.

## Returns
- `QByteArray`  
  A byte array containing the decoded IA5 string of length `len`. Each byte represents one ASCII character reconstructed from the 7-bit values pulled from the bitstream.

## Exceptions / Errors
- `std::out_of_range` (implicit)  
  If `len` would cause the decoder to read beyond the available data, `m_data.valueAtMSB` or the underlying buffer access may throw an out-of-range exception. Callers should ensure enough bits remain in the stream before invoking this method.
- `std::runtime_error` (implementation-specific)  
  If `m_data.valueAtMSB` enforces stricter checks (e.g., invalid position or corrupted stream), it may throw a runtime exception. The method itself does not perform checks beyond what the bit buffer enforces.

## Examples

### Example 1: Decoding an IA5String of known length
```cpp
UPERDecoder decoder(bitBuffer);
size_t length = 5; // The ASN.1 schema tells us the IA5String is 5 characters long
QByteArray ia5String = decoder.readIA5StringData(length);
// ia5String now contains 5 ASCII characters reconstructed from 7-bit segments.
```

### Example 2: Reading an IA5String inside a larger decoding routine
```cpp
// Assume we decoded the length prefix for an IA5 string earlier.
size_t ia5Length = decodeLengthPrefix(bitBuffer);
QByteArray ia5String = decoder.readIA5StringData(ia5Length);
std::string asciiString = ia5String.toStdString();
// Continue with decoding remaining ASN.1 components
```

## Notes
- Each character is read by invoking `m_data.valueAtMSB<char>(m_idx, 7)` which reads 7 bits interpreted as an ASCII character and is then appended to the result.
- The method advances the internal bit index (`m_idx`) by 7 bits per character to keep track of the stream position.
- If `len` is zero, the method returns an empty `QByteArray` without touching the buffer.
- `QByteArray::reserve` is used to preallocate space to avoid reallocations while appending characters.
- The method assumes the caller has already validated the length and that the streaming data aligns with the expected IA5 encoding (7-bit characters).
```

# readIA5String

# `UPERDecoder::readIA5String`

## Overview
`readIA5String` decodes an ASN.1 `IA5String` value from the current position of a UPER (Unaligned Packed Encoding Rules) bitstream. The method first reads the IA5 string’s length determinant, which specifies how many IA5 (7-bit ASCII) characters follow, and then delegates to `readIA5StringData` to reconstruct the exact bytes. This helper abstracts the two-step process of length determination and character extraction, making it easy to decode length-prefixed IA5String fields.

## Parameters
This method does not take explicit parameters. It operates on the decoder’s internal state:
- **Implicit state**:  
  - `m_idx`: current bit position in the bitstream.  
  - `m_data`: underlying bit buffer from which bits are read.

## Returns
| Type | Description |
| ---- | ----------- |
| `QByteArray` | The decoded IA5 string as a sequence of ASCII bytes. Each byte corresponds to one IA5 character, reconstructed from 7-bit segments in the stream. If the length determinant reads zero, an empty `QByteArray` is returned. |

## Exceptions / Errors
- `std::out_of_range` (implicit): If the length determinant or IA5 data reference bits beyond the available buffer, the underlying bit-access helper (`m_data.valueAtMSB`) may throw out-of-range exceptions.
- `std::runtime_error` or decoder-specific errors: If the stream is corrupted, length determinant is invalid, or the bit buffer enforces strict checks, the helper methods (`readLengthDeterminant`, `readIA5StringData`) can raise runtime errors or set the decoder’s error state. Callers should inspect `hasError()` (or similar) after invocation.

## Examples

### Example 1 – Decoding an IA5String field with dynamic length
```cpp
UPERDecoder decoder(bitBuffer);
// Read an IA5 string that starts with a length determinant.
QByteArray ia5Value = decoder.readIA5String();
if (decoder.hasError()) {
    // Handle decoding failure (invalid length determinant or out-of-range data).
} else {
    std::cout << "Decoded IA5String: " << ia5Value.constData() << "\n";
}
```

### Example 2 – Composing with higher-level ASN.1 decoding
```cpp
// Suppose schema says we have: MyType ::= SEQUENCE { name IA5String }
// After other fields are decoded:
QByteArray name = decoder.readIA5String();
std::string nameStr = name.toStdString();  // Convert to std::string for business logic.
// Continue decoding rest of SEQUENCE...
```

## Notes
- `readIA5String` internally calls `readLengthDeterminant()` to obtain the string length in octets before reading characters. This means the method supports all UPER length determinant encodings (short form, extended short form, and reserved fixed lengths).
- No length validation is performed beyond what `readLengthDeterminant` enforces; ensure that the enclosing schema or runtime logic makes sense of the length before relying on the result.
- The actual IA5 characters are reconstructed by `readIA5StringData`, which consumes 7 bits per character and appends each to a `QByteArray`.
- If the length determinant resolves to 0, the method immediately returns an empty `QByteArray` without touching the bitstream further.
- Always verify the decoder’s error state (`hasError()`, `errorCode()`, etc.) after calling this method to catch malformed encodings early.

# readIA5String

```markdown
# `readIA5String`

## Overview
`readIA5String` decodes an ASN.1 `IA5String` value from the underlying UPER (Unaligned Packed Encoding Rules) bit stream. It first determines how many characters are present—either by using a fixed length (when `minLength == maxLength`) or by decoding a constrained whole number that specifies the length. Once the length is known, it delegates to `readIA5StringData` to read the corresponding number of 7-bit ASCII characters and returns them as a `QByteArray`.

## Parameters
| Name         | Type        | Description |
|--------------|-------------|-------------|
| `minLength`  | `size_type` | The minimum (inclusive) number of IA5 characters expected in the string. |
| `maxLength`  | `size_type` | The maximum (inclusive) number of IA5 characters allowed for the string. When equal to `minLength`, the length is fixed; otherwise it describes the upper bound used when decoding the constrained length field. |

## Returns
| Type        | Description |
|-------------|-------------|
| `QByteArray` | A byte array containing the decoded IA5 (ASCII) string. Each byte represents one character extracted from the UPER bit stream. |

## Exceptions / Errors
- **Assertion failure (`assert(minLength <= maxLength)`):** Thrown by `readConstrainedWholeNumber` if the provided range is invalid. This check is typically active only in debug builds.
- **`std::out_of_range` / `std::runtime_error`:** Propagated from `readIA5StringData` or the underlying bit-buffer reader if the requested length exceeds the remaining bits or the stream state is invalid.

## Examples

### Example 1: Decoding a fixed-length IA5 string (length is known from schema)
```cpp
// According to the schema, the field is always 6 characters long.
QByteArray ia5Value = decoder.readIA5String(6, 6);
// Decoded string is exactly 6 characters; no length indicator was read from the stream.
```

### Example 2: Decoding a length-prefixed IA5 string
```cpp
// The schema encodes the string length as a constrained whole number between 0 and 20.
QByteArray ia5Value = decoder.readIA5String(0, 20);
// The decoder first reads the constrained length (0..20) and then reads that many characters.
```

## Notes
- When `minLength == maxLength`, no length bits are consumed from the stream; the function directly interprets the string as having that fixed length.
- If `minLength != maxLength`, `readConstrainedWholeNumber` determines how many bits are needed to represent the range, reads the encoded length value, and returns it before invoking `readIA5StringData`.
- The decoded IA5 string is returned as a `QByteArray`, where each byte holds the ASCII value of one character. The caller can convert it to `std::string` or `QString` if desired.
- Ensure that the remaining bit stream contains enough data for the requested number of 7-bit characters; otherwise, the downstream reader may throw.
```

# readOctetString

```markdown
# `UPERDecoder::readOctetString`

## Overview
Reads an ASN.1 **octet string** encoded in the Unaligned Packed Encoding Rules (UPER) bit-stream. The method first decodes the preceding length determinant (using `readLengthDeterminant`) to determine how many bytes the octet string contains, then extracts exactly that many bytes from the decoder’s buffer. Internally, the decoder tracks the current bit index (`m_idx`), so the method advances the cursor by the length in bits (`len * 8`) after consuming the data.

## Parameters
This method takes no explicit parameters. It relies on the decoder’s internal state:

| Name   | Type   | Description |
| ------ | ------ | ----------- |
| –      | –      | Implicitly uses `m_idx` (bit index) and `m_data` (bit buffer) to read the length determinant and the subsequent octet string data. |

## Returns

| Type            | Description |
| --------------- | ----------- |
| `QByteArray`    | The raw octet string bytes whose size matches the decoded length determinant. On error, returns an empty `QByteArray` and the decoder’s error state is set accordingly. |

## Exceptions / Errors
| Condition | Behavior |
| --------- | -------- |
| Error decoding the length determinant (invalid encoding, unsupported reserved values, etc.) | The underlying `readLengthDeterminant` sets the decoder’s error state (e.g., calling `setError(...)`) and returns `0`. Consequently, `readOctetString` returns an empty `QByteArray`. Always check `hasError()` after calling this function before trusting the returned data. |

## Examples

### Example 1 – Reading a short-form octet string
```cpp
// Bit stream: [length determinant = 0x05][5 octets of payload]
UPERDecoder decoder(bitBuffer);
auto octets = decoder.readOctetString();
if (decoder.hasError()) {
    // Handle error...
} else {
    // octets.size() == 5
    processPayload(octets);
}
```

### Example 2 – Reading a longer octet string via extended length form
```cpp
// First octet of length determinant indicates extended form (128–16 383 bytes)
UPERDecoder decoder(bitBuffer);
auto octets = decoder.readOctetString();
if (!decoder.hasError()) {
    std::cout << "Decoded octet string length: " << octets.size() << '\n';
    // Use octets (e.g., parse nested ASN.1 value, pass to buffering logic, etc.)
}
```

## Notes
- The method depends on `readLengthDeterminant()` to decode the length. That function follows the UPER rules for short form, extended short form, and reserved lengths (see its documentation for details).
- After retrieving the byte array with `m_data.byteArrayAt(m_idx, len)`, the bit index `m_idx` is advanced by `len * 8` bits to keep the decoder aligned with the next field.
- If the decoded length is zero, `byteArrayAt` returns an empty `QByteArray`, and the method simply advances by `0` bits.
- Because this method accesses `m_data` directly, ensure that the decoded length does not exceed the remaining buffer; `readLengthDeterminant()` should prevent overreads via length checks and error reporting.
- Always verify `decoder.hasError()` after the call, since both the length and the octet string extraction may fail silently (returning empty data) while setting the error flag.

# readSequenceOfConstrainedWholeNumber

```markdown
# `UPERDecoder::readSequenceOfConstrainedWholeNumber`

## Overview
`readSequenceOfConstrainedWholeNumber` decodes a UPER (Unaligned Packed Encoding Rules) encoded SEQUENCE OF constrained whole numbers. Using the ASN.1 length determinant rules, it first determines how many elements are present and then decodes each element within the specified inclusive range `[minimum, maximum]`. The resulting values are returned as a `QList<int>` preserving the decoded order.

## Parameters

| Name      | Type     | Description |
|-----------|----------|-------------|
| `minimum` | `int64_t` | Inclusive lower bound for every constrained whole number in the sequence. |
| `maximum` | `int64_t` | Inclusive upper bound for every constrained whole number in the sequence. Must satisfy `minimum <= maximum`. |

## Returns

| Type          | Description |
|---------------|-------------|
| `QList<int>` | A list containing all decoded integers. Each entry respects the provided `minimum` and `maximum` bounds. |

## Exceptions / Errors
- While `readSequenceOfConstrainedWholeNumber` itself does not throw, it propagates errors asserted or reported by its helpers:
  - `readLengthDeterminant` may call `setError(...)` and return `0` if the encoded length determinant is malformed.
  - `readConstrainedWholeNumber` asserts that `minimum <= maximum` and may also raise errors if the bit stream is exhausted or corrupted.
- Callers should verify the decoder’s error state (e.g., via `hasError()`) after invoking this method.

## Examples

### Example 1 – Decode a sequence of small non-negative values
```cpp
const int64_t minValue = 0;
const int64_t maxValue = 7;
// Bit stream contains: length deterministic for 3 elements, each constrained to [0,7].
auto values = decoder.readSequenceOfConstrainedWholeNumber(minValue, maxValue);
if (!decoder.hasError()) {
    // Expect values.size() == 3, each between 0 and 7.
}
```

### Example 2 – Decode a sequence with negative and positive bounds
```cpp
const int64_t minValue = -10;
const int64_t maxValue = 10;
// UPER stream encodes a SEQUENCE OF INTEGER (MIN..MAX) where each value is in [-10, 10].
auto values = decoder.readSequenceOfConstrainedWholeNumber(minValue, maxValue);
// After decoding, 'values' holds all numbers decoded from the stream in order.
```

### Example 3 – Handling empty sequences
```cpp
const int64_t minValue = 1;
const int64_t maxValue = 5;
// The length determinant encodes zero elements.
auto values = decoder.readSequenceOfConstrainedWholeNumber(minValue, maxValue);
// values.empty() == true
```

## Notes
- The method first calls `readLengthDeterminant()` to determine how many sequence elements are encoded. That determinant follows the UPER rules for short form, extended short form, and reserved fixed lengths.
- Each element is decoded by calling `readConstrainedWholeNumber(minimum, maximum)`. This helper computes the number of bits needed for the range and reads exactly that many bits, translating the zero-based encoded value back into the specified constraint range.
- Because a fixed range is provided externally, every element in the resulting `QList<int>` is guaranteed to be within `[minimum, maximum]`.
- Use this function whenever the ASN.1 specification defines a SEQUENCE OF constrained whole numbers and you rely on UPER encoding/decoding.
- If the encoded sequence is very large, consider the memory and performance characteristics of storing all elements in a `QList<int>`.

# readSequenceOfUnconstrainedWholeNumber

```markdown
# `UPERDecoder::readSequenceOfUnconstrainedWholeNumber`

## Overview
Reads a **SEQUENCE OF** unconstrained ASN.1 `INTEGER` values from the current position in the UPER‑encoded bitstream. Under UPER, a sequence of variable‑length elements (in this case `INTEGER`s with no upper or lower bound) is prefixed by a length determinant that specifies how many elements follow. This method:

1. Decodes the length determinant (the number of `INTEGER` elements in the sequence).
2. Iterates that many times, calling `readUnconstrainedWholeNumber()` to decode each element.
3. Returns the decoded values in a `QList<int>`.

## Parameters
This method takes no explicit arguments. It operates entirely on the decoder’s internal state:
- `m_data`: the underlying bit buffer  
- `m_idx` : the current bit offset within that buffer  

Internally, it also calls:
- `readLengthDeterminant()` to obtain the sequence length (number of elements).
- `readUnconstrainedWholeNumber()` to read each individual `INTEGER`.

## Returns
| Type           | Description                                                                 |
| -------------- | --------------------------------------------------------------------------- |
| `QList<int>`   | A list of decoded integers. If an error occurs while decoding, this list may be empty or partially filled; always check `decoder.hasError()`. |

## Exceptions / Errors
This function does **not** throw C++ exceptions. Instead, it propagates error conditions via the decoder’s internal error state (`setError()` / `hasError()`):
1. **Invalid length determinant**  
   If `readLengthDeterminant()` encounters an invalid form (per UPER rules), it calls `setError("Encountered invalid length determinant.")` and returns a length of `0`. As a result, `readSequenceOfUnconstrainedWholeNumber()` returns an empty list.
2. **Unsupported large INTEGER**  
   If any call to `readUnconstrainedWholeNumber()` detects an INTEGER encoded in more than 8 bytes, it sets an error (`"Encountered INTEGER bigger than 64bit, not implemented."`) and returns `0` for that element.  
3. **General decoding errors**  
   Any other error flagged by the underlying calls (`readLengthDeterminant()` or `readUnconstrainedWholeNumber()`) will be recorded via `setError()`. Always inspect `decoder.hasError()` after calling this method.

## Examples

### Example 1 – Decoding a simple sequence of integers
```cpp
// Suppose bitstreamData encodes an ASN.1 SEQUENCE OF INTEGER {10, 20, 30}.
UPERDecoder decoder(bitstreamData);
QList<int> sequence = decoder.readSequenceOfUnconstrainedWholeNumber();

if (decoder.hasError()) {
    std::cerr << "Decoding error: " << decoder.errorMessage() << "\n";
} else {
    std::cout << "Decoded " << sequence.size() << " elements:\n";
    for (int value : sequence) {
        std::cout << "  value = " << value << "\n";
    }
}
```

### Example 2 – Handling an empty or error sequence
```cpp
// A bitstream where the length determinant is zero or invalid.
UPERDecoder decoder(corruptOrEmptyBitstream);
auto result = decoder.readSequenceOfUnconstrainedWholeNumber();

// In UPER, a length of 0 is a valid empty sequence, but if the length
// determinant was malformed, hasError() will be true.
if (decoder.hasError()) {
    std::cerr << "Failed to read sequence: " << decoder.errorMessage() << "\n";
} else if (result.isEmpty()) {
    std::cout << "Sequence was empty (length == 0).\n";
}
```

## Notes
- **Length Determinant Semantics**  
  The first step calls `readLengthDeterminant()`, which under UPER encodes the number of sequence elements (not bytes). The returned `size` is the count of `INTEGER` entries that follow.
- **Performance**  
  We reserve capacity in the `QList<int>` (`result.reserve(size)`) to avoid repeated reallocations when appending elements.
- **Bit‑order and Index Advancement**  
  Both the length determinant and each unconstrained whole number consume bits from the buffer, advancing `m_idx` by the appropriate amount.
- **Error Propagation**  
  No exceptions are thrown; errors are recorded internally. Always guard subsequent processing by checking `decoder.hasError()` or inspecting `decoder.errorMessage()`.
- **Integer Width**  
  Although this routine returns `int` (32‑bit on many platforms), it calls `readUnconstrainedWholeNumber()` which returns a 64‑bit integer (`int64_t`). Values exceeding 32 bits will be truncated. If you need full 64‑bit range, adapt this method’s signature accordingly.
```


# readSequenceOfIA5String

# `UPERDecoder::readSequenceOfIA5String`

```cpp
QList<QByteArray> UPERDecoder::readSequenceOfIA5String();
```

---

## Overview

`readSequenceOfIA5String` decodes an ASN.1 **SEQUENCE OF IA5String** from a UPER (Unaligned Packed Encoding Rules) bit‑stream. Under the hood, it:

1. Reads a **length determinant** (i.e. the number of IA5String elements) via `readLengthDeterminant()`.  
2. Iteratively calls `readIA5String()` to decode each IA5String value.  
3. Returns the collection of decoded IA5String values as a `QList<QByteArray>`.

This routine is typically used when an ASN.1 schema defines a field such as:
```asn1
MyList ::= SEQUENCE OF IA5String
```

---

## Parameters

This method does **not** take any explicit parameters. Instead, it consumes bits from the decoder’s internal state:

| Implicit State | Description                                      |
| -------------- | ------------------------------------------------ |
| `m_idx`        | Current bit‐offset in the UPER bit‑stream.       |
| `m_data`       | Underlying bit buffer where raw bits are stored. |

---

## Returns

| Return Type               | Description                                                                 |
| ------------------------- | --------------------------------------------------------------------------- |
| `QList<QByteArray>`       | A list of decoded IA5String elements. Each `QByteArray` holds the ASCII‑byte sequence of one IA5String. <br>• If the length determinant is zero, returns an empty list. |

---

## Exceptions / Errors

Decoding errors can happen at two stages: reading the length determinant or decoding each IA5String. Error conditions include:

| Condition                                                                                   | Behavior                                                                                         |
|---------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| Invalid or out‑of‑range length determinant                                                  | `readLengthDeterminant()` sets the decoder’s error state (`setError(...)`) or returns `0`.       |
| Unterminated or corrupted IA5String data                                                    | `readIA5String()` (or its helper `readIA5StringData`) may throw `std::out_of_range` or `std::runtime_error`. |
| Buffer underflow when accessing bits beyond available data                                  | Low‑level bit accessor (`m_data.valueAtMSB`) throws `std::out_of_range`.                          |

> **Note:** Call `decoder.hasError()` (or your decoder’s equivalent error‑query function) **after** invoking `readSequenceOfIA5String()` to detect and handle any decoding failures.

---

## Examples

### Example 1 – Decoding a Simple SEQUENCE OF IA5String

```cpp
// ASN.1 schema fragment:
//   HostList ::= SEQUENCE OF IA5String

UPERDecoder decoder(bitBuffer);
QList<QByteArray> hostList = decoder.readSequenceOfIA5String();

if (decoder.hasError()) {
    qWarning() << "Failed to decode HostList from UPER stream.";
} else {
    qDebug() << "Decoded" << hostList.size() << "hosts:";
    for (const QByteArray& host : hostList) {
        qDebug() << " -" << host.constData();
    }
}
```

### Example 2 – Integrating into a Higher‑Level Message Parser

```cpp
// ASN.1 schema:
//   MyMessage ::= SEQUENCE {
//     msgId   INTEGER (0..9999),
//     labels  SEQUENCE OF IA5String,
//     payload OCTET STRING
//   }

UPERDecoder decoder(bitBuffer);

// 1. Decode 'msgId'
int msgId = static_cast<int>(decoder.readConstrainedWholeNumber(0, 9999));

// 2. Decode 'labels' (SEQUENCE OF IA5String)
QList<QByteArray> labels = decoder.readSequenceOfIA5String();

// 3. Decode 'payload'
QByteArray payload = decoder.readOctetString();  // Hypothetical helper

if (decoder.hasError()) {
    std::cerr << "Decoding of MyMessage failed at field '"
              << (decoder.errorField().toStdString()) << "'\n";
} else {
    std::cout << "Message #" << msgId << " labels:\n";
    for (const QByteArray& lbl : labels) {
        std::cout << "  * " << lbl.constData() << "\n";
    }
    // Process 'payload'...
}
```

---

## Notes

- **Length Determinant**  
  This method relies on `readLengthDeterminant()` to determine the number of IA5String entries. That helper supports UPER’s short‑form, extended‑form, and reserved fixed lengths (16 384–65 536).

- **IA5String Decoding**  
  Each element is read by `readIA5String()`, which itself:
  1. Reads an IA5String length determinant.  
  2. Consumes 7 bits per character via `readIA5StringData()`.  

- **Empty Sequence**  
  If the length determinant resolves to `0`, no further bits are consumed and an empty `QList<QByteArray>` is returned.

- **Preallocation**  
  To avoid repeated allocations, the internal list is reserved to the decoded size before filling.

- **Error Handling**  
  Always check the decoder’s error state (`hasError()`, `errorCode()`, etc.) after calling this method. Any downstream logic should bail out or recover based on the error context.

---

## See Also

- [UPERDecoder::readLengthDeterminant](#readlengthdeterminant)  
- [UPERDecoder::readIA5String](#readia5string)  
- [UPERDecoder::readConstrainedWholeNumber](#readconstrainedwholenumber)  
- [UPERDecoder::readOctetString](#readoctetstring) (for decoding OCTET STRING fields)

# readSequenceOfUtf8String

```markdown
# `UPERDecoder::readSequenceOfUtf8String`

## Overview
`readSequenceOfUtf8String` decodes an ASN.1 `SEQUENCE OF UTF8String` from the UPER (Unaligned Packed Encoding Rules) bit‐stream managed by `UPERDecoder`. It first reads the sequence length (the number of string elements) via `readLengthDeterminant()`, then iteratively calls `readUtf8String()` to decode each length‑prefixed UTF‑8 string. The result is returned as a `QList<QString>`.

---

## Signature
```cpp
QList<QString> UPERDecoder::readSequenceOfUtf8String();
```

---

## Parameters
This method has **no explicit parameters**. It operates entirely on the decoder’s internal state:
- **`m_idx`** – the current bit index in the UPER bit‑stream.
- **`m_data`** – the underlying bit‑buffer accessor.

---

## Returns
| Type               | Description                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `QList<QString>`   | A Qt list containing the decoded UTF‑8 strings in order. If the length determinant is zero, an empty list is returned.                           |

---

## Errors & Exceptions
This method does **not** throw C++ exceptions. Instead, it relies on the decoder’s internal error tracking (`setError()` / `hasError()`):

| Condition                                                                                      | Behavior                                                                                                      |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Error reading the sequence length (invalid or out‑of‑range length determinant)                 | `readLengthDeterminant()` sets the error state and returns `0`; the method returns an empty list.             |
| Error reading any individual UTF‑8 string (via `readUtf8String()`)                            | `readUtf8String()` sets the error state and returns an empty `QString`; the list will contain empty elements. |
| Subsequent calls after an error                                                                 | Caller should inspect `hasError()` to detect failure; further decoding is undefined without resetting state.  |

---

## Examples

### Example 1 – Decoding a non‑empty sequence of UTF‑8 strings
Suppose the UPER bit‑stream encodes three strings: `"A"`, `"BC"`, and `"DEF"`. The bit‑layout is:
1. Sequence length determinant = `0x03` (3 elements)
2. First string length = `0x01`, bytes = `0x41` (`"A"`)
3. Second string length = `0x02`, bytes = `0x42 0x43` (`"BC"`)
4. Third string length = `0x03`, bytes = `0x44 0x45 0x46` (`"DEF"`)

```cpp
// Initialize decoder with a bit‑buffer containing the above data:
UPERDecoder decoder(bitBuffer);

// Decode a sequence of UTF-8 strings:
QList<QString> names = decoder.readSequenceOfUtf8String();

if (decoder.hasError()) {
    qWarning() << "Failed to decode sequence of UTF8String.";
} else {
    // names == {"A", "BC", "DEF"}
    for (const auto &str : names) {
        qDebug() << str;
    }
}
```

### Example 2 – Decoding an empty sequence
A zero-length determinant is valid and indicates an empty sequence:

```cpp
// Bit‑stream: single octet 0x00 ⇒ length = 0
UPERDecoder decoder(bitBuffer);
auto emptyList = decoder.readSequenceOfUtf8String();

if (!decoder.hasError()) {
    // emptyList.isEmpty() == true
    qDebug() << "Decoded an empty sequence of UTF8String.";
}
```

### Example 3 – Error detection on malformed input
If the first octet of the length determinant is invalid (e.g. 0xFF), the decoder enters an error state:

```cpp
// Bit‑stream begins with 0xFF ⇒ invalid length determinant
UPERDecoder decoder(bitBuffer);
auto badList = decoder.readSequenceOfUtf8String();

// The decoder detects the invalid length and reports an error:
assert(decoder.hasError());
qDebug() << "Error decoding sequence of UTF8String.";
```

---

## Notes
- **Length Determinant**  
  Internally calls `readLengthDeterminant()`, which implements UPER rules for short, extended, or reserved fixed‐length forms. Always verify `hasError()` after calling this method, because an invalid determinant immediately sets the decoder into an error state.

- **UTF‑8 String Decoding**  
  Each element is read via `readUtf8String()`, which:
  1. Reads its own length determinant.
  2. Consumes that many bytes from `m_data`, converting them with `QString::fromUtf8`.
  3. Advances `m_idx` by `length * 8` bits.

- **Performance**  
  The resulting `QList<QString>` is pre‑reserved to the decoded size to minimize reallocations.

- **Error Propagation**  
  This method does not clear prior error state. If a previous decoding step failed, `readSequenceOfUtf8String()` will still return (possibly empty) data but the decoder remains in error. Always call `hasError()` between major decoding operations.

- **Bit Index Advancement**  
  On successful decode, `m_idx` advances by:
  - 8 bits for the sequence‐length determinant,
  - plus for each element: 8 bits for that string’s length determinant (or more if extended form) and `N*8` bits for the string bytes.

---

## See Also
- [`UPERDecoder::readUtf8String`](#readutf8string)
- [`UPERDecoder::readLengthDeterminant`](#readlengthdeterminant)
- [`UPERDecoder::readConstrainedWholeNumber`](#readconstrainedwholenumber)
```

# readObjectIdentifier

```markdown
# `UPERDecoder::readObjectIdentifier`

## Overview
Decodes an ASN.1 `OBJECT IDENTIFIER` value from the UPER (Unaligned Packed Encoding Rules) bit stream managed by `UPERDecoder`. The method first reads a length determinant that indicates how many octets encode the OID. It then parses the first component (which encodes the first two ASN.1 arcs in a single value) and iteratively reads the remaining components until the declared byte length has been consumed. The resulting OID is returned as a dotted decimal string (e.g., `1.2.840.10045`).

## Parameters
This method does not take explicit parameters. It operates on the decoder’s internal state:
- **Implicit state**: `m_idx` (current bit index) and `m_data` (bit buffer).

| Name | Type | Description |
| ---- | ---- | ----------- |
| – | – | Uses the decoder’s internal bit stream (`m_idx`/`m_data`). |

## Returns
| Type | Description |
| ---- | ----------- |
| `QByteArray` | The decoded dotted-decimal OID string. Returns an empty `QByteArray` if the OID could not be decoded (e.g., zero length, insufficient data, or a decoding error). |

## Exceptions / Errors
| Condition | Behavior |
| --------- | -------- |
| Length determinant is `0` | No data to read → returns empty `QByteArray`. |
| Declared size exceeds remaining data (`m_idx + size * 8 > m_data.size()`) | Prevents buffer overrun → returns empty `QByteArray`. |
| `readLengthDeterminant` or `readObjectIdentifierComponent` detects an error (invalid encoding, truncated component, etc.) | Decoder’s error flag becomes set internally; method continues to return the empty result produced by the failing helper. |
| Malformed first component (e.g., component value too small/large) | `readObjectIdentifierComponent` is responsible for validation; any failure results in an empty return and an error state. |

> **Note:** Consumers should call `hasError()` (or equivalent) on the decoder to distinguish an empty OID due to error from a legitimately empty input.

## Examples

### Example 1 – Successful OID decode
```cpp
// Example bit stream encodes an OBJECT IDENTIFIER with length determinant = 3 bytes
// and value corresponding to 1.2.840.
UPERDecoder decoder(bitBuffer);
QByteArray oid = decoder.readObjectIdentifier();

if (decoder.hasError()) {
    qWarning() << "Failed to decode OBJECT IDENTIFIER:" << decoder.error();
} else {
    qDebug() << "Decoded OID:" << oid;
// -> Decoded OID: "1.2.840"
}
```

### Example 2 – Truncated data handled safely
```cpp
// Length determinant claims 5 bytes, but only 3 bytes remain in the buffer.
UPERDecoder decoder(truncatedBitBuffer);
QByteArray oid = decoder.readObjectIdentifier();

if (oid.isEmpty()) {
    qCritical() << "Invalid OBJECT IDENTIFIER encoding detected.";
    // Decoder's error flag will be set because readLengthDeterminant or
    // readObjectIdentifierComponent sensed the short buffer.
}
```

## Notes
- The method relies on `readLengthDeterminant()` to obtain the number of octets that follow. This ensures compatibility with the UPER length encoding (short form, extended short form, reserved lengths).
- The first component of the OID encodes both the first and second arcs via the formula `value = first_arc * 40 + second_arc`. The method reverses this mapping by dividing/moding by 40 to produce the dot notation for the first two arcs.
- Subsequent components are decoded one at a time via `readObjectIdentifierComponent(size)`, which consumes bytes from the remaining length. The loop terminates once `size` reaches zero.
- If `size` is zero after reading the length determinant, an empty OID is returned immediately; this is interpreted as either a valid zero-length field (if that is permissible in the schema) or a malformed encoding. Always cross-check with application logic.
- The decoder never reads beyond `m_data.size()` thanks to the preliminary boundary check (`m_idx + size * 8 > m_data.size()`), preventing buffer overruns.
- To distinguish decoding failures from valid OIDs, inspect the decoder’s error state (`hasError()` or similar) after calling this method.

```

# readObjectIdentifierComponent

## `readObjectIdentifierComponent`

### Overview
`readObjectIdentifierComponent` is a low-level decoder helper for extracting a single Object Identifier (OID) component from a UPER-encoded bit stream. It reads up to `numBytes` bytes (each encoded in the 7-bit continuation format defined by ASN.1 PER for OID components), assembles their payload bits into a single 64-bit value, and advances the decoder’s internal cursor accordingly. The function stops reading as soon as it encounters a byte whose most significant bit (MSB) is zero, indicating the end of the current OID component.

---

### Parameters

| Name         | Type                     | Description |
|--------------|--------------------------|-------------|
| `numBytes`   | `size_type &`             | Reference to the maximum number of bytes available for this OID component. The function decrements this counter as it consumes bytes, so callers can track how many bytes remain after decoding. |

---

### Returns

| Type         | Description |
|--------------|-------------|
| `uint64_t`   | The decoded value of the OID component, reconstructed from the 7-bit payloads of the continuation bytes. |

---

### Exceptions / Errors

This function does not throw exceptions and assumes the caller provides a valid range: enough encoded bytes to cover at least one complete OID component. If the MSB of every byte remains set (i.e., no terminating byte) and `numBytes` reaches zero, the function returns the partially accumulated value. It is the caller’s responsibility to ensure proper error handling for truncated or malformed encodings. Access outside of `m_data` bounds may lead to undefined behavior if not validated upstream.

---

### Examples

#### Example 1: Basic decoding of a single OID component
```cpp
UPERDecoder decoder(dataBuffer, bitLength);
size_type availableBytes = 3; // maximum bytes available for this component
uint64_t component = decoder.readObjectIdentifierComponent(availableBytes);
// `component` now holds the decoded OID component, and `availableBytes` reflects
// how many bytes were left unused (if any).
```

#### Example 2: Decoding multiple components from a stream
```cpp
UPERDecoder decoder(dataBuffer, bitLength);
std::vector<uint64_t> oidComponents;
size_type remaining = lengthOfComponentField;

while (remaining > 0) {
    uint64_t component = decoder.readObjectIdentifierComponent(remaining);
    oidComponents.push_back(component);
    if (someTerminationCondition) {
        break;
    }
}
// `oidComponents` contains the decoded OID components read sequentially from the stream.
```

---

### Notes

- Each byte fetched is interpreted as a continuation byte: the MSB indicates whether subsequent bytes belong to the same component, while the remaining 7 bits contribute to the component’s numeric value.
- The function accumulates the value by shifting the previously read bits left by 7 before OR-ing the next 7-bit payload. This reconstructs the big-endian composition of the ASN.1 OID component.
- After reading a byte, the internal index `m_idx` is advanced by 8 bits. Callers must ensure enough data remains before calling this function to avoid overruns.
- Since OID components can grow beyond 64 bits, callers should validate that the decoded value fits within `uint64_t` if the protocol allows larger values.

# hasError

```markdown
# UPERDecoder::hasError

---

## Overview

`UPERDecoder::hasError` is a simple inquiry method that lets you determine whether the decoding process encountered an error. Internally, it checks whether the private member variable `m_error` (typically a `QString` or similar string type) is non‑empty. If there is any stored error message, the method reports that an error has occurred.

---

## Declaration

```cpp
bool hasError() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | Returns `true` if an error message has been recorded; `false` otherwise. |

---

## Exceptions / Errors

This method itself does **not** throw exceptions and does not modify any internal state. It simply returns the result of checking whether `m_error` is empty:

- **No exceptions** are thrown.
- **No side‑effects** occur (it is a `const` member function).

---

## Examples

### Example 1: Basic decode error check

```cpp
#include "UPERDecoder.h"
#include <iostream>

int main()
{
    UPERDecoder decoder;
    QByteArray rawData = /* some PER-encoded data */;
    decoder.setData(rawData);

    // Attempt decoding into your target structure
    MyAsn1Structure result;
    decoder.decode(result);

    // Check if decoding failed
    if (decoder.hasError()) {
        std::cerr << "Decoding failed: " 
                  << decoder.errorString().toStdString() 
                  << std::endl;
        return EXIT_FAILURE;
    }

    std::cout << "Decoding succeeded!" << std::endl;
    // continue processing 'result'…
    return EXIT_SUCCESS;
}
```

### Example 2: Looping through multiple messages

```cpp
#include "UPERDecoder.h"
#include <vector>

void processAll(const std::vector<QByteArray>& messages)
{
    UPERDecoder decoder;

    for (const auto& msg : messages) {
        decoder.setData(msg);

        MyAsn1Structure obj;
        decoder.decode(obj);

        if (decoder.hasError()) {
            qWarning() << "Message skipped due to error:"
                       << decoder.errorString();
            continue;
        }

        // Successfully decoded — do something with 'obj'
        handleDecodedObject(obj);
    }
}
```

---

## Notes

- **Const‑Correctness**: This method is declared `const`, ensuring it does not modify the decoder’s state.
- **Thread Safety**: Thread safety depends on the underlying implementation of `m_error` (e.g., `QString`). Typically, separate `UPERDecoder` instances should be used per thread.
- **Error Storage**: The method simply checks whether the internal error string is non‑empty. Use `errorString()` (or your class’s accessor) to retrieve the actual error description.
- **Performance**: The cost of this call is minimal—essentially a single string emptiness check (`QString::isEmpty()` or equivalent).
- **Design**: This approach allows callers to separate the decoding logic from error handling, making code paths clearer and more maintainable.

---
```

# errorMessage

# `UPERDecoder::errorMessage`

Retrieves the last error message recorded by the UPER (Unaligned Packed Encoding Rules) decoder instance.

---

## Overview

The `errorMessage()` method provides read‑only access to the internal error buffer of a `UPERDecoder`. Whenever a decoding operation fails or encounters a problem, the decoder populates its private `m_error` member with a description of what went wrong. Calling `errorMessage()` returns that message for logging, debugging, or user feedback.

---

## Signature

```cpp
QByteArray UPERDecoder::errorMessage() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | This function is parameterless. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QByteArray` | The text of the last error message. If no error has occurred since the last reset or since object creation, the returned `QByteArray` will be empty. |

---

## Exceptions / Errors

- This function itself does **not** throw exceptions.
- The returned `QByteArray` may be empty if:
  - No decoding error has happened, or
  - The decoder’s internal error buffer has been cleared/reset by other means.

---

## Usage Examples

### Example 1: Simple Error Retrieval

```cpp
UPERDecoder decoder;
MyDataStructure result;

// Attempt to decode raw data
bool success = decoder.decode(rawData, result);
if (!success) {
    // Fetch and print the decoding error
    QByteArray errMsg = decoder.errorMessage();
    qWarning() << "Decoding failed:" << errMsg;
}
```

### Example 2: Conditional Error Handling in a Function

```cpp
void processInput(const QByteArray& packet)
{
    UPERDecoder decoder;
    DecodedType output;
    
    if (!decoder.decode(packet, output)) {
        // Provide feedback to caller or log the error
        QByteArray error = decoder.errorMessage();
        throw std::runtime_error(error.constData());
    }
    
    // Continue processing with valid output...
}
```

---

## Notes

- **Const‑Correctness**:  
  This method is marked `const`, so it does not modify the state of the `UPERDecoder` object.
  
- **Thread Safety**:  
  Calling `errorMessage()` concurrently on the **same** decoder instance is only safe if no other thread is modifying that instance (e.g., running another `decode` in parallel). For multi‑threaded use, consider separate decoder instances or external synchronization.

- **Underlying Storage**:  
  Internally, the error message is stored in a `QByteArray m_error;`. This function simply returns a copy of that array.

- **Clearing Errors**:  
  If you wish to clear or reset the error message, you must call a separate method (e.g., a hypothetical `clearError()`), or reconstruct the decoder object—this class does **not** automatically zero out `m_error` on each call to `errorMessage()`.

- **Encoding**:  
  The returned `QByteArray` typically contains UTF‑8 text. To convert to `QString` for GUI display, use:
  ```cpp
  QString text = QString::fromUtf8(decoder.errorMessage());
  ```

---

*End of documentation*

# setError

# `UPERDecoder::setError`

## Overview

The `setError` method records an error message in the `UPERDecoder` instance, tagging it with the current bit‐offset in the input buffer. This is typically invoked when a decoding rule violation or unexpected condition is encountered during unaligned PER (Packed Encoding Rules) decoding. The resulting message can later be retrieved (for example, via a hypothetical `error()` accessor) to diagnose and handle decoding failures.

---

## Method Signature

```cpp
void UPERDecoder::setError(const char *msg);
```

---

## Parameters

| Name | Type         | Description |
|------|--------------|-------------|
| `msg`| `const char*`| A null‑terminated C‑string describing the specific decoding error or violation. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `void`      | This function does not return a value. It updates the internal `m_error` member. |

---

## Exceptions / Errors

- **No exceptions thrown.**  
- Internally, `setError` constructs a new `QString`/`QByteArray` combination and assigns it to `m_error`. If Qt’s string machinery runs out of memory, it may abort (depending on Qt’s global new‐handler), but `setError` itself does not perform explicit exception handling.

---

## Examples

### Example 1: Simple decoding check

```cpp
UPERDecoder decoder(buffer, length);
if (!decoder.decode(someAsn1Structure)) {
    decoder.setError("Failed to decode TopLevelSequence");
    qWarning() << decoder.error();  // hypothetical accessor to retrieve m_error
}
```

### Example 2: Detecting an unexpected tag

```cpp
if (nextTag != EXPECTED_TAG) {
    decoder.setError("Unexpected ASN.1 tag encountered");
    return false;  // propagate failure up the call stack
}
```

---

## Notes

- **Offset Reporting**  
  The error message is prefixed with `"uPER decoding error at offset X: "` where `X` is the current bit index (`m_idx`) in the input buffer. This helps pinpoint the exact bit position of the decoding failure.
  
- **Internal Storage**  
  `m_error` is assumed to be a `QString` (or similar Qt string type), so the `QByteArray::number((qint64)m_idx)` call converts the bit offset into a decimal string before concatenation.

- **Thread Safety**  
  `setError` is not thread‑safe. If you decode the same buffer in parallel threads using a single `UPERDecoder` instance, protect calls to `setError` (and related accessors) with your own synchronization primitives.

- **Performance Consideration**  
  Calling `setError` triggers string construction and memory allocation. In performance‐sensitive loops, consider minimizing the number of error reports or guard them behind verbosity levels.

---

*End of documentation for `UPERDecoder::setError`*

# uenceOf()

```markdown
# `readSequenceOf()`

## Overview
`readSequenceOf()` is a templated helper that reads a length-prefixed sequence of ASN.1-encoded values from the current decoding stream and returns them as a `QList<T>`. It expects each element type `T` to expose a `decode(Decoder&)` interface so that it can be parsed directly from the stream context. The method first determines how many elements are present using `readLengthDeterminant()`, then decodes each sequentially, collecting them in order.

## Parameters
This method has no explicit parameters. It operates on the current decoding state (`*this`) of the enclosing decoder object. Internally, it relies on:
- `readLengthDeterminant()` – to obtain the number of elements to decode (size of the sequence).

## Returns
- **Type:** `QList<T>`
- **Description:** A list containing all decoded elements of type `T`, in the order they were read from the stream.

## Exceptions/Errors
- **Decoding errors:** If an element fails to decode (e.g., due to malformed input, unexpected tags, or insufficient data), it is expected that `T::decode(Decoder&)` will throw an exception (such as `DecodeError` or a similar domain-specific exception). These are propagated to the caller.
- **Length determinant errors:** If `readLengthDeterminant()` encounters an invalid length representation, it will raise an error which bubbles up through `readSequenceOf()`.

## Examples

### Example 1: Decoding a sequence of integers
```cpp
QList<IntegerValue> numbers = decoder.readSequenceOf<IntegerValue>();
for (const auto &number : numbers) {
    qDebug() << "Decoded integer:" << number.value();
}
```
Here `IntegerValue` implements `void decode(Decoder &decoder)` and wraps a simple ASN.1 INTEGER. The sequence length is read first, then each integer is decoded in turn.

### Example 2: Reading a sequence of complex structures
```cpp
QList<PersonRecord> people = decoder.readSequenceOf<PersonRecord>();
for (const auto &person : people) {
    person.printSummary();
}
```
Assuming `PersonRecord` is a complex ASN.1 SEQUENCE type (with nested fields) that can decode itself from the same decoder context, `readSequenceOf()` produces a `QList<PersonRecord>` ready for application use.

## Notes
- The method reserves the resulting `QList<T>` capacity upfront to match the reported sequence length, improving performance by avoiding repeated allocations.
- Each element is read via `T::decode(Decoder&)`, so `T` must be default-constructible (or at least constructible without arguments) and provide a `decode` method compatible with this decoder.
- This utility assumes that the length determinant has already been encoded using DER/BER rules that `readLengthDeterminant()` understands; mismatches will raise errors before any elements are decoded.
- The decoded elements are moved into the list (`std::move(element)`) to avoid unnecessary copies when `T` supports move semantics.
- The decoder state (e.g., current position, tag expectations) must be properly managed by the caller before calling this helper so that the next tag corresponds to a sequence length determinant.
```

# rated()
    {

# `readEnumerated()`

A templated helper function that reads an enumerated value of type `T` (registered with Qt’s meta-object system) from an input source. It prompts for a numeric index in the valid range of the enum’s values, then returns the corresponding enum constant.

---

## Overview

`readEnumerated()` leverages Qt’s `QMetaEnum` to:

1. Discover all valid keys/values of an enum type `T` at runtime.
2. Prompt the user (or consuming code) for a numeric index between `0` and `keyCount() - 1`.
3. Convert the chosen index back into the actual `T` enum value.

This is particularly useful when you want a user‑driven or data‑driven selection of an enum constant in a type‑safe manner, without hard‑coding the mapping between integers and enum entries.

---

## Function Signature

```cpp
template<typename T>
inline T readEnumerated();
```

---

## Template Parameters

| Name | Description |
|:----:|:------------|
| `T`  | An enumerated type (`enum` or `enum class`) registered with Qt’s meta-object system via `Q_ENUM` or `Q_ENUMS`. |

---

## Parameters

This function takes **no** direct parameters. Internally, it uses two helper operations:

1. `QMetaEnum::fromType<T>()` — to inspect the enum.
2. `readConstrainedWholeNumber(min, max)` — to read an integer from the user or another input mechanism.

---

## Return Value

| Type | Description |
|:----:|:------------|
| `T`  | The enum constant of type `T` corresponding to the user‑chosen index. |

---

## Errors & Exceptions

| Condition | Behavior |
|:---------|:---------|
| **`T` is not registered with Qt’s meta-object system** | `QMetaEnum::fromType<T>()` returns an invalid `QMetaEnum` (with `keyCount() == 0`), leading to undefined behavior when calling `readConstrainedWholeNumber(0, -1)`. Always register your enum with `Q_ENUM` or `Q_ENUMS`. |
| **Input out of range** | The helper `readConstrainedWholeNumber(0, me.keyCount() - 1)` is expected to handle out‑of‑range input (by re-prompting or throwing an error, depending on its implementation). |

> **Note:** This function does *not* catch or translate exceptions thrown by `readConstrainedWholeNumber`. Ensure your input‑reading function has the desired validation and error‑handling semantics.

---

## Usage Examples

### 1. Reading a Color Enum

```cpp
#include <QMetaEnum>
#include <QDebug>

// Assume this enum is declared inside a QObject class or uses Q_GADGET:
class PaintSettings {
    Q_GADGET
public:
    enum Color {
        Red,
        Green,
        Blue,
        Yellow
    };
    Q_ENUM(Color)
};

// Implementation of readConstrainedWholeNumber (example stub)
int readConstrainedWholeNumber(int min, int max) {
    int input;
    do {
        qDebug() << "Enter a number between" << min << "and" << max << ":";
        std::cin >> input;
    } while (input < min || input > max);
    return input;
}

// Now use readEnumerated():
int main() {
    PaintSettings::Color color = readEnumerated<PaintSettings::Color>();
    qDebug() << "You chose color index:" << static_cast<int>(color);
    return 0;
}
```

**Sample Run:**
```
Enter a number between 0 and 3:
> 2
You chose color index: 2  // Corresponds to PaintSettings::Blue
```

---

### 2. Selecting a LogLevel in a Command-Line Tool

```cpp
#include <QMetaEnum>
#include <iostream>

struct Logger {
    Q_GADGET
public:
    enum LogLevel {
        Trace,
        Debug,
        Info,
        Warning,
        Error,
        Fatal
    };
    Q_ENUM(LogLevel)
};

// Stubbed input routine for demonstration
int readConstrainedWholeNumber(int min, int max) {
    int choice;
    std::cout << "Select log level [" << min << "-" << max << "]: ";
    std::cin >> choice;
    return (choice < min || choice > max) ? min : choice;
}

int main() {
    Logger::LogLevel level = readEnumerated<Logger::LogLevel>();
    std::cout << "Configured log level: " 
              << QMetaEnum::fromType<Logger::LogLevel>().valueToKey(level) 
              << std::endl;
    return 0;
}
```

---

## Notes & Implementation Details

- **Qt Meta-Object Requirement**  
  The enum `T` **must** be registered with Qt’s meta-object system via `Q_ENUM` or `Q_ENUMS` (or be part of a `Q_GADGET`). Otherwise, `QMetaEnum::fromType<T>()` will not enumerate your enum values.

- **readConstrainedWholeNumber Behavior**  
  It is assumed this helper:
  - Prompts (or otherwise reads) an integer from a source.
  - Validates that the number lies in the inclusive range `[min, max]`.
  - Repeats or errors out on invalid input.

- **Index-to-Enum Mapping**  
  Internally:
  1. `me.keyCount()` gives the count of keys (enum entries).
  2. `readConstrainedWholeNumber(0, me.keyCount() - 1)` ensures the index is valid.
  3. `me.value(idx)` retrieves the integral value of the enum entry at position `idx`.
  4. `static_cast<T>(…)` converts the integer back to your enum type.

- **Extensibility**  
  You can easily adapt this pattern to read flag sets (`Q_FLAG`), string-based enum selection, or even serialize/deserialize enums over a network by changing the input/output routine.

---

*End of Documentation*

# ratedWithExtensionMarker()
    {

# `readEnumeratedWithExtensionMarker<T>()`

---

## Overview

`readEnumeratedWithExtensionMarker<T>()` is a helper method designed to read an ASN.1‐style enumerated value of type `T`, handling an optional extension marker. If the extension marker is present, the method records an error (since extension processing is not yet supported) and returns a default‐constructed `T`. Otherwise, it delegates to `readEnumerated<T>()` to parse and return the actual enumerated value.

---

## Template Parameters

| Name | Description                                          |
|:----:|:-----------------------------------------------------|
| `T`  | The C++ `enum` type to read from the underlying stream. |

---

## Parameters

This function takes **no** regular (runtime) parameters. It operates entirely on the internal parsing state.

---

## Returns

| Return Type | Description                                                                                   |
|:-----------:|:----------------------------------------------------------------------------------------------|
| `T`         | The parsed enumerated value of type `T`, or a value‐initialized `T` if an extension marker was encountered. |

---

## Errors

| Condition                                      | Behavior                                                                                               |
|:-----------------------------------------------|:-------------------------------------------------------------------------------------------------------|
| Extension marker bit is set (`readBoolean() == true`) | Calls `setError("CHOICE with extension marker set not implemented.")` and returns a default‐constructed value of `T`. |
| Any error in `readEnumerated<T>()`             | Propagates the error state as set by `readEnumerated<T>()`.                                             |

> **Note:** This function does **not** throw C++ exceptions by itself; it signals errors via an internal `setError()` mechanism.

---

## Examples

Below are two illustrative examples. Assume the existence of:
```cpp
enum class Color { red = 0, green = 1, blue = 2 };
```
and that you have an ASN.1 parsing context `parser` which provides:
```cpp
bool readBoolean();
template<typename U>
U readEnumerated();
void setError(const std::string&);
```

---

### Example 1: Successful Read (No Extension)

```cpp
// Binary stream has: extensionMarker = false, enumeratedValue = green
Color color = parser.readEnumeratedWithExtensionMarker<Color>();
if (parser.hasError()) {
    std::cerr << "Parsing error: " << parser.errorMessage() << "\n";
} else {
    // Expected output: Parsed color = green
    std::cout << "Parsed color = " << static_cast<int>(color) << "\n";
}
```

---

### Example 2: Extension Marker Encountered

```cpp
// Binary stream has: extensionMarker = true
Color color = parser.readEnumeratedWithExtensionMarker<Color>();
if (parser.hasError()) {
    // The extension‐marker branch is not implemented
    std::cerr << "Parsing error: " << parser.errorMessage()
              << " (returned default value = " << static_cast<int>(color) << ")\n";
}
// Expected errorMessage(): "CHOICE with extension marker set not implemented."
```

---

## Notes

- **Extension Marker Handling**  
  The function checks a leading boolean (the extension marker). If it is set, the method currently does **not** support reading any extensions and signals an error via `setError()`. Future implementations may parse extension additions or replacement groups here.

- **Default Construction on Error**  
  When an extension marker is detected, the function returns a value‐initialized `T` (`{}`), which corresponds to the enumerator with value zero (or the first enumerator in the `enum class` if zero is not explicitly assigned).

- **Delegation to `readEnumerated<T>()`**  
  If no extension marker is present, the function simply returns the result of `readEnumerated<T>()`. Any parsing errors within `readEnumerated<T>()` will likewise be propagated through the same internal error mechanism.

- **Inline & Performance**  
  Marked `inline` for minimal call‐overhead in hot parsing loops.

---

*End of documentation for `readEnumeratedWithExtensionMarker<T>()`.*

# WithExtensionMarker()
    {

# `WithExtensionMarker()`

## Overview
`WithExtensionMarker()` is a helper method that decodes a tagged CHOICE type when parsing ASN.1 PER (Packed Encoding Rules) data. It first checks whether an extension marker is present and, if not, reads the constrained whole number that identifies which choice is used. It then dispatches to the appropriate `readChoiceElement` to deserialize the selected variant. This method ensures the decoded value matches one of the expected `std::variant` alternatives described by `T`.

## Parameters
This method takes no explicit arguments, but it operates generically on a template parameter `T`, which must be a `std::variant` representing the possible CHOICE alternatives.

- `T`: A `std::variant` type representing the ASN.1 CHOICE alternatives. The method infers `T` and uses its alternatives to determine the number of choices and to decode the selected element via `readChoiceElement<T>`.

## Returns
- **Type**: `T`
- **Description**: Returns the decoded CHOICE value as the variant alternative that was encoded in the input stream. If decoding fails for any reason (e.g., extension markers not supported, invalid index), it returns a default-constructed `T` and signals an error via `setError`.

## Exceptions / Errors
While the method does not throw C++ exceptions, it reports errors through the parser’s `setError` mechanism and returns a default value:
- If an extension marker is set (the first boolean bit is true), the method reports: `"CHOICE with extension marker set not implemented."`.
- If the decoded choice index exceeds the number of defined alternatives (i.e., `choiceIdx > count`), it reports: `"Invalid CHOICE index."`.

## Examples

### Example 1: Decoding a Simple CHOICE
```cpp
using MyChoice = std::variant<int, std::string>;
MyChoice value = reader.readChoiceWithExtensionMarker<MyChoice>();
if (reader.hasError()) {
    std::cerr << "Failed to decode CHOICE: " << reader.getError() << std::endl;
} else {
    std::visit([](auto&& item) {
        using U = std::decay_t<decltype(item)>;
        if constexpr (std::is_same_v<U, int>) {
            std::cout << "Decoded int: " << item << std::endl;
        } else {
            std::cout << "Decoded string: " << item << std::endl;
        }
    }, value);
}
```

### Example 2: Nested CHOICE with Complex Types
```cpp
struct Foo { int a; };
struct Bar { std::vector<uint8_t> data; };
using ComplexChoice = std::variant<Foo, Bar, bool>;

ComplexChoice decoded = reader.readChoiceWithExtensionMarker<ComplexChoice>();
if (reader.hasError()) {
    // Handle error
} else {
    std::visit([](auto&& choice) {
        // Handle each alternative
    }, decoded);
}
```

## Notes
- The method assumes `T` is registered with `readChoiceElement<T>` and that the variant alternatives correspond exactly to the ASN.1 CHOICE definitions.
- Extension markers (the “...” in ASN.1) are **not supported**; encountering one immediately sets an error without attempting further decoding.
- `readConstrainedWholeNumber(0, count - 1)` enforces the choice index to lie within the defined range of alternatives and helps detect malformed data early.
- The method returns a default-constructed `T` on error, so callers should always check `hasError` (or equivalent error-handling hooks) after invoking it.

# Element(int choic

```markdown
# `readChoiceElement`

## Overview
`readChoiceElement` selects and decodes the element within a variant type `T` that matches the provided `choiceIdx`. It is designed to be used by recursive template logic to iterate through the alternatives in `T` and decode the matching one. When the chosen index matches the current template instantiation (`Index`), it decodes and returns that variant alternative. Otherwise, it recurses with `Index + 1` until the correct alternative is found.

## Parameters
- `int choiceIdx`:  
  The index of the variant alternative that should be decoded. This index is compared against the current template instantiation index (`Index`) to determine whether to decode that variant element.

(Note: `T` is a template parameter representing a `std::variant` type. `Index` is a compile-time integer used in the recursion to identify the current alternative.)

## Returns
- `T` (specifically the variant alternative type corresponding to `choiceIdx`):  
  Returns a decoded value of the variant alternative whose index matches `choiceIdx`. The exact alternative type returned is deduced from `std::variant_alternative_t<Index, T>` at the point where `choiceIdx == Index`.

## Exceptions / Errors
- The function invokes `Q_UNREACHABLE()` if `choiceIdx` does not match any alternative within `T`. This indicates a logic error (the requested index is out of range). No standard exceptions are thrown directly, but the call is undefined behavior if `choiceIdx` is invalid.

## Examples

### Example 1: Decoding the First Variant Alternative
```cpp
using VariantType = std::variant<int, std::string, double>;
VariantType decodedValue = reader.readChoiceElement<VariantType, 0>(0);
// If choiceIdx == 0, this decodes the first alternative (int) and returns it.
```

### Example 2: Recursive Selection Through Alternatives
```cpp
using VariantType = std::variant<int, std::string, double>;
int desiredIndex = 2;
VariantType decodedValue = reader.readChoiceElement<VariantType, 0>(desiredIndex);
// The recursion will move from Index = 0 → 1 → 2, and at Index = 2 the variant alternative (double) will be decoded and returned.
```

## Notes
- This function is part of a recursive template mechanism: each instantiation of `readChoiceElement<T, Index>` handles a specific variant index. When `choiceIdx` matches `Index`, the current alternative is decoded. Otherwise, the function recurses into the next instantiation (`Index + 1`).
- The use of `std::variant_alternative_t<Index, T>` ensures that the correct type is decoded and returned at each stage.
- `Q_UNREACHABLE()` is used as a safety net to catch invalid indices at runtime, relying on the expectation that template recursion will only be invoked with valid indices.
- For this to function properly, `T` must be a `std::variant`, and the recursion must start with `Index = 0` and proceed until the correct alternative index is found.
- This method assumes access to a decoding facility (`value.decode(*this);`) that translates raw input into the variant alternative.