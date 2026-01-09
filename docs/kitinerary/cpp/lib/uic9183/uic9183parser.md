# Uic9183Parser

# Uic9183Parser Constructor Documentation

---

## Overview

The `Uic9183Parser` constructor initializes a new instance of the `Uic9183Parser` class. This parser is designed to read, interpret, and process documents conforming to the UIC 918.3 railway data exchange specification. Internally, the constructor employs the PIMPL (Pointer to IMPLementation) idiom to encapsulate implementation details and minimize compilation dependencies.

---

## Declaration

```cpp
/// @brief Constructs a new UIC9183 parser instance.
/// @details Allocates and initializes the private implementation
///          (PIMPL) structure for handling parsing logic.
Uic9183Parser::Uic9183Parser();
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| –         | –    | No parameters. |

---

## Return Value

Constructors do not return a value. On successful construction, a fully initialized `Uic9183Parser` object is ready to use.

---

## Exceptions / Error Handling

| Exception Type        | When It’s Thrown                                  | Notes                                                          |
|-----------------------|---------------------------------------------------|----------------------------------------------------------------|
| `std::bad_alloc`      | If allocation of the private implementation fails | Thrown by `new` if system memory is exhausted.                 |

> **Note:** Other parsing-related errors (e.g., malformed input, I/O failures) are not thrown by the constructor itself but may arise when invoking parsing methods (e.g., `parse()`, `parseFromFile()`).

---

## Usage Examples

Below are two typical scenarios demonstrating how to instantiate and use the `Uic9183Parser`.

### Example 1: Basic Instantiation and File Parsing

```cpp
#include "Uic9183Parser.h"
#include "Uic9183Document.h"
#include <iostream>

int main()
{
    // 1. Create a parser instance
    Uic9183Parser parser;

    try {
        // 2. Parse a UIC 918.3 file from disk
        Uic9183Document doc = parser.parseFromFile("train_data.uic9183");

        // 3. Process the parsed document (example: print header info)
        std::cout << "Document version: " << doc.header().version() << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "Parsing failed: " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

### Example 2: Parsing from a Memory Buffer

```cpp
#include "Uic9183Parser.h"
#include "Uic9183Document.h"
#include <vector>
#include <fstream>
#include <iostream>

int main()
{
    // 1. Read raw data into a buffer
    std::ifstream file("schedule.uic9183", std::ios::binary);
    std::vector<char> buffer((std::istreambuf_iterator<char>(file)),
                              std::istreambuf_iterator<char>());

    // 2. Instantiate the parser
    Uic9183Parser parser;

    try {
        // 3. Parse directly from the in-memory buffer
        Uic9183Document doc = parser.parse(buffer.data(), buffer.size());

        // 4. Iterate through parsed records
        for (const auto& record : doc.records()) {
            std::cout << "Record ID: " << record.id()
                      << ", Departure: " << record.departureTime() << std::endl;
        }
    }
    catch (const Uic9183ParseException& ex) {
        std::cerr << "UIC9183-specific parse error: " << ex.what() << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "General error: " << ex.what() << std::endl;
    }

    return 0;
}
```

---

## Notes

- **PIMPL Pattern**  
  The constructor allocates `Uic9183ParserPrivate` to hide implementation details and reduce compilation dependencies. All parsing logic and internal state are managed in the private class.

- **Exception Safety**  
  Only `std::bad_alloc` is thrown if memory allocation fails. All other errors (I/O, format violations) surface through specific parsing routines.

- **Thread Safety**  
  Instances of `Uic9183Parser` are **not** inherently thread‑safe. To parse multiple documents in parallel, use separate parser instances or apply external synchronization.

- **Destruction**  
  The corresponding destructor (`~Uic9183Parser()`) will automatically clean up the private data. No explicit cleanup is required by the user.

---

*End of documentation for `Uic9183Parser()`*

# Uic9183Parser

# Uic9183Parser Copy Constructor (`= default`)

```cpp
Uic9183Parser::Uic9183Parser(const Uic9183Parser&) = default;
```

---

## Overview

The copy constructor for the `Uic9183Parser` class allows you to create a new parser instance by duplicating an existing one. It performs a *member‑wise* (shallow) copy of the internal state, preserving the current parsing progress, configuration, and buffer contents. This defaulted implementation ensures that all value‑type members and resources held by the original parser are correctly copied into the new instance.

---

## Declaration

```cpp
/**
 * @brief Copy constructor.
 *
 * Performs a member-wise copy of the internal parsing state.
 */
Uic9183Parser::Uic9183Parser(const Uic9183Parser&) = default;
```

---

## Parameters

| Name  | Type                          | Description                                                  |
|:------|:------------------------------|:-------------------------------------------------------------|
| `other` | `const Uic9183Parser&`       | Reference to the existing parser instance being copied.      |

---

## Returns

This is a **constructor**; it does not return a value. Instead, it initializes a new `Uic9183Parser` object as a copy of `other`.

---

## Exceptions / Error Handling

- **Exception Safety**  
  The copy constructor is defaulted. It provides the **strong exception guarantee** if and only if all member copy constructors themselves are `noexcept`.  
- **No Explicit Throws**  
  There are no explicit throw statements in this constructor. Any exception propagation is determined solely by the copy semantics of the member variables.

---

## Usage Examples

### Example 1: Direct Copy Construction

```cpp
#include "Uic9183Parser.hpp"

int main() {
    // Assume inputData holds valid UIC 918.3 encoded bytes:
    std::vector<uint8_t> inputData = { /* ... */ };

    // Create an original parser and advance it partway through the data:
    Uic9183Parser parserA;
    parserA.parse(inputData);

    // Copy-construct parserB from parserA:
    Uic9183Parser parserB(parserA);

    // parserB now has the same internal state as parserA,
    // so it can continue parsing from the same point independently.
    parserB.parseRemaining();

    return 0;
}
```

### Example 2: Implicit Copy via Initialization and Container Insertion

```cpp
#include <vector>
#include "Uic9183Parser.hpp"

void storeParserCopies(const Uic9183Parser& baseParser) {
    std::vector<Uic9183Parser> backupParsers;

    // Implicitly invokes the copy constructor:
    backupParsers.push_back(baseParser);
    backupParsers.emplace_back(baseParser);

    // Both backupParsers[0] and backupParsers[1] are independent copies of baseParser.
}
```

---

## Notes

- **Defaulted Implementation**  
  By using `= default`, the compiler automatically generates the most efficient member‑wise copy constructor. You do not need to manually maintain this function if you add or remove data members in `Uic9183Parser`.
- **Shallow vs. Deep Copy**  
  The default copy constructor performs a shallow (member-wise) copy. If your class acquires heap resources (e.g., raw pointers), consider whether you need to implement a custom copy constructor to perform a deep copy or to manage resource ownership (e.g., via smart pointers).
- **Rule of Five**  
  If you declare any of the special member functions (destructor, copy/move constructor, or copy/move assignment operator), review whether you need to explicitly default or delete the others to maintain correct behavior.
- **Noexcept Consideration**  
  You may mark the copy constructor as `noexcept` if all members are themselves `noexcept`‑copyable:
  ```cpp
  Uic9183Parser::Uic9183Parser(const Uic9183Parser&) noexcept = default;
  ```
  This can improve performance in some STL containers and algorithms.
---

*Document generated on: 2023‑XX‑XX*

# firstBlock

# `Uic9183Parser::firstBlock` Documentation

---

## Signature

```cpp
Uic9183Block Uic9183Parser::firstBlock() const;
```

---

## Overview

`firstBlock` is a convenience method on `Uic9183Parser` that returns the very first UIC‑9183 protocol block from the parser’s internal payload buffer. Internally, it constructs a new `Uic9183Block` instance pointing at offset 0 within the stored byte sequence, allowing you to immediately inspect or decode the header and payload of the initial block in one step.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| –         | –    | –           |

---

## Returns

| Return Type    | Description                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `Uic9183Block` | A fresh `Uic9183Block` object initialized to view the parser’s payload starting at byte offset 0. |

---

## Exceptions / Errors

- **No exceptions thrown.**  
  `firstBlock()` itself is non‑throwing.  
- **Validation warnings:**  
  While constructing the block will never throw, subsequent operations on the returned block (e.g., reading its header or payload beyond the available bytes) may fail or return error flags according to `Uic9183Block`’s own error‑handling conventions (for example, an invalid or truncated header).

---

## Examples

### Example 1: Basic Extraction of the First Block

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"

int main() {
    // Suppose rawData holds a complete UIC‑9183 message from the wire
    std::vector<uint8_t> rawData = receiveMessage();

    // Initialize parser with the raw byte stream
    Uic9183Parser parser;
    parser.setPayload(rawData);

    // Retrieve the first block in the message
    Uic9183Block block = parser.firstBlock();

    // Inspect header fields
    if (block.isValid()) {
        auto type = block.getType();
        auto seq  = block.getSequenceNumber();
        std::cout << "Block Type: " << static_cast<int>(type)
                  << ", Sequence: " << seq << "\n";
    } else {
        std::cerr << "Failed to parse the first block header.\n";
    }

    return 0;
}
```

### Example 2: Iterating Through All Blocks

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"

// A helper routine to process each block
void processBlock(const Uic9183Block& blk);

int main() {
    // Receive or load the entire UIC‑9183 message
    std::vector<uint8_t> buffer = receiveCompletePayload();

    Uic9183Parser parser;
    parser.setPayload(buffer);

    // Start with the first block
    Uic9183Block blk = parser.firstBlock();

    // Walk through the linked list / chain of blocks until invalid
    while (blk.isValid()) {
        processBlock(blk);
        blk = blk.next();  // advance to the next block in the same payload
    }

    return 0;
}
```

---

## Notes

- **No internal cursor advance.**  
  Calling `firstBlock()` does not modify any internal index or state in `Uic9183Parser`; it always returns a fresh view at offset 0.
- **View into internal buffer.**  
  The returned `Uic9183Block` references (by copy or shallow‐view) the parser’s internal byte sequence. Modifying the parser’s payload (or destructing it) may invalidate the block.
- **Payload size requirements.**  
  If the parser’s buffer is empty or shorter than the minimum UIC‑9183 header length, the returned block will be invalid (`block.isValid() == false`), and any header‐access calls will indicate a parse error.
- **Thread safety.**  
  The method is `const` and itself thread‑safe for concurrent readers only if no other thread mutates the parser’s payload.

---

*End of documentation for* `Uic9183Parser::firstBlock()`.

# findBlock

# Uic9183Parser::findBlock

---

## Overview

`findBlock` walks through the sequence of UIC‑9183 blocks in the parser’s internal buffer and returns the very first block whose five‑character header name matches the caller‑supplied identifier. If no such block is found, it returns an empty (null) `Uic9183Block` instance.  

Under the hood, `findBlock` repeatedly calls `firstBlock()` to start at the beginning, then advances via `nextBlock()` until a matching block is encountered or the end is reached.

---

## Parameters

| Parameter | Type             | Description                                                                                   |
| :-------- | :--------------- | :-------------------------------------------------------------------------------------------- |
| `name`    | `const char[6]`  | A null‑terminated, five‑character block name (plus the terminating `'\0'`) to search for.     |

---

## Returns

| Return Type     | Description                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| `Uic9183Block`  | A `Uic9183Block` view referencing the first matching block. If no block matches `name`, returns a null/invalid block. |

---

## Exceptions / Errors

- **No exceptions thrown** by `findBlock` itself.  
- Any parsing errors (e.g. truncated payload, invalid header) are surfaced via the returned `Uic9183Block`’s status methods (`isNull()`, `isValid()`, error flags), not by C++ exceptions.

---

## Examples

### Example 1: Finding and Inspecting a Block by Name

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"
#include <iostream>

int main() {
    // Suppose rawData holds a complete UIC‑9183 message
    std::vector<uint8_t> rawData = receiveMessage();

    // Initialize parser
    Uic9183Parser parser;
    parser.setPayload(rawData);

    // Look for the first block named "HEAD"
    // (Five characters plus terminating '\0')
    const char name[6] = { 'H','E','A','D','\0','\0' };
    Uic9183Block headBlock = parser.findBlock(name);

    if (!headBlock.isNull() && headBlock.isValid()) {
        std::cout << "Found HEAD block, sequence=" 
                  << headBlock.getSequenceNumber() 
                  << ", payloadLength=" 
                  << headBlock.payloadSize() 
                  << "\n";
    } else {
        std::cerr << "HEAD block not found or invalid.\n";
    }

    return 0;
}
```

### Example 2: Processing a DATA Block or Failing Gracefully

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"
#include <vector>
#include <iostream>

void processData(const uint8_t* data, size_t length);

int main() {
    // Load the complete UIC‑9183 stream
    std::vector<uint8_t> buffer = receiveCompletePayload();

    Uic9183Parser parser;
    parser.setPayload(buffer);

    // Search for a "DATA" block
    const char blockName[6] = "DATA";
    Uic9183Block dataBlock = parser.findBlock(blockName);

    if (dataBlock.isValid()) {
        // Pass the raw payload pointer and length to some handler
        processData(dataBlock.payload(), dataBlock.payloadSize());
    } else {
        std::cerr << "ERROR: DATA block is missing or corrupted.\n";
        // Fallback or error recovery...
    }

    return 0;
}
```

---

## Notes

- **Search strategy**  
  Internally calls `firstBlock()` to start at byte offset 0, then repeatedly invokes `nextBlock()` until it finds a block whose header name matches `name` (via `isA()`) or reaches the end (`isNull()`).
- **Performance**  
  Linear in the number of blocks. Stop-on-first-match guarantees minimal scanning once found.
- **Returned block lifetime**  
  The returned `Uic9183Block` is a lightweight view into the parser’s internal buffer. Do not modify or destroy the parser’s payload while using the block.
- **Null vs. invalid**  
  - `.isNull()` indicates there was no block at all (end of chain).  
  - `.isValid()` checks header integrity. A found block may be non‑null yet invalid if the payload is truncated.
- **Thread safety**  
  `findBlock()` is `const` and safe for concurrent readers only if no other thread mutates the parser’s underlying buffer.

# block

# `Uic9183Parser::block`

```cpp
QVariant Uic9183Parser::block(const QString &name) const;
```

---

## Overview

Retrieves the first UIC‑9183 block in the parser’s payload whose five‑character record identifier matches `name`.  
- For a set of well‑known record IDs (e.g. `Uic9183Head`, `Uic9183TicketLayout`, `Uic9183Flex`, and several vendor‑specific blocks), `block()` returns a **typed** block wrapped in a `QVariant` (only if the block exists **and** passes integrity checks).  
- For any other 5‑character ID, it falls back to returning a **generic** `Uic9183Block` inside a `QVariant`.  
- If `name` is not exactly six characters long (five characters plus a null terminator) or if the parser’s payload is empty, an empty `QVariant` is returned immediately.

---

## Syntax

```cpp
QVariant Uic9183Parser::block(const QString &name) const;
```

---

## Parameters

| Parameter | Type             | Description                                                                                          |
|:---------:|:-----------------|:-----------------------------------------------------------------------------------------------------|
| `name`    | `const QString&` | Six‐character, null‑terminated record identifier (5‑character block name plus `'\0'`).               |

---

## Return Value

| Return Type | Description                                                                                                                                                                                                                     |
|:-----------:|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QVariant`  | - **Known record IDs** (`Uic9183Head`, `Uic9183TicketLayout`, `Uic9183Flex`, `Vendor0080BLBlock`, `Vendor0080VUBlock`, `Vendor1154UTBlock`, `Vendor3697OTBlock`): returns a `QVariant` of that type if the block is valid; otherwise an empty `QVariant`.<br>- **Other record IDs**: returns a `QVariant` containing a generic `Uic9183Block` (may be null/invalid if not found). |

---

## Exceptions / Errors

- **No C++ exceptions** are thrown by `block()`.  
- Immediately returns an empty `QVariant` if:
  - `name.size() != 6`, or  
  - the parser payload is empty.
- For known types, if the found block fails its `.isValid()` check, `block()` returns an empty `QVariant`.  
- The generic‐fallback path always returns a `QVariant` containing a `Uic9183Block`, but that block may be null or invalid if the record is missing or corrupted.

---

## Examples

### Example 1: Extracting the “HEAD” Block

```cpp
#include <QVariant>
#include <QString>
#include <iostream>
#include "Uic9183Parser.hpp"
#include "Uic9183Head.hpp"

int main() {
    QByteArray rawPayload = receiveRawPayload();
    Uic9183Parser parser;
    parser.setPayload(rawPayload);

    // Build a 6‐char string: "HEAD" + '\0'
    QString headName = QString::fromLatin1("HEAD\0", 6);

    QVariant var = parser.block(headName);
    if (var.canConvert<Uic9183Head>()) {
        Uic9183Head head = var.value<Uic9183Head>();
        std::cout
            << "HEAD block sequence=" << head.sequenceNumber()
            << ", payloadSize=" << head.payloadSize()
            << "\n";
    } else {
        std::cerr << "HEAD block not found or invalid.\n";
    }
    return 0;
}
```

---

### Example 2: Fetching a Vendor‑specific Block

```cpp
#include <QVariant>
#include <QString>
#include <iostream>
#include "Uic9183Parser.hpp"
#include "Vendor0080VUBlock.hpp"

// Dummy processing function:
void processVendorVU(const Vendor0080VUBlock &vuBlock);

int main() {
    QByteArray buffer = loadPayloadFromFile("ticket.bin");
    Uic9183Parser parser;
    parser.setPayload(buffer);

    // Vendor VU record ID is defined as "VU0080" plus '\0'
    QString vuName = QString::fromLatin1("VU0080", 6);

    QVariant var = parser.block(vuName);
    if (var.canConvert<Vendor0080VUBlock>()) {
        Vendor0080VUBlock vu = var.value<Vendor0080VUBlock>();
        if (vu.isValid()) {
            processVendorVU(vu);
        } else {
            std::cerr << "Vendor VU block is present but corrupted.\n";
        }
    } else {
        std::cerr << "Vendor VU block not present.\n";
    }
    return 0;
}
```

---

### Example 3: Generic Block Lookup

```cpp
#include <QVariant>
#include <QString>
#include <iostream>
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"

int main() {
    QByteArray data = receiveCompletePayload();
    Uic9183Parser parser;
    parser.setPayload(data);

    // Look for an arbitrary block "DATA" (5 chars + '\0')
    QString name = QString::fromLatin1("DATA\0", 6);
    QVariant genericVar = parser.block(name);

    // Always returns a Uic9183Block, even if invalid/null
    Uic9183Block block = genericVar.value<Uic9183Block>();
    if (!block.isNull() && block.isValid()) {
        std::cout
            << "Found DATA block at offset " << block.offset()
            << ", length " << block.payloadSize()
            << "\n";
    } else {
        std::cerr << "DATA block missing or invalid.\n";
    }
    return 0;
}
```

---

## Notes

- **Name‐length requirement**  
  `name` **must** be exactly 6 characters long (5 bytes of identifier + `'\0'`). Non‑conforming strings cause an immediate empty return.
- **Known‑type dispatch**  
  Internally compares `name` against each `Type::RecordId` (static five‑character IDs). If matched, calls `findBlock<Type>()` to get a strongly‑typed block.
- **Generic fallback**  
  If `name` does not match any built‑in types, `block()` calls `findBlock(const char*)` and returns a `QVariant` holding a generic `Uic9183Block`.
- **Validity semantics**  
  - **Typed blocks**: only returned in the variant if `.isValid()` is true. Otherwise you get an empty `QVariant`.  
  - **Generic block**: always wrapped in a `QVariant`, but the block may be null or invalid and must be checked by the caller (`.isNull()`, `.isValid()`).
- **Zero‑overhead view**  
  Returned block objects are lightweight views into the parser’s payload buffer. Do **not** modify or destroy the parser’s payload while accessing block data.
- **Performance**  
  Linear scan over blocks; stops on first match.
- **Thread safety**  
  `block()` is a `const` method and is safe for concurrent readers _only_ if no other thread mutates the parser’s internal buffer.

---

**See also:**  
- `Uic9183Parser::findBlock(const char name[6])` for the low‑level search logic.  
- Block types: `Uic9183Head`, `Uic9183TicketLayout`, `Uic9183Flex`, `Vendor0080BLBlock`, `Vendor0080VUBlock`, `Vendor1154UTBlock`, `Vendor3697OTBlock`.

# setContextDate

# `Uic9183Parser::setContextDate`

---

## Overview

Sets the reference (or “context”) date used by the `Uic9183Parser` when interpreting timestamps that do not include a full date. Many UIC‑9183 segments only carry a time-of-day field; this method provides a baseline `QDateTime` so that time‐only fields can be resolved into complete date/time values during parsing.

---

## Syntax

```cpp
void Uic9183Parser::setContextDate(const QDateTime &dateTime);
```

---

## Parameters

| Name      | Type               | Description                                                                                  |
|-----------|--------------------|----------------------------------------------------------------------------------------------|
| `dateTime`| `const QDateTime&` | The reference date/time. All subsequent time‐only fields encountered by the parser will be resolved against this date. Should represent the intended “current” or “base” date context. |

---

## Return Value

This function does not return a value.

| Return Type | Description                                   |
|-------------|-----------------------------------------------|
| `void`      | No return value. The parser’s internal context date is simply updated. |

---

## Exceptions / Errors

This method does **not** throw exceptions by itself. However, note:

- If `dateTime` is invalid (i.e. `!dateTime.isValid()`), the parser’s behavior for time‐only fields becomes undefined. It is the caller’s responsibility to supply a valid `QDateTime`.
- No other error conditions are generated directly by this setter.

---

## Examples

### Example 1: Using the Current Date/Time as Context

```cpp
#include <QDateTime>
#include "Uic9183Parser.h"

int main()
{
    // Create the parser instance
    Uic9183Parser parser;

    // Use the system’s current date/time as the context
    QDateTime now = QDateTime::currentDateTime();
    parser.setContextDate(now);

    // Proceed with parsing – time-only records will be anchored to 'now'
    parser.parseStream(someDataStream);
    return 0;
}
```

---

### Example 2: Setting a Custom (Historical) Date Context

```cpp
#include <QDateTime>
#include "Uic9183Parser.h"

int main()
{
    // Create the parser instance
    Uic9183Parser parser;

    // Define a historical context date: December 25, 2021 at 08:00
    QDate customDate(2021, 12, 25);
    QTime customTime(8, 0, 0);
    QDateTime christmasMorning(customDate, customTime);

    parser.setContextDate(christmasMorning);

    // Parse records that only include times; they will be stamped 2021‑12‑25
    parser.parseStream(someHistoricStream);
    return 0;
}
```

---

## Notes

- **Initialization Order**  
  Call `setContextDate()` **before** invoking any parsing routines (`parseLine()`, `parseStream()`, etc.). Failing to do so may result in incorrect date computations for time-only entries.
- **Thread Safety**  
  If using `Uic9183Parser` concurrently across threads, ensure that calls to `setContextDate()` and parsing methods are properly synchronized (e.g. via a mutex) to avoid race conditions on the internal context date.
- **Persistence**  
  The context date remains in effect until the parser is destroyed or until you call `setContextDate()` again with a new value.
- **Invalid QDateTime**  
  Passing an invalid `QDateTime` (checked via `QDateTime::isValid()`) will compromise timestamp resolution. Always verify validity if the source of the `QDateTime` is user input or external data.

# parse

```markdown
## `Uic9183Parser::parse`

### Overview
Parses a raw UIC 918.3 data buffer, validates the header, decompresses the embedded zlib payload, and applies protocol-specific workarounds (currently for Renfe 1071) before storing the resulting payload internally. The method prepares the object for further processing of the de-zlibbed UIC 918.3 message.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `data` | `const QByteArray &` | Raw UIC 918.3 packet data. Must contain a valid UIC 918.3 header followed by a zlib-compressed payload. |

### Returns
`void`  
This method does not return a value. Successful execution populates the parser’s internal data buffers (`m_data` and `m_payload`). If parsing fails, the buffers remain empty.

### Exceptions/Errors
- If the header extracted from `data` is invalid (`header.isValid()` returns `false`), the method exits early without modifying internal state.
- Decompression uses zlib; if `inflate()` returns an unexpected result (anything other than `Z_OK` or `Z_STREAM_END`), a warning is logged via `qCWarning(Log)` and the method returns without storing any payload.
- Warnings are logged when the Renfe workaround is applied or when decompression fails.

### Examples
```cpp
QByteArray rawPacket = networkReader.readPacket();
Uic9183Parser parser;

// Example 1: standard parsing
parser.parse(rawPacket);
// Later:
if (!parser.payload().isEmpty()) {
    processPayload(parser.payload());
}

// Example 2: handling invalid packets gracefully
try {
    parser.parse(malformedPacket);
} catch (const std::exception &e) {
    qCWarning(Log) << "Parsing failed:" << e.what();
}
```
*Note: `parse` itself does not throw; wrap calls as necessary if you extend the parser to throw exceptions in your codebase.*

### Notes
- The method first clears previously stored data buffers (`m_data`, `m_payload`) to ensure a clean state for each parse attempt.
- It relies on `Uic9183Header` to validate the incoming packet and locate the compressed message offset.
- Zlib’s `inflate` is configured with default allocators and set to decompress directly into `m_payload`, which initially has a capacity of 4096 bytes. After decompression, the payload is truncated to the actual size.
- A special workaround for Renfe 1071 packets adjusts known malformed header/layout bytes:
  - Removes an unintended extra byte in `U_HEAD`.
  - Corrects `U_TLAY` version and layout type when they do not match expectations, including removing stray trailing bytes.
- Decompression issues or malformed headers result in early exit, leaving `m_payload` empty; callers should check payload size before proceeding.
```

# header

# `header`

## Overview

The `header` function parses raw binary data according to the UIC 9183 protocol and constructs a strongly‑typed `Uic9183Header` object. This header encapsulates all standard fields defined by the UIC‑9183 specification (for example, frame type, version, source/destination addresses, payload length, checksum, etc.), ensuring downstream code can work with validated, self‑describing header information rather than raw bytes.

---

## Function Signature

```cpp
#include <vector>
#include "Uic9183Header.hpp"

/// Parse raw UIC‑9183 data into a header object.
///
/// @param data  Raw byte buffer containing at least the UIC‑9183 header.
/// @return      A populated Uic9183Header object.
/// @throws      std::invalid_argument if `data` is too short or malformed.
Uic9183Header header(const std::vector<uint8_t>& data);
```

---

## Parameters

| Name  | Type                          | Description                                                                                          |
|:------|:------------------------------|:-----------------------------------------------------------------------------------------------------|
| data  | `const std::vector<uint8_t>&` | Raw input buffer. Must contain at least the minimum number of bytes defined by the UIC‑9183 header.  |

---

## Returns

**Type:** `Uic9183Header`  
**Description:**  
A fully‑parsed header object, with each field (e.g., protocol version, message type, source/destination IDs, payload length, checksum) accessible through the `Uic9183Header` API. The returned object is ready for validation, inspection, or further processing.

---

## Exceptions / Errors

| Exception Type              | Condition                                                                                           |
|:----------------------------|:----------------------------------------------------------------------------------------------------|
| `std::invalid_argument`     | Thrown if `data.size()` is less than the minimum header length defined by the UIC‑9183 standard.    |
| `std::invalid_argument`     | Thrown if any mandatory header fields fail validation (e.g., unsupported version, bad checksum).    |

---

## Examples

### Example 1: Basic Parsing

```cpp
#include <iostream>
#include <vector>
#include "Uic9183Header.hpp"

int main() {
    // Raw bytes received from a railcar communication interface:
    std::vector<uint8_t> rawData = {
        0xAB, 0xCD,       // Sync word
        0x01,             // Protocol version
        0x10,             // Message type
        0x00, 0x05,       // Payload length = 5 bytes
        0x02,             // Source address
        0x03,             // Destination address
        // ... (payload and checksum follow)
        0xDE, 0xAD, 0xBE, 0xEF, 0x00,
        0x4F              // Checksum
    };

    try {
        Uic9183Header hdr = header(rawData);
        std::cout << "UIC-9183 Version: " 
                  << static_cast<int>(hdr.version()) << "\n";
        std::cout << "Message Type: " 
                  << static_cast<int>(hdr.messageType()) << "\n";
        std::cout << "Payload Length: " 
                  << hdr.payloadLength() << " bytes\n";
    }
    catch (const std::invalid_argument& ex) {
        std::cerr << "Failed to parse header: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

### Example 2: Validating and Routing Based on Header Fields

```cpp
#include <iostream>
#include <vector>
#include "Uic9183Header.hpp"
#include "Router.hpp"  // hypothetical message router

void processRailcarData(const std::vector<uint8_t>& buffer) {
    try {
        auto hdr = header(buffer);
        
        // Validate supported protocol version
        if (hdr.version() != Uic9183Header::SupportedVersion) {
            throw std::invalid_argument("Unsupported UIC-9183 protocol version");
        }

        // Route message based on destination address
        Router::routeMessage(hdr.destination(), buffer.data() + hdr.size(), hdr.payloadLength());
    }
    catch (const std::invalid_argument& err) {
        std::cerr << "[ERROR] Header parsing/validation failed: " << err.what() << "\n";
    }
}
```

---

## Notes

- **Header Size:** The UIC‑9183 header has a fixed minimum length (e.g., 8 or 12 bytes, depending on optional fields). Calling `header(data)` with fewer bytes immediately throws `std::invalid_argument`.
- **Endianness:** All multi‑byte numeric fields are parsed in network (big‑endian) byte order, per the UIC‑9183 specification.
- **Checksum Verification:** By default, the constructor invokes checksum validation. If the checksum does not match, parsing aborts with `std::invalid_argument("Checksum mismatch")`.
- **Extensibility:** Future versions of UIC‑9183 may introduce new header fields. The `Uic9183Header` class is designed to handle unknown/optional fields gracefully, providing accessors for core fields and raw access for extension data.
- **Thread Safety:** The `header` function and `Uic9183Header` object are stateless and thread‑safe; multiple threads may parse different buffers concurrently without synchronization.

---

*End of Documentation*

# isValid

# `Uic9183Parser::isValid()`

## Overview

The `isValid()` method provides a quick check to determine whether the `Uic9183Parser` instance currently holds any parsed UIC 9183 payload data. Internally, it verifies that the parser’s payload buffer is not empty. This check is typically used after invoking a parse routine to ensure that subsequent field‐extraction calls are safe.

---

## Declaration

```cpp
bool Uic9183Parser::isValid() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| –         | –    | No parameters. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | `true` if the internal payload buffer is non-empty (i.e. the parser has data to work with);<br>`false` if the payload buffer is empty. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw. It performs a simple in-memory check and reports the result via its boolean return value.

---

## Examples

### Example 1: Verifying parse success before accessing fields

```cpp
Uic9183Parser parser;
QByteArray rawData = /* raw UIC 9183 message received over network */;

parser.parse(rawData);
if (parser.isValid()) {
    // It’s safe to extract individual fields now
    QString trainId = parser.trainId();         // hypothetical accessor
    int departurePlatform = parser.platform();
    // ... further processing ...
} else {
    qWarning() << "UIC 9183 parse failed or payload is empty.";
}
```

### Example 2: Guarding payload retrieval in a helper function

```cpp
void handleUic9183Message(const QByteArray& message) {
    Uic9183Parser parser;
    parser.parse(message);

    if (!parser.isValid()) {
        qDebug() << "No valid payload, aborting.";
        return;
    }

    // Retrieve raw payload for low‐level processing
    QByteArray payload = parser.payload();
    processRawPayload(payload);
}
```

---

## Notes

- **Lightweight check**: Internally implemented as `!d->m_payload.isEmpty()`, this call runs in O(1) time and does not re-parse or inspect any individual fields.
- **Not full validation**: A non-empty payload indicates only that some data was parsed; it does **not** guarantee full syntactic or semantic conformance to the UIC 9183 specification.
- **`const` method**: Marked `const`, so it can be called on `const` references or pointers to `Uic9183Parser`.
- **Precondition**: Call your parser’s `parse(...)` (or equivalent) method before `isValid()`, otherwise you will always get `false`.

# pnr

```markdown
# `Uic9183Parser::pnr`

## Overview
Retrieves the Passenger Name Record (PNR) from the parsed UIC 9183 document data. The function first inspects the header block for an issuer-specific ticket key, applying issuer-specific trimming rules so that the returned PNR matches what is printed on physical tickets (e.g., DB, SNCB, NS). If no valid header or issuer-specific key is available, it falls back to extracting the PNR from the flexible block content. If all attempts fail, an empty `QString` is returned.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `QString`
- **Description:** The extracted PNR string. If no valid PNR can be determined from any block, an empty string is returned.

## Exceptions / Errors
- This method does not throw exceptions. It gracefully falls back to alternative sources and ultimately returns an empty string if extraction fails.

## Examples

```cpp
Uic9183Parser parser(dataStream);
QString pnr = parser.pnr();
if (!pnr.isEmpty()) {
    qDebug() << "Extracted PNR:" << pnr;
} else {
    qDebug() << "PNR not available in document.";
}
```

```cpp
if (const auto pnrValue = ticketParser.pnr(); !pnrValue.isEmpty()) {
    bookingSystem.updatePnr(pnrValue);
} else {
    bookingSystem.logMissingPnr(ticketIdentifier);
}
```

## Notes
- The method prioritizes the `Uic9183Head` block. It trims issuer-specific ticket keys:
  - German domestic (issuer `80`): returns the first 6 characters when the key matches the expected pattern (dash at position 6 and digit at position 7).
  - German international domestic portion: returns the first 9 characters when the key ends with `"0101"` and has length 13.
  - Belgian (SNCB, issuer `1088`) and Dutch (NS, issuer `1184`): returns the first 7 characters when the key contains an underscore at position 7 followed by a digit.
- If no header-based key is valid, the method checks the `Uic9183Flex` block and uses `FcbExtractor::pnr()` to obtain the PNR from the flexible content block (FCB).
- The function ensures that the returned PNR matches the formatting expected from printed tickets, improving interoperability with downstream ticketing systems.
```

# name

# `Uic9183Parser::name()`

```cpp
QString Uic9183Parser::name() const;
```

---

## Overview

Retrieves the “ticket name” (i.e. the human‑readable title) from a parsed UIC 918.3 data stream. This function probes the internal blocks in a specific order of precedence:

1. **ERA FCB**: Uses the Flexible Control Block (FCB) extractor to get the ticket name.
2. **DB Vendor Block**: Falls back to a vendor‐specific subblock (`Vendor0080BLBlock`, subblock `"001"`) and decodes it as UTF‑8.
3. **RCT2**: As a final fallback, reads the title field from an RCT2 ticket block.
4. **Empty QString**: If none of the above yield a non‑empty string, returns an empty `QString`.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Return Value

| Type     | Description                                                                 |
|----------|-----------------------------------------------------------------------------|
| `QString`| The ticket’s human‑readable name. Returns an empty `QString` if no name was found in any of the supported blocks. |

---

## Exceptions / Error Handling

- This function **does not** throw exceptions.
- If no valid block or subblock yielding a non‐empty name is found, it **silently** returns an empty `QString`.
- Any malformed block or missing content is effectively treated as “no name found.”

---

## Examples

### Example 1: Basic Usage

```cpp
#include "uic9183parser.h"

void printTicketName(const QByteArray &rawData)
{
    Uic9183Parser parser(rawData);
    QString ticketName = parser.name();

    if (!ticketName.isEmpty()) {
        qDebug() << "Ticket Name:" << ticketName;
    } else {
        qDebug() << "No ticket name found in the data.";
    }
}
```

### Example 2: Integrating into a GUI Application

```cpp
// Assume we have loaded the raw data from a file or network
QByteArray rawStream = loadUic9183Data("ticket.bin");

// Create parser and update a QLabel in a Qt GUI
Uic9183Parser parser(rawStream);
QLabel *lblTicketTitle = new QLabel;
lblTicketTitle->setText(parser.name().isEmpty()
    ? QStringLiteral("Unknown Ticket Title")
    : parser.name());
lblTicketTitle->show();
```

---

## Notes

- **Search Order Matters**  
  The order of checks is intentional:  
  1. **FCB** (Flex block) often has the most accurate, standardized name.  
  2. **Vendor DB block** may contain localized or custom titles.  
  3. **RCT2** is used for legacy tickets where the above blocks are absent.  
- **Empty Return**  
  Returning an empty `QString` is an explicit signal that no valid name was found; callers should always test for `.isEmpty()` before using the string.
- **UTF‑8 Decoding**  
  Vendor subblock content is assumed to be UTF‑8. If the block is not valid UTF‑8, garbled text may appear or the result may be empty.
- **Zero Side‑Effects**  
  `name()` is a `const` method and does not modify the parser’s internal state.

---

*Document version: 1.0 · Last updated: 2023‑11‑29*

# carrierId

```markdown
# `carrierId`

## Overview
`Uic9183Parser::carrierId()` resolves the carrier identifier embedded within a UIC-9183 message. It inspects several possible locations in priority order—`Uic9183Head`, the flexible block (`Uic9183Flex`), and finally the parsed header—to return the most authoritative issuer/company identifier available. This helper is useful for routing, auditing, or logging logic that needs to know which operator produced or signed the message.

## Parameters
This method takes no arguments.

## Returns
**Type:** `QString`  
**Description:**  
The resolved carrier identifier as a string. The value is extracted from the first successfully parsed block that provides an issuer/company code:
1. `issuerCompanyCodeString()` from the `Uic9183Head` block (if present and valid).
2. `FcbExtractor::issuerId()` from the `Uic9183Flex` block’s FCB data, provided the extracted identifier isn’t empty.
3. `signerCompanyCode()` from the parsed header as a fallback.

## Exceptions / Errors
- May propagate exceptions thrown by `header()` (e.g., `std::invalid_argument`) if the underlying buffer is malformed, too short, or fails checksum validation.
- Assumes `findBlock<T>()` and related helpers do not throw; if they do in your implementation, those exceptions will also propagate.

## Examples

### Example 1: Simple Carrier Lookup

```cpp
Uic9183Parser parser(rawMessageBuffer);
try {
    QString carrier = parser.carrierId();
    qDebug() << "Carrier ID:" << carrier;
}
catch (const std::invalid_argument& err) {
    qWarning() << "Failed to parse UIC-9183 message:" << err.what();
}
```

### Example 2: Routing Based on Carrier

```cpp
void handleMessage(const QByteArray& buffer) {
    Uic9183Parser parser(buffer);

    try {
        const QString carrier = parser.carrierId();
        if (carrier == "RAILCORP") {
            routeToRailCorpHandler(parser);
        } else {
            routeToDefaultHandler(parser);
        }
    }
    catch (const std::invalid_argument& ex) {
        qWarning() << "Message dropped due to header parsing error:" << ex.what();
    }
}
```

## Notes
- The method inspects blocks in order of decreasing specificity: head block first, then the flexible block’s FCB data, and finally the general header. This ensures the most precise issuer identifier is returned when available.
- When multiple identifiers are present, they should all refer to the same carrier; otherwise, the caller may need to reconcile discrepancies based on domain knowledge.
- Because it relies on `header()`, ensure the underlying data buffer remains valid for the lifetime of the parser and contains at least a full, well-formed UIC-9183 header.
- The returned `QString` may be empty only if all fallback sources are missing or empty, which typically indicates an incomplete or non-compliant message.

# issuer

# `Uic9183Parser::issuer`

Extracts and returns an `Organization` descriptor for the message issuer (carrier), combining any detailed FCB‑derived information with a normalized UIC‑prefixed identifier.

---

## Overview

`issuer()` inspects the parsed UIC‑9183 message for an optional flexible block (`Uic9183Flex`). If present and valid, it delegates to `FcbExtractor::issuer()` to populate carrier details (e.g., name, address, additional IDs) from the FCB payload. Regardless of whether the flexible block was found, it then _always_ sets (or overrides) the organization’s identifier to the canonical form:

```
uic:<carrierId>
```

where `<carrierId>` is resolved via `Uic9183Parser::carrierId()`. This ensures downstream logic can unambiguously identify the carrier/operator that produced or signed the message.

---

## Declaration

```cpp
Organization issuer() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

**Type:** `Organization`

**Description:**  
An `Organization` object representing the message issuer.  
- If a `Uic9183Flex` block with valid FCB data exists, the returned object will include all fields extracted by `FcbExtractor::issuer()` (e.g., legal name, address, alternate IDs).  
- In all cases, `issuer.identifier()` is set to the string `"uic:" + carrierId()`, ensuring a consistent UIC‑prefixed carrier code.

---

## Exceptions / Errors

`issuer()` itself does not explicitly throw, but can propagate exceptions from its dependencies:

- **`carrierId()`**  
  May throw (for example, `std::invalid_argument`) if the underlying header or blocks are malformed, too short, or fail checksum/validation.
- **`findBlock<Uic9183Flex>()`**  
  Depends on your implementation; if it throws on buffer errors or invalid state, those exceptions will bubble up.
- **`FcbExtractor::issuer()`**  
  May throw parsing or validation errors if the flexible block’s FCB content is not well‑formed.

---

## Examples

### Example 1: Simple Issuer Lookup

```cpp
#include <QDebug>
#include "Uic9183Parser.h"

void logIssuerInfo(const QByteArray& rawMessage) {
    Uic9183Parser parser(rawMessage);

    try {
        Organization org = parser.issuer();
        qDebug() << "Issuer Identifier:" << org.identifier();
        qDebug() << "Issuer Name:"       << org.name();
        qDebug() << "Issuer Address:"    << org.address();
    }
    catch (const std::exception& ex) {
        qWarning() << "Failed to extract issuer:" << ex.what();
    }
}
```

### Example 2: Routing Based on Carrier Prefix

```cpp
void routeMessageByIssuer(const QByteArray& rawMessage) {
    Uic9183Parser parser(rawMessage);
    try {
        Organization issuerOrg = parser.issuer();
        const QString id = issuerOrg.identifier();  // e.g. "uic:RAILCORP"

        if (id == "uic:RAILCORP") {
            routeToRailCorpHandler(parser);
        }
        else if (id == "uic:TRANSNAT") {
            routeToTransNational(parser);
        }
        else {
            routeToDefaultHandler(parser);
        }
    }
    catch (const std::invalid_argument& ia) {
        qWarning() << "Invalid UIC‑9183 message, dropping:" << ia.what();
    }
}
```

---

## Notes

- **Priority of data sources**  
  1. If a `Uic9183Flex` block is found and valid, its FCB payload defines the bulk of the `Organization` fields via `FcbExtractor::issuer()`.  
  2. Regardless of FCB presence, the identifier is _always_ overwritten with `"uic:" + carrierId()`.
- **Identifier format**  
  The `"uic:"` prefix helps distinguish UIC carrier codes from other identifier schemes (e.g., IATA, ICAO). Consumers should rely on `Organization::identifier()` for unique lookups.
- **Message buffer lifetime**  
  Because `issuer()` may internally call `findBlock<>`, `carrierId()`, and FCB extractors that reference the original message buffer, ensure the `Uic9183Parser` outlives any operations that depend on its parsed data.
- **Incomplete messages**  
  If neither a valid FCB block nor a header‐derived carrier ID can be obtained, `issuer().identifier()` will still be set to `"uic:"` followed by whatever (possibly empty) string `carrierId()` returned. An empty carrier code typically signals a malformed or non‑compliant message.

# validFrom

## `validFrom`

### Overview
`Uic9183Parser::validFrom()` determines the earliest valid-from timestamp for a parsed UIC 918.3 ticket. The function inspects multiple ticket blocks and vendor-specific metadata (ERA FCB, DB vendor block, ÖBB vendor block, Czech Railways (CD) block, and the RCT2 dataset) to derive the most accurate `QDateTime` from which the ticket is valid. When necessary, it applies timezone normalization and century correction to comply with ticketing conventions.

### Parameters
This method takes no parameters.

### Returns
`QDateTime` – A populated `QDateTime` representing the ticket’s start validity time when available; otherwise, it returns an invalid `QDateTime` (`QDateTime{}`).

### Exceptions / Errors
- The function does not throw exceptions.
- If no valid source provides the date/time, it gracefully returns an invalid `QDateTime`.
- The ÖBB block may contain malformed JSON or a non-parsable date string; in those cases, the parsed `QDateTime` is invalid and the method continues searching other blocks.

### Examples

#### Example 1: Retrieving validity from an ERA FCB block
```cpp
Uic9183Parser parser(ticketData);
const QDateTime validity = parser.validFrom();
if (validity.isValid()) {
    qDebug() << "Ticket is valid from:" << validity.toString(Qt::ISODate);
} else {
    qWarning() << "No valid-from timestamp available.";
}
```
If the ticket contains an ERA Flexible Control Block (FCB) with a valid date, that timestamp is returned immediately.

#### Example 2: Falling back to RCT2 data
```cpp
Uic9183Parser parser(ticketDataWithRCT2);
const QDateTime validity = parser.validFrom();
qDebug() << "Derived validity:" << validity.toString("yyyy-MM-dd hh:mm");
```
When ERA, vendor, and ÖBB blocks do not yield values, the method evaluates the RCT2 block. If only the year is known or outbound details are wildcarded, it constructs a fallback `QDateTime`.

### Notes
- **Block priority**: The method checks blocks in the following order: ERA FCB, DB vendor block, ÖBB vendor block (`118199`), CD vendor block (`Vendor1154UTBlock`), and RCT2. Once a valid date is found, it is returned immediately.
- **Vendor-specific handling**:
  - The DB block returns a date at midnight (time `00:00:00`).
  - The ÖBB block stores dates in `yyMMddhhmm` format; if the parsed year is before 2000, 100 years are added to account for two-digit years.
  - The ÖBB time is normalized to UTC.
  - The CD block uses the format `dd.MM.yyyy hh:mm`.
- **RCT2 fallback**: If the first day of validity reflects only a year or defaults to January 1st with wildcard stations, outbound departure times are used if available.
- **Return value when undefined**: If no block provides a valid timestamp, the function returns an invalid `QDateTime`, signaling that no start date could be determined.

# lidUntil()

```markdown
# `validUntil()`

## Overview
`validUntil()` determines the expiration date/time of the ticket currently parsed by the `Uic9183Parser`. It inspects several possible metadata blocks (ERA FCB, vendor-specific blocks, RCT2 layout text) to find whichever source provides a valid “valid until” timestamp. If no source yields a valid date/time, an invalid `QDateTime` is returned.

Documents inspected (in order):
1. **ERA FCB block** – Preferred when available; uses `FcbExtractor::validUntil`.
2. **Vendor 0080 (DB)** – Uses the first order block’s `validTo` date, interpreting the time as `23:59:59`.
3. **Vendor 118199 (ÖBB)** – Parses a JSON block containing field `B` in `yyMMddhhmm` format; automatically adjusts years before 2000 and treats time zone as UTC.
4. **Vendor 1154 (CD)** – Looks for a “DO” sub-block and parses `dd.MM.yyyy hh:mm`.
5. **RCT2 layout text** – Fallback that parses the validity range text from the ticket layout or, if unavailable, uses `rct2.outboundArrivalTime()`.

## Parameters
This method does not take any parameters.

## Returns
- **Type**: `QDateTime`
- **Description**: The derived “valid until” timestamp. If no valid date/time can be determined from the available blocks, returns an invalid `QDateTime`.

## Exceptions / Errors
- No exceptions are thrown directly; however, malformed block data (e.g., invalid JSON, improperly formatted date strings) will simply cause that specific branch to fail to produce a value, and the method will continue to the next source.
- Consumers should check `isValid()` on the returned `QDateTime` before using it.

## Examples

### Example 1: Querying a valid ticket
```cpp
Uic9183Parser parser(ticketData);
QDateTime expiration = parser.validUntil();
if (expiration.isValid()) {
    qDebug() << "Ticket valid until:" << expiration.toString(Qt::ISODate);
} else {
    qWarning() << "Unable to determine ticket validity.";
}
```

### Example 2: Comparing with current time
```cpp
acme::TicketValidator validator(parser);
if (validator.isTicketEnabled() && parser.validUntil() > QDateTime::currentDateTimeUtc()) {
    // proceed with travel validation
} else {
    // prompt the user to renew the ticket
}
```

## Notes
- Cached block contents (e.g., ERA FCB) are queried through helper methods such as `findBlock<>` and `rct2Ticket()`.
- The method enforces a `23:59:59` cutoff time for vendor blocks that only provide a date (DB vendor block and RCT2 text).
- ÖBB block parsing adds 100 years to dates before 2000, because the encoded year is two digits.
- Time zones are normalized as appropriate: ÖBB block results are converted to UTC, while others rely on `QDateTime` defaults (typically local time if not otherwise specified).
- The method prioritizes blocks in the order specified above to reflect documented contract behaviors by various vendors and the ERA TAP TSI Annex.

# on() c

## Overview
`Uic9183Parser::person()` inspects different sections of a ticket to construct a `Person` object representing the passenger’s name. It queries multiple vendor-specific blocks (ERA FCB, Deutsche Bahn, Czech vendors, RCT2) in a prioritized order and returns as soon as it finds sufficient name data. This method encapsulates the logic required to handle optional or incomplete name information across the supported ticket formats.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `Person`
- **Description:** A `Person` instance populated with the passenger’s given and/or family name as extracted from the ticket’s available data blocks. If no name is found in any of the checked blocks, an empty/default `Person` object is returned.

## Exceptions / Errors
This function does not throw exceptions. It performs safe lookups on ticket blocks and simply returns an empty `Person` if no valid name information can be obtained.

## Examples

```cpp
Uic9183Parser parser(ticketData);
Person passenger = parser.person();
if (!passenger.familyName().isEmpty() || !passenger.givenName().isEmpty()) {
    qDebug() << "Passenger:" << passenger.toString();
} else {
    qDebug() << "Passenger name not available.";
}
```

```cpp
auto parser = std::make_unique<Uic9183Parser>(rawTicket);
Person person = parser->person();
if (!person.isEmpty()) {
    profile.updateName(person);
} else {
    logWarning("Unable to extract passenger name from UIC-9183 ticket.");
}
```

## Notes
- The method first tries to extract the name from the ERA FCB block (`Uic9183Flex`) using `FcbExtractor`.
- If the FCB data is missing or empty, it then checks the Deutsche Bahn (`Vendor0080BLBlock`) for sub-blocks `028` (given/family name separated by ‘#’) and `023` (full name).
- It continues by inspecting Czech vendor blocks (`Vendor1154UTBlock`, `Vendor3697OTBlock`) for sub-blocks `KJ` or `JP`.
- Finally, it falls back to RCT2 ticket data (`rct2Ticket()`) looking for a passenger name.
- The search stops at the first block that yields a non-empty name to avoid overwriting earlier, possibly more reliable data.
- The function uses UTF-8 decoding when needed to ensure correct handling of international characters.

# oundDepartureStation() c

```markdown
# `Uic9183Parser::outboundDepartureStation()`

Retrieves the outbound departure station information from a UIC 918.3‐formatted ticket. This method probes three different data sources—in priority order—until it finds valid station details:

1. **RTC2 ticket layout**  
2. **DB Vendor Block (Vendor0080BLBlock)**  
3. **ERA FCB transport document (Uic9183Flex)**  

---

## Table of Contents

- [Overview](#overview)  
- [Signature](#signature)  
- [Parameters](#parameters)  
- [Returns](#returns)  
- [Exceptions / Error Handling](#exceptions--error-handling)  
- [Examples](#examples)  
- [Notes](#notes)  

---

## Overview

The `outboundDepartureStation()` function inspects the parsed ticket data (RTC2 layout, proprietary DB vendor block, and ERA FCB blocks) to build a `TrainStation` object representing the departure station on the outbound journey. It sets both the station’s name and, when available, its IBNR identifier.

---

## Signature

```cpp
TrainStation Uic9183Parser::outboundDepartureStation() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

**Type:** `TrainStation`

A `TrainStation` object populated with:

- **Name**: the human‑readable station name (if found).
- **Identifier**: the IBNR (International Station Numbering Register) code prefixed with `ibnr:` when available.

If no valid station data is found in any block, an empty `TrainStation` (default‑constructed) is returned.

---

## Exceptions / Error Handling

This method does **not** throw exceptions.  

- All lookups (`rct2Ticket()`, `findBlock<…>()`) are guarded by `isValid()` / `!isNull()` checks.
- Any missing or malformed sub‐blocks simply result in skipping that data source.
- If no source yields data, the returned `TrainStation` remains in its default state (empty name and identifier).

---

## Examples

```cpp
#include "Uic9183Parser.h"
#include "TrainStation.h"
#include <iostream>

int main()
{
    // Assume `rawData` contains UIC 918.3 ticket bytes
    std::vector<uint8_t> rawData = loadTicketFromFile("ticket.bin");
    Uic9183Parser parser(rawData);

    // Example 1: Typical usage
    TrainStation outbound = parser.outboundDepartureStation();
    std::cout << "Outbound Departure Station: "
              << outbound.name().toStdString()
              << " (ID: " << outbound.identifier().toStdString() << ")\n";

    // Example 2: Checking for a valid IBNR identifier
    if (!outbound.identifier().isEmpty()) {
        std::cout << "Station IBNR found: " << outbound.identifier().toStdString() << "\n";
    } else {
        std::cout << "No IBNR identifier available for this station.\n";
    }

    return 0;
}
```

```cpp
// Example 3: Integrating with higher‑level ticket processing
void processTicket(const std::vector<uint8_t>& rawBytes)
{
    Uic9183Parser parser(rawBytes);
    TrainStation dep = parser.outboundDepartureStation();
    if (!dep.name().isEmpty()) {
        session.setAttribute("departureStationName", dep.name());
        session.setAttribute("departureStationId",   dep.identifier());
    } else {
        session.logWarning("Could not determine outbound departure station.");
    }
}
```

---

## Notes

1. **Priority Order**  
   - **RTC2** layout is checked first via `rct2Ticket().outboundDepartureStation()`.
   - Next, the DB vendor block (`Vendor0080BLBlock`) may override the name if sub‐block `"015"` exists.
   - From the same vendor block, sub‐block `"035"` (if ≤7 bytes) is used to derive the IBNR, with a hard‑coded country prefix (`"ibnr:8000000"`).
   - Finally, if an ERA FCB (`Uic9183Flex`) transport document is present, it populates the station via `FcbExtractor::readDepartureStation()`.

2. **IBNR Formatting**  
   - The code preloads `QStringLiteral("ibnr:8000000")`, then replaces the trailing characters with the content of sub‑block `"035"`.
   - This handles cases where the country code (“80”) and leading zeros have been stripped by the ticket vendor.

3. **Graceful Degradation**  
   Missing or invalid blocks do not raise errors—this method simply returns an empty `TrainStation` if no station info is found.

4. **Thread Safety**  
   Assuming `Uic9183Parser` holds immutable parsed data after construction, this const method is thread‑safe.

5. **Extensibility**  
   - If new ticket layouts or vendor blocks are introduced, insert additional checks in priority order.
   - Ensure `isValid()` / `!isNull()` guards remain in place to avoid undefined behavior on missing data.

---

*Document version: 1.0 — Generated on YYYY‑MM‑DD*  
```



# oundArrivalStation() c

# `Uic9183Parser::outboundArrivalStation`

## Overview
`outboundArrivalStation()` retrieves the arrival station information for the outbound journey described in the parsed UIC 9183 ticket structure. It merges station metadata from RTC2 tickets, Vendor 0080 blocks, and ERA FCB flex transport documents, ensuring the most authoritative data is used when available. The method returns a populated `TrainStation` object reflecting the destination of the outbound leg.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `TrainStation`
- **Description:** A `TrainStation` instance representing the outbound arrival station. The station’s name and identifier (IBNR) are filled from the first available valid source, with fallback precedence from RTC2 ticket layout, Vendor 0080 sub-blocks, and ERA FCB transport documents.

## Exceptions / Errors
- The method itself does not throw explicit exceptions.
- If no valid data blocks are present, the returned `TrainStation` may remain in its default (possibly empty) state.
- Implicit errors may arise if dependent blocks (`rct2Ticket`, `findBlock`, `Uic9183Flex`, etc.) internally throw, but such behavior is dictated by their implementations.

## Examples

### Example 1: Parsing RTC2 ticket data

```cpp
Uic9183Parser parser(ticketBlob);
TrainStation arrival = parser.outboundArrivalStation();
if (!arrival.name().isEmpty()) {
    qDebug() << "Outbound arrival station:" << arrival.name();
}
```

In this scenario, the parser prioritizes the RTC2 layout and populates the station name accordingly. If the RTC2 block is valid, it avoids further overrides unless Vendor 0080 provides more precise information.

### Example 2: Extracting IBNR from Vendor 0080 block

```cpp
Uic9183Parser parser(ticketBlob);
TrainStation arrival = parser.outboundArrivalStation();
if (!arrival.identifier().isEmpty()) {
    qDebug() << "Arrival IBNR:" << arrival.identifier();
}
```

When a Vendor 0080 block containing sub-block `036` exists (and has no more than 7 characters), the method constructs the full IBNR using the country code prefix `8000000`, replacing the trailing digits with the sub-block content. This provides a normalized identifier for systems requiring strict IBNR formatting.

## Notes
- The method follows a layered extraction strategy: it first attempts to load station names from the RTC2 ticket layout, then checks Vendor 0080 block sub-blocks (`016` for the name, `036` for the IBNR), and finally, as a fallback, reads from the ERA FCB transport documents.
- The identifier parsing assumes `sblock.contentSize() <= 7` to ensure valid substitution into the `ibnr:8000000` template; longer blocks are ignored to prevent malformed identifiers.
- `FcbExtractor::readArrivalStation` is invoked only if a flex block indicates the presence of transport documents, using the first document to derive arrival details.
- The returned `TrainStation` is always valid but may have empty fields if no source provided the data.

# rnDepartureStation() c

# `Uic9183Parser::returnDepartureStation`

Retrieves the return‐trip departure station (i.e. the station where the return journey originates) from a parsed UIC 918.3 ticket. The logic covers multiple ticket‐layout variants (RTC2, DB vendor block, ERA FCB block) and applies the appropriate data fields to populate a `TrainStation` object (name and optional identifier).

---

## Overview

`returnDepartureStation()` examines the internal ticket data (parsed blocks) in the following order:

1. **RTC2 ticket layout**  
2. **DB vendor block** (`Vendor0080BLBlock`, sub‐block `"017"`)  
3. **ERA FCB block** (`Uic9183Flex` / `OpenTicketData`)  

Depending on which layout is valid, it sets the station name, and—if possible—also sets the station identifier. If no valid data is found, the method returns a default‐constructed `TrainStation` (empty name and identifier).

---

## Method Signature

```cpp
TrainStation Uic9183Parser::returnDepartureStation() const;
```

---

## Parameters

This method takes **no** parameters:

| Name | Type | Description |
| :--- | :--- | :---------- |
| —    | —    | —           |

---

## Return Value

| Type           | Description                                                                                           |
| :------------- | :---------------------------------------------------------------------------------------------------- |
| `TrainStation` | A `TrainStation` instance representing the return departure station.                                 |
|                | - If a valid station is found, its `.name()` and (optionally) `.identifier()` will be populated.      |
|                | - If no station data is available, returns a default‐constructed `TrainStation` (empty fields).       |

---

## Exceptions / Error Handling

- **No exceptions are thrown** directly by `returnDepartureStation()`.  
- If underlying block‐parsing routines (`rct2Ticket()`, `findBlock<>`, etc.) detect malformed data, they may throw or flag errors according to their own contracts—consult those methods for specific exception behavior.  
- In the absence of valid station data, the method silently returns an empty `TrainStation`. Ensure callers check `.isValid()` (or `.name().empty()`) to detect missing information.

---

## Usage Examples

### Example 1: Simple Retrieval

```cpp
#include "Uic9183Parser.h"
#include "TrainStation.h"

// Assume 'rawTicketData' is a byte array / buffer containing a UIC 918.3 ticket.
Uic9183Parser parser(rawTicketData);

TrainStation returnStation = parser.returnDepartureStation();
if (returnStation.isValid()) {
    std::cout << "Return Departure Station: "
              << returnStation.name()
              << " (ID: " << returnStation.identifier() << ")\n";
} else {
    std::cout << "No return departure station found in ticket.\n";
}
```

### Example 2: Integrating with Journey Planner

```cpp
#include "Uic9183Parser.h"
#include "JourneyPlanner.h"

// Parse the ticket
Uic9183Parser ticketParser(ticketBytes);
TrainStation depStation = ticketParser.returnDepartureStation();

// Plan a connecting journey from the return departure station
if (depStation.isValid()) {
    JourneyPlanner planner;
    planner.setOrigin(depStation.name(), depStation.identifier());
    planner.setDestination("Central Station", "8000105"); // example ID
    planner.findConnections(/* dateTime= */ nextWednesdayAt10AM);
    // ...
}
```

---

## Implementation Notes

1. **RTC2 Layout**  
   - `rct2Ticket().isValid()`: if true, uses `rtc2.returnDepartureStation()` to populate `station.name()`.

2. **DB Vendor Block (Vendor0080BLBlock)**  
   - Looks for sub‐block `"017"`.  
   - Sets `station.name()` from the sub‐block’s string.  
   - If the outbound arrival station name matches this name, also sets `station.identifier()` to the outbound arrival’s identifier.

3. **ERA FCB Block (Uic9183Flex / OpenTicketData)**  
   - Checks `flex.hasTransportDocument()`.  
   - Visits the first `transportDocument` via a `VariantVisitor` over `FCB_VERSIONED(OpenTicketData)`.  
     - If a return description is explicitly set (`returnIncluded && returnDescriptionIsSet()`), uses UTF‑8 station name and resolves the identifier via `FcbUtil::fromStationIdentifier()`.  
     - Otherwise, if only `returnIncluded` is set and the outbound arrival name matches the station name, reuses the outbound arrival identifier.  
   - Invokes `FcbExtractor::fixStationCode(station)` to enforce consistency of station codes (e.g. normalize leading zeros).

4. **Default Return**  
   - In all cases, a `TrainStation station;` is declared at the top and returned at the end. If none of the branches populate it, the caller receives an empty/default station.

---

### See Also

- `Uic9183Parser::outboundArrivalStation()`
- `Uic9183Parser::rct2Ticket()`
- `Vendor0080BLBlock`
- `Uic9183Flex` / `OpenTicketData`
- `FcbUtil::fromStationIdentifier()`
- `FcbExtractor::fixStationCode()`

# rnArrivalStation() c

```markdown
# Documentation: `rnArrivalStation() const`

## Overview
`rnArrivalStation()` determines and returns the arrival station that corresponds to the return leg of the ticket data parsed by `Uic9183Parser`. It inspects multiple ticket formats—RTC2, vendor-specific blocks, and ERA FCB flex blocks—to resolve the final arrival station name and identifier, applying fallbacks and corrections where appropriate.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `TrainStation`
- **Description:** A `TrainStation` object representing the arrival station inferred from the parsed ticket data. The station’s name is populated from the first relevant data source (RTC2, vendor block, or ERA FCB), and the identifier is synchronized with the outbound departure when necessary. ERA FCB data is further normalized via `FcbExtractor::fixStationCode`.

## Exceptions/Errors
- This method does not throw exceptions directly. Any underlying parsing or data-access errors are assumed to be handled by the invoked helpers (`rct2Ticket()`, `findBlock<>`, etc.). If those helpers throw, the exception will propagate as per their contracts.
- Invalid or missing return data leads to an empty `TrainStation` (default constructed) being returned.

## Examples

### Example 1: RTC2 ticket format
```cpp
Uic9183Parser parser(ticketData);
TrainStation arrival = parser.returnArrivalStation();
// `arrival` now reflects the RTC2 return station name if available.
```

### Example 2: ERA FCB flex block fallback
```cpp
Uic9183Parser parser(ticketDataWithEraFlex);
TrainStation arrival = parser.returnArrivalStation();
// If ERA FCB return details are present, the station name/identifier is populated
// and normalized via FcbExtractor::fixStationCode.
```

## Notes
- The method gives priority to RTC2 layout data. If that data is valid, the station name is set directly.
- For DB vendor layout, a vendor block (`Vendor0080BLBlock`) is inspected for the sub-block `"018"` to override the station name; the station identifier is retained from the outbound departure station if the names match.
- ERA FCB logic handles `OpenTicketData` by checking the `returnIncluded` flag and, when provided, uses `returnDescription` to set both the station name and identifier. If a name match with the outbound station is found without a detailed return description, the identifier is copied from the outbound departure.
- Before returning, ERA FCB station codes are normalized through `FcbExtractor::fixStationCode()` to ensure consistent formatting.
- In the absence of valid return information across all supported formats, an empty `TrainStation` is returned.
```

# ingType() c

```markdown
### Overview
`Uic9183Parser::seatingType()` determines the passenger class (seat category) stored within an UIC 9183 message. It attempts to derive this information from multiple blocks in priority order: the flex block, then Vendor 0080 block 014, and finally the RCT2 ticket data. This method encapsulates the heuristics that interpret the different ways seating class may be encoded in the message.

### Parameters
This method takes no parameters.

### Returns
- **Type:** `QString`
- **Description:** The identified seating class (e.g., "1", "2", or "S2"). If no seating class can be found in any of the inspected sections, it returns an empty `QString`.

### Errors/Exceptions
- **None:** This method does not throw exceptions. It safely checks each block’s availability before accessing it, and if the expected data is not present, it simply falls through to the next source. If no valid data is found, it returns an empty string.

### Examples
```cpp
Uic9183Parser parser(payload);
QString seatClass = parser.seatingType();
if (!seatClass.isEmpty()) {
    qDebug() << "Passenger class:" << seatClass;
} else {
    qDebug() << "Seating class could not be determined.";
}
```

```cpp
// Example showing fallback to Vendor 0080 block 014
Uic9183Parser parser(payload);
QString seatClass;
if (const auto flex = parser.findBlock<Uic9183Flex>(); flex.isValid()) {
    // Assume FcbExtractor returns empty for this example
}
if (seatClass.isEmpty()) {
    seatClass = parser.seatingType(); // should read from Vendor 0080 block
}
```

### Notes
- The method first checks the `Uic9183Flex` block and relies on `FcbExtractor::seatingType()` which may already interpret the class properly.
- If the flex block doesn’t yield results, it inspects the Vendor 0080 block number “014”. Historically, this block might prefix class with an `S` character, so the implementation strips that prefix to normalize the value.
- Lastly, if both of the above sources are unavailable or empty, it falls back to the `rct2Ticket()`’s `outboundClass()` method.
- Because the method returns an empty string when no data is found, callers should always check whether the result is empty before using it.
```

# etLayout() c

```markdown
# `Uic9183Parser::ticketLayout() const`

Retrieves the UIC‑918.3 “Ticket Layout” block from a parsed message. Internally this is just a thin, type‑safe wrapper around the generic `findBlock<>()` call.

---

## Overview

The `ticketLayout()` member function returns the layout specification portion of an already‐parsed UIC‑918.3 message. This layout block describes how the ticket data is organized (e.g. field positions, lengths, character sets) and is a prerequisite for extracting or rendering the actual ticket content.

---

## Signature

```cpp
Uic9183TicketLayout Uic9183Parser::ticketLayout() const;
```

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Return Value

| Type                   | Description                                                                           |
|:----------------------:|:-------------------------------------------------------------------------------------:|
| `Uic9183TicketLayout`  | A fully‑formed `Uic9183TicketLayout` object describing the record/field layout rules. |

---

## Exceptions / Errors

| Exception Type         | When Thrown                                                                                     |
|:-----------------------|:------------------------------------------------------------------------------------------------|
| `BlockNotFoundException` (or a derivative) | The underlying call to `findBlock<Uic9183TicketLayout>()` fails because no such block was found in the parsed data. |

> **Note:** The exact exception type may vary depending on your project’s error‐handling conventions (e.g. `std::runtime_error`, a custom `ParseError`, etc.). Ensure you catch or propagate it as appropriate.

---

## Usage Examples

### Example 1: Simple parse and retrieve

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183TicketLayout.hpp"

int main()
{
    // Raw UIC‑918.3 message (ASCII, binary or mixed format)
    std::string rawMsg = loadMessageFromTransport();

    // Parse the stream
    Uic9183Parser parser(rawMsg);
    parser.parse();  // throws if malformed

    // Extract the ticket layout block
    Uic9183TicketLayout layout = parser.ticketLayout();

    // Use the layout to interpret fields later…
    std::cout << "Number of fields: " << layout.fieldCount() << "\n";
    return 0;
}
```

### Example 2: Inspecting field definitions

```cpp
// Assume parser.parse() has been called successfully already:
const Uic9183TicketLayout layout = parser.ticketLayout();

// Iterate over each field descriptor to display name and length
for (const auto &fieldDef : layout.fields())
{
    std::cout
        << "Field ID: "   << fieldDef.id()
        << ", Offset: "   << fieldDef.byteOffset()
        << ", Length: "   << fieldDef.byteLength()
        << ", Charset: "  << fieldDef.characterSet()
        << "\n";
}
```

---

## Notes

- **Thin wrapper**: Internally calls the templated `findBlock<Uic9183TicketLayout>()` on the parser’s block registry.
- **Const‑correctness**: Marked `const`—safe to call concurrently as long as the parser’s internal state is not modified elsewhere.
- **Performance**: Block lookup is typically O(1) or O(log n) depending on parser implementation; no data re‑parsing is performed.
- **Preconditions**:  
  1. The parser must have successfully parsed a complete UIC‑918.3 data stream.  
  2. The layout block must be present in that stream (otherwise an exception is thrown).

---

*End of documentation for `Uic9183Parser::ticketLayout() const`.*
```

# etLayoutVariant() c

# `ticketLayoutVariant() const`

```cpp
QVariant Uic9183Parser::ticketLayoutVariant() const
```

---

## Overview

Retrieves the current ticket layout from the parser, checks its validity, and wraps it in a `QVariant`. This is primarily used for safely exposing a custom `TicketLayout` type (returned by `ticketLayout()`) to Qt’s meta‐object system (e.g., QVariant-based APIs, QML bindings, model/view roles).

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| –    | –    | No parameters. |

---

## Returns

| Type     | Description |
| -------- | ----------- |
| `QVariant` | If the internal ticket layout is valid (`layout.isValid() == true`), returns a `QVariant` containing the layout (via `QVariant::fromValue(layout)`). Otherwise, returns a default-constructed (invalid) `QVariant`. |

---

## Exceptions / Errors

- **No exceptions are thrown** by this function.
- If the underlying `ticketLayout()` call fails or returns an invalid layout, the method simply returns an invalid `QVariant` (i.e., `variant.isValid() == false`).

---

## Examples

### 1. C++ Usage: Checking Validity and Extracting the Layout

```cpp
#include <QVariant>
#include "uic9183parser.h"

// Assume TicketLayout has been declared and registered as a metatype:
// Q_DECLARE_METATYPE(Uic9183Parser::TicketLayout)

Uic9183Parser parser;
parser.setInput(xmlData);  // Load or parse your UIC9183 data

QVariant layoutVar = parser.ticketLayoutVariant();
if (layoutVar.isValid()) {
    // Extract the custom TicketLayout type
    auto layout = layoutVar.value<Uic9183Parser::TicketLayout>();
    // Use layout (e.g., iterate pages, print settings, etc.)
    layout.render(...);
} else {
    qWarning() << "Failed to retrieve a valid ticket layout.";
}
```

### 2. Exposing to QML

_First_, register the custom type in `main.cpp` so QML can handle it:

```cpp
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include "uic9183parser.h"

int main(int argc, char *argv[])
{
    QGuiApplication app(argc, argv);

    // Make TicketLayout available inside QVariant/QML.
    qRegisterMetaType<Uic9183Parser::TicketLayout>("Uic9183Parser::TicketLayout");
    qmlRegisterType<Uic9183Parser>("com.myorg.parsers", 1, 0, "Uic9183Parser");

    QQmlApplicationEngine engine;
    engine.load(QUrl(QStringLiteral("qrc:/main.qml")));
    return app.exec();
}
```

_Then_, in your QML file:

```qml
import QtQuick 2.15
import com.myorg.parsers 1.0

Item {
    width: 640
    height: 480

    Uic9183Parser {
        id: parser
        sourceData: xmlString
    }

    Component.onCompleted: {
        var layoutVar = parser.ticketLayoutVariant();
        if (layoutVar.isValid) {
            // Access a property of your TicketLayout (exposed via Q_PROPERTY)
            console.log("Page count:", layoutVar.pageCount);
        } else {
            console.error("Invalid ticket layout");
        }
    }
}
```

---

## Notes

- **Custom Type Registration**  
  To store and retrieve your `TicketLayout` in a `QVariant`, you must declare and register it as a Qt metatype:
  ```cpp
  // In your header:
  Q_DECLARE_METATYPE(Uic9183Parser::TicketLayout)

  // In your application init code (e.g., main()):
  qRegisterMetaType<Uic9183Parser::TicketLayout>("Uic9183Parser::TicketLayout");
  ```
- **Implementation Detail**  
  This function internally calls `ticketLayout()`, checks `layout.isValid()`, and uses `QVariant::fromValue(layout)` to package it. If invalid, returns a default-constructed `QVariant`.
- **Const‐Correctness**  
  The method is marked `const`, guaranteeing that it does not modify the parser’s internal state.
- **Performance Consideration**  
  Wrapping and unwrapping custom types in `QVariant` incurs a small overhead. Use this API for interop (e.g., QML) rather than in tight loops.
- **Thread Safety**  
  The method itself is thread‐safe only if all underlying data accessors (like `ticketLayout()`) are thread‐safe. Otherwise, confine calls to the thread owning the parser object.

# Ticket() c

```markdown
# `Uic9183Parser::rct2Ticket`

```cpp
Rct2Ticket Uic9183Parser::rct2Ticket() const;
```

---

## Overview

The `rct2Ticket()` method constructs an `Rct2Ticket` object from the internal UIC 918.3 blocks that have already been parsed by the `Uic9183Parser`. It:

1. Initializes a new `Rct2Ticket` with a predefined ticket layout.
2. Retrieves the UIC 918.3 header block (`Uic9183Head`) to extract the issuing date/time.
3. Sets the extracted date/time as the “context date” on the resulting ticket.

This ticket is then ready for downstream usage (e.g., serialization, validation, printing).

---

## Parameters

This method does **not** take any explicit parameters. Instead, it relies on the parser’s internal state (blocks populated by earlier calls, such as `parse()`).

| Implicit Dependency     | Type               | Description                                                             |
|:------------------------|:-------------------|:------------------------------------------------------------------------|
| `ticketLayout()`        | `TicketLayout`     | The layout blueprint defining sections/fields for the new `Rct2Ticket`. |
| `findBlock<Uic9183Head>()` | `Uic9183Head`   | Parsed header block containing the issuing date/time.                   |

---

## Return Value

| Return Type   | Description |
|:--------------|:------------|
| `Rct2Ticket`  | A fully constructed ticket instance, populated with the standard layout and the issuing date/time as context. |

---

## Exceptions / Errors

The following errors may be propagated or thrown by `rct2Ticket()`:

| Exception Type               | Condition                                                                 |
|:-----------------------------|:--------------------------------------------------------------------------|
| `BlockNotFoundException`     | No `Uic9183Head` block is found via `findBlock<Uic9183Head>()`.           |
| `std::invalid_argument`      | The layout returned by `ticketLayout()` is invalid or incomplete.         |
| `std::bad_alloc`             | Memory allocation failure while constructing or copying the ticket.       |
| Any exception from `setContextDate()` | If the extracted date/time is invalid or conversion fails.       |

---

## Examples

### Example 1: Basic Parsing and Ticket Creation

```cpp
#include "Uic9183Parser.h"
#include "Rct2Ticket.h"
#include <iostream>

int main() {
    // 1) Load raw UIC 918.3 data (e.g., from file or network)
    std::vector<uint8_t> rawData = loadBinaryData("ticket.uic9183");

    // 2) Create parser and perform parsing
    Uic9183Parser parser(rawData);
    parser.parse();  // Must be called before rct2Ticket()

    // 3) Build the RCT2 ticket
    Rct2Ticket ticket = parser.rct2Ticket();

    // 4) Serialize to XML (or any supported format) and print
    std::cout << ticket.toXml() << std::endl;
    return 0;
}
```

### Example 2: Robust Error Handling

```cpp
#include "Uic9183Parser.h"
#include "Rct2Ticket.h"
#include <iostream>
#include <exception>

int main() {
    try {
        std::vector<uint8_t> rawData = getNetworkStream();
        Uic9183Parser parser(rawData);
        parser.parse();
        Rct2Ticket ticket = parser.rct2Ticket();

        // Further processing...
        processTicket(ticket);

    } catch (const BlockNotFoundException& ex) {
        std::cerr << "[Error] Missing UIC 918.3 header block: "
                  << ex.what() << std::endl;
        return EXIT_FAILURE;
    } catch (const std::invalid_argument& ex) {
        std::cerr << "[Error] Invalid ticket layout or data: "
                  << ex.what() << std::endl;
        return EXIT_FAILURE;
    } catch (const std::exception& ex) {
        std::cerr << "[Error] Unexpected failure: "
                  << ex.what() << std::endl;
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

## Notes

- **Const-correctness**:  
  `rct2Ticket()` is declared `const` and does not alter the parser’s internal blocks or state.

- **Preconditions**:  
  - `parse()` (or equivalent block-populating routine) **must** be called successfully before invoking `rct2Ticket()`.  
  - A valid `Uic9183Head` block must exist, otherwise a `BlockNotFoundException` is thrown.

- **Extensibility**:  
  If you need to inject additional contextual fields (e.g., locale, timezone offsets, custom identifiers), you can either:
  1. Derive from `Uic9183Parser` and override `rct2Ticket()`.
  2. Post-process the returned `Rct2Ticket` by calling its mutator methods.

- **Thread Safety**:  
  As long as the same parser instance is not concurrently modified (i.e., parsing and block lookups are not racing), `rct2Ticket()` is thread-safe thanks to its `const` qualifier.

- **Performance**:  
  - Ticket layout is typically a lightweight descriptor – creating and copying it should be inexpensive.  
  - If you generate multiple tickets from the same parser state, consider caching the layout or ticket template externally.

---

*End of documentation.*  
```

# (tic

```markdown
# `ticketLayout()`

Generates a ready-to-use layout descriptor for constructing an RCT2 ticket.  
This function centralizes all the low‑level header, event blocks, asset references, and checksum calculations into a single data structure. You can pass its result directly to the `Rct2Ticket` constructor (or further tweak it before use).

---

## Signature
```cpp
// Declared in TicketGenerator.hpp (or your preferred header)
TicketLayout ticketLayout();
```

---

## Overview

The `ticketLayout()` function builds and returns a fully populated `TicketLayout` object that encapsulates:

- **Header fields** (version, flags, layout version, etc.)
- **Event blocks** (ride events, date ranges, guest counts, finances, etc.)
- **Asset references** (park name, owner name, custom images, etc.)
- **Checksums** (to guarantee integrity for RCT2’s loader)

This layout can then be fed directly into the `Rct2Ticket` class to produce a binary ticket file compliant with RollerCoaster Tycoon 2 format.

---

## Return Value

| Type           | Name           | Description                                                                                     |
| -------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `TicketLayout` | *(unnamed)*    | A struct containing all header fields, event data blocks, asset pointers, and final checksum.  |

---

## Exceptions / Error Handling

This function may throw the following exceptions on failure:

| Exception Type           | Condition                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `std::runtime_error`     | Failed to initialize one of the sub‑blocks (e.g. asset loading, date/event generation).     |
| `std::bad_alloc`         | Memory allocation failure while assembling the layout.                                      |

---

## Examples

### Example 1: Basic Usage

Generate the default layout and immediately construct an `Rct2Ticket`, then write it to disk.

```cpp
#include "TicketGenerator.hpp"
#include "Rct2Ticket.hpp"

int main()
{
    try
    {
        // 1) Build the standard layout
        TicketLayout layout = ticketLayout();

        // 2) Create the ticket object from that layout
        Rct2Ticket ticket(layout);

        // 3) Persist the ticket to a file
        ticket.saveToFile("my_custom_ticket.rct2");
        std::cout << "Ticket saved successfully.\n";
    }
    catch (const std::exception& ex)
    {
        std::cerr << "Error generating ticket: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

### Example 2: Customizing the Layout Before Construction

You can tweak parts of the returned layout—such as the guest‑count event or park‑name—before handing it off to `Rct2Ticket`.

```cpp
#include "TicketGenerator.hpp"
#include "Rct2Ticket.hpp"

int main()
{
    // 1) Retrieve the base layout
    TicketLayout layout = ticketLayout();

    // 2) Modify the guest-count event (e.g. simulate a big attendance day)
    layout.events.guestCount.maxGuests = 1200;
    layout.events.guestCount.minGuests =  800;

    // 3) Change the park name
    layout.assets.parkName = "Thrill Mountain";

    // 4) Recompute the checksum after manual tweaks
    layout.checksum = computeChecksum(layout);

    // 5) Build and save the ticket
    Rct2Ticket customTicket(layout);
    customTicket.saveToFile("thrill_mountain_ticket.rct2");

    return 0;
}
```

---

## Notes

- **Modular Helpers**  
  Internally, `ticketLayout()` calls these helpers:
  - `buildHeader()`
  - `buildEventBlocks()`
  - `loadDefaultAssets()`
  - `computeChecksum()`
- **Performance**  
  The function allocates some temporary buffers for assembling blocks. If you are generating many tickets in a loop, consider caching frequently reused assets to reduce allocations.
- **Thread Safety**  
  `ticketLayout()` does **not** use shared mutable state and is safe to call concurrently from multiple threads as long as your asset‑loading paths are thread‑safe.
- **Extensibility**  
  If you need non‑standard events or custom binary extensions, generate your `TicketLayout` via this function first, then inject additional blocks into `layout.events.extraBlocks` prior to constructing `Rct2Ticket`.

---

*End of documentation for `ticketLayout()`.*
```

# TicketVariant() c

```markdown
# `Uic9183Parser::rct2TicketVariant() const`

## Overview
`rct2TicketVariant()` is a convenience method in the `Uic9183Parser` class that returns the current RCT‑2 ticket wrapped in a `QVariant`. If no valid ticket is available, it returns an invalid (empty) `QVariant`. This is especially useful when exposing RCT‑2 ticket data to Qt’s meta‑object system (e.g. for QML or dynamic property handling).

---

## Signature
```cpp
QVariant Uic9183Parser::rct2TicketVariant() const
```

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns
| Type       | Description                                                                                 |
|------------|---------------------------------------------------------------------------------------------|
| `QVariant` | Contains a valid `Rct2Ticket` object if `rct2Ticket().isValid()` is `true`; otherwise it is an invalid (empty) `QVariant`. |

---

## Exceptions / Errors
This function does **not** throw exceptions.  
- If the underlying `rct2Ticket()` is invalid, an empty `QVariant` is returned.  
- No error logging or side‑effects occur inside this method.

---

## Examples

### 1. Basic Retrieval and Validation
```cpp
Uic9183Parser parser = /* ... obtain or configure parser ... */;
QVariant ticketVar = parser.rct2TicketVariant();
if (ticketVar.isValid()) {
    Rct2Ticket ticket = ticketVar.value<Rct2Ticket>();
    qDebug() << "Ticket ID:" << ticket.id()
             << "Amount:"    << ticket.amount();
} else {
    qWarning() << "No valid RCT‑2 ticket available.";
}
```

### 2. Direct Conversion in a Conditional (C++17 if‑with‑initializer)
```cpp
if (auto ticketVar = parser.rct2TicketVariant();
    ticketVar.canConvert<Rct2Ticket>()) 
{
    const Rct2Ticket ticket = ticketVar.value<Rct2Ticket>();
    // Process valid ticket...
} 
else 
{
    // Handle missing or invalid ticket...
}
```

### 3. Exposing to QML
```qml
// In your QML file, assuming parser is registered as a context property "uicParser":
Text {
    text: uicParser.rct2TicketVariant().isValid()
          ? "Ticket OK"
          : "No Ticket"
}
```

---

## Notes
- **Underlying logic**:  
  Internally, this method calls `rct2Ticket()` (which returns an `Rct2Ticket`), checks `isValid()`, and if valid, wraps it via `QVariant::fromValue(Rct2Ticket)`.  
- **Meta‑type registration**:  
  To store or retrieve `Rct2Ticket` inside a `QVariant`, ensure you have registered it with Qt’s meta‑type system, e.g.  
  ```cpp
  Q_DECLARE_METATYPE(Rct2Ticket)
  // ... somewhere during application startup:
  qRegisterMetaType<Rct2Ticket>("Rct2Ticket");
  ```
- **Thread safety**:  
  Observe the thread‑safety guarantees of `Uic9183Parser::rct2Ticket()` and `QVariant::fromValue()`. Typically, you should only call this method from the thread that owns the parser instance unless documented otherwise.
- **Performance**:  
  `QVariant::fromValue()` performs a (shallow) copy of the `Rct2Ticket` object. If `Rct2Ticket` is large or frequently accessed, consider caching the result or retrieving the ticket once and reusing it.

---

*Document Version: 1.0.0*  
*Last Updated: 2023‑11‑XX*
```

# er() c

```markdown
# `Uic9183Parser::header() const`

## Overview
Retrieves the header portion of a UIC‑9183 message from the parser’s internal data buffer.  
This method constructs and returns a `Uic9183Header` object that provides a strongly‑typed view of all header fields (e.g., version, message type, payload length, source/destination addresses) without requiring manual byte‑level parsing.

---

## Declaration
```cpp
Uic9183Header Uic9183Parser::header() const;
```

---

## Parameters
This method takes **no** parameters.

---

## Return Value
| Type               | Description                                                                                  |
|--------------------|----------------------------------------------------------------------------------------------|
| `Uic9183Header`    | A newly constructed header object containing all parsed header fields from the internal buffer. |

---

## Exceptions / Errors
| Exception Type                  | Condition                                                                                           |
|---------------------------------|-----------------------------------------------------------------------------------------------------|
| `std::out_of_range`             | Thrown if the underlying raw buffer is too short to contain a complete UIC‑9183 header.              |
| `Uic9183Exception` *(optional)* | Thrown if header fields violate the UIC‑9183 specification (e.g. invalid version number, checksum). |

> **Note:** The actual exception type for protocol violations may vary depending on your project’s error‑handling strategy.  

---

## Examples

### Example 1: Basic Header Extraction and Field Access
```cpp
#include <iostream>
#include "Uic9183Parser.hpp"
#include "Uic9183Header.hpp"

int main() {
    // Suppose rawData is filled with a valid UIC‑9183 message.
    std::vector<uint8_t> rawData = /* ... */;

    // Construct the parser
    Uic9183Parser parser(rawData);

    // Extract the header
    Uic9183Header header = parser.header();

    // Print out header fields
    std::cout << "Version: "           << header.version()           << "\n"
              << "Message Type: "      << header.messageType()       << "\n"
              << "Payload Length: "    << header.payloadLength()     << "\n"
              << "Source Address: "    << header.sourceAddress()     << "\n"
              << "Destination Address: "<< header.destinationAddress() << "\n";

    return 0;
}
```

### Example 2: Conditional Handling Based on Message Type
```cpp
#include <iostream>
#include "Uic9183Parser.hpp"
#include "Uic9183Exception.hpp"

void handleMessage(const std::vector<uint8_t>& data) {
    try {
        Uic9183Parser parser(data);
        Uic9183Header hdr = parser.header();

        using MsgType = Uic9183Header::MessageType;
        if (hdr.messageType() == MsgType::DATA_TRANSFER) {
            // Process payload only for DATA_TRANSFER messages
            processDataPayload(parser.payload());
        }
        else {
            std::cerr << "Unsupported message type: "
                      << static_cast<int>(hdr.messageType())
                      << std::endl;
        }
    }
    catch (const Uic9183Exception& ex) {
        std::cerr << "Header parse failed: " << ex.what() << std::endl;
    }
    catch (const std::out_of_range& oor) {
        std::cerr << "Insufficient data for header: " << oor.what() << std::endl;
    }
}
```

---

## Notes
- **Implementation detail**  
  Internally, `Uic9183Parser` uses the PIMPL pattern (`d->m_data`) to store the raw byte buffer. Calling `header()` simply forwards this buffer to the `Uic9183Header` constructor.
- **Performance**  
  The returned `Uic9183Header` is a small, value‑type object. Modern compilers will elide copies (or apply move semantics) so there is negligible overhead.
- **Data Integrity**  
  Ensure the raw buffer passed into `Uic9183Parser` contains a complete UIC‑9183 header. Incomplete buffers trigger exceptions or yield invalid header data.
- **Thread Safety**  
  Although `header()` is `const`, the underlying buffer (`d->m_data`) must not be modified concurrently by other threads. Synchronize access externally if shared.

---
```

# ata() c

# `Uic9183Parser::rawData() const`

```cpp
QByteArray Uic9183Parser::rawData() const
{
    return d->m_data;
}
```

---

## Overview

The `rawData()` method provides access to the internal, unparsed data buffer of a `Uic9183Parser` instance. It returns all bytes that have been read (and stored) from the input source before any higher‑level interpretation or decoding is performed. This is especially useful for:

- Low‑level diagnostics and logging
- Forwarding raw UIC9183 frames to another subsystem
- Verifying the exact byte sequence received

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description |
|:----:|:-----|:------------|
| _—_  | —    | (none)      |

---

## Returns

| Type        | Description                                                                         |
|-------------|-------------------------------------------------------------------------------------|
| `QByteArray`| A copy of the internal buffer (`d->m_data`) containing the raw, unprocessed bytes.  |

> **Note:** Qt’s implicit sharing (copy‑on‑write) makes this operation very efficient; the byte array is not duplicated in memory until you attempt to modify it.

---

## Exceptions / Error Conditions

This function is **no‑throw**. It does not perform any file I/O or network operations, and it does not emit exceptions under normal circumstances.

| Condition        | Exception / Error        |
|:----------------:|:-------------------------|
| Always safe      | No exceptions thrown     |

---

## Examples

### Example 1: Inspecting the Raw Frame

```cpp
#include <QByteArray>
#include <QDebug>
#include "Uic9183Parser.h"

void inspectRawFrame(QIODevice* device) {
    Uic9183Parser parser;
    if (parser.parse(device)) {
        // Retrieve and print the raw data in hexadecimal form
        QByteArray raw = parser.rawData();
        qDebug() << "Received raw UIC9183 frame:" << raw.toHex(' ').toUpper();
    } else {
        qWarning() << "Failed to parse UIC9183 stream.";
    }
}
```

### Example 2: Saving Raw Data to Disk

```cpp
#include <QFile>
#include <QDebug>
#include "Uic9183Parser.h"

void saveRawFrame(const QString& path, Uic9183Parser& parser) {
    // Obtain the raw bytes
    QByteArray frame = parser.rawData();

    QFile outFile(path);
    if (!outFile.open(QIODevice::WriteOnly)) {
        qWarning() << "Cannot open file for writing:" << path;
        return;
    }

    qint64 written = outFile.write(frame);
    if (written != frame.size()) {
        qWarning() << "Failed to write entire frame to disk.";
    } else {
        qDebug() << "Raw frame saved to" << path;
    }
}
```

---

## Notes

- **Implicit Sharing:** `QByteArray` uses Qt’s copy‑on‑write mechanism. Calling `rawData()` returns a lightweight shared reference until you modify the returned array.
- **Thread Safety:** Reading `rawData()` is safe in a multi‑threaded context only if no other thread is modifying the same `Uic9183Parser` instance simultaneously.
- **Parser State:** Invoking `rawData()` does **not** change any internal state of the parser; it merely provides a snapshot of the data buffer at call time.
- **Performance:** If you only need read‑only access, bind to a `const QByteArray&` to avoid an extra ref‑count increment:
  ```cpp
  const QByteArray& snapshot = parser.rawData();
  ```
- **Implementation Detail:** This method exposes the `d->m_data` member of the private implementation (`pImpl`) pattern used by `Uic9183Parser`.

# eUic9183(con

# `Uic9183Parser::maybeUic9183`

---

## Overview

`maybeUic9183` is a lightweight check that inspects a raw byte buffer to determine whether it begins with a valid UIC‑9183 message header. Use this method to pre‑filter incoming data frames or packets before committing to a full parse of the UIC‑9183 payload.

---

## Declaration

```cpp
bool Uic9183Parser::maybeUic9183(const QByteArray& data);
```

---

## Parameters

| Name   | Type                | Description                                 |
| ------ | ------------------- | ------------------------------------------- |
| `data` | `const QByteArray&` | Raw data buffer which may contain a UIC‑9183 header. |

---

## Return Value

| Type   | Description                                                                 |
| ------ | --------------------------------------------------------------------------- |
| `bool` | `true` if the buffer starts with a structurally valid UIC‑9183 header; <br>`false` otherwise. |

---

## Errors & Exceptions

This function does **not** throw exceptions. All validation failures—including insufficient length, missing magic bytes, checksum mismatches, or invalid field values—are handled internally by `Uic9183Header::isValid()`, and will simply cause `maybeUic9183()` to return `false`.

---

## Examples

### Example 1: Single‑Frame Validation

```cpp
#include "Uic9183Parser.h"

int main()
{
    Uic9183Parser parser;
    QByteArray rawFrame = /* incoming raw data */;

    if (parser.maybeUic9183(rawFrame)) {
        // The buffer contains a valid UIC‑9183 header.
        // Proceed with a full parse or further processing.
    } else {
        // Not a UIC‑9183 packet: discard or handle differently.
    }

    return 0;
}
```

### Example 2: Filtering a Stream of Packets

```cpp
#include "Uic9183Parser.h"

QVector<QByteArray> filterUic9183Packets(const QVector<QByteArray>& inputFrames)
{
    Uic9183Parser parser;
    QVector<QByteArray> validFrames;
    validFrames.reserve(inputFrames.size());

    for (const auto& frame : inputFrames) {
        if (parser.maybeUic9183(frame)) {
            validFrames.push_back(frame);
        }
    }
    return validFrames;
}
```

---

## Notes

- **Delegation to `Uic9183Header`**  
  Internally, this method constructs a temporary `Uic9183Header` instance with the provided data and calls its `isValid()` member. All protocol‑specific checks (magic bytes, version/length fields, checksum/CRC) happen there.

- **Performance**  
  The check is constant‑time with respect to the header size. No dynamic memory allocations or deep parsing are performed—only header‑level validation.

- **Thread Safety**  
  Stateless and reentrant: it is safe to call `maybeUic9183()` concurrently on the same `Uic9183Parser` instance.

- **Partial Data Handling**  
  If `data.size()` is smaller than the minimum header length, the header validation will fail and the method will return `false`. Always ensure you have at least the expected header length before attempting to parse further.


# t

```markdown
# Function `t`

```cpp
Uic9183Header t(const std::vector<uint8_t>& data);
```

---

## Overview

The function `t` parses the raw byte buffer provided in `data` as a **UIC 9183** header and returns a fully populated `Uic9183Header` object. It is a thin wrapper around the `Uic9183Header` constructor, responsible for validating that the incoming buffer meets the minimum length requirements and for surfacing any parsing errors in a consistent manner.

---

## Parameters

| Name   | Type                               | Description                                                                                   |
| ------ | ---------------------------------- | --------------------------------------------------------------------------------------------- |
| data   | `const std::vector<uint8_t>&`      | Raw byte sequence containing the UIC 9183 header. Must start at the header’s first byte and be at least the minimum length required by the UIC 9183 specification. |

---

## Returns

| Type              | Description                                              |
| ----------------- | -------------------------------------------------------- |
| `Uic9183Header`   | Parsed header object populated from the provided `data`. |

---

## Exceptions / Errors

The function may throw the following exceptions to indicate errors in input size or format:

- `std::invalid_argument`  
  Thrown if `data.size()` is smaller than the minimum number of bytes required to form a valid UIC 9183 header.

- `std::runtime_error`  
  Thrown if the `Uic9183Header` constructor detects malformed or inconsistent field values (e.g., bad checksum, invalid version/flags, or other protocol‐level violations).

---

## Examples

### Example 1: Basic Usage

```cpp
#include <vector>
#include "Uic9183Header.hpp"  // assumes constructor and definition are in this header

int main() {
    // Prepare a raw buffer (example values)
    std::vector<uint8_t> rawData = {
        0x01, 0x23,       // Header version & flags
        0x00, 0x10,       // Message length
        0xAA, 0xBB, 0xCC, // Some header-specific fields…
        // … plus rest of the header/frame …
    };

    try {
        Uic9183Header header = t(rawData);
        std::cout << "Parsed UIC 9183 header successfully.\n";
        std::cout << "Version: "  << int(header.version()) << "\n";
        std::cout << "Message Length: " << header.length() << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to parse UIC 9183 header: " << ex.what() << "\n";
    }

    return 0;
}
```

### Example 2: Handling Invalid Input

```cpp
#include <vector>
#include <iostream>

int main() {
    // Intentionally too short to trigger an exception
    std::vector<uint8_t> badData = { 0x01, 0x02, 0x03 };

    try {
        // This call will throw std::invalid_argument
        Uic9183Header header = t(badData);
    }
    catch (const std::invalid_argument& ia) {
        std::cerr << "Invalid argument error: " << ia.what() << "\n";
    }
    catch (const std::runtime_error& re) {
        std::cerr << "Runtime parsing error: " << re.what() << "\n";
    }

    return 0;
}
```

---

## Notes

- **Minimum Buffer Size**  
  The exact minimum size of the UIC 9183 header is determined by the protocol specification (e.g., a fixed number of bytes for version, flags, length, CRC, etc.). This function enforces that requirement before attempting to parse.

- **Zero-Copy Considerations**  
  Internally, `Uic9183Header` may copy or reference the input buffer. If performance is critical, consider extending `Uic9183Header` (or overloading `t`) to accept iterators or a memory‐mapped view to avoid extra allocations.

- **Endianness**  
  All multi-byte fields in the UIC 9183 header are assumed to be big-endian (network order). The constructor will convert them into the host’s native endianness.

- **Thread Safety**  
  This function is stateless and does not modify global or static data. It is safe to call concurrently from multiple threads, provided each call uses its own `data` buffer.

---

*Documentation generated on …*
```

# findBlock

```markdown
# `Uic9183Parser::findBlock<T>()`

```cpp
template<typename T>
inline T Uic9183Parser::findBlock() const;
```

---

## Overview

The templated overload of `findBlock` lets you locate the first UIC‑9183 block of a specific, statically defined record type `T` in the parser’s internal buffer. Rather than passing a literal five‑character name at the call site, this method uses the `static constexpr RecordId` member of `T` to do the lookup. Under the hood, it forwards to the non‑templated `findBlock(const char[6])` and then wraps the result in your block‐view type.

---

## Template Parameters

| Name | Requirements                                                                                          | Description                                          |
|:----:|:------------------------------------------------------------------------------------------------------|:-----------------------------------------------------|
| `T`  | 1. Must define a public `static constexpr char RecordId[6]` (five characters plus terminating `'\0'`).<br>2. Must be constructible from a `Uic9183Block` (i.e. have a ctor taking `const Uic9183Block&`). | The block‐view class representing a particular UIC‑9183 record. |

---

## Parameters

This overload takes **no** function parameters.  It derives the search key from `T::RecordId`.

---

## Returns

| Return Type | Description                                                                                                                                      |
|:-----------:|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `T`         | An instance of `T` constructed from the first matching `Uic9183Block`. If no block with the record ID `T::RecordId` is found, the returned `T` is a null/invalid view (i.e. `T::isNull() == true`). |

---

## Exceptions / Errors

- **No C++ exceptions are thrown** by this function itself.  
- Any parsing or payload‐integrity issues are reflected in the returned block’s status methods (`.isNull()`, `.isValid()`, error flags), not via exceptions.

---

## Examples

### Example 1: Finding a `HEAD` Block via a Strongly‑Typed View

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"

// Define a block‐view for the "HEAD" record:
struct HeadBlock : public Uic9183Block {
    static constexpr char RecordId[6] = "HEAD";
    using Uic9183Block::Uic9183Block;  // inherit ctor from base
};

int main() {
    // Assume rawData contains a complete UIC‑9183 stream
    std::vector<uint8_t> rawData = receiveMessage();
    
    Uic9183Parser parser;
    parser.setPayload(rawData);

    // Find the first HEAD block
    HeadBlock head = parser.findBlock<HeadBlock>();

    if (!head.isNull() && head.isValid()) {
        std::cout << "Found HEAD, sequence=" << head.getSequenceNumber()
                  << ", payload length=" << head.payloadSize() << "\n";
    } else {
        std::cerr << "HEAD block not found or invalid.\n";
    }

    return 0;
}
```

### Example 2: Processing a `DATA` Block with Graceful Fallback

```cpp
#include "Uic9183Parser.hpp"
#include "Uic9183Block.hpp"

struct DataBlock : public Uic9183Block {
    static constexpr char RecordId[6] = "DATA";
    using Uic9183Block::Uic9183Block;
};

void processData(const uint8_t* data, size_t length);

int main() {
    std::vector<uint8_t> buffer = receiveCompletePayload();
    Uic9183Parser parser;
    parser.setPayload(buffer);

    // Look up the DATA block by its RecordId
    DataBlock dataBlk = parser.findBlock<DataBlock>();

    if (dataBlk.isValid()) {
        processData(dataBlk.payload(), dataBlk.payloadSize());
    } else {
        std::cerr << "ERROR: DATA block missing or corrupted.\n";
        // perform fallback or error recovery...
    }

    return 0;
}
```

---

## Notes

- **Search strategy**  
  Internally invokes the non‑templated `findBlock(const char[6])`, supplying `T::RecordId`. That function starts at the first block and calls `nextBlock()` until it finds a matching header name or reaches the end.
- **Performance**  
  Linear in the number of blocks. Scanning stops as soon as the first match is found.
- **Block‐view lifetime**  
  The returned `T` is a lightweight view into the parser’s buffer. Do **not** modify or free the parser’s payload while holding the view.
- **Null vs. invalid**  
  - `.isNull()` ⇒ no block with `T::RecordId` existed.  
  - `.isValid()` ⇒ header integrity check passed (payload length, checksums, etc.). A view can be non-null but still invalid if the block was truncated or malformed.
- **Thread safety**  
  The method is `const`. Concurrent reads (calls to `findBlock<T>()`) are safe provided no other thread mutates the parser’s underlying payload buffer.
```