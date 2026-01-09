# dumpRawData

```markdown
# `dumpRawData`

## Overview
`dumpRawData` is a small utility that outputs raw byte buffers to `std::cout` in a human-readable form. When the provided buffer contains only printable text characters (bytes with values ≥ 0x20), it streams the original content directly. If any byte falls below that threshold—suggesting non-printable/binary data—the function converts the entire buffer to its hexadecimal representation using Qt's `QByteArray::toHex()` and prefixes the output with `(hex)`.

This function is useful in debugging or logging scenarios where you want to inspect arbitrary buffers without corrupting console output with binary data.

## Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `data` | `const char *` | Pointer to the buffer to be dumped. Must point to at least `size` bytes of readable memory. |
| `size` | `std::size_t` | Number of bytes starting at `data` to examine and output. |

## Returns
- **Type:** `void`
- **Description:** This function does not return a value; it only writes to `std::cout`.

## Exceptions / Errors
- Writing to `std::cout` may set the stream’s `badbit` or `failbit` if an I/O error occurs.
- `QByteArray(data, size)` may throw `std::bad_alloc` if the allocation fails while copying the input buffer.
- The caller must ensure `data` is a valid pointer and `size` is correct, otherwise undefined behavior (such as segmentation faults) may result.

## Examples

### Example 1: Dumping printable text
```cpp
const char *message = "Hello, world!";
dumpRawData(message, std::strlen(message));
// Output: Hello, world!
```
Because all bytes are printable, the function writes the original ASCII text directly to the console.

### Example 2: Dumping binary data
```cpp
char binary[] = { '\x01', '\x02', 'A', 'B' };
dumpRawData(binary, sizeof(binary));
// Output: (hex) 01024142
```
A non-printable byte triggers hex output, allowing the caller to safely inspect binary buffers.

## Notes
- The printable check considers any byte value below decimal 32 (`0x20`) as non-text. Tabs, newlines, carriage returns, and other control characters will thus force hexadecimal output even if the remainder looks like text.
- `QByteArray` is part of the Qt framework, so this function depends on Qt’s core library being available and linked.
- The function writes directly to `std::cout`; callers who need to capture the output should redirect `std::cout` or modify the function accordingly.
- Since the function does not manage synchronization, concurrent invocations from multiple threads may interleave output unless the caller provides external synchronization.
```

# dumpGadget

# `dumpGadget`

```cpp
/// Forwarding overload that dumps the runtime meta‐information of a Qt gadget T
/// by delegating to the implementation that takes an explicit QMetaObject pointer.
template<typename T>
static void dumpGadget(const T* gadget, const char* indent = "")
{
    dumpGadget(gadget, &T::staticMetaObject, indent);
}
```

---

## Overview

The `dumpGadget` function template provides a convenient one‐call way to introspect and print all meta‐information of a Qt‐style gadget type `T` (i.e. a class or struct annotated with `Q_GADGET` or `Q_OBJECT`). Internally, it retrieves `T`’s compile‐time `staticMetaObject` and forwards the call to a lower‐level overload that performs the actual dump. The output typically includes properties, enums, flags and other metadata in a human‐readable, indented format.

---

## Template Parameters

| Name | Description |
|:-----|:------------|
| `T`  | The gadget type to inspect. **Requirements**: Must declare the `Q_GADGET` (or `Q_OBJECT`) macro and therefore expose a `staticMetaObject` static member of type `QMetaObject`. |

---

## Parameters

| Name       | Type             | Description |
|:-----------|:-----------------|:------------|
| `gadget`   | `const T*`       | Pointer to an instance of the gadget whose meta‐information you wish to dump.<br/>– **Must not be** `nullptr`. |
| `indent`   | `const char*`    | A null‐terminated C‐string that will be prefixed to every printed line (e.g. `"  "` or `"\t"`).<br/>Defaults to an empty string (`""`), producing no indentation. |

---

## Return Value

```cpp
void
```
This function does not return a value. Its sole purpose is to emit the gadget’s metadata (typically to `stdout` or a logging facility) via the underlying implementation.

---

## Exceptions & Error Handling

- **No C++ exceptions are thrown** by this forwarding overload itself.
- **Undefined behavior** if:
  - `gadget == nullptr`
  - `T` does not define a `staticMetaObject` member (i.e. missing `Q_GADGET`/`Q_OBJECT`).
- Any error or assertion in the **actual dumping implementation** (the overload taking a `QMetaObject*`) will surface according to its own documentation.

---

## Usage Examples

### Example 1: Basic Dump of a Simple Q_GADGET

```cpp
#include <QMetaProperty>
#include <QDebug>

struct MyGadget {
    Q_GADGET
    Q_PROPERTY(int value READ value WRITE setValue)
public:
    MyGadget(int v = 0) : m_value(v) {}
    int value() const { return m_value; }
    void setValue(int v) { m_value = v; }

private:
    int m_value;
};

int main()
{
    MyGadget gadget(42);
    // Dump with no indentation.
    dumpGadget(&gadget);
    return 0;
}
```

**Expected output snippet:**
```
Gadget: MyGadget
  Property: value (type: int)
    READ  -> value()
    WRITE -> setValue(int)
```

---

### Example 2: Nested Indentation & Custom Prefix

```cpp
#include <QMetaEnum>

struct FlagsExample {
    Q_GADGET
    Q_FLAG(Options)

public:
    enum Options {
        OptionA = 0x1,
        OptionB = 0x2,
        OptionC = 0x4
    };
    Q_ENUM(Options)
};

int main()
{
    FlagsExample fe;
    // Use a tab prefix for better nested formatting in logs
    dumpGadget(&fe, "\t");
    return 0;
}
```

**Expected output snippet (each line prefixed by a tab):**
```
    Gadget: FlagsExample
    	Enum: Options
    	...
```

---

## Notes & Implementation Details

- **Forwarding overload**: This template simply forwards to the “real” function that takes a `QMetaObject*`. That overload is responsible for traversing properties, enums, signals/slots, etc., and printing them.
- **Indent management**: By chaining calls with different `indent` values, one can produce nested or hierarchical dumps (e.g. when recursively dumping sub‐gadgets or nested types).
- **Compile‐time requirement**: The code uses `&T::staticMetaObject`, so `T` must have a public `staticMetaObject` symbol. Miss this requirement and you’ll get a compile‐time error.
- **Thread safety**: The dumping routine is generally thread‐safe as long as `gadget` is not being modified concurrently and the underlying I/O (e.g. `qDebug()` or `std::cout`) handles multi‐threaded access appropriately.
- **Customization**: You can override or extend the lower‐level overload to change formatting, redirect output to custom streams, or filter which members are shown.

---

*End of `dumpGadget` documentation.*

# dumpGadget

# `dumpGadget` (lower‑level overload)

```cpp
static void dumpGadget(const void *gadget,
                       const QMetaObject *mo,
                       const char *indent);
```

---

## Overview

`dumpGadget(const void*, const QMetaObject*, const char*)` is a low‑level utility routine for introspecting and printing the runtime properties of any Qt "gadget" or `QObject`‑style type. Given:

- A pointer to an instance (`gadget`),
- Its associated `QMetaObject` (`mo`),
- A null‑terminated indentation string (`indent`),

it will enumerate all **stored** properties declared in the meta‑object, print their names and values to `std::cout`, and **recursively** descend into nested gadgets or iterable containers. Special handling is provided for:

- **Enumerations** (prints the enum key),
- **QByteArray** data (delegates raw‑dump to `dumpRawData`),
- **Nested** gadgets (increases indentation),
- **Lists** and other `QSequentialIterable` containers (indexes elements, recurses or prints simple values).

This function is useful for debugging, logging, or any scenario where you need a human‑readable view of an object's entire Qt meta‑property graph.

---

## Function Signature

```cpp
static void dumpGadget(const void *gadget,
                       const QMetaObject *mo,
                       const char *indent);
```

---

## Parameters

| Name    | Type                         | Description |
|:-------:|:-----------------------------|:------------|
| `gadget`| `const void *`               | Pointer to the instance to inspect. Must point to a valid memory block representing an object whose layout matches `mo`. If `nullptr`, the function returns immediately (no output). |
| `mo`     | `const QMetaObject *`        | The meta‑object describing the type of the gadget. Typically `&T::staticMetaObject`. If `nullptr`, the function returns immediately (no output). |
| `indent` | `const char *`               | A C‑string prefix applied at the start of every printed line. Use `""` (empty) for no indentation, or strings like `"  "`/`"\t"` to structure nested output. |

---

## Return Value

```cpp
void
```

This function does not return a value. All output is written directly to `std::cout`.

---

## Errors & Exceptions

- **Early exit** if `gadget == nullptr` or `mo == nullptr` (no output).
- **Undefined behavior** if:
  - `gadget` does not actually match the type described by `mo`.
  - The `QMetaObject` is corrupted or missing properties.
- **I/O errors** may set `std::cout`’s `badbit`/`failbit` if writing to the console fails.
- Underlying Qt calls (e.g. `QVariant::toByteArray()`, `QByteArray` constructors) may throw `std::bad_alloc` on memory exhaustion.
- It is the caller’s responsibility to ensure thread‑safety if multiple threads invoke this routine concurrently against shared console output.

---

## Examples

### Example 1: Dumping a Simple `Q_GADGET` with Nested Properties

```cpp
#include <QMetaObject>
#include <QMetaProperty>
#include <iostream>

// A simple nested gadget
struct Point {
    Q_GADGET
    Q_PROPERTY(int x MEMBER x)
    Q_PROPERTY(int y MEMBER y)
public:
    int x;
    int y;
};

struct Rectangle {
    Q_GADGET
    Q_PROPERTY(Point topLeft MEMBER topLeft)
    Q_PROPERTY(Point bottomRight MEMBER bottomRight)
public:
    Point topLeft;
    Point bottomRight;
};

int main()
{
    Rectangle rect;
    rect.topLeft     = {0, 0};
    rect.bottomRight = {100, 50};

    // Dump with a two‑space indent prefix
    dumpGadget(&rect, &Rectangle::staticMetaObject, "  ");
    return 0;
}
```

**Possible output:**
```
  topLeft: 
     x: 0
     y: 0
  bottomRight: 
     x: 100
     y: 50
```

---

### Example 2: Enumerations, QByteArray & List Properties

```cpp
#include <QMetaObject>
#include <QMetaEnum>
#include <QByteArray>
#include <QVariantList>
#include <iostream>

// A gadget with enum, raw data and list
struct BlobCollection {
    Q_GADGET
    Q_PROPERTY(QByteArray data MEMBER data)
    Q_PROPERTY(int mode MEMBER mode)
    Q_PROPERTY(QVariantList tags MEMBER tags)

public:
    enum Mode { ModeA = 0, ModeB = 1, ModeC = 2 };
    Q_ENUM(Mode)

    QByteArray  data;
    int         mode;
    QVariantList tags;
};

int main()
{
    BlobCollection bc;
    bc.data = QByteArray::fromHex("DEADBEEF");
    bc.mode = BlobCollection::ModeB;
    bc.tags << "alpha" << "beta";

    // No indentation for top‑level
    dumpGadget(&bc, &BlobCollection::staticMetaObject, "");
    return 0;
}
```

**Possible output:**
```
data: (hex) deadbeef
mode: ModeB
tags:
 [0]: alpha
 [1]: beta
```

---

## Notes & Implementation Details

- **Property filtering**: Only properties for which `prop.isStored()` returns `true` are printed.
- **Enum handling**: If a property is an enum (`prop.isEnumType()`), the enumerator’s `valueToKey()` is used to map the integer back to its named key.
- **Raw data**: `QByteArray` properties are forwarded to `dumpRawData()`, which emits printable text or a `(hex)`‑prefixed hex‑dump if non‑printable bytes are detected.
- **Nested gadgets**: When a property’s value itself has a `QMetaObject`, `dumpGadget` is invoked recursively with an increased indent (one additional space per level).
- **Iterable containers**: For any property convertible to `QVariantList` (excluding `QString` and `QByteArray`), the function iterates the elements, indexes them, and either recurses (for gadgets) or prints the scalar value.
- **Indent management**: The `indent` C‑string is simply prepended on each line. Recursion builds a larger indent by appending spaces, preserving alignment.
- **Thread safety**: Internally uses `std::cout` without locking; concurrent calls may interleave lines. External synchronization is recommended if used from multiple threads.
- **Extensibility**: You may adapt or overload this function to redirect output (e.g. to a `std::ostream` or `qDebug()`), filter specific properties, or change formatting to JSON, XML, etc.

---

*End of `dumpGadget(const void*, const QMetaObject*, const char*)` documentation.*

# childIndent

```markdown
# `childIndent`

```cpp
QByteArray childIndent(const QByteArray &indent) const;
```

---

## Overview

`childIndent` generates a new indentation sequence for a nested (child) element by copying the provided base indentation and appending the configured indent step (for example, two spaces or a tab). This function is typically used when producing human‑readable hierarchical output (e.g. pretty‑printed JSON, XML, or directory trees).

---

## Parameters

| Name     | Type                   | Description                                                                                       |
| -------- | ---------------------- | ------------------------------------------------------------------------------------------------- |
| `indent` | `const QByteArray &`   | Current indentation of the parent level—usually a sequence of spaces or tabs.                     |

---

## Returns

`QByteArray`  
&emsp;A new `QByteArray` representing the indentation for the next (child) level. Internally this is equivalent to:
```cpp
QByteArray childIndent(indent);
childIndent += m_indentStep;
return childIndent;
```
where `m_indentStep` is the configured indent increment (e.g. two spaces).

---

## Exceptions / Errors

This function does not throw exceptions and does not perform error checking on its input. It assumes that the caller provides a valid `QByteArray`.

---

## Examples

### Example 1: Basic Usage

```cpp
// Assume m_indentStep = "  " (two spaces)
QByteArray parentIndent = "    "; // four spaces
QByteArray nextLevel   = dumper.childIndent(parentIndent);
// nextLevel == "      " (parentIndent + two spaces)
```

### Example 2: Chaining Indentation

```cpp
// Build multiple nested levels by repeatedly calling childIndent
QByteArray indent0 = "";
QByteArray indent1 = dumper.childIndent(indent0); // "  "
QByteArray indent2 = dumper.childIndent(indent1); // "    "
QByteArray indent3 = dumper.childIndent(indent2); // "      "
```

---

## Notes

- **Performance**: Copying and appending to a `QByteArray` is O(n) in the length of the resulting array. In tight loops, consider caching commonly used indentation levels.
- **Thread‐Safety**: The function itself is `const` and side‐effect‑free regarding member data (aside from reading `m_indentStep`). Concurrent calls from multiple threads are safe as long as the same instance’s `m_indentStep` does not change.
- **Customization**: You can adjust the indent increment by configuring `m_indentStep` (e.g. switch from two spaces to a tab or four spaces) to suit your formatting requirements.
- **Use Cases**: Ideal for any serializer, logger, or dumper class that needs consistent, human‑friendly tree‑style output.
```

# childIndent

# `childIndent`

Generate a new indentation buffer by copying an existing indent level. This helper is commonly used as the starting point for building “child” or nested indentation (e.g. in pretty‑printing, code generators, tree serializers, etc.), allowing you to append or modify it further as needed.

---

## Synopsis

```cpp
#include <QByteArray>

/**
 * @brief Creates a copy of the given indentation buffer.
 *
 * @param indent  The current indentation level.
 * @return A QByteArray containing an exact copy of `indent`.
 */
QByteArray childIndent(const QByteArray &indent)
{
    QByteArray childIndent(indent);
    return childIndent;
}
```

---

## Parameters

| Name     | Type                    | Description                                                       |
| -------- | ----------------------- | ----------------------------------------------------------------- |
| `indent` | `const QByteArray &`    | The input buffer representing the current indent (spaces, tabs, etc.). |

---

## Returns

**Type:** `QByteArray`

A new `QByteArray` instance that is a byte‑for‑byte copy of the input `indent`. You can use this as the basis for further modifications (for example, appending an extra tab or spaces to increase the indentation level).

---

## Exceptions / Errors

This function does not throw exceptions and does not produce runtime errors under normal circumstances. It relies on Qt’s copy constructor for `QByteArray`, which internally handles memory allocation; if allocation fails, Qt will terminate the process (consistent with Qt’s low‑level container behavior).

---

## Usage Examples

### Example 1: Basic Copy

```cpp
#include <QCoreApplication>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    QByteArray baseIndent = "    ";         // Four spaces
    QByteArray child   = childIndent(baseIndent);

    qDebug().noquote()
        << "Parent indent:" << "\"" << baseIndent << "\""
        << "\nChild indent: " << "\"" << child << "\"";

    // Output:
    // Parent indent: "    "
    // Child indent:  "    "

    return 0;
}
```

### Example 2: Building a Deeper Indent

```cpp
#include <QCoreApplication>
#include <QDebug>

static QByteArray childIndent(const QByteArray &indent)
{
    // Copy existing indent...
    QByteArray child(indent);
    // ...then append two spaces (one additional level).
    child.append("  ");
    return child;
}

int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);

    QByteArray level0 = "";            // No indent
    QByteArray level1 = childIndent(level0);  // 2 spaces
    QByteArray level2 = childIndent(level1);  // 4 spaces

    qDebug().noquote() << "Level0:" << "\"" << level0 << "\"";
    qDebug().noquote() << "Level1:" << "\"" << level1 << "\"";
    qDebug().noquote() << "Level2:" << "\"" << level2 << "\"";

    // Expected output:
    // Level0: ""
    // Level1: "  "
    // Level2: "    "

    return 0;
}
```

---

## Notes

- **Zero‑overhead copy**: On modern Qt builds, copying a `QByteArray` is very efficient (copy‑on‑write). No deep clone occurs until you modify the result.
- **Customization**: This function merely duplicates the current indent. It does not hard‑code how many spaces, tabs, or other characters represent one indent level. You can append or adjust the buffer externally to suit your formatting conventions.
- **Memory considerations**: If you plan to repeatedly append to these buffers in tight loops, consider reserving enough capacity up front:
  ```cpp
  QByteArray buf;
  buf.reserve( /* estimated max size */ );
  ```
  to avoid repeated reallocations.
- **Thread safety**: As with all Qt implicitly shared containers, each thread should operate on its own copy of `QByteArray` or explicitly detach (`myArray.detach()`) before writing from multiple threads.

# dumpSsbv3Ticket

```markdown
# `dumpSsbv3Ticket`

## Overview
`dumpSsbv3Ticket` prints the contents of an `SSBv3Ticket` instance to standard output in a human-readable form. It reflects over the ticket’s stored properties, filters them based on the ticket type, and outputs additional date-specific fields such as issue date, departure day, or validity period depending on the ticket type.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `data` | `const QByteArray &` | Raw binary representation of an `SSBv3Ticket`. Used to construct the ticket object that will be inspected and dumped to stdout. |

## Returns
This function has no return value (`void`). Its sole effect is side-effect output to `stdout`.

## Exceptions / Errors
- This function assumes that `SSBv3Ticket` can be constructed from the provided `data`. If the constructor throws or fails internally due to malformed input, the exception will propagate (typically via Qt’s error facilities or the ticket’s constructors), but no explicit error handling is provided here.
- Reflection via `QMetaProperty` may depend on the ticket’s meta-object being correctly registered; misuse could result in undefined behavior, though Qt’s meta-object system generally handles this gracefully.

## Examples

### Example 1: Dumping Ticket for Immediate Inspection
```cpp
QByteArray rawTicket = fetchTicketFromDevice();
dumpSsbv3Ticket(rawTicket);
// Output might include:
// type1Name: John Doe
// issuerId: 12345
// Issuing day: 2024-04-23
// Departure day: 2024-04-25
```
Use case: a debug tool that inspects tickets read from a card or received over the network to verify that all properties are correctly serialized.

### Example 2: Logging Ticket Details for Monitoring
```cpp
void logTicketDetails(const QByteArray &data)
{
    std::cout << "=== Ticket dump ===" << std::endl;
    dumpSsbv3Ticket(data);
    std::cout << "=== End ticket dump ===" << std::endl;
}
```
Use case: production logging to capture ticket contents for analysis or auditing. This function can be called before validating or storing tickets to ensure the parsed data matches the expected format.

## Notes
- The method iterates over all stored properties exposed via `SSBv3Ticket::staticMetaObject`. It filters out any property whose name begins with `"type"` but does not match the current ticket type prefix, ensuring only relevant type-specific properties are printed.
- After dumping properties, it always prints the issue date (`issueDate()`).
- For ticket types:
  - `IRT_RES_BOA`: prints the specific departure day (`type1DepartureDay()`).
  - `NRT`: prints both valid-from and valid-until dates (`type2ValidFrom()` / `type2ValidUntil()`).
  - `GRT` and `RPT`: no additional type-specific dates are printed.
- Date formatting leverages `Qt::ISODate` to keep output consistent and machine-readable.
- Because the function writes directly to `std::cout`, it is best suited for debugging/logging contexts rather than production APIs that require structured output.
- Ensure `Qt` and `SSBv3Ticket` headers and definitions are available; the function depends on Qt’s meta-object system and `QByteArray` APIs.
```

# ticket

```markdown
# `ticket`

```cpp
// Constructs and parses an SSBv3Ticket from raw serialized data.
SSBv3Ticket ticket(const std::vector<uint8_t>& data);
```

---

## Overview

The free‐function `ticket` takes a raw binary blob representing a version‑3 Self‑Sovereign Boot (SSB) ticket, parses its contents, validates integrity and cryptographic signatures, and returns a fully populated `SSBv3Ticket` object. Internally, it:

- Checks minimum length and header/version fields.
- Parses all ticket attributes (issuer, subject, timestamps, payload).
- Verifies the ticket’s signature or HMAC.
- Throws on any format or integrity violation.

---

## Parameters

| Name | Type                              | Description                                                                                   |
|:----:|:---------------------------------:|:----------------------------------------------------------------------------------------------|
| data | `const std::vector<uint8_t>&`     | Binary buffer containing a serialized SSBv3 ticket. It must include all header, payload, and signature bytes. |

---

## Returns

**Type:** `SSBv3Ticket`

A fully parsed `SSBv3Ticket` instance populated with all fields extracted from `data`. Once returned, you can query its properties (e.g. issuer, expiration, payload, signature status, etc.).

---

## Exceptions / Errors

| Exception Type               | Condition                                                                                     |
|:-----------------------------:|:----------------------------------------------------------------------------------------------|
| `std::invalid_argument`       | Thrown if `data` is empty or shorter than the minimum required ticket header length.         |
| `std::runtime_error`          | Thrown if any parsing step fails, such as malformed fields, unsupported version, or bad CRC. |
| `CryptoException`<sup>†</sup> | Thrown if signature/HMAC verification fails or if cryptographic primitives encounter errors. |

<sup>†</sup> Depends on the underlying crypto library (e.g. OpenSSL, libsodium).

---

## Examples

### Example 1: Parsing a ticket from a network buffer

```cpp
#include <vector>
#include <iostream>
// … include SSBv3Ticket and ticket() declarations …

// Suppose fetchRawTicket() retrieves the serialized ticket over the network.
std::vector<uint8_t> rawTicket = fetchRawTicket();  
try {
    SSBv3Ticket parsed = ticket(rawTicket);
    std::cout << "Issuer: "      << parsed.issuer()      << "\n"
              << "Subject: "     << parsed.subject()     << "\n"
              << "Expires On: "  << parsed.expiration()  << "\n";
    if (parsed.isSignatureValid()) {
        std::cout << "Signature check passed.\n";
    }
} catch (const std::exception& ex) {
    std::cerr << "Failed to parse SSBv3 ticket: " << ex.what() << "\n";
}
```

### Example 2: Loading a ticket from a file and handling errors

```cpp
#include <fstream>
#include <vector>
#include <iostream>
// … include SSBv3Ticket and ticket() declarations …

std::ifstream inFile("ticket_v3.bin", std::ios::binary);
std::vector<uint8_t> buffer(
    std::istreambuf_iterator<char>(inFile),
    std::istreambuf_iterator<char>()
);

if (buffer.empty()) {
    std::cerr << "Error: Ticket file is empty or not found.\n";
    return;
}

try {
    auto myTicket = ticket(buffer);
    // Access custom payload field if present
    if (myTicket.payload().size() > 0) {
        std::cout << "Custom payload length: " 
                  << myTicket.payload().size() << " bytes\n";
    }
} catch (const std::invalid_argument& ia) {
    std::cerr << "Invalid ticket data: " << ia.what() << "\n";
} catch (const std::runtime_error& re) {
    std::cerr << "Parsing error: " << re.what() << "\n";
} catch (...) {
    std::cerr << "Unknown error while reading ticket.\n";
}
```

---

## Notes

- **Data Ownership**  
  The function takes its input as a `const` reference and internally copies or moves bytes as needed. If you wish to avoid copying large buffers, consider using `std::move` on a non-const rvalue and an overload that accepts `std::vector<uint8_t>&&`.

- **Version Checking**  
  Currently, only SSBv3 tickets are supported. Passing in version‑mismatched data will throw a `std::runtime_error`.

- **Cryptographic Backends**  
  Signature verification relies on your configured crypto library (e.g. OpenSSL or libsodium). Ensure thread‑safety of the underlying library if you invoke `ticket()` concurrently.

- **Performance**  
  Parsing is linear in the size of `data`. For large tickets, reserve sufficient capacity in intermediate buffers to minimize reallocations.

- **Security**  
  Always validate the ticket’s signature before trusting any fields. Never suppress exceptions from integrity checks in production code.

- **Thread Safety**  
  The `ticket()` function itself is reentrant and safe for concurrent use, provided the crypto library and any global configuration it uses are also thread‑safe.

---
```

**End of documentation.**

# dumpSsbv2Ticket

```markdown
# `dumpSsbv2Ticket`

## Overview
`dumpSsbv2Ticket` deserializes an SSBv2 ticket from the provided raw byte buffer and leverages the generic `dumpGadget` machinery to emit all available Qt meta‑information contained in that ticket. It is a convenience helper intended for debugging or inspection scenarios where understanding the structure, properties, enums, and flags of a parsed `SSBv2Ticket` is required.

## Parameters

| Name | Type | Description |
|:-----|:-----|:------------|
| `data` | `const QByteArray &` | Byte sequence that represents a serialized SSB version 2 ticket. The array is forwarded to the `SSBv2Ticket` constructor, so it must contain valid data as expected by that class (typically the raw bytes read from a ticket file or network stream). |

## Returns
`void`  
This function does not return a value. Its purpose is solely to create an `SSBv2Ticket` instance from `data` and dump its meta‑information via `dumpGadget`.

## Exceptions & Error Handling
- No C++ exceptions are thrown locally by `dumpSsbv2Ticket`.
- Undefined behavior occurs if:
  - `data` does not represent a valid SSBv2 ticket; the behavior then depends on `SSBv2Ticket`’s constructor (it may assert, throw, or produce garbage).
  - `SSBv2Ticket` does not expose the expected Qt gadget meta‑object (which would manifest while `dumpGadget` tries to access `staticMetaObject`). This would be a compile‑time error if `SSBv2Ticket` is not a valid Qt gadget.
- Any I/O or logging errors raised by `dumpGadget` (e.g., failure to write to the configured stream) propagate according to that function’s implementation.

## Examples

### Example 1: Dumping a ticket from a QByteArray literal
```cpp
#include <QByteArray>

int main()
{
    // Example ticket bytes (for illustration purposes only)
    QByteArray ticketData = QByteArray::fromHex("01020304...");
    dumpSsbv2Ticket(ticketData);
    return 0;
}
```
This will instantiate an `SSBv2Ticket` from `ticketData` and print its metadata (properties, enums, etc.) to the default output.

### Example 2: Reading a ticket from a file stream
```cpp
#include <QFile>
#include <QDebug>

bool dumpTicketFromFile(const QString &path)
{
    QFile file(path);
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Unable to open ticket file:" << path;
        return false;
    }

    QByteArray ticketBytes = file.readAll();
    dumpSsbv2Ticket(ticketBytes);
    return true;
}

int main()
{
    dumpTicketFromFile(":/tickets/latest.ssb");
    return 0;
}
```
This example shows how to read a serialized ticket from disk and pass it to `dumpSsbv2Ticket` for inspection.

## Notes
- `dumpSsbv2Ticket` simply forwards the parsed gadget to `dumpGadget`, so any formatting, indentation, or filtering behavior must be handled by that underlying implementation.
- Because `dumpGadget` requires a valid Qt gadget (`Q_GADGET`/`Q_OBJECT`) with a `staticMetaObject`, `SSBv2Ticket` must satisfy that requirement for this helper to compile and run.
- The function is `static` and lightweight, so it can be used from debugger helpers or utility modules without needing an owning object.
- If you need custom formatting (e.g., indenting each output line), consider calling a lower‑level `dumpGadget` overload directly after constructing your own `SSBv2Ticket` instance.
```

# ticket

```markdown
# `ticket`

---

## Overview

The free‑function `ticket` serves as a convenience wrapper to construct and validate an **SSBv2Ticket** object from a raw binary payload. Under the hood, it deserializes the incoming byte sequence (assumed to be a Compact Binary Object Representation – CBOR) into an `SSBv2Ticket`, performs integrity checks (e.g. signature validation, schema conformance), and returns a fully formed, ready‑to‑use ticket instance.  

---

## Declaration

```cpp
#include <ssb/SSBv2Ticket.hpp>  // for SSBv2Ticket
#include <vector>

/// Constructs an SSBv2Ticket by decoding and verifying the provided binary blob.
///
/// \param data  A buffer containing the CBOR‑encoded SSB v2 ticket.
/// \return      A validated SSBv2Ticket object ready for use.
SSBv2Ticket ticket(const std::vector<uint8_t>& data);
```

---

## Parameters

| Name | Type                       | Description                                                           |
|:----:|:--------------------------:|:----------------------------------------------------------------------:|
| data | `const std::vector<uint8_t>&` | A contiguous byte buffer holding the CBOR‑serialized SSB v2 ticket.    |

---

## Returns

**Type:** `SSBv2Ticket`

A fully constructed and verified `SSBv2Ticket` object that exposes all ticket fields (e.g. issuer, expiration, capabilities). After return, you can safely query or use the ticket in downstream logic.

---

## Exceptions / Errors

The function will throw on any condition that renders the ticket invalid. Typical exceptions include:

| Exception Type              | Condition                                                                                   |
|:----------------------------|:--------------------------------------------------------------------------------------------|
| `DeserializationError`      | The input buffer is not valid CBOR or is truncated/corrupted.                               |
| `std::invalid_argument`     | Required fields are missing or the ticket schema version does not match “v2”.               |
| `SignatureVerificationError`| The ticket’s cryptographic signature fails to verify against embedded public key or trust anchor. |
| `std::runtime_error`        | Any other low‑level I/O or internal library error during parsing/validation.               |

---

## Examples

### 1. Basic Usage

```cpp
#include <fstream>
#include <iostream>
#include <vector>
#include <ssb/SSBv2Ticket.hpp>

int main()
{
    // 1) Read the raw ticket blob from disk
    std::ifstream inFile("ticket_v2.cbor", std::ios::binary);
    std::vector<uint8_t> blob((std::istreambuf_iterator<char>(inFile)),
                              std::istreambuf_iterator<char>());

    try {
        // 2) Parse & verify
        SSBv2Ticket t = ticket(blob);

        // 3) Access ticket fields
        std::cout << "Issuer: " << t.issuer() << "\n"
                  << "Expires at: " << t.expiration().toString() << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to load ticket: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }
    return EXIT_SUCCESS;
}
```

---

### 2. Inline Construction & Use

```cpp
#include <ssb/SSBv2Ticket.hpp>
#include <vector>

// Example helper that fetches a CBOR ticket over the network
extern std::vector<uint8_t> fetchRemoteTicket();

void processRemoteTicket()
{
    // Fetch raw bytes from some remote service
    std::vector<uint8_t> rawTicket = fetchRemoteTicket();

    // Construct and validate in one step
    SSBv2Ticket t = ticket(rawTicket);

    // Use the ticket for authorization logic
    if (t.hasCapability("file:read")) {
        // proceed with file read operations
    }
}
```

---

## Notes

- **Performance**:  
  - Internally uses a zero‑copy CBOR parser when possible. However, callers should avoid extremely large ticket blobs to prevent stack overflows in deep recursive validation steps.
- **Thread Safety**:  
  - The function itself is stateless and can be called concurrently from multiple threads. However, the returned `SSBv2Ticket` may not be thread‑safe if you mutate it afterward.
- **Versioning**:  
  - This helper only supports SSB ticket schema **v2**. Feeding a different version (e.g. v1 or v3) will throw `std::invalid_argument`.
- **Security**:  
  - Always ensure the public keys or trust anchors used for signature verification are loaded/rotated according to your application’s security policy before calling `ticket(...)`.
- **Error Handling**:  
  - Catch exceptions by reference to `std::exception` to handle all documented error cases.

---

*End of `ticket` documentation.*
```

# dumpSsbv1Ticket

# `dumpSsbv1Ticket`

```cpp
static void dumpSsbv1Ticket(const QByteArray &data);
```

## Overview

`dumpSsbv1Ticket` is a small debug‐utility function that takes a raw SSBv1‐ticket payload (a binary blob), parses it into an `SSBv1Ticket` Qt gadget, dumps all of its meta‐information via `dumpGadget()`, and finally prints the ticket’s “first day of validity” and “departure time” in ISO‑8601 format to standard output.

---

## Declaration

```cpp
/// Parse and pretty‐print an SSBv1Ticket gadget, then emit its validity and departure dates.
///
/// @param data A QByteArray containing the raw binary SSBv1 ticket.
///             Must represent a complete, valid SSBv1Ticket payload.
static void dumpSsbv1Ticket(const QByteArray &data);
```

---

## Parameters

| Name | Type                   | Description                                                                                                                                          |
|:----:|:-----------------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------|
| data | `const QByteArray &`   | Raw SSBv1 ticket data. This must be the exact byte sequence that `SSBv1Ticket` expects for parsing. Supplying malformed or incomplete data may fail. |

---

## Return Value

```cpp
void
```

This function does **not** return anything; it writes human‑readable output to `std::cout` (via `dumpGadget()` and a couple of additional lines).

---

## Errors & Exceptions

- **Parsing errors**: Constructing `SSBv1Ticket ticket(data);` may throw an exception (e.g. `std::runtime_error` or a custom parse error) if `data` is invalid or corrupted. Consult the `SSBv1Ticket` documentation for its specific error‐handling behavior.
- **Undefined behavior**: If `data` does not represent a valid SSBv1 ticket and `SSBv1Ticket` does *not* internally guard against this, behavior may be undefined.
- **I/O errors**: The function itself uses `std::cout` and `qPrintable()`. It does not throw, but streaming failures (e.g. if `std::cout` is in a bad state) will follow standard iostream error semantics.

---

## Examples

### Example 1: Dumping a ticket from a file

```cpp
#include <QCoreApplication>
#include <QFile>
#include <QByteArray>
#include <QDebug>

// Forward declaration of our utility
static void dumpSsbv1Ticket(const QByteArray &data);

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Load raw ticket data from disk
    QFile file("/path/to/ssbv1_ticket.bin");
    if (!file.open(QIODevice::ReadOnly)) {
        qCritical() << "Unable to open ticket file:" << file.errorString();
        return -1;
    }
    QByteArray rawData = file.readAll();
    file.close();

    // Dump the ticket’s meta-information and dates
    dumpSsbv1Ticket(rawData);
    return 0;
}
```

**Sample output:**
```
Gadget: SSBv1Ticket
  Property: ticketId (type: QByteArray)
    READ  -> ticketId()
  Property: firstDayOfValidity (type: QDate)
    READ  -> firstDayOfValidity()
  Property: departureTime (type: QDateTime)
    READ  -> departureTime()

First day of validity: 2023-04-01
Departure time: 2023-04-01T09:30:00
```

---

### Example 2: Dumping a ticket received over TCP

```cpp
#include <QCoreApplication>
#include <QTcpSocket>
#include <QTimer>
#include <QDebug>

static void dumpSsbv1Ticket(const QByteArray &data);

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    QTcpSocket socket;

    QObject::connect(&socket, &QTcpSocket::connected, [&](){
        qDebug() << "Connected to ticket server, requesting data...";
        // Suppose the server immediately pushes a raw SSBv1 payload
    });

    QObject::connect(&socket, &QTcpSocket::readyRead, [&](){
        QByteArray rawData = socket.readAll();
        dumpSsbv1Ticket(rawData);
        app.quit();
    });

    socket.connectToHost("tickets.example.com", 5555);

    // Safety timeout
    QTimer::singleShot(5000, &app, &QCoreApplication::quit);
    return app.exec();
}
```

---

## Notes & Implementation Details

- **Dependency on `dumpGadget`**  
  This function invokes `dumpGadget(&ticket)` to introspect the `SSBv1Ticket` gadget’s meta‐object (properties, enums, flags, etc.). See [dumpGadget](#) for details on how Qt gadgets are walked and printed.

- **ISO‑8601 formatting**  
  The calls to `toString(Qt::ISODate)` ensure the dates/times are printed in the unambiguous `YYYY-MM-DD` (for `QDate`) or `YYYY-MM-DDThh:mm:ss` (for `QDateTime`) format.

- **No Qt application strictly needed**  
  Since `Qt::ISODate` does not depend on the locale subsystem, you technically can call this function without instantiating a `QCoreApplication`. However, if you mix in other Qt locale‐aware features later, you’ll need one.

- **Thread safety**  
  - The parsing and meta‐object inspection of `SSBv1Ticket` is thread‐safe as long as no other thread modifies the same instance concurrently.  
  - Output to `std::cout` is synchronized at the standard library level (per C++ specification), but interleaving with other threads’ I/O may occur.

- **Extensibility**  
  You can redirect output (e.g. to `qDebug()` or a file) by modifying the calls to `std::cout` and/or by providing your own overload of the lower‐level `dumpGadget` that targets a different stream.

---

*End of `dumpSsbv1Ticket` documentation.*

# ticket

# `ticket`

Constructs an `SSBv1Ticket` object by parsing and validating raw serialized ticket data.

---

## Overview

The `ticket` function (constructor) takes a byte‐encoded payload conforming to the Secure Session Broker (SSB) v1 ticket format, parses its fields (version, payload, signature, etc.), performs all necessary integrity and cryptographic checks, and returns a fully validated `SSBv1Ticket` instance. It is the primary entry point for turning raw ticket bytes into a usable, type‐safe object.

---

## Parameters

| Name  | Type                              | Description                                                                 |
|:------|:----------------------------------|:----------------------------------------------------------------------------|
| `data`| `const std::vector<uint8_t>&`     | A buffer containing the raw SSBv1 ticket data. Must include the full header, payload, and signature in the correct byte order. |

---

## Returns

**Type:** `SSBv1Ticket`  
**Description:**  
A fully parsed and validated ticket object. Once returned, you can inspect its fields (e.g., subject, issuer, expiration) and rely on its internal signature check having passed.

---

## Exceptions

The function will throw in the following cases:

| Exception Type              | Condition                                                                                         |
|:----------------------------|:--------------------------------------------------------------------------------------------------|
| `std::invalid_argument`     | - `data` is empty or shorter than the minimum ticket header size.<br/>- Any mandatory field is missing or malformed. |
| `std::runtime_error`        | - Cryptographic or signature verification fails.<br/>- Checksum or hash mismatch detected.         |

---

## Examples

### 1. Basic Usage

```cpp
#include <vector>
#include "SSBv1Ticket.hpp"

// Suppose we have loaded raw bytes of a ticket from disk.
std::vector<uint8_t> rawTicketData = loadBytesFromFile("user_ticket.bin");

// Parse and validate the ticket.
try {
    SSBv1Ticket ticket = ticket(rawTicketData);
    std::cout << "Ticket subject: " << ticket.subject() << std::endl;
    std::cout << "Expires at: "   << ticket.expirationTime().toString() << std::endl;
} catch (const std::exception& ex) {
    std::cerr << "Failed to parse ticket: " << ex.what() << std::endl;
}
```

### 2. Loading from a Network Stream

```cpp
#include <vector>
#include "SSBv1Ticket.hpp"
#include "NetworkStream.hpp"

NetworkStream stream("tickets.example.com", 443);

// Read the length‐prefixed ticket payload.
uint32_t length = stream.readUint32();
std::vector<uint8_t> buffer(length);
stream.readFully(buffer.data(), length);

// Attempt to construct the ticket.
try {
    SSBv1Ticket userTicket = ticket(buffer);
    // Use the ticket for authenticated operations.
    session.setTicket(userTicket);
} catch (const std::invalid_argument& badArg) {
    logError("Ticket data invalid: %s", badArg.what());
} catch (const std::runtime_error& cryptoErr) {
    logError("Signature verification failed: %s", cryptoErr.what());
}
```

---

## Notes

- **Performance Considerations:**  
  - Parsing is linear in the size of `data`. Avoid repeated allocations by pre‑allocating the input buffer.
  - Signature verification may invoke public‑key crypto routines; consider performing heavy operations off the main thread.

- **Thread Safety:**  
  - Construction of independent `SSBv1Ticket` objects is thread‑safe.  
  - Do **not** share the same raw data buffer for concurrent parsing without external synchronization.

- **Memory Ownership:**  
  - The function copies only the needed bytes; once the `SSBv1Ticket` is constructed, you can safely discard or reuse the original `data`.

- **Versioning:**  
  - This constructor strictly supports SSB protocol v1. Future versions (v2, etc.) will require new constructors or factory functions.

- **Error Handling Strategy:**  
  - Use catch blocks for both `std::invalid_argument` (malformed data) and `std::runtime_error` (crypto failures) to differentiate parsing issues from security issues.

---

*End of documentation for the `ticket` constructor (SSBv1Ticket).*

# dumpElbTicketSegment

# `dumpElbTicketSegment`

```cpp
static void dumpElbTicketSegment(const ELBTicketSegment &segment);
```

---

## Overview

`dumpElbTicketSegment` is a helper function designed to emit a human‑readable dump of an `ELBTicketSegment` instance to standard output. Internally, it first delegates to the generic Qt‐gadget introspection utility `dumpGadget` (with a two‑space indent) to print all of the segment’s Qt meta‑information (properties, enums, flags, etc.), and then appends the segment’s departure date in ISO‑8601 format.

---

## Parameters

| Name      | Type                              | Description                                                                                             |
|:----------|:----------------------------------|:--------------------------------------------------------------------------------------------------------|
| `segment` | `const ELBTicketSegment &`        | Reference to the ticket‑segment object to dump. **Requirements:**<br/>– Must be a Qt gadget (annotated with `Q_GADGET` or `Q_OBJECT`). |

---

## Return Value

```cpp
void
```

This function does not return a value. All output is sent directly to `std::cout`.

---

## Exceptions & Error Handling

- **No C++ exceptions** are thrown by `dumpElbTicketSegment` itself.
- **Undefined behavior** if:
  - `ELBTicketSegment` is not a valid Qt gadget type (i.e. missing a `staticMetaObject` via `Q_GADGET`/`Q_OBJECT`).
  - The underlying `dumpGadget` implementation asserts or encounters an error during the meta‑object traversal.

---

## Usage Examples

### Example 1: Basic Dump of a Single Segment

```cpp
#include <iostream>
#include <QDate>
#include "ELBTicketSegment.h"
#include "dumpUtilities.h"    // declares dumpElbTicketSegment

int main()
{
    ELBTicketSegment segment;
    segment.setDepartureDate(QDate(2023, 7, 15));
    dumpElbTicketSegment(segment);
    return 0;
}
```

**Expected output:**
```
  Gadget: ELBTicketSegment
    Property: departureDate (type: QDate)
      READ  -> departureDate()
      WRITE -> setDepartureDate(QDate)
  Departure date: 2023-07-15
```

---

### Example 2: Dumping Multiple Segments in a Loop

```cpp
#include <iostream>
#include <vector>
#include <QDate>
#include "ELBTicketSegment.h"
#include "dumpUtilities.h"

void dumpTicket(const std::vector<ELBTicketSegment>& segments)
{
    std::cout << "Ticket contains " << segments.size() << " segment(s):\n";
    for (size_t i = 0; i < segments.size(); ++i) {
        std::cout << "\nSegment [" << i << "]:\n";
        // reuse the same two-space indent inside dumpElbTicketSegment
        dumpElbTicketSegment(segments[i]);
    }
}

int main()
{
    std::vector<ELBTicketSegment> itinerary = {
        ELBTicketSegment(QDate(2023, 7, 15)),
        ELBTicketSegment(QDate(2023, 8,  1))
    };

    dumpTicket(itinerary);
    return 0;
}
```

**Sample output:**
```
Ticket contains 2 segment(s):

Segment [0]:
  Gadget: ELBTicketSegment
    Property: departureDate (type: QDate)
      READ  -> departureDate()
      WRITE -> setDepartureDate(QDate)
  Departure date: 2023-07-15

Segment [1]:
  Gadget: ELBTicketSegment
    Property: departureDate (type: QDate)
      READ  -> departureDate()
      WRITE -> setDepartureDate(QDate)
  Departure date: 2023-08-01
```

---

## Notes & Implementation Details

- **Delegation to `dumpGadget`**  
  `dumpElbTicketSegment` calls:
  ```cpp
  dumpGadget(&segment, "  ");
  ```
  to print all Qt meta‑information of `ELBTicketSegment` (properties, enums, flags, etc.) with a two‑space prefix on each line. For details on how gadget introspection works, see [dumpGadget](#) in the documentation.

- **ISO‑8601 Date Formatting**  
  The departure date is formatted via:
  ```cpp
  qPrintable(segment.departureDate().toString(Qt::ISODate))
  ```
  ensuring a `YYYY‑MM‑DD` representation.

- **I/O Considerations**  
  Output is sent to `std::cout`. Ensure that the console or log capturing mechanism handles UTF‑8 (or your locale) appropriately if you extend this routine for non‑ASCII gadget names or properties.

- **Compile‑time Requirements**  
  - `ELBTicketSegment` **must** expose `staticMetaObject` (via `Q_GADGET` or `Q_OBJECT`).  
  - Failure to meet this requirement results in a compile‑time error where `&ELBTicketSegment::staticMetaObject` cannot be resolved.

- **Thread Safety**  
  This routine is thread‑safe provided:
  1. The same `ELBTicketSegment` instance is not mutated concurrently.  
  2. `std::cout` (or your logging backend) is synchronized appropriately in a multithreaded context.

---

*See also:*  
- **`dumpGadget`** — Generic Qt‐gadget introspection utility for printing properties, enums, flags, and other meta‑information.

# dumpElbTicket

# `dumpElbTicket`

## Overview

`dumpElbTicket` produces a human-readable description of an `ELBTicket` instance by leveraging Qt’s meta-object system. It iterates over all stored Qt properties exposed by `ELBTicket`, prints their names and current values, and then dumps the key dates (emission, validity start, validity end) in ISO‑8601 format. After the basic ticket information, it delegates to `dumpElbTicketSegment` to print each of the ticket’s segments, printing the second segment only if it is valid.

This function is typically used for debugging or logging purposes, providing a quick textual snapshot of the whole ticket and its associated travel segments.

## Parameters

| Name     | Type                     | Description |
|----------|--------------------------|-------------|
| `ticket` | `const ELBTicket &`      | Reference to the ticket object to be dumped. **Requirements:**<br/>– `ELBTicket` must expose a `staticMetaObject` (i.e., be declared with `Q_GADGET` or `Q_OBJECT`).<br/>– All properties to be dumped must be marked as stored via Qt’s property system (i.e., `Q_PROPERTY(... STORED true)`). |

## Returns

```cpp
void
```

This function does not return a value. All output is written directly to `std::cout`.

## Exceptions & Errors

- No C++ exceptions are thrown by this function.
- **Undefined behavior** if:
  - `ELBTicket` is not a Qt gadget/object exposing `staticMetaObject`, because the meta-object traversal would be invalid.
  - Any of the accessed properties are not stored or require custom serialization that cannot be represented as strings.
- Output assumes that `std::cout` is available and thread-safe in the current context. Concurrent dumps should guard access to `std::cout` if necessary.

## Examples

### Example 1: Simple Ticket Dump

```cpp
#include <QDate>
#include "ELBTicket.h"
#include "dumpUtilities.h"

int main()
{
    ELBTicket ticket;
    ticket.setEmissionDate(QDate(2023, 6, 1));
    ticket.setValidFromDate(QDate(2023, 6, 5));
    ticket.setValidUntilDate(QDate(2023, 6, 10));
    ticket.setSegment1(ELBTicketSegment(QDate(2023, 6, 5)));
    // No second segment set; will not be printed.

    dumpElbTicket(ticket);
    return 0;
}
```

**Expected output:**
```
<property dumps from ELBTicket via meta-object>
Emission date: 2023-06-01
Valid from: 2023-06-05
Valid until: 2023-06-10

Segment 1:
  <segment details printed via dumpElbTicketSegment>
```

### Example 2: Full Two-Segment Journey

```cpp
#include <QDate>
#include "ELBTicket.h"
#include "dumpUtilities.h"

ELBTicket createReturnTicket()
{
    ELBTicket ticket;
    ticket.setEmissionDate(QDate(2024, 1, 15));
    ticket.setValidFromDate(QDate(2024, 2, 1));
    ticket.setValidUntilDate(QDate(2024, 2, 28));

    ticket.setSegment1(ELBTicketSegment(QDate(2024, 2, 1)));
    ticket.setSegment2(ELBTicketSegment(QDate(2024, 2, 15)));

    return ticket;
}

int main()
{
    const ELBTicket ticket = createReturnTicket();
    dumpElbTicket(ticket);
    return 0;
}
```

This will print detailed meta-information for the ticket plus both segments, including the proper labels “Segment 1” and “Segment 2”.

## Notes & Implementation Details

- **Meta-object introspection:**  
  The function obtains the `staticMetaObject` of `ELBTicket` and loops over `propertyCount()`, printing only properties marked as stored (`prop.isStored()`) and whose types are not themselves gadgets (to avoid nested gadget dumps here). Each property’s value is read via `prop.readOnGadget(&ticket)` and converted to a string using `qPrintable(value.toString())`.

- **Date formatting:**  
  The emission, validity start, and validity end dates are output via `qPrintable(ticket.XXXDate().toString(Qt::ISODate))`, ensuring consistent `YYYY-MM-DD` formatting even with localization settings.

- **Segment dumping:**  
  After the ticket-level data, the function prints “Segment 1:” and always calls `dumpElbTicketSegment(ticket.segment1())`. It prints “Segment 2:” only if `ticket.segment2().isValid()` returns `true`, preventing empty segment output.

- **I/O behaviour:**  
  Since output goes to `std::cout`, redirect or capture it in tests/logs as needed. For multithreaded contexts, guard around `dumpElbTicket` if multiple threads may write to `std::cout` concurrently.

- **Compile-time requirements:**  
  `ELBTicket`, `ELBTicketSegment`, and all their properties must be defined with Qt’s meta-type macros (e.g., `Q_GADGET`/`Q_OBJECT` and `Q_PROPERTY`). Missing `staticMetaObject` members will result in compile-time errors.

*See also:* [`dumpElbTicketSegment`](#dumpElbTicketSegment) for segment-level details.

# dumpUic9183

# `dumpUic9183`

> **Signature**  
> `static void dumpUic9183(const QByteArray &data)`

---

## Overview

The `dumpUic9183` function parses and dumps the contents of a UIC 9183 data blob (commonly used for ticketing and transit data) to `std::cout`. It leverages the `Uic9183Parser` to break the input buffer into its header and successive blocks, then pretty-prints each segment’s metadata and raw contents. Internally, it calls out to the `dumpGadget` utility for Qt‐style “gadgets” (i.e. classes/structs annotated with `Q_GADGET`/`Q_OBJECT`) and `dumpRawData` for any opaque/payload buffers.

---

## Parameters

| Name | Type                    | Description                                                                                      |
|:-----|:------------------------|:-------------------------------------------------------------------------------------------------|
| `data` | `const QByteArray &`  | The raw UIC 9183 data buffer to parse and dump. This must contain a valid UIC 9183‐formatted blob. |

---

## Returns

```cpp
void
```

This function does **not** return a value; it writes the parsed and formatted output directly to `std::cout`.

---

## Errors & Exceptions

| Source                 | Condition                                                                                           |
|------------------------|-----------------------------------------------------------------------------------------------------|
| **Uic9183Parser::parse** | If the input `data` is malformed or truncated, the parser may log errors internally or leave blocks empty. No exception is thrown by `dumpUic9183` itself, but invalid data may result in incomplete or misleading output. |
| **std::cout I/O**        | Writing to `std::cout` can set `badbit` or `failbit` on I/O failure.                                 |
| **Qt Meta‐Object calls** | Any internal Qt calls (e.g. accessing meta‐properties/enums via `QMetaObject`) may `Q_ASSERT` in debug builds if the gadget definitions are incorrect. |

> **Undefined Behavior** if:
> - The input `QByteArray` does not represent well‐formed UIC 9183 data.
> - Invoked in environments where `std::cout` or the Qt meta‐type system is not initialized properly (e.g. before `QCoreApplication` in certain contexts).

---

## Examples

### Example 1: Dumping an In‑Memory UIC 9183 Buffer

```cpp
#include <QFile>
#include <QByteArray>

// Suppose `rawData` is a QByteArray you obtained from elsewhere:
QByteArray rawData = /* ... load or receive your UIC 9183 data ... */;

// Simply dump its full structure to the console:
dumpUic9183(rawData);
```

**Possible output snippet:**
```
Header:
  Gadget: Uic9183Header
    Property: magicNumber (type: quint32) = 0x55494338
    Property: version     (type: quint8)  = 3
Block: UIC9183H, size: 32, version: 1
  Gadget: Uic9183Head
    Property: ticketFormat (type: QString) = "V3"
    ...
Block: TLAYOT, size: 128, version: 1
   Layout standard: StandardLayout
    [row: 0 column: 0 height: 1 width: 20 format: UTF-8]: "Passenger Name"
    ...
Block: FLEXBX, size: 256, version: 2
  Gadget: Uic9183Flex
    Property: fcb (type: QByteArray) = (hex) 0a1b2c3d...
...
```

---

### Example 2: Reading from a File and Handling Errors

```cpp
#include <QFile>
#include <QCoreApplication>
#include <iostream>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    QFile file("ticket_record.uic9183");
    if (!file.open(QIODevice::ReadOnly)) {
        std::cerr << "Failed to open UIC9183 file\n";
        return 1;
    }

    QByteArray fileData = file.readAll();
    if (fileData.isEmpty()) {
        std::cerr << "File is empty or could not be read.\n";
        return 1;
    }

    // Dump and inspect the parsed result:
    dumpUic9183(fileData);
    return 0;
}
```

---

## Notes & Implementation Details

- **Parser‐Driven Traversal**  
  The routine begins by invoking `Uic9183Parser::parse()` on the entire data blob. The parser exposes:
  - `header()`: The common header gadget.
  - `firstBlock() / nextBlock()`: An iterator API over each named block in the stream.

- **Block‐Type Dispatch**  
  For each block, `dumpUic9183` checks its concrete type via `block.isA<>()` and handles it accordingly:
  1. **`Uic9183Head`**: Dumps top‐level ticket metadata via `dumpGadget`.
  2. **`Uic9183TicketLayout`**: Prints layout properties and iterates its `firstField()` entries.
  3. **`Uic9183Flex`**: Reads the `fcb` property at runtime via Qt meta‐property reflection, then dumps it as a gadget.
  4. **`Vendor0080BLBlock`**: Dumps vendor‐specific order blocks and S‐blocks.
  5. **`Vendor0080VUBlock`**: Dumps vendor validity/ticket fields and raw payload in hexadecimal.
  6. **Fallback**: Any unrecognized block falls back to raw‐data hex/text dump.

- **Dependency on `dumpGadget` & `dumpRawData`**  
  - **`dumpGadget`**: A templated helper that introspects Qt gadgets (`Q_GADGET`/`Q_OBJECT`) and prints properties/enums with indentation.  
  - **`dumpRawData`**: Safely dumps arbitrary binary buffers either as plain text (if all bytes ≥ 0x20) or as hex (if any non‐printable bytes are present).

- **Output Destination**  
  All output is streamed to `std::cout` (and `std::cerr` for user‐level errors if you wrap it). There is no direct way to redirect this within `dumpUic9183` itself—consider temporarily redirecting `std::cout` if you need to capture or filter the output in code.

- **Thread Safety**  
  The function is not internally synchronized. Concurrent calls from multiple threads may interleave lines in the console. If deterministic logging is required, guard calls with a mutex or serialize access externally.

- **Performance Considerations**  
  - Parsing large UIC blobs and dumping every field/byte may be slow.  
  - The function eagerly copies some data (e.g. via `QByteArray::toHex()`). Use with care in performance‐sensitive paths.

---

*End of documentation for `dumpUic9183`.*

# head

```markdown
# head

> Construct a UIC‑9183 header object by parsing the first bytes of a raw data block.

```cpp
Uic9183Head head(block);
```

---

## Overview

The `head` method (via the `Uic9183Head` constructor) parses and validates the fixed‑size header of a UIC‑9183 message from a contiguous raw data block. Internally, it:

- Verifies the magic number (protocol identifier).  
- Checks for a supported version.  
- Reads and validates the payload‑length field.  
- Computes and compares the header checksum.  

On success, you obtain a `Uic9183Head` instance populated with the parsed header fields. On failure, it throws an exception detailing the problem.

---

## Parameters

| Name    | Type                                      | Description                                                                                           |
| ------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `block` | `const std::vector<uint8_t>&`<br>or any random‑access byte container (e.g. `std::span<uint8_t>`) | A contiguous buffer containing at least the UIC‑9183 header (fixed size) and, optionally, the payload. |

---

## Returns

| Type           | Description                                                  |
| -------------- | ------------------------------------------------------------ |
| `Uic9183Head`  | An object representing the parsed UIC‑9183 header fields.    |

---

## Exceptions / Errors

The constructor will throw on invalid input:

| Exception Type            | Condition                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| `std::invalid_argument`   | `block.size()` is smaller than the minimum header length (`HEADER_SIZE`, typically 16 bytes). |
| `Uic9183ParseException`   | One or more header fields are invalid: wrong magic number, unsupported version, excessive length, or checksum mismatch. |

---

## Examples

### Example 1: Parsing from a `std::vector<uint8_t>`
```cpp
#include "Uic9183Head.hpp"
#include <vector>
#include <iostream>

int main() {
    // Assume this function fills rawData with a complete UIC‑9183 message
    std::vector<uint8_t> rawData = readBinaryMessageFromNetwork();

    try {
        // Parse and validate the header
        Uic9183Head hdr = head(rawData);

        std::cout << "Protocol Version: " 
                  << static_cast<int>(hdr.version()) << "\n";
        std::cout << "Payload Length: " 
                  << hdr.payloadLength() << " bytes\n";
    }
    catch (const std::exception& e) {
        std::cerr << "Header parse error: " << e.what() << "\n";
        return EXIT_FAILURE;
    }

    // Continue to process payload using hdr.payloadOffset() / hdr.payloadLength()
    return EXIT_SUCCESS;
}
```

### Example 2: Using a raw pointer + length (e.g. from a socket buffer)
```cpp
#include "Uic9183Head.hpp"
#include <span>
#include <iostream>

void onPacketReceived(const uint8_t* data, size_t length) {
    try {
        // Wrap the raw buffer in a std::span for bounds‑checked access
        std::span<const uint8_t> block(data, length);
        Uic9183Head hdr(block);

        std::cout << "[UIC‑9183] Version " 
                  << static_cast<int>(hdr.version())
                  << ", Payload " << hdr.payloadLength() << " bytes\n";
        // ... process payload at &data[hdr.payloadOffset()]
    }
    catch (const Uic9183ParseException& ex) {
        std::cerr << "UIC‑9183 parse exception: " << ex.what() << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Unexpected error: " << ex.what() << "\n";
    }
}
```

---

## Notes

- **Header‑only parsing**: `head(block)` only processes the fixed‑size header. Payload extraction, payload checksum, and higher‑layer decoding must be handled separately.
- **Endianness**: UIC‑9183 multi‑byte fields are big‑endian. The constructor handles any necessary byte‑order conversion.
- **Buffer lifetime**: If `Uic9183Head` holds non‑owning views into `block`, ensure `block` remains valid for as long as you use the header object.
- **Performance**: In high‑throughput systems, prefer pre‑allocated/fixed‑size buffers or memory pools to avoid repeated heap allocations when reading incoming messages.
- **Header size constant**: The minimum header length is defined as `Uic9183Head::HEADER_SIZE` in `Uic9183Head.hpp` (typically 16 bytes).

---

*End of documentation for `head` (`Uic9183Head` constructor invocation).*
```

# tlay

```markdown
# `tlay`

```cpp
Uic9183TicketLayout tlay(block);
```

## Overview
The identifier `tlay` is an instance of the `Uic9183TicketLayout` class, constructed from a raw data block that conforms to the UIC 9183 ticket specification. Upon construction, this object:

- Validates the integrity of the block (header markers, version byte, checksums).  
- Parses all mandatory fields (ticket number, validity dates, passenger information, etc.).  
- Exposes both standard and custom (extension) sections in a structured, read‑only API.

---

## Parameters

| Name   | Type                         | Description                                                                                   |
|:-------|:-----------------------------|:----------------------------------------------------------------------------------------------|
| block  | `const Uic9183TicketBlock&`  | A reference to a raw, binary UIC 9183 ticket block. Must contain at least the mandatory header, data sections, and checksums as defined by the standard. |

---

## Returns

| Type                     | Description                                                                                                                                             |
|:-------------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Uic9183TicketLayout`    | A fully‑initialized layout object. Once constructed, `tlay` grants read‑only access to every field and section defined in the UIC 9183 specification. |

> **Note:** This is effectively the result of invoking the `Uic9183TicketLayout` constructor. There is no separate factory function—`tlay` itself holds the parsed layout.

---

## Exceptions / Errors
The constructor of `Uic9183TicketLayout` (and thus the expression `Uic9183TicketLayout tlay(block);`) may throw:

| Exception Type              | Condition                                                                                                                         |
|:----------------------------|:----------------------------------------------------------------------------------------------------------------------------------|
| `std::invalid_argument`     | Thrown if `block` is empty, too short to contain mandatory fields, or does not start with the required UIC 9183 header signature. |
| `std::runtime_error`        | Thrown when internal parsing fails—e.g., checksum mismatch, out‑of‑bounds field offsets, or unexpected end‑of‑block.                 |

---

## Examples

### Example 1: Basic Ticket Parsing

```cpp
#include "Uic9183TicketBlock.hpp"
#include "Uic9183TicketLayout.hpp"
#include <iostream>

int main() {
    // 1. Load raw ticket data from file (binary dump from a card reader)
    Uic9183TicketBlock block = loadTicketBlockFromFile("ticket.uic9183");

    // 2. Construct the layout object (performs full parse & validation)
    Uic9183TicketLayout tlay(block);

    // 3. Retrieve and print standard header fields
    std::cout << "Ticket Number: " << tlay.header().ticketNumber() << "\n"
              << "Valid From:    " << tlay.header().validFrom().toString() << "\n"
              << "Valid Until:   " << tlay.header().validUntil().toString() << "\n";

    // 4. Access ASCII‑encoded passenger name
    std::cout << "Passenger Name: " << tlay.asciiFields().passengerName() << std::endl;

    return 0;
}
```

### Example 2: Iterating Over Custom Extension Sections

```cpp
#include "Uic9183TicketLayout.hpp"
#include <iostream>

void processCustomSections(const Uic9183TicketLayout& layout) {
    for (const auto& section : layout.customSections()) {
        std::cout << "[Extension Section] ID=" << section.id()
                  << " Length=" << section.length() << " bytes\n";
        // section.data() points to the raw payload for further handling…
    }
}

int main() {
    // Assume readTicketBlockFromDevice() returns a valid UIC 9183 block
    Uic9183TicketBlock block = readTicketBlockFromDevice();
    Uic9183TicketLayout tlay(block);

    // Process any optional/custom sections
    processCustomSections(tlay);
    return 0;
}
```

---

## Notes

1. **Eager vs. On‑Demand Parsing**  
   The `Uic9183TicketLayout` constructor eagerly parses the entire block and verifies checksums. If your use case only needs a subset of fields (e.g., just the ticket number), consider using an on‑demand reader utility (`Uic9183TicketReader`) to reduce parsing overhead.

2. **Thread Safety**  
   After construction, `Uic9183TicketLayout` is immutable. Multiple threads may safely call its const‑qualified accessors concurrently.

3. **Lifetime / Ownership**  
   Internally, the layout object holds pointers/references into the provided `block`. Ensure that the `block` instance outlives `tlay` to avoid dangling references.

4. **Standard Compliance**  
   This implementation targets UIC 9183 revision 3.2. Feeding blocks from other revisions or non‑compliant sources can result in exceptions.

5. **Performance Consideration**  
   Large custom sections are not copied; they are referenced directly. If you need a persistent copy of a custom payload, explicitly `std::vector`-copy the section data before the `block` goes out of scope.

---

*End of documentation for the `tlay` invocation.*
```

# flex

# `flex`

```cpp
#include "Uic9183Flex.hpp"
#include "Block.hpp"

Uic9183Flex flex(const Block& block);
```

---

## 1. Overview

The `flex` function is a convenience factory that parses a raw data block into a **UIC 918.3 Flex** message object (`Uic9183Flex`). It performs strict protocol validation—checking block length, header fields, and CRC—before constructing the high‑level Flex message representation. This allows downstream code to work with well‑formed, parsed fields instead of raw bytes.

---

## 2. Parameters

| Name   | Type             | Description                                                                 |
|:-------|:-----------------|:----------------------------------------------------------------------------|
| `block`| `const Block&`   | A raw data block containing a UIC 918.3 Flex‑formatted payload (header, data, CRC). |

---

## 3. Returns

| Type               | Description                                                                 |
|:-------------------|:----------------------------------------------------------------------------|
| `Uic9183Flex`      | A fully parsed Flex‑type message object. Provides accessors for header fields, payload data, and other protocol‑specific metadata. |

---

## 4. Exceptions / Errors

| Exception Type             | Condition                                                                                      |
|:---------------------------|:-----------------------------------------------------------------------------------------------|
| `std::invalid_argument`    | The `block` is too short or its length is outside the valid range defined by the UIC 918.3 spec. |
| `std::runtime_error`       | CRC validation failure (block has been corrupted or does not match the expected checksum).       |
| `Block::ParseError`        | Payload structure does not conform to required sub‑fields or contains invalid TLV elements.      |

---

## 5. Examples

### Example 1: Parsing a received Flex block

```cpp
#include "Block.hpp"
#include "flex.hpp"           // declares Uic9183Flex flex(const Block&)

void handleIncomingData(const std::vector<uint8_t>& rawBytes) {
    try {
        Block receivedBlock = Block::fromBytes(rawBytes);
        Uic9183Flex flexMsg   = flex(receivedBlock);
        
        // Access parsed fields
        std::cout << "Flex Message ID: " << flexMsg.getMessageId() << "\n"
                  << "Payload Length: "  << flexMsg.getPayload().size() << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to parse UIC918.3 Flex message: " << ex.what() << std::endl;
    }
}
```

### Example 2: Building a block and then parsing it back

```cpp
#include "BlockBuilder.hpp"
#include "flex.hpp"

int main() {
    // 1. Construct a raw UIC 918.3 block using a helper
    BlockBuilder builder;
    builder.setHeader(0xA5);                       // Example header code
    builder.appendPayload({ 0x10, 0x20, 0x30 });  // Sample payload bytes
    builder.computeCrc();                          // Finalize CRC
    Block rawBlock = builder.build();

    // 2. Parse the raw block into a Uic9183Flex object
    Uic9183Flex flexMessage = flex(rawBlock);

    // 3. Inspect or serialize the parsed message
    std::cout << "Parsed payload bytes:";
    for (auto byte : flexMessage.getPayload()) {
        std::printf(" %02X", byte);
    }
    std::cout << std::endl;

    return 0;
}
```

---

## 6. Notes

- **Protocol compliance**: Internally uses CRC‑16/XModem (polynomial 0x1021) to validate integrity.
- **Zero‑copy parsing**: Whenever possible, parsing routines reference the original `Block` buffer to minimize allocations.
- **Minimum block size**: A valid UIC 918.3 Flex block must contain at least 4 bytes (header + length + CRC).
- **Thread safety**: The function does not modify global state; it is safe to call concurrently on distinct `Block` instances.
- **Performance**: Designed for low-latency rail communication systems; avoids dynamic memory where feasible.
- **Error handling**: Applications should catch both standard exceptions (`std::invalid_argument`, `std::runtime_error`) and any custom `Block::ParseError` to handle malformed or corrupted messages gracefully.

# vendor

```markdown
# Function: `vendor`

```cpp
#include "Vendor0080BLBlock.h"

// Factory function declaration
Vendor0080BLBlock vendor(const Block& block);
```

---

## Overview

The `vendor` function is a factory/helper that instantiates a `Vendor0080BLBlock` object from a raw BL‑0080 segment (the “vendor” block) of a message. It performs minimal upfront validation (correct tag, delimiters, etc.) and hands you back a ready‑to‑use parser/holder for all BL‑0080 vendor fields.

---

## Parameters

| Name    | Type         | Description                                                                                   |
|:--------|:-------------|:----------------------------------------------------------------------------------------------|
| `block` | `const Block&` | A reference to a raw BL‑0080 data container.  Must represent a well‑formed vendor block (tag `8080`) with correct delimiters and basic syntax. |

> **Note:**  
> In most codebases, `Block` is either an alias for `std::string` or a small struct that encapsulates the raw text of a message block.

---

## Returns

**Type:** `Vendor0080BLBlock`  
**Description:**  
An initialized `Vendor0080BLBlock` instance.  The returned object holds the parsed representation of the vendor block and exposes accessors for all defined BL‑0080 fields.

---

## Exceptions / Errors

| Exception Type         | Condition                                                                                         |
|:-----------------------|:--------------------------------------------------------------------------------------------------|
| `std::invalid_argument`| Thrown if `block` does not start with the `8080` tag or is missing mandatory delimiters.          |
| `ParseError`           | (Custom) Thrown when a deeper syntactic parse of the block content fails (e.g. unexpected tokens). |
| `std::runtime_error`   | Other unrecoverable errors (e.g. out‑of‑memory, internal consistency violations).                  |

---

## Examples

### Example 1: Basic Construction & Field Access

```cpp
#include "Vendor0080BLBlock.h"
#include <iostream>

int main()
{
    // Raw BL‑0080 block extracted from the message stream
    Block rawBlock = "{8080:VENDOR42|status=OK|date=2023-04-01}";
    
    // Construct the parser/holder object
    Vendor0080BLBlock blBlock = vendor(rawBlock);
    
    // Access parsed fields
    std::cout << "Vendor ID: "   << blBlock.vendorId()        << "\n"
              << "Status: "      << blBlock.status()          << "\n"
              << "Entry Date: "  << blBlock.transactionDate() << "\n";
    return 0;
}
```

### Example 2: Exception‑Safe Usage

```cpp
#include "Vendor0080BLBlock.h"
#include <iostream>

// Helper to process a valid BL‑0080 block
void processValidBlock(const Vendor0080BLBlock& blBlock)
{
    // ... do something with parsed data ...
}

void handleVendorBlock(const Block& rawBlockData)
{
    try
    {
        auto blBlock = vendor(rawBlockData);
        blBlock.validate();      // run full compliance checks (optional)
        processValidBlock(blBlock);
    }
    catch (const std::invalid_argument& ex)
    {
        std::cerr << "[Error] Invalid BL‑0080 format: " << ex.what() << "\n";
    }
    catch (const ParseError& ex)
    {
        std::cerr << "[Error] Parsing BL‑0080 block failed: " << ex.what() << "\n";
    }
    catch (const std::exception& ex)
    {
        std::cerr << "[Error] Unexpected error: " << ex.what() << "\n";
    }
}
```

---

## Notes

- **Thin Wrapper:**  
  Internally, `vendor(...)` simply calls the `Vendor0080BLBlock` constructor and performs minimal sanity checks on the tag. Core parsing logic lives inside `Vendor0080BLBlock`.
- **Two‑Phase Validation:**  
  For strict compliance, call `blBlock.validate()` after construction to enforce field‑by‑field rules (length, character sets, dependencies, etc.).
- **Performance:**  
  Construction and initial parse cost is _O(N)_, where _N_ is the length of the raw block string. Subsequent accessor calls are _O(1)_ (cached or direct lookup).
- **Thread Safety:**  
  Each `Vendor0080BLBlock` instance is independent. As long as you don’t share the same `Block` instance between threads without synchronization, `vendor(...)` is thread‑safe.
- **Extensibility:**  
  To support custom vendor fields beyond the standard BL‑0080 specification, derive from `Vendor0080BLBlock` and override your parsing hooks (e.g. `parseVendorFields()`).

---
```markdown
```

# vendor

```markdown
# `vendor`

Constructs a `Vendor0080VUBlock` object from a raw block. This function (or convenience wrapper) encapsulates all of the validation and parsing logic required to interpret a vendor‑unique (VU) block whose vendor ID is `0x0080` (decimal 128) and whose block ID is the industry‑specified “VU” block number.

---

## Syntax

```cpp
Vendor0080VUBlock vendor(const RawBlock& block);
```

---

## Overview

The `vendor` function (or constructor‑wrapper) takes a low‑level/raw block of bytes (`RawBlock`) and returns a fully parsed, type‑safe `Vendor0080VUBlock` instance. The resulting object exposes vendor‑specific subfields, facilitating easy access to proprietary telemetry, calibration parameters, or center‑of‑gravity estimates embedded in that block.

Under the hood, the implementation verifies:

1. That the block’s **Vendor ID** equals `0x0080`.
2. That the block’s **Block ID** corresponds to the VU (Vendor Unique) block number.
3. The block length is sufficient to contain the mandatory header plus any payload fields.
4. Endianness alignment (big‑endian to host order) for each numeric subfield.

If any check fails, an exception is thrown to signal an invalid or corrupted block.

---

## Parameters

| Name     | Type          | Description                                                                                         |
|:---------|:--------------|:----------------------------------------------------------------------------------------------------|
| `block`  | `RawBlock`    | A raw data block containing the vendor‑unique payload. Must have Vendor ID `0x0080` and Block ID 80. |

---

## Returns

| Type                  | Description                                                                                       |
|:----------------------|:--------------------------------------------------------------------------------------------------|
| `Vendor0080VUBlock`   | A parsed wrapper object providing typed access to all subfields within the vendor VU block.      |

---

## Exceptions / Errors

| Exception Type                | Condition                                                                                                 |
|:------------------------------|:----------------------------------------------------------------------------------------------------------|
| `std::invalid_argument`       | - If the block’s Vendor ID ≠ `0x0080`  
<br> - If the block’s Block ID ≠ 80 (the standard VU block number)                                          |
| `std::out_of_range`           | If the raw data size is smaller than the minimum required header + payload length.                       |
| `std::runtime_error`          | If any internal field fails validation (e.g., checksum mismatch, length inconsistency).                   |

---

## Examples

### Example 1: Basic Extraction and Field Access

```cpp
#include "RawBlock.hpp"
#include "Vendor0080VUBlock.hpp"
#include <iostream>

int main() {
    // Suppose we have received a RawBlock from some low‑level I/O routine:
    RawBlock raw = readRawBlockFromDevice();

    try {
        // Parse and validate the block into a typed Vendor0080VUBlock
        Vendor0080VUBlock vuBlock = vendor(raw);

        // Access vendor‑specific fields
        uint16_t vendorId      = vuBlock.vendorId();       // should be 0x0080
        uint32_t timestamp     = vuBlock.timestamp();      // proprietary timestamp
        float    calibration   = vuBlock.calibFactor();    // some calibration factor

        std::cout << "Vendor ID: 0x"  << std::hex << vendorId << std::dec << "\n"
                  << "Timestamp: "     << timestamp << "\n"
                  << "Calibration: "   << calibration << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to parse VU block: " << ex.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

### Example 2: Iterating Over Multiple Blocks

```cpp
#include "BlockStreamReader.hpp"
#include "Vendor0080VUBlock.hpp"

int main() {
    BlockStreamReader reader("stream.bin");
    RawBlock raw;

    while (reader.readNext(raw)) {
        // Only attempt to parse vendor‑unique blocks
        if (raw.blockId() == 80 && raw.vendorId() == 0x0080) {
            try {
                Vendor0080VUBlock vu = vendor(raw);
                // Process proprietary payload array
                for (auto value : vu.payloadData()) {
                    processProprietaryMetric(value);
                }
            }
            catch (const std::exception& e) {
                // Log and skip malformed blocks
                logError("VU block parse error: %s", e.what());
            }
        }
    }

    return 0;
}
```

---

## Notes

- **Endian Conversion**: Internally, all multi‑byte integer fields in the raw block are converted from big‑endian to the host machine’s endianness.
- **Block Header Layout**: The minimum layout is:
  - Vendor ID (2 bytes)
  - Block ID (1 byte, value 80)
  - Length   (2 bytes, total block size)
- **Performance**: The parsing logic does not perform heap allocations for each field; it simply interprets spans of the original buffer. If you require a zero‑copy approach, ensure the lifetime of `RawBlock` outlives the `Vendor0080VUBlock`.
- **Versioning**: Future vendor block versions may add optional fields. This implementation only supports the “VU block” version associated with ID 80. Attempting to parse a block with an unrecognized version subfield will throw a `std::runtime_error`.
- **Thread Safety**: `RawBlock` and `Vendor0080VUBlock` are immutable after construction. You may safely share parsed instances across threads for read‑only access.

---

*Document generated on: 2023‑11‑27*  
*Module: Vendor0080VU*  
*Author: Your Name, Embedded Software Team*  
```

––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––  
*End of documentation for `vendor`.*

# dumpDosipas

## Overview
`dumpDosipas` is a thin helper template that dumps a Qt gadget’s runtime metadata with a fixed indentation level. It forwards the provided object to `dumpGadget` with a `"  "` prefix, producing a neatly indented description of the gadget’s properties, enums, flags, and other meta-information. This helper is convenient when you consistently want two-space indentation (for example, when dumping a gadget inside a larger tree or structured log).

## Parameters

| Name   | Type          | Description |
|--------|---------------|-------------|
| `ticket` | `const T&`     | A reference to the gadget instance whose metadata you wish to dump. The type `T` must declare `Q_GADGET` or `Q_OBJECT` and therefore expose a `staticMetaObject`. This function never takes ownership—only a reference is required.

## Returns
```cpp
void
```
This function does not return a value. Its sole purpose is to emit the gadget’s metadata via the underlying dumping mechanism.

## Exceptions / Errors
- No C++ exceptions are thrown by `dumpDosipas` itself.
- **Undefined behavior** occurs if:
  - `T` does not declare `staticMetaObject` (i.e., missing `Q_GADGET`/`Q_OBJECT`).
- Any assertions or errors from the real dumping implementation (the overload taking a `QMetaObject*`) will surface according to that implementation’s rules.

## Examples

### Example 1: Dumping a Simple Gadget with Two-Space Indentation

```cpp
struct DosipaTicket {
    Q_GADGET
    Q_PROPERTY(QString id MEMBER m_id)
    Q_PROPERTY(int priority MEMBER m_priority)

public:
    QString m_id;
    int m_priority = 0;
};

int main()
{
    DosipaTicket ticket;
    ticket.m_id = "ABC123";
    ticket.m_priority = 5;

    dumpDosipas(ticket);
    return 0;
}
```

*Sample output:*
```
  Gadget: DosipaTicket
    Property: id (type: QString)
      (details…)
    Property: priority (type: int)
      (details…)
```

### Example 2: Using `dumpDosipas` Within a Higher-Level Logger

```cpp
struct ComplexTicket {
    Q_GADGET
    Q_PROPERTY(QString title MEMBER m_title)
    Q_PROPERTY(bool valid MEMBER m_valid)

    QString m_title = "Report";
    bool m_valid = true;
};

void logTicket(const ComplexTicket& ticket)
{
    qDebug() << "Complex ticket metadata:";
    dumpDosipas(ticket); // automatically indents with two spaces
}

int main()
{
    ComplexTicket ticket;
    logTicket(ticket);
    return 0;
}
```

*Expected behavior:* The ticket metadata is printed with a two-space prefix so it aligns nicely under the surrounding log text.

## Notes
- `dumpDosipas` simply forwards to `dumpGadget` with a fixed indent of `"  "`. It is a convenience wrapper when you want consistent indentation without passing the indent parameter explicitly every time.
- The gadget type `T` must expose `staticMetaObject`; otherwise, the code won’t compile.
- If the gadget contains nested gadgets or sub-objects, their metadata will appear indented relative to the base two-space prefix, depending on how the underlying dumping implementation handles nested entries.
- The function is thread-safe as long as the gadget isn’t mutated concurrently and the output facility (e.g. `qDebug`) is thread-safe.
- You can extend or wrap `dumpDosipas` further if you need different indentation levels or additional logging context before/after the dump.

# dumpVdv

# `dumpVdv`

## Overview
`dumpVdv` is a helper routine used for introspecting and printing the contents of a VDV (Verband Deutscher Verkehrsunternehmen) ticket encoded in a binary `QByteArray`. It relies on `VdvTicketParser` to deserialize the ticket into its structural components (header, product data blocks, transaction data, issue data, trailer, etc.), and then iteratively dumps each segment — members of Qt gadgets and raw hex data — to standard output (`std::cout`). The function is primarily used as a diagnostic or debugging aid when examining ticket payloads.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `data` | `const QByteArray &` | The raw binary buffer containing the encoded VDV ticket to be inspected. This buffer is parsed by `VdvTicketParser`. Must contain a valid VDV ticket structure; otherwise, the function will abort early after logging an error. |

## Returns
```cpp
void
```
The function does not return a value. Its purpose is to emit human-readable diagnostic output describing the internal structure of the parsed ticket to `std::cout`. Errors are reported to `std::cerr`.

## Exceptions / Errors
- If `VdvTicketParser::parse(data)` fails (e.g., because the supplied byte array is malformed or does not contain a valid VDV ticket), the function prints `failed to parse VDV ticket` to `std::cerr` and exits early without any further dumping.
- No C++ exceptions are thrown by `dumpVdv`. All output is done through standard streams.

## Examples

### Example 1: Dumping a Ticket Read from File
```cpp
QFile file("ticket.bin");
file.open(QIODevice::ReadOnly);
const QByteArray ticketData = file.readAll();
file.close();

dumpVdv(ticketData);
```
This example reads the binary ticket from disk and passes it to `dumpVdv`. The console output will include structured sections such as the header, each tagged product data block (with gadget metadata or raw hex when unknown), transaction data, issue data, and footer metadata (identifier + version).

### Example 2: Inspecting Ticket Data from a Network Message
```cpp
void handleIncomingPacket(const QByteArray &packet)
{
    // Assume the packet contains exactly one VDV ticket payload.
    dumpVdv(packet);
}
```
In a networking context, you can forward each received VDV ticket payload to `dumpVdv` for debugging to verify tags, traveler information, validity areas, and payload contents without modifying production logic.

## Notes
- The function relies on `dumpGadget` to pull metadata from Qt gadgets (e.g., `VdvTicketHeader`, `VdvTicketBasicData`, etc.). This ensures that gadget properties are printed in a readable, indented format.
- Product data blocks are iterated via `ticket.productData().first()` / `.next()`, and dispatch is done based on the tag (`block.type()`). Known gadget types (basic data, traveler data, specific validity area types) are dumped via `dumpGadget`; unknown types are emitted as hex.
- Special handling is provided for `VdvTicketTravelerData`, which additionally prints the traveler’s UTF-8 name by calling `traveler->name()` with the appropriate size returned by `block.contentSize()`.
- `VdvTicketValidityAreaData` is polymorphic: if the block is of `Type31`, the payload offset matches `sizeof(VdvTicketValidityAreaDataType31)`; otherwise it falls back to the base validity area size. Payload bytes are printed in hexadecimal to inspect embedded structures.
- Product-specific transaction data is dumped similarly to product data blocks, but currently only prints raw hex for each tag, as there is no special handling defined.
- The trailer section prints its identifier (three bytes) and `version` value for completeness.
- The function emits verbose output intended for debugging; it is not suitable for production parsing where structured data access (rather than textual dumps) is required.

# dumpIataBcbp

# `dumpIataBcbp`

```cpp
void dumpIataBcbp(const QString &data, const QDateTime &contextDate);
```

---

## Overview

`dumpIataBcbp` parses an IATA‑compliant boarding‑pass barcode (BCBP) data string, validates its format, and then dumps each section’s metadata and computed dates to the standard output (via `std::cout`). Internally, it leverages an `IataBcbp` helper class to split the ticket into its mandatory/conditional and repeated sections and uses the `dumpGadget` utility to introspect and print all Qt‑gadget properties, enums, and flags. Finally, it prints the ticket’s issue date, each flight leg’s details (including date of flight and airline‑use section), and an optional security section if present.

---

## Syntax

```cpp
void dumpIataBcbp(
    const QString &data,
    const QDateTime &contextDate
);
```

---

## Parameters

| Name          | Type                  | Description                                                                                                          |
|:--------------|:----------------------|:---------------------------------------------------------------------------------------------------------------------|
| **data**      | `const QString &`     | The raw IATA‑BCBP string containing the encoded boarding‑pass data.                                                  |
| **contextDate** | `const QDateTime &`   | Reference date used to resolve partial day‑of‑year fields (e.g. issue date, flight date) when the year is ambiguous. |

---

## Return Value

```cpp
void
```

This function does **not** return a value. Its sole purpose is to emit parsed ticket information and metadata via `std::cout`.

---

## Errors & Early Exits

- **Invalid format**  
  If the input string does not conform to the IATA BCBP specification (i.e. `IataBcbp::isValid()` returns `false`), the function will print:
  ```
  invalid format
  ```
  and return immediately.

- **Exceptions**  
  `dumpIataBcbp` itself does not throw exceptions. However, exceptions or assertions arising from:
  - The `IataBcbp` constructor or its accessors,
  - Qt types (e.g. `QString`, `QDateTime`),
  - `dumpGadget` internals,
  
  will propagate according to their own guarantees.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <QCoreApplication>
#include <QDateTime>
#include <QString>

// Assume dumpIataBcbp is declared in "IataBcbpDumper.h"
#include "IataBcbpDumper.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // A (truncated) example of a valid BCBP string.
    QString bcbpData =
        "M1DOE/JOHN         E1234567890ABC   0123456789012"
        "000"
        "201";  // etc.

    // Use the current UTC date/time to resolve day-of-year fields.
    QDateTime contextDate = QDateTime::currentDateTimeUtc();

    dumpIataBcbp(bcbpData, contextDate);

    return 0;
}
```

**Sample output:**
```
Gadget: IataBcbpUniqueMandatorySection
  Property: formatCode (type: QString)
    READ  -> formatCode()
...  
Gadget: IataBcbpUniqueConditionalSection
...  
Date of issue: 2023-02-15T00:00:00Z
Leg 1
  Gadget: IataBcbpRepeatedMandatorySection
  ...
  Airline use section: ABC
  Date of flight: 2023-07-05T00:00:00Z
...
```

---

### Example 2: With Security Section

```cpp
#include <QCoreApplication>
#include <QDate>
#include <QDateTime>
#include <QString>
#include "IataBcbpDumper.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // BCBP data including the optional security section at the end.
    QString bcbpData =
        "M1SMITH/ALICE       E0987654321XY1   0987654321098"
        // ... repeat mandatory/conditional sections for each leg ...
        "SECURITYDATA";  // Hypothetical security payload

    // Use a fixed context date to demonstrate date resolution.
    QDateTime contextDate(
        QDate(2023, 1, 30),
        QTime(0, 0),
        Qt::UTC
    );

    dumpIataBcbp(bcbpData, contextDate);

    return 0;
}
```

**Sample output:**
```
Gadget: IataBcbpUniqueMandatorySection
  Property: passengerName (type: QString)
    READ  -> passengerName()
...
Gadget: IataBcbpUniqueConditionalSection
...
Date of issue: 2023-01-29T00:00:00Z
Leg 1
  Gadget: IataBcbpRepeatedMandatorySection
  ...
  Airline use section: XY1
  Date of flight: 2023-02-15T00:00:00Z
Security:
  Gadget: IataBcbpSecuritySection
    Property: securityData (type: QByteArray)
      READ  -> securityData()
...
```

---

## Notes

- **Meta‑Object Introspection**  
  All gadget dumps (`uniqueMandatorySection()`, `uniqueConditionalSection()`, repeated sections, and the security section) are printed via `dumpGadget()`, which uses Qt’s `QMetaObject` system to enumerate properties, enums, flags, etc.

- **Date Resolution**  
  - The **issue date** is obtained by calling `uniqueConditionalSection().dateOfIssue(contextDate)`.  
  - Each leg’s **flight date** is resolved by `rms.dateOfFlight(...)`, using the issue date if valid (to determine the correct year), or falling back to `contextDate`.

- **Leg Iteration**  
  The function iterates from `0` to `uniqueMandatorySection().numberOfLegs() - 1`, printing the repeated mandatory and conditional sections, plus the raw airline‑use string for each leg.

- **Thread Safety**  
  As long as the provided data string and gadgets are not modified concurrently and `std::cout` is safely used in your environment, `dumpIataBcbp` is thread‑safe in practice.

- **Requirements**  
  - Qt 5 (or 6) for `QString`, `QDateTime`, `Qt::ISODate`, etc.  
  - `IataBcbp` class with the following methods:  
  ```cpp
  bool isValid() const;
  IataBcbpUniqueMandatorySection uniqueMandatorySection() const;
  IataBcbpUniqueConditionalSection uniqueConditionalSection() const;
  IataBcbpRepeatedMandatorySection repeatedMandatorySection(int legIndex) const;
  IataBcbpRepeatedConditionalSection repeatedConditionalSection(int legIndex) const;
  QString airlineUseSection(int legIndex) const;
  bool hasSecuritySection() const;
  IataBcbpSecuritySection securitySection() const;
  ```
  - `dumpGadget` utility (forwarding overload for Qt gadgets).

---

*End of `dumpIataBcbp` documentation.*

# ticket

# `ticket`

Parses a raw IATA BCBP (Bar Coded Boarding Pass) data string (also known as the PDF417 payload) and returns a fully populated `IataBcbp` object representing all of the boarding‑pass fields (passenger name, flight details, seat, etc.). This function encapsulates validation, trimming, and parsing logic in one convenient call.

---

## Function Signature

```cpp
IataBcbp ticket(const std::string& data);
```

---

## Overview

The `ticket` function takes a single raw string containing IATA BCBP data and transforms it into an `IataBcbp` instance. It strictly follows the IATA Bar Coded Boarding Pass Specification (BCBP) Version 1.0, enforcing field lengths, character sets, and structure rules. If the input is empty, malformed, or violates the spec, detailed exceptions are thrown.

---

## Parameters

| Parameter | Type                      | Description                                                                                 |
|:---------:|:-------------------------:|:--------------------------------------------------------------------------------------------|
| `data`    | `const std::string&`      | Raw PDF417-encoded BCBP payload. Must conform to the IATA BCBP 1.0 format (single‑unit).    |

---

## Returns

**Type:** `IataBcbp`  
**Description:**  
An object populated with all parsed fields from the boarding pass, including:

- Format code, number of legs encoded  
- Passenger name  
- Electronic ticket indicator  
- Operating carrier code & flight number  
- Date of flight  
- Compartment class, seat number, and check-in sequence number  
- Passenger status, source/destination/connection airports  
- Baggage allowance & version information  

---

## Exceptions

| Exception Type              | Condition                                                                                          |
|:---------------------------:|:---------------------------------------------------------------------------------------------------|
| `std::invalid_argument`     | Thrown if `data` is empty or shorter than the minimum allowed length (basic sanity check failure). |
| `ParseException`            | Thrown on any BCBP‐spec violations (wrong field length, invalid characters, unknown version, etc.). |

> **Note:**  
> `ParseException` is a custom exception type that carries an error code plus a descriptive message. Use its `.code()` method for granular error handling.

---

## Examples

### Example 1: Basic Parsing and Field Access

```cpp
#include <iostream>
#include "IataBcbp.h"

// Sample raw PDF417 payload (truncated for brevity)
const std::string rawBcbp = 
    "M1SMITH/JOHN        EZY1234567890 LHRBA2160125C4ABCDEFG123...";

int main() {
    try {
        IataBcbp bp = ticket(rawBcbp);

        std::cout << "Passenger Name: "   << bp.getPassengerName()     << "\n"
                  << "Flight: "           << bp.getCarrierCode()
                                       << bp.getFlightNumber()     << "\n"
                  << "Date (Julian): "    << bp.getJulianDate()        << "\n"
                  << "Compartment: "      << bp.getCompartmentClass()  << "\n"
                  << "Seat: "             << bp.getSeatNumber()        << "\n"
                  << "From→To: "          << bp.getBoardingPoint()
                                       << "→" << bp.getDestination()   << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Error parsing boarding pass: " << ex.what() << std::endl;
    }

    return 0;
}
```

### Example 2: Handling Invalid or Corrupted Data

```cpp
#include <iostream>
#include "IataBcbp.h"

int main() {
    // Corrupted (too short / empty) BCBP payload
    std::string badData = "";

    try {
        IataBcbp failBp = ticket(badData);
    }
    catch (const std::invalid_argument& ia) {
        std::cerr << "[InvalidArgument] " << ia.what() << std::endl;
    }
    catch (const ParseException& pe) {
        std::cerr << "[ParseError Code " << pe.code() << "] " << pe.what() << std::endl;
    }
    catch (const std::exception& e) {
        std::cerr << "[UnknownError] " << e.what() << std::endl;
    }

    return 0;
}
```

---

## Notes & Implementation Details

- **Specification Compliance**  
  Adheres strictly to the IATA BCBP 1.0 specification (single‑unit format). Non‑ASCII and lower‑case characters are disallowed per spec—only uppercase ASCII letters, digits, and a small set of punctuation are accepted.

- **Whitespace Handling**  
  All fixed‑length fields are automatically trimmed of leading/trailing spaces.

- **Performance**  
  Internally, the parser performs a single pass over the input string. For large batch processing, consider buffering multiple raw records and parsing them in a tight loop to reduce overhead.

- **Extensibility**  
  Current implementation handles only the “single‑unit” (standard) boarding pass. Future updates may add support for 2‑unit and 3‑unit formats.

- **Thread Safety**  
  The `ticket` function has no shared mutable state and is safe to call concurrently from multiple threads.

- **Error Codes**  
  `ParseException::code()` returns a numeric error identifier (e.g., invalid field length, unsupported version) to facilitate conditional recovery or logging.

---

*End of documentation for `ticket`.*


# main

# `main`

```cpp
int main(int argc, char **argv);
```

## Overview

The `main` function is the entry point of the **ticket‑barcode‑dump** command‑line tool. It initializes a Qt console application, parses command‑line options, reads a raw ticket or barcode payload (from a file or standard input), detects its format (IATA BCBP, ERA SSB v3/v2/v1, UIC 918.3, VDV, ERA ELB, or DOSIPAS v2/v1), and delegates to the appropriate dump routine to print a human‑readable representation to **stdout**. If the payload is unrecognized or an I/O error occurs, it prints an error message to **stderr** and exits with a non‑zero code.

## Parameters

| Name     | Type          | Description                                                                                       |
|:--------:|:--------------|:-------------------------------------------------------------------------------------------------|
| `argc`   | `int`         | Number of command‑line arguments, including the program name.                                    |
| `argv`   | `char **`     | Array of C‑strings representing the command‑line arguments.                                      |

## Return Value

| Return Code | Description                                                                                                                   |
|:-----------:|:------------------------------------------------------------------------------------------------------------------------------|
| `0`         | Success: a known ticket/barcode was detected, dumped, and printed without fatal errors.                                       |
| `1`         | Failure: an I/O error occurred (e.g., failed to open input file), or the input data was not recognized as a supported format. |

## Exceptions / Errors

- **No C++ exceptions** are thrown by `main` itself.  
- **File I/O Errors**  
  - If a filename is provided but cannot be opened for reading, the function prints the Qt file error string to **std::cerr** and returns `1`.  
- **Unknown Content**  
  - If the input byte sequence does not match any supported ticket/barcode format, the tool prints `"Unknown content"` to **stdout** and returns `1`.  
- **Invalid Context Date**  
  - Specifying `--context-date` with a malformed ISO date (other than `yyyy‑MM‑dd`) will lead to an invalid `QDate`. In that case, date‑resolution routines in the downstream dumpers may produce unexpected or default values.  

## Command‑Line Options

The application supports the following options:

```
Usage:
  ticket-barcode-dump [options] [input]

Positional arguments:
  input                  File to read data from; omit to use STDIN.

Options:
  -h, --help             Show help text.
  -v, --version          Show version information.
      --context-date <yyyy-MM-dd>
                         Reference date (ISO format) to resolve incomplete dates.
```

## Examples

### Example 1: Dumping a Barcode from a File

```bash
ticket-barcode-dump boardingpass.bcp
```

This reads the raw BCBP or ticket data from `boardingpass.bcp`, detects its format (e.g., IATA BCBP), and prints a detailed breakdown of each section’s metadata to **stdout**.

### Example 2: Reading from STDIN with a Fixed Context Date

```bash
cat sample_ticket.bin | ticket-barcode-dump --context-date 2023-07-01
```

Here, the input is piped via **STDIN**. The `--context-date` argument is used to resolve partial day‑of‑year fields (for example, in boarding‑pass or SSB records) relative to July 1, 2023.

### Example 3: Displaying Help and Version

```bash
ticket-barcode-dump --help
ticket-barcode-dump --version
```

Use `--help` to see usage and option descriptions, and `--version` to print the build version of the tool.

## Notes

- **Context Date Resolution**  
  - By default, the current local date is used to disambiguate day‑of‑year values in certain ticket formats. If your barcode or ticket uses partial date encodings (e.g. only day‑of‑year), supply `--context-date` in ISO format (`YYYY‑MM‑DD`) to ensure correct year inference.

- **Supported Formats & Dispatch Order**  
  1. IATA Barcoded Boarding Pass (BCBP)  
  2. ERA SSB Ticket v3  
  3. ERA SSB Ticket v2  
  4. ERA SSB Ticket v1  
  5. UIC 918.3 Container  
  6. VDV Ticket  
  7. ERA ELB Ticket  
  8. DOSIPAS v2 Container  
  9. DOSIPAS v1 Container  
  10. *Unknown content*  

  The order matters: for example, SSBv3 is checked before SSBv2/v1 to ensure the correct version is dumped.

- **Dependencies**  
  - **Qt Core** for application setup, argument parsing (`QCommandLineParser`), date/time (`QDate`, `QDateTime`), and I/O (`QFile`).  
  - Specialized parsers/dumpers: `IataBcbp`, `SSBv3Ticket`, `SSBv2Ticket`, `SSBv1Ticket`, `Uic9183Parser`, `VdvTicketParser`, `ELBTicket`, and `Dosipas`.  
  - Introspection & formatting utilities: `dumpGadget`, `dumpRawData`, and related helpers.

- **Thread Safety**  
  - As a single‑threaded CLI tool, no explicit synchronization is used. If you embed this logic in a multithreaded application, guard access to **std::cout** and **std::cerr** as needed.

- **Character Encoding**  
  - Input is read as raw bytes (`QByteArray`), except for BCBP which is first converted to UTF‑8 `QString`. All dump routines assume UTF‑8 or binary payloads and will output printable strings or hex dumps accordingly.

- **Exit Codes for Scripting**  
  - A non‑zero exit code (`1`) indicates either an I/O failure or unrecognized data. This allows shell scripts or other automation to detect and handle errors programmatically.

---

*End of `main` documentation.*

# app

```markdown
# `app`

Instantiates the global Qt core‐application object, sets up the event loop, and integrates Qt’s command‑line argument processing.

---

## Overview

`app` is an instance of `QCoreApplication` (or its subclass) that must be created exactly once in every Qt console or non‑GUI application. It:

- Initializes Qt’s internal data structures.
- Parses and strips Qt‑specific command‑line options (e.g. `-style`, `-platform`).
- Prepares the event loop for timers, IPC, signals/slots, etc.
- Serves as the foundation for any further Qt functionality.

---

## Syntax

```cpp
QCoreApplication app(int &argc, char **argv);
```

---

## Parameters

| Name    | Type         | Description                                                                 |
|:-------:|:------------:|:----------------------------------------------------------------------------|
| `argc`  | `int &`      | Reference to the argument count. After construction, Qt may modify `argc` to remove any Qt‑specific options. |
| `argv`  | `char **`    | Pointer to the argument vector (array of C‑strings). Qt may rearrange or remove entries corresponding to Qt options. |

---

## Returns

This statement is a constructor invocation and does not return a value in the traditional sense. However, after it executes, you have:

```cpp
app  // a fully initialized QCoreApplication object
```

You typically call `app.exec()` (or `app.exec()`) later to enter the Qt event loop, whose return value becomes your program’s exit code.

---

## Exceptions / Errors

| Condition                                                                                   | Behavior / Error                                                   |
|:--------------------------------------------------------------------------------------------|:-------------------------------------------------------------------|
| More than one `QCoreApplication` (or subclass) instance in a single process                 | **RuntimeWarning**: Assertion failure (multiple Q(Core)Applications) |
| Lack of sufficient memory during construction                                               | May throw `std::bad_alloc` or terminate due to allocation failure  |
| Invalid `argv` pointer (e.g. null pointer or mismatched `argc`)                             | Undefined behavior (crash or data corruption)                      |

> **Note:** Qt itself does not use C++ exceptions by default; many error conditions abort with `Q_ASSERT` in debug or print warnings in release builds.

---

## Examples

### Example 1: Minimal Qt Console Application

```cpp
#include <QCoreApplication>
#include <QTimer>
#include <QDebug>

int main(int argc, char *argv[])
{
    // Instantiate the Qt application object
    QCoreApplication app(argc, argv);

    // Schedule a single-shot timer to quit after 1 second
    QTimer::singleShot(1000, &app, &QCoreApplication::quit);

    qDebug() << "Event loop starting…";
    return app.exec();
}
```

### Example 2: Customizing Application Metadata

```cpp
#include <QCoreApplication>
#include <QCommandLineParser>
#include <QDebug>

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);
    app.setApplicationName("MyTool");
    app.setApplicationVersion("1.2.3");

    QCommandLineParser parser;
    parser.setApplicationDescription("Example application using QCoreApplication");
    parser.addHelpOption();
    parser.addVersionOption();
    parser.process(app);

    qDebug() << app.applicationName()
             << "v" << app.applicationVersion()
             << "started with arguments:" << parser.positionalArguments();

    return app.exec();
}
```

---

## Notes

- **Single Instance Requirement**: Only one `QCoreApplication` (or `QGuiApplication` / `QApplication`) may exist per process.
- **Argument Mutation**: Qt will remove or reshape entries in `argv` and adjust `argc` for its own options. Do not rely on the original layout of `argv` after construction.
- **Event Loop**: Creation alone does not start the loop; you must call `app.exec()`. Control returns when `quit()` is invoked or the last window closes (for GUI apps).
- **Subclassing**: For GUI applications, use `QGuiApplication` (no widgets) or `QApplication` (widgets). They inherit from `QCoreApplication` and add platform‑integration layers.
- **Qt6 Changes**: In Qt 6, you may also pass an `ApplicationFlags` enum to the constructor:
  ```cpp
  QCoreApplication app(argc, argv, QCoreApplication::ApplicationFlags{});
  ```
- **Threading**: The `QCoreApplication` object must be created in the main (GUI) thread before any other Qt objects that use event delivery.

---

*This documentation covers the instantiation and usage of the `QCoreApplication` object (`app`) in Qt-based, non-GUI C++ applications. Proper initialization is essential for Qt’s meta‐object system, signals/slots, timers, and I/O handling to function correctly.*
```