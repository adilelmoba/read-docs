# BitVectorView

```markdown
# `BitVectorView::BitVectorView()` Default Constructor

```cpp
BitVectorView::BitVectorView() = default;
```

---

## Overview
The default constructor for `BitVectorView` creates an **empty**, non‑owning view of a bit sequence. After default construction, the view does not refer to any underlying data and reports a length of zero. You must later initialize or reset the view before reading or writing bits.

---

## Parameters
This constructor takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns
This is a constructor; it does not return a value. It initializes a `BitVectorView` instance in an empty state.

---

## Exceptions / Error Conditions
This constructor is trivial and **does not throw** any exceptions.

---

## Examples

### Example 1: Creating an empty view
```cpp
#include "BitVectorView.hpp"
#include <cassert>

int main() {
    // Default-construct an empty BitVectorView
    BitVectorView view;

    // The view is empty immediately after construction
    assert(view.size() == 0);
    assert(view.empty());
    return 0;
}
```

### Example 2: Default construct, then reset to refer to a bit buffer
```cpp
#include "BitVectorView.hpp"
#include <vector>
#include <cstdint>
#include <cassert>

int main() {
    // A raw buffer of 16 bits (two bytes)
    std::vector<uint8_t> buffer = { 0b1010'0101, 0b1100'0011 };

    // 1) Default-construct yields an empty view
    BitVectorView view;
    assert(view.empty());

    // 2) Initialize/reset it to refer to 'buffer'
    //    (Assume BitVectorView::reset(const uint8_t*, size_t) exists)
    view.reset(buffer.data(), buffer.size() * 8);
    
    // Now the view covers all 16 bits of 'buffer'
    assert(view.size() == 16);
    assert(!view.empty());

    // Accessing bits (e.g., view[0], view.test(7), etc.) is now valid
    return 0;
}
```

---

## Notes
- **Trivial/defaulted**: The implementation is `= default;`, making this constructor trivial. It incurs no runtime overhead, performs no allocations, and leaves the internal pointer/length members in their default (empty) state.
- **No ownership**: This constructor does **not** allocate or own any bit storage. You must call a member function such as `reset()` or use another constructor to bind it to an actual data buffer before bit-access operations.
- **`constexpr` / `noexcept`**:  
  - In C++20 and later, a trivial default constructor of a literal type is implicitly `constexpr`.  
  - Being trivial, it is also implicitly `noexcept`.
- **Safety**: Accessing bits on a default-constructed view (without resetting) is undefined behavior; always ensure the view is initialized with a valid data pointer and length.

---
```

**Explanation of Sections**

1. **Overview** – Describes what the default constructor does (creates an empty, non‑owning view).
2. **Parameters** – Confirms that there are no parameters for this constructor.
3. **Returns** – Clarifies that constructors do not return values.
4. **Exceptions / Error Conditions** – States that this constructor is trivial and cannot throw.
5. **Examples** – Provides two realistic code snippets:
   - One showing the empty state immediately after default construction.
   - One demonstrating how to bind the view to actual bit data afterward.
6. **Notes** – Highlights implementation details, ownership semantics, and language/version considerations.

# BitVectorView

```markdown
# BitVectorView Constructor

## Overview
The `BitVectorView` constructor initializes a non‑owning, read‑only view over a contiguous sequence of bits. Internally, it simply wraps a `std::string_view` (or any contiguous character buffer) without copying the data. This allows you to work with bit sequences (e.g. ASCII `'0'`/`'1'` strings or raw byte buffers) in a zero‑copy fashion.

```cpp
BitVectorView::BitVectorView(std::string_view data)
  : m_data(data)
{}
```

---

## Parameters

| Name   | Type               | Description                                                                                   |
|:-------|:-------------------|:----------------------------------------------------------------------------------------------|
| `data` | `std::string_view` | A contiguous buffer containing the raw bit representation. Each element can represent one or more bits (e.g. ASCII `'0'`/`'1'` or raw bytes). |

---

## Returns

This is a constructor; it does not return a value.

---

## Exceptions / Errors

- **Throws:** This constructor is `noexcept`‑equivalent—no exceptions are thrown.
- **Validation:** No runtime validation is performed on `data`. Passing an invalid or malformed buffer results in undefined behavior when accessing bits later.

---

## Examples

### Example 1: Viewing an ASCII bit‐string
```cpp
#include <iostream>
#include <string>
#include "bit_vector_view.h"   // assumes BitVectorView is declared here

int main() {
    // ASCII-encoded bits:
    std::string asciiBits = "11001010";
    BitVectorView view(asciiBits);

    // Print each bit as 0 or 1
    for (size_t i = 0; i < view.size(); ++i) {
        bool bit = view[i];              // e.g. operator[] returns true for '1', false for '0'
        std::cout << (bit ? '1' : '0');
    }
    std::cout << "\n";
    return 0;
}
```

### Example 2: Viewing a raw byte buffer
```cpp
#include <array>
#include <iostream>
#include "bit_vector_view.h"

int main() {
    // Raw bytes, each byte contains 8 bits.
    std::array<uint8_t, 2> rawBytes = { 0b10101010u, 0b11001100u };

    // Treat the raw memory as a char buffer:
    std::string_view byteView(
        reinterpret_cast<const char*>(rawBytes.data()),
        rawBytes.size()
    );

    BitVectorView view(byteView);

    // Iterate bit-by-bit (assuming MSB-first in each byte):
    for (size_t i = 0; i < view.size(); ++i) {
        std::cout << (view[i] ? '1' : '0');
    }
    std::cout << "\n";
    return 0;
}
```

---

## Notes

- **Non‑owning view**  
  `BitVectorView` holds only a `std::string_view` (`m_data`), so the lifetime of the original buffer (`data`) **must** exceed that of the `BitVectorView` instance.

- **Zero‑copy**  
  No internal allocation or data copying occurs; the constructor simply stores the pointer/length pair.

- **No built‑in validation**  
  The constructor does _not_ verify that the buffer actually represents valid bits. Out‑of‑range indexing or invalid bit patterns will lead to undefined behavior when using the view’s accessors.

- **Thread safety**  
  Concurrent read access via separate `BitVectorView` instances is safe. Modifying the underlying buffer while it’s being viewed is undefined behavior.

- **Extension points**  
  You can layer additional utilities on top of this view (e.g., bitwise iteration, slicing, or conversion routines) without incurring extra copies of the raw data.
```

# size

```markdown
# `BitVectorView::size`

```cpp
BitVectorView::size_type BitVectorView::size() const
{
    return m_data.size() * 8;
}
```

## Overview
Returns the total number of bits represented by this `BitVectorView`. Internally, the view wraps a contiguous byte‑based container (`m_data`), and since each byte holds exactly 8 bits, this function simply multiplies the underlying container’s size by 8.

---

## Signature

```cpp
BitVectorView::size_type size() const;
```

---

## Parameters
This member function does **not** take any parameters.

---

## Return Value

| Type                        | Description                                                      |
|-----------------------------|------------------------------------------------------------------|
| `BitVectorView::size_type`  | The total number of bits in the view (i.e. `m_data.size() * 8`). |

---

## Exceptions
This function is guaranteed **not** to throw. Neither `m_data.size()` nor the multiplication by 8 can throw an exception.

---

## Examples

### Example 1: Basic usage

```cpp
#include <iostream>
#include <vector>
#include "BitVectorView.h"  // Your BitVectorView declaration

int main() {
    // Prepare two bytes of data → total bits = 2 * 8 = 16
    std::vector<std::uint8_t> buffer = { 0xFF, 0x0F };
    BitVectorView view(buffer);

    std::cout << "BitVectorView contains " << view.size() << " bits.\n";
    // Expected output: BitVectorView contains 16 bits.
    return 0;
}
```

### Example 2: Reflecting dynamic changes in the underlying buffer

```cpp
#include <iostream>
#include <vector>
#include "BitVectorView.h"

int main() {
    std::vector<std::uint8_t> data;
    data.reserve(4);

    // Insert 4 bytes → 32 bits
    data.insert(data.end(), {0x12, 0x34, 0x56, 0x78});
    BitVectorView dynView(data);
    std::cout << "Initial size: " << dynView.size() << " bits\n";  // 32 bits

    // Push another byte → now 40 bits
    data.push_back(0xFF);
    std::cout << "After push_back: " << dynView.size() << " bits\n";  // 40 bits

    return 0;
}
```

---

## Notes

- **Complexity**: O(1).  
- **Thread Safety**: `size()` is a `const` member function and does not modify the object. However, if another thread mutates `m_data` concurrently without synchronization, a data race may occur.  
- **Overflow Considerations**: If `m_data.size()` is so large that multiplying by 8 exceeds the maximum value representable by `size_type`, the result will wrap around (undefined for real‑world buffer sizes). In typical usage, container size limits make this scenario unreachable.  
- **No Preconditions**: Aside from requiring a valid, initialized `m_data`, there are no other preconditions for calling `size()`.  

---
```

# at

# `BitVectorView::at`

## Overview

`BitVectorView::at` provides read-only access to an individual bit within the `BitVectorView`. It interprets the vector of bytes (`m_data`) as a contiguous stream of bits, with the most significant bit of each byte representing the lower index within that byte, and returns the value of the bit located at the requested index. This method gracefully handles accesses past the end of the underlying storage by returning `0` instead of causing undefined behavior.

## Parameters

| Name   | Type                     | Description |
|--------|--------------------------|-------------|
| `index` | `BitVectorView::size_type` | Zero-based bit position within the view whose value should be fetched. |

## Returns

- **Type**: `uint8_t`
- **Description**: Returns the value of the bit at `index`. The bit value is `1` if the bit is set, `0` otherwise. If `index` lies beyond the currently stored bits in `m_data`, the method returns `0`.

## Exceptions / Errors

- None in normal usage: before accessing a byte, the method checks whether the calculated `majIdx` is within bounds (`majIdx >= m_data.size()`). If the check fails, it exits early returning `0`.
- Even though `m_data.at(majIdx)` is used (which throws `std::out_of_range`), the preceding bounds check guarantees that `majIdx` is always valid when that line is reached. Therefore, no exceptions are thrown under normal operation.

## Examples

### Example 1: Querying a bit that is within the stored range
```cpp
BitVectorView view(/* some container of bytes */);
BitVectorView::size_type idx = 13;
uint8_t bit = view.at(idx);
if (bit) {
    // bit 13 is set
} else {
    // bit 13 is clear
}
```

### Example 2: Safely querying a bit beyond the stored range
```cpp
BitVectorView view(/* container with 2 bytes => 16 bits */);
auto out_of_range_bit = view.at(31); // index 31 is beyond the data
// out_of_range_bit == 0, no exception thrown
```

## Notes

- `BitVectorView` stores bits with the most significant bit of each byte representing the lowest indexed bit in that byte. The method computes `majIdx` as the byte index and `minIdx` as the position within the byte (`7 - (index % 8)`) to respect this bit ordering.
- This method performs fast bit extraction using bit masking and shifting. The expression `(m_data.at(majIdx) & (1 << minIdx)) >> minIdx` isolates the requested bit and returns it as either `0` or `1`.
- The method is `const`, reflecting that it does not modify the underlying data.

# byteArrayAt

# `byteArrayAt`

```cpp
QByteArray BitVectorView::byteArrayAt(BitVectorView::size_type index,
                                      BitVectorView::size_type bytes) const;
```

## Overview

`byteArrayAt` extracts a contiguous sequence of bytes from the underlying bit sequence of a `BitVectorView`. Starting at a specified bit offset (`index`), it reads `bytes` consecutive bytes (8 bits per byte) in most-significant-bit (MSB‑first) order and returns them packed into a `QByteArray`.

---

## Parameters

| Name    | Type                           | Description                                                                 |
|---------|--------------------------------|-----------------------------------------------------------------------------|
| `index` | `BitVectorView::size_type`     | Zero‑based bit offset where extraction begins (0 = first bit).              |
| `bytes` | `BitVectorView::size_type`     | Number of bytes to extract. Each byte consists of 8 consecutive bits.       |

---

## Returns

**Type:** `QByteArray`  
A byte array of length `bytes`. Each byte in the returned array is formed by reading 8 bits (MSB‑first) from the bit positions  
`index + 8 * i` (for `i` in `[0, bytes)`).

---

## Exceptions / Errors

- **Out‑of‑range access**  
  If `index + bytes * 8` exceeds the total number of bits in the `BitVectorView` (i.e. `bitCount()`), the behavior is undefined. In debug builds, this typically triggers an assertion or bounds-check failure in the underlying `valueAtMSB` method.
- **Integer overflow**  
  Computing `index + bytes * 8` must not overflow the `size_type`. Passing excessively large values for `index` or `bytes` that lead to overflow is undefined behavior.

**Precondition:**  
```cpp
0 <= index
index + bytes * 8 <= bitCount()
```

---

## Examples

### Example 1: Extracting Two Bytes from the Start

```cpp
#include <QByteArray>
#include <QDebug>
#include "BitVectorView.h"

int main() {
    // Buffer contains 0xDE, 0xAD
    QByteArray raw = QByteArray::fromHex("DEAD");
    BitVectorView view(raw.constData(), raw.size() * 8);

    // Extract the first two bytes (bits [0..15])
    QByteArray result = view.byteArrayAt(0, 2);
    qDebug() << result.toHex();  // Prints: "dead"
    return 0;
}
```

### Example 2: Reading a 32‑bit Field from a Network Packet

```cpp
#include <QByteArray>
#include <QDebug>
#include "BitVectorView.h"

// Suppose packetData contains a custom header where bytes 4–7 (bits 32–63)
// represent a 32‑bit big-endian session ID.
void parseSessionId(const QByteArray &packetData) {
    BitVectorView packetView(packetData.constData(), packetData.size() * 8);

    // Read 4 bytes at bit offset 32
    QByteArray sessionBytes = packetView.byteArrayAt(32, 4);

    // Convert big-endian byte sequence to quint32
    quint32 sessionId = (static_cast<quint32>(static_cast<unsigned char>(sessionBytes[0])) << 24) |
                        (static_cast<quint32>(static_cast<unsigned char>(sessionBytes[1])) << 16) |
                        (static_cast<quint32>(static_cast<unsigned char>(sessionBytes[2])) <<  8) |
                        (static_cast<quint32>(static_cast<unsigned char>(sessionBytes[3])));

    qDebug() << "Session ID =" << sessionId;
}
```

### Example 3: Requesting Zero Bytes

```cpp
// Asking for zero bytes always yields an empty QByteArray
QByteArray empty = view.byteArrayAt(5, 0);
Q_ASSERT(empty.isEmpty());
```

---

## Notes

- **Bit Order**  
  Internally calls `valueAtMSB<uint8_t>(index + i*8, 8)` for each byte, extracting bits in MSB‑first (big‑endian within each byte) order.
- **Performance**  
  - **Time Complexity:** O(`bytes`) — one iteration per extracted byte.  
  - **Memory:** Calls `result.reserve(bytes)` to allocate the required capacity up front and avoid repeated reallocations.
- **Return-by-Value**  
  The returned `QByteArray` owns its data. Modifying it does not affect the original `BitVectorView`.
- **No Built‑in Bounds Checking**  
  This method does **not** perform its own range checks; callers must ensure the requested range is valid.

# valueAtMSB

# `valueAtMSB`

## Overview
`valueAtMSB` reads a run of bits starting at a given index within a `BitVectorView`, assembling them into an integral value of type `T`. It pulls the bits in order from most significant to least significant, shifting the accumulated result left before incorporating each bit fetched via `BitVectorView::at`. This makes it ideal for extracting multi-bit fields that should be interpreted in big-endian (MSB-first) order.

## Parameters

| Name   | Type                  | Description |
|--------|-----------------------|-------------|
| `index` | `size_type` | The zero-based bit position within the `BitVectorView` where the extraction begins. |
| `bits` | `size_type` | The number of bits to read starting from `index`. This must not exceed the bit width of `T`. |

## Returns

- **Type**: `T`
- **Description**: An integer formed by concatenating the requested bits in MSB-first order. Each bit is read via `BitVectorView::at` and appended to the result by left-shifting the previously accumulated value.

## Exceptions / Errors

- The function uses a `static_assert` to ensure `T` is an integral type.
- It also checks at runtime via `assert` that the requested `bits` does not exceed the bit width of `T` (`sizeof(T) * 8`). In non-debug builds, this condition is not enforced, so callers must ensure compliance to avoid truncation.
- No exceptions are thrown: if `BitVectorView::at` is asked for bits beyond the stored data, it returns `0`, so `valueAtMSB` safely pads with zeros.

## Examples

### Example 1: Extract a 4-bit nibble starting from bit 8
```cpp
BitVectorView view(/* underlying data */);
auto nibble = view.valueAtMSB<uint8_t>(8, 4);
// Reads bits 8,9,10,11 in MSB-first order, returning them as a 4-bit value.
```

### Example 2: Read a 16-bit big-endian field across byte boundaries
```cpp
BitVectorView view(/* data representing a big-endian stream */);
auto field = view.valueAtMSB<uint16_t>(5, 16);
// Starts at bit 5 and pulls 16 bits, automatically handling cross-byte boundaries
// by shifting left and OR-ing each bit obtained via `at`.
```

## Notes

- The method assumes that `BitVectorView::at` treats each byte with its most significant bit corresponding to the lowest bit index within that byte. It builds the result by repeatedly shifting left (`result <<= 1`) and OR-ing the next bit (`result |= at(index + i)`), preserving MSB-first semantics.
- Because `valueAtMSB` shifts and OR-s the bits manually instead of reading chunks of bytes, it gracefully handles extractions that are not byte-aligned.
- The `assert` guarding `bits` ensures there is no overflow when populating `result`; however, it is only active in debug builds. Callers should ensure they do not pass `bits > sizeof(T) * 8`.
- If the requested range extends beyond the actual stored bits, the missing bits are treated as `0` because `BitVectorView::at` returns `0` for out-of-range indices.

# bitsetAt

```markdown
# `BitVectorView::bitsetAt`

```cpp
template <std::size_t N>
std::bitset<N> BitVectorView::bitsetAt(size_type index) const;
```

## Overview

`bitsetAt` extracts a contiguous sequence of `N` bits from the bit‐stream represented by a `BitVectorView`, starting at the specified bit index, and returns those bits as a `std::bitset<N>`. The most significant bit of the returned bitset corresponds to the bit at position `index` in the view, and the least significant bit corresponds to the bit at `index + N - 1`.  

This method leverages the safe, read‑only access provided by `BitVectorView::at()`, which returns `0` for any out‑of‑range bit requests, thereby avoiding undefined behavior.

---

## Parameters

| Name    | Type                          | Description                                                                                                  |
|:--------|:------------------------------|:-------------------------------------------------------------------------------------------------------------|
| `index` | `BitVectorView::size_type`    | Zero‑based starting bit position in the view.  The returned bitset will contain bits at positions <br>`index, index+1, …, index+N-1`. |

---

## Returns

- **Type:** `std::bitset<N>`  
- **Description:** A bitset of size `N` containing the bits read from the view.  
  - `result[N-1]` ← bit at `index + (N-1)`  
  - `…`  
  - `result[0]`  ← bit at `index`  

If the requested range extends beyond the data stored in the view, `BitVectorView::at()` supplies `0` for those positions, so the corresponding bits in the returned bitset will be `0`.

---

## Exceptions / Errors

- **No exceptions thrown in normal operation.**  
- Out‑of‑range accesses are handled gracefully: `BitVectorView::at()` returns `0` for any bit index beyond the underlying storage, so `bitsetAt()` will never trigger undefined behavior or throw.

---

## Examples

### Example 1: Extract an 8‑bit “byte” from a bit stream

```cpp
#include <bitset>
#include "BitVectorView.h"

// Raw data: 0b1100'1010, 0b0111'0100
std::vector<uint8_t> raw = { 0xCA, 0x74 };
BitVectorView view(raw);

// Read 8 bits starting at bit index 4 (i.e. bits 4..11)
auto bits8 = view.bitsetAt<8>(4);

// Print as binary string: most significant bit first
std::cout << bits8 << std::endl;  
// e.g. outputs "10100111" depending on raw contents
```

### Example 2: Reading two consecutive 16‑bit words

```cpp
#include <bitset>
#include "BitVectorView.h"

std::array<uint8_t, 3> raw = {{ 0xAB, 0xCD, 0xEF }};
BitVectorView view(raw.begin(), raw.end());

// First 16‑bit word (bits 0..15)
auto word0 = view.bitsetAt<16>(0);
// Second 16‑bit word (bits 8..23)
auto word1 = view.bitsetAt<16>(8);

// Convert to integer (lower 16 bits of std::bitset)
uint16_t val0 = static_cast<uint16_t>(word0.to_ulong());
uint16_t val1 = static_cast<uint16_t>(word1.to_ulong());

std::cout << std::hex << val0 << ", " << val1 << std::endl;
// Might print "abcd, cdef"
```

### Example 3: Handling out‑of‑range gracefully

```cpp
#include <bitset>
#include "BitVectorView.h"

// Only 2 bytes of data → 16 bits total
std::vector<uint8_t> raw = { 0xFF, 0x00 };
BitVectorView view(raw);

// Request 8 bits starting at bit index 12 (bits 12..19)
// Bits 16..19 are beyond available data and will be 0.
auto bits = view.bitsetAt<8>(12);
std::cout << bits << std::endl;  // e.g. "11110000"
```

---

## Notes

- **Bit Ordering:**  
  Internally, `bitsetAt` initializes a zeroed `std::bitset<N>` and then, for `i` in `[0..N)`, does:
  ```cpp
  result[N - i - 1] = at(index + i);
  ```
  This places the first‐read bit into the most significant position of the bitset.

- **Dependence on `at()`:**  
  - `BitVectorView::at(size_type)` returns `0` or `1` for a given bit index and returns `0` for any out‑of‑bounds request.  
  - No additional bounds checks or exception handling are needed in `bitsetAt()`.

- **Complexity:**  
  Runs in **O(N)** time, where `N` is the size of the resulting `std::bitset`.

- **Conversion to Integer:**  
  You can convert the returned `std::bitset<N>` to an unsigned integral type via `to_ulong()` or `to_ullong()`. If `N` exceeds the width of `unsigned long` (or `unsigned long long`), `to_ulong()` (or `to_ullong()`) will truncate higher bits.

- **Const‐Correctness:**  
  The method is marked `const`, reflecting that it does not modify the underlying bit view.

---

*See also:* [BitVectorView::at](#) – safe, read‑only single‑bit accessor that returns `0` for out‑of‑range indices.
```