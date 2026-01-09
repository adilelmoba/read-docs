# ProtobufStreamReader

# `ProtobufStreamReader` Constructor

---

## Overview

The `ProtobufStreamReader` default constructor initializes a fresh instance of a stream‐based Protocol Buffer reader. This object is designed to manage the state required to read and parse one or more protobuf messages from an input stream (e.g. `std::istream`) in a streaming fashion. Internally, it sets up any necessary buffers and parser state so that you can immediately begin feeding data into the reader.

---

## Syntax

```cpp
ProtobufStreamReader::ProtobufStreamReader() = default;
```

---

## Parameters

This constructor takes **no parameters**. It performs only default initialization of the reader’s internal state.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

This constructor does **not** return a value (it constructs an instance of `ProtobufStreamReader`).

| Return Type       | Description                                              |
|:-----------------:|:---------------------------------------------------------|
| `ProtobufStreamReader` | A newly initialized, empty stream reader ready for use. |

---

## Exceptions

The default constructor is `noexcept` by default and will not throw any exceptions. All internal buffers and state are default‐constructed.

---

## Examples

Below are two practical examples showing how you might create and use a `ProtobufStreamReader` in real-world code.

---

### Example 1: Reading from a File Stream

```cpp
#include <fstream>
#include "ProtobufStreamReader.h"
#include "MyMessage.pb.h"  // Generated protobuf header

int main() {
    std::ifstream input_file("messages.bin", std::ios::binary);
    if (!input_file.is_open()) {
        std::cerr << "Failed to open messages.bin\n";
        return 1;
    }

    // Construct the stream reader
    ProtobufStreamReader reader;

    // Attach the file stream to the reader (hypothetical API call)
    reader.attachStream(input_file);

    // Read messages in a loop
    MyMessage msg;
    while (reader.readNext(msg)) {
        std::cout << "Received message with ID: " << msg.id() << '\n';
    }

    return 0;
}
```

---

### Example 2: Reading from an In‑Memory Data Buffer

```cpp
#include <vector>
#include "ProtobufStreamReader.h"
#include "LogEntry.pb.h"  // Generated protobuf header

int main() {
    // Simulate raw data received over the network
    std::vector<uint8_t> raw_data = fetchLogEntriesFromNetwork();
    
    // Create a reader and feed it the buffer
    ProtobufStreamReader reader;
    reader.feed(raw_data.data(), raw_data.size());

    // Parse all log entries
    LogEntry entry;
    while (reader.readNext(entry)) {
        std::cout << "[" << entry.timestamp() << "] "
                  << entry.message() << '\n';
    }
    
    return 0;
}
```

---

## Notes

- **Default Initialization**  
  By default, no input source is attached. You must bind an `std::istream`, raw buffer, or other data source before attempting to read any messages.

- **Buffer Management**  
  Internally, the constructor sets up buffers and parser state but does not allocate large memory blocks until you feed or attach a data source.

- **Threading**  
  A single `ProtobufStreamReader` instance is **not** thread‐safe. If you need to read from multiple threads concurrently, use one reader per thread or protect access with a mutex.

- **Reusability**  
  After reading to end‐of‐stream, you can `reset()` the reader (hypothetical API) to reuse it for a new input without constructing a fresh instance.

- **No Side Effects**  
  The default constructor has no side effects—no I/O is performed, and no exceptions are thrown.

---

*End of `ProtobufStreamReader` constructor documentation.*

# ProtobufStreamReader

# `ProtobufStreamReader` Constructor

---

## Overview

The `ProtobufStreamReader` constructor initializes a new stream reader instance to parse one or more Protocol‑Buffer‑encoded messages from a contiguous in‑memory buffer. Internally, it holds a non‑owning view (`std::string_view`) of the provided data, enabling zero‑copy parsing and minimal overhead when processing serialized Protobuf payloads.

---

## Signature

```cpp
explicit ProtobufStreamReader(std::string_view data);
```

---

## Parameters

| Parameter | Type               | Description                                                                                   |
|:---------:|:------------------:|:---------------------------------------------------------------------------------------------:|
| `data`    | `std::string_view` | A view onto the buffer containing serialized Protobuf messages or binary Protobuf streams.    |

---

## Returns

This is a constructor and does **not** return a value. It initializes the internal state of the newly created `ProtobufStreamReader` instance.

---

## Exceptions

- This constructor does **not** throw any exceptions.
- **Important:** The caller must ensure that the lifetime of the underlying buffer (that `data` refers to) extends at least as long as the `ProtobufStreamReader` instance. Using an invalid or destroyed buffer leads to undefined behavior.

---

## Examples

### Example 1: Reading a Single Protobuf Message

```cpp
#include <string>
#include "ProtobufStreamReader.h"
#include "my_message.pb.h"

int main() {
    // Suppose 'serialized' holds a complete serialized MyMessage instance.
    std::string serialized = /* ... filled elsewhere ... */;

    // Construct the reader (no copy of 'serialized' is made).
    ProtobufStreamReader reader(serialized);

    // Parse the first message from the stream.
    my::package::MyMessage msg;
    if (!reader.readMessage(msg)) {
        std::cerr << "Failed to parse MyMessage from buffer\n";
        return EXIT_FAILURE;
    }

    // Use `msg`…
    std::cout << "Parsed message with ID: " << msg.id() << "\n";
    return EXIT_SUCCESS;
}
```

---

### Example 2: Processing Multiple Back‑to‑Back Messages

```cpp
#include <vector>
#include "ProtobufStreamReader.h"
#include "log_entry.pb.h"

void processLogEntries(std::string_view blob) {
    ProtobufStreamReader reader(blob);

    log::LogEntry entry;
    while (reader.readMessage(entry)) {
        // Handle each LogEntry as it arrives in the stream.
        std::cout << "Timestamp: " << entry.timestamp() 
                  << " – Message: " << entry.message() << "\n";
        entry.Clear();
    }
}

int main() {
    // Suppose we loaded or received multiple serialized LogEntry messages back-to-back.
    std::vector<char> rawStream = /* ... read from file or network ... */;
    processLogEntries(std::string_view(rawStream.data(), rawStream.size()));
    return 0;
}
```

---

## Notes

- **Non‑owning buffer view**  
  `ProtobufStreamReader` stores only a `std::string_view` (`m_data`) to the caller’s buffer. No internal copy is made. This yields efficient, zero‑copy parsing but requires the original buffer to remain valid and unmodified while parsing.

- **Thread safety**  
  Instances of `ProtobufStreamReader` are **not** thread‑safe. Concurrent access to the same reader object from multiple threads must be externally synchronized.

- **Performance considerations**  
  - Since this constructor is very lightweight, you can instantiate multiple readers cheaply (e.g., in tight loops).  
  - Avoid re‑allocating or resizing the underlying buffer while the reader is in use.

- **Error handling**  
  All parsing errors (invalid wire format, truncated messages, etc.) are reported by the reader’s methods (e.g., `readMessage(...)`), not by the constructor itself.

---

*End of `ProtobufStreamReader` constructor documentation.*

# ProtobufStreamReader

```markdown
# `ProtobufStreamReader::ProtobufStreamReader`

---

## Overview

The `ProtobufStreamReader` constructor initializes an instance that can read one or more concatenated Protocol‑Buffer messages from a raw `QByteArray`. Internally, it makes a deep copy of the input data to guarantee that the reader’s buffer remains valid for its entire lifetime, and then creates a non‑owning `std::string_view` to enable zero‑copy parsing of the owned buffer.

---

## Parameters

| Name | Type                   | Description                                                                              |
| ---- | ---------------------- | ---------------------------------------------------------------------------------------- |
| data | `const QByteArray &`   | A byte array containing serialized Protocol‑Buffer message(s). This data is copied into the reader. |

---

## Returns

This is a constructor; no return value.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  Thrown if copying `data` into the internal `QByteArray` (`m_ownedData`) fails due to memory constraints.
- No other exceptions are thrown by this constructor. If `data` is empty, subsequent parsing calls will simply indicate end‑of‑stream.

---

## Examples

### Example 1: Parsing a Single Message from Memory

```cpp
#include <QByteArray>
#include <QDebug>
#include "ProtobufStreamReader.h"
#include "MyProtoMessage.pb.h"  // Generated by protoc

void parseSingleMessage(const QByteArray &rawData) {
    // Construct the reader (makes an internal copy of rawData).
    ProtobufStreamReader reader(rawData);

    // Parse into a user‑defined message.
    MyProtoMessage msg;
    if (reader.readMessage(&msg)) {
        qDebug() << "Parsed field 'id':" << msg.id();
        qDebug() << "Parsed field 'name':" << QString::fromStdString(msg.name());
    } else {
        qWarning() << "Failed to parse Protobuf message or buffer was empty.";
    }
}
```

### Example 2: Reading a Stream of Messages from a File

```cpp
#include <QFile>
#include <QIODevice>
#include <QDebug>
#include "ProtobufStreamReader.h"
#include "LogEntry.pb.h"  // Generated by protoc

void parseLogFile(const QString &path) {
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        qCritical() << "Cannot open file:" << path;
        return;
    }

    QByteArray fileData = file.readAll();
    ProtobufStreamReader reader(fileData);

    LogEntry entry;
    while (reader.readMessage(&entry)) {
        qDebug() << "Timestamp:" << entry.timestamp()
                 << "Level:"     << entry.level().c_str()
                 << "Message:"   << entry.message().c_str();
    }
}
```

---

## Notes

- **Deep Copy for Safety**  
  The constructor copies the entire `QByteArray` into `m_ownedData`. This ensures the raw buffer will not be invalidated by external changes or scope exit.
- **Zero‑Copy View**  
  After copying, a `std::string_view` (`m_data`) is initialized to reference the internal `m_ownedData.constData()`. Parsing via string view avoids extra allocations or copies.
- **C++17 Requirement**  
  Relies on `std::string_view` (introduced in C++17). Ensure your project is compiled with at least C++17 support.
- **Immutable Input**  
  The reader does not modify the contents of the original data; all parsing operations work on the private copy.
- **Empty Buffer Behavior**  
  If `data` is empty, parsing routines (e.g., `readMessage`) will immediately report end‑of‑stream or failure without throwing.
```

# readVarint

# `ProtobufStreamReader::readVarint`

```cpp
uint64_t ProtobufStreamReader::readVarint();
```

---

## Overview

Reads an unsigned variable‑length integer (varint) from the reader’s internal byte buffer (`m_data`), starting at the current cursor position (`m_cursor`). In Protocol Buffers encoding, each byte contributes 7 bits to the result (the lower seven bits), and the most significant bit (MSB) of each byte is a continuation flag:  
- MSB = 1 → more bytes follow  
- MSB = 0 → last byte of this varint  

This method loops until it encounters a byte with MSB=0 or until the end of the buffer is reached, and returns the accumulated 64‑bit value.

---

## Parameters

This member function takes **no** explicit parameters. It operates on the internal state of the `ProtobufStreamReader` instance:

| Member      | Type                 | Description                                |
|-------------|----------------------|--------------------------------------------|
| `m_data`    | `std::vector<uint8_t>` | The raw byte buffer containing varints.    |
| `m_cursor`  | `size_t`             | Current read index into `m_data`.          |

---

## Returns

**`uint64_t`**  
The unsigned integer value decoded from the varint sequence in the buffer. If the end of `m_data` is reached before a terminating byte (MSB=0) is found, the method returns whatever partial value has been accumulated.

---

## Exceptions/Errors

This implementation does **not** throw C++ exceptions. Be aware of the following edge cases:

| Condition                                                            | Behaviour                                                          |
|----------------------------------------------------------------------|--------------------------------------------------------------------|
| Reaching `m_data.size()` before encountering MSB=0 (incomplete varint) | Loop exits and returns partial/incorrect value.                    |
| Varint encoding exceeds 64 bits (more than 10 bytes)                 | No explicit overflow check—higher bits will wrap or be lost.       |
| Empty buffer or cursor already at end                               | Immediate return of `0` (no bytes processed).                     |

**Caller responsibility**: Ensure that the buffer at `m_cursor` contains a valid, well‑formed varint sequence.

---

## Examples

### Example 1: Reading a single small varint

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Varint encoding of 300 → bytes: 0xAC, 0x02
    std::vector<uint8_t> buffer = { 0xAC, 0x02 };
    ProtobufStreamReader reader(buffer);

    uint64_t value = reader.readVarint();
    std::cout << "Decoded varint: " << value << std::endl;
    // Output: Decoded varint: 300

    return 0;
}
```

---

### Example 2: Reading multiple varints consecutively

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Two varints in sequence:
    //   150      → 0x96 0x01
    //   624485   → 0xE5 0x8E 0x26
    std::vector<uint8_t> buffer = { 0x96, 0x01, 0xE5, 0x8E, 0x26 };
    ProtobufStreamReader reader(buffer);

    uint64_t firstValue  = reader.readVarint(); // 150
    uint64_t secondValue = reader.readVarint(); // 624485

    std::cout << "First varint:  " << firstValue  << "\n"
              << "Second varint: " << secondValue << std::endl;
    return 0;
}
```

---

## Notes

- **Protocol Buffers varint encoding** uses 7 bits per byte for data and the 8th bit (MSB) as a continuation flag.  
- **Maximum length** for a 64‑bit varint is 10 bytes. Reading longer sequences will overflow or corrupt the result.
- **Performance:** Uses simple bit masks and shifts—efficient for tightly‐packed integer streams.
- **Stateful cursor:** The internal `m_cursor` advances past each varint. Subsequent calls to `readVarint()` continue from the next unread byte.
- **Thread safety:** Not thread‑safe. Concurrent access to the same `ProtobufStreamReader` must be synchronized externally.

# peekVarint

```markdown
# `ProtobufStreamReader::peekVarint`

```cpp
uint64_t ProtobufStreamReader::peekVarint();
```

---

## Overview

`peekVarint` reads an unsigned variable‑length integer (varint) from the reader’s internal buffer **without** advancing the read cursor. Internally, it temporarily saves the current cursor position, invokes `readVarint()` to decode the next varint, then restores the cursor to its original position. This allows you to inspect the upcoming varint value without consuming it.

---

## Parameters

This member function takes **no** explicit parameters. Instead, it operates on the following internal state of the `ProtobufStreamReader` instance:

| Member     | Type                    | Description                                |
|:-----------|:------------------------|:-------------------------------------------|
| `m_data`   | `std::vector<uint8_t>`  | Raw byte buffer containing the varint(s).  |
| `m_cursor` | `size_t`                | Current read index into `m_data`.          |

---

## Returns

**`uint64_t`**  
The unsigned 64‑bit integer value decoded from the varint sequence starting at the current cursor. If the buffer does not contain a complete varint (MSB=0) before the end, it returns whatever partial value was accumulated (identical behavior to `readVarint()`).

---

## Exceptions / Error Conditions

This implementation does **not** throw C++ exceptions. Be aware of these edge cases (inherited from `readVarint()`):

| Condition                                                                   | Behaviour                                                                      |
|:----------------------------------------------------------------------------|:-------------------------------------------------------------------------------|
| Reaching `m_data.size()` before encountering a byte with MSB=0 (incomplete varint) | Returns the partial/incorrect value that was accumulated so far.               |
| Varint encoding exceeds 64 bits (more than 10 bytes)                        | No explicit overflow check—higher‐order bits will be dropped or wrap around.   |
| Empty buffer or cursor at end                                               | Immediate return of `0` (no bytes processed).                                  |

**Note:** Since `peekVarint()` restores `m_cursor`, it never consumes any bytes. It is the caller’s responsibility to ensure the buffer at `m_cursor` actually contains a valid, well‑formed varint.

---

## Examples

### Example 1: Peeking before consuming

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Buffer holds a single varint: 300 → { 0xAC, 0x02 }
    std::vector<uint8_t> buffer = { 0xAC, 0x02 };
    ProtobufStreamReader reader(buffer);

    // Peek at the next varint (300), but don't advance the cursor
    uint64_t peeked = reader.peekVarint();
    std::cout << "Peeked varint: " << peeked << std::endl;
    // Cursor is still at 0, so reading now yields the same value
    uint64_t actual = reader.readVarint();
    std::cout << "After readVarint(): " << actual << std::endl;
    // Output:
    //   Peeked varint: 300
    //   After readVarint(): 300

    return 0;
}
```

### Example 2: Inspecting multiple upcoming values

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Sequence of two varints:
    //   150      → 0x96, 0x01
    //   624485   → 0xE5, 0x8E, 0x26
    std::vector<uint8_t> buffer = { 0x96, 0x01, 0xE5, 0x8E, 0x26 };
    ProtobufStreamReader reader(buffer);

    // Peek first varint without advancing
    std::cout << "First peek:  " << reader.peekVarint() << std::endl; // 150
    // Still at the start, now consume it
    std::cout << "First read:  " << reader.readVarint() << std::endl; // 150

    // Peek second varint without advancing
    std::cout << "Second peek: " << reader.peekVarint() << std::endl; // 624485
    // Consume second varint
    std::cout << "Second read: " << reader.readVarint() << std::endl; // 624485

    return 0;
}
```

---

## Notes

- **Uses `readVarint()` internally:**  
  Saves and restores `m_cursor` around the call to `readVarint()`, so the underlying buffer is not consumed.
- **Varint encoding recap:**  
  Each byte contributes 7 data bits; the MSB (bit‑7) is a continuation flag (1 = more bytes follow, 0 = last byte).
- **Maximum length for a 64‑bit varint:** 10 bytes. Longer sequences may overflow or corrupt the result.
- **Performance:** Very efficient—simple bit masks, shifts, and pointer arithmetic.
- **Thread safety:** Not thread‑safe. Synchronize external access if using the same reader instance across threads.
- **Caller responsibility:** Ensure the buffer at `m_cursor` actually contains a well‑formed varint sequence if you rely on a correct peek.

---

## See Also

- **`ProtobufStreamReader::readVarint()`** — Decodes and advances past a varint in the buffer.
```

# fieldNumber

# `ProtobufStreamReader::fieldNumber`

```cpp
quint64 ProtobufStreamReader::fieldNumber()
{
    return peekVarint() >> 3;
}
```

---

## Overview

Decodes the next Protocol Buffers “tag” varint from the internal buffer **without** advancing the read cursor, then extracts and returns its field number portion. In the Protobuf wire format, each tag is a varint where the lower 3 bits encode the wire type and the remaining higher bits encode the field number. This method simply right‐shifts the peeked varint by 3 to isolate the field number.

---

## Parameters

This method takes **no** explicit parameters. Instead, it operates on the following internal state of the `ProtobufStreamReader` instance:

| Member     | Type                   | Description                                |
|:-----------|:-----------------------|:-------------------------------------------|
| `m_data`   | `std::vector<uint8_t>` | Raw byte buffer containing the encoded data. |
| `m_cursor` | `size_t`               | Current read index into `m_data`.          |

---

## Returns

**`quint64`**  
The field number of the next tag in the buffer (i.e. the varint value shifted right by 3). If the buffer does not contain a complete varint tag, the result reflects whatever partial value `peekVarint()` returned, shifted right by 3.

---

## Exceptions / Error Conditions

This implementation does **not** throw C++ exceptions. Instead, it inherits the behavior of `peekVarint()` (and ultimately `readVarint()`):

| Condition                                                                      | Behavior                                                                    |
|:-------------------------------------------------------------------------------|:----------------------------------------------------------------------------|
| Incomplete varint (no byte with MSB=0 before end of buffer)                    | Returns the partial (possibly incorrect) value accumulated so far, then `>> 3`. |
| Varint encoding exceeding 64 bits (more than 10 bytes)                         | No explicit overflow check—high‐order bits may be dropped or wrap around.    |
| Empty buffer or cursor at end                                                  | Returns `0`.                                                                |

> **Note:** Since `peekVarint()` saves and restores `m_cursor`, `fieldNumber()` never advances the cursor or consumes any bytes. It is the caller’s responsibility to later consume the tag (e.g. via `readVarint()` or a specialized skip function) if desired.

---

## Examples

### Example 1: Inspecting a single-field tag

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Construct a single tag: field 5, wire type 2 (length‐delimited)
    // Tag varint = (5 << 3) | 2 = 0b0010_1010 = 0x2A
    std::vector<uint8_t> buffer = { 0x2A };
    ProtobufStreamReader reader(buffer);

    // Peek the field number (5) without consuming the byte.
    quint64 fieldNum = reader.fieldNumber();
    std::cout << "Field number (peek): " << fieldNum << std::endl;  // outputs 5

    // Underlying cursor is still at 0, so reading the tag consumes 0x2A now:
    quint64 tag = reader.readVarint();
    std::cout << "Read raw tag varint: 0x" 
              << std::hex << tag << std::dec << std::endl;          // outputs 0x2A

    return 0;
}
```

### Example 2: Parsing multiple tags in sequence

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Buffer containing two tags:
    //  - field 1, varint    → (1 << 3) | 0 = 0x08
    //  - field 17, varint   → (17 << 3) | 0 = 0x88, 0x01 (since 17<<3 = 136 = 0x88)
    std::vector<uint8_t> buffer = { 0x08, 0x88, 0x01 };
    ProtobufStreamReader reader(buffer);

    // First tag
    std::cout << "First field #:  " << reader.fieldNumber() << std::endl; // 1
    reader.readVarint();                                                  // consume tag

    // Second tag
    std::cout << "Second field #: " << reader.fieldNumber() << std::endl; // 17
    reader.readVarint();                                                  // consume tag

    return 0;
}
```

---

## Notes

- **Uses `peekVarint()` internally**  
  `fieldNumber()` calls `peekVarint()` to decode the next varint tag without advancing `m_cursor`.  
- **Tag structure recap**  
  - Lower 3 bits: wire type (0–5)  
  - Higher bits: field number (shift right by 3)  
- **Does not consume bytes**  
  After calling `fieldNumber()`, you must explicitly consume the tag (and any subsequent data) if you intend to move the cursor forward.  
- **Thread safety**  
  The method is **not** thread‑safe. Synchronize access if sharing the same reader across threads.  
- **Max varint tag length**  
  A 64‑bit varint can span up to 10 bytes. Overflow or malformed sequences may yield unexpected results.

---

## See Also

- **`ProtobufStreamReader::peekVarint()`** — Decode a varint without advancing the cursor.  
- **`ProtobufStreamReader::readVarint()`** — Decode and consume a varint tag or value.  
- **`ProtobufStreamReader::wireType()`** (if available) — Extract the wire type (lower 3 bits) from the next tag.

# wireType

```markdown
# `ProtobufStreamReader::wireType`

```cpp
ProtobufStreamReader::WireType ProtobufStreamReader::wireType();
```

## Overview

Examines the next Protocol Buffers tag (the “key” varint) in the input stream without consuming any bytes, and returns its 3‑bit wire type. In Protocol Buffers encoding, each field is prefixed by a varint “key” composed of:

```
key = (field_number << 3) | wire_type
```

Calling `wireType()` lets you branch on how to decode the forthcoming value (e.g. varint, fixed‑width, length‑delimited, etc.) while leaving the reader’s cursor in place.

## Parameters

This method has **no** explicit parameters. It operates on the reader’s internal state:

| Member     | Type                   | Description                    |
|:-----------|:-----------------------|:-------------------------------|
| `m_data`   | `std::vector<uint8_t>` | Backing buffer of raw bytes    |
| `m_cursor` | `size_t`               | Current read index in `m_data` |

## Returns

**`WireType`**  
An enumeration value (0–7) representing the wire type of the upcoming field, as defined by the Protocol Buffers binary format:

| Value | Enumerant           | Meaning                                                  |
|:-----:|:--------------------|:---------------------------------------------------------|
| 0     | `Varint`            | Varint-encoded integer                                   |
| 1     | `Fixed64`           | 8‑byte fixed-width                                       |
| 2     | `LengthDelimited`   | Length‑delimited (strings, bytes, embedded messages)     |
| 3     | `StartGroup`        | Deprecated group start                                   |
| 4     | `EndGroup`          | Deprecated group end                                     |
| 5     | `Fixed32`           | 4‑byte fixed-width                                       |
| 6–7   | *(Reserved)*        | Reserved (invalid if encountered)                        |

## Exceptions / Error Conditions

`wireType()` does **not** throw C++ exceptions. It leverages `peekVarint()` internally, so it inherits its error‐tolerance and potential pitfalls:

| Condition                                                                                                       | Behaviour                                                                     |
|:-----------------------------------------------------------------------------------------------------------------|:-------------------------------------------------------------------------------|
| Buffer ends before a complete varint “key” is decoded (MSB never clears)                                         | Returns whatever partial varint value was accumulated, then masks its lower 3 bits—this may yield an invalid wire type. |
| More than 10 bytes are present without MSB=0 (varint overflow)                                                   | Higher‐order bits are dropped or wrapped; the resulting 3 LSBs may be corrupted. |
| `m_cursor` at or past end of buffer (empty buffer)                                                               | `peekVarint()` returns `0`, so `wireType()` yields `WireType::Varint` (0).      |

> **Caller Responsibility:** Ensure that the buffer at `m_cursor` actually contains a well‑formed varint tag if you rely on a valid wire type. Malformed or incomplete varints can produce undefined or unexpected results.

## Examples

### Example 1: Peeking and reading a varint field

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Buffer: field#1, wireType=varint (0) → key=0x08, followed by varint value 150 → {0x96, 0x01}
    std::vector<uint8_t> buffer = { 0x08, 0x96, 0x01 };
    ProtobufStreamReader reader(buffer);

    // Inspect the wire type without advancing the cursor
    if (reader.wireType() == ProtobufStreamReader::WireType::Varint) {
        // Now consume the varint payload
        uint64_t value = reader.readVarint();
        std::cout << "Decoded varint field: " << value << std::endl;
    }
    return 0;
}
```

**Output**

```
Decoded varint field: 150
```

### Example 2: Handling a length‑delimited string field

```cpp
#include <iostream>
#include <vector>
#include <string>
#include "ProtobufStreamReader.h"

int main() {
    // Buffer: field#2, wireType=length‑delimited (2) → key=0x12
    // Length=4 → 0x04, followed by ASCII "Test"
    std::vector<uint8_t> buffer = { 0x12, 0x04, 'T', 'e', 's', 't' };
    ProtobufStreamReader reader(buffer);

    // Peek wire type
    if (reader.wireType() == ProtobufStreamReader::WireType::LengthDelimited) {
        // Consume and read the actual string
        std::string text = reader.readLengthDelimitedAsString();
        std::cout << "Decoded string: " << text << std::endl;
    }
    return 0;
}
```

**Output**

```
Decoded string: Test
```

## Notes

- **Non‑consumptive peek**  
  Internally calls `peekVarint()`, which saves and restores `m_cursor`, so no bytes are consumed by `wireType()`.
- **Lightweight bit‐masking**  
  Extracts the lower three bits of the raw varint key (`& 0b111`) to compute the wire type.
- **Protocol Buffers compliance**  
  Wire types follow the standard Protobuf spec; see the [Protocol Buffers encoding guide](https://developers.google.com/protocol-buffers/docs/encoding#structure) for details.
- **Thread safety**  
  Not thread‑safe. Guard concurrent access if sharing the same reader instance across threads.

## See Also

- **`ProtobufStreamReader::peekVarint()`** — Peek a raw varint key without advancing the cursor  
- **`ProtobufStreamReader::readVarint()`** — Decode and consume a varint from the buffer  
- **`ProtobufStreamReader::readLengthDelimited()`** / **`readLengthDelimitedAsString()`** — Read length‑delimited data  
```
```

# readVarintField

# `ProtobufStreamReader::readVarintField`

```cpp
quint64 ProtobufStreamReader::readVarintField();
```

---

## Overview

`readVarintField` is a convenience method for reading a Protocol Buffers “varint” field from the internal byte buffer. In the Protobuf wire format, each field is prefixed by a *key* (sometimes called the tag), which itself is a varint encoding that combines the **field number** and the **wire type**. A varint‑typed field uses wire type `0`. This method:

1. **Skips** the field key (field number + wire type) by reading a varint.
2. **Reads** and returns the actual varint value of the field.

Internally, it simply calls `readVarint()` twice: once to consume the tag and once more to decode the value.

---

## Parameters

This member function takes **no** explicit parameters. It operates on the reader’s internal state:

| Member      | Type                     | Description                                 |
|-------------|--------------------------|---------------------------------------------|
| `m_data`    | `std::vector<uint8_t>`   | The raw byte buffer containing the message. |
| `m_cursor`  | `size_t`                 | Current read index into `m_data`.           |

---

## Returns

**`quint64`**  
The decoded unsigned integer value of the varint field. If the buffer ends prematurely or the varint is malformed, the returned value may be incomplete or zero.

---

## Exceptions / Errors

This implementation does **not** throw C++ exceptions. Instead it relies on the caller to ensure that:

- The buffer contains at least one well‑formed varint (for the tag) followed by another well‑formed varint (for the value).
- The wire type encoded in the tag is indeed `0` (varint). Calling this method on a non‑varint wire type will result in unexpected data or partial reads.
- The varint sequences do not exceed the maximum length of 10 bytes for a 64‑bit integer.

| Condition                                                            | Behaviour                                                          |
|----------------------------------------------------------------------|--------------------------------------------------------------------|
| Buffer ends before tag varint terminates                              | Returns partial/incorrect “tag” value and subsequent call returns 0 or garbage. |
| Buffer ends before value varint terminates                            | Returns partial/incorrect value.                                   |
| Varint exceeds 64 bits (more than 10 bytes)                           | Bits beyond 64 may be dropped or wrapped.                          |

---

## Examples

### Example 1: Reading a single varint field

Suppose you have a Protobuf‑encoded buffer representing:
```protobuf
message Example {
  optional uint32 id = 1;
}
```
and the field `id=150` is encoded as:

- **Tag**: `(field_number=1 << 3) | wire_type=0` → `0x08`
- **Value**: varint(150) → `0x96 0x01`

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    // Buffer bytes: 0x08 (tag), 0x96 0x01 (150 in varint)
    std::vector<uint8_t> buffer = { 0x08, 0x96, 0x01 };
    ProtobufStreamReader reader(buffer);

    quint64 id = reader.readVarintField();
    std::cout << "Decoded id: " << id << std::endl;
    // Output: Decoded id: 150

    return 0;
}
```

---

### Example 2: Reading multiple varint fields in sequence

Consider a message with two varint fields:

```protobuf
message Multi {
  optional uint32 first  = 1;
  optional uint64 second = 2;
}
```

Buffer layout:
```
0x08, 0x96,0x01     // field 1 = 150
0x10, 0xE5,0x8E,0x26 // field 2 = 624485
```

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"

int main() {
    std::vector<uint8_t> buffer = {
        0x08, 0x96, 0x01,        // first = 150
        0x10, 0xE5, 0x8E, 0x26   // second = 624485
    };
    ProtobufStreamReader reader(buffer);

    quint64 firstValue  = reader.readVarintField(); // reads tag=1, value=150
    quint64 secondValue = reader.readVarintField(); // reads tag=2, value=624485

    std::cout << "First field:  " << firstValue  << "\n"
              << "Second field: " << secondValue << std::endl;
    return 0;
}
```

---

## Notes

- **Underlying call**: Internally, `readVarintField()` invokes `readVarint()` twice. The first call discards the combined field‑number/wire‑type tag, the second returns the actual field value.
- **Wire type 0 only**: This helper should only be used for varint‑encoded fields (wire type = 0). Other wire types (length-delimited, fixed32/64) require different handling.
- **Cursor advancement**: After execution, `m_cursor` has advanced past both the tag and the value varint, ready for the next field.
- **Performance**: Bit‐wise operations and a simple loop make varint decoding efficient. No dynamic allocations occur during parsing.
- **Thread Safety**: Not thread‐safe. If multiple threads parse the same buffer, external synchronization is required.
- **Error Handling**: There is no built‑in guard against malformed streams. The caller must ensure the byte buffer contains well‑formed varint sequences. Otherwise, you may observe partial reads or integer overflow.

# readLengthDelimitedRecord

```markdown
## `ProtobufStreamReader::readLengthDelimitedRecord`

### Overview
Reads and consumes a single **length-delimited** record from the underlying Protocol Buffers stream, starting at the reader’s current cursor. In Protobuf binary encoding, length-delimited fields are prefixed by a varint key (field number + wire type) followed by a varint length and that number of raw bytes. This helper method ensures the wire type matches `LengthDelimited`, skips the key, reads the length, and then hands back a `std::string_view` pointing directly into the reader’s internal buffer for zero-copy access to the payload.

### Parameters
This method takes **no explicit parameters**. It operates on the reader’s internal state:

| Member      | Type                 | Description                                   |
|-------------|----------------------|-----------------------------------------------|
| `m_data`    | `std::vector<uint8_t>` | Backing buffer containing the encoded message |
| `m_cursor`  | `size_t`             | Current read index into `m_data`              |

### Returns
**`std::string_view`**  
A view into the length-delimited payload bytes. If any precondition fails (wrong wire type, insufficient data, etc.), an empty `std::string_view` is returned.

### Exceptions/Errors
This implementation does **not** throw C++ exceptions. Instead, it signals failure by returning an empty `std::string_view`. Common failure cases include:

| Condition | Result |
|-----------|--------|
| `wireType()` is not `LengthDelimited` | Immediately returns empty view (no bytes consumed) |
| Buffer ends before the length varint or payload bytes are fully available | Returns empty view and leaves `m_cursor` unchanged beyond the failed read |
| Malformed varint (e.g., exceeds buffer) when reading the length | Undefined but likely returns empty view due to bounds check failure |

Callers must ensure that the buffer contains a well-formed length-delimited field before invoking this helper.

### Examples

#### Example 1: Directly reading a byte array payload
```cpp
std::vector<uint8_t> buffer = {
    0x0A,       // field 1, wire type LengthDelimited
    0x03,       // length = 3
    'f', 'o', 'o'
};
ProtobufStreamReader reader(buffer);

auto payload = reader.readLengthDelimitedRecord();
if (!payload.empty()) {
    // payload == "foo"
    std::cout << "Payload size: " << payload.size() << std::endl;
}
```

#### Example 2: Skipping to the next field after processing
```cpp
std::vector<uint8_t> buffer = {
    0x12,       // field 2, wire type LengthDelimited
    0x05,       // length = 5
    'H','e','l','l','o',
    0x18,       // field 3, wire type Varint
    0x96, 0x01  // value = 150
};
ProtobufStreamReader reader(buffer);

auto msg = reader.readLengthDelimitedRecord(); // consumes the string
std::cout << "Read message: " << std::string(msg) << std::endl;

uint64_t numeric = reader.readVarint(); // continues from the next field
std::cout << "Next field value: " << numeric << std::endl;
```

### Notes
- Internally, the method first calls `wireType()` to verify the upcoming field is length-delimited, then calls `readVarint()` twice: once to consume the key and once to read the payload length.
- The payload is not copied—`std::string_view` points directly into `m_data`, so the buffer must remain alive for the duration of the view’s usage.
- Cursor advancement only occurs on success: the payload bytes are skipped and `m_cursor` moves forward by the length of the record. Failure returns leave the cursor at its previous position to allow alternative handling.
- This helper is ideal for parsing embedded messages, strings, or raw byte blobs that fit the protocol’s length-delimited definition.
- The caller is responsible for interpreting the payload (e.g., converting to `std::string`, passing to another parser, etc.).
```

# readString

# `ProtobufStreamReader::readString`

Reads a length‑delimited field from the Protocol Buffers stream and interprets it as a UTF‑8–encoded string, returning the result as a Qt `QString`.

---

## Overview

In the Protobuf binary format, **length‑delimited** fields (wire type 2) consist of a varint‑encoded key, a varint‐encoded length, and then that many raw bytes. The `readString()` method is a convenience wrapper around the lower‑level helper `readLengthDelimitedRecord()`. It:

1. Invokes `readLengthDelimitedRecord()` to extract the raw byte payload.
2. Converts those bytes from UTF‑8 into a `QString` via `QString::fromUtf8`.

This function is ideal for reading Protobuf `string` or `bytes` fields directly into Qt’s `QString` type.

---

## Declaration

```cpp
QString ProtobufStreamReader::readString();
```

---

## Parameters

This method takes **no explicit parameters**. Internally, it operates on the reader’s state:

| Member   | Type                    | Description                                 |
|----------|-------------------------|---------------------------------------------|
| `m_data` | `std::vector<uint8_t>`  | Backing buffer containing the encoded message |
| `m_cursor` | `size_t`              | Current read index into `m_data`            |

---

## Returns

**`QString`**  
- The UTF‑8–decoded contents of the next length‑delimited field.
- If no valid length‑delimited field is found or if the underlying read fails, returns an empty `QString`.

---

## Exceptions / Error Handling

- **No C++ exceptions** are thrown by this function.
- Errors are signaled by returning an empty `QString`. Common failure modes include:
  - The upcoming field does not have wire type **LengthDelimited**.
  - The buffer ends before the length varint or payload is fully available.
  - Malformed UTF‑8 in the payload (invalid sequences are replaced by Qt’s replacement character `\uFFFD`).

Callers should check whether the returned `QString` is empty to detect a failure or an actual empty string value in the Protobuf data.

---

## Examples

### Example 1: Reading a simple `string` field

```cpp
#include "ProtobufStreamReader.h"
#include <QDebug>

// Buffer encoding:
//   field 1 (wire type 2), length = 5, payload = "Hello"
std::vector<uint8_t> buffer = {
    0x0A,       // key: field 1, LengthDelimited
    0x05,       // length = 5
    'H','e','l','l','o'
};

ProtobufStreamReader reader(buffer);
QString message = reader.readString();

if (!message.isEmpty()) {
    qDebug() << "Read string field:" << message;  // Output: "Read string field: Hello"
} else {
    qWarning() << "Failed to read the string field.";
}
```

### Example 2: Reading a string then a varint field

```cpp
#include "ProtobufStreamReader.h"
#include <QDebug>

// Buffer encoding:
//   field 2 (wire type 2), length = 3, payload = "foo"
//   field 3 (wire type 0), varint = 150
std::vector<uint8_t> buffer = {
    0x12,       // key: field 2, LengthDelimited
    0x03,       // length = 3
    'f','o','o',
    0x18,       // key: field 3, Varint
    0x96, 0x01  // varint(150)
};

ProtobufStreamReader reader(buffer);

// Read the UTF‑8 string from field 2
QString fooString = reader.readString();
qDebug() << "Field 2 (string):" << fooString;  // "foo"

// Continue reading next varint field (field 3)
uint64_t value = reader.readVarint();
qDebug() << "Field 3 (varint):" << value;      // 150
```

---

## Notes

- **Underlying helper**:  
  `readString()` delegates to `readLengthDelimitedRecord()`, which:
  1. Verifies the wire type is `LengthDelimited`.
  2. Reads the key varint (field number + wire type).
  3. Reads the length varint.
  4. Returns a `std::string_view` pointing into the reader’s buffer for zero‑copy access.
- **UTF‑8 decoding**:  
  Uses `QString::fromUtf8(const char*, int)`; invalid UTF‑8 sequences are replaced by the Unicode replacement character (`U+FFFD`).
- **Buffer lifetime**:  
  Although `readLengthDelimitedRecord()` does not copy the payload, `readString()` immediately performs a deep copy into the `QString`. There is no dangling‐pointer risk, even if the internal buffer is mutated or destroyed afterward.
- **Cursor advancement**:  
  On success, the reader’s internal cursor advances past the length‑delimited payload. On failure, the cursor remains unchanged, allowing alternative parsing strategies.
- **Empty string vs. error**:  
  An empty result may indicate either a legitimately empty field (`length = 0`) or a read failure. Callers should validate the context (e.g., expected field presence or pre‑checking `wireType()`) if distinguishing these cases is critical.

# readSubMessage

# `ProtobufStreamReader::readSubMessage`

---

## Overview

`readSubMessage()` extracts the next **length‐delimited** embedded (nested) message from the current Protocol Buffer stream and returns a fresh `ProtobufStreamReader` instance that is pre‑loaded with exactly the raw bytes of that sub‑message payload. Internally, it calls `readLengthDelimitedRecord()` to slice out the payload (key + length varint + payload) and constructs a new reader over that payload. The parent reader’s cursor is advanced past the sub‑message, allowing you to continue parsing the outer message seamlessly while using the returned reader to decode fields inside the nested message.

---

## Syntax

```cpp
ProtobufStreamReader ProtobufStreamReader::readSubMessage();
```

---

## Parameters

This method takes **no parameters**. It operates on the calling reader’s internal buffer (`m_data`) and cursor (`m_cursor`).

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | —           |

---

## Returns

| Return Type             | Description                                                                                                                                        |
|:-----------------------:|----------------------------------------------------------------------------------------------------------------------------------------------------|
| `ProtobufStreamReader`  | A new stream reader whose buffer contains exactly the bytes of the nested length‑delimited record. On success, its cursor is at the start of that payload and the parent reader’s cursor is moved past the sub‑message.<br><br>On failure (wrong wire type, truncated/malformed data), `readLengthDelimitedRecord()` yields an empty view and the returned reader is empty (zero-length buffer), signaling that no valid sub‑message was parsed. |

---

## Exceptions / Error Handling

- **No exceptions thrown**: This method is `noexcept` and never throws.
- **Failure signaling**: Instead of throwing, any parse‐time error (wrong wire type, incomplete varint, insufficient bytes, etc.) results in an “empty” `ProtobufStreamReader` (its internal buffer length is zero).  
- **Detection**: To detect a failure, check whether the returned reader is empty (e.g. via a hypothetical `empty()` or by inspecting its buffer size) before attempting to read fields from it.

---

## Examples

### Example 1: Parsing a single embedded message in a larger stream

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"
#include "ParentMessage.pb.h"
#include "ChildMessage.pb.h"

int main() {
    // Suppose data.bin holds a ParentMessage, and field #3 is a nested ChildMessage.
    std::vector<uint8_t> raw = loadFromDisk("data.bin");
    ProtobufStreamReader parentReader(raw);
    ParentMessage parent;

    // Read through top‐level ParentMessage fields
    while (parentReader.readNext(parent)) {
        if (parentReader.fieldNumber() == 3) {
            // Extract the nested ChildMessage as its own reader
            ProtobufStreamReader childReader = parentReader.readSubMessage();
            ChildMessage child;

            if (!childReader.empty() && childReader.readNext(child)) {
                std::cout << "Child ID:   " << child.id()   << "\n"
                          << "Child Name: " << child.name() << "\n";
            } else {
                std::cerr << "Failed to parse embedded ChildMessage.\n";
            }
        }
    }

    return 0;
}
```

---

### Example 2: Iterating over multiple embedded messages in a raw buffer

```cpp
#include <iostream>
#include <vector>
#include "ProtobufStreamReader.h"
#include "NestedMessage.pb.h"

int main() {
    // Construct a buffer containing two length‑delimited sub‑messages back-to-back:
    std::vector<uint8_t> buffer = {
        0x1A, 0x03,       // key (field 3, LengthDelimited) + length=3
          0x08, 0x96, 0x01,  // inside nested: field1=150
        0x1A, 0x02,       // key (field 3, LengthDelimited) + length=2
          0x08, 0x03      // inside nested: field1=3
    };

    ProtobufStreamReader topReader(buffer);
    NestedMessage nested;

    // Loop until we exhaust the top-level buffer
    while (!topReader.eof()) {
        ProtobufStreamReader subReader = topReader.readSubMessage();
        if (subReader.empty()) {
            std::cerr << "No more valid sub‑messages or parse error.\n";
            break;
        }

        // Parse fields inside each nested message
        while (subReader.readNext(nested)) {
            std::cout << "Nested.field1 = " << nested.field1() << "\n";
        }
    }

    return 0;
}
```

---

## Notes

- **Zero‑copy payload**  
  The sub‑reader shares the parent’s buffer via `std::string_view` (no deep copy). The parent reader and its backing data must remain alive for the entire lifetime of the returned sub‑reader.

- **Cursor advancement**  
  - **Success**: the parent’s `m_cursor` advances past the embedded message key, length varint, and payload bytes.  
  - **Failure**: the parent cursor remains largely unchanged and the returned reader is empty.

- **No nested parsing performed**  
  `readSubMessage()` does **not** decode the contents of the nested message itself; it merely slices out the raw bytes. Use `readNext()`, `readVarint()`, etc. on the returned reader to decode its fields.

- **Error detection**  
  Since this API is non‑throwing, always check the returned reader’s buffer length (or call a hypothetical `empty()` helper) before parsing the nested message.

- **Wire‑type enforcement**  
  Internally, `readSubMessage()` delegates to `readLengthDelimitedRecord()`, which first verifies the upcoming wire type is `LengthDelimited` and then reads/skips the key and length varint. Any mismatch or malformed data yields an empty view.

---

*End of `ProtobufStreamReader::readSubMessage()` documentation.*

# atEnd

# `ProtobufStreamReader::atEnd`

**Signature**  
```cpp
bool atEnd() const;
```

---

## Overview

Determines whether the internal read cursor has reached (or passed) the end of the underlying data buffer. This method is typically used in loops to check if there is more Protobuf data to parse or if the reader has exhausted its input.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | `true` if the internal cursor is at or beyond the end of the data buffer; otherwise, `false`. |

---

## Exceptions / Errors

This function is marked `const` and does **not** throw any exceptions by itself. However, keep in mind:

- **Undefined Behavior** may occur if the `ProtobufStreamReader` object is moved from, destroyed, or its internal data buffer is invalidated concurrently while calling this method.
- No range checks beyond the comparison are performed—calling code must ensure that subsequent read calls guard against out‑of‑bounds access.

---

## Examples

Below are two common usage scenarios demonstrating how `atEnd()` is used in practice.

---

### Example 1: Simple Read Loop

Iterate over a buffer of concatenated Protobuf messages until there is no more data:

```cpp
#include "ProtobufStreamReader.h"
#include "MyMessage.pb.h"

std::vector<uint8_t> rawData = /* ... load or receive data ... */;
ProtobufStreamReader reader(rawData);

while (!reader.atEnd()) {
    MyMessage msg;
    bool ok = reader.readMessage(msg);
    if (!ok) {
        std::cerr << "Failed to parse a message at position "
                  << reader.cursor() << std::endl;
        break;
    }
    // Process the parsed message...
    processMessage(msg);
}
```

---

### Example 2: Conditional Parsing with Lookahead

Check for more data before peek‑reading or skipping ahead:

```cpp
#include "ProtobufStreamReader.h"
#include "MyMessage.pb.h"

std::vector<uint8_t> packetData = /* ... network packet ... */;
ProtobufStreamReader reader(packetData);

// Only attempt to read if there is enough data left
if (!reader.atEnd()) {
    // Peek the next message size without advancing cursor permanently
    size_t upcomingSize = reader.peekMessageSize();
    if (reader.remainingBytes() >= upcomingSize) {
        MyMessage next;
        reader.readMessage(next);
        handleMessage(next);
    } else {
        std::cout << "Insufficient data for next message, waiting for more...\n";
    }
} else {
    std::cout << "All data consumed, no messages to parse.\n";
}
```

---

## Notes

- **Complexity**: This method performs a single comparison (`m_cursor >= m_data.size()`), so it runs in **O(1)** time.
- **Thread Safety**: Although `atEnd()` is a `const` method, it is **not** inherently thread-safe if other threads modify the same `ProtobufStreamReader` instance or its underlying buffer concurrently.
- **Cursor Semantics**:  
  - If `m_cursor == m_data.size()`, you are exactly at the end (no more bytes to read).  
  - If `m_cursor > m_data.size()`, you have gone past the end—calling code should normally avoid this state.
- **Typical Usage**:  
  Use `atEnd()` as a guard condition in parsing loops to prevent out-of-bounds reads and to signal completion of the data stream.  
- **No Side Effects**: Calling this function does not advance the cursor or alter any internal state. It is a pure predicate.

# skip

# `ProtobufStreamReader::skip`

```cpp
void ProtobufStreamReader::skip();
```

## Overview

`skip()` is a convenience helper that advances the reader’s cursor past the next Protocol Buffers field—of whatever wire type—without returning its value. It does so by inspecting the upcoming field’s wire type (via `wireType()`) and dispatching to the appropriate “skip” routine:

- **Varint (wire type 0)** → calls `readVarintField()` to consume both the tag and the value.  
- **Length‑delimited (wire type 2)** → calls `readLengthDelimitedRecord()` to consume the tag, the length varint, and the payload bytes.  
- **Fixed64 (wire type 1), StartGroup (3), EndGroup (4), Fixed32 (5)** → these types are deprecated or unsupported. In that case, a warning is emitted and the cursor is moved to the end of the buffer, effectively aborting further reads.

Use `skip()` when you want to ignore entire fields (for example, unknown fields or fields you do not care about) in a low‑level Protobuf parsing routine.

---

## Parameters

This member function has **no** explicit parameters. It operates solely on the reader’s internal state:

| Member     | Type                   | Description                                       |
|:-----------|:-----------------------|:--------------------------------------------------|
| `m_data`   | `std::vector<uint8_t>` | Underlying byte buffer containing the message.    |
| `m_cursor` | `size_t`               | Current read position (index) within `m_data`.    |

---

## Returns

**`void`**  
Advances `m_cursor` past the next field. No value is returned.

---

## Errors / Warnings

This method does **not** throw C++ exceptions. Instead it logs a warning and moves the cursor to the end of the buffer if it encounters a deprecated or unsupported wire type:

| Condition                                                 | Behaviour                                                            |
|:----------------------------------------------------------|:---------------------------------------------------------------------|
| Upcoming wire type is **Fixed64** (wire 1)                | `qWarning()` emitted, `m_cursor` set to `m_data.size()`.             |
| Upcoming wire type is **StartGroup** (wire 3) or **EndGroup** (4) | `qWarning()` emitted, `m_cursor` set to `m_data.size()`.             |
| Upcoming wire type is **Fixed32** (wire 5)                | `qWarning()` emitted, `m_cursor` set to `m_data.size()`.             |

> **Note:** If the buffer ends unexpectedly or the varint for the tag is malformed, underlying calls (`wireType()`, `readVarintField()`, `readLengthDelimitedRecord()`) may produce incomplete reads or leave `m_cursor` at the end of `m_data`. Callers must ensure the buffer is well‑formed before invoking `skip()`.

---

## Examples

### Example 1: Skipping Unknown Fields in a Parsing Loop

In a custom parser for a message, you may only care about certain field numbers. All others can be skipped:

```cpp
ProtobufStreamReader reader(buffer);
while (reader.remainingBytes() > 0) {
    auto wt = reader.wireType();
    auto tag = reader.readVarint();               // consume key varint
    uint32_t fieldNumber = tag >> 3;

    switch (fieldNumber) {
        case 1:
            // read a uint32 varint field
            uint64_t id = reader.readVarint();
            processId(id);
            break;

        case 2:
            // read a length-delimited string field
            auto view = reader.readLengthDelimitedRecord();
            processText(std::string(view));
            break;

        default:
            // Skip any other/unrecognized field entirely
            reader.skip();
            break;
    }
}
```

### Example 2: Ignoring a Nested Message

Suppose you discover a nested message (length‑delimited), but want to bypass its contents completely:

```cpp
// Buffer: [0x1A, <len varint>, ...nested-message bytes...]
ProtobufStreamReader reader(buffer);

// Peek wire type: should be LengthDelimited for nested message
if (reader.wireType() == ProtobufStreamReader::WireType::LengthDelimited) {
    // Skip the entire nested message block without parsing it
    reader.skip();
}

// At this point, reader.m_cursor points to the next field after the nested message.
```

### Example 3: Skipping a Simple Varint Field

When you know the next field is a varint but don’t care about its value, simply call:

```cpp
// Buffer: [0x08, 0x96, 0x01]  // field#1, varint(150)
ProtobufStreamReader reader(buffer);

// wireType() == Varint → skip() will consume both tag and value
reader.skip();

// reader.remainingBytes() == 0 after skip()
```

---

## Notes

- **Zero‑copy skipping**  
  Both `readVarintField()` and `readLengthDelimitedRecord()` advance the cursor without additional heap allocations.  
- **Dependency on `wireType()`**  
  `skip()` calls `wireType()`, which itself peeks the varint tag without moving `m_cursor`.  
- **Unsupported/Deprecated types**  
  Fixed‑width fields (32‑ or 64‑bit) and group wire types are deprecated in modern Protobuf. They trigger a warning and abort further parsing by jumping to the end of the buffer.  
- **Buffer integrity**  
  Ensure the underlying byte buffer is well‑formed before invoking `skip()`. Malformed varint tags or truncated length prefixes can lead to undefined behavior or incomplete skips.  
- **Thread safety**  
  Not thread‑safe. Concurrent access to the same reader instance must be externally synchronized.  

---

**See also:**  
- [`ProtobufStreamReader::wireType()`] for peeking the next field’s wire type.  
- [`ProtobufStreamReader::readVarintField()`] for reading/consuming a varint field.  
- [`ProtobufStreamReader::readLengthDelimitedRecord()`] for reading/consuming length‑delimited fields.