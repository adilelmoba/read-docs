# Uic9183Head

# `Uic9183Head` Default Constructor

---

## Overview

The `Uic9183Head` default constructor initializes a new instance of the `Uic9183Head` class, which represents the header of a UIC 9183‐compliant message frame (commonly used in railway communication protocols). By using the compiler‑generated default, all member fields are value‑initialized (primitives set to zero, objects default‑constructed), providing a clean slate before populating any header fields.

---

## Syntax

```cpp
Uic9183Head::Uic9183Head() = default;
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | —           |

---

## Returns

This constructor does **not** return a value. It initializes the `Uic9183Head` instance in place.

---

## Exceptions / Errors

This default constructor is `noexcept` (implicitly) and does **not** throw any exceptions.

| Exception Type | Condition                        |
|:--------------:|:---------------------------------|
| —              | —                                 |

---

## Examples

Below are two practical examples illustrating how to create and use a `Uic9183Head` object in typical scenarios.

### Example 1: Basic Construction and Field Assignment

```cpp
#include "uic9183_head.hpp"

int main()
{
    // Create a default-constructed UIC 9183 header
    Uic9183Head header;

    // Populate header fields before serialization
    header.setProtocolVersion(1);
    header.setMessageType(Uic9183Head::MessageType::DATA);
    header.setPayloadLength(512);

    // ... proceed to serialize 'header' followed by payload ...
    return 0;
}
```

### Example 2: Zero‐Initialized Header for Parsing

```cpp
#include "uic9183_head.hpp"
#include "byte_buffer.hpp"

void processIncomingFrame(const std::vector<uint8_t>& rawFrame)
{
    // Construct a default instance (all fields zeroed/default)
    Uic9183Head header;

    // Parse the first N bytes into our header structure
    ByteBuffer buffer(rawFrame.data(), rawFrame.size());
    header.parse(buffer);

    // Now 'header' holds the parsed values; inspect or route accordingly
    if (header.getMessageType() == Uic9183Head::MessageType::ACK) {
        // Handle acknowledgment
    }
}
```

---

## Notes

- **C++11 Onward**: The `= default;` syntax instructs the compiler to generate a trivial constructor, equivalent to writing an empty body in earlier C++ standards, but with clearer intent.
- **Value Initialization**: All built‑in types (e.g., integers) are zero‑initialized; members that are classes use their own default constructors.
- **No Hidden Overhead**: Since this constructor is trivial, it incurs no additional runtime cost beyond default member initialization.
- **Extensibility**: If new members are added to `Uic9183Head`, they will automatically be default‑initialized unless explicitly overridden in a future custom constructor.

# Uic9183Head

```markdown
# `Uic9183Head` Constructor

## Overview

The `Uic9183Head` constructor initializes a header object for the UIC‑9183 packet format by validating and storing a raw data block. Internally, it only accepts blocks that match the expected header version (1) and length (53 bytes). If the input block does not meet these criteria, the internal data member remains uninitialized (default‑constructed), and the resulting `Uic9183Head` instance should be considered invalid.

---

## Syntax

```cpp
Uic9183Head::Uic9183Head(const Uic9183Block &block);
```

---

## Parameters

| Name   | Type                      | Description                                                                 |
| :----- | :------------------------ | :-------------------------------------------------------------------------- |
| `block`| `const Uic9183Block &`    | Reference to a raw UIC‑9183 data block. Must have `version() == 1` and `size() == 53` to form a valid header. |

---

## Return Value

This is a constructor. It does not return a value. Upon successful validation, it initializes the internal `m_data` member with the provided block. On failure, `m_data` remains in its default‑constructed state.

---

## Exceptions

This constructor does **not** throw exceptions. Validation failures are handled silently by leaving the internal state unmodified (i.e. the header is invalid if the block’s version or size check fails).

---

## Usage Examples

### Example 1: Constructing a Valid Header

```cpp
#include "Uic9183Block.hpp"
#include "Uic9183Head.hpp"

// Assume fetchRawBlock() reads exactly one UIC‑9183 block from a stream or file
Uic9183Block rawBlock = fetchRawBlock();
if (rawBlock.version() == 1 && rawBlock.size() == 53) {
    Uic9183Head header(rawBlock);
    // At this point, header.m_data == rawBlock
    // Proceed to parse or inspect the header fields...
} else {
    // Handle invalid or unsupported block
    std::cerr << "Invalid block: version=" 
              << rawBlock.version() 
              << ", size=" << rawBlock.size() 
              << std::endl;
}
```

### Example 2: Detecting an Invalid Header

```cpp
#include "Uic9183Block.hpp"
#include "Uic9183Head.hpp"

// Create a block with incorrect size/version for illustration
Uic9183Block badBlock = createBadBlock();  // e.g. size != 53 or version != 1

// Constructing the head will silently fail validation
Uic9183Head badHeader(badBlock);

// Since badBlock did not meet criteria, badHeader.m_data remains default,
// so accessing header contents without checking validity may lead to incorrect behavior.
// You must verify the block before constructing or provide your own isValid() check.
assert(badBlock.version() != 1 || badBlock.size() != 53);
```

---

## Notes & Implementation Details

- **Version & Size Enforcement**  
  Only blocks with `version() == 1` and `size() == 53` are accepted. These magic numbers correspond to the UIC‑9183 head specification (1st version, 53‑byte header).
- **Silent Failure**  
  This constructor does *not* throw or log errors when validation fails. It simply leaves the internal `m_data` unchanged from its default state. It is the caller’s responsibility to verify block validity *before* or *after* construction.
- **Default‑Constructed State**  
  If validation fails, `m_data` remains whatever the default `Uic9183Block` constructor produced. There is no built‑in `isValid()` method in this class—clients must rely on the raw block’s `version()` and `size()` or add their own validity checks.
- **Implicit Conversion**  
  Because this constructor is not marked `explicit`, a `Uic9183Block` can be implicitly converted to `Uic9183Head` in function calls or assignments, e.g.:
  ```cpp
  void processHead(const Uic9183Head &head);
  processHead(rawBlock);  // implicit conversion via Uic9183Head(block)
  ```
  Use this feature with caution to avoid inadvertent constructions from invalid blocks.
- **Extensibility**  
  Future versions of the UIC‑9183 header might require different version numbers or lengths. If/when that occurs, update this constructor’s checks (or overload it) to handle the new format.

---

*End of documentation for `Uic9183Head`.*
```

---

### Breakdown of Sections

| Section              | Content Summary                                                                                         |
| :------------------- | :------------------------------------------------------------------------------------------------------ |
| **Overview**         | High‑level description of what the constructor does and under what conditions it succeeds/fails.        |
| **Syntax**           | Signature of the constructor.                                                                          |
| **Parameters**       | Detailed listing of input parameters, their types, and their roles.                                     |
| **Return Value**     | Explanation that constructors have no return value but modify internal state on success.               |
| **Exceptions**       | Statement that no exceptions are thrown and how failures are handled.                                   |
| **Usage Examples**   | Two practical code snippets: one showing correct usage, another illustrating failure detection.         |
| **Notes**            | Implementation caveats, silent‑fail behavior, implicit conversions, and future‑proofing considerations. |
```

# isValid

# `Uic9183Head::isValid`

```cpp
bool Uic9183Head::isValid() const
{
    return !m_data.isNull();
}
```

---

## Overview

The `isValid()` method provides a quick validity check for a `Uic9183Head` object. Internally, it tests whether the underlying data pointer (`m_data`) has been initialized (i.e. is not null). This is typically used to verify that the header has been successfully parsed or assigned before accessing its fields or performing further processing.

---

## Parameters

This method does not take any parameters.

| Parameter | Type | Description |
| :-------: | :---:| :----------:|
| —         | —    | —           |

---

## Returns

| Return Type | Description                                                                 |
| :---------: | --------------------------------------------------------------------------- |
| `bool`      | `true` if the internal data pointer (`m_data`) is non-null (i.e. valid);<br>`false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It is a simple, constant‑time pointer check.

---

## Examples

### Example 1: Basic validity check after parsing

```cpp
#include "Uic9183Head.h"
#include "Uic9183Parser.h"

// Assume Uic9183Parser::parseHeader returns a Uic9183Head
auto header = Uic9183Parser::parseHeader(rawBuffer);
if (!header.isValid()) {
    std::cerr << "Failed to parse UIC9183 header – the data is not valid.\n";
    return;
}

// Safe to access header fields now
std::cout << "Message ID: " << header.messageId() << "\n";
std::cout << "Payload length: " << header.payloadLength() << "\n";
```

### Example 2: Conditional processing in a pipeline

```cpp
void processUicMessage(const QByteArray& raw) {
    Uic9183Head head = Uic9183Head::fromByteArray(raw);

    if (!head.isValid()) {
        // Skip invalid or incomplete messages
        return;
    }

    // Proceed only with valid headers
    auto body = Uic9183Body::fromByteArray(raw.mid(head.size()));
    if (!body.isValid()) {
        std::cerr << "Header is valid but body parsing failed.\n";
        return;
    }

    dispatchUicMessage(head, body);
}
```

---

## Notes

- **Lightweight check**: `isValid()` only tests whether the internal shared-data pointer (`m_data`) is non-null. It does *not* verify semantic correctness of individual fields (e.g., checksum, field ranges).
- **Thread safety**: Being a `const` method that only reads a shared data pointer, `isValid()` is inherently thread‑safe provided that no other thread is mutating the same instance concurrently.
- **Complexity**: This check operates in **O(1)** time.
- **Usage**: Always call `isValid()` before attempting to read header properties to guard against dereferencing null or uninitialized data.
- **Related methods**:  
  - `Uic9183Head::fromByteArray(const QByteArray&)` – factory method that tries to parse raw bytes into a header.  
  - `Uic9183Head::messageId()`, `Uic9183Head::payloadLength()` – accessors that assume a valid header.

---

*End of documentation for `Uic9183Head::isValid()`.*

# issuingDateTime

### Overview
`Uic9183Head::issuingDateTime` returns the timestamp representing when the ID was issued. It first verifies the encapsulating ID header is valid and, if so, parses a 12-character UTF-8 string from the header payload into a `QDateTime` using the format `"ddMMyyyyhhmm"`. If the header is invalid or parsing fails, it returns a default-constructed (invalid) `QDateTime`.

### Parameters
This method has no parameters. It operates on the `Uic9183Head` object whose member data (`m_data`) contains the issuing date/time information.

### Returns
| Type | Description |
|:----:|:------------|
| `QDateTime` | The parsed issuing date/time when the header is valid and the string is well-formed; otherwise, an invalid/default `QDateTime`."

### Exceptions / Errors
- This method does not throw exceptions itself.
- If `Uic9183Utils::readUtf8String` or `QDateTime::fromString` were to throw (e.g., due to corrupted memory or bad format), those exceptions would propagate to the caller.
- In normal operation, invalid data simply results in an invalid `QDateTime` without throwing.

### Examples

```cpp
Uic9183Head header = readHeaderFromStream(stream);
if (header.isValid()) {
    QDateTime issued = header.issuingDateTime();
    if (issued.isValid()) {
        qDebug() << "Issued on" << issued.toString(Qt::ISODate);
    } else {
        qWarning() << "Issuing date/time is corrupted.";
    }
}
```

```cpp
// When populating a display list, default to "Unknown" for invalid times
const QString formatted = header.issuingDateTime().toString("dd MMM yyyy hh:mm");
items.append(formatted.isEmpty() ? QStringLiteral("Unknown issue date") : formatted);
```

### Notes
- The date/time string resides in `m_data` starting at byte offset 24 and spans 12 bytes (`ddMMyyyyhhmm`).
- The method relies on `isValid()` to ensure the header is in a usable state before attempting to parse the timestamp.
- Because it returns `QDateTime`, callers should always verify the resulting object via `QDateTime::isValid()` before using it.
- A default-constructed `QDateTime` is returned whenever the header is invalid, so downstream users can safely distinguish between valid and invalid timestamps.