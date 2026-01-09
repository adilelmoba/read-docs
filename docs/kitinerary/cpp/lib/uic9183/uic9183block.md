# Uic9183Block

# `Uic9183Block` Default Constructor

```cpp
Uic9183Block::Uic9183Block() = default;
```

---

## Overview

The default constructor for the `Uic9183Block` class initializes a new, empty UIC‑9183 protocol block instance with all internal fields set to their default values. This constructor is *trivially* defaulted, meaning it performs no custom work beyond value‑initializing or zero‑initializing the underlying member variables.

Use this constructor when you need to create a fresh block and populate its header and payload later via the class’s setter or builder methods.

---

## Declaration

```cpp
Uic9183Block::Uic9183Block() = default;
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| –         | –    | –           |

---

## Returns

This constructor does not return a value. It instantiates an object of type `Uic9183Block`.

---

## Exceptions / Errors

The defaulted constructor is **nothrow** and does **not** throw any exceptions. All member objects are themselves default-constructed (or scalar‑initialized) according to standard C++ rules.

---

## Examples

### Example 1: Basic Instantiation and Field Assignment

```cpp
#include "Uic9183Block.hpp"

int main() {
    // Create an empty block
    Uic9183Block block;

    // Configure block header
    block.setType(Uic9183Block::BlockType::DATA);
    block.setSequenceNumber(42);

    // Append payload bytes
    std::vector<uint8_t> payload = { 0xA1, 0xB2, 0xC3 };
    block.appendPayload(payload);

    // Now block is ready to be serialized or sent
    auto rawBytes = block.toBytes();
    // send rawBytes over the wire...
}
```

---

### Example 2: Parsing a Received Byte Stream

```cpp
#include "Uic9183Block.hpp"

int main() {
    // Suppose we have received a raw message:
    std::vector<uint8_t> received = { /* UIC‑9183 header + payload bytes */ };

    // Start with a default‑constructed block
    Uic9183Block incomingBlock;

    // Parse the raw buffer into the block
    bool success = incomingBlock.fromBytes(received.data(), received.size());
    if (!success) {
        std::cerr << "Failed to parse UIC‑9183 block\n";
        return -1;
    }

    // Inspect header fields
    std::cout << "Block Type: " 
              << static_cast<int>(incomingBlock.getType()) 
              << "\n";
    std::cout << "Payload Size: " 
              << incomingBlock.getPayload().size() 
              << " bytes\n";
}
```

---

## Notes

- **Trivial Initialization**  
  The `= default;` specifier instructs the compiler to synthesize a trivial constructor, ensuring no additional overhead beyond zero‑initialization (for primitive members) or default construction (for member objects).

- **Member Defaults**  
  All built‑in types (e.g., integer sequence numbers, flags) will be zero‑initialized; STL containers (e.g., `std::vector<uint8_t> payload_`) will be constructed empty.

- **Nothrow Guarantee**  
  Since no custom code runs in the body, the constructor provides a strong nothrow guarantee. It is safe to use in contexts where exceptions must not be thrown (e.g., real‑time or low‑latency systems).

- **Follow‑Up Configuration**  
  After construction, you must explicitly configure the block’s header fields (type, length, sequence number, etc.) and load or append any payload data before serialization or transmission.

---

*End of documentation for `Uic9183Block::Uic9183Block()`.*

# Uic9183Block

# Uic9183Block Copy Constructor (`Uic9183Block(const Uic9183Block&) = default`)

```cpp
// In Uic9183Block.hpp (or corresponding header)
class Uic9183Block {
public:
    // Defaulted copy constructor
    Uic9183Block(const Uic9183Block&) = default;

    // ... other constructors, methods, members ...
};
```

## Overview
The copy constructor for **`Uic9183Block`** performs a member-wise copy of an existing instance into a newly created object. By using the `= default` specifier, the compiler generates the standard shallow/deep copy semantics (depending on member types), ensuring that:

- All base‐class subobjects are copied.
- All non-static data members are copied in declaration order.
- The operation is implicitly `noexcept` if and only if every subobject’s copy constructor is `noexcept`.

This constructor is available since C++11 and is typically used whenever you need to make an exact duplicate of a `Uic9183Block` instance.

---

## Parameters

| Parameter | Type                       | Description                                        |
|:---------:|:--------------------------:|:---------------------------------------------------|
| `other`   | `const Uic9183Block&`      | The existing `Uic9183Block` instance to copy from. |

---

## Return
This is a constructor, so it does **not** return a value. It initializes the newly created object’s state to match `other`.

---

## Exceptions / Error Handling
- **Throws:**  
  This defaulted copy constructor does **not** throw exceptions on its own.  
  However, if any non-static data member’s copy constructor or base-class copy constructor throws, that exception propagates.
- **`noexcept` guarantee:**  
  The implicitly-defined copy constructor is `noexcept` if and only if every subobject (base classes and non-static members) has a `noexcept` copy constructor.

---

## Examples

### Example 1: Basic Copy Construction
```cpp
#include "Uic9183Block.hpp"

int main() {
    // Assume Uic9183Block has a parameterized constructor
    Uic9183Block blockA(/* constructor args */);

    // Invoke the defaulted copy constructor
    Uic9183Block blockB = blockA;

    // blockB now has the same state/data as blockA
    return 0;
}
```

### Example 2: Copying into a Standard Container
```cpp
#include <vector>
#include "Uic9183Block.hpp"

void storeBlocks() {
    Uic9183Block original(/* args */);
    std::vector<Uic9183Block> buffer;

    // std::vector::push_back will use the copy constructor
    buffer.push_back(original);
    buffer.push_back(buffer.front());  // copies the first element again
}
```

### Example 3: Returning by Value (Copy Elision / RVO)
```cpp
#include "Uic9183Block.hpp"

Uic9183Block makeBlock() {
    Uic9183Block temp(/* args */);
    // May invoke copy constructor, or elide copy via RVO in compliant compilers
    return temp;
}

int main() {
    Uic9183Block newBlock = makeBlock();
    return 0;
}
```

---

## Notes & Considerations
- **Defaulted vs. Compiler‐Generated:**  
  Using `= default` explicitly declares the copy constructor as part of the class’s public interface, even if it’s identical to the implicitly-generated one. This improves code readability and documents your intent to support copying.
- **Member-Wise Copy:**  
  The defaulted implementation performs a direct (shallow) copy of each member. If your class manages raw pointers or non-RAII resources, you may need to define a custom copy constructor to implement deep-copy semantics or resource handling.
- **`noexcept` Behavior:**  
  Starting in C++11, an implicitly-defined (or defaulted) copy constructor is `noexcept` if all subobjects’ copy constructors are themselves `noexcept`. Use `static_assert(std::is_nothrow_copy_constructible<Uic9183Block>::value, "...");` to verify the guarantee at compile time.
- **Rule of Zero/Three/Five:**  
  By defaulting the copy constructor (and similarly the destructor, move constructor, and copy/move assignment operators), you adhere to the **Rule of Zero** or **Rule of Five**, avoiding manual boilerplate unless you need custom behavior.

---

*End of documentation for `Uic9183Block::Uic9183Block(const Uic9183Block&) = default`.*

# Uic9183Block

# `Uic9183Block::Uic9183Block(Uic9183Block&&)`

---

## Overview

The **move constructor** for `Uic9183Block` enables efficient transfer of resources (such as dynamic buffers, handles, or other heavy-weight members) from a temporary or expiring `Uic9183Block` instance into a new object. By defaulting this constructor, the compiler will perform a member-wise move of all sub‑objects and base classes, avoiding unnecessary deep copies and improving performance when objects are relocated (for example, when stored in containers or returned from functions).

```cpp
// Declaration in the class definition:
Uic9183Block(Uic9183Block&&) = default;
```

---

## Parameters

| Name    | Type                   | Description                                                                       |
|:--------|:-----------------------|:----------------------------------------------------------------------------------|
| `other` | `Uic9183Block&&`       | An rvalue reference to another `Uic9183Block` whose resources will be moved from. |

---

## Returns

This is a constructor; it does **not** return a value. Upon completion, a new `Uic9183Block` instance has been initialized by taking ownership of the resources held by `other`.

---

## Exceptions / Error Safety

- The move constructor is **implicitly `noexcept`** if and only if all member-wise move constructors and base-class move constructors are themselves `noexcept`.  
- In practice, this provides the **strongest exception guarantee**: either the new object is fully constructed (with all resources transferred), or an exception is propagated and no partial state exists.

```cpp
static_assert(
    std::is_nothrow_move_constructible<Uic9183Block>::value,
    "Uic9183Block move constructor must not throw."
);
```

---

## Examples

### Example 1: Moving a temporary into a new variable

```cpp
#include "Uic9183Block.hpp"

Uic9183Block makeBlock();
int main() {
    // makeBlock() returns a temporary Uic9183Block.
    // The move constructor is invoked to construct 'block' in-place.
    Uic9183Block block = makeBlock();

    // 'block' now owns the resources originally held
    // by the temporary returned from makeBlock().
    return 0;
}
```

### Example 2: Moving when inserting into a container

```cpp
#include <vector>
#include "Uic9183Block.hpp"

int main() {
    std::vector<Uic9183Block> blocks;
    Uic9183Block tempBlock(/* constructor arguments */);

    // Use std::move to cast to an rvalue and invoke the move constructor.
    blocks.push_back(std::move(tempBlock));

    // tempBlock is now in a valid but unspecified (moved-from) state.
    // 'blocks.back()' owns all of its former resources.
    return 0;
}
```

---

## Notes

- **Defaulted implementation**: By writing `= default;`, you delegate the implementation to the compiler, which will perform a member-wise move. This is both concise and less error‑prone than a manual implementation.
- **Resource safety**: Ensure that all members of `Uic9183Block` properly implement move semantics (or are trivially movable). Otherwise, the compiler will fall back to copy semantics or delete the move constructor.
- **Moved‑from state**: After moving, the source object (`other`) remains in a valid but unspecified state. Do **not** make any assumptions about its contents except that its destructor can safely run.
- **Performance consideration**: Enabling move construction is especially beneficial when `Uic9183Block` manages heap‑allocated memory, file or network handles, or large buffers. It avoids expensive deep-copy operations and can significantly improve throughput in resource‑intensive applications.
- **C++ Standard**: This facility relies on C++11 (or later) language features (rvalue references and `= default`). Make sure your project is compiled with at least `-std=c++11`.

---

*End of `Uic9183Block` move constructor documentation.*

# Uic9183Block

## `Uic9183Block`

### Overview
Constructs a `Uic9183Block` instance from a raw `QByteArray` buffer. The constructor validates that the provided buffer contains a complete block by checking the minimal header size and the encoded block size before retaining the data. If validation fails, the object remains in an invalid (empty) state.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `data` | `const QByteArray &` | Source buffer that is expected to contain an encoded block in the UIC 9183 format. |
| `offset` | `int` | Byte offset within `data` where the block header begins. |

### Returns
Constructors do not return a value. On successful construction, the internal state references the provided data slice. On failure (invalid limits), the block remains empty/invalid.

### Exceptions/Errors
- The constructor does not throw exceptions but performs internal validation:
  - Returns early (without populating `m_data`) if `data` is smaller than the header size at the specified offset.
  - Reads the ASCII-encoded block size, and if the buffer doesn’t cover the claimed block size or if the size is smaller than the header, the constructor does nothing further, leaving the block in an empty state.

### Examples
```cpp
// Example 1: Valid block data
QByteArray rawData = loadBlockFromDevice();
int blockOffset = 0;
Uic9183Block block(rawData, blockOffset);
if (block.isValid()) {
    processBlock(block);
}
```

```cpp
// Example 2: Skipping an invalid block safely
QByteArray rawData = readPacket();
int blockOffset = findBlockStart(rawData);
Uic9183Block nextBlock(rawData, blockOffset);
if (!nextBlock.isValid()) {
    logWarning("Block at offset " + QString::number(blockOffset) + " is malformed.");
}
```

### Notes
- The constructor relies on `Uic9183Utils::readAsciiEncodedNumber` to interpret the block size encoded in ASCII digits at a defined offset within the block header.
- It enforces a minimum block size equal to `BlockHeaderSize` to prevent attempts to parse truncated blocks.
- The constructor copies the entire `QByteArray` into `m_data`, so callers should ensure the buffer remains valid for the lifetime of the block.
- Invalid inputs simply result in an empty block object; consumers should always verify validity (e.g., via an `isValid()` method) before accessing contents.

# name

```markdown
# `Uic9183Block::name`

## Overview
`Uic9183Block::name()` provides access to the underlying name data within a `Uic9183Block`. The method returns a pointer to a null-terminated character sequence stored internally, offset by `m_offset`. If the block is invalid (e.g., it does not reference any valid data), the method returns `nullptr`. This allows callers to quickly inspect or compare the block’s name without copying strings.

## Parameters
This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

## Returns
| Return Type   | Description |
|---------------|-------------|
| `const char*` | A pointer to the name data within the block (starting at `m_data.constData() + m_offset`). Returns `nullptr` if the block is null/invalid (`isNull()` returns `true`). |

## Exceptions / Errors
- This method does **not** throw exceptions.
- It performs a direct pointer calculation and relies on `isNull()` to guard invalid state.

## Examples

### Example 1: Safely reading the name
```cpp
const Uic9183Block block = ...;
const char* blockName = block.name();
if (blockName) {
    std::cout << "Block name: " << blockName << std::endl;
} else {
    std::cout << "Block is null or has no name." << std::endl;
}
```

### Example 2: Comparing block names without copying
```cpp
const Uic9183Block block = getBlockById(42);
const char* blockName = block.name();
if (blockName && std::strcmp(blockName, "expectedName") == 0) {
    processMatchingBlock(block);
}
```

## Notes
- The method internally relies on `isNull()` to ensure the block references valid data. When the block is null, `name()` immediately returns `nullptr`.
- The returned pointer refers directly to the internal buffer (`m_data`), so the lifetime of the pointer is tied to the `Uic9183Block` instance. Do **not** store the pointer beyond the lifetime of the block or after any mutating operations that may reallocate `m_data`.
- Because the method is `const`, it can be called on const instances and in const contexts without modifying the block.
- This is an O(1) operation: the pointer is computed by adding an offset to the underlying data pointer.

# isA

# `Uic9183Block::isA`

## Overview
`isA()` verifies whether the current `Uic9183Block` instance represents a specific record type by comparing its internal tag name with a provided 6-character identifier. It performs a fixed-length comparison, making it suitable for matching binary or fixed-format record identifiers commonly used in UIC 9183 data structures.

## Parameters

| Name       | Type               | Description |
|------------|--------------------|-------------|
| `recordId` | `const char[6]`    | A six-character record identifier to test against the block’s tag name. The comparison considers the first six characters of both the element’s name and the supplied identifier. |

> Note: `recordId` must be exactly 6 bytes long. If the identifier is shorter, ensure it is padded appropriately; if it is longer, only the first six bytes are considered.

## Returns
| Type   | Description |
|--------|-------------|
| `bool` | Returns `true` if the block’s tag name matches `recordId` across six characters, otherwise `false`. A non-match occurs when the names differ within those six bytes, even if they share a shorter prefix. |

## Exceptions / Errors
This function is **no-throw**. It relies on `name()`, which may return an empty `QString` if the underlying element is invalid or if libxml2 support is unavailable. In such cases, `std::strncmp` compares an empty string to `recordId`, and the function simply returns `false`.

## Examples

### Example 1: Checking for a specific record type
```cpp
#include "Uic9183Document.h"
#include "Uic9183Block.h"

void validateBlock(const Uic9183Block& block)
{
    const char recordId[6] = {'H','E','A','D','E','R'};
    if (block.isA(recordId)) {
        qDebug() << "This block is a HEADER record.";
    } else {
        qDebug() << "This block is not a HEADER record.";
    }
}
```

### Example 2: Filtering blocks by identifier
```cpp
std::vector<Uic9183Block> blocks = document.blocks();
const char footerId[6] = {'F','O','O','T','E','R'};

for (const Uic9183Block& block : blocks) {
    if (block.isA(footerId)) {
        processFooterBlock(block);
    }
}
```

## Notes
- The comparison is performed using `std::strncmp(name(), recordId, 6)` to ensure exactly six characters are compared. Even if the element’s name or `recordId` is longer, only the first six bytes are considered.
- The `name()` method (defined on the underlying HTML element) returns a `QString`. When using `isA()`, that `QString` is implicitly converted to a UTF-8 encoded C-string for the comparison.
- If `name()` yields an empty string—due to invalid nodes or lack of libxml2 support—the function will safely return `false`.
- Since the function only performs a simple string comparison, it is lightweight and suitable for repeated checks in iterative workflows.

# content

# `Uic9183Block::content`

## Overview
The `content()` method provides direct access to the payload portion of a `Uic9183Block`. Each block stores a header followed immediately by its content data. This function returns a pointer to the first byte of that payload, allowing callers to read or interpret the block’s data without copying it, provided that the block is valid.

Internally, the method first ensures the block wrapper is valid (not null) via `isNull()`. If valid, it computes the payload start by adding the header size (`BlockHeaderSize`) and the block’s offset (`m_offset`) to the base pointer of the underlying data buffer.

## Parameters
This method does **not** take any explicit parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

## Returns
| Return Type  | Description |
|--------------|-------------|
| `const char*` | Pointer to the first byte of the block’s content/payload area. Returns `nullptr` if the block is null (i.e., does not reference any valid data). |

> **Note:** The returned pointer is valid as long as the `Uic9183Block` instance and its underlying data (`m_data`) remain alive and unmodified.

## Exceptions / Errors
- **No exceptions** are thrown by this method.
- **Error Handling:** The method guards against null blocks by returning `nullptr` when `isNull()` is true, so callers should check for `nullptr` before dereferencing the returned pointer.

## Examples

### Example 1: Reading raw payload bytes
```cpp
void printBlockPayload(const Uic9183Block& block) {
    const char* payload = block.content();
    if (!payload) {
        std::cout << "Block is null or empty." << std::endl;
        return;
    }

    // Assume a fixed payload length for demonstration
    constexpr int PayloadLength = 16;
    std::cout << "Payload (first 16 bytes):";
    for (int i = 0; i < PayloadLength; ++i) {
        std::printf(" %02X", static_cast<unsigned char>(payload[i]));
    }
    std::cout << std::endl;
}
```

### Example 2: Parsing a payload string safely
```cpp
std::string parseBlockString(const Uic9183Block& block, int length) {
    const char* payload = block.content();
    if (!payload) {
        throw std::runtime_error("Attempted to parse a null block");
    }

    // Copy the payload into a std::string for processing
    return std::string(payload, payload + length);
}
```

## Notes
- The method relies on `BlockHeaderSize`, so any change to the header format must ensure the offset remains accurate.
- The returned pointer is `const char*` because the method does not allow modifying the underlying content directly; the block wrapper is read-only in this context.
- Since the pointer is computed from `m_data.constData()`, it becomes invalid if the underlying data buffer is reallocated or destroyed. Keep the owning block object alive while using the returned pointer.
- Always verify the block with `isNull()` (implicit in `content()` via the null check) and ensure your usage respects the actual payload size stored elsewhere (such as a stored length field).

# size

# `Uic9183Block::size`

---

## Overview

Retrieves the payload size of a UIC 9183 data block by decoding its ASCII‑encoded length field.  
If the block is not initialized (i.e. **null**), this method will return `0`.

```cpp
int Uic9183Block::size() const;
```

---

## Parameters

This member function does **not** accept any explicit parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

> **Note:** It is an instance (non‑static) member function, so it implicitly operates on `this`.

---

## Returns

| Return Type | Description |
|:-----------:|:-----------|
| `int`       | The number of bytes in the block’s payload as decoded from its ASCII‑encoded size field. Returns `0` if `this->isNull()` is `true`. |

---

## Exceptions / Errors

This function itself does **not** throw any exceptions.  
However, if the underlying data is malformed (for example, the ASCII‑encoded number is invalid), then the behavior or return value depends on how `Uic9183Utils::readAsciiEncodedNumber` handles such cases:

- **No exceptions thrown by `size()`** – it solely checks for null and delegates parsing.
- **Invalid or out‑of‑range ASCII data** may result in a `0` or an implementation‑defined fallback from `Uic9183Utils::readAsciiEncodedNumber`.

---

## Usage Examples

### Example 1: Basic Size Retrieval

```cpp
#include "Uic9183Block.h"
#include <iostream>

void printBlockSize(const Uic9183Block& block) {
    int nbytes = block.size();
    if (nbytes == 0) {
        std::cout << "Block is null or has zero length.\n";
    } else {
        std::cout << "Block payload size: " << nbytes << " bytes\n";
    }
}
```

### Example 2: Iterating Over a Sequence of Blocks

```cpp
#include "Uic9183Block.h"
#include <vector>
#include <iostream>

void processBlocks(const std::vector<Uic9183Block>& blocks) {
    for (size_t i = 0; i < blocks.size(); ++i) {
        const Uic9183Block& blk = blocks[i];
        // Skip null or empty blocks
        if (blk.isNull() || blk.size() == 0) {
            continue;
        }

        std::cout << "Processing block #" << i
                  << " of size " << blk.size() << " bytes\n";
        // … further processing …
    }
}
```

---

## Notes

- **Null‐check guard**  
  The first thing `size()` does is call `isNull()`. If the block has not been initialized or does not reference valid data, the size is defined as `0`.
  
- **ASCII‑encoded length field**  
  Assuming a valid block, `size()` reads an ASCII‑encoded decimal number from the internal buffer (`m_data`) at offset `(m_offset + BlockSizeOffset)` for `BlockSizeSize` bytes. The actual parsing is performed by `Uic9183Utils::readAsciiEncodedNumber`.

- **Const‑correctness & performance**  
  - Marked `const`, so calling `size()` does not modify the block object.  
  - Runs in **O(1)** time: one null check plus a fixed‑width ASCII decode.

- **Related methods**  
  - `bool Uic9183Block::isNull() const` – checks if the block is uninitialized (see dependency documentation).  
  - `Uic9183Utils::readAsciiEncodedNumber(...)` – utility that parses the ASCII‑encoded number; refer to its documentation for overflow or format‑error behavior.

---

*End of documentation for `Uic9183Block::size`*

# contentSize

```markdown
# `Uic9183Block::contentSize`

## Overview
`contentSize()` reports the number of meaningful payload bits carried by a `Uic9183Block` after subtracting the fixed-size block header. Internally, the block exposes a bit-vector view and the total bit count is provided by `size()` (see `BitVectorView::size()`), which multiplies the underlying byte buffer length by 8. This method then subtracts `BlockHeaderSize` and clamps the result at zero so that blocks smaller than the header do not return negative sizes. The result therefore represents the number of bits available for actual content/payload within the block.

## Parameters
This method does **not** take any parameters.

## Returns
| Type | Description |
|------|-------------|
| `int` | The number of payload bits available in this block. This value is always ≥ 0 because the header size is subtracted from the total bit length and clamped via `std::max(0, ...)`. |

## Exceptions / Errors
- This function does **not** throw. Both `size()` and the subtraction combined with `std::max` are noexcept operations.
- Because it returns an `int`, if the underlying bit-vector is larger than `INT_MAX + BlockHeaderSize`, overflow could theoretically occur, but in realistic environments the block size stays well within this limit.

## Examples

### Example 1: Block with sufficient payload
```cpp
#include "Uic9183Block.h"

// Assume BlockHeaderSize == 48 (bits) for illustration.
Uic9183Block block(/* ... initialize so that size() returns 160 bits ... */);

std::cout << "Payload bits: " << block.contentSize() << '\n';
// Expected output: Payload bits: 112
// (160 total bits - 48 header bits = 112 payload bits)
```

### Example 2: Block smaller than header
```cpp
#include "Uic9183Block.h"

Uic9183Block tinyBlock(/* ... initialize so that size() returns 32 bits ... */);

std::cout << "Payload bits: " << tinyBlock.contentSize() << '\n';
// Expected output: Payload bits: 0
// size() - BlockHeaderSize would be negative, but std::max ensures zero is returned.
```

## Notes
- The method relies on `BitVectorView::size()` to determine the total bit count; changing the underlying byte buffer updates `size()` and therefore `contentSize()`.
- `BlockHeaderSize` is a compile-time constant (measured in bits) defined elsewhere in the class hierarchy; it represents the fixed header portion of each block.
- Complexity: **O(1)** — only a single subtraction and comparison are performed.
- Thread Safety: `contentSize()` is `const` and does not mutate the object. However, if another thread modifies the underlying bit-vector without synchronization, race conditions may occur in `size()` as well.
- Returning an `int` keeps the interface simple even though `BitVectorView::size()` returns an unsigned type; care should be taken when dealing with extremely large buffers to avoid narrowing issues, although such cases are typically guarded by application-level logic.
```

# version

# `Uic9183Block::version`

## Overview
Retrieves the version number encoded within a `Uic9183Block`, returning `0` when the block is empty. This enables callers to safely query the metadata version without risking access to invalid data. Internally, it checks whether the block is present and, if so, reads a fixed-size ASCII-encoded numeric field from the block’s raw buffer.

## Parameters
This method is parameterless; it operates directly on the state of the `Uic9183Block` instance.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

> **Note:** It is an instance (`const`) method, so it implicitly uses `this`.

## Returns
| Type | Description |
|------|-------------|
| `int` | The numeric version encoded in the block. Returns `0` if the block is null or empty, otherwise returns the value parsed from the `BlockVersionOffset` region of `m_data`. |

## Exceptions / Errors
This method does not throw exceptions. It performs only a null check and a deterministic ASCII number read, both of which are guaranteed not to throw under normal circumstances.

## Examples

### Example 1: Guarding Against Missing Block Data
```cpp
Uic9183Block block = reader.readBlock();
int version = block.version();
if (version == 0 && block.isNull()) {
    std::cerr << "Block is empty; skipping version-dependent processing.\n";
} else {
    std::cout << "Processing block version: " << version << "\n";
    // process version-specific payload
}
```

### Example 2: Conditional Feature Enablement
```cpp
void handleBlock(const Uic9183Block& block) {
    if (block.version() >= 2) {
        enableAdvancedFeatures();
    } else {
        enableLegacyMode();
    }
}
```

### Example 3: Logging Version Information
```cpp
void logBlockInfo(const Uic9183Block& block) {
    std::cout << "Block version: " << block.version() << "\n";
    // Additional logging...
}
```

## Notes
- The method relies on `Uic9183Block::isNull()` to detect empty instances before accessing `m_data`. This prevents dereferencing uninitialized buffers.
- Version bytes are read using `Uic9183Utils::readAsciiEncodedNumber`, which interprets a fixed-length ASCII sequence beginning at `m_offset + BlockVersionOffset`.
- Because the version field is ASCII encoded, leading zeros are tolerated and the result is returned as a plain integer.
- The implementation is `const`, so it can be called on `const` references or temporaries without modifying the block.

# isNull

# `Uic9183Block::isNull`

---

## Overview

Returns whether this `Uic9183Block` instance contains any payload data. Internally, this method checks if the underlying data container (`m_data`) is empty. It is typically used to determine if a block has been initialized or populated before attempting further processing or serialization.

---

## Signature

```cpp
bool isNull() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns

| Return Type | Description                                           |
|-------------|-------------------------------------------------------|
| `bool`      | `true` if the block’s data container (`m_data`) is empty;<br>`false` otherwise. |

---

## Exceptions / Errors

This method does **not** throw any exceptions and has no error conditions:

- The check is performed in constant time.
- There are no side effects.

---

## Examples

### 1. Simple null check

```cpp
#include "Uic9183Block.h"

int main()
{
    Uic9183Block block;
    if (block.isNull()) {
        std::cout << "Block is empty. No data to process." << std::endl;
    } else {
        std::cout << "Block contains data." << std::endl;
    }
    return 0;
}
```

### 2. Filtering out empty blocks in a collection

```cpp
#include "Uic9183Block.h"
#include <vector>
#include <algorithm>
#include <iostream>

void processBlocks(std::vector<Uic9183Block>& blocks)
{
    // Remove all empty (null) blocks before further processing
    blocks.erase(
        std::remove_if(blocks.begin(), blocks.end(),
                       [](const Uic9183Block& b) { return b.isNull(); }),
        blocks.end()
    );

    for (const auto& block : blocks) {
        // Perform processing on non-empty blocks
        std::cout << "Processing block with data size: "
                  << block.data().size() << std::endl;
    }
}
```

---

## Notes

- **Complexity**: O(1) — the call to `m_data.isEmpty()` is constant-time.
- **Const-correctness**: Declared `const`, so it can be called on `const Uic9183Block` instances.
- **Underlying container**: `m_data` typically refers to an internal container (e.g., `QByteArray`, `std::vector<uint8_t>`, or similar) that holds the block’s payload.
- **Use case**: Prevents operations on an uninitialized or cleared block, improving robustness when parsing or serializing UIC 918.3 protocol messages.

# nextBlock

```markdown
# `Uic9183Block::nextBlock`

## Overview

`nextBlock` produces a new `Uic9183Block` that begins immediately after the current block within the same underlying bit buffer. Internally, each block keeps a reference to a contiguous bit buffer (`m_data`) and an offset into that buffer (`m_offset`). Calling `nextBlock` constructs a fresh `Uic9183Block` that shares the same buffer but advances the offset by the size (in bits) of the current block, effectively pointing at the next block’s header in the raw stream.

This utility is useful when parsing a serialized UIC‑9183 message containing multiple concatenated blocks; once you finish processing the current block, `nextBlock()` gives you a ready-to-parse view of the subsequent block without copying or modifying the underlying data.

---

## Parameters

This member function takes **no parameters**.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | –           |

---

## Returns

| Type               | Description |
|--------------------|-------------|
| `Uic9183Block`     | A block that starts at `m_offset + size()` within the same `m_data` bit buffer. The new block references the same underlying data but treats the next bits as its own header/payload. |

---

## Exceptions / Errors

`nextBlock` is `noexcept`; it does not throw exceptions. However, if the current block already spans to the very end of the underlying buffer, the returned block will point past valid data; subsequent attempts to read from it (e.g., parsing its header) may fail or result in undefined behavior depending on how `Uic9183Block` validates bounds. Callers should ensure the buffer actually contains another block before dereferencing fields of the returned object.

---

## Examples

### Example 1: Iterating consecutive blocks in a stream

```cpp
#include "Uic9183Block.hpp"
#include <vector>

void processBlocks(const std::vector<uint8_t>& stream) {
    Uic9183Block block(stream); // assumes constructor takes buffer and starts at offset 0

    while (block.isValid()) {
        processBlock(block); // user-defined function that inspects block payload/header

        block = block.nextBlock();
    }
}
```

In this scenario, `nextBlock()` hands back the view that starts right after the current block’s payload, allowing a simple loop to walk through a serialized sequence of UIC-9183 blocks.

### Example 2: Skipping optional metadata

```cpp
#include "Uic9183Block.hpp"

void skipMetadataAndReadPayload(const std::vector<uint8_t>& rawData) {
    Uic9183Block firstBlock(rawData);

    if (firstBlock.getType() == Uic9183Block::BlockType::METADATA) {
        // Jump to the next block without manually computing offsets
        Uic9183Block payloadBlock = firstBlock.nextBlock();
        handlePayload(payloadBlock);
    } else {
        handlePayload(firstBlock);
    }
}
```

Here, `nextBlock()` makes it trivial to skip an optional metadata block and start processing the subsequent payload block.

---

## Notes

- **Zero-copy view**: The returned block reuses the same underlying bit buffer (`m_data`) as the original block. No new buffer is allocated, and only the offset changes.
- **Reliance on `size()`**: Accuracy depends on the current block’s `size()` implementation, which reports the total number of bits covered by the block (header + payload). If `size()` is incorrect, `nextBlock()` may point to the wrong location.
- **Bounds considerations**: No bounds checking is performed here. If the next block lies beyond the end of `m_data`, future accesses may fail. It is the caller’s responsibility to ensure that enough data remains in the buffer before invoking `nextBlock()`’s payload or header accessors.
- **Thread safety**: Like the rest of `Uic9183Block`, `nextBlock()` is `const` and inherently thread-safe as long as the underlying buffer is not mutated concurrently from another thread.
```

# contentText

# `Uic9183Block::contentText`

```cpp
QString Uic9183Block::contentText() const;
```

---

## Overview

`contentText()` extracts and returns the payload of a UIC‑9183 block as a UTF‑8–decoded `QString`. Internally, it first verifies that the block is not null (i.e., that it actually refers to meaningful data). If the block is null or contains no payload, an empty `QString` is returned. Otherwise, the raw bytes following the fixed header are passed to `Uic9183Utils::readUtf8String()` for UTF‑8 decoding.

---

## Parameters

This method does **not** take any explicit parameters. It operates on the instance (`this`) of the `Uic9183Block`.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —            |

> **Note:** `contentText()` is a `const` member function and does not modify the state of the block.

---

## Returns

| Return Type | Description |
|:-----------:|:------------|
| `QString`   | The UTF‑8–decoded text payload of the block. If the block is null or has zero payload length, returns an empty string. |

---

## Exceptions / Errors

- **No exceptions are thrown** by this method itself:
  - The `isNull()` check is a simple pointer test.
  - `contentSize()` and the arithmetic there are `noexcept`.
  - `Uic9183Utils::readUtf8String()` may perform UTF‑8 decoding; it does not throw but may insert replacement characters (`U+FFFD`) for invalid sequences.
- **Error conditions**:
  - If the block is smaller than the header (i.e., negative payload size), `contentSize()` clamps to zero and an empty `QString` is returned.
  - Out‑of‑range or corrupted data is handled gracefully by UTF‑8 decoding routines (invalid bytes become replacement characters), but the method will not abort or throw.

---

## Examples

### Example 1: Simple retrieval

```cpp
#include "Uic9183Block.h"
#include <QDebug>

void printBlockContent(const Uic9183Block& block) {
    // Attempt to read and print the block's textual payload
    QString text = block.contentText();
    if (text.isEmpty()) {
        qDebug() << "Block is null or contains no text.";
    } else {
        qDebug() << "Block payload:" << text;
    }
}
```

### Example 2: Iterating over a sequence of blocks

```cpp
#include "Uic9183Document.h"
#include "Uic9183Block.h"
#include <QStringList>

QStringList collectAllMessages(const Uic9183Document& doc) {
    QStringList messages;
    for (const Uic9183Block& blk : doc.blocks()) {
        // Skip blocks with no textual payload
        QString payload = blk.contentText();
        if (!payload.isEmpty()) {
            messages << payload;
        }
    }
    return messages;
}
```

### Example 3: Guarding against an uninitialized block

```cpp
#include "Uic9183Parser.h"

void processFirstBlock(const QByteArray& rawData) {
    Uic9183Parser parser(rawData);
    Uic9183Block first = parser.block(0);
    // Only proceed if first block is valid
    if (first.isNull()) {
        qWarning() << "No valid first block found.";
        return;
    }
    qDebug() << "First block text:" << first.contentText();
}
```

---

## Notes

- **Dependency on `isNull()`**  
  If `isNull()` returns `true`, the block does not reference valid data and `contentText()` bails out early by returning `{}` (an empty `QString`).

- **Dependency on `contentSize()`**  
  The method reads exactly `contentSize()` bits (clamped ≥ 0) starting at bit‐offset `m_offset + BlockHeaderSize`. If the block only contains a header or is smaller, `contentSize()` yields zero and the decoded string is empty.

- **UTF‑8 decoding**  
  Uses `Uic9183Utils::readUtf8String(m_data, startBit, bitCount)`, which interprets the selected bits as a byte sequence in UTF‑8. Invalid sequences are replaced according to Qt’s UTF‑8 decoding rules.

- **Complexity**  
  - The `isNull()` and `contentSize()` checks are **O(1)**.  
  - UTF‑8 decoding is **O(n)** in the size of the payload (number of bytes/bits decoded).

- **Thread Safety**  
  - `contentText()` is `const` and thread‐safe for concurrent reads **provided** no other thread mutates the underlying `m_data` bit‐vector concurrently.

- **Empty result ambiguity**  
  - An empty `QString` may indicate either a null/uninitialized block or a block whose payload size is zero (no content beyond header). Use `isNull()` if you need to distinguish these two cases explicitly.