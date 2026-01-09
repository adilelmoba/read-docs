# Vendor1154UTSubBlock

# `Vendor1154UTSubBlock` Class Constructor

---

## Overview

The `Vendor1154UTSubBlock` class represents a vendor-specific User Table (UT) sub-block identified by vendor ID **1154** in a communication protocol or data interchange format. This default constructor initializes an instance of `Vendor1154UTSubBlock` with all member variables set to their respective default states. Use this constructor when you need a blank or placeholder sub-block that can later be populated or transmitted as part of a larger message structure.

---

## Syntax

```cpp
Vendor1154UTSubBlock::Vendor1154UTSubBlock() = default;
```

---

## Parameters

This constructor does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| n/a       | n/a  | n/a         |

---

## Returns

This constructor does **not** return a value. It initializes a new instance of `Vendor1154UTSubBlock`.

---

## Exceptions / Error Handling

This default constructor is `noexcept` by design (i.e., it will not throw any exceptions). There are no error conditions to handle during construction since all members are initialized to their default states.

---

## Usage Examples

Below are two practical examples demonstrating how to instantiate and use the `Vendor1154UTSubBlock` in typical scenarios.

### Example 1: Simple Default Construction

```cpp
#include "Vendor1154UTSubBlock.h"

int main() {
    // Create an empty Vendor1154 UT sub-block
    Vendor1154UTSubBlock subBlock;

    // The subBlock can now be populated or appended to a message
    // For example:
    // subBlock.setFieldX(42);
    // sendSubBlock(subBlock);

    return 0;
}
```

---

### Example 2: Inserting into a Collection of Sub-Blocks

```cpp
#include <vector>
#include "Vendor1154UTSubBlock.h"
#include "ProtocolMessage.h"

int main() {
    // Prepare a protocol message that can carry multiple sub-blocks
    ProtocolMessage message;

    // Default-construct several Vendor1154 UT sub-blocks
    std::vector<Vendor1154UTSubBlock> subBlocks;
    subBlocks.emplace_back();
    subBlocks.emplace_back();

    // Optionally modify each sub-block before embedding
    // subBlocks[0].setCoordinateSystem("ENU");
    // subBlocks[1].setPrecision(0.01);

    // Attach all sub-blocks to the message
    for (auto &block : subBlocks) {
        message.addSubBlock(block);
    }

    // Transmit the assembled message
    // message.send();

    return 0;
}
```

---

## Notes

- **Default Implementation**: The constructor is explicitly defaulted, ensuring that all member variables are initialized using their own default constructors or built‑in default values.
- **Rule of Zero**: By using `= default`, the class adheres to the “Rule of Zero,” leveraging compiler‑generated special member functions for trivial construction, destruction, copying, and moving.
- **Extensibility**: Future expansions of the `Vendor1154UTSubBlock` class (e.g., additional fields or nested sub‑structures) will automatically benefit from this defaulted constructor unless custom behavior is required.
- **Thread Safety**: As this is a simple value-type with default initialization, constructing it is thread-safe and does not involve any global or static state.
- **Performance**: The lack of dynamic allocations or custom logic in the default constructor makes its invocation extremely efficient.

---

*Document version: 1.0 · Generated on ⟨DATE⟩*

# Vendor1154UTSubBlock

```markdown
# `Vendor1154UTSubBlock`

## Overview
`Vendor1154UTSubBlock` is a lightweight wrapper that represents a vendor-specific sub-block located within a larger `Uic9183Block`. Its constructor validates that the requested sub-block is present and entirely contained within the parent block before retaining a reference to it. If the provided block is null or lacks the required size (including the fixed `SubBlockHeaderSize`), the constructor logs a warning and leaves the object in an uninitialized state.

## Parameters

| Name      | Type                  | Description |
|-----------|-----------------------|-------------|
| `block`   | `const Uic9183Block &` | The parent block containing one or more sub-blocks. The constructor inspects this block to determine whether the requested `1154UT` sub-block is available at `offset`. |
| `offset`  | `int`                 | Byte offset within `block` at which the `1154UT` sub-block is expected to start. This offset is used to validate size bounds before the sub-block is accepted. |

## Returns
This is a constructor; it does not return a value. On success, the newly constructed object holds a reference to the validated sub-block. On failure, it leaves the underlying `m_block` empty, indicating an invalid sub-block.

## Exceptions / Errors
- **No exceptions are thrown** by this constructor. Instead, it performs validation and logs warnings via `qCWarning(Log)` when:
  - The provided `block` is null.
  - The block is too small to contain the required sub-block header at `offset`.
  - The requested sub-block (based on `offset + size()`) extends beyond the end of `block`.

## Examples

### Example 1: Validating and accessing a sub-block
```cpp
#include "Vendor1154UTSubBlock.h"
#include "Uic9183Block.h"

// Assume loadUicBlock() returns a parsed Uic9183Block.
Uic9183Block uicBlock = loadUicBlock();
int subBlockOffset = 128;

Vendor1154UTSubBlock vendorSubBlock(uicBlock, subBlockOffset);
if (!vendorSubBlock.isValid()) {
    qWarning() << "Unable to process 1154UT sub-block";
    return;
}

// Safely use vendorSubBlock knowing it fits within the parent block.
```

### Example 2: Early exit when block is too small
```cpp
Uic9183Block smallBlock = loadSmallBlock();
int offset = 64;

Vendor1154UTSubBlock vendorSubBlock(smallBlock, offset);
// The constructor logs a warning: "1154UT sub-block too small"
if (!vendorSubBlock.isValid()) {
    // Avoid accessing m_block since the constructor refused to retain it.
    return;
}
```

## Notes
- `SubBlockHeaderSize` denotes the constant size of the sub-block header expected by this constructor. The constructor ensures the block contains at least this much data starting at `offset`.
- The actual span of the sub-block is determined by `size()`, which depends on the parsed header. If `offset + size()` exceeds the parent block’s `contentSize()`, the constructor logs a warning and invalidates `m_block`.
- The constructor intentionally does not throw; it relies on logging and an internal empty state to signal failure.
- Since `Uic9183Block::contentSize()` returns the byte size, any conversion to bit-level measurements (e.g., via `BitVectorView::size()`) should happen outside this constructor.
- Callers should use `isValid()` (or equivalent) after construction to confirm that the sub-block was accepted.
```

# isNull

```markdown
# `Vendor1154UTSubBlock::isNull` Method Documentation

---

## Overview

The `isNull` method checks whether the `Vendor1154UTSubBlock` instance represents a “null” (empty or uninitialized) sub‐block. Internally, it delegates this check to the underlying data block (`m_block`). This is a constant‐time inquiry that does not modify the object's state.

---

## Signature

```cpp
bool isNull() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| `bool`      | Returns `true` if the underlying block (`m_block`) is null (i.e., has no data), otherwise returns `false`. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw exceptions. It simply forwards the call to `m_block.isNull()`.

---

## Examples

Below are two practical usage scenarios illustrating how to use `isNull()` in client code.

### Example 1: Checking a Default-Constructed SubBlock

```cpp
#include "Vendor1154UTSubBlock.h"
#include <iostream>

int main() {
    // Create a default-constructed sub-block — it should be null by default
    Vendor1154UTSubBlock subBlock;

    if (subBlock.isNull()) {
        std::cout << "Sub-block is null (no data present)." << std::endl;
    } else {
        std::cout << "Sub-block contains valid data." << std::endl;
    }

    return 0;
}
```

### Example 2: Validating Parsed Data

```cpp
#include "Vendor1154UTSubBlock.h"
#include "BinaryParser.h"
#include <stdexcept>

void processSubBlock(const Vendor1154UTSubBlock& subBlock) {
    if (subBlock.isNull()) {
        throw std::runtime_error("Cannot process an empty sub-block.");
    }
    // Proceed with processing the valid sub-block...
}

int main() {
    // Suppose loadRawData() returns a vector<uint8_t> of raw data from a file or network
    std::vector<uint8_t> rawData = loadRawData();

    // Parse raw data into a Vendor1154UTSubBlock
    Vendor1154UTSubBlock subBlock = BinaryParser::parseVendor1154(rawData);

    try {
        processSubBlock(subBlock);
        std::cout << "Sub-block processed successfully." << std::endl;
    } catch (const std::exception& ex) {
        std::cerr << "Error: " << ex.what() << std::endl;
    }

    return 0;
}
```

---

## Notes

- **Implementation Detail**:  
  The method simply calls `m_block.isNull()`. No additional logic or state changes occur.

- **Complexity**:  
  Constant time, **O(1)**.

- **Thread Safety**:  
  Since `isNull()` is a `const` method and does not modify any shared state, it is thread-safe provided that no other thread mutates the same `Vendor1154UTSubBlock` instance concurrently.

- **Design Consideration**:  
  Wrapping the null check in `Vendor1154UTSubBlock` provides a clear, expressive API for callers, hiding the internal data‐block implementation details (`m_block`).

---
```markdown
```

Feel free to integrate this documentation into your project’s reference manual or generate API docs with your chosen documentation toolchain.

# size

```markdown
# `Vendor1154UTSubBlock::size`

## Overview
`Vendor1154UTSubBlock::size()` reports the total size (in bits) occupied by a vendor-specific sub-block, including both its payload and the fixed sub-block header. This method is a simple wrapper that adds the constant `SubBlockHeaderSize` to the meaningful payload size provided by `contentSize()` (inherited from the `Uic9183Block` hierarchy). It provides callers with the full bit-length of the sub-block as transmitted or stored.

## Parameters
This method does **not** take any parameters.

## Returns
| Type | Description |
|------|-------------|
| `int` | Total bit size of the sub-block, including header and payload. Because `contentSize()` already clamps at zero and returns a non-negative value, the result is guaranteed to be at least `SubBlockHeaderSize` and reflects the full sub-block length in bits. |

## Exceptions / Errors
- This function does **not** throw. It simply performs an addition of two integers and returns the result.
- As with `contentSize()`, if the internal `BitVectorView::size()` were to exceed `INT_MAX - SubBlockHeaderSize`, there is a theoretical risk of overflow, but practical limits on block sizes normally prevent this.

## Examples

### Example 1: Computing the serialized size for buffer allocation
```cpp
Vendor1154UTSubBlock subblock(/* ... initialize with payload ... */);

// Determine how many bits need to be written to the output buffer,
 // including the header overhead.
int totalBits = subblock.size();
std::cout << "Total sub-block bits: " << totalBits << '\n';
```

### Example 2: Validating received block lengths
```cpp
Vendor1154UTSubBlock received(/* ... parsed from stream ... */);

// Ensure the received block matches the expected length derived from the payload.
if (received.size() != expectedSizeInBits) {
    // Handle corrupted or truncated block
    throw std::runtime_error("Vendor1154UTSubBlock size mismatch");
}
```

## Notes
- `SubBlockHeaderSize` is a compile-time constant defined elsewhere in the class hierarchy, representing the fixed header portion of each vendor sub-block.
- Because the payload size may already be clamped to zero, `size()` always returns a value that is ≥ `SubBlockHeaderSize`.
- Complexity: **O(1)** — only a single addition operation is performed.
- Thread Safety: The method is `const` and does not mutate state. However, unsynchronized concurrent modifications to the underlying block data (affecting `contentSize()`) can still lead to race conditions when calling `size()`.
- The method relies on `Uic9183Block::contentSize()`, so any future changes to how payload size is computed will directly affect the result of `size()`.
```

# nextBlock

# `Vendor1154UTSubBlock::nextBlock`

## Overview
`Vendor1154UTSubBlock::nextBlock` advances to the subsequent Vendor 1154 User Table (UT) sub-block within the same parent block. If the current sub-block is not the final segment (i.e., there remains unconsumed content beyond the current offset plus its size), the function constructs and returns a new `Vendor1154UTSubBlock` representing the following sub-block. When invoked on the final sub-block, it returns a default-initialized (empty) `Vendor1154UTSubBlock`, signaling that no further blocks exist.

## Parameters
This method does **not** accept any parameters.

## Returns
| Type | Description |
|------|-------------|
| `Vendor1154UTSubBlock` | The next consecutive sub-block in the containing block if one exists; otherwise, a default-constructed, empty `Vendor1154UTSubBlock` that evaluates to “no block”. |

## Exceptions / Error Handling
This method does not throw exceptions. It simply checks the current offset against the parent block’s content size and either creates the next sub-block or returns an empty object. No dynamic allocations or failure modes are involved.

## Examples

### Example 1: Iterating through sub-blocks
```cpp
#include "Vendor1154UTSubBlock.h"
#include <vector>
#include <iostream>

void printAllSubBlocks(const Vendor1154UTSubBlock &start) {
    Vendor1154UTSubBlock current = start;

    while (current) { // assume Vendor1154UTSubBlock has a bool conversion indicating validity
        std::cout << "Processing a sub-block at offset " << current.offset() << "\n";
        // Process the sub-block ...

        current = current.nextBlock();
    }
}
```
This example demonstrates sequential traversal through all Vendor 1154 UT sub-blocks relative to a given starting sub-block until no more blocks remain.

### Example 2: Collecting trailing sub-blocks
```cpp
#include "Vendor1154UTSubBlock.h"
#include <vector>

std::vector<Vendor1154UTSubBlock> collectTrailingSubBlocks(const Vendor1154UTSubBlock &first) {
    std::vector<Vendor1154UTSubBlock> blocks;
    Vendor1154UTSubBlock current = first;

    while (current) {
        blocks.push_back(current);
        current = current.nextBlock();
    }
    return blocks;
}
```
Here, `nextBlock()` is used to capture the current block and all successors into a container, which can later be inspected, modified, or appended to another message.

## Notes
- **Offset handling**: The method computes the next sub-block’s offset as `m_offset + size()`, relying on the current sub-block’s length to find the immediate successor within `m_block`.
- **End-of-block detection**: Before instantiating the next sub-block, it verifies that the computed offset does not exceed the total content size of the containing block (`m_block.contentSize()`). If it does, the function returns a default (empty) `Vendor1154UTSubBlock` to signal termination.
- **Copy semantics**: The returned `Vendor1154UTSubBlock` shares the same parent block reference, ensuring it views the same underlying data but at a different offset.
- **Usage assumption**: This method assumes the current instance represents a valid sub-block; calling it on an empty/default block will simply return another empty block.
- **Performance**: The function performs only arithmetic checks and constructs a new sub-block when necessary, making it lightweight and suitable for tight loops when iterating through block sequences.

# contentSize

```markdown
## `Vendor1154UTSubBlock::contentSize`

### Overview
`contentSize` reports the payload length of this sub-block as defined by the UIC 9183 specification. It first checks whether the sub-block wrapper is non-null, and if valid, it reads the ASCII‑encoded length field embedded within the block’s raw data buffer. This makes it easy to determine how many bytes the payload consumes without parsing the entire block.

### Parameters
This method takes **no explicit parameters**. It operates on the internal state (`m_block`, `m_offset`, etc.) of the `Vendor1154UTSubBlock` instance.

### Returns
| Return Type | Description |
|-------------|-------------|
| `int` | The number of bytes declared in the sub-block’s length field. Returns `0` if the sub-block is null (i.e., not initialized or empty). |

### Exceptions / Errors
- **None.**  
  The implementation merely performs pointer/state checks and a deterministic read of ASCII-encoded digits. It does not throw exceptions and assumes the caller has ensured the underlying block has a sufficient size.

### Examples

#### Example 1: Guarding against null sub-blocks before processing
```cpp
void processSubBlock(const Vendor1154UTSubBlock& subBlock) {
    int size = subBlock.contentSize();
    if (size == 0 && subBlock.isNull()) {
        std::cout << "Sub-block is empty. Skipping." << std::endl;
        return;
    }
    std::cout << "Payload length: " << size << " bytes" << std::endl;
    // Further processing of the payload here...
}
```

#### Example 2: Validating message structure before parsing
```cpp
void parseVendorBlock(const Vendor1154UTSubBlock& subBlock) {
    int declaredSize = subBlock.contentSize();
    const auto* data = subBlock.block().content();
    const int available = subBlock.block().size() - subBlock.offset();
    
    if (declaredSize > available) {
        throw std::runtime_error("Declared content size exceeds available buffer.");
    }
    // Safely parse the content knowing it fits
    parseContent(data + subBlock.offset(), declaredSize);
}
```

### Notes
- The method is `const` and reads the sub-block’s content length without modifying the object.
- `Uic9183Utils::readAsciiEncodedNumber` interprets the length field located at `m_offset + SubBlockLengthOffset` with `SubBlockLengthSize` digits; ensure these constants match the format you expect.
- The method gracefully handles uninitialized sub-blocks by returning `0` when `isNull()` is `true`, preventing accidental dereferencing of invalid data.
- Because the length is ASCII‑encoded, the function assumes the buffer contains ASCII digits; malformed data may result in undefined behavior depending on `Uic9183Utils` implementation.
```

# id

```markdown
# `Vendor1154UTSubBlock::id`

## Overview
The `id` method provides read-only access to the UTF-encoded identifier associated with this sub-block. It resolves the identifier’s location within the underlying data buffer by using the offset of the sub-block type, returning a pointer to the beginning of the identifier string when the sub-block contains valid data. This function is designed for fast access in low-level parsing or serialization workflows where you need to inspect or compare vendor-specific identifiers embedded in a binary block.

## Parameters
This method does **not** accept any explicit parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

> **Note:** Being a non-static `const` member function, it implicitly operates on the current instance (`this`) of `Vendor1154UTSubBlock`.

## Returns
| Return Type | Description |
|-------------|-------------|
| `const char*` | Returns a pointer to the UTF identifier within the block’s internal content buffer. If the sub-block is null (i.e., does not reference valid data), the function returns `nullptr`. |

## Exceptions / Errors
- **No exceptions thrown.**  
  The function performs simple pointer arithmetic and a null check, so it does not throw or propagate exceptions.
- **Null safety:**  
  The method guards against invalid access by verifying `isNull()` before dereferencing the buffer. If `isNull()` returns `true`, the function safely returns `nullptr`.

## Examples

### Example 1: Checking and printing the identifier
```cpp
void printSubBlockId(const Vendor1154UTSubBlock& subBlock) {
    const char* identifier = subBlock.id();
    if (identifier == nullptr) {
        std::cout << "Sub-block is empty or invalid." << std::endl;
    } else {
        std::cout << "Sub-block ID: " << identifier << std::endl;
    }
}
```

### Example 2: Comparing identifiers without copying
```cpp
bool hasMatchingId(const Vendor1154UTSubBlock& left, const char* expectedId) {
    const char* leftId = left.id();
    if (leftId == nullptr || expectedId == nullptr) {
        return false;
    }
    return std::strcmp(leftId, expectedId) == 0;
}
```

## Notes
- **Null check strategy:**  
  The method first calls `isNull()`, ensuring it does not attempt to access the internal buffer when the sub-block is uninitialized or invalid.
- **Pointer arithmetic:**  
  When valid, the pointer returned is computed by taking the base address of the block content (`m_block.content()`), advancing by the block’s offset (`m_offset`), and then adding `SubBlockTypeOffset`. This ensures the pointer is always positioned at the start of the identifier data.
- **Lifetime guarantees:**  
  The returned pointer remains valid only as long as the underlying `m_block` buffer is not destroyed or reallocated. Callers must not store this pointer beyond the lifetime of the enclosing block.
- **Read-only access:**  
  Because `id()` returns a `const char*`, the caller should treat the identifier string as immutable unless they know the underlying buffer is writable.

*End of documentation for `Vendor1154UTSubBlock::id`*
```

# content

```markdown
## `Vendor1154UTSubBlock::content`

### Overview
`content()` provides direct, read-only access to the payload of a `Vendor1154UTSubBlock`. After ensuring the block instance is valid (i.e., not null), it returns a pointer to the first byte of the actual sub-block data, skipping over the internal header metadata (`SubBlockHeaderSize`). This function is typically used when parsing, copying, or validating the compressed/structured data contained within a sub-block.

### Parameters
This method does **not** accept any parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| — | — | — |

> Note: It implicitly operates on the `this` pointer of the instance.

### Returns
| Return Type | Description |
| ----------- | ----------- |
| `const char*` | Pointer to the start of the sub-block payload. Returns `nullptr` if the sub-block is null (i.e., `isNull()` returns `true`). |

### Exceptions / Errors
This function does **not** throw exceptions.

- No error handling is required beyond verifying that the instance is not null.
- By design, it returns `nullptr` when the sub-block is invalid, so callers should check for null before dereferencing the returned pointer.

### Examples

#### Example 1: Safely reading a sub-block payload size
```cpp
const Vendor1154UTSubBlock& subBlock = message.subBlocks().at(0);
if (subBlock.isNull()) {
    std::cerr << "Sub-block is invalid." << std::endl;
    return;
}

const char* payload = subBlock.content();
size_t payloadSize = subBlock.size() - SubBlockHeaderSize;
processPayload(payload, payloadSize);
```
In this example, the caller ensures the sub-block is valid before accessing `content()`. It also demonstrates how to compute the payload size relative to the overall block size.

#### Example 2: Copying the payload into a buffer
```cpp
const Vendor1154UTSubBlock subBlock = readSubBlockFromStream(stream);
const char* data = subBlock.content();

if (data) {
    std::vector<char> buffer(DataBufferSize);
    std::memcpy(buffer.data(), data, std::min(buffer.size(), subBlock.payloadLength()));
    // Continue processing buffer...
} else {
    std::cerr << "Failed to retrieve content: sub-block is null." << std::endl;
}
```
Here, the content pointer is used to copy sub-block data into a local buffer after confirming it is not null.

### Notes
- This method assumes the caller has already validated that the sub-block instance is non-null via `isNull()`.
- `SubBlockHeaderSize` is a compile-time constant representing the byte size of the sub-block header. The returned pointer skips this header, so it points directly at the payload.
- The returned pointer is **read-only** (`const char*`). Modification of the underlying data is not permitted through this interface.
- Because the function returns a raw pointer into `m_block`, its lifetime is tied to the lifetime of the parent block. Ensure the parent block remains valid while using the pointer to avoid dangling references.
- This is a lightweight, constant-time operation; it simply returns an offset into the inner storage.

```

# toString

# `Vendor1154UTSubBlock::toString`

## Overview
`toString()` provides a convenient way to obtain the textual payload of a `Vendor1154UTSubBlock` as a `QString`. It guards against empty or uninitialized blocks by first checking `isNull()`. If the block contains valid data, it interprets the binary content as UTF‑8 text using the raw pointer and size provided by `content()` and `contentSize()`. This makes it simple to render or log user-defined sub-block data without manually managing memory buffers.

## Parameters
This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

*Note:* It is an instance method, so it implicitly operates on the current `Vendor1154UTSubBlock` object.

## Returns
| Return Type | Description |
|:-----------:|:-----------|
| `QString`   | The UTF‑8 decoded string representation of the block’s content. Returns an empty string (`QString{}`) if the block is null or empty. |

## Exceptions / Errors
- **No exceptions thrown.** The implementation performs only pointer checks and UTF‑8 decoding via `QString::fromUtf8`.
- If `isNull()` returns `true`, the method short-circuits and returns an empty `QString`, avoiding any dereferencing of invalid data.
- If the content is not valid UTF‑8, `QString::fromUtf8` replaces invalid sequences with the Unicode replacement character (`U+FFFD`), as per Qt’s standard behavior.

## Examples

### Example 1: Logging a parsed sub-block
```cpp
void logVendorBlock(const Vendor1154UTSubBlock& block) {
    QString text = block.toString();
    if (text.isEmpty()) {
        qDebug() << "Vendor block is empty or invalid.";
    } else {
        qDebug() << "Vendor block payload:" << text;
    }
}
```

### Example 2: Displaying in a UI label
```cpp
void updateLabel(const Vendor1154UTSubBlock& block, QLabel* label) {
    label->setText(block.toString());
    // If the block is null, label is set to an empty string automatically.
}
```

## Notes
- **Null guard:** The method uses `isNull()` to determine whether the block wraps valid data. If the block is null, it returns an empty string immediately.
- **UTF-8 decoding:** The raw block contents are fetched via `content()` (const char pointer) and `contentSize()` (length in bytes) and passed to `QString::fromUtf8`, ensuring proper multibyte decoding.
- **Const correctness:** Marked as `const`, so calling `toString()` does not mutate the sub-block’s state.
- **Performance:** The method performs at most one memory copy when constructing the `QString`. Calling `contentSize()` is typically an O(1) operation, so `toString()` is lightweight and safe for frequent use.
- **Invalid encoding:** If the underlying data contains invalid UTF-8 sequences, Qt’s decoder safely replaces them, preventing crashes or undefined behavior.

# Vendor1154UTBlock

# `Vendor1154UTBlock` Constructor Documentation

## Overview

The `Vendor1154UTBlock` class is a thin, value‐type wrapper around a generic UIC 9183 data block (`Uic9183Block`). It is specifically designed to encapsulate and interpret vendor-defined “1154 UT” (Universal Transaction) frames as specified by the UIC 9183 standard. By constructing a `Vendor1154UTBlock` from an existing `Uic9183Block`, you gain access to vendor‑specific parsing, validation, and execution routines for UT transaction frames.

---

## Constructor Signature

```cpp
Vendor1154UTBlock::Vendor1154UTBlock(const Uic9183Block &block);
```

---

## Parameters

| Parameter | Type                   | Description                                                                                                              |
|:---------:|:----------------------:|:-------------------------------------------------------------------------------------------------------------------------|
| `block`   | `const Uic9183Block&`  | Reference to a pre‑populated UIC 9183 raw data block. The underlying data must conform to the vendor‑specific “1154 UT” frame format. |

---

## Return Value

This is a constructor; it does not return a value.

---

## Exceptions

- **`std::bad_alloc`**  
  Thrown if an internal memory allocation fails while copying the contents of `block`.  
- **No other exceptions** are emitted by this constructor.

---

## Examples

### Example 1: Basic Construction and Validation

```cpp
#include "Uic9183Block.h"
#include "Vendor1154UTBlock.h"

// Raw bytes following the UIC 9183 vendor-1154 UT specification
std::vector<uint8_t> rawVendorData = { 0x01, 0xA4, 0x7E, /* ... */ };

Uic9183Block genericBlock(rawVendorData);
Vendor1154UTBlock utBlock(genericBlock);

if (utBlock.isValid()) {
    auto cmdCode = utBlock.getCommandCode();
    std::cout << "Vendor 1154 UT command code: " << int(cmdCode) << "\n";
} else {
    std::cerr << "Invalid Vendor1154 UT Block\n";
}
```

### Example 2: Integrating into a Processing Pipeline

```cpp
#include <iostream>
#include "Uic9183Block.h"
#include "Vendor1154UTBlock.h"

// Hypothetical function that fetches the next raw UIC 9183 block from hardware
extern Uic9183Block fetchNextRawBlock();

void processUicFrame(const Uic9183Block &rawBlock) {
    Vendor1154UTBlock vendorBlock(rawBlock);

    if (!vendorBlock.isValid()) {
        std::cerr << "[Error] Received malformed 1154 UT frame\n";
        return;
    }

    // Execute the transaction defined by the UT block
    vendorBlock.executeTransaction();
}

int main() {
    Uic9183Block next = fetchNextRawBlock();
    processUicFrame(next);
    return 0;
}
```

---

## Notes

1. **No Semantic Validation in Constructor**  
   The constructor’s sole responsibility is to copy the raw block (`m_block = block`). Callers **must** invoke `isValid()` or related checks before using vendor‑specific accessors.
2. **Lifetime Guarantee**  
   Since the constructor performs a copy of the provided `Uic9183Block`, the source `block` instance must remain valid only until construction completes.
3. **Lightweight Wrapper**  
   `Vendor1154UTBlock` is non‑polymorphic (no virtual methods). It is intended to be a fast, stack‑friendly wrapper without RTTI overhead.
4. **Memory Allocations**  
   A copy of the internal data buffer may allocate; for real‑time or embedded use, consider reusing pre‑allocated blocks or employing a custom allocator.
5. **Related Vendor‑1154 Block Types**  
   - `Vendor1154STBlock` (Session‑Type transaction)  
   - `Vendor1154NTBlock` (Network‑Type transaction)

---

## See Also

- **`Uic9183Block`** — Generic representation of a UIC 9183 data block.  
- **`Vendor1154STBlock`**, **`Vendor1154NTBlock`** — Other vendor‑1154 extensions for session and network transactions.  
- UIC 9183 Specification (vendor‑1154 UT frame format).

# isValid

# `Vendor1154UTBlock::isValid` Method Documentation

---

## Overview

The `isValid()` method provides a quick check to determine whether the internal block data held by a `Vendor1154UTBlock` instance is valid (i.e., has been initialized or assigned). Internally, it queries the `m_block` member for a null state and returns `true` only if `m_block` is **not** null.

---

## Signature

```cpp
bool isValid() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| *—none*  | N/A  | N/A          |

---

## Return Value

| Return Type | Description |
|:-----------:|:------------|
| `bool`      | Returns `true` if the internal `m_block` is **not** null (i.e., the object holds valid data). Returns `false` if `m_block` is null. |

---

## Exceptions / Errors

This method is guaranteed **not** to throw any exceptions. It performs a simple null‐check on an internal member and returns a boolean.

---

## Examples

Below are two practical examples illustrating how to use `isValid()` in different contexts.

### Example 1: Basic Validity Check

```cpp
#include "Vendor1154UTBlock.h"
#include <iostream>

int main() {
    Vendor1154UTBlock block1;           // Default-constructed; m_block is null
    if (!block1.isValid()) {
        std::cout << "block1 is not valid.\n";
    }

    // Suppose we have some factory or setter that populates m_block:
    Vendor1154UTBlock block2 = Vendor1154UTBlock::createFromRawData(rawBuffer);
    if (block2.isValid()) {
        std::cout << "block2 is valid.\n";
    }

    return 0;
}
```

### Example 2: Filtering a Collection of Blocks

```cpp
#include "Vendor1154UTBlock.h"
#include <vector>
#include <algorithm>
#include <iostream>

int main() {
    std::vector<Vendor1154UTBlock> blocks = fetchAllVendor1154Blocks();

    // Remove any blocks that are not valid
    blocks.erase(
        std::remove_if(blocks.begin(),
                       blocks.end(),
                       [](const Vendor1154UTBlock& blk) {
                           return !blk.isValid();
                       }),
        blocks.end());

    std::cout << "Number of valid blocks: " << blocks.size() << std::endl;
    return 0;
}
```

---

## Notes

- **Internal Implementation**  
  `isValid()` simply wraps the call to `m_block.isNull()`. It returns the negation of that call:
  ```cpp
  bool Vendor1154UTBlock::isValid() const {
      return !m_block.isNull();
  }
  ```
- **Thread Safety**  
  This method is a `const` accessor and does not modify internal state. It is thread-safe as long as no other thread is mutating the same instance concurrently.
- **Performance**  
  The null-check on `m_block` is a very lightweight operation. There is no significant performance overhead associated with calling `isValid()` repeatedly.
- **Usage Context**  
  Use `isValid()` wherever you need to guard against dereferencing or processing an uninitialized/empty block, such as parsing, serialization, or forwarding data downstream.

---

*End of `isValid` documentation.*

# firstBlock

# `Vendor1154UTBlock::firstBlock` Documentation

## Overview
`firstBlock` provides convenient access to the first vendor-specific User Table (UT) sub-block within a `Vendor1154UTBlock`. It constructs and returns a `Vendor1154UTSubBlock` that targets the beginning of the underlying block buffer (`m_block`) at offset zero, allowing callers to read, inspect, or manipulate the initial sub-block without manually managing offsets.

## Parameters
This method does **not** accept any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| n/a       | n/a  | n/a         |

## Returns
| Return Type            | Description |
|------------------------|-------------|
| `Vendor1154UTSubBlock` | An instance that represents the very first sub-block contained in the `Vendor1154UTBlock`. The returned sub-block is constructed with the block buffer and starts at offset zero. |

## Exceptions / Errors
This method is `noexcept` as it only performs a simple construction of `Vendor1154UTSubBlock` with existing state. It does not throw exceptions or validate the presence of sub-blocks. Consumers must ensure the block actually contains sub-block data before relying on the returned object.

## Examples

### Example 1: Reading the First Sub-Block
```cpp
Vendor1154UTBlock utBlock = receiveVendorBlock();
Vendor1154UTSubBlock first = utBlock.firstBlock();

// Inspect fields from the first sub-block
auto id = first.id();
auto value = first.value();
```

### Example 2: Modifying the First Sub-Block
```cpp
Vendor1154UTBlock utBlock = prepareVendorBlock();

// Obtain the first sub-block to update default parameters
Vendor1154UTSubBlock firstSubBlock = utBlock.firstBlock();
firstSubBlock.setTimestamp(currentTime());
firstSubBlock.setPrecision(0.005);

// The updated sub-block can now be serialized as part of utBlock
serialize(utBlock);
```

## Notes
- The method is `const`, ensuring it can be invoked on read-only instances without altering the block’s internal state.
- The returned `Vendor1154UTSubBlock` shares the same underlying buffer (`m_block`) as the parent `Vendor1154UTBlock`, but it starts precisely at offset 0. Any subsequent modifications should respect the sub-block’s defined layout.
- Since there is no bounds checking, callers should verify the block contains at least one sub-block before using the returned object to avoid accessing invalid data.
- Use this helper when you need to quickly access or initialize the topmost sub-block without manually managing index offsets.

# findSubBlock

```markdown
# `Vendor1154UTBlock::findSubBlock` Documentation

## Overview
`findSubBlock` searches for a specific sub-block within the vendor-defined 1154 UT block by comparing each sub-block’s ID against a provided identifier. It walks from the beginning of the block’s internal sub-block list using `firstBlock()` and returns the first matching `Vendor1154UTSubBlock` it encounters. If no match is found, it returns an empty (invalid/null) sub-block instance. This utility is useful when messages encapsulate multiple sub-blocks, and you need to quickly access a particular one by its type/ID.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `id` | `const char[SubBlockTypeSize]` | A fixed-size byte array representing the sub-block type identifier you are searching for. It is compared against each sub-block’s ID using `strncmp` for `SubBlockTypeSize` bytes. |

## Returns

| Return Type | Description |
| --- | --- |
| `Vendor1154UTSubBlock` | The first sub-block whose ID matches `id`. If none are found, returns a default-constructed (invalid) `Vendor1154UTSubBlock`. |

## Exceptions / Errors
- **None thrown.**  
  The function performs no dynamic allocations or throwing operations.  
- **Failure mode:**  
  If the requested sub-block does not exist, the method returns an empty/invalid sub-block (e.g., `isNull()` or equivalent returns true) rather than throwing.

## Examples

### Example 1: Lookup of a Known Sub-Block Type
```cpp
Vendor1154UTBlock block = parser.findVendorBlock(); // assume this returns a block containing sub-blocks
const char subtype[Vendor1154UTBlock::SubBlockTypeSize] = {'A', 'B', 'C', '1', '\0', '\0'};  // example 6-byte ID

Vendor1154UTSubBlock sub = block.findSubBlock(subtype);
if (!sub.isNull()) {
    processSubBlock(sub);
} else {
    std::cerr << "Requested sub-block not found.\n";
}
```

### Example 2: Iterating and Validating Direct Sub-Block Access
```cpp
const char statusId[Vendor1154UTBlock::SubBlockTypeSize] = {'S', 'T', 'A', 'T', '\0', '\0'};
Vendor1154UTSubBlock statusBlock = block.findSubBlock(statusId);

if (statusBlock.isValid()) {
    auto payload = statusBlock.payload();
    // decode status payload
} else {
    // fallback to scanning manually or logging
}
```

## Notes
- The method relies on the `firstBlock()` helper to obtain the start of the sub-block chain and iterates via `nextBlock()`.  
- Comparison uses `strncmp` with `SubBlockTypeSize`, so the `id` buffer must be properly filled (padded) to match the stored sub-block IDs exactly.  
- Because it returns the first matching sub-block, duplicate IDs earlier in the block shadow later ones.  
- The returned `Vendor1154UTSubBlock` is a view into the underlying block data; ensure the parent block remains valid for as long as you use the sub-block.  
- This method does not modify any parser state; it is `const` and safe for read-only access patterns.

# findSubBlock

# `Vendor1154UTBlock::findSubBlock`

---

## Overview

`Vendor1154UTBlock::findSubBlock` is a convenience helper that locates a nested sub-block identified by a two-character tag within a vendor block. It validates the caller-provided identifier and the current block before delegating the search to the underlying `findSubBlock` implementation (which walks the linked list of sub-blocks). The function wraps the located sub-block inside a `QVariant` so that caller code can interact with it in a Qt-friendly, type-safe manner. If either the identifier is malformed, the block is invalid, or the sub-block is not found, an empty `QVariant` is returned.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `str` | `const QString &` | A two-character identifier for the desired sub-block. The method only accepts identifiers that are exactly two characters long; longer or shorter strings are ignored and result in an empty return value. |

---

## Returns

| Type | Description |
| --- | --- |
| `QVariant` | Contains the found sub-block (`Vendor1154UTSubBlock` or similar) when the identifier is valid and the sub-block exists. Returns an empty `QVariant` if the block is invalid, the identifier length is not 2, or no matching sub-block is found. Consumers should verify the variant (e.g., `isNull()` or `canConvert<>`) before usage. |

---

## Exceptions / Errors

- **No exceptions are thrown** by this function directly.
- Failure to find a matching sub-block (due to invalid block state, invalid identifier length, or absence of the ID) is signaled by returning an empty `QVariant`.
- Callers should also ensure the returned `QVariant` is non-null before attempting to extract the sub-block.

---

## Examples

### Example 1: Retrieve and inspect a known sub-block

```cpp
Vendor1154UTBlock block = parser.getVendorBlock();
const QString subBlockId = QStringLiteral("AB");

QVariant variant = block.findSubBlock(subBlockId);
if (!variant.isNull()) {
    Vendor1154UTSubBlock subBlock = variant.value<Vendor1154UTSubBlock>();
    qDebug() << "Found sub-block" << subBlockId << "with payload size"
             << subBlock.payloadSize();
    processSubBlock(subBlock);
} else {
    qWarning() << "Sub-block" << subBlockId << "not present.";
}
```

### Example 2: Validate multiple possible identifiers

```cpp
const QStringList candidateIds = { QStringLiteral("XY"),
                                   QStringLiteral("01"),
                                   QStringLiteral("ZT") };

for (const QString &candidateId : candidateIds) {
    QVariant variant = block.findSubBlock(candidateId);
    if (!variant.isNull()) {
        auto subBlock = variant.value<Vendor1154UTSubBlock>();
        qDebug() << "Sub-block" << candidateId << "found, payload"
                 << subBlock.payloadSize();
        inspectSubBlock(subBlock);
    } else {
        qDebug() << "Sub-block" << candidateId << "missing.";
    }
}
```

---

## Notes

- Internally, the function ensures the identifier has exactly two characters and that the calling block is in a valid state (`isValid()`) before performing the search.
- The method converts the identifier to UTF-8 and delegates to the underlying `findSubBlock(const char *)`, so it is important that the provided identifier represents the expected two-byte vendor key.
- Because `findSubBlock` returns a variant-wrapped object, callers should handle the case where `QVariant::isNull()` is true before accessing the stored sub-block.
- This function is `const` and does **not** mutate the `Vendor1154UTBlock`.