# productElement

```markdown
# `VdvTicketPrivate::productElement`

Retrieves a BER‐encoded sub‐element representing a specific product‐related data field from the raw VDV ticket payload.

---

## Overview

The `productElement` method is a member of the internal `VdvTicketPrivate` class. It parses the raw BER‐encoded payload (pointed to by `m_data`) and locates the encapsulated **TicketProductData** structure. Once the top‐level product data element is validated, it searches within that structure for a nested element matching the requested `type` tag. If everything succeeds, it returns the found BER element; otherwise, it returns an invalid (empty) `BER::Element`.

---

## Function Signature

```cpp
BER::Element VdvTicketPrivate::productElement(uint32_t type) const;
```

---

## Parameters

| Name | Type      | Description                                                                                     |
|------|-----------|-------------------------------------------------------------------------------------------------|
| `type` | `uint32_t` | The BER tag number of the specific product data field you want to extract (e.g. product ID, name, validity flag). |

---

## Returns

**Type:** `BER::Element`

- A valid `BER::Element` if:
  1. The top‐level `TagTicketProductData` element can be parsed from the raw ticket (`m_data`).
  2. A nested element with the requested `type` tag is found inside that product data block.
- An **invalid** (default‐constructed) `BER::Element` if either the product data block is malformed or the requested tag is not present.

---

## Errors / Exceptions

This function does **not** throw C++ exceptions. Instead, parsing or lookup failures are signaled by returning an invalid `BER::Element`. Callers **must** check `isValid()` on the returned element before attempting to read its value.

---

## Usage Examples

### Example 1: Retrieving a Numeric Product ID

```cpp
#include "vdvticketprivate.h"
#include "ber/typedelement.h"
#include "tags.h"  // Defines TagTicketProductData, TagProductId, etc.

// Assume 'rawData' points to the BER‐encoded VDV ticket buffer
VdvTicketPrivate ticket(rawData, rawDataSize);

// TagProductId is a uint32_t constant for the product ID field
uint32_t requestedTag = TagProductId;
BER::Element elem = ticket.productElement(requestedTag);

if (elem.isValid()) {
    // Extract the integer value of the product ID
    uint64_t productId = elem.asInteger();
    std::cout << "Product ID: " << productId << std::endl;
} else {
    std::cerr << "Failed to find Product ID element (tag " << requestedTag << ")." << std::endl;
}
```

---

### Example 2: Extracting a UTF‑8 Product Name

```cpp
#include "vdvticketprivate.h"
#include "ber/typedelement.h"
#include "tags.h"

// Suppose TagProductName denotes the UTF‐8 string field for the product name
uint32_t nameTag = TagProductName;
BER::Element nameElem = ticket.productElement(nameTag);

if (nameElem.isValid() && nameElem.isString()) {
    std::string productName = nameElem.asString();
    std::cout << "Product Name: " << productName << std::endl;
} else {
    std::cout << "Product name not available or invalid." << std::endl;
}
```

---

## Notes

- **TagTicketProductData**: This is the top‐level BER tag for the product data block in a VDV ticket. The implementation uses `BER::TypedElement<TagTicketProductData>` to slice off the header (`sizeof(VdvTicketHeader)`) and parse only the product‐specific payload.
- **Performance**: The method performs a lightweight BER‐TLV parse. It does *not* re‐parse the entire ticket—only the subset starting after the fixed VDV header.
- **Validation**: Always check `BER::Element::isValid()` on the returned element before calling getters like `asInteger()`, `asString()`, etc.
- **Error Handling**: No exceptions are thrown. Unexpected or malformed data result in an invalid `BER::Element`.
- **Thread Safety**: The method is `const` and does not modify any class state. It is safe to call concurrently on distinct `VdvTicketPrivate` instances.

---

_End of Documentation_
```

# productData

# `VdvTicketPrivate::productData`

Retrieves a strongly-typed pointer to a specific BER-encoded product data field inside a VDV ticket.

This helper method wraps the lower-level `productElement()` accessor by checking whether a valid BER element exists for the requested tag and then returning a typed pointer to its contents. The caller supplies a desired BER tag (`type`) and the expected C++ type (`T`) that matches the encoded content (e.g., a `uint32_t`, a `std::string`, or a user-defined struct backed by the BER representation).

---

## Overview

`productData` is a `const` member function of `VdvTicketPrivate` that provides typed access to fields inside the **TicketProductData** block of a VDV ticket. The method looks up the BER element corresponding to the requested `type` tag, validates it, and finally returns a pointer to the encapsulated data interpreted as the template parameter `T`. It eliminates manual BER parsing for callers that already know the expected type.

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `type` | `uint32_t` | The BER tag number identifying the specific product data element to retrieve (e.g., product ID, name, validity flag). |

> **Template Parameter**  
> `T` – the expected C++ type that represents the decoded content of the BER element (e.g., `uint32_t`, `std::string`, or a BER-derived struct). The caller must ensure that `T` matches the actual type of the element indicated by `type`.

---

## Returns

**Type:** `const T*`

- Returns a non-null pointer to the `T` value if:
  1. The `productElement(type)` call succeeds and yields a valid BER element.
  2. The element’s stored data can be interpreted as `T` (which is ensured by the BER type matching the template parameter).
- Returns `nullptr` if the element is missing, invalid, or the BER metadata does not match `T`.

---

## Exceptions / Errors

- This method does **not** throw exceptions.
- Errors are propagated by returning `nullptr` when:
  - The requested product data tag is not present (`productElement` returns an invalid element).
  - The BER element is malformed or incompatible with the requested type `T`.

Callers must check the returned pointer before dereferencing.

---

## Examples

### Example 1: Retrieving a Numeric Product ID

```cpp
#include "vdvticketprivate.h"
#include "tags.h"

VdvTicketPrivate ticket(rawData, rawDataSize);

// TagProductId corresponds to a numeric identifier; we expect a uint32_t.
if (const uint32_t* productId = ticket.productData<uint32_t>(TagProductId)) {
    std::cout << "Product ID: " << *productId << "\n";
} else {
    std::cerr << "Product ID element missing or invalid.\n";
}
```

### Example 2: Accessing a UTF-8 Product Name via a String Structure

```cpp
#include "vdvticketprivate.h"
#include "tags.h"
#include "ber/typedelement.h"

// TagProductName stores a BER UTF-8 string; assume we wrap it into a helper struct.
struct BerString {
    const char* data;
    size_t size;
};

if (const BerString* productName = ticket.productData<BerString>(TagProductName)) {
    std::string name(productName->data, productName->size);
    std::cout << "Product Name: " << name << "\n";
} else {
    std::cout << "Product name unavailable.\n";
}
```

---

## Notes

- Internally, `productData` calls `productElement(type)` (see dependency documentation) to locate the BER element inside the **TicketProductData** structure. It then simply returns the result of `elem.template contentAt<T>()`.
- The method is `const` and thread-safe when invoked on different `VdvTicketPrivate` instances.
- Since it returns a raw pointer (rather than a value), the caller must not assume ownership; the lifetime is tied to the underlying ticket buffer.
- Always verify the pointer is non-null before dereferencing to avoid undefined behavior.
- Ensure the template parameter `T` matches the BER encoding of the requested tag (e.g., requesting a string as `uint32_t` will not succeed, even if the tag exists).

# VdvTicket

```markdown
# `VdvTicket` Constructor

## Overview
The `VdvTicket` constructor is the default (no‑argument) constructor for the `VdvTicket` class. It initializes the internal (private) implementation pointer using the PIMPL (Pointer to IMPLementation) idiom. This separates the public API from private data, reducing compilation dependencies and improving encapsulation.

```cpp
VdvTicket::VdvTicket()
    : d(new VdvTicketPrivate)
{
}
```

---

## Parameters
This constructor takes no parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | No parameters. |

---

## Returns
Constructors do not return a value. On successful completion, a fully initialized `VdvTicket` object (with its private data allocated) becomes available for use.

---

## Exceptions / Errors
- **`std::bad_alloc`**  
  Thrown if allocation of the private implementation (`new VdvTicketPrivate`) fails due to insufficient memory.

---

## Examples

### Example 1: Stacking on the Stack
```cpp
#include "vdvticket.h"

int main() {
    // Create a ticket object on the stack
    VdvTicket ticket;
    // Use ticket methods (e.g., ticket.setId(42); ticket.validate(); ...)
    return 0;
}
```

### Example 2: Dynamic Allocation on the Heap
```cpp
#include <memory>
#include "vdvticket.h"

int main() {
    // Create a ticket object on the heap using a smart pointer
    auto ticketPtr = std::make_unique<VdvTicket>();

    // Perform operations on the ticket
    // e.g. ticketPtr->setPassengerName("Alice");
    // e.g. if (!ticketPtr->isValid()) { ... }

    // Smart pointer automatically cleans up
    return 0;
}
```

---

## Notes
- **PIMPL Idiom**: The private data of `VdvTicket` is stored in a forward‑declared `VdvTicketPrivate` structure. This header/source separation hides implementation details, improving compile‑time performance and ABI stability.
- **Memory Management**: The constructor allocates the `VdvTicketPrivate` instance; ensure the destructor (not shown here) deletes `d` to avoid memory leaks.
- **Copy/Move Semantics**: If deep-copy or move semantics are needed, you must explicitly define/override the copy constructor, copy-assignment operator, move constructor, and move-assignment operator to handle the `d` pointer safely.
- **Thread Safety**: By default, different `VdvTicket` instances are safe to use in parallel threads. Internal synchronization (if required) should be implemented inside `VdvTicketPrivate`.
```

# VdvTicket

```markdown
# `VdvTicket` Constructor Documentation

## Overview
Constructs a `VdvTicket` object by parsing and validating the binary ticket data according to the VDV (Verband Deutscher Verkehrsunternehmen) ticket specification. The constructor ensures the data stream contains the required sections (header, product block, transaction block, issue data, and trailer) and logs warnings if any part is malformed or missing. Successful construction copies the validated raw and processed data into the internal private storage for later use.

---

## Parameters

| Name | Type | Description |
|---|---|---|
| `data` | `const QByteArray &` | The main ticket data buffer expected to contain VDV-formatted structures (header, product data, transaction data, issue data, trailer). This buffer is parsed during construction. |
| `rawData` | `const QByteArray &` | The original raw data (e.g., from a reader device) associated with the ticket. This is stored for reference or debugging but is not parsed directly in this constructor. |

---

## Returns

This constructor does not return a value (`void`). Instead, it initializes the `VdvTicket` object or logs warnings and leaves the internal pointer uninitialized if validation fails.

---

## Exceptions / Errors

This constructor does not throw C++ exceptions. However, it performs multiple sanity checks and emits warnings via `qCWarning(Log)`:

1. **"Ticket data too small"** – if `data` is smaller than the required minimum size (`MinimumTicketDataSize`).
2. **"Invalid product block"** – if the BER-encoded product block at the expected offset is invalid or extends past the end of `data`.
3. **"Invalid product transaction block"** – if the transaction block cannot be decoded at the expected offset.
4. **"Ticket data too small for VDV ticket trailer"** – if there is not enough space remaining in `data` for the trailer structure.
5. **"Invalid ticket trailer identifier"** – if the trailer identifier (expected to be the ASCII string `"VDV"`) does not match.

When any of these conditions occur, the constructor aborts initialization and the object remains in a default/invalid state (with `d->m_data` uninitialized).

---

## Examples

### Example 1: Basic ticket construction from reader data
```cpp
QByteArray ticketData = reader.readTicketData();
QByteArray trailData = reader.readRawData();
VdvTicket ticket(ticketData, trailData);

if (ticket.isValid()) {
    qDebug() << "Ticket parsed successfully.";
} else {
    qWarning() << "Ticket parsing failed. Check warning logs for details.";
}
```
In this use case, the ticket is parsed immediately after reading data from a device. The caller checks whether the ticket is valid afterwards (presumably through a separate method such as `isValid()`).

---

### Example 2: Validating a ticket before processing
```cpp
auto parsedData = decodeExchangeBuffer(buffer);
VdvTicket ticket(parsedData.structuredData, parsedData.rawData);

if (!ticket.isValid()) {
    handleInvalidTicket();
    return;
}
// proceed with processing known-good ticket data
processTicket(ticket);
```
This example shows the constructor used in a validation pipeline, where an invalid ticket triggers a recovery path before any further processing occurs.

---

## Notes

- The constructor uses a `VdvTicketPrivate` object (`d`) to store the parsed data once validation succeeds. If any validation step fails, `d->m_data` and `d->m_rawData` remain uninitialized to prevent use of invalid data.
- The offsets depend on the sizes of the structs `VdvTicketHeader`, `VdvTicketCommonTransactionData`, and `VdvTicketIssueData`. A `static_assert` ensures the header size is always less than the minimum ticket data size at compile time.
- BER decoding helpers (`BER::TypedElement`) extract typed elements for product and transaction blocks; their success is validated before accepting the ticket.
- The trailer is accessed by calculating its starting offset as `data.size() - sizeof(VdvTicketTrailer)`, which allows flexibility for any padding between the issue data and trailer (noted as varying in practice despite known spec values).
- The trailer’s identifier must match the ASCII string `"VDV"`. The constructor also logs the specific identifier and version when this check fails, aiding debugging.
- Logging is done via `qCWarning(Log)` so ensure the logging framework is properly configured to capture these warnings in production.
```

# VdvTicket

```markdown
# `VdvTicket` Copy Constructor

```cpp
VdvTicket::VdvTicket(const VdvTicket&) = default;
```

## Overview

The `VdvTicket` copy constructor creates a new `VdvTicket` instance by performing a **member-wise** copy of an existing ticket. This defaulted constructor ensures that all internal fields (primitive values, STL containers, or user‐defined types) are copied exactly as they are, preserving the original ticket’s state in the new object.

---

## Syntax

```cpp
VdvTicket ticketCopy(originalTicket);
```
or
```cpp
VdvTicket ticketCopy = originalTicket;
```

---

## Parameters

| Name           | Type                  | Description                                         |
| -------------- | --------------------- | --------------------------------------------------- |
| `other`        | `const VdvTicket&`    | A reference to the existing `VdvTicket` object to copy from. |

---

## Returns

Constructors do not return values in C++; instead, this copy constructor initializes a newly allocated `VdvTicket` object with the same contents as `other`.

---

## Exceptions / Error Handling

- **Exception Safety**:  
  This constructor is implicitly `noexcept` **only if** all member subobjects’ copy constructors are themselves `noexcept`.  
- **Potential Throws**:  
  If any member (e.g., an STL container or user‐defined field) throws during its copy construction, the exception will propagate out of this constructor.  

---

## Examples

### Example 1: Basic Copy

```cpp
#include "VdvTicket.hpp"

int main() {
    // Create an original ticket with some data.
    VdvTicket originalTicket;
    originalTicket.setId("ABC123");
    originalTicket.setFare(2.50);

    // Copy-construct a new ticket from the original.
    VdvTicket copiedTicket(originalTicket);

    // Both tickets now share the same data.
    assert(copiedTicket.getId() == "ABC123");
    assert(copiedTicket.getFare() == 2.50);
    return 0;
}
```

### Example 2: Passing to a Function by Value

```cpp
#include "VdvTicket.hpp"
#include <vector>

// A function that processes a ticket copy.
void processTicket(VdvTicket ticket) {
    // Modify the copy (original remains unchanged).
    ticket.setValidationTimestamp(std::time(nullptr));
    // ... further processing ...
}

int main() {
    VdvTicket originalTicket;
    originalTicket.setId("XYZ789");

    // Copy constructor is invoked when passing by value.
    processTicket(originalTicket);

    // originalTicket remains unaffected by modifications in processTicket.
    return 0;
}
```

---

## Notes

- **Member-wise Copy**  
  The default copy constructor performs a shallow, member-by-member copy. If any member manages dynamic memory or external resources (e.g., raw pointers, file handles), ensure those types implement their own deep-copy semantics or use smart pointers to avoid shared-ownership pitfalls.
  
- **Rule of Zero**  
  By defaulting the copy constructor (`= default;`), you adhere to the Rule of Zero, letting the compiler generate optimal, maintainable code. If you later add custom resource-management to `VdvTicket`, review copy/move semantics accordingly.

- **Consistency with Move Operations**  
  If you implement or default a move constructor or move-assignment operator, ensure consistency between copy and move behaviors so that your class remains exception-safe and logically correct under all object-transfer scenarios.

---

*End of documentation for the default copy constructor of `VdvTicket`.*
```

# beginDateTime

# `beginDateTime`

## Overview
`beginDateTime` exposes the start of the ticket’s validity period as a `QDateTime` object. It relies on the parsed UIC‑9183 header (via `header()`) to obtain the `validityBegin` timestamp recorded in the ticket metadata. If the header is available, the function returns that timestamp; otherwise, it yields an invalid `QDateTime` to indicate that no validity information could be resolved.

## Parameters
This method takes no parameters.

## Returns
**Type:** `QDateTime`  
**Description:**  
- If the ticket’s header is present and contains a `validityBegin` timestamp, the corresponding `QDateTime` is returned.
- If the header is missing (e.g., the ticket data has not been parsed or is malformed), an invalid `QDateTime` (default-constructed) is returned, signalling the absence of valid start-time information.

## Exceptions / Errors
This method does not throw exceptions. Instead, it uses the presence (or absence) of the parsed header to determine whether a valid start time can be returned.

## Examples

### Example 1: Accessing the ticket’s start time
```cpp
#include <QDebug>
#include "VdvTicket.hpp"

void logTicketStart(const VdvTicket& ticket) {
    QDateTime start = ticket.beginDateTime();
    if (start.isValid()) {
        qDebug() << "Ticket begins at:" << start.toString(Qt::ISODate);
    } else {
        qDebug() << "Ticket start time is unavailable.";
    }
}
```

### Example 2: Comparing ticket validity periods
```cpp
#include <QDateTime>
#include "VdvTicket.hpp"

bool startsWithinWindow(const VdvTicket& ticket, const QDateTime& windowStart, const QDateTime& windowEnd) {
    QDateTime ticketStart = ticket.beginDateTime();
    if (!ticketStart.isValid()) {
        return false;
    }
    return ticketStart >= windowStart && ticketStart <= windowEnd;
}
```

## Notes
- `beginDateTime()` internally calls `header()` to get the parsed UIC-9183 header and reads the `validityBegin` field, so calling it before the ticket has been successfully deserialized will simply return an invalid `QDateTime`.
- The returned `QDateTime` is already in the appropriate time zone information embedded within the ticket header; no further conversion is necessary unless the consumer wants to present it in a different time zone.
- Since it returns a default-constructed `QDateTime` when no header is present, users should always check `isValid()` before using the value in comparisons or UI output.

# issuerId

```markdown
# `issuerId`

## Overview
`issuerId` is a const accessor on `VdvTicket` that retrieves the organisation identifier tied to the issuing operator. It inspects the parsed UIC‑9183 ticket header (via `header()`) and returns the `kvpOrgId` field when available. This lets downstream consumers quickly obtain the issuer organisation without dealing with raw header parsing.

## Parameters
This is a parameterless method and does not take any arguments.

## Returns
- **Type:** `int`  
- **Description:** Returns the integer value of the `kvpOrgId` field extracted from the ticket header. If the underlying header is missing (`nullptr`), it returns `0` to signify that issuer information is not present.

## Exceptions / Errors
This method itself does not throw exceptions. It delegates header parsing to `header()`, which may throw (e.g., `std::invalid_argument` on malformed data). These exceptions must be handled by the caller when invoking operations that may trigger header parsing.

## Examples

### Example 1: Basic issuer lookup
```cpp
VdvTicket ticket = receiveVdvTicket();
try {
    int issuer = ticket.issuerId();
    if (issuer != 0) {
        std::cout << "Ticket issued by organisation ID: " << issuer << "\n";
    } else {
        std::cout << "Issuer information unavailable.\n";
    }
} catch (const std::invalid_argument& err) {
    std::cerr << "Failed to parse ticket header: " << err.what() << "\n";
}
```

### Example 2: Conditional processing based on issuer
```cpp
const int trustedIssuer = 42;
VdvTicket ticket = loadTicketFromBuffer(rawBuffer);
try {
    if (ticket.issuerId() == trustedIssuer) {
        processTrustedTicket(ticket);
    } else {
        rejectTicket(ticket);
    }
} catch (const std::invalid_argument& err) {
    logError("Ticket header invalid: " + std::string(err.what()));
}
```

## Notes
- This method relies on `VdvTicket::header()` to parse the binary buffer into a `Uic9183Header`. If `header()` returns `nullptr`, `issuerId` gracefully returns `0` rather than throwing.
- The returned issuer identifier corresponds to the KVP (Kunden- und Verkehrsunternehmen) organisation ID defined in the UIC-9183 header.
- Because the method is const-qualified and lightweight, it is safe to call from const contexts and does not modify the ticket state.
- Watch for upstream exceptions from `header()` (e.g., malformed input), especially when working with untrusted or streamed data.
```

# operatorId

# `operatorId`

## Overview
`operatorId` is a convenience accessor on `VdvTicket` that exposes the operator identifier encoded in the underlying UIC‑9183 header. Internally it delegates to `header()`, which parses the ticket payload into a `Uic9183Header`, and returns the `pvOrgId` field (the operator identifier). If the ticket payload is malformed or the header is absent, `operatorId` safely falls back to `0`, allowing callers to handle missing or invalid data without exceptions.

## Parameters
This method does not take any parameters.

## Returns
- **Type:** `int`  
- **Description:** Returns the operator identifier extracted from the VDV/UIC header (`pvOrgId`). If the header is unavailable (e.g., because the payload couldn’t be parsed), the method returns `0` to indicate the absence of a valid operator ID.

## Exceptions / Errors
`operatorId` itself does not throw exceptions. It relies on `header()`, which may throw `std::invalid_argument` if the raw data is too short or malformed. Callers should ensure the ticket data is valid before invoking this accessor, or handle exceptions thrown by upstream parsing routines.

## Examples

### Example 1: Logging the Operator ID
```cpp
#include "VdvTicket.hpp"
#include <iostream>

void logTicketOperator(const VdvTicket& ticket) {
    int opId = ticket.operatorId();
    if (opId == 0) {
        std::cout << "Warning: Unable to determine operator ID for ticket.\n";
    } else {
        std::cout << "Processing ticket for operator ID: " << opId << "\n";
    }
}
```
This snippet prints the operator ID if present, otherwise warns about missing header information.

### Example 2: Routing Based on Operator
```cpp
#include "VdvTicket.hpp"

void routeTicket(const VdvTicket& ticket) {
    switch (ticket.operatorId()) {
        case 101:
            routeToRegionalHandler(ticket);
            break;
        case 202:
            routeToNationalHandler(ticket);
            break;
        default:
            routeToDefaultHandler(ticket);
            break;
    }
}
```
This example demonstrates using the operator identifier to determine how to route tickets within different processing flows.

## Notes
- `operatorId` depends on `header()`, which parses the raw VDV/UIC data according to the UIC‑9183 protocol and constructs a `Uic9183Header`. Any failure to parse the header (such as insufficient data or checksum mismatch) may surface as `std::invalid_argument` exceptions thrown by `header()`.
- Zero (`0`) is the sentinel value returned when the header is absent or invalid. Callers should treat it as “unknown operator” and handle it accordingly.
- The method is `const` and thread-safe, assuming the underlying ticket data is immutable or externally synchronized.
- Because the operator ID is derived from parsed data, ensure the `VdvTicket` instance represents a valid payload before calling `operatorId` to avoid parsing-related exceptions in upstream logic.

# serviceClass

```markdown
# `serviceClass`

## Overview
Retrieves the service class associated with the current `VdvTicket` object. Internally, it inspects the ticket’s TLV (Type-Length-Value) data for the `VdvTicketBasicData` structure and translates the numeric service class code into the corresponding `VdvTicket::ServiceClass` enumeration value. If the ticket lacks the expected data or contains an unrecognized class identifier, the method defaults to `UnknownClass`.

## Parameters
This method does not accept any parameters.

## Returns
- **Type**: `VdvTicket::ServiceClass`
- **Description**: The resolved service class for the ticket. Possible values are:
  - `UnknownClass` – When the TLV data is absent or the code cannot be interpreted.
  - `FirstClass`
  - `SecondClass`
  - `FirstClassUpgrade`

## Exceptions / Errors
- Emits a debug log message (`qCDebug(Log)`) if the TLV data contains a service class value that is not in the handled range (0–3). The method still returns `UnknownClass` in this case.
- No exceptions are thrown; failure cases are handled by returning `UnknownClass`.

## Examples

### Example 1: Checking whether a ticket is first class
```cpp
VdvTicket ticket = ...;
if (ticket.serviceClass() == VdvTicket::FirstClass) {
    // Allocate first-class seating
}
```

### Example 2: Logging tickets with unknown service class
```cpp
VdvTicket ticket = ...;
auto cls = ticket.serviceClass();
if (cls == VdvTicket::UnknownClass) {
    qCWarning(Log) << "Ticket has no recognizable service class.";
}
```

## Notes
- The method depends on the presence of a valid `VdvTicketBasicData` TLV block. If `productData<VdvTicketBasicData>()` returns `nullptr`, the function treats the class as unknown.
- Only service class values 0–3 are explicitly handled; any other values trigger a debug log entry and return `UnknownClass`.
- `FirstClassUpgrade` is returned only when the service class value is `3`, representing an upgraded first-class journey.
- The method is `const`, ensuring it does not modify the ticket’s internal state.
```

# person

# `person`

## Overview
`VdvTicket::person()` extracts traveler information encoded within a VDV ticket. It locates the traveler-specific TLV (Type-Length-Value) data, decodes the UTF-8 encoded name (with a Latin-1 fallback), interprets common encoding patterns for separating given and family names, and returns a populated `Person` object. This method centralizes the logic for parsing traveler names from raw ticket data.

## Parameters
This method does not accept any parameters.

## Returns
`Person` – A `Person` object representing the traveler extracted from the ticket. If the relevant TLV data is missing, empty, or cannot be decoded, an empty/default `Person` object is returned.

## Exceptions / Errors
- No exceptions are thrown directly from this method.
- If the name field cannot be decoded as UTF-8, the method falls back to Latin-1 decoding without raising errors.
- A missing TLV element or zero-length name results in an empty `Person` being returned.

## Examples

### Example 1: Accessing a traveler name
```cpp
VdvTicket ticket = ...; // assume ticket is initialized
Person traveler = ticket.person();
if (!traveler.name().isEmpty()) {
    qDebug() << "Traveler:" << traveler.name();
}
```

### Example 2: Reading given and family names when encoded as `first#last`
```cpp
VdvTicket ticket = ...;
Person traveler = ticket.person();
if (!traveler.familyName().isEmpty() && !traveler.givenName().isEmpty()) {
    qDebug() << "Given name:" << traveler.givenName();
    qDebug() << "Family name:" << traveler.familyName();
}
```

## Notes
- The method retrieves the `VdvTicketTravelerData` TLV using `productElement`, then reads the name buffer while respecting the actual content size (name fields may contain embedded null bytes).
- UTF-8 decoding is attempted first; if it fails, a Latin-1 fallback is used to ensure best-effort decoding of legacy encodings.
- Name parsing supports three patterns:
  1. `first#last` – splits the name around `#`.
  2. `f1<len>fn@l1<len>ln` – uses delimiters `@` and fixed-length initials (only first character extracted).
  3. Any other format results in `Person::setName()` being called with the raw string.
- An empty `Person` is returned whenever the TLV is missing, invalid, or the name length is zero.

# utf8Decoder

```markdown
# `utf8Decoder`

```cpp
QStringDecoder utf8Decoder(QStringDecoder::Utf8);
```

---

## Overview

`utf8Decoder` is a pre‑configured instance of Qt’s `QStringDecoder` class, set up to decode UTF‑8–encoded data into `QString`. By reusing this decoder, you avoid the overhead of repeatedly constructing temporary decoders when processing multiple UTF‑8 data blocks.

---

## Parameters

This line invokes the `QStringDecoder` constructor:

```cpp
explicit QStringDecoder(
    QStringDecoder::Encoding encoding,
    QChar replacementCharacter = QChar::ReplacementCharacter
) noexcept;
```

| Name                 | Type                              | Description                                                                                 |
| -------------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `encoding`           | `QStringDecoder::Encoding`        | The text encoding to use. Here, `QStringDecoder::Utf8` selects UTF‑8 decoding.              |
| `replacementCharacter` | `QChar`                         | *(Optional)* Character inserted when an invalid byte sequence is encountered. Defaults to the Unicode replacement character (U+FFFD). |

---

## Returns

This statement creates a variable:

```cpp
QStringDecoder utf8Decoder;
```

- **Type:** `QStringDecoder`  
- **Description:** An object configured to decode UTF‑8 data. You can call its `decode()` methods to transform raw bytes into `QString`.

---

## Exceptions / Errors

- **No exceptions thrown:** All `QStringDecoder` APIs are marked `noexcept`.
- **Invalid UTF‑8 sequences:** Any malformed byte sequences are replaced with the `replacementCharacter` (by default U+FFFD). No runtime errors are generated.

---

## Examples

### Example 1: Decoding a `QByteArray`

```cpp
#include <QStringDecoder>
#include <QByteArray>
#include <QDebug>

int main() {
    QByteArray data = QByteArray::fromStdString("Hello, 世界");
    // Use the pre‑configured UTF‑8 decoder:
    QString text = utf8Decoder.decode(data);
    qDebug() << "Decoded text:" << text;
    // Output: "Decoded text: Hello, 世界"
}
```

### Example 2: Decoding from a raw buffer with byte‑count reporting

```cpp
#include <QStringDecoder>
#include <QDebug>
#include <cstring>

int main() {
    const char *raw = u8"Привет";
    qsizetype bytesRead = 0;

    // Decode raw pointer + length and get how many bytes were consumed
    QString greeting = utf8Decoder.decode(raw, std::strlen(raw), &bytesRead);

    qDebug() << "Bytes read:" << bytesRead << ", Result:" << greeting;
    // Example output: "Bytes read: 12 , Result: Привет"
}
```

---

## Notes

- **Qt Version:** `QStringDecoder` is available starting in Qt 6.2.
- **Performance:** Reusing a single `QStringDecoder` instance (such as `utf8Decoder`) avoids reconstruction costs when decoding many segments of text.
- **Thread Safety:** Calling `decode()` on the same `QStringDecoder` instance is safe from multiple threads concurrently (methods are `const noexcept`).  
- **Replacement Character:** You can customize the fallback character by constructing your own `QStringDecoder`, e.g.:  
  ```cpp
  QStringDecoder customDecoder(QStringDecoder::Utf8, QChar('?'));
  ```
- **Chunked Decoding:** For very large inputs or streaming scenarios, consider feeding partial buffers and reusing the same decoder to minimize allocations.
```

# ticketNumber

```markdown
# `ticketNumber`

## Overview
`VdvTicket::ticketNumber` retrieves the numeric ticket identifier associated with a parsed UIC‑9183 packet and presents it as a human-readable `QString`. Internally, it leverages the `header()` helper to obtain the strongly-typed `Uic9183Header`, extracting the `ticketId` field and converting it into a string. If the header is unavailable (for example, if packet parsing failed), the method safely returns an empty string rather than throwing.

## Parameters
This method does not accept any parameters.

## Returns
- **Type:** `QString`  
- **Description:**  
  The decimal representation of the ticket identifier (`ticketId`) found in the parsed UIC‑9183 header. If no header is present (e.g., parsing returned `nullptr`), an empty `QString` is returned to signal the absence of ticket metadata.

## Exceptions / Errors
- This method itself does not throw. Any errors (such as malformed data) should surface earlier when `header()` is invoked; in such cases, `header()` would typically throw `std::invalid_argument` during parsing. `ticketNumber()` only returns an empty string if `header()` yields `nullptr`.

## Examples

### Example 1: Accessing a ticket number after parsing raw data
```cpp
#include "VdvTicket.hpp"

void printTicketId(const std::vector<uint8_t>& rawBuffer) {
    try {
        VdvTicket ticket(rawBuffer);
        QString id = ticket.ticketNumber();
        if (!id.isEmpty()) {
            qDebug() << "Ticket ID:" << id;
        } else {
            qDebug() << "Ticket header missing or invalid.";
        }
    }
    catch (const std::invalid_argument& ex) {
        qWarning() << "Failed to parse ticket:" << ex.what();
    }
}
```

### Example 2: Using the ticket number for routing decisions
```cpp
void routeBasedOnTicket(const VdvTicket& ticket) {
    QString ticketId = ticket.ticketNumber();
    if (ticketId == "42") {
        routeToPriorityQueue(ticket);
    } else {
        routeToStandardQueue(ticket);
    }
}
```

## Notes
- The method relies on `header()` to provide a populated `Uic9183Header`. The header parser validates the raw buffer, throwing `std::invalid_argument` if the data is too short, malformed, or the checksum fails.
- `ticketId` is assumed to be a numeric field; `QString::number` ensures consistent decimal formatting.
- Returning an empty `QString` when the header is unavailable allows callers to handle missing data gracefully without exception handling.
- Since the header may be dynamically parsed from raw buffers, callers should catch `std::invalid_argument` around ticket construction if they need to handle corrupted inputs explicitly.
- This method is `const` and thread-safe when the underlying `VdvTicket` object is immutable (no shared mutable state).

# header

# `VdvTicket::header` Documentation

## Overview

Retrieves a pointer to the `VdvTicketHeader` structure stored at the beginning of the ticket’s internal data buffer. If the ticket has no internal data (i.e. the buffer is empty), this function returns `nullptr`. This provides a lightweight, zero‐copy way to interpret the raw ticket bytes as a `VdvTicketHeader`.

---

## Declaration

```cpp
const VdvTicketHeader* VdvTicket::header() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type                          | Description                                                                                     |
| ----------------------------- | ----------------------------------------------------------------------------------------------- |
| `const VdvTicketHeader*`      | A pointer to the `VdvTicketHeader` mapped to the beginning of the internal data buffer, or `nullptr` if the buffer is empty. |

---

## Errors / Exceptions

- This function does **not** throw exceptions.
- If the internal buffer is non‐empty but contains fewer bytes than `sizeof(VdvTicketHeader)`, dereferencing the returned pointer leads to undefined behavior. It is the caller’s responsibility to ensure the underlying data is large enough and well-formed.

---

## Usage Examples

### Example 1: Safe Header Access and Validation

```cpp
#include "vdvticket.h"
#include "vdvticketheader.h"

void processTicket(const VdvTicket& ticket)
{
    const VdvTicketHeader* hdr = ticket.header();
    if (!hdr) {
        qWarning() << "Ticket header is missing or buffer is empty.";
        return;
    }

    // Validate a magic number or version field
    if (hdr->magic != VdvTicketHeader::ExpectedMagic) {
        qWarning() << "Invalid ticket header magic:" << hdr->magic;
        return;
    }

    qDebug() << "Ticket version:" << hdr->version
             << "Issued at:" << hdr->issueTime;
    // … further processing …
}
```

### Example 2: Direct Field Extraction

```cpp
#include <QByteArray>
#include "vdvticket.h"
#include "vdvticketheader.h"

// Assume `rawBytes` was read from a network or file
QByteArray rawBytes = readRawTicketFromNetwork();
VdvTicket ticket;
ticket.setData(rawBytes);  // hypothetical setter

if (const VdvTicketHeader* hdr = ticket.header()) {
    // Print header fields directly
    std::cout << "ID: "            << hdr->ticketId
              << ", Expiry: "      << hdr->expiryTimestamp
              << ", Holder Name: " << hdr->holderName.toStdString()
              << std::endl;
} else {
    std::cout << "No header data available.\n";
}
```

---

## Notes

- **Zero‐copy interpretation**  
  The method uses `reinterpret_cast` on the internal `QByteArray` (or similar) data buffer:
  ```cpp
  return d->m_data.isEmpty()
         ? nullptr
         : reinterpret_cast<const VdvTicketHeader*>(d->m_data.constData());
  ```
  No data is copied; the returned pointer points directly into the internal byte array.

- **Lifetime & Validity**  
  - The returned pointer is valid **only** as long as the `VdvTicket` instance is not modified or destroyed.
  - Modifying the internal buffer (e.g. via `setData()`, `clear()`, or non‐const operations) may invalidate the pointer.

- **Alignment & Platform Considerations**  
  - Ensure the underlying buffer is suitably aligned for `VdvTicketHeader` on your target platform.
  - The raw byte layout (endianness, packing) must exactly match the definition of `VdvTicketHeader`.

- **Buffer Size Check**  
  It is advisable to verify that `d->m_data.size() >= sizeof(VdvTicketHeader)` before dereferencing the pointer to avoid undefined behavior.

---

## See Also

- `VdvTicketHeader` — definition of the header structure (fields, magic values, versioning).
- `VdvTicket::setData(const QByteArray&)` — how the internal data buffer is populated.
- `QByteArray::constData()` — underlying Qt container method used for zero‐copy access.

# productData

# VdvTicket::productData

```cpp
BER::Element VdvTicket::productData() const;
```

---

## Overview

The `productData()` method retrieves the BER‑encoded “product data” element from a VDV ticket’s raw buffer. Internally, it:

1. Wraps the ticket’s internal byte buffer (offset by the size of the fixed header) in a `BER::Element`.  
2. Validates that the element is well‑formed.  
3. Confirms the element’s tag equals `TagTicketProductData`.  

If both checks succeed, it returns the parsed BER element; otherwise, it returns an empty (invalid) `BER::Element`.

---

## Parameters

This method does **not** take any parameters.

---

## Returns

**`BER::Element`**  
- **Valid element** containing the product data, _if_:
  - The underlying buffer forms a well‑formed BER element, **and**
  - The element’s tag matches `TagTicketProductData`.  
- **Invalid (empty) element** otherwise.

---

## Exceptions / Errors

This function itself does **not** explicitly throw any exceptions.  
However, any exceptions thrown by the `BER::Element` constructor or by subsequent operations on the returned `BER::Element` (for example, when accessing its content or child elements) will propagate to the caller.

---

## Examples

### Example 1 – Basic Retrieval & Check

```cpp
#include <iostream>
#include "vdvticket.h"
#include "ber/element.h"

void processTicket(const VdvTicket& ticket) {
    BER::Element prodElem = ticket.productData();
    if (prodElem.isValid()) {
        // Extract the raw content bytes of the product data
        std::vector<uint8_t> content = prodElem.content();
        // TODO: parse or interpret content...
        std::cout << "Product data length: " << content.size() << " bytes\n";
    } else {
        std::cerr << "No valid product data found in the ticket.\n";
    }
}
```

### Example 2 – Passing to a Helper Function

```cpp
#include "vdvticket.h"
#include "ber/element.h"

// A helper that knows how to parse product-specific fields
void handleProductData(const BER::Element& productElem) {
    if (!productElem.isValid()) {
        std::cout << "Using default product configuration.\n";
        return;
    }
    // Assume the first child is a numeric product ID
    BER::Element idElem = productElem.child(0);
    int productId = idElem.toInteger();
    std::cout << "Parsed Product ID: " << productId << "\n";
}

int main() {
    // Construct a VdvTicket from some raw buffer (not shown)
    VdvTicket myTicket(/*rawBuffer, length*/);
    
    // Fetch and handle product data
    BER::Element product = myTicket.productData();
    handleProductData(product);

    return 0;
}
```

---

## Notes

- **Header offset**: This method uses `sizeof(VdvTicketHeader)` as the offset when creating the `BER::Element`. Ensure that `VdvTicketHeader` accurately reflects the on‑the‑wire header layout.
- **Tag validation**: The constant `TagTicketProductData` defines the expected BER tag for product data. Any mismatched tag or parse error results in an invalid element.
- **Usage safety**: Always invoke `isValid()` on the returned `BER::Element` before accessing its content or child elements to avoid undefined behavior.
- **Thread safety**: This is a const member function but may rely on shared internal state (`d->m_data`). Confirm thread‑safety guarantees of `VdvTicket` and `BER::Element` if using concurrently.

# commonTransactionData

```markdown
## Overview
Retrieves a pointer to the `VdvTicketCommonTransactionData` block contained within the ticket’s raw buffer. The common transaction data immediately follows the ticket header and any product data section; this helper abstracts the pointer arithmetic so callers can safely inspect the common data when it is present.

The method checks whether raw ticket data is available (`d->m_data`) and, if so, returns the correctly offset pointer into that buffer. If the ticket is empty or the data block is missing, `nullptr` is returned.

## Parameters
This function takes no parameters.

## Returns
- **Type:** `const VdvTicketCommonTransactionData*`
- Points to the `VdvTicketCommonTransactionData` payload inside the ticket buffer when available.
- Returns `nullptr` if the ticket buffer is empty or the common transaction data block cannot be located.

## Exceptions / Errors
- Does **not** throw exceptions.
- Failure is indicated by returning `nullptr`; callers must verify the pointer before dereferencing.

## Examples

### Example 1: Checking for the Presence of Common Transaction Data

```cpp
const VdvTicketCommonTransactionData* commonData = ticket.commonTransactionData();
if (commonData) {
    std::cout << "Common transaction data found.\n";
} else {
    std::cerr << "No common transaction data available.\n";
}
```

### Example 2: Using Product Data Size to Reach Common Data

```cpp
// Accessing a product element to determine how far to advance before
// reading common transaction data. The helper handles the offset internally.
if (const auto* commonData = ticket.commonTransactionData()) {
    std::cout << "Common transaction timestamp: " << commonData->transactionTime << "\n";
}
```

## Notes
- Internally, the function verifies that the ticket’s data buffer (`d->m_data`) is populated; if it is empty, the function immediately returns `nullptr`.
- When data is present, it computes the offset by adding the fixed-size `VdvTicketHeader` and the length of the encoded product data (retrieved via `productData().size()`). This ensures the returned pointer points directly at the common transaction block.
- The pointer returned is to data owned by the ticket instance; callers must not delete it or assume it remains valid after the ticket is destroyed or modified.
- Because it relies on the product data size, any change to how product data is encoded must keep this offset calculation in sync to avoid misaligned reads.
```

# productSpecificTransactionData

# VdvTicket::productSpecificTransactionData

```cpp
BER::Element VdvTicket::productSpecificTransactionData() const;
```

Retrieves the BER element corresponding to the **TicketProductTransactionData** block within a VDV ticket. This block contains product‑specific fields that follow the common transaction data section of the ticket.

---

## Overview

`productSpecificTransactionData()` computes the byte‑offset at which the product‑specific transaction data appears in the raw VDV ticket buffer, constructs a `BER::Element` at that location, and returns it if—and only if—it is both valid and matches the expected tag (`TagTicketProductTransactionData`). If the element is missing, malformed, or has an unexpected tag, an invalid (empty) `BER::Element` is returned.

---

## Parameters

This method takes **no** parameters.

---

## Returns

**Type:** `BER::Element`

- A valid `BER::Element` pointing to the **TicketProductTransactionData** sub‑structure if all of the following are true:
  1. The computed offset lies within the ticket buffer.
  2. The BER element at that offset passes validity checks.
  3. The element’s tag equals `TagTicketProductTransactionData`.
- An **invalid** (default‑constructed) `BER::Element` otherwise.

---

## Exceptions / Errors

- **No exceptions are thrown.**  
- Error conditions (missing data, wrong tag, out‑of‑bounds offset, malformed BER) are signaled by returning an invalid `BER::Element`.  
- Callers **must** check `elem.isValid()` before using the returned element.

---

## Examples

### Example 1: Checking for the Presence of Product-Specific Data

```cpp
#include "vdvticket.h"
#include "ber/element.h"
#include "tags.h"

VdvTicket ticket(rawBuffer, rawBufferSize);
BER::Element prodTxn = ticket.productSpecificTransactionData();

if (!prodTxn.isValid()) {
    std::cout << "No product‑specific transaction data present in this ticket.\n";
    return;
}

// At this point, prodTxn refers to a valid BER element of type TagTicketProductTransactionData.
std::cout << "Found ProductTransactionData block at offset "
          << prodTxn.offset() << " (length: " << prodTxn.length() << " bytes).\n";
```

### Example 2: Parsing a Custom Timestamp Field

Assume within the product‑specific transaction data block there is a tagged timestamp (`TagProductTxnTimestamp`) encoded as a `uint64_t`.

```cpp
#include "vdvticket.h"
#include "ber/element.h"
#include "tags.h"

VdvTicket ticket(rawBuffer, rawBufferSize);
BER::Element prodTxn = ticket.productSpecificTransactionData();

if (prodTxn.isValid()) {
    // Retrieve a nested BER element by tag
    if (BER::Element timeElem = prodTxn.findChild(TagProductTxnTimestamp); 
        timeElem.isValid()) 
    {
        // Interpret the content as a uint64_t timestamp
        const uint64_t* timestamp = timeElem.contentAt<uint64_t>();
        if (timestamp) {
            std::time_t txTime = static_cast<std::time_t>(*timestamp);
            std::cout << "Transaction timestamp: " 
                      << std::asctime(std::gmtime(&txTime));
        }
    }
}
```

### Example 3: Graceful Fallback When No Custom Flags Are Defined

```cpp
#include "vdvticket.h"
#include "ber/element.h"
#include "tags.h"

VdvTicket ticket(rawData, rawSize);
auto prodTxn = ticket.productSpecificTransactionData();
if (prodTxn.isValid()) {
    // Suppose there is an optional boolean flag TagProductTxnSpecialFlag
    if (auto flagPtr = prodTxn.contentAt<bool>(TagProductTxnSpecialFlag)) {
        std::cout << "Special flag is set.\n";
    }
    else {
        std::cout << "No special flag in product‑specific data.\n";
    }
}
```

---

## Notes

- **Offset calculation**  
  The function computes the start of the product‑specific section as:  
  ```cpp
  offset = sizeof(VdvTicketHeader)
         + productData().size()
         + sizeof(VdvTicketCommonTransactionData);
  ```
  Here, `productData()` returns the raw product data block (see **Dependency Documentation**), and its `.size()` contributes to the proper byte offset.
  
- **Dependency**  
  This method relies on the ticket’s internal raw buffer (`d->m_data`) and the helper `productData()` to locate the subsequent **common** transaction data block before advancing into the **product‑specific** data.

- **Lifetime and Ownership**  
  The returned `BER::Element` is a thin, non‑owning reference into the `VdvTicket`’s buffer. Do **not** use it after the ticket goes out of scope or is modified.

- **Thread Safety**  
  Calling this method on different `VdvTicket` instances is thread‑safe. However, concurrent modification of the same ticket is **not** supported.

- **Tag Consistency**  
  Always verify that `prodTxn.type() == TagTicketProductTransactionData` (or simply rely on `isValid()`) before interpreting the element’s contents. Requesting an unexpected nested tag or casting to the wrong C++ type will result in a null content pointer or undefined behavior.

# issueData

# VdvTicket::issueData

```cpp
const VdvTicketIssueData* VdvTicket::issueData() const;
```

---

## Overview

`issueData()` returns a pointer into the underlying VDV ticket buffer where the **IssueData** block is expected to reside. In a VDV ticket, the IssueData section (of type `VdvTicketIssueData`) immediately follows, in order:

1. The fixed‐length `VdvTicketHeader`  
2. The BER‑encoded **TicketProductData** block  
3. The fixed‑length `VdvTicketCommonTransactionData`  
4. The BER‑encoded **TicketProductTransactionData** block  

This method computes that offset and simply casts the raw bytes at that position to `const VdvTicketIssueData*`. No BER parsing or validation of the IssueData contents is performed here.

---

## Parameters

This method takes **no** parameters.

---

## Returns

**Type:** `const VdvTicketIssueData*`

- A non-null pointer to the `VdvTicketIssueData` struct, mapped directly into the ticket’s internal buffer at the computed offset.
- Returns `nullptr` if the ticket’s internal buffer is empty (`d->m_data.isEmpty()`).
  
> **Important:** This method does _not_ verify that the buffer is large enough to contain a full `VdvTicketIssueData` structure nor that the bytes there form a valid BER element/tag. Dereferencing the returned pointer when the underlying data is incomplete or malformed leads to undefined behavior.

---

## Exceptions / Errors

- **No exceptions are thrown.**
- The only “error” condition signaled by this function is an empty buffer, in which case it returns `nullptr`.
- All other error conditions (out‑of‑bounds access, invalid BER, missing IssueData block) are _not_ detected; callers must perform their own validation if needed.

---

## Examples

### Example 1: Simple Access to IssueData Fields

```cpp
#include <iostream>
#include "vdvticket.h"
#include "vdvticketissuedata.h"

void printIssueData(const VdvTicket& ticket) {
    if (const VdvTicketIssueData* issue = ticket.issueData()) {
        std::cout << "Issuer ID      : " << issue->issuerId       << "\n"
                  << "Issue Date     : " << issue->issueDate      << "\n"
                  << "Serial Number  : " << issue->serialNumber   << "\n";
    } else {
        std::cerr << "Ticket buffer is empty; no IssueData available.\n";
    }
}
```

### Example 2: Verifying BER Tag Before Casting

Use BER parsing to ensure that an IssueData element with the correct tag exists before calling `issueData()`:

```cpp
#include <iostream>
#include "vdvticket.h"
#include "ber/element.h"
#include "tags.h"
#include "vdvticketissuedata.h"

void safePrintIssueData(const VdvTicket& ticket) {
    // Locate the product-specific transaction data (see dependency docs)
    BER::Element prodTxn = ticket.productSpecificTransactionData();
    if (!prodTxn.isValid()) {
        std::cout << "No product-specific transaction data—cannot compute IssueData offset.\n";
        return;
    }

    // The IssueData element should immediately follow the prodTxn block
    std::size_t issueOffset = prodTxn.offset() + prodTxn.length();
    BER::Element issueElem = BER::Element::fromRaw(ticket.rawData(), issueOffset);

    if (!issueElem.isValid() || issueElem.type() != TagTicketIssueData) {
        std::cout << "IssueData BER element not found or has wrong tag.\n";
        return;
    }

    // Now it is safe (by offset) to cast into the IssueData struct
    const VdvTicketIssueData* issue = ticket.issueData();
    if (issue) {
        std::cout << "Issuer ID : " << issue->issuerId << "\n"
                  << "Issue Date: " << issue->issueDate << "\n";
    }
}
```

---

## Notes

- **Offset Calculation**  
  ```cpp
  offset = sizeof(VdvTicketHeader)
         + productData().size()
         + sizeof(VdvTicketCommonTransactionData)
         + productSpecificTransactionData().size();
  ```
  Here,  
  - `productData().size()` comes from the BER element returned by `VdvTicketPrivate::productData()`.  
  - `productSpecificTransactionData().size()` comes from `VdvTicket::productSpecificTransactionData()`.

- **Lifetime & Ownership**  
  The returned pointer is non‑owning and points into the ticket’s internal buffer (`d->m_data`). Do _not_ dereference after the `VdvTicket` object is destroyed or its buffer is modified.

- **Thread Safety**  
  Calling `issueData()` on distinct `VdvTicket` instances is thread‑safe. Concurrent modification of the same instance is **not** supported.

- **No Bounds Checking**  
  Aside from the empty‐buffer check, this method does _not_ guard against reading past the end of the buffer. It is the caller’s responsibility to confirm (e.g., via BER parsing or explicit size checks) that sufficient data exists.

---

## See Also

- **VdvTicketPrivate::productData** – Typed access to fields in the TicketProductData block.  
- **VdvTicket::productSpecificTransactionData** – Locates the BER element for the TicketProductTransactionData block.  
- **VdvTicketIssueData** – Definition of the IssueData structure.  
- **BER::Element** and **tags.h** for BER parsing and tag constants.

# trailer

# VdvTicket::trailer()

```cpp
const VdvTicketTrailer* VdvTicket::trailer() const noexcept;
```

---

## Overview

Retrieves a pointer to the `VdvTicketTrailer` structure that is appended to the end of a ticket’s internal data buffer (`QByteArray`). The trailer typically contains metadata (e.g., version information, flags, checksums) for the entire ticket payload.

---

## Parameters

This member function takes **no** parameters.

---

## Returns

- **Type:** `const VdvTicketTrailer*`
- **Description:**  
  - Returns a pointer to the `VdvTicketTrailer` within the internal buffer if the buffer is non-empty.  
  - Returns `nullptr` if the internal buffer is empty.

---

## Exceptions / Error Handling

- The method is marked `noexcept` and will **not** throw C++ exceptions.
- **Undefined Behavior Warning:**  
  If the internal buffer is non-empty but contains fewer than `sizeof(VdvTicketTrailer)` bytes, the computed offset becomes negative, leading to invalid pointer arithmetic and undefined behavior. Consumers **must** ensure the buffer’s length is at least `sizeof(VdvTicketTrailer)` before dereferencing the returned pointer.

---

## Examples

### Example 1: Basic trailer access

```cpp
// Assume rawData is a QByteArray containing a full VDV ticket (payload + trailer).
VdvTicket ticket = VdvTicket::fromByteArray(rawData);

// Attempt to retrieve the trailer
const VdvTicketTrailer* trailerPtr = ticket.trailer();
if (trailerPtr) {
    qDebug() << "Trailer Version:" << trailerPtr->version;
    qDebug() << "Trailer Flags:"   << trailerPtr->flags;
} else {
    qWarning() << "No trailer available (ticket data is empty).";
}
```

### Example 2: Validating buffer size before use

```cpp
VdvTicket ticket = loadTicketFromFile("ticket.vdv");
QByteArray buffer = ticket.rawData();

int dataSize    = buffer.size();
int trailerSize = static_cast<int>(sizeof(VdvTicketTrailer));

if (dataSize >= trailerSize) {
    const VdvTicketTrailer* trailerPtr = ticket.trailer();
    // Safe to read fields from trailerPtr
    quint32 storedChecksum  = trailerPtr->checksum;
    QByteArray payloadBytes = buffer.left(dataSize - trailerSize);
    quint32 actualChecksum  = computeChecksum(payloadBytes);
    if (actualChecksum != storedChecksum) {
        qWarning() << "Checksum mismatch in ticket trailer!";
    }
} else {
    qWarning() << "Buffer too small for a valid VdvTicketTrailer.";
}
```

---

## Notes

- **Implementation Detail:**  
  Internally, the function does:
  ```cpp
  const auto offset = d->m_data.size() - static_cast<int>(sizeof(VdvTicketTrailer));
  return d->m_data.isEmpty()
         ? nullptr
         : reinterpret_cast<const VdvTicketTrailer*>(d->m_data.constData() + offset);
  ```
- **Empty‐Buffer Check Only:**  
  It only checks if the buffer is empty (`isEmpty()`); it does _not_ verify that the buffer length is ≥ `sizeof(VdvTicketTrailer)`. Failing to do your own length check may lead to undefined behavior.
- **Lifetime:**  
  The returned pointer is valid as long as the `VdvTicket` instance (and its internal buffer) remains unchanged. Do **not** delete or free the pointer.
- **Alignment & Safety:**  
  Since `reinterpret_cast` is used, ensure that any architecture‐specific alignment requirements are met when embedding a `VdvTicketTrailer` in the byte array.

# rawData

# `rawData()`

```cpp
QByteArray VdvTicket::rawData() const
```

---

## Overview

Retrieves the raw binary payload of a VDV ticket object. Internally, a VdvTicket may parse, validate or manipulate ticket contents (e.g. fields, signatures, metadata). Calling `rawData()` returns the exact byte sequence that was originally provided (or last set) to this object, preserving the original encoding and structure.

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| —         | —    | No parameters. |

---

## Returns

| Return Type   | Description                                                                           |
|:-------------:|:-------------------------------------------------------------------------------------:|
| `QByteArray`  | A copy of the internal raw ticket data buffer (`m_rawData`). If no data has been set, returns an empty `QByteArray`. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions.

- **Error Conditions**:  
  - If no raw data was ever assigned to the `VdvTicket` instance, it simply returns an empty `QByteArray`.  
  - Because `QByteArray` implements copy-on-write semantics, returning by value is efficient and does not incur unnecessary deep copies unless you modify the returned buffer.

---

## Examples

### Example 1: Debug-printing the ticket as hex

```cpp
#include <QDebug>
#include "VdvTicket.h"

void debugPrintTicketHex(const VdvTicket& ticket)
{
    QByteArray raw = ticket.rawData();
    if (raw.isEmpty()) {
        qWarning() << "Ticket contains no raw data.";
        return;
    }
    qDebug() << "Ticket (hex):" << raw.toHex(' ').toUpper();
}
```

### Example 2: Saving the raw ticket to a file

```cpp
#include <QFile>
#include "VdvTicket.h"

bool saveTicketToFile(const VdvTicket& ticket, const QString& filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::WriteOnly)) {
        qWarning() << "Failed to open file for writing:" << filePath;
        return false;
    }

    QByteArray raw = ticket.rawData();
    if (file.write(raw) != raw.size()) {
        qWarning() << "Failed to write entire ticket data to file.";
        return false;
    }

    file.close();
    return true;
}
```

### Example 3: Sending raw ticket over a QTcpSocket

```cpp
#include <QTcpSocket>
#include "VdvTicket.h"

void sendTicket(QTcpSocket* socket, const VdvTicket& ticket)
{
    QByteArray raw = ticket.rawData();
    if (raw.isEmpty()) {
        qWarning() << "No ticket data to send.";
        return;
    }

    // Prepend length (optional) for protocol framing
    QByteArray frame;
    qint32 length = raw.size();
    QDataStream stream(&frame, QIODevice::WriteOnly);
    stream << length;
    frame.append(raw);

    socket->write(frame);
    socket->flush();
}
```

---

## Notes

- **Pimpl Idiom**  
  The implementation uses a private data pointer (`d->m_rawData`) as part of a Pimpl (pointer-to-implementation) pattern. The getter simply returns that member.

- **Copy-on-Write Efficiency**  
  Qt’s `QByteArray` employs copy-on-write semantics. Even though `rawData()` returns by value, it does not perform a deep copy unless you modify the returned buffer, making this call light and performant.

- **Immutability Contract**  
  Since the method is marked `const`, callers can rely on the fact that invoking `rawData()` does not alter the internal state of the `VdvTicket`.

- **Empty Data Handling**  
  Always check for an empty `QByteArray` if the presence of raw ticket data is crucial to downstream logic (e.g., parsing, transmission).

---

*End of `rawData()` documentation.*

# productElement

```markdown
# `BER::Element::productElement`

```cpp
BER::Element BER::Element::productElement(uint32_t type) const;
```

---

## Overview

Constructs a new BER **constructed** element whose tag is specified by `type` and whose content is the serialized bytes of the current (`*this`) element. In ASN.1/BER terms, this is akin to wrapping a primitive or already‐constructed element inside another constructed container (a “product” type, e.g. SEQUENCE, SET, or an EXPLICIT/IMPLICIT context‐specific tag).

Use this method when you need to nest one BER element inside another without re‑encoding the inner value manually.

---

## Parameters

| Name   | Type       | Description                                                                                                                                        |
| ------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type` | `uint32_t` | A BER tag identifier for the new constructed element.  This 32‑bit value **must** encode: <br> • The tag class (UNIVERSAL, APPLICATION, CONTEXT‑SPECIFIC, PRIVATE)<br> • The Constructed bit (indicating a constructed/compound element)<br> • The tag number (in the lower bits) |

> **Note:** `type` must designate a **constructed** tag. If the Constructed bit is not set or the tag value is invalid, an exception will be thrown.

---

## Returns

`BER::Element`  
A new BER element whose tag is `type` and whose contents are the raw/encoded bytes of `*this`. The original element is not modified.

---

## Exceptions / Errors

- **`BER::TagError`** (or a generic `BER::Exception`)  
  Thrown if `type` does not represent a valid constructed tag (e.g. Constructed bit missing or tag number out of range).
- **`BER::EncodingError`**  
  Thrown if the library fails to retrieve or copy the internal encoded bytes of the current element.
- **`std::bad_alloc`**  
  Thrown on memory‐allocation failure during the construction of the new element.

---

## Examples

### Example 1: Wrapping a Primitive Integer in a Context‑Specific Tag

```cpp
#include <ber/element.h>

// Create a primitive INTEGER element with value 42
BER::Element intElem = BER::Element::makeInteger(42);

// Define a context-specific, constructed tag [3]
//    CLASS   = CONTEXT_SPECIFIC (0x80)
//    CONSTRUCTED = 0x20
//    TAG NUMBER  = 3
constexpr uint32_t ctx3_constructed = BER::TagClass::ContextSpecific
                                    | BER::TagForm::Constructed
                                    | 3;

// Wrap the integer inside [3] EXPLICIT
BER::Element wrapped = intElem.productElement(ctx3_constructed);

// Now `wrapped` encodes: 
//    Tag = [3] EXPLICIT, Length = <inner-length>, Value = DER(intElem)
```

### Example 2: Nesting Multiple Explicit Tags

```cpp
#include <ber/element.h>

// Base element: a BOOLEAN true
BER::Element boolElem = BER::Element::makeBoolean(true);

// First explicit tag: [1]
constexpr uint32_t explicit1 = BER::TagClass::ContextSpecific
                             | BER::TagForm::Constructed
                             | 1;

// Second explicit tag: [2]
constexpr uint32_t explicit2 = BER::TagClass::ContextSpecific
                             | BER::TagForm::Constructed
                             | 2;

// Wrap the boolean in two layers of EXPLICIT tags:
//   [2] { [1] { BOOLEAN true } }
BER::Element level1 = boolElem.productElement(explicit1);
BER::Element level2 = level1.productElement(explicit2);

// `level2` is now a double‐nested constructed element.
```

---

## Notes

- **Const‑correctness**: This method is `const`; it does not alter the original element’s contents or tag.
- **Shallow copy of bytes**: Internally, the raw/encoded byte buffer of the current element is reused (copied-on-write) rather than re‐serializing the ASN.1 value from scratch.
- **Efficiency**: Complexity is _O(n)_ in the size of the inner encoding (to copy the byte buffer). For large payloads, consider static factory helpers (e.g. `BER::Element::sequence` or `BER::Element::set`) when aggregating multiple elements.
- **Validation**: Ensure the Constructed bit is set in `type`. If you need a primitive tag, use one of the primitive factory methods instead (e.g. `makeInteger()`, `makeOctetString()`, etc.).
- **Alternatives**:
  - To build a full SEQUENCE or SET from multiple elements, you can also use:
    ```cpp
    BER::Element seq = BER::Element::makeSequence({ elem1, elem2, elem3 });
    ```
  - Or use `append()` on a product element to add children.

---

*Document generated on* — *{{DATE}}*  
```