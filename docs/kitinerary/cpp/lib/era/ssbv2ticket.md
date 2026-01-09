# SSBv2Ticket

```markdown
# `SSBv2Ticket` – Default Constructor

```cpp
SSBv2Ticket::SSBv2Ticket() = default;
```

## Overview
The default constructor for the `SSBv2Ticket` class.  
It initializes a brand‑new ticket object using the compiler‑provided default behavior, ensuring all member variables are value‑initialized (or initialized via in‑class defaults).

---

## Parameters
This constructor takes **no** parameters.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

---

## Returns
Constructors do not return values in C++.  
Upon invocation, this function produces a fully constructed `SSBv2Ticket` object.

---

## Exceptions / Error Handling
This constructor is defaulted and does **not** throw exceptions:
```cpp
SSBv2Ticket() noexcept = default;
```
Any exception guarantees or `noexcept` specifications depend entirely on the default‑initialization state of its member variables.

---

## Examples

### Example 1 – Basic Instantiation
Create an empty ticket and then assign fields manually:
```cpp
#include "SSBv2Ticket.hpp"

int main() {
    // Construct a new, default-initialized ticket
    SSBv2Ticket ticket;

    // Populate fields (example setters; assume they exist)
    ticket.setIssuer("AuthServerV2");
    ticket.setSubject("user@example.com");
    ticket.setExpiration( std::chrono::system_clock::now() + std::chrono::hours(1) );

    // Use the ticket in your authentication flow
    issueTicketToClient(ticket);
    return 0;
}
```

### Example 2 – Using with Factory/Builder
Combine the default constructor with a builder or factory pattern:
```cpp
#include "SSBv2TicketFactory.hpp"

void authenticateUser(const std::string& username) {
    // Step 1: Create a fresh ticket
    SSBv2Ticket ticket;

    // Step 2: Let the factory configure all defaults and cryptographic fields
    SSBv2TicketFactory::configureDefault(ticket);

    // Step 3: Finalize and retrieve the serialized token
    std::string token = ticket.serialize();
    sendTokenToClient(token);
}
```

---

## Notes
- **Compiler‑generated**: By using `= default`, you delegate construction logic to the compiler, which performs value‑initialization on built‑in types and calls default constructors on members.
- **Maintenance**: If member variables gain in‑class initializers (e.g., `int version_ = 2;`), the default constructor will honor those.
- **Performance**: A defaulted constructor incurs zero user‑code overhead; it can be inlined and optimized away entirely when not needed.
- **Exception Safety**: No user‑written code runs here, so exception behavior is determined solely by the constructors of contained members.
- **Extensibility**: If you later add non‑trivial members that require custom setup, you can replace the `= default` with an explicit constructor without changing external call sites.

---

*End of documentation for the default constructor of `SSBv2Ticket`.*
```

# SSBv2Ticket

```markdown
# `SSBv2Ticket::SSBv2Ticket(const QByteArray &data)`

## Overview
Constructs an `SSBv2Ticket` object from a raw byte buffer, but only if the input “looks like” a legitimate SSB version 2 ticket. The constructor first runs a quick heuristic (`maybeSSB`) to confirm the data probably corresponds to an SSB ticket. It then performs additional sanity checks—specifically, it rejects tickets claiming more than 99 adult or 99 child passengers, which are considered malformed in practice. If any check fails, the internal ticket data is cleared and a warning is emitted.

This design ensures that only data that closely resembles a valid ticket is retained, preventing later parsing logic from operating on garbage.

## Parameters

| Name    | Type                   | Description |
|---------|------------------------|-------------|
| `data`  | `const QByteArray &`   | Raw or Base64-decoded bytes that purport to represent an SSBv2 ticket. This typically originates from disk, network, or user input. |

## Returns
This is a constructor—it does not return a value. Instead, it initializes the `SSBv2Ticket` instance. If the provided data fails validation, the ticket’s internal state is left empty (via `m_data.clear()`), and a warning is logged.

## Exceptions / Errors

- **Warnings**:  
  If validation fails (either the `maybeSSB` heuristic rejects the data or the passenger counts exceed 99), the constructor clears `m_data` and emits a `qWarning()` message:  
  ```cpp
  qWarning() << "Trying to construct an SSB ticket from invalid data!";
  ```

- **No C++ exceptions** are thrown; all failure modes are handled silently (aside from the warning) by leaving the object empty.

## Examples

### Example 1: Constructing From Valid Ticket Data

```cpp
QByteArray rawTicket = loadTicketFromDisk(); // Assume this returns a valid SSBv2 payload

SSBv2Ticket ticket(rawTicket);
if (!ticket.isEmpty()) {
    // Safe to proceed with parsing and validation
} else {
    qWarning() << "Ticket rejected during construction.";
}
```

### Example 2: Ignoring Invalid Ticket Data

```cpp
QByteArray corruptedData = ...; // Garbage or tampered ticket

SSBv2Ticket ticket(corruptedData);
if (ticket.isEmpty()) {
    qDebug() << "Constructor correctly identified malformed ticket.";
}
```

## Notes

- **Dependency on `maybeSSB`**:  
  Validation begins with a call to `maybeSSB(data)`. This helper inspects the byte stream to see if it matches any supported SSB version (v1/v2/v3) or a Base64-encoded version thereof. Only if that heuristic passes does the constructor retain the input for further use.

- **Passenger Count Sanity Check**:  
  Even after `maybeSSB` approves the data, the constructor enforces that both `numberOfAdultPassengers()` and `numberOfChildPassengers()` are ≤ 99. This guards against malformed deviations (e.g., tickets claiming hundreds of passengers) and reflects real-world constraints.

- **Invalid Data Handling**:  
  When validation fails, the constructor clears `m_data`. Subsequent operations should treat the ticket as empty/invalid and avoid parsing or using it unless `m_data` becomes populated again through some other mechanism.

- **Logging**:  
  A warning is emitted whenever invalid data is encountered. This helps diagnose malformed input during development or in production logs.

- **Non-destructive Failure**:  
  Instead of throwing exceptions, the constructor allows the caller to detect invalid tickets by checking whether the resulting `SSBv2Ticket` object is empty, enabling graceful recovery in calling code.
```

# isValid

```markdown
# SSBv2Ticket::isValid

```cpp
bool SSBv2Ticket::isValid() const;
```

---

## Overview

`SSBv2Ticket::isValid` is a simple utility method that performs a preliminary check to determine whether the ticket object currently holds any data. Under the hood, it inspects the internal data buffer (`m_data`) and reports whether it is non‑empty. This method does **not** perform in-depth cryptographic or schema validation; it simply tells you if any raw ticket bytes have been loaded or assigned.

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| _None_    | —    | —           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `bool`      | Returns `true` if the internal ticket data buffer is **not** empty (i.e. there is at least some raw data present). Returns `false` if the buffer is empty. |

---

## Exceptions/Errors

This method does **not** throw exceptions. It is a `const` member function and performs an O(1) check on the internal data container.  

---

## Examples

### Example 1: Basic emptiness check

```cpp
#include "SSBv2Ticket.h"
#include <iostream>

int main() {
    SSBv2Ticket ticket;  // freshly constructed, m_data is empty

    if (!ticket.isValid()) {
        std::cout << "Ticket is empty or not loaded.\n";
    }

    // Suppose loadFromRawData is a method that fills m_data internally
    std::vector<uint8_t> raw = {/* ... some bytes ... */};
    ticket.loadFromRawData(raw);

    if (ticket.isValid()) {
        std::cout << "Ticket has data and is ready for further validation.\n";
    }
    return 0;
}
```

### Example 2: Guarding downstream processing

```cpp
#include "SSBv2Ticket.h"
#include <stdexcept>

void processTicket(const SSBv2Ticket& ticket) {
    // Early exit if ticket is empty — avoids unnecessary work
    if (!ticket.isValid()) {
        throw std::runtime_error("Cannot process an empty SSBv2 ticket.");
    }

    // Proceed with deeper checks, e.g. signature verification, timestamp validation, etc.
    ticket.verifySignature();
    ticket.checkExpiry();
    // ...
}

int main() {
    SSBv2Ticket ticket = SSBv2Ticket::fromFile("user_ticket.ssb2");
    try {
        processTicket(ticket);
        // further business logic...
    } catch (const std::exception& ex) {
        std::cerr << "Ticket processing failed: " << ex.what() << "\n";
    }
}
```

---

## Notes

- **Implementation detail**: Internally, `m_data` is assumed to be a container (e.g. `QByteArray`, `std::vector<uint8_t>`, etc.) that provides an `isEmpty()` or equivalent. The method simply returns the negation of that check:  
  ```cpp
  bool SSBv2Ticket::isValid() const {
      return !m_data.isEmpty();
  }
  ```
- **Complexity**: O(1) — the emptiness check does not iterate over the data.
- **Non‐throwing**: Because it only queries the container’s size or empty‐state, it is guaranteed not to fail or throw.
- **Scope**: This is only a *presence* check; it does **not** imply the ticket is cryptographically valid or properly formed. After `isValid()` returns `true`, further validation steps (signature checks, timestamp and permissions validation, schema compliance) should be performed before trusting the ticket.
```

# maybeSSB

# `maybeSSB` Method Documentation

---

## Overview

The `maybeSSB` method provides a lightweight, preliminary check to determine whether a given byte array **could** represent a valid SSBv2 (Secure Session Buffer v2) ticket. It does **not** fully parse or validate the contents of the ticket—rather, it quickly verifies:

1. The data length falls within the expected SSBv2 ticket size range.
2. The high‐nibble (4 most significant bits) of the first byte matches the defined SSBv2 version constant.

Use this method as an early‐exit filter in workflows that handle or dispatch SSBv2 tickets to more expensive parsing/validation logic.

---

## Declaration

```cpp
bool SSBv2Ticket::maybeSSB(const QByteArray& data);
```

---

## Parameters

| Name   | Type                   | Description                                                                 |
|--------|------------------------|-----------------------------------------------------------------------------|
| `data` | `const QByteArray&`    | Raw byte sequence that may represent an SSBv2 ticket.                       |

---

## Return Value

| Type    | Description                                                                                              |
|---------|----------------------------------------------------------------------------------------------------------|
| `bool`  | - `true` if `data` length is within the defined SSBv2 ticket size range **and** the version nibble matches.<br>- `false` otherwise. |

---

## Exceptions / Errors

This function is guaranteed **not** to throw C++ exceptions. It returns `false` on any of the following conditions:

- `data.size()` is less than `SSBV2_DATA_SIZE_MIN`
- `data.size()` is greater than `SSBV2_DATA_SIZE_MAX`
- The version nibble extracted from the first byte does not equal `SSBV2_VERSION`

---

## Usage Examples

Below are two practical examples demonstrating how to invoke `maybeSSB` in different contexts.

### Example 1: Basic Usage in a Ticket Loader

```cpp
#include <QByteArray>
#include "SSBv2Ticket.h"

void loadTicket(const QByteArray& blob) {
    if (!SSBv2Ticket::maybeSSB(blob)) {
        qWarning() << "Not a valid SSBv2 ticket (quick check failed).";
        return;
    }

    // At this point, you can safely hand `blob` off to a full SSBv2 parser.
    SSBv2Ticket ticket;
    if (ticket.parse(blob)) {
        qDebug() << "Successfully parsed SSBv2 ticket.";
    } else {
        qWarning() << "Failed to parse SSBv2 ticket.";
    }
}
```

### Example 2: Filtering a List of Raw Blobs

```cpp
#include <QList>
#include <QByteArray>
#include "SSBv2Ticket.h"

QList<QByteArray> filterSSBv2Tickets(const QList<QByteArray>& candidates) {
    QList<QByteArray> validTickets;
    validTickets.reserve(candidates.size());

    for (const auto& blob : candidates) {
        if (SSBv2Ticket::maybeSSB(blob)) {
            validTickets.append(blob);
        }
    }
    return validTickets;
}

// Usage
// QList<QByteArray> allBlobs = ...;
// auto ssb2Blobs = filterSSBv2Tickets(allBlobs);
// qDebug() << "Found" << ssb2Blobs.size() << "potential SSBv2 tickets";
```

---

## Notes

- **Size Constants**  
  The method relies on two compile‐time constants to enforce ticket size boundaries:
  ```cpp
  extern const int SSBV2_DATA_SIZE_MIN;  // Minimum valid SSBv2 ticket size in bytes
  extern const int SSBV2_DATA_SIZE_MAX;  // Maximum valid SSBv2 ticket size in bytes
  ```
- **Version Extraction**  
  The version is encoded in the upper nibble (bits 4–7) of the first byte:
  ```cpp
  // Shift out the lower 4 bits, compare against the expected version
  bool versionOk = (data.at(0) >> 4) == SSBV2_VERSION;
  ```
  where `SSBV2_VERSION` is the predefined version number for SSBv2 tickets.
- **Quick Filter Only**  
  This routine does **not**:
  - Validate the full structure or cryptographic signatures.
  - Check payload integrity or metadata fields.
  - Parse nested TLV (Type-Length-Value) sequences.

Use `maybeSSB` strictly as a fast‐path check before deeper, more expensive ticket processing.

# firstDayOfValidity

# `firstDayOfValidity`

```cpp
QDate SSBv2Ticket::firstDayOfValidity(const QDateTime &contextDate) const
```

## Overview

`firstDayOfValidity` computes the calendar date on which this ticket first becomes valid. Internally, it performs a validity check on the ticket; if the ticket is invalid, it returns an invalid `QDate`. Otherwise, it retrieves the ticket’s “first‐day” offset (via `firstDayOfValidityDay()`) and converts that day‐number into an actual `QDate` using the provided `contextDate` as the reference epoch.

---

## Parameters

| Name          | Type               | Description                                                                                     |
|:-------------:|:------------------:|:------------------------------------------------------------------------------------------------|
| `contextDate` | `const QDateTime &`| A reference date/time used as the epoch when converting the numeric day offset into a `QDate`. |

---

## Returns

| Return Type | Description                                                                                                  |
|:-----------:|:-------------------------------------------------------------------------------------------------------------|
| `QDate`     | The computed first valid date for the ticket. If the ticket is not valid (`isValid()` returns `false`), an invalid `QDate` (default‐constructed) is returned. |

---

## Exceptions / Errors

This function does **not** explicitly throw any exceptions. However, any exceptions thrown by the following calls will propagate to the caller:

- `SSBv2Ticket::isValid()`  
- `SSBv2Ticket::firstDayOfValidityDay()`  
- `dayNumberToDate(...)`

---

## Examples

### Example 1: Retrieving a valid start date

```cpp
#include <QDateTime>
#include <QDebug>

// Assume 'ticket' is a properly initialized, valid SSBv2Ticket
SSBv2Ticket ticket = /* ... */;
QDateTime now = QDateTime::currentDateTime();

// Compute and display the first valid date
QDate start = ticket.firstDayOfValidity(now);
if (start.isValid()) {
    qDebug() << "Ticket is valid from:" << start.toString(Qt::ISODate);
} else {
    qWarning() << "Failed to compute start date; ticket is invalid.";
}
```

### Example 2: Handling an invalid ticket

```cpp
#include <QDateTime>
#include <QDebug>

// Create or obtain an invalid ticket instance
SSBv2Ticket invalidTicket; // default‐constructed or explicitly invalidated

// Attempt to get the first valid day
QDate invalidStart = invalidTicket.firstDayOfValidity(QDateTime::currentDateTime());
if (!invalidStart.isValid()) {
    qDebug() << "No validity period: the ticket is invalid.";
}
```

---

## Notes

- **Validity Check**: The function guards itself with `isValid()`. A ticket deemed invalid will short‐circuit the algorithm and yield an invalid `QDate`.
- **Day‐Number Conversion**: The conversion pipeline is:
  1. `firstDayOfValidityDay()` ⇒ numeric day offset  
  2. `dayNumberToDate(dayOffset, contextDate)` ⇒ calendar date
- **Invalid `QDate`**: Returning `{}` (default‐constructed) produces an invalid `QDate`. Use `QDate::isValid()` to test for this case.
- **Thread Safety**: Thread safety depends on the implementations of `isValid()`, `firstDayOfValidityDay()`, and `dayNumberToDate()`. If those are thread‐safe for const access, so is this method.
- **Performance**: Very lightweight—only a validity check and a simple arithmetic/date‐conversion routine.

# lastDayOfValidity

## Overview
`lastDayOfValidity` determines the last valid calendar day for an `SSBv2Ticket`, relative to a given context date. It first verifies that the ticket object represents a valid ticket, and if so, converts the internally stored “day number” representation of the final validity day into a concrete `QDate`, using the provided `contextDate` as the reference point. If the ticket is invalid, the function returns an invalid/empty `QDate`.

## Parameters

| Name | Type | Description |
|---|---|---|
| `contextDate` | `const QDateTime &` | A reference `QDateTime` used as the reference/start for converting the stored day number into an actual calendar date. This allows the function to compute the real-world date associated with the ticket’s last day of validity. |

## Returns
| Return Type | Description |
|---|---|
| `QDate` | The calendar date corresponding to the ticket’s last day of validity, as derived from the ticket’s internal day-number representation and `contextDate`. If the ticket is invalid (`isValid()` returns `false`), an invalid/empty `QDate` is returned. |

## Exceptions / Errors
This function does not throw exceptions by itself. However, any exceptions thrown by `isValid()` or `dayNumberToDate()` (e.g., due to corrupted internal state or invalid conversions) will propagate to the caller.

## Examples

### Example 1: Checking the validity end date of a ticket before displaying it
```cpp
QDateTime now = QDateTime::currentDateTime();
SSBv2Ticket ticket = SSBv2Ticket::fromPayload(payload);

QDate lastValidDate = ticket.lastDayOfValidity(now);
if (lastValidDate.isValid()) {
    qDebug() << "Ticket is valid until" << lastValidDate.toString(Qt::ISODate);
} else {
    qDebug() << "Ticket is not valid.";
}
```

### Example 2: Expiry-based filtering of tickets
```cpp
QDateTime referenceDate = QDateTime::currentDateTime();
std::vector<SSBv2Ticket> allTickets = loadTickets();

auto stillValidTickets = std::ranges::filter_view(
    allTickets,
    [&](const SSBv2Ticket &ticket) {
        QDate lastDay = ticket.lastDayOfValidity(referenceDate);
        return lastDay.isValid() && lastDay >= referenceDate.date();
    }
);

for (const auto &ticket : stillValidTickets) {
    qInfo() << "Ticket valid through" << ticket.lastDayOfValidity(referenceDate);
}
```

## Notes
- The function relies on the helper `isValid()` to confirm that the ticket contains a meaningful identifier/metadata; if not, it avoids further processing and returns an invalid `QDate`.
- `dayNumberToDate()` performs the actual conversion from the stored day number to a `QDate`, using `contextDate` as the reference point. Any logic tied to calendar shifts (e.g., epoch-based offsets) is encapsulated there.
- Returning an empty `QDate` for invalid tickets allows the caller to easily detect invalid objects via `QDate::isValid()`.
- Because the function is `const`, it does not modify the ticket object, making it safe to call on const references.
- There is no explicit caching or memoization; each call re-evaluates `isValid()` and recomputes the date from the day number.

# rawData

```markdown
# `SSBv2Ticket::rawData()`

## Overview
The `rawData()` method is a simple accessor that returns the internal raw ticket payload stored in an `SSBv2Ticket` instance. This payload typically consists of the serialized binary data representing the version‑2 SSB (Secure Streaming Bundle) ticket. Use this method when you need to inspect, transmit, store, or further process the underlying ticket bytes.

---

## Declaration
```cpp
QByteArray SSBv2Ticket::rawData() const;
```

---

## Parameters
This method does **not** take any parameters.

| Parameter | Type      | Description                          |
|-----------|-----------|--------------------------------------|
| *(none)*  | —         | —                                    |

---

## Returns
| Return Type | Description                                                         |
|-------------|---------------------------------------------------------------------|
| `QByteArray`| A copy of the internal raw ticket data stored in this `SSBv2Ticket`.|

---

## Exceptions / Errors
This function will not throw exceptions under normal circumstances. It simply returns a copy of the internal `QByteArray`. Any errors related to manipulating or interpreting the returned data must be handled by the caller.

---

## Usage Examples

### Example 1: Writing the ticket data to a file
```cpp
#include <QFile>
#include "SSBv2Ticket.h"

void saveTicketToFile(const SSBv2Ticket& ticket, const QString& path) {
    QFile file(path);
    if (!file.open(QIODevice::WriteOnly)) {
        qWarning() << "Failed to open file for writing:" << path;
        return;
    }

    QByteArray data = ticket.rawData();
    qint64 written = file.write(data);
    if (written != data.size()) {
        qWarning() << "Failed to write all ticket bytes!";
    } else {
        qDebug() << "Ticket successfully saved to" << path;
    }
    file.close();
}
```

### Example 2: Sending the raw ticket over a QTcpSocket
```cpp
#include <QTcpSocket>
#include "SSBv2Ticket.h"

void sendTicketOverSocket(const SSBv2Ticket& ticket, QTcpSocket* socket) {
    if (!socket->isOpen()) {
        qWarning() << "Socket is not open. Cannot send ticket.";
        return;
    }

    QByteArray payload = ticket.rawData();
    // Prepend a 4‑byte length header for framing
    QByteArray packet;
    QDataStream stream(&packet, QIODevice::WriteOnly);
    stream.setByteOrder(QDataStream::BigEndian);
    stream << static_cast<quint32>(payload.size());
    packet.append(payload);

    socket->write(packet);
    socket->flush();
    qDebug() << "Sent" << payload.size() << "bytes of ticket data.";
}
```

---

## Notes
- **Immutability**: Because `rawData()` is a `const` method, it will not modify the `SSBv2Ticket` instance.
- **Copy Semantics**: This method returns a _copy_ of the internal `QByteArray`. If you need to avoid copying for performance reasons, consider refactoring to expose a `const QByteArray&` or use other zero‑copy mechanisms in Qt.
- **Binary Data**: The returned `QByteArray` may contain null bytes (`'\0'`) and unprintable characters. Always treat it as opaque binary data when performing string-based operations.
- **Thread Safety**: If multiple threads may read or write the same `SSBv2Ticket` object, ensure you guard access to prevent data races. The method itself does not perform locking.

---
```