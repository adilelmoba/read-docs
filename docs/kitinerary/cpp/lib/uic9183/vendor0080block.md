# Vendor0080BLSubBlock

# `Vendor0080BLSubBlock` Default Constructor

```cpp
Vendor0080BLSubBlock::Vendor0080BLSubBlock() = default;
```

---

## Overview

The default constructor for the `Vendor0080BLSubBlock` class. Invoking this constructor value‑initializes all member variables to their default states (built‑in types to zero, objects via their own default constructors, etc.). This is the simplest way to create a fresh, empty `Vendor0080BLSubBlock` instance without supplying any initialization arguments.

---

## Syntax

```cpp
// In-class declaration (usually in Vendor0080BLSubBlock.hpp)
class Vendor0080BLSubBlock
{
public:
    Vendor0080BLSubBlock() = default;
    // … other members …
};
```

---

## Parameters

This constructor takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| –         | –    | –           |

---

## Returns

Constructors do not return a value. After invocation, you obtain a fully constructed `Vendor0080BLSubBlock` object.

---

## Exceptions / Errors

This defaulted constructor is **`noexcept`** (i.e., it will not throw any exceptions), provided that all data members’ own default constructors are also `noexcept`. No run‑time errors or exceptions are associated with this operation.

---

## Examples

Below are two practical examples illustrating how to create and use a default‑constructed `Vendor0080BLSubBlock` instance.

### Example 1: Stack Allocation

```cpp
#include "Vendor0080BLSubBlock.hpp"

int main() {
    // Create a default-initialized sub-block on the stack
    Vendor0080BLSubBlock subBlock;

    // The object is now ready for configuration or parsing
    subBlock.setLength(0);        // hypothetical setter
    subBlock.setPayload({0x01});  // hypothetical setter

    // ... use subBlock for serialization, network I/O, etc.
    return 0;
}
```

### Example 2: Heap Allocation with Smart Pointer

```cpp
#include <memory>
#include "Vendor0080BLSubBlock.hpp"

void processBlock(std::unique_ptr<Vendor0080BLSubBlock> blk);

int main() {
    // Dynamically allocate and default-initialize
    auto blkPtr = std::make_unique<Vendor0080BLSubBlock>();

    // Later pass ownership to some processing function
    processBlock(std::move(blkPtr));

    // blkPtr is now null; processing function owns the object
    return 0;
}
```

---

## Notes

- **Trivial and constexpr-friendly**  
  Since the constructor is `= default`, it is a *trivial* constructor. If every data member also has a trivial or `constexpr` default constructor, the compiler may treat this constructor as `constexpr`, enabling compile‑time initialization.

- **No custom initialization logic**  
  All initialization is delegated to each member’s own constructor. If you require non‑zero defaults or more complex setup, you must explicitly assign values after construction or provide an overloaded constructor.

- **Header‐only inlining**  
  Marking the constructor as `= default` inside the class definition typically inlines it, reducing function‑call overhead.

- **No hidden costs**  
  There is no extra bookkeeping, no dynamic allocation, and no exception handling code generated for this constructor itself.

---

*End of Documentation*

# Vendor0080BLSubBlock

# `Vendor0080BLSubBlock`

> **Namespace/Module**: part of the UIC‑9183 “0080BL” sub‑block handling  
> **Header**: `vendor0080blsubblock.h` (or equivalent)

---

## Overview

The `Vendor0080BLSubBlock` constructor initializes a view of an “0080BL” S‑block (sub‑block) inside a larger `Uic9183Block`. It validates that:

1. The parent block is not null.
2. There is enough data available at the specified offset for the minimal S‑block header.
3. The first byte matches the expected S‑block identifier (`SBlockFirstByte`).
4. The total length declared in the S‑block header does not exceed the remaining bytes in the parent block.

If any of these checks fail, the newly constructed `Vendor0080BLSubBlock` object will be marked invalid (its internal block will be cleared) and a warning will be emitted via `qCWarning(Log)`.

---

## Constructor Signature

```cpp
Vendor0080BLSubBlock::Vendor0080BLSubBlock(
    const Uic9183Block &block,
    int                offset
);
```

---

## Parameters

| Name     | Type                      | Description                                                                                           |
|:---------|:--------------------------|:------------------------------------------------------------------------------------------------------|
| `block`  | `const Uic9183Block &`    | The parent UIC‑9183 block that may contain one or more S‑blocks.                                       |
| `offset` | `int`                     | Zero‑based byte offset within `block` at which the 0080BL S‑block header is expected to begin.        |

---

## Return Value

This is a **constructor**, so it does not return a value. However, on invalid input the internal `m_block` member will be cleared, effectively marking the instance as “null”/invalid. Users should check validity (e.g. via an `isNull()` or equivalent member) before accessing sub-block contents.

---

## Errors & Logging

No C++ exceptions are thrown. Instead, the constructor emits warnings to the Qt logging system (`qCWarning(Log)`) in these cases:

| Condition                                                                                 | Warning Message                                              |
|:------------------------------------------------------------------------------------------|:-------------------------------------------------------------|
| `block.isNull()`                                                                          | *none* (silently returns a null instance)                    |
| `block.contentSize() < offset + SBlockHeaderSize`                                          | `"0080BL S-block too small"`                                 |
| `*(block.content() + offset) != SBlockFirstByte`                                           | `"0080BL invalid S-block header"`                            |
| `block.contentSize() < offset + size()` /*declared length*/                                | `"0080BL S-block size exceeds 0080BL block size"`            |

---

## Examples

### Example 1: Extracting a valid 0080BL sub-block

```cpp
#include "Uic9183Block.h"
#include "vendor0080blsubblock.h"

void parseBlock(const Uic9183Block &parentBlock)
{
    // Suppose the S-block is expected at byte offset 5 in the parent block
    const int offset = 5;
    Vendor0080BLSubBlock subBlock(parentBlock, offset);

    if (subBlock.isNull()) {
        qWarning() << "Failed to parse 0080BL sub-block at offset" << offset;
        return;
    }

    // Successfully validated – now you can query subBlock.size(), subBlock.data(), etc.
    qDebug() << "0080BL sub-block length (bytes):" << subBlock.size();
    // …work with subBlock…
}
```

### Example 2: Handling an invalid or truncated parent block

```cpp
#include <vector>
#include "Uic9183Block.h"
#include "vendor0080blsubblock.h"

int main()
{
    // Create a too-small parent block (less than header size)
    std::vector<uint8_t> rawBytes = { /* fewer than SBlockHeaderSize bytes */ };
    Uic9183Block smallBlock(rawBytes);

    // Attempt to parse at offset 0
    Vendor0080BLSubBlock badSubBlock(smallBlock, 0);

    // This will trigger "0080BL S-block too small" & produce a null sub-block
    if (badSubBlock.isNull()) {
        std::cerr << "Invalid or truncated 0080BL sub-block detected.\n";
    }

    return 0;
}
```

---

## Notes

- **Complexity**:  
  O(1) — only a few pointer checks and size comparisons are performed.

- **Thread Safety**:  
  The constructor itself is thread‑safe as long as the passed‑in `Uic9183Block` is not being modified concurrently. Once constructed, reading from the `Vendor0080BLSubBlock` also requires that its underlying data not be mutated in parallel without synchronization.

- **Constants**:  
  - `SBlockHeaderSize` — size in bytes of the S‑block header (type + length fields).  
  - `SBlockFirstByte`  — expected first byte (identifier) for an “0080BL” S‑block, per UIC‑9183 spec.

- **Validity Check**:  
  After construction, you can check validity via a hypothetical `isNull()` (or similar) member. A valid instance guarantees that all sub-block data queried through member functions lie within the bounds of the original `Uic9183Block`.

- **Logging**:  
  Warnings are emitted via Qt’s logging framework (`qCWarning(Log)`). Ensure that the `Log` category is appropriately configured to capture or suppress these messages as needed.

# isNull

```markdown
# `Vendor0080BLSubBlock::isNull`

## Overview
The `isNull` method determines whether the underlying BL sub-block (`m_block`) in the `Vendor0080BLSubBlock` object contains no meaningful data. It acts as a simple proxy to the `isNull()` method of the internal `m_block` member. This check is useful for quickly validating whether the sub-block has been initialized or populated before attempting further operations.

---

## Declaration

```cpp
bool Vendor0080BLSubBlock::isNull() const;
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
| `bool`      | Returns `true` if the internal `m_block` is considered "null" (i.e., contains no data). Returns `false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions. It simply delegates to the underlying `m_block.isNull()` call and returns its result.

---

## Usage Examples

Below are two practical examples demonstrating how to use `isNull()` in typical code scenarios.

### Example 1: Guarding Further Processing

```cpp
#include "Vendor0080BLSubBlock.h"
#include <iostream>

void processSubBlock(const Vendor0080BLSubBlock& subBlock) {
    if (subBlock.isNull()) {
        std::cout << "BL sub-block is empty. Skipping processing.\n";
        return;
    }
    // Safe to proceed because the sub-block is not null
    std::cout << "Processing BL sub-block...\n";
    // ... further logic ...
}

int main() {
    Vendor0080BLSubBlock subBlock;
    // Assume subBlock is default-constructed and thus null
    processSubBlock(subBlock);
    return 0;
}
```

### Example 2: Conditional Initialization

```cpp
#include "Vendor0080BLSubBlock.h"
#include <cassert>

int main() {
    Vendor0080BLSubBlock subBlock;

    // If the sub-block is null, initialize it from some data source
    if (subBlock.isNull()) {
        // Pretend loadData() returns a properly populated block
        subBlock.loadData(/* some raw data */);
    }

    // After loading, it should no longer be null
    assert(!subBlock.isNull() && "Failed to initialize BL sub-block");
    // ... proceed with using subBlock ...
    return 0;
}
```

---

## Notes

- **Implementation Detail**:  
  Internally, `Vendor0080BLSubBlock::isNull()` calls `m_block.isNull()`. Any change in the null-check logic of the underlying block will automatically be reflected here.
- **Thread Safety**:  
  The method is marked `const`, implying it does not modify object state. However, thread safety depends on how `m_block` is accessed or modified elsewhere.
- **Performance**:  
  This is a very lightweight, constant-time (O(1)) check that simply returns a Boolean flag from the encapsulated block.
- **Reliability**:  
  Since it does not throw, callers can safely use `isNull()` in exception-sensitive contexts (e.g., cleanup or logging routines).

---

*End of Documentation*  
```

# size

```markdown
# `Vendor0080BLSubBlock::size`

## Overview
`size()` returns the total bit‐length of this vendor‐specific sub‐block, including both its fixed‐size header and any payload bits. Internally, it leverages the `contentSize()` method (which reports only the payload bits, clamped to zero for blocks smaller than the header) and adds back the header length constant `SBlockHeaderSize`.  

```cpp
int Vendor0080BLSubBlock::size() const
{
    return contentSize() + SBlockHeaderSize;
}
```

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| –    | –    | –           |

## Returns
| Type | Description |
|------|-------------|
| `int` | Total number of bits in this sub‐block (header **+** payload). Guaranteed to be ≥ `SBlockHeaderSize`. |

## Exceptions / Errors
- This function is `noexcept` in practice. It does not throw any C++ exceptions.
- As with `contentSize()`, because the return type is a signed `int`, extremely large underlying bit‐vectors could theoretically overflow. In normal usage scenarios, however, the total bit‐length remains well within `INT_MAX` and no overflow occurs.

## Examples

### Example 1: Sub‐block with payload
```cpp
#include "Vendor0080BLSubBlock.h"

// Suppose SBlockHeaderSize == 32 bits, and the underlying block is initialized
// so that contentSize() returns 96 bits of payload.
Vendor0080BLSubBlock sb{/* ... initialization ... */};

// Total size = header (32) + payload (96) = 128 bits.
std::cout << "Total block size: " << sb.size() << " bits\n";
// Expected output: Total block size: 128 bits
```

### Example 2: Sub‐block smaller than header
```cpp
#include "Vendor0080BLSubBlock.h"

// Underlying bit buffer is tiny—smaller than the header alone.
// contentSize() will clamp at 0, so size() returns just the header size.
Vendor0080BLSubBlock tinySb{/* ... initialization for <32 bits total ... */};

std::cout << "Total block size: " << tinySb.size() << " bits\n";
// Expected output: Total block size: 32 bits
// (i.e. SBlockHeaderSize, since there is no payload)
```

## Notes
- **Dependency**: Relies on `Uic9183Block::contentSize()` to compute payload bits, then adds `SBlockHeaderSize`.  
- **`SBlockHeaderSize`**: A compile‐time constant (in bits) defined in the class hierarchy representing the fixed header portion of every sub‐block.  
- **Complexity**: O(1) — single addition of two `int` values.  
- **Thread Safety**: `size()` is a `const` method and does not modify the object. Concurrent, unsynchronized writes to the underlying bit‐vector may cause data races in both `contentSize()` and `size()`.  
- **Integer Narrowing**: `BitVectorView::size()` (used by `contentSize()`) returns an unsigned value; narrowing to `int` is generally safe for realistic block sizes but should be considered if working with extremely large buffers.
```


# nextBlock

```markdown
# `Vendor0080BLSubBlock::nextBlock`

```cpp
Vendor0080BLSubBlock Vendor0080BLSubBlock::nextBlock() const
{
    if (m_offset + size() >= m_block.contentSize()) { // we are the last block
        return {};
    }
    return Vendor0080BLSubBlock(m_block, m_offset + size());
}
```

## Overview
Returns a handle to the sub-block immediately following the current `Vendor0080BLSubBlock` within the same parent block. Internally, the method checks whether the current sub-block already reaches or exceeds the total content size of the parent `m_block`. If it does, this indicates that the current sub-block is the last one, and the method returns a default-constructed (empty) sub-block. Otherwise, it constructs and returns a new `Vendor0080BLSubBlock` that begins immediately after the current block’s payload.

## Parameters
This member function takes **no parameters**.

| Parameter | Type | Description |
|----------:|:----:|:------------|
| –         | –    | –           |

## Return Value

| Type | Description |
|------|-------------|
| `Vendor0080BLSubBlock` | The following sub-block in sequence if one exists; otherwise, a default-constructed (empty) `Vendor0080BLSubBlock`. |

## Exceptions / Errors
This function is `noexcept` under the assumption that:
- `size()` is `noexcept`,
- `m_block.contentSize()` is `noexcept`,
- the constructor `Vendor0080BLSubBlock(m_block, ...)` is `noexcept`.

There are no explicit exceptions thrown by this method itself. It returns an empty object instead of throwing when the current block is the last one.

## Examples

### Example 1: Iterating Through All Sub-Blocks

```cpp
#include "Vendor0080BLSubBlock.hpp"

// Hypothetical function that processes each sub-block in a parent block
void processAllSubBlocks(const Vendor0080BLSubBlock& firstBlock) {
    for (auto current = firstBlock; current.isValid(); current = current.nextBlock()) {
        // Process data in current block (e.g., parse payload or metadata)
        current.printSummary();
    }
}
```

This example assumes `isValid()` checks whether the sub-block contains meaningful data and that `printSummary()` exists. The loop stops automatically when `nextBlock()` returns an empty/default block.

### Example 2: Safely Advancing to the Next Block

```cpp
#include "Vendor0080BLSubBlock.hpp"

void advanceAndCheck(const Vendor0080BLSubBlock& block) {
    auto next = block.nextBlock();
    if (!next.isValid()) {
        std::cout << "Reached the last sub-block.\n";
        return;
    }
    std::cout << "Next sub-block offset: " << next.offset() << "\n";
}
```

In this snippet, `isValid()` guards against dereferencing an empty block returned when there is no next block, avoiding out-of-range reads.

## Notes
- The method relies on the internal offset (`m_offset`) and the reported `size()` of the current sub-block to locate the start of the next block.
- `m_block.contentSize()` defines the total usable region. When `m_offset + size()` equals or exceeds this limit, it indicates that the current sub-block is terminal, so `nextBlock()` returns a default-constructed object instead of attempting to read beyond bounds.
- Because the method returns by value, it does not mutate the current sub-block and can be chained or used in const contexts.
- `nextBlock()` provides a safe, simple way to walk sequentially through contiguous sub-block entries without exposing or manipulating raw offsets directly.

# contentSize

# `Vendor0080BLSubBlock::contentSize()`

---

## Overview

The `contentSize()` method returns the number of payload bytes contained in this S‑Block sub‑block. Internally, the S‑Block header encodes its content length as a fixed‑width ASCII decimal number. This function:

1. Quickly checks whether the sub‑block is valid (non‑null).
2. If valid, decodes the ASCII‑encoded length field from the block header.
3. Returns the decoded length (in bytes) of the sub‑block’s payload.

If the sub‑block is null (i.e. `isNull()` returns `true`), this method will return `0`.

---

## Signature

```cpp
int Vendor0080BLSubBlock::contentSize() const;
```

---

## Parameters

This member function does **not** take any explicit parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

> **Note:** It is an instance (non‑static) member function, so it implicitly operates on `this`.

---

## Returns

| Return Type | Description |
|:-----------:|:-----------:|
| `int`       | The length in bytes of the sub‑block’s payload. Returns `0` if the sub‑block is null (i.e. there is no valid header to decode). |

---

## Exceptions / Errors

- **No exceptions thrown** by `contentSize()` itself.  
- It delegates to `Uic9183Utils::readAsciiEncodedNumber()`, which is guaranteed not to throw.
- If the ASCII length field is malformed or out of range, the utility function will safely return `0`.

---

## Usage Examples

### Example 1: Skipping Empty or Null Sub‑blocks

```cpp
Vendor0080BLSubBlock subBlock = parser.nextSubBlock();
int length = subBlock.contentSize();

if (length == 0) {
    // Either the sub‑block was null or it contains no payload.
    std::cout << "No content in this sub-block. Skipping.\n";
    return;
}

// Proceed with processing the payload of size 'length'
```

### Example 2: Allocating a Buffer for the Payload

```cpp
Vendor0080BLSubBlock subBlock = parser.getSubBlockById(0x80);
int payloadLen = subBlock.contentSize();

// Reserve a buffer to hold the payload bytes
std::vector<uint8_t> buffer(payloadLen);

// Copy the payload from the internal block (after the header)
std::memcpy(
    buffer.data(),
    subBlock.block().content() + (subBlock.offset() + Vendor0080BLSubBlock::SBlockHeaderLength),
    payloadLen
);

// Now 'buffer' contains the raw payload for further parsing
```

---

## Notes

- **Null‑check**  
  The first thing this method does is call `isNull()`. If the sub‑block wrapper has not been initialized (no underlying data), it immediately returns `0`.  

- **ASCII‑Encoded Length Field**  
  The S‑Block header stores its payload length as an ASCII‐encoded decimal number:
  - **Offset:** `m_offset + SBlockLengthOffset`
  - **Width:** `SBlockLengthSize` bytes  
  Decoding is delegated to `Uic9183Utils::readAsciiEncodedNumber()`, which reads the ASCII digits and converts them to an integer.

- **Complexity**  
  Decoding a small fixed‑width ASCII field is an **O(1)**/constant‐time operation in practice.

- **Const‑Correctness**  
  Marked `const`, so calling `contentSize()` does not modify the sub‑block and is safe in concurrent read scenarios (assuming no external mutation of the underlying buffer).

- **Related Constants**  
  ```cpp
  static constexpr std::size_t SBlockLengthOffset = /* offset of length field in header */;
  static constexpr std::size_t SBlockLengthSize   = /* number of ASCII bytes in length field */;
  static constexpr std::size_t SBlockHeaderLength = /* total header length in bytes */;
  ```
  These control where and how many bytes are read for the length‑of‑payload field.

---

*End of documentation for `Vendor0080BLSubBlock::contentSize()`*

# id

## Overview
`Vendor0080BLSubBlock::id()` provides direct, low-level access to the identifier string stored within a data block managed by `Vendor0080BLSubBlock`. It performs a simple bounds check via `isNull()` to ensure the underlying block is valid; if so, it returns a pointer into the block’s raw content at the predefined `SBlockTypeOffset`. This is useful when you need to read or compare block identifiers without copying or parsing the entire block payload.

---

## Parameters
This method does not accept any explicit parameters.

| Parameter | Type | Description |
|----------:|------|-------------|
| —         | —    | No explicit parameters; the method operates on the current instance. |

> Note: It implicitly uses `this` and therefore runs in the context of the `Vendor0080BLSubBlock` instance.

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `const char*` | A pointer to the identifier string located at `m_block.content() + m_offset + SBlockTypeOffset`. Returns `nullptr` if the block is null (i.e., `isNull()` is true). |

> The returned pointer points into the underlying block storage and is valid as long as the block’s lifetime and buffer remain unchanged.

---

## Exceptions / Errors
- **No exceptions are thrown.**  
  `id()` performs a null-check followed by a raw pointer calculation; it does not allocate memory or throw exceptions.

- **Error Handling:**  
  If the block is null, the method returns `nullptr`; callers must guard against this before dereferencing the returned pointer.

---

## Examples

### Example 1: Safely reading the block identifier
```cpp
void logSubBlockId(const Vendor0080BLSubBlock& subBlock) {
    const char* blockId = subBlock.id();
    if (blockId == nullptr) {
        std::cout << "Sub-block is null; no identifier available.\n";
    } else {
        std::cout << "Sub-block ID: " << blockId << "\n";
    }
}
```

### Example 2: Comparing the identifier with a known type constant
```cpp
constexpr const char* kExpectedBlockId = "TYPE123";

bool isExpectedType(const Vendor0080BLSubBlock& subBlock) {
    const char* blockId = subBlock.id();
    return (blockId != nullptr) && (std::strcmp(blockId, kExpectedBlockId) == 0);
}
```

---

## Notes
- `id()` relies on `isNull()` to determine whether the block is initialized. Internally, `isNull()` checks whether the block’s underlying data pointer is `nullptr`.
- The pointer arithmetic adds `m_offset` (block offset) and `SBlockTypeOffset` (relative offset to the identifier field) to the base content pointer. Ensure that `SBlockTypeOffset` remains in sync with the block’s binary layout.
- The returned `const char*` references internal buffer data; do **not** attempt to modify it. Its lifetime is tied to the `Vendor0080BLSubBlock` instance and its underlying block (`m_block`).
- The caller is responsible for ensuring the returned pointer is non-null before dereferencing (e.g., using `std::strcmp`, `std::string`, or other read-only operations).

---

# content

# `Vendor0080BLSubBlock::content() const`

---

## Overview

Retrieves a pointer to the payload/content portion of this sub‐block. Internally, the sub‐block consists of a header (of size `SBlockHeaderSize`) followed by its actual data. Calling `content()` returns a pointer to the first byte immediately after the header. If the sub‐block is empty or uninitialized (i.e. “null”), this method returns `nullptr`.

---

## Signature

```cpp
const char* Vendor0080BLSubBlock::content() const;
```

---

## Parameters

This method does **not** take any explicit parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

> **Note:** It is an instance (`const`) member function and implicitly operates on `this`.

---

## Returns

| Return Type    | Description                                                                                              |
|:--------------:|:---------------------------------------------------------------------------------------------------------|
| `const char*`  | Pointer to the first byte of the sub‐block’s payload (i.e. past the header). Returns `nullptr` if this sub‐block is null. |

---

## Exceptions / Errors

This function is **no‐throw**; it performs only a pointer check and simple arithmetic. There are no error conditions or exceptions raised by this call itself.

---

## Usage Examples

### Example 1: Basic Null Check and Printing Text Content

```cpp
#include <iostream>
#include "Vendor0080BLSubBlock.h"

void printSubBlockContent(const Vendor0080BLSubBlock& subBlock)
{
    const char* payload = subBlock.content();
    if (payload == nullptr) {
        std::cout << "Sub‐block is null or has no content." << std::endl;
    }
    else {
        // Assume the payload is a null‐terminated string for this example
        std::cout << "Sub‐block content: " << payload << std::endl;
    }
}
```

### Example 2: Parsing Binary Data from the Payload

```cpp
#include <vector>
#include <cstring>
#include "Vendor0080BLSubBlock.h"

std::vector<uint8_t> extractBinaryPayload(const Vendor0080BLSubBlock& subBlock)
{
    std::vector<uint8_t> data;
    const char* raw = subBlock.content();
    if (!raw) {
        // No payload available
        return data;
    }

    // Suppose the payload is length‐prefixed or null‐terminated
    size_t length = std::strlen(raw);
    data.assign(reinterpret_cast<const uint8_t*>(raw),
                reinterpret_cast<const uint8_t*>(raw) + length);
    return data;
}
```

---

## Notes

- **`isNull()` Guard**  
  Before returning a pointer into the internal buffer, this method checks `isNull()`. If the sub‐block is uninitialized or has no valid data, `content()` simply returns `nullptr`.  
  ```cpp
  if (isNull()) {
      return nullptr;
  }
  ```

- **Pointer Arithmetic**  
  The returned pointer is computed as:
  ```cpp
  m_block.content() + m_offset + SBlockHeaderSize;
  ```
  where:
  - `m_block.content()` points to the start of the raw block buffer.
  - `m_offset` is the byte‐offset to this sub‐block within the parent block.
  - `SBlockHeaderSize` is a compile‐time constant denoting the size of this sub‐block’s header.

- **Lifetime and Validity**  
  The pointer returned by `content()` remains valid only as long as the underlying `m_block` buffer remains unmodified and in scope. Do **not** store the pointer for use beyond the lifetime of the source block.

- **Complexity**  
  This is an **O(1)** operation (one null check and fixed-offset addition). It is safe to call in performance‐critical loops.

- **Thread Safety**  
  As a `const` method that only reads internal state, `content()` is thread-safe *for concurrent readers*, provided no other thread is mutating the same `Vendor0080BLSubBlock` or its backing `m_block`.

---

*End of `Vendor0080BLSubBlock::content()` documentation.*

# toString

# `Vendor0080BLSubBlock::toString`

## Overview
`Vendor0080BLSubBlock::toString()` converts the binary payload of a validated `Vendor0080BLSubBlock` into a UTF-8 `QString`. It first verifies whether the block actually references valid content using `isNull()`. If the block is empty or uninitialized, it returns an empty `QString`. Otherwise, it extracts the payload bytes (via `content()` and `contentSize()`), interprets them as UTF-8 encoded text, and returns the corresponding `QString`. This helper is typically used when the block is expected to carry textual metadata.

## Parameters
This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

## Returns
| Return Type | Description |
|-------------|-------------|
| `QString`    | A UTF-8 decoded string constructed from the block’s payload. Returns an empty string if the block is null or carries no content. |

## Exceptions / Errors
- **No exceptions thrown.** The implementation is exception-safe and relies only on well-defined Qt APIs.
- **Error handling:** Invalid or empty blocks are handled gracefully by the `isNull()` check; in such cases, the function simply returns an empty `QString`.

## Examples

### Example 1: Safely printing a vendor block’s payload
```cpp
Vendor0080BLSubBlock block = parser.parseVendorBlock(data);
QString text = block.toString();
if (text.isEmpty()) {
    qDebug() << "Vendor block is empty or null.";
} else {
    qDebug() << "Vendor message:" << text;
}
```
This example demonstrates how to retrieve and log a textual payload while still guarding against null/empty blocks.

### Example 2: Using the string in higher-level logic
```cpp
void handleVendorBlock(const Vendor0080BLSubBlock& block) {
    const QString payload = block.toString();
    if (payload.isEmpty()) {
        // silently ignore missing content
        return;
    }
    if (payload.startsWith(QStringLiteral("DISCOVER:"))) {
        processDiscoveryMessage(payload);
    }
}
```
Here, `toString()` is used as a conversion step before interpreting the content as a command prefix.

## Notes
- The method depends on `isNull()` to ensure the block points to valid data. If `isNull()` returns true, the function immediately returns an empty `QString`.
- Conversion is performed via `QString::fromUtf8(content(), contentSize())`, so the caller must ensure that the block’s payload is valid UTF-8; otherwise, invalid sequences will be replaced with the Unicode replacement character.
- Because it returns a new `QString`, this function is efficient only when textual data is expected. Avoid calling it on blocks that are known to carry binary or non-UTF-8 data.
- The method is `const`, and it does not modify the block. It can be used in const contexts and is safe for read-only access patterns.
- Returning an empty string for null/empty blocks simplifies caller code; there is no need for explicit null-checking before calling `toString()` if empty results are acceptable.

# Vendor0080BLOrderBlock

# Vendor0080BLOrderBlock

---

## Overview

The `Vendor0080BLOrderBlock` class encapsulates a default communication/order‐block structure for Vendor 0080 Business Logic (BL) operations. Its default constructor is explicitly marked as `= default`, providing a trivial, compiler‐generated initialization of all data members. Use this constructor when you need a fresh, zero‐initialized (or member‐default‐initialized) instance of the order block before populating it with valid data.

---

## Declaration

```cpp
// In Vendor0080BLOrderBlock.h

/// Default constructor; value‐initializes all members.
Vendor0080BLOrderBlock::Vendor0080BLOrderBlock() = default;
```

---

## Constructor

### `Vendor0080BLOrderBlock()`

#### Signature

```cpp
Vendor0080BLOrderBlock::Vendor0080BLOrderBlock() noexcept;
```

_(The implicit `noexcept` specification applies if and only if all data members’ default constructors are noexcept.)_

#### Parameters

This constructor takes **no parameters**.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —             |

#### Returns

This constructor does **not** return a value. It initializes a new instance of `Vendor0080BLOrderBlock`.

#### Exceptions/Errors

- **No exceptions** are thrown.  
  The defaulted constructor is trivial (and `noexcept`) provided all sub‐objects’ default constructors are themselves `noexcept`.

---

## Usage Examples

### Example 1: Simple Instantiation

```cpp
#include "Vendor0080BLOrderBlock.h"
#include <iostream>

int main() {
    // Create a fresh order block for Vendor 0080.
    Vendor0080BLOrderBlock orderBlock;

    // At this point, all members of orderBlock are zero- or default-initialized.
    // You can now populate its fields via setter methods or direct member access.
    // orderBlock.setOrderId(12345);
    // orderBlock.setQuantity(100);

    std::cout << "Vendor0080BLOrderBlock initialized successfully.\n";
    return 0;
}
```

### Example 2: Using in a Container

```cpp
#include "Vendor0080BLOrderBlock.h"
#include <vector>
#include <memory>

int main() {
    // Create a vector of 10 default-initialized order blocks.
    std::vector<Vendor0080BLOrderBlock> blocks(10);

    // Optionally store them in a smart pointer for dynamic lifetime.
    auto dynamicBlock = std::make_unique<Vendor0080BLOrderBlock>();

    // Process or configure each block before dispatch.
    // for (auto& blk : blocks) {
    //     blk.setOrderType(OrderType::Standard);
    //     processVendorOrderBlock(blk);
    // }

    // processVendorOrderBlock(*dynamicBlock);

    return 0;
}
```

---

## Notes

- **Triviality & Performance**  
  By using `= default`, this constructor remains a *trivial* special member function if all sub‐objects meet the requirements. A trivial constructor can enable certain optimizations (such as aggregate copying, faster object creation, and improved inlining).

- **Member Initialization**  
  Value‐initialization via `= default` means:
  - Built‑in types (e.g., integers, pointers) are zero‐initialized.
  - Classes/structs with their own default constructors will be default‐constructed.
  - Aggregate members without explicit default initializers will be zero‑inited.

- **Exception Safety**  
  The default constructor is implicitly `noexcept` when all contained members’ default constructors are also `noexcept`. This makes it safe to use in contexts requiring no‐throw guarantees (e.g., in certain containers or during unwinding).

- **Extensibility**  
  If you later add custom initialization logic (e.g., setting sentinel values), consider replacing `= default` with an explicit constructor body. Otherwise, the compiler‐generated version will continue to handle all members uniformly.

---

*End of `Vendor0080BLOrderBlock` documentation.*

# Vendor0080BLOrderBlock

```markdown
# `Vendor0080BLOrderBlock`

---

## Overview

The `Vendor0080BLOrderBlock` constructor initializes an object that represents a Vendor 0080 “Order Block” segment within a raw UIC‑9183 message block. Once constructed, this object acts as a window into the underlying byte buffer, allowing client code to parse and extract vendor‑specific order details at a given byte offset without copying or modifying the original data.

---

## Constructor Signature

```cpp
Vendor0080BLOrderBlock(const Uic9183Block &block, int offset);
```

---

## Parameters

| Name   | Type                      | Description                                                                                                                      |
|:-------|:--------------------------|:---------------------------------------------------------------------------------------------------------------------------------|
| block  | `const Uic9183Block &`    | Reference to the raw UIC‑9183 message block. This byte buffer must contain the complete Vendor 0080 Order Block starting at `offset`. |
| offset | `int`                     | Zero‑based byte offset into `block` where the Vendor 0080 Order Block begins. Must be non‑negative and within `block.size()`.   |

---

## Return Value

This is a constructor; it does not return a value.

---

## Exceptions / Errors

The constructor itself does not throw, but malformed usage can lead to undefined behavior (out‑of‑bounds access):

- **Preconditions**  
  - `offset >= 0`  
  - `offset + minimumVendor0080BlockLength <= block.size()`  

- **Violations** of these preconditions may result in:
  - Buffer overrun / out‑of‑range reads.
  - Garbage data being interpreted as valid fields.

**Tip:** It is good practice to validate offsets against `block.size()` before creating the object, or to wrap your code in defensive checks.

---

## Usage Examples

### Example 1: Basic Initialization and Field Extraction

```cpp
#include "Uic9183Block.h"
#include "Vendor0080BLOrderBlock.h"
#include <vector>
#include <iostream>

int main()
{
    // Imagine you have received or loaded a raw UIC‑9183 message into a byte vector.
    std::vector<uint8_t> rawMessage = /* … load from file/network … */;

    // Build the UIC‑9183 block wrapper around the raw bytes.
    Uic9183Block fullBlock(rawMessage.data(), rawMessage.size());

    // Suppose the first Vendor 0080 Order Block immediately follows the main header:
    int orderBlockOffset = static_cast<int>(fullBlock.getHeaderLength());

    // Construct the Vendor0080BLOrderBlock view at the given offset.
    Vendor0080BLOrderBlock orderBlock(fullBlock, orderBlockOffset);

    // Now you can invoke methods on orderBlock to parse specific fields.
    // For example:
    // auto orderId = orderBlock.getOrderID();
    // std::cout << "Order ID: " << orderId << "\n";

    return 0;
}
```

### Example 2: Iterating Through Multiple Vendor 0080 Blocks

```cpp
#include "Uic9183Block.h"
#include "Vendor0080BLOrderBlock.h"
#include <iostream>

void processAllVendor0080Blocks(const Uic9183Block &fullBlock)
{
    // Compute offset to the first Vendor 0080 block (hypothetical helper).
    int offset = static_cast<int>(fullBlock.getHeaderLength());

    // Determine how many Vendor 0080 blocks are present (helper not shown).
    int blockCount = fullBlock.getVendorBlockCount(0x0080);

    for (int i = 0; i < blockCount; ++i)
    {
        Vendor0080BLOrderBlock orderBlock(fullBlock, offset);

        // Example: read a 16‑byte order reference at this block.
        std::string orderRef = orderBlock.getOrderReference();
        std::cout << "Block #" << i + 1 << " Order Ref: " << orderRef << "\n";

        // Advance offset by the actual block length (another helper).
        offset += static_cast<int>(orderBlock.getBlockLength());
    }
}
```

---

## Notes

- **Shallow Copy / View**  
  The constructor stores a reference (shallow copy) to `block` and an integer `m_offset`. No raw-data copy is performed. Ensure the lifetime of `Uic9183Block` exceeds that of `Vendor0080BLOrderBlock`.

- **Offset‑Based Parsing**  
  All subsequent field‑accessor methods internally use `m_offset` to locate and interpret bytes in the underlying buffer according to the UIC‑9183 Vendor 0080 specification.

- **Validation**  
  This constructor does not validate block contents. For robust parsing, invoke the class’s validation or checksum routines (if provided) before accessing individual fields.

- **Thread Safety**  
  Read‑only concurrent access is safe as long as the underlying `Uic9183Block` buffer is not modified. Avoid modifying the raw buffer while any order block views are in use.

- **Performance**  
  Minimal overhead—only an integer and a reference are stored. Ideal for scenarios where many sub‑blocks are parsed without repeated allocations or copies.

---

## See Also

- **`Uic9183Block`**: Raw UIC‑9183 byte‑buffer wrapper and helper.
- **Vendor0080BLOrderBlock Member Functions**: Field‑accessors such as `getOrderID()`, `getBlockLength()`, `validate()`, etc.
```

# isNull

# `Vendor0080BLOrderBlock::isNull()`

---

## Overview

The `isNull` method provides a simple, read-only check to determine whether the underlying order block (member `m_block`) is in a null or uninitialized state. This is a convenience wrapper that delegates the null-state logic directly to the encapsulated `m_block` object, ensuring consistency with how other code identifies a “null” block.

---

## Declaration

```cpp
bool Vendor0080BLOrderBlock::isNull() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. The method operates on the consuming instance (`this`). |

---

## Returns

| Return Type | Description                                                                                           |
|-------------|-------------------------------------------------------------------------------------------------------|
| `bool`      | Returns `true` if the internal block (`m_block`) is considered null or uninitialized. Otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw any exceptions on its own.  
- If `m_block.isNull()` internally throws (e.g., due to out-of-memory or other low-level error), that exception will propagate to the caller.  
- In typical usage, null-check operations are guaranteed not to throw.

---

## Examples

### Example 1: Basic Null Check

```cpp
#include "Vendor0080BLOrderBlock.hpp"
#include <iostream>

int main() {
    Vendor0080BLOrderBlock orderBlock;

    // Immediately after construction, the block is assumed null
    if (orderBlock.isNull()) {
        std::cout << "Order block is null; nothing to process." << std::endl;
    } else {
        std::cout << "Order block is valid." << std::endl;
    }

    return 0;
}
```

### Example 2: Guarding Further Processing

```cpp
#include "Vendor0080BLOrderBlock.hpp"

// A hypothetical function that processes a valid order block
void processOrder(const Vendor0080BLOrderBlock& blk);

void safeProcess(const Vendor0080BLOrderBlock& blk) {
    if (blk.isNull()) {
        // Early exit or error reporting
        std::cerr << "Error: Attempted to process a null order block." << std::endl;
        return;
    }
    // It’s now safe to pass the block on for real processing
    processOrder(blk);
}
```

### Example 3: Looping Over Multiple Blocks

```cpp
#include "Vendor0080BLOrderBlock.hpp"
#include <vector>

void handleBlocks(const std::vector<Vendor0080BLOrderBlock>& blocks) {
    for (const auto& blk : blocks) {
        if (!blk.isNull()) {
            // Only process non-null blocks
            // performSomeAction(blk);
        }
    }
}
```

---

## Notes

- **Delegation**: This method simply delegates to `m_block.isNull()`. It does not contain its own logic for determining nullity.
- **Const-Correctness**: Marked `const`, so calling code can perform null-checks on const instances of `Vendor0080BLOrderBlock`.
- **Performance**: Extremely lightweight—usually a single boolean check—making it suitable for high-frequency calls (e.g., in loops).
- **Thread Safety**: Assuming `m_block.isNull()` is thread-safe for concurrent reads, `Vendor0080BLOrderBlock::isNull()` is also thread-safe because it does not modify any state.
- **API Consistency**: Provides a uniform interface for null-checking across different block types if they all expose an `isNull()` method.

---

*Document version: 1.0 · Last updated: YYYY-MM-DD*

# validFrom

```markdown
# `Vendor0080BLOrderBlock::validFrom`

```cpp
QDate Vendor0080BLOrderBlock::validFrom() const;
```

## Overview
The `validFrom()` method extracts and parses the “valid from” date from an internal UIC‑9183 order block (`m_block`) based on the block’s version.  
- For **version 2**, it reads an 8‑byte date string at `m_offset + 22`.  
- For **version 3**, it reads an 8‑byte date string at `m_offset`.  
The date string is expected in the **`ddMMyyyy`** format (day, month, year). The method returns a `QDate` object representing that date.

## Parameters
This method takes **no** explicit parameters. It operates on the instance’s internal state:
| Member        | Description                                                       |
| ------------- | ----------------------------------------------------------------- |
| `m_block`     | Internal binary block conforming to UIC‑9183.                     |
| `m_offset`    | Byte offset within `m_block` where date data may begin.           |

## Returns
| Type   | Description                                                                                   |
| ------ | --------------------------------------------------------------------------------------------- |
| `QDate`| The parsed date in `ddMMyyyy` format. Returns an **invalid** `QDate` if parsing fails or the block version is unsupported. |

## Exceptions / Errors
- This method **does not throw** exceptions.  
- If the date string is malformed or cannot be parsed by `QDate::fromString()`, an **invalid** `QDate` is returned.  
- If `m_block.version()` is neither 2 nor 3, the function returns a default-constructed (invalid) `QDate`.

## Examples

### Example 1: Reading version 2 block
```cpp
Vendor0080BLOrderBlock orderBlock;
// Suppose orderBlock.m_block contains version 2 data and a valid date at offset+22
QDate fromDate = orderBlock.validFrom();
if (fromDate.isValid()) {
    qDebug() << "Order valid from:" << fromDate.toString(Qt::ISODate);
} else {
    qWarning() << "Failed to parse valid-from date for version 2 block.";
}
```

### Example 2: Reading version 3 block
```cpp
Vendor0080BLOrderBlock orderBlock(/* ... initialize with version‑3 block ... */);
QDate fromDate = orderBlock.validFrom();
if (fromDate.isValid()) {
    // Display as dd/MM/yyyy for user interface
    qDebug() << "Valid from:" << fromDate.toString("dd/MM/yyyy");
} else {
    qWarning() << "Invalid or missing valid-from date in version 3 block.";
}
```

## Notes
- **UIC‑9183 Format**: The class relies on the UIC‑9183 specification for block versioning and field layout.  
- **Date Format**: Must be exactly 8 characters `"ddMMyyyy"`. Leading zeros are required (e.g., `"01052023"` for 1st May 2023).  
- **String Extraction**: Uses `Uic9183Utils::readUtf8String(m_block, offset, 8)` to safely extract the ASCII/UTF‑8 date substring.  
- **Qt Integration**:  
  - `QStringLiteral("ddMMyyyy")` ensures the date format string is stored efficiently.  
  - `QDate::fromString(...)` returns an invalid date on mismatch; always check `QDate::isValid()`.  
- **Extensibility**: If future UIC block versions change the date offset or format, extend the `switch` on `m_block.version()` accordingly.
```

# validTo

# `Vendor0080BLOrderBlock::validTo()`

Retrieves the “valid-to” date (i.e. the end of validity) of an order block, based on the block’s internal version and data layout.  

---

## Overview

The `validTo()` member function reads an 8‑character date string from a binary block buffer (`m_block`) at a version‐dependent offset, then parses it in `ddMMyyyy` format into a `QDate` object. This method encapsulates the logic needed to interpret the “valid to” field in the UIC 918.3 message format for Vendor 0080 BL orders.

---

## Signature

```cpp
QDate Vendor0080BLOrderBlock::validTo() const;
```

### Location

```cpp
QDate Vendor0080BLOrderBlock::validTo() const
{
    switch (m_block.version()) {
        case 2:
            return QDate::fromString(
                Uic9183Utils::readUtf8String(m_block, m_offset + 22 + 8, 8),
                QStringLiteral("ddMMyyyy")
            );
        case 3:
            return QDate::fromString(
                Uic9183Utils::readUtf8String(m_block, m_offset + 8, 8),
                QStringLiteral("ddMMyyyy")
            );
    }
    return {};  // returns an invalid QDate if version is not 2 or 3
}
```

---

## Parameters

This method takes no explicit parameters. It relies on two member variables of `Vendor0080BLOrderBlock`:

| Member         | Type               | Description                                                                 |
|----------------|--------------------|-----------------------------------------------------------------------------|
| `m_block`      | `Uic9183Block`     | The binary block holding the raw data from which to extract the date field. |
| `m_offset`     | `std::size_t`      | The starting byte offset of this order block within `m_block`.               |

---

## Return Value

| Type    | Description                                                                                           |
|---------|-------------------------------------------------------------------------------------------------------|
| `QDate` | A `QDate` representing the end date of validity for the order.                                        |
|         | If the block version is not 2 or 3, or if the date string cannot be parsed, an **invalid** `QDate` is returned. |

---

## Exceptions / Error Handling

- **No C++ exceptions** are explicitly thrown by `validTo()` itself.
- `QDate::fromString()` will return an **invalid** `QDate` if:
  - The date text is not exactly 8 characters long.
  - The text contains non‑numeric characters or does not match the `ddMMyyyy` pattern.
- If the buffer is too short or `Uic9183Utils::readUtf8String()` encounters an issue, its own error‑handling behavior applies (commonly returning an empty string).

> **Note:** An invalid `QDate` can be tested via `QDate::isValid()`.

---

## Usage Examples

### Example 1: Basic Retrieval and Validation

```cpp
Vendor0080BLOrderBlock orderBlock{ rawDataBlock, offset };

QDate endDate = orderBlock.validTo();
if (!endDate.isValid()) {
    qWarning() << "Failed to parse the 'valid-to' date for Vendor 0080 BL order.";
} else {
    qInfo() << "Order is valid until:" << endDate.toString(Qt::ISODate);
}
```

### Example 2: Comparing Against Today’s Date

```cpp
Vendor0080BLOrderBlock orderBlock{ rawDataBlock, offset };
QDate endDate = orderBlock.validTo();

if (endDate.isValid() && endDate < QDate::currentDate()) {
    qDebug() << "The order validity expired on" << endDate.toString("dd.MM.yyyy");
} else if (endDate.isValid()) {
    qDebug() << "Order remains valid until" << endDate.toString("dd.MM.yyyy");
} else {
    qDebug() << "Unable to determine order validity end date.";
}
```

---

## Notes and Implementation Details

1. **Version‐dependent offsets**  
   - **Version 2**: the date starts at `m_offset + 22 + 8`.  
   - **Version 3**: the date starts at `m_offset + 8`.

2. **Date format**  
   - The 8‑character string is expected in the `ddMMyyyy` format (e.g. `"25092023"` for 25 September 2023).

3. **Invalid version handling**  
   - If `m_block.version()` is neither 2 nor 3, the function falls through to `return {};`, producing an invalid `QDate`.

4. **Dependency**  
   - Requires the utility `Uic9183Utils::readUtf8String()` to extract the raw text from the block.  
   - Depends on Qt’s `QDate` and `QStringLiteral`.

5. **Thread Safety**  
   - This is a `const` member function and does not modify any shared state; thread safety depends on external synchronization around `m_block` and `m_offset`.

---

*Document last updated: 2023‑11‑01*

# serialNumber

```markdown
# `Vendor0080BLOrderBlock::serialNumber()`

---

## Overview

Retrieves the serial number from an 0080 “BL” order block according to the UIC 9183 specification.  
Depending on the block version (`m_block.version()`), the method reads a fixed-length UTF‑8 string at the appropriate offset:

- **Version 2**: Reads an 8‑byte string.
- **Version 3**: Reads a 10‑byte string.

For any other version, an empty `QString` is returned.

---

## Method Signature

```cpp
QString Vendor0080BLOrderBlock::serialNumber() const;
```

---

## Parameters

This method does **not** take any explicit parameters. Instead, it operates on the following **internal** members of the `Vendor0080BLOrderBlock` instance:

| Member       | Type                     | Description                                                           |
|--------------|--------------------------|-----------------------------------------------------------------------|
| `m_block`    | `const Uic9183Block&`    | The raw data block containing the order information.                  |
| `m_offset`   | `qint32`                 | The byte-offset within `m_block` where this order block begins.       |

---

## Returns

| Return Type | Description                                                                                  |
|-------------|----------------------------------------------------------------------------------------------|
| `QString`   | The serial number string extracted from the block.                                          |
|             | Returns an empty string if the block version is not 2 or 3, or if reading the string fails. |

---

## Exceptions & Error Handling

- **Out‑of‑range Access**  
  If the computed offset + length exceeds the bounds of `m_block`, `Uic9183Utils::readUtf8String()` may throw `std::out_of_range`.

- **Invalid UTF‑8 Data**  
  If the bytes at the computed position are not valid UTF‑8, the utility may return a truncated or empty `QString`, or in some implementations, throw a decoding exception.

> **Note**: This method itself does not catch these exceptions—calling code should handle them as needed.

---

## Usage Examples

### Example 1: Reading a Version‑2 Block (8‑byte Serial Number)

```cpp
#include "Vendor0080BLOrderBlock.h"
#include "Uic9183Block.h"
#include <QDebug>

int main()
{
    // Prepare a UIC block with version 2 data
    Uic9183Block rawBlock;
    rawBlock.setVersion(2);
    // Fill rawBlock with the appropriate bytes...
    
    qint32 startOffset = /* offset to the order block in rawBlock */ 0;
    Vendor0080BLOrderBlock orderBlock(rawBlock, startOffset);
    
    try {
        QString serial = orderBlock.serialNumber();
        qDebug() << "Order Serial (v2):" << serial;
    }
    catch (const std::exception &ex) {
        qWarning() << "Failed to read serial number:" << ex.what();
    }
    
    return 0;
}
```

### Example 2: Reading a Version‑3 Block (10‑byte Serial Number)

```cpp
#include "Vendor0080BLOrderBlock.h"
#include "Uic9183Block.h"
#include <QDebug>

int main()
{
    // Prepare a UIC block with version 3 data
    Uic9183Block rawBlock;
    rawBlock.setVersion(3);
    // Fill rawBlock with the appropriate bytes...
    
    qint32 startOffset = /* offset to the order block in rawBlock */ 128;
    Vendor0080BLOrderBlock orderBlock(rawBlock, startOffset);
    
    QString serial = orderBlock.serialNumber();
    if (serial.isEmpty()) {
        qDebug() << "No serial number found (unsupported version or empty field).";
    } else {
        qDebug() << "Order Serial (v3):" << serial;
    }
    
    return 0;
}
```

---

## Notes

1. **Magic Offsets & Lengths**  
   - **Version 2**:  
     - Offset adjustment: `m_offset + 22 + 8 + 8`  
     - Read length: `8` bytes  
   - **Version 3**:  
     - Offset adjustment: `m_offset + 8 + 8`  
     - Read length: `10` bytes  
   These constants correspond to the UIC‑9183 field layout for “0080 BL” order blocks.

2. **Default Case**  
   If `m_block.version()` is neither 2 nor 3, the method returns an empty `QString`. Ensure your application logic checks for an empty result when versions outside this range are possible.

3. **Performance**  
   - `Uic9183Utils::readUtf8String()` typically performs a minimal-copy read of the data slice and converts it to a `QString`.  
   - Avoid calling `serialNumber()` in tight loops over large datasets—cache the result where appropriate.

4. **Thread Safety**  
   - This method is `const` and does not modify object state.  
   - Ensure that `m_block` and the backing data buffer remain valid for the lifetime of the call.

---

*End of documentation for `Vendor0080BLOrderBlock::serialNumber()`.*
```

# Vendor0080BLBlock

# Vendor0080BLBlock

---

## Overview

`Vendor0080BLBlock` is a lightweight wrapper around a raw UIC 9183 vendor block (ID “0080BL”). It validates the incoming block upon construction—checking for nullity, supported versions (2 or 3), minimum content size, and a correct sub-block offset—before storing it internally. If any validation fails, the object remains in an “invalid” or empty state (i.e., `isNull()` returns `true`).

---

## Constructor

```cpp
/**
 * @brief Constructs a Vendor0080BLBlock from a raw UIC 9183 block.
 *
 * Performs a series of validations on the incoming block:
 *  - Must not be null.
 *  - Version must be 2 or 3.
 *  - Content size must be at least 3 bytes.
 *  - The calculated sub-block offset must not exceed the total block size.
 *
 * If any of these checks fail, the internal state remains invalid. In case of an
 * unsupported version, a warning is emitted via QLoggingCategory.
 *
 * @param block  A reference to an existing UIC 9183 block to wrap and validate.
 */
Vendor0080BLBlock(const Uic9183Block &block);
```

---

## Parameters

| Name   | Type                           | Description                                                                                   |
|--------|--------------------------------|-----------------------------------------------------------------------------------------------|
| `block`| `const Uic9183Block &`         | The raw UIC 9183 vendor block to be validated and stored. If this block is null or invalid, the resulting object will remain “null.” |

---

## Return Value

This is a constructor; it does not return a value in the traditional sense. However, after construction:

- The object is **valid** if **all** validation checks pass.
- The object is **null/invalid** if **any** validation check fails.

You can use `Vendor0080BLBlock::isNull()` (inherited from the base class) or other accessor methods to determine validity after construction.

---

## Errors & Logging

- **No exceptions are thrown** by this constructor.
- If the block’s version is not supported (i.e., not 2 or 3), a warning is emitted via Qt’s logging system:
  ```cpp
  qCWarning(Log) << "Unsupported version of 0080BL vendor block." << block.version();
  ```
- All other validation failures (null block, insufficient content size, out‑of‑range sub-block offset) result in an early return, leaving the object in an invalid state, but without logging.

---

## Usage Examples

### Example 1: Basic Validation

```cpp
#include <Uic9183Block.h>
#include <Vendor0080BLBlock.h>
#include <QDebug>

void processVendorBlock(const Uic9183Block &rawBlock)
{
    Vendor0080BLBlock vendorBlock(rawBlock);

    if (vendorBlock.isNull()) {
        qWarning() << "Failed to initialize Vendor0080BLBlock: block is invalid or unsupported.";
        return;
    }

    // Safe to access parsed content now
    auto payload = vendorBlock.content();
    qDebug() << "Vendor 0080BL payload size:" << payload.size();
}
```

### Example 2: Loading from a Data Stream

```cpp
#include <QFile>
#include <Uic9183BlockFactory.h>
#include <Vendor0080BLBlock.h>
#include <QDebug>

int main()
{
    QFile file("0080BL_block.bin");
    if (!file.open(QIODevice::ReadOnly)) {
        qCritical() << "Cannot open block file.";
        return -1;
    }

    // Parse the raw block from a file (factory handles UIC 9183 framing)
    Uic9183Block rawBlock = Uic9183BlockFactory::fromData(file.readAll());
    Vendor0080BLBlock vendorBlock(rawBlock);

    if (vendorBlock.isNull()) {
        qWarning() << "Invalid or unsupported Vendor0080BLBlock detected in file.";
        return 0;
    }

    // Do something with the validated block
    qDebug() << "Successfully loaded Vendor0080BLBlock, version:"
             << rawBlock.version();
    return 0;
}
```

---

## Notes

- **Redundant Null Check**  
  Internally, the code checks `block.isNull()` twice—once as an early guard and once combined with size checks. The second check is defensive but redundant if the first already triggers.
  
- **Supported Versions**  
  Only specification versions **2** and **3** are accepted. Any other version results in an early return. This ensures compatibility with the known UIC 9183 vendor‑block formats.

- **Minimum Content Size**  
  A minimum of **3 bytes** in the block’s content area is required. Blocks shorter than this cannot contain the mandatory header/sub-block metadata.

- **Sub‑block Offset Validation**  
  The helper function `subblockOffset(block)` is used to compute where the first sub-block begins. If that offset exceeds `block.size()`, the block is considered malformed.

- **Internal Storage**  
  On successful validation, the raw `Uic9183Block` is stored in the member `m_block`. Accessor methods (`version()`, `content()`, etc.) then operate on `m_block`.

---

*End of documentation for `Vendor0080BLBlock`.*


# isValid

```markdown
# `Vendor0080BLBlock::isValid`

```cpp
bool Vendor0080BLBlock::isValid() const;
```

---

## Overview

The `isValid()` method checks whether the internal block (`m_block`) of a `Vendor0080BLBlock` instance is non-null. In other words, it tells you if the block has been properly initialized or loaded. This is a quick, constant‑time check that you should perform before attempting to read from or manipulate the underlying block data.

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type | Description                                                                                 |
|-------------|---------------------------------------------------------------------------------------------|
| `bool`      | Returns `true` if the internal `m_block` is **not** null. Returns `false` if `m_block` is null. |

---

## Exceptions / Errors

- This function does **not** throw any exceptions.
- It simply forwards to `BLBlock::isNull()`, which also does not throw.
- There are no error conditions to handle internally; you only receive a `true`/`false` outcome.

---

## Examples

Below are two practical examples showing how to use `isValid()` in different contexts.

### Example 1: Basic validation

```cpp
#include "Vendor0080BLBlock.h"
#include <iostream>

int main() {
    Vendor0080BLBlock block; 
    // Suppose loadFromSource initializes m_block internally
    block = Vendor0080BLBlock::loadFromSource("path/to/vendor0080.dat");

    if (block.isValid()) {
        std::cout << "Block loaded successfully. Proceeding with processing.\n";
        // ... process block data ...
    } else {
        std::cerr << "Failed to load block: data is null or corrupted.\n";
        // ... handle error ...
    }

    return block.isValid() ? 0 : 1;
}
```

### Example 2: Filtering a collection of blocks

```cpp
#include "Vendor0080BLBlock.h"
#include <vector>
#include <algorithm>
#include <iostream>

void processValidBlocks(const std::vector<Vendor0080BLBlock>& blocks) {
    // Copy only valid blocks to a new vector
    std::vector<Vendor0080BLBlock> validBlocks;
    std::copy_if(blocks.begin(), blocks.end(),
                 std::back_inserter(validBlocks),
                 [](const Vendor0080BLBlock& b) { return b.isValid(); });

    std::cout << "Found " << validBlocks.size() << " valid blocks.\n";
    // ... further processing ...
}

int main() {
    std::vector<Vendor0080BLBlock> allBlocks = {
        Vendor0080BLBlock::loadFromBuffer(buf1),
        Vendor0080BLBlock::loadFromBuffer(buf2),
        Vendor0080BLBlock()  // default: invalid
    };

    processValidBlocks(allBlocks);
    return 0;
}
```

---

## Notes

- **Implementation detail**: `isValid()` simply invokes `!m_block.isNull()`.  
- **Performance**: Constant‑time check – very cheap to call repeatedly.  
- **Thread safety**: As a `const` method reading only `m_block`, it is thread‑safe for concurrent observers (assuming no other thread mutates the same object).  
- **Usage recommendation**: Always call `isValid()` before any operation that dereferences or reads from the block to avoid undefined behavior or null‐pointer access.  
- **Semantics**: A `true` return value does **not** guarantee the block’s contents are semantically correct, only that the block container is non‑null. Further validation of payload integrity may be required.
```

# orderBlockCount

# `Vendor0080BLBlock::orderBlockCount()`

Retrieves the number of “order blocks” encoded in this BL (Booking List) block according to the UIC 9183 specification. The count is stored as a single ASCII‑encoded digit at a fixed offset within the internal block buffer.

---

## Overview

`orderBlockCount()` reads a one‐character, ASCII‐encoded decimal digit from the internal `m_block` buffer (offset 2, length 1) and converts it to an integer. This value represents how many “order blocks” are present in the Vendor 0080 BL segment.

---

## Signature

```cpp
int orderBlockCount() const;
```

---

## Parameters

This member function takes **no** parameters:

| Name | Type | Description                   |
|:----:|:----:|:------------------------------|
| —    | —    | —                              |

> **Note:** Internally, it operates on the private member variable `m_block`, which must already contain at least three bytes (so that offset 2 is valid).

---

## Returns

| Return Type | Description                                                                 |
|:-----------:|:----------------------------------------------------------------------------|
| `int`       | The decoded count of order blocks (0–9).                                     |

---

## Exceptions / Error Handling

This function forwards any exceptions thrown by `Uic9183Utils::readAsciiEncodedNumber`. In particular:

| Exception               | Condition                                                                                   |
|:------------------------|:--------------------------------------------------------------------------------------------|
| `std::invalid_argument` | If the character at offset 2 is not a valid ASCII digit (`'0'`–`'9'`).                     |
| `std::out_of_range`     | If `m_block.size() < offset + length` (i.e., fewer than 3 bytes in the buffer).           |
| *Other UIC9183 errors*   | Any other parsing errors or domain‐specific exceptions defined by `Uic9183Utils`.         |

---

## Examples

### Example 1: Basic usage

```cpp
#include "Vendor0080BLBlock.hpp"   // Declaration of Vendor0080BLBlock
#include <iostream>
#include <vector>

int main() {
    // Simulate a raw BL block where the byte at index 2 is ASCII '4'
    std::vector<char> rawBlock = {'V','0','4','B','L','X','X','X'};
    Vendor0080BLBlock block(rawBlock);

    try {
        int count = block.orderBlockCount();
        std::cout << "Number of order blocks: " << count << std::endl;
        // Output: Number of order blocks: 4
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to parse order block count: " << ex.what() << std::endl;
    }

    return 0;
}
```

---

### Example 2: Error handling for invalid data

```cpp
#include "Vendor0080BLBlock.hpp"
#include <iostream>
#include <vector>

int main() {
    // The character at offset 2 is 'A', which is invalid for a decimal digit
    std::vector<char> badBlock = {'V','0','A','B','L'};
    Vendor0080BLBlock block(badBlock);

    try {
        int count = block.orderBlockCount();
        std::cout << "Count: " << count << std::endl;
    }
    catch (const std::invalid_argument& ia) {
        std::cerr << "Invalid ASCII digit in order block field: " << ia.what() << std::endl;
    }
    catch (const std::out_of_range& oor) {
        std::cerr << "Block buffer too short: " << oor.what() << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Fixed Offset/Length**:  
  Per the UIC 9183 “Vendor 0080 BL” specification, the order‐block count is always at offset 2 and occupies exactly 1 character.
- **Range**:  
  Since only a single ASCII digit is read, valid return values range from `0` to `9`.
- **Performance**:  
  The operation is O(1) time and memory; it simply accesses one byte in the buffer and parses it.
- **Thread Safety**:  
  The method is `const` and does not modify any shared state. Concurrent reads on the same `Vendor0080BLBlock` instance are safe as long as no other thread mutates `m_block`.
- **Dependency**:  
  Relies on `Uic9183Utils::readAsciiEncodedNumber(const std::vector<char>&, std::size_t offset, std::size_t length)` for parsing logic. Any changes there (e.g., to exception semantics) will affect this method.

# orderBlock

## `Vendor0080BLBlock::orderBlock(int i) const`

Retrieves the `i`‑th `Vendor0080BLOrderBlock` embedded inside this BL (Booking List) block. The method validates the index using `orderBlockCount()` and then selects the appropriate byte offset and stride depending on the version byte stored in the underlying buffer. When the index is valid and the version is recognized, the returned `Vendor0080BLOrderBlock` is constructed directly from the block at the computed offset; otherwise a default, value‑initialized instance is returned.

---

### Signature

```cpp
Vendor0080BLOrderBlock Vendor0080BLBlock::orderBlock(int i) const;
```

---

### Parameters

| Name | Type | Description |
|------|------|-------------|
| `i` | `int` | Zero‑based index of the desired order block within the underlying buffer. Must satisfy `0 <= i < orderBlockCount()`. |

---

### Returns

| Type | Description |
|------|-------------|
| `Vendor0080BLOrderBlock` | The `i`‑th order block read from the buffer if the index is valid and the block version is recognized; otherwise, a default‑constructed (zero/value‑initialized) `Vendor0080BLOrderBlock`. |

---

### Exceptions / Errors

- **`std::invalid_argument`, `std::out_of_range`, or other `Uic9183Utils` exceptions**  
  Thrown indirectly by `orderBlockCount()` if the internal buffer is too short or contains a non‑digit at offset 2. `orderBlock()` itself does not add extra exceptions, but it propagates any that occur while computing the count.

> ⚠️ The function does **not** throw for an invalid index or an unsupported version; it simply returns a default instance in those cases.

---

### Examples

#### Example 1: Fetching a valid order block (version 2)

```cpp
#include "Vendor0080BLBlock.hpp"
#include "Vendor0080BLOrderBlock.h"
#include <iostream>

void processBlock(const Vendor0080BLOrderBlock& block);

int main() {
    // Raw buffer representing a version 2 BL block with 2 order blocks
    std::vector<char> raw = {
        'V', '0', '2',             // offsets 0–2 (offset 2 = ASCII '2' => two order blocks)
        // first order block starts at offset 3
        /* ... 22 + 8 + 8 + 8 bytes ... */
        // second block follows at offset 3 + stride
    };
    Vendor0080BLBlock block(raw);

    try {
        for (int idx = 0; idx < block.orderBlockCount(); ++idx) {
            Vendor0080BLOrderBlock order = block.orderBlock(idx);
            processBlock(order);
        }
    } catch (const std::exception& ex) {
        std::cerr << "Failed to enumerate order blocks: " << ex.what() << '\n';
    }
}
```

#### Example 2: Handling an out‑of‑range index

```cpp
#include "Vendor0080BLBlock.hpp"
#include <iostream>

int main() {
    std::vector<char> raw = {'V','0','3', /* rest of block */};
    Vendor0080BLBlock block(raw);

    int requestedIndex = 5; // deliberately beyond the available blocks
    Vendor0080BLOrderBlock order = block.orderBlock(requestedIndex);

    if (order.isValid()) { // assume a helper that checks meaningful content
        std::cout << "Processing order block " << requestedIndex << '\n';
    } else {
        std::cout << "Index " << requestedIndex << " is out of range; nothing to process.\n";
    }
}
```

---

### Notes

- **Version‑specific layout**  
  - **Version 2:** Each order block spans `22 + 8 + 8 + 8` bytes. Offsets are calculated as `3 + i * (22 + 8 + 8 + 8)`, with the first three bytes reserved for the header.
  - **Version 3:** Each order block spans `8 + 8 + 10` bytes. Offsets are computed as `3 + i * (8 + 8 + 10)`.

- **Boundary checks**  
  The method verifies that `i` lies within `[0, orderBlockCount())`. If it does not, the method does not throw; it returns a default-constructed `Vendor0080BLOrderBlock`, which can be checked (e.g., via a hypothetical `isValid()` method) before use.

- **Default return on unknown version**  
  If `m_block.version()` returns a value other than `2` or `3`, no behavior is defined for offset calculation, and the function falls back to returning an empty `Vendor0080BLOrderBlock`.

- **Dependency on `orderBlockCount()`**  
  Any exception raised while determining the number of blocks (invalid digit in offset 2 or buffer too small) propagates through this method.

- **Zero-cost fallback**  
  Returning `{}` ensures that callers receive a well‑formed, but empty, `Vendor0080BLOrderBlock` when the request is out of range or unsupported.

- **Const correctness**  
  The method is `const` because it only reads state from `m_block`, making it safe to call on const instances of `Vendor0080BLBlock`.

# firstBlock

```markdown
# `Vendor0080BLBlock::firstBlock`

```cpp
Vendor0080BLSubBlock Vendor0080BLBlock::firstBlock() const;
```

---

## Overview

Returns a `Vendor0080BLSubBlock` instance that represents the **first sub‑block** contained within this `Vendor0080BLBlock`.  
This accessor does **not** modify the state of the parent block—it simply computes the offset of the first sub‑block and hands back a lightweight wrapper object for parsing or manipulation.

---

## Parameters

This method takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| –    | –    | –           |

---

## Returns

| Type                          | Description                                                                                  |
|-------------------------------|----------------------------------------------------------------------------------------------|
| `Vendor0080BLSubBlock`        | A sub‑block object constructed from the internal buffer and the offset of the first sub‑block. |

---

## Exceptions / Errors

- This function itself is effectively **`noexcept`**, assuming that both `Vendor0080BLSubBlock`’s constructor and the internal helper `subblockOffset()` are `noexcept`.  
- **Undefined behavior** may occur if the calling `Vendor0080BLBlock` is not properly initialized or does not actually contain any sub‑blocks. Always verify the block’s validity/size before calling.

---

## Examples

### Example 1: Basic Retrieval of the First Sub‑Block

```cpp
#include "Vendor0080BLBlock.hpp"
#include "Vendor0080BLSubBlock.hpp"
#include <iostream>
#include <vector>

int main() {
    // Suppose rawBuffer contains a well-formed Vendor 0x0080 block
    std::vector<uint8_t> rawBuffer = /* … filled from device or file … */;

    // Parse the top‑level block
    Vendor0080BLBlock block(rawBuffer);

    // Obtain the first sub‑block
    Vendor0080BLSubBlock firstSub = block.firstBlock();
    if (firstSub.isValid()) {
        std::cout << "First sub‑block length: " 
                  << firstSub.length() << std::endl;
        // Further parsing or processing…
    } else {
        std::cerr << "No valid sub‑block found!\n";
    }

    return 0;
}
```

### Example 2: Iterating Over All Sub‑Blocks

```cpp
#include "Vendor0080BLBlock.hpp"
#include "Vendor0080BLSubBlock.hpp"
#include <functional>

void processSubBlock(const Vendor0080BLSubBlock& sb) {
    // Hypothetical processing logic
    std::cout << "Type: " << sb.type()
              << ", Length: " << sb.length() << std::endl;
}

int main() {
    Vendor0080BLBlock block(/* ... buffer source ... */);

    // Walk through each sub‑block until an invalid marker is reached
    for (auto sub = block.firstBlock(); sub.isValid(); sub = sub.nextBlock()) {
        processSubBlock(sub);
    }

    return 0;
}
```

---

## Notes

- **Inline & Header‑only**  
  The function is typically defined in the class body (header), allowing the compiler to inline it and elide any overhead.

- **Constant‑time operation**  
  Complexity is **O(1)**: it merely computes an offset and calls the `Vendor0080BLSubBlock` constructor.

- **Lifetime considerations**  
  The returned `Vendor0080BLSubBlock` internally references the same buffer as its parent `Vendor0080BLBlock`. Ensure the parent block outlives all derived sub‑block objects.

- **Precondition**  
  Callers should guarantee that the block data was parsed successfully and contains at least one valid sub‑block. Otherwise, `firstBlock()` may yield an invalid or out‑of‑range sub‑block.

- **Chaining**  
  This method is commonly used in conjunction with `Vendor0080BLSubBlock::nextBlock()` (or similar) to iterate through all sub‑blocks in sequence.
```

# findSubBlock

# `Vendor0080BLBlock::findSubBlock` Documentation

---

## Overview

`findSubBlock` scans through the sub-blocks contained within a `Vendor0080BLBlock`, searching for the first sub-block whose identifier matches the provided 3-character ID. It begins the search from the first sub-block and follows the linked sequence of sub-blocks, returning immediately once it finds a match. This helper simplifies client code that needs to locate a specific vendor-defined sub-block by its ID without manually iterating through the chain.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `id` | `const char[3]` | Three-character identifier of the desired sub-block. The comparison is performed on exactly three bytes, so this array does **not** require a null terminator. |

---

## Returns

| Type | Description |
| --- | --- |
| `Vendor0080BLSubBlock` | The first sub-block whose ID matches `id`. If no matching sub-block is found, returns a default-constructed (null/invalid) `Vendor0080BLSubBlock`. |

---

## Exceptions / Errors

- **No exceptions are thrown.** The method relies on safe comparisons (`strncmp`) and the existing sub-block traversal API (`firstBlock()` / `nextBlock()`).
- **Failure modes:** If the identifier does not exist among the sub-blocks, the method returns an invalid/default `Vendor0080BLSubBlock`. Callers should verify the returned sub-block’s validity before dereferencing or accessing payload data.

---

## Examples

### Example 1: Extracting a Known Sub-block

```cpp
Vendor0080BLBlock block = parser.getVendorBlock();
const char targetId[3] = {'A', 'B', 'C'};

Vendor0080BLSubBlock sub = block.findSubBlock(targetId);
if (!sub.isNull()) {
    std::cout << "Found sub-block ABC with payload size: "
              << sub.payloadSize() << "\n";
    processSubBlock(sub);
} else {
    std::cerr << "Sub-block ABC not present in the vendor block.\n";
}
```

### Example 2: Validating Multiple Candidate IDs

```cpp
const std::vector<std::array<char, 3>> candidates = {
    {'X', 'Y', 'Z'},
    {'1', '2', '3'},
    {'L', 'O', 'G'}
};

for (const auto& candidate : candidates) {
    Vendor0080BLSubBlock sub = block.findSubBlock(candidate.data());
    if (!sub.isNull()) {
        std::cout << "Found sub-block " << candidate[0]
                  << candidate[1] << candidate[2] << "\n";
        inspectSubBlock(sub);
    } else {
        std::cout << "Sub-block " << candidate[0]
                  << candidate[1] << candidate[2] << " not found.\n";
    }
}
```

---

## Notes

- The method relies on `firstBlock()` to obtain the starting point and progresses using `nextBlock()`, so it will traverse every sub-block in the sequence until a match is found.
- Only the first encountered sub-block with a matching ID is returned. If duplicate IDs exist, later ones are ignored.
- Comparison uses `strncmp` over three bytes, so the provided `id` buffer must contain exactly three characters; it is not expected to be null-terminated.
- Returns a default-constructed `Vendor0080BLSubBlock` when no sub-block matches, so callers should check `isNull()` (or other validity indicators) before using the result.
- The method is `const` and does not mutate the `Vendor0080BLBlock`.

# findSubBlock

# `Vendor0080BLBlock::findSubBlock(const QString &str) const`

---

## Overview

Searches the vendor block for the first sub-block whose 3-character identifier matches the provided string. This overload accepts a `QString`, validates that it contains exactly three characters, converts it to a UTF-8 `char` buffer, and delegates to the lower-level `findSubBlock(const char[3])` helper. The result is packaged into a `QVariant` for ease of use in higher-level APIs (e.g., Qt meta-object code) that expect variant-returning interfaces.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `str` | `const QString &` | Three-character identifier of the desired sub-block. The string must be exactly three characters long; otherwise, the function returns an invalid `QVariant`. |

---

## Returns

| Type | Description |
| --- | --- |
| `QVariant` | A `QVariant` that contains the first matching `Vendor0080BLSubBlock`. If the block is invalid, the string length is not three, or no matching sub-block exists, returns an empty/invalid `QVariant`. Use `QVariant::isValid()` (or similar checks) before relying on the contained value. |

---

## Exceptions / Errors

- **Exceptions:** None are thrown by this function.
- **Failure modes:**
  - If the current `Vendor0080BLBlock` is not valid (`isValid()` returns `false`), the function returns an empty `QVariant`.
  - If `str` is not exactly three characters long, the call short-circuits and returns an empty `QVariant`.
  - If no sub-block matches the provided identifier, an empty `QVariant` is returned.
  - Callers should verify the returned `QVariant` before extracting its value to avoid undefined behavior.

---

## Examples

### Example 1: Retrieving a known sub-block via `QString`

```cpp
Vendor0080BLBlock block = parser.parseVendorBlock();
QString key = QStringLiteral("ABC");

QVariant result = block.findSubBlock(key);
if (result.isValid()) {
    Vendor0080BLSubBlock sub = result.value<Vendor0080BLSubBlock>();
    qDebug() << "Found sub-block ABC with payload size" << sub.payloadSize();
} else {
    qDebug() << "Sub-block ABC not present.";
}
```

### Example 2: Guarding against invalid inputs

```cpp
QString invalidKey = QStringLiteral("LONG"); // more than three characters
QVariant badResult = block.findSubBlock(invalidKey);
Q_ASSERT(!badResult.isValid()); // Expect invalid because key length is incorrect

QString shortKey = QStringLiteral("XY"); // less than three characters
QVariant shortResult = block.findSubBlock(shortKey);
Q_ASSERT(!shortResult.isValid()); // Still invalid

QString exactKey = QStringLiteral("LOG");
QVariant logResult = block.findSubBlock(exactKey);
if (logResult.isValid()) {
    handleLogSubBlock(logResult.value<Vendor0080BLSubBlock>());
}
```

---

## Notes

- The method validates both the caller input (`str.size() == 3`) and the containing block (`isValid()`), ensuring it only attempts to resolve sub-block IDs in a well-formed context.
- Input conversion uses `QString::toUtf8()` and passes the raw bytes to the underlying `findSubBlock(const char[3])`.
- Resulting `QVariant` encapsulates the `Vendor0080BLSubBlock`. Clients should check `QVariant::isValid()` before calling `value<Vendor0080BLSubBlock>()`.
- Since the returned `QVariant` may contain a default-constructed `Vendor0080BLSubBlock` when no match is found, it’s important to verify the sub-block’s validity if the variant is valid.
- The function is `const` and does not modify the `Vendor0080BLBlock`.

# subblockOffset

### `Vendor0080BLBlock::subblockOffset`

#### Overview
`subblockOffset` calculates the byte offset at which the variable-size subblock starts inside a `Uic9183Block`. It inspects the block header to determine how many certificates are embedded, infers each certificate’s size based on the block version, and returns the offset immediately following the certificate list plus an additional two-byte footer.

#### Parameters

| Name | Type | Description |
| --- | --- | --- |
| `block` | `const Uic9183Block&` | Reference to the `Uic9183Block` instance containing the encoded certificate metadata. The method reads the certificate count from the third byte of the block payload (`block.content()[2]`) and uses `block.version()` to decide certificate size. |

#### Returns
`int` – The byte offset from the start of `block.content()` to the start of the subsequent subblock. This is calculated as `3 + certSize * certCount + 2`, where:
- `3`: fixed header bytes before the certificates,
- `certSize`: either 46 (version 2) or 26 (other versions) bytes per certificate,
- `certCount`: number of certificates,
- `2`: trailing footer after the certificates.

#### Exceptions/Errors
- **Undefined Behavior**: The method assumes `block.content()` points to at least three readable bytes and that the third byte is an ASCII digit representing the certificate count. If these assumptions do not hold, reading beyond the buffer can cause undefined behavior.
- **No native exception handling**: This function does not throw exceptions itself.

#### Examples

1. **Version 1 block with 3 certificates**

   ```cpp
   Uic9183Block blockV1 = ...; // blockV1.content()[2] == '3', blockV1.version() == 1
   int offset = Vendor0080BLBlock::subblockOffset(blockV1);
   // offset = 3 + 26 * 3 + 2 = 83
   ```

   In this example, each certificate is 26 bytes (version 1), so the subblock begins 83 bytes into the block content.

2. **Version 2 block with 1 certificate**

   ```cpp
   Uic9183Block blockV2 = ...; // blockV2.content()[2] == '1', blockV2.version() == 2
   int offset = Vendor0080BLBlock::subblockOffset(blockV2);
   // offset = 3 + 46 * 1 + 2 = 51
   ```

   With version 2, certificate size increases to 46 bytes, so the offset shifts accordingly.

3. **Validating buffer boundaries before calling**

   ```cpp
   if (block.contentSize() >= 3 && isdigit(block.content()[2])) {
       int offset = Vendor0080BLBlock::subblockOffset(block);
       // safe to use offset
   }
   ```

   Guarding against malformed blocks prevents undefined behavior when the function reads the certificate count.

#### Notes
- The certificate count is stored as an ASCII character and is converted to an integer by subtracting `'0'`. This implicitly limits the supported count to `0-9`; larger counts require protocol changes.
- Certificate size varies only between version 2 (46 bytes) and all earlier versions (26 bytes).
- The method computes the offset deterministically and is intended to be used in parsing routines that navigate from the fixed header to subsequent data.
- Because it performs no bounds checking or validation beyond what `Uic9183Block` exposes, callers should ensure `block` contains sufficient data before invoking this function to avoid reading out-of-bounds memory.

# Vendor0080VUBlock

# `Vendor0080VUBlock` Constructor

## Overview

The `Vendor0080VUBlock` constructor initializes a `Vendor0080VUBlock` instance from a raw `Uic9183Block`. It validates the input block to ensure it contains at least the minimal vendor‐specific header (`Vendor0080VUCommonData`). If the input block is null or too small, the newly created `Vendor0080VUBlock` remains in a default (null/invalid) state; otherwise, it copies the block’s content for further parsing and interpretation of Vendor 0x0080 data.

---

## Syntax

```cpp
explicit Vendor0080VUBlock(const Uic9183Block &block);
```

---

## Parameters

| Name   | Type                   | Description                                                                                           |
| ------ | ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `block`| `const Uic9183Block &`  | A reference to an existing UIC 918.3 block from which Vendor 0x0080 VU (Vendor‐Specific Unit) data will be extracted and parsed. |

---

## Returns

This is a constructor; it does **not** return a value. Instead, it initializes the newly created `Vendor0080VUBlock` object.

---

## Errors & Exceptions

- **No exceptions thrown**: The constructor uses an early exit on invalid input rather than throwing.
- **Invalid/Null State**:  
  - If `block.isNull()` returns `true` **or**
  - If `block.contentSize() < sizeof(Vendor0080VUCommonData)`

  then the constructor returns immediately. The internal state (`m_block`) remains uninitialized or null, marking this `Vendor0080VUBlock` instance as invalid.

---

## Examples

### Example 1: Constructing a Valid Vendor0080VUBlock

```cpp
#include "Uic9183Block.h"
#include "Vendor0080VUBlock.h"

// Assume loadRawBlock() reads raw frame data from hardware or file
Uic9183Block rawBlock = loadRawBlock();
if (!rawBlock.isNull()) {
    Vendor0080VUBlock vuBlock(rawBlock);
    if (!vuBlock.isNull()) {
        // Now safe to parse vendor-specific fields
        auto header = vuBlock.commonData();
        std::cout << "Vendor 0x0080 VU header version: "
                  << static_cast<int>(header.version) << std::endl;
    } else {
        std::cerr << "Block too small or invalid for Vendor 0x0080 format.\n";
    }
}
```

### Example 2: Handling an Invalid or Truncated Block

```cpp
#include "Uic9183Block.h"
#include "Vendor0080VUBlock.h"

Uic9183Block tinyBlock;       // Default-construction yields a null block
Vendor0080VUBlock vuBlock(tinyBlock);

if (vuBlock.isNull()) {
    // Correctly identifies that no valid Vendor0080 VU data can be parsed
    std::cerr << "Error: Cannot create Vendor0080VUBlock from an empty block.\n";
}

// Or if block is truncated:
Uic9183Block truncatedBlock = getTruncatedBlock(); 
Vendor0080VUBlock vuBlock2(truncatedBlock);
if (vuBlock2.isNull()) {
    std::cerr << "Error: Truncated block too small to hold Vendor0080VUCommonData.\n";
}
```

---

## Notes

- **Minimal Size Check**  
  The constructor verifies that the incoming `Uic9183Block` contains at least `sizeof(Vendor0080VUCommonData)` bytes to ensure the common vendor header is present.
- **Null-State Semantics**  
  After an invalid construct (early return), calls to accessors such as `isNull()` or `commonData()` should reflect the invalid state. Ensure client code checks `isNull()` before further parsing.
- **Ownership & Copying**  
  `Vendor0080VUBlock` performs a shallow copy of the underlying `Uic9183Block`. If deep modifications or lifetime guarantees are required, manage the original block’s lifetime accordingly.
- **Extensibility**  
  Future vendor-specific fields and parsing logic should be appended after validating the common header. Always guard against buffer overruns by re-checking the block’s size before each read.

---

*End of `Vendor0080VUBlock` Constructor Documentation.*

# isValid

```markdown
# `Vendor0080VUBlock::isValid`

---

## Overview

`Vendor0080VUBlock::isValid` is a simple query method that indicates whether the internal VU (Vendor0080) metadata block has been properly initialized (i.e., is non‑null). This check helps you determine if it is safe to proceed with operations that depend on the presence of a valid block.

```cpp
bool Vendor0080VUBlock::isValid() const
{
    return !m_block.isNull();
}
```

---

## Signature

```cpp
bool isValid() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | No parameters. |

---

## Returns

| Return Type | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| `bool`      | - `true` if the internal block (`m_block`) is _not_ null (i.e., valid).<br>- `false` if the internal block is null (i.e., invalid or uninitialized). |

---

## Exceptions / Errors

This function does **not** throw any exceptions and does not produce any error codes. It is a no‑throw, constant‑time check.

---

## Examples

### Example 1: Checking a default-constructed block

```cpp
#include <iostream>
#include "Vendor0080VUBlock.h"

int main()
{
    Vendor0080VUBlock vuBlock;  // Default constructor → m_block is null
    if (!vuBlock.isValid()) {
        std::cerr << "Error: VU block is not initialized.\n";
    }
    return 0;
}
```

### Example 2: Verifying after loading from a device

```cpp
#include <iostream>
#include "Vendor0080VUBlock.h"
#include "Vendor0080Block.h"  // Hypothetical class for raw block data

int main()
{
    // Suppose readVUBlock() returns an object that may be null
    Vendor0080Block rawBlock = device.readVUBlock();
    Vendor0080VUBlock vuBlock(rawBlock);

    if (vuBlock.isValid()) {
        std::cout << "VU block loaded successfully.\n";
        // Proceed to parse or manipulate vuBlock...
    }
    else {
        std::cerr << "Failed to load VU block from device.\n";
    }
    return 0;
}
```

---

## Notes

- **Const-Correctness**: The method is declared `const`, ensuring that it does not modify the state of the object.
- **Thread Safety**: Assuming `m_block.isNull()` itself is thread-safe, invoking `isValid()` is safe from multiple threads.
- **Underlying Implementation**:  
  - `m_block` is typically a smart pointer or handle (for example, a `QSharedPointer` or similar) with an `isNull()` method.
  - The check `!m_block.isNull()` is a low‑overhead, constant‑time operation.
- **Usage Guidance**:  
  - Always call `isValid()` before accessing or dereferencing `m_block`.  
  - Avoid undefined behavior by ensuring the block is valid prior to further operations.

---
```

# commonData

# `Vendor0080VUBlock::commonData`

```cpp
const Vendor0080VUCommonData* Vendor0080VUBlock::commonData() const;
```

---

## Overview

The `commonData()` member function provides read‑only access to a `Vendor0080VUCommonData` structure that is stored internally within the `Vendor0080VUBlock` object’s data block. If the underlying data block is null (i.e., contains no data), this function returns `nullptr`. Otherwise, it safely reinterprets the raw block content as a pointer to `Vendor0080VUCommonData`.

---

## Parameters

This method does not accept any input parameters. It operates on the private member `m_block` of the `Vendor0080VUBlock` instance.

| Name    | Type     | Description                                    |
|:--------|:---------|:-----------------------------------------------|
| *(none)*| —        | —                                              |

---

## Returns

| Return Type                             | Description                                                                                   |
|:----------------------------------------|:----------------------------------------------------------------------------------------------|
| `const Vendor0080VUCommonData*`         | Pointer to the `Vendor0080VUCommonData` structure within the block if available; otherwise `nullptr`. |

---

## Exceptions / Error Handling

- **No exceptions** are thrown by this method.
- If the caller dereferences the returned pointer when the underlying block is too small or improperly aligned for `Vendor0080VUCommonData`, the behavior is undefined. It is the caller’s responsibility to ensure that the block’s content size and alignment match the layout expectations of `Vendor0080VUCommonData`.

---

## Examples

### Example 1: Basic null‑check and field access

```cpp
Vendor0080VUBlock block = ...; // assume block is initialized elsewhere
if (const Vendor0080VUCommonData* data = block.commonData()) {
    // Safely access fields of Vendor0080VUCommonData
    std::cout << "Version: " << data->version << "\n";
    std::cout << "Timestamp: " << data->timestamp << "\n";
} else {
    std::cout << "No common VU data is present in this block.\n";
}
```

### Example 2: Wrapping in a utility function

```cpp
#include <optional>

std::optional<Vendor0080VUCommonData> extractCommonData(const Vendor0080VUBlock& block) {
    const Vendor0080VUCommonData* ptr = block.commonData();
    if (!ptr) {
        return std::nullopt;
    }
    // Copy the data into the optional
    return *ptr;
}

// Usage
auto commonOpt = extractCommonData(myBlock);
if (commonOpt) {
    // Work with a stack-allocated copy
    Vendor0080VUCommonData cpy = *commonOpt;
    // ...
}
```

---

## Notes

- **Const-correctness**: The method is marked `const`, guaranteeing that it does not modify the internal state of the `Vendor0080VUBlock` object.
- **Binary compatibility**: Since the function uses `reinterpret_cast`, the in-memory layout (alignment, padding, endianness) of `Vendor0080VUCommonData` **must** match the raw bytes stored in `m_block`. Any mismatch can lead to undefined behavior.
- **Lifetime**: The returned pointer is only valid as long as the `Vendor0080VUBlock` instance (and its internal buffer) remains alive and unmodified. Do **not** store or dereference the pointer after the block is destroyed or reallocated.
- **Performance**: This accessor is very lightweight (no heap allocation or data copying) but trades off safety. Ensure higher‑level checks (size, format) have been performed before calling this method.
- **Size check**: If your application cannot guarantee the exact size and layout of `Vendor0080VUCommonData`, consider adding an explicit size check on `m_block.contentSize()` (or equivalent) before calling `commonData()`.

# ticketData

## `ticketData`

### Overview
Retrieves a pointer to the `Vendor0080VUTicketData` instance stored inside the `Vendor0080VUBlock` at a given zero-based index. The block layout begins with a `Vendor0080VUCommonData` header, followed by a sequence of ticket entries. Each ticket entry can include a variable-sized validity area, which the function accounts for by advancing the offset accordingly before returning the requested ticket.

### Parameters

| Name   | Type | Description |
|--------|------|-------------|
| `index` | `int` | Zero-based index specifying which ticket entry to retrieve from the block. |

### Returns
- **Type:** `const Vendor0080VUTicketData*`
- **Description:** Pointer to the `Vendor0080VUTicketData` located at the specified index within the block. Caller must ensure the index is within bounds and that the block remains valid for the lifetime of the returned pointer.

### Exceptions / Errors
- **Implicit Assumptions:** The function does not perform bounds checking. Passing an invalid index (e.g., negative or greater than available tickets) or a corrupted `Vendor0080VUBlock` will result in undefined behavior (likely memory corruption or an invalid pointer).
- **Safety Note:** Ensure that `m_block.content()` points to valid, fully populated data and that the block isn’t modified or destroyed while the pointer is in use.

### Examples

#### Example 1: Access the first ticket in a block
```cpp
const Vendor0080VUBlock block = ...; // previously populated block
const Vendor0080VUTicketData* firstTicket = block.ticketData(0);
if (firstTicket != nullptr) {
    processTicket(firstTicket);
}
```
This example fetches the first ticket within a populated block and hands it to a processing function. It assumes the block is guaranteed to contain at least one ticket.

#### Example 2: Iterating over all tickets in a block
```cpp
const Vendor0080VUBlock block = ...;
int ticketIndex = 0;
while (ticketIndex < block.numberOfTickets()) {
    const Vendor0080VUTicketData* ticket = block.ticketData(ticketIndex);
    handleTicketValidity(ticket);
    ++ticketIndex;
}
```
Assuming `numberOfTickets()` returns the count of tickets stored in the block, this loop iterates over every ticket by repeatedly calling `ticketData` and handling each entry.

### Notes
- The function assumes that each ticket’s entry size equals `sizeof(Vendor0080VUTicketData)` plus the size of the validity area (`ticket->validityAreaDataSize`) minus the base size `sizeof(VdvTicketValidityAreaData)`. This supports variable-sized validity areas while still navigating the linear memory layout.
- Because it uses `reinterpret_cast` on raw block content, callers must ensure strict memory layout compatibility—this function is tightly coupled to the block’s binary format.
- There is no internal validation of `index` bounds, so it is the caller’s responsibility to validate indexes before invoking the function.
- The returned pointer references the block’s internal storage; modifying or releasing the block invalidates the pointer.