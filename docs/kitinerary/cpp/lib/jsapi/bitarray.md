# BitArray

# BitArray

---

## Overview

`BitArray` is a dynamic, space‐efficient container for storing sequences of boolean values (bits). Unlike a standard `std::vector<bool>`, it provides a clear interface for bit‐level operations and often implements bit‐packing under the hood to minimize memory usage. The default constructor initializes an empty `BitArray` with no bits allocated.

---

## Default Constructor

```cpp
BitArray::BitArray() = default;
```

### Description
Constructs an empty `BitArray`. No memory is allocated for bit storage until bits are added or capacity is reserved via member functions (e.g., `reserve`, `resize`, or bit‐insertion methods).

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | This constructor does not accept any arguments. |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `BitArray`  | A newly constructed, empty `BitArray` object. |

---

## Exceptions

This operation is **noexcept** and will not throw any exceptions.

| Exception Type | Condition |
|:--------------:|:---------:|
| `noexcept`     | Never throws. |

---

## Examples

### Example 1: Building a BitArray by appending bits

```cpp
#include "BitArray.hpp"  // Assuming BitArray is declared here
#include <iostream>

int main() {
    // 1. Construct an empty BitArray
    BitArray bits;

    // 2. Append some bits (true = 1, false = 0)
    bits.push_back(true);
    bits.push_back(false);
    bits.push_back(true);
    bits.push_back(true);

    // 3. Print bit values
    for (size_t i = 0; i < bits.size(); ++i) {
        std::cout << (bits[i] ? '1' : '0');
    }
    // Output: 1011

    return 0;
}
```

### Example 2: Reserving capacity and resizing

```cpp
#include "BitArray.hpp"
#include <cassert>

int main() {
    // Default construction: empty BitArray
    BitArray bits;

    // Reserve space for 16 bits to avoid repeated reallocations
    bits.reserve(16);

    // Resize to 16 bits, initializing new bits to false (0)
    bits.resize(16);

    // Set a few bits to true
    bits.set(0, true);
    bits.set(15, true);

    // Verify size and values
    assert(bits.size() == 16);
    assert(bits.test(0) == true);
    assert(bits.test(15) == true);
    assert(bits.test(1) == false);

    return 0;
}
```

---

## Notes

- **Defaulted Implementation**: The constructor is `= default`, so it has trivial, compiler‐generated behavior (constant-time, zero-initialization of internal members).
- **Lazy Allocation**: No heap allocation occurs until you explicitly add bits or call capacity‐changing functions (`reserve`, `resize`, etc.).
- **Exception Safety**: Being a trivial constructor, it is guaranteed not to throw and can be used in `noexcept` contexts (e.g., in other `noexcept` constructors).
- **Interplay with Other Constructors**: If you need to initialize the bit array to a specific size or pattern, consider using the sized constructor (e.g., `BitArray(size_t count, bool value)`) or factory methods provided by the class.
- **Performance Considerations**:  
  - Appending single bits one by one may cause reallocations if capacity is insufficient. Use `reserve()` when the total bit count is known in advance.  
  - Underlying storage may use a machine‐word packing strategy (e.g., `uint8_t` or `uintptr_t` chunks), so random access and bitwise operations on large arrays are typically efficient.

---

*End of Documentation*

# BitArray

```markdown
# BitArray Class

## Overview
The `BitArray` class represents a sequence of bits backed by a `QByteArray`. This constructor initializes a new `BitArray` object by taking ownership of an existing `QByteArray` (implicitly shared by Qt). From this underlying byte buffer, you can perform bit‑level operations such as reading, writing, slicing, or querying individual bits.

---

## Constructor

### `BitArray(const QByteArray &data)`

#### Parameters

| Parameter | Type                   | Description                                                                                  |
|-----------|------------------------|----------------------------------------------------------------------------------------------|
| `data`    | `const QByteArray &`   | The raw byte buffer whose bits will back this `BitArray`. Each byte contributes 8 bits in big‑endian bit order (MSB first). |

#### Returns
This is a constructor—there is **no return value**. It creates and returns a new `BitArray` instance initialized with the supplied data.

#### Exceptions / Errors
- **`std::bad_alloc`**  
  May be thrown if the implicit copy‑on‑write mechanism of `QByteArray` requires a reallocation and the system is out of memory.  
- **No other errors** are expected under normal operation, since Qt’s implicit sharing defers deep copies until modification.

---

## Examples

### Example 1: Constructing from Hex‑Encoded Data
```cpp
#include "BitArray.h"
#include <QByteArray>
#include <QDebug>

int main() {
    // Create a QByteArray from a hex string ("DE AD BE EF")
    QByteArray rawData = QByteArray::fromHex("deadbeef");

    // Initialize BitArray (32 bits total, since 4 bytes × 8 bits)
    BitArray bits(rawData);
    qDebug() << "Total bits:" << bits.size();  // e.g. "Total bits: 32"

    // Access the first 8 bits (first byte)
    for (int i = 0; i < 8; ++i) {
        qDebug() << "Bit" << i << "=" << bits.testBit(i);
    }

    return 0;
}
```

### Example 2: Loading a Binary File into BitArray
```cpp
#include "BitArray.h"
#include <QFile>
#include <QDebug>

void inspectFileBits(const QString &filePath) {
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open file:" << filePath;
        return;
    }

    // Read all bytes and construct the bit array
    QByteArray fileData = file.readAll();
    BitArray fileBits(fileData);

    qDebug() << "File size:" << fileData.size() << "bytes;"
             << fileBits.size() << "bits";

    // Example: Print first 16 bits as '0'/'1'
    QString bitString;
    for (int i = 0; i < qMin(16, fileBits.size()); ++i) {
        bitString += fileBits.testBit(i) ? '1' : '0';
    }
    qDebug() << "First 16 bits:" << bitString;
}
```

---

## Notes
- **Implicit Sharing**  
  `QByteArray` uses Qt’s copy‑on‑write mechanism. This constructor performs a shallow copy of `data`. No deep copy occurs until you modify either the source `QByteArray` or the internal `m_data`.
- **Bit Ordering**  
  Within each byte, bit indices 0–7 map to the most significant bit (MSB) down to the least significant bit (LSB).  
- **Thread Safety**  
  Concurrent read‑only access is safe due to implicit sharing. Any modifying operation (on either side) will detach and deep‑copy the buffer; synchronize externally if multiple threads may write.
- **Performance Consideration**  
  Passing large `QByteArray` instances by const reference avoids unnecessary refcount bumps. On modification, Qt will automatically detach and reallocate if needed.
```

# readNumberMSB

```markdown
# `readNumberMSB`

## Overview
`BitArray::readNumberMSB` reads a multi-bit unsigned integer from the calling `BitArray`, interpreting the specified bit range in **most-significant-bit (MSB)** order (big-endian). It is ideal for decoders that operate on bitstreams where higher-order bits appear earlier (e.g., network protocols, bit-packed file formats).

## Parameters

| Name      | Type  | Description |
|-----------|-------|-------------|
| `startBit` | `int` | Zero-based index of the first bit to read (counting from the start of the bit array). |
| `size`     | `int` | Number of consecutive bits to read, interpreted in MSB order. Must be between `0` and `64` inclusive. |

## Returns
- **Type:** `quint64`
- **Description:** Unsigned 64-bit integer representing the value composed of `size` bits starting at `startBit`, interpreted with the first bit read being the most significant bit. Returns `0` if the requested range is invalid (e.g., exceeds array bounds or `size` out of range).

## Exceptions/Errors
- The function does **not** throw exceptions.
- Invalid input conditions (out-of-bounds range, negative `startBit`, or `size` outside `[0, 64]`) are handled gracefully by returning `0`.

## Examples

### Example 1: Reading a 16-bit field from a bit array
```cpp
BitArray bits = ...; // contains at least 16 bits
int fieldStart = 8;
int fieldSize = 16;
quint64 value = bits.readNumberMSB(fieldStart, fieldSize);
// 'value' now holds the big-endian interpretation of bits[8..23]
```

### Example 2: Reading a single control flag
```cpp
BitArray bits = ...;
quint64 flag = bits.readNumberMSB(3, 1);
// 'flag' will be either 0 or 1 depending on the bit at position 3
```

## Notes
- Internally, the method constructs a `BitVectorView` referencing the underlying bit storage (`m_data`). It uses this transient view to compute the value without copying the entire array.
- The method strictly enforces bounds checking and bitwidth limits before delegating to `BitVectorView::valueAtMSB`.
- `size == 0` is allowed and will return `0`.