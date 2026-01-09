# SSBv3Ticket

# SSBv3Ticket Default Constructor Documentation

---

## Overview

The `SSBv3Ticket` default constructor initializes a new ticket object with its member variables set to their default values. This constructor is trivial and performs no special logic beyond default-initialization of built‑in and user‑defined types.

---

## Syntax

```cpp
SSBv3Ticket::SSBv3Ticket() = default;
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| *None*    | —    | —           |

---

## Returns

Constructors do not have a return type. After invocation, an instance of `SSBv3Ticket` is created and ready for use.

---

## Exceptions / Errors

This defaulted constructor is guaranteed **not** to throw any exceptions. It provides the strong exception-safety guarantee (i.e., it is `noexcept`-equivalent if all members’ default constructors are themselves non‑throwing).

---

## Examples

Below are a few practical examples showing how to create and use an `SSBv3Ticket` object via its default constructor.

### Example 1: Simple Default Construction

```cpp
#include "SSBv3Ticket.hpp"

int main() {
    // Create a new SSBv3Ticket using the default constructor
    SSBv3Ticket ticket;

    // At this point, ticket’s members hold their default‐initialized values.
    // You can now populate or manipulate `ticket` as needed.
    ticket.setUserId(12345);
    ticket.setExpiryTime(std::chrono::system_clock::now() + std::chrono::hours(1));

    // ... further processing ...
    return 0;
}
```

### Example 2: Aggregate/Brace Initialization

```cpp
#include <vector>
#include "SSBv3Ticket.hpp"

// Function that accepts an SSBv3Ticket by value
void ProcessTicket(SSBv3Ticket tckt);

int main() {
    // Equivalent to default construction (braced-init-list)
    SSBv3Ticket ticket{};

    // Immediately pass the freshly-constructed ticket to a processor
    ProcessTicket(ticket);

    // Or construct and pass in one expression
    ProcessTicket(SSBv3Ticket{});

    return 0;
}
```

---

## Notes

- **Triviality**: Because this constructor is declared `= default;`, if all data members of `SSBv3Ticket` are themselves trivially default-constructible, the entire `SSBv3Ticket` type will be a *trivial* type. This enables certain optimizations (e.g., zero‑initialization in static storage, fast copying, etc.).
- **No Side‑Effects**: There is no runtime logic (no logging, no allocation) performed during default construction beyond the compiler‑provided initialization of members.
- **Consistency**: Use default construction when you need a clean slate ticket that you will configure (set IDs, timestamps, permissions, etc.) before use.
- **Forward Compatibility**: If new members are added to `SSBv3Ticket`, they will automatically be default-initialized in the same manner, making maintenance easier.  

---

*End of documentation for `SSBv3Ticket::SSBv3Ticket()`*

# SSBv3Ticket

## Overview
`SSBv3Ticket::SSBv3Ticket` is a defensive constructor that initializes an `SSBv3Ticket` instance only when the supplied byte buffer **looks like** a valid Secure Static Binding (SSB) version 3 ticket. It delegates the format heuristics to `maybeSSB`, which performs light-weight detection across all supported SSB versions (v1–v3) and even handles Base64-encoded payloads. If the input fails those checks, the constructor refuses to store the invalid data and logs a warning instead of constructing an unusable ticket.

## Parameters

| Name   | Type                 | Description |
|--------|----------------------|-------------|
| `data` | `const QByteArray &` | The raw or Base64-encoded byte sequence intended to represent an SSB ticket. Typically sourced from disk, network, or user input; it must pass the `maybeSSB` heuristic to be accepted. |

## Returns
This is a constructor and therefore does not return a value. After the call:
- `m_data` contains the provided bytes if `maybeSSB(data)` returned `true`.
- Otherwise, `m_data` remains empty (or unchanged if default-initialized before the constructor runs), and a warning is emitted.

## Exceptions / Errors
- No exceptions are thrown.
- Invalid input results in a diagnostic warning (via `qWarning() << "Trying to construct an SSB ticket from invalid data!";`).
- The constructor simply refuses to copy the data when `maybeSSB` reports that the buffer doesn’t resemble an SSB ticket.

## Examples

### Example 1: Constructing from a Raw SSBv3 Ticket
```cpp
QByteArray rawTicket = loadRawSSBv3Ticket();
SSBv3Ticket ticket(rawTicket);
if (!ticket.isValid()) {
    qWarning() << "Raw data failed SSBv3 preliminary detection.";
}
```
> Here, `SSBv3Ticket` will accept the raw bytes only if `maybeSSB(rawTicket)` returns `true`. Otherwise, a warning is logged and the internal storage remains uninitialized.

### Example 2: Guarding Against Invalid Inputs
```cpp
QByteArray junk = "Not an SSB ticket";
SSBv3Ticket ticket(junk);
// Warning is emitted, and the ticket is effectively empty.
```
> This demonstrates defensive behavior—invalid buffers are rejected without crashing the program.

## Notes
- The constructor relies on `SSBTicketReader::maybeSSB` to detect whether the provided data matches any supported SSB ticket format (raw or Base64-encoded) before committing it to `m_data`.
- Because `maybeSSB` is a lightweight feature detector, this constructor should be followed by deeper parsing and cryptographic validation if the ticket will be used for security decisions.
- The warning emitted on invalid input serves as a diagnostic aid but does not interrupt normal execution; callers should still verify whether the ticket carries valid data after construction.

# isValid

# `SSBv3Ticket::isValid`

## Overview
Determines whether the current `SSBv3Ticket` instance represents a valid (non‐empty) ticket. Under the hood, it checks if the internal ticket data buffer is empty. If there is at least one byte of data stored, the ticket is considered valid.

---

## Declaration
```cpp
bool SSBv3Ticket::isValid() const;
```

---

## Parameters
This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns
| Type | Description |
|:----:|:-----------:|
| `bool` | Returns `true` if the internal data buffer (`m_data`) is **not** empty (i.e., the ticket has content and is therefore valid). Returns `false` if `m_data` is empty. |

---

## Exceptions / Errors
This method does **not** throw exceptions and has no error codes. It performs a simple empty‐check on the underlying data container.

---

## Examples

### Example 1: Basic validity check
```cpp
#include "SSBv3Ticket.h"
#include <iostream>

int main()
{
    SSBv3Ticket ticket;
    // At construction, ticket has no data ⇒ invalid
    std::cout << "Ticket valid? " 
              << (ticket.isValid() ? "yes" : "no") 
              << std::endl;

    // Load or assign some data...
    ticket.loadFromFile("ticket.dat");
    std::cout << "Ticket valid? " 
              << (ticket.isValid() ? "yes" : "no") 
              << std::endl;

    return 0;
}
```

### Example 2: Guarding operations on a ticket
```cpp
void processTicket(const SSBv3Ticket& ticket)
{
    if (!ticket.isValid()) {
        throw std::runtime_error("Cannot process an empty/invalid ticket.");
    }

    // Safe to call functions that expect a non-empty ticket
    ticket.decrypt();
    ticket.verifySignature();
    // ...
}
```

---

## Notes

- **Implementation detail**:  
  ```cpp
  bool SSBv3Ticket::isValid() const
  {
      return !m_data.isEmpty();
  }
  ```
  Here, `m_data` is typically a Qt container (e.g., `QByteArray` or similar) that provides the `isEmpty()` method.

- **Const‐correctness**:  
  The method is marked `const`, indicating that it does not modify the state of the `SSBv3Ticket` instance.

- **Performance**:  
  Checking emptiness is an O(1) operation for `QByteArray` (or most container‐like classes), so this call is very lightweight.

- **Thread‐safety**:  
  Calling `isValid()` is safe as long as no other thread is modifying the same `SSBv3Ticket` object concurrently. If you have concurrent writers, protect access to the ticket with appropriate synchronization mechanisms.

---

*End of documentation for `SSBv3Ticket::isValid`.*


# readString

# `SSBV3Ticket::readString`

```cpp
QString SSBv3Ticket::readString(int start, int length) const;
```

---

## Overview

`readString` extracts a sequence of characters from the internal byte buffer of an `SSBV3Ticket` (typically named `m_data`). In the SSB‑V3 ticket format, each character is stored as a fixed‑width, ASCII‐decimal number representing `(code − 32)`. This method:

1. Reads `length` consecutive fields of width `SSBV3_CHAR_WIDTH` bytes each.
2. Converts each field to an integer via `readNumber(…)`.
3. Adds 32 to map the 0–223 range back into printable ASCII (32–255).
4. Constructs a `QString` of the resulting characters.

_No C++ exceptions are thrown by this method; invalid or out‑of‑range data will yield “garbage” characters (see **Errors** below)._

---

## Declaration

```cpp
QString SSBv3Ticket::readString(int start, int length) const;
```

---

## Parameters

| Name     | Type | Description                                                               |
| :------- | :--- | :------------------------------------------------------------------------ |
| `start`  | int  | Zero‑based byte offset into `m_data` where the first character field begins. |
| `length` | int  | Number of characters to read. Each character occupies `SSBV3_CHAR_WIDTH` bytes. |

---

## Return Value

**Type:** `QString`  
**Description:**  
A string of `length` characters decoded from the ticket buffer. Each character is reconstructed by:
```cpp
uint8_t rawCode = (uint8_t)readNumber(fieldStart, SSBV3_CHAR_WIDTH);
res[i] = QLatin1Char(rawCode + 32);
```

---

## Errors / Exceptions

This method does **not** throw exceptions. Instead, it relies on `readNumber` for bounds‐checking and conversion:

| Failure Mode                                  | Behavior in `readNumber` | Resulting Character in `readString`                        |
| :--------------------------------------------- | :----------------------- | :---------------------------------------------------------- |
| **Out‑of‑bounds read**                         | Returns `-1`             | `(uint8_t)(-1) + 32` → wraps to an unexpected Latin1 byte   |
| **Non‑numeric or overflow in ASCII‐decimal**   | Returns `0`              | `0 + 32` → ASCII 32 (space)                                 |
| **Negative `start` or `length`**               | _Unchecked_              | Undefined behavior (likely crash or garbage characters)     |

> **Note:** If you require strict validation (no silent garbage), pre‑validate that  
> `start ≥ 0`, `length ≥ 0`, and  
> `start + length * SSBV3_CHAR_WIDTH ≤ m_data.size()`  
> (and that each decimal substring is numeric) before calling `readString`.

---

## Examples

### Example 1: Basic string extraction

Assume the ticket format uses a 3‑byte decimal field (`SSBV3_CHAR_WIDTH == 3`) per character.  
Each stored value is `(ASCII_code − 32)` zero‑padded to 3 digits.  
For example, to encode `"ABCD"` (ASCII 65, 66, 67, 68):

| Character | ASCII code | minus 32 | 3‑digit field |
|:---------:|:----------:|:--------:|:-------------:|
| `'A'`     | 65         | 33       | `"033"`       |
| `'B'`     | 66         | 34       | `"034"`       |
| `'C'`     | 67         | 35       | `"035"`       |
| `'D'`     | 68         | 36       | `"036"`       |

```cpp
#include <QByteArray>
#include <QDebug>
#include "SSBV3Ticket.h"

// (In your header or source:)
static constexpr int SSBV3_CHAR_WIDTH = 3;

int main()
{
    // Raw buffer: "033034035036" → encodes "ABCD"
    QByteArray rawData("033034035036");
    SSBV3Ticket ticket(rawData);

    // Read 4 characters starting at byte offset 0
    QString name = ticket.readString(0, 4);
    qDebug() << name;  // prints "ABCD"

    return 0;
}
```

---

### Example 2: Out‑of‑range and non‑numeric handling

```cpp
#include <QByteArray>
#include <QDebug>
#include "SSBV3Ticket.h"

static constexpr int SSBV3_CHAR_WIDTH = 3;

int main()
{
    // Suppose m_data is too short or contains invalid digits:
    //   "0330X4035" — the second field "0X4" is non‑numeric; buffer is also short.
    QByteArray rawData("0330X4035");
    SSBV3Ticket ticket(rawData);

    // 1) Attempting to read beyond the end:
    //    fieldStart = 6,  length = 2; needs bytes 6..11 → OOB → readNumber() returns -1
    QString s1 = ticket.readString(6, 2);
    qDebug() << s1;   // Contains unpredictable/garbage characters

    // 2) Non‑numeric decimal field:
    //    "0X4" → conversion failure → readNumber() returns 0 → rawCode+32 == 32 (space)
    QString s2 = ticket.readString(3, 1);
    qDebug() << "'" << s2 << "'";  // prints "' '" (a single space)

    return 0;
}
```

---

## Notes & Implementation Details

1. **Character‐width constant (`SSBV3_CHAR_WIDTH`)**  
   Must match the encoding used in the SSB‑V3 format (commonly 2 or 3 decimal digits per character).  

2. **Boundary checks**  
   - `readString` itself does **not** guard against out‑of‑range reads; it delegates to `readNumber`, which returns `-1` on OOB.  
   - For an exact read to the end of the buffer, ensure  
     ```cpp
     start + length * SSBV3_CHAR_WIDTH <= m_data.size();
     ```  

3. **Silent failures**  
   - Non‑numeric or overflow in a decimal field yields `0` (space after adding 32).  
   - Out‑of‑bounds yields `-1` → garbage Latin‑1 character.  
   - No C++ exceptions are thrown—handle validation yourself if you need strict error detection.  

4. **Character set limitations**  
   Uses `QLatin1Char`, so only ISO‑8859‑1 (Latin‑1) code points can be represented.  
   For full Unicode support, post‑process the `QString` or adapt the logic.

---

*Document generated on* YYYY‑MM‑DD  
*Last reviewed by* Your Name

# maybeSSB

```markdown
# `maybeSSB`

Determine whether a given byte array conforms (or could conform) to the SSBv3 ticket format by performing a quick size check and version‐field inspection.

---

## Overview

The `maybeSSB` method is a fast, preliminary validation routine that checks if an input `QByteArray`:

1. Falls within the allowed size bounds for an SSBv3 ticket.
2. Contains the correct version number in its high nibble (the upper 4 bits of the first byte).

It does **not** perform full parsing or cryptographic validation. Instead, it serves as a lightweight gatekeeper to avoid unnecessary deeper processing of data that obviously does not match the expected format.

---

## Function Signature

```cpp
bool SSBv3Ticket::maybeSSB(const QByteArray& data);
```

---

## Parameters

| Name | Type            | Description                                                                                  |
|------|-----------------|----------------------------------------------------------------------------------------------|
| data | `const QByteArray&` | The raw byte sequence to be checked. Expected to represent (or potentially represent) an SSBv3 ticket. |

---

## Returns

| Return Type | Description                                                                                         |
|-------------|-----------------------------------------------------------------------------------------------------|
| `bool`      | - **true** if the input is within the valid size range _and_ its high nibble of the first byte matches `SSBV3_VERSION`.  
|             | - **false** otherwise (too short, too long, or wrong version).                                      |

---

## Exceptions / Errors

This function does **not** throw exceptions. Any invalid input (size out of bounds or incorrect version nibble) is signaled by returning `false`.

---

## Compile‐Time Constants

This function relies on three external constants (presumably defined in a header or namespace):

```cpp
extern const int SSBV3_MIN_DATA_SIZE;   // Minimum allowed length of the ticket
extern const int SSBV3_MAX_DATA_SIZE;   // Maximum allowed length of the ticket
extern const int SSBV3_VERSION;         // Expected version nibble (0–15) stored in the high 4 bits of byte 0
```

---

## Examples

### Example 1: Quick‐check before full parsing

```cpp
#include <QByteArray>
#include <QFile>
#include "SSBv3Ticket.h"

int main() {
    // Read raw ticket data from a file
    QFile file("ticket.ssb3");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open ticket file.";
        return -1;
    }
    QByteArray rawData = file.readAll();
    file.close();

    // Preliminary check
    if (!SSBv3Ticket::maybeSSB(rawData)) {
        qWarning() << "Data is not a valid SSBv3 ticket (size/version mismatch).";
        return -1;
    }

    // Proceed with full parsing and verification...
    // SSBv3Ticket ticket = SSBv3Ticket::parse(rawData);
    // ...
    return 0;
}
```

### Example 2: Filtering a list of byte arrays

```cpp
#include <vector>
#include <QByteArray>
#include "SSBv3Ticket.h"

// Suppose we have multiple chunks of data and only want those
// that look like SSBv3 tickets.
std::vector<QByteArray> allData = {/* ... populate from various sources ... */};
std::vector<QByteArray> ssbCandidates;

for (auto& chunk : allData) {
    if (SSBv3Ticket::maybeSSB(chunk)) {
        ssbCandidates.push_back(chunk);
    }
}

// Now ssbCandidates only contains byte arrays that passed the quick SSBv3 filter.
```

---

## Notes

- **Lightweight check**: This routine is intended to be extremely fast. It does **not** validate the full structure, payload, or cryptographic signatures of the ticket.
- **Version nibble**: The version is stored in the upper 4 bits (the “high nibble”) of the first byte. Shifting right by 4 extracts that value.
- **Size bounds**: The constants `SSBV3_MIN_DATA_SIZE` and `SSBV3_MAX_DATA_SIZE` should be chosen to accommodate the smallest‐possible valid packet and the largest conceivable packet for your application.
- **Extendability**: If new versions (e.g., SSBv4) are introduced, you can generalize this method or add a separate `maybeSSBv4` routine that checks against a different version constant.

---

*End of `maybeSSB` documentation.*
```

# issueDate

# `issueDate`

Calculates the official issuance date of a version‑3 ticket based on a given context date. The function adjusts the year within a 10‑year rollout cycle and then computes the exact calendar date from an “issuing day” offset.

---

## Overview

`issueDate` determines when a ticket was (or will be) issued by:

1. Verifying that ticket data exists and the ticket type is valid.
2. Aligning the context year to the ticket’s 10‑year “year of issue” cycle.
3. Converting the ticket’s stored “issuing day” offset into a concrete `QDate`.

If the ticket record is empty or has an unsupported type, an invalid date is returned.

---

## Function Prototype

```cpp
QDate SSBv3Ticket::issueDate(const QDateTime &contextDate) const;
```

---

## Parameters

| Name         | Type             | Description                                                                 |
|--------------|------------------|-----------------------------------------------------------------------------|
| `contextDate`| `const QDateTime &` | A reference date/time used to determine the relevant 10‑year cycle. The year component drives the cycle computation. |

---

## Return Value

| Type   | Description                                                                                                                                                                                                                   |
|--------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QDate` | The calculated issuance date. If the ticket’s internal data is empty or the ticket type code exceeds the maximum supported (`SSBv3Ticket::RPT`), an **invalid** `QDate` (i.e., `QDate()`) is returned. |

---

## Errors & Exceptions

This method does **not** throw C++ exceptions. However, it can return an **invalid** `QDate` in the following situations:

- **Empty Data**: The ticket’s data store (`m_data`) is empty.
- **Unsupported Type**: The ticket type code is greater than `SSBv3Ticket::RPT`.

Consumers should always check `QDate::isValid()` on the result before using it.

---

## Detailed Behavior

1. **Data / Type Validation**  
   ```cpp
   if (m_data.isEmpty() || ticketTypeCode() > SSBv3Ticket::RPT) {
       return {};
   }
   ```
2. **Compute Base Year**  
   Extract the year from `contextDate`.  
   ```cpp
   int year = contextDate.date().year();
   ```
3. **Align to 10‑Year Cycle**  
   Each ticket has a “year of issue” stored as a digit (0–9). If the context year’s last digit differs, advance `year` to the next matching cycle:
   ```cpp
   if (year % 10 != yearOfIssue()) {
       year += (10 + yearOfIssue() - year % 10) % 10;
   }
   ```
4. **Build Final Date**  
   - Start with January 1 of the resolved year.
   - Add the zero‑based “issuing day” offset.  
   ```cpp
   QDate d(year, 1, 1);
   d = d.addDays(issuingDay() - 1);
   return d;
   ```

---

## Examples

### 1. Valid Ticket Issuance Date

```cpp
#include <QDateTime>
#include <QDebug>

// Assume ticket.yearOfIssue() == 7, ticket.issuingDay() == 32
SSBv3Ticket ticket(/*...*/);
QDateTime contextDate = QDateTime::fromString("2023-05-14T00:00:00", Qt::ISODate);

QDate issue = ticket.issueDate(contextDate);
if (issue.isValid()) {
    qDebug() << "Ticket issued on:" << issue.toString(Qt::ISODate);
} else {
    qDebug() << "Invalid ticket or type.";
}
```

**Output**  
```
Ticket issued on: "2027-02-01"
```
*Explanation*:  
- Context year = 2023 → last digit 3  
- Desired cycle digit = 7 → next matching year = 2027  
- Issuing day 32 → February 1, 2027  

---

### 2. Invalid Date for Empty Data

```cpp
#include <QDateTime>
#include <QDebug>

SSBv3Ticket emptyTicket;  // m_data is empty internally
QDateTime ctx = QDateTime::currentDateTime();

QDate issue = emptyTicket.issueDate(ctx);
qDebug() << "Is valid?" << issue.isValid();
```

**Output**  
```
Is valid? false
```
Since `m_data` is empty, the method returns an invalid `QDate`.

---

## Notes & Considerations

- **10‑Year Rolling Cycle**:  
  Tickets store only a single digit (`yearOfIssue()`) for the issuance cycle. This design supports up to a 10‑year validity span before repeating.
- **Day Offset**:  
  `issuingDay()` is 1‑based (1 = January 1). Internally, the code subtracts one to convert it to a zero‑based offset for `QDate::addDays()`.
- **Leap Years**:  
  `QDate` automatically handles leap-year arithmetic when adding days.
- **Invalid Date Checking**:  
  Always guard against invalid return values via `QDate::isValid()` before using the result in further logic.

---

*End of Documentation*

# type1DepartureDay

```markdown
# `type1DepartureDay`

## Overview
`type1DepartureDay` computes the departure date for type-1 tickets (specifically those of type `IRT_RES_BOA`). It first verifies that the ticket is of the correct type, obtains the official issuance date relative to a provided context date (via `issueDate`), and then offsets that issuance date by the stored departure-day offset for type-1 departures. This gives the actual departure calendar date for the ticket.

## Parameters

| Name          | Type                   | Description |
|---------------|------------------------|-------------|
| `contextDate` | `const QDateTime &`    | Reference date/time that defines the relevant 10-year issuance cycle. The result relies on `issueDate(contextDate)` to align the ticket’s issuance year to the matching cycle before applying the departure offset. |

## Returns

| Type    | Description |
|---------|-------------|
| `QDate`  | The computed departure date for a type-1 ticket. If the ticket is not of type `IRT_RES_BOA`, an invalid `QDate` is returned (`QDate()`), signaling that no departure date is available for the requested ticket type. |

## Exceptions / Errors
This method does not throw exceptions. Instead:

- If the ticket is not of type `SSBv3Ticket::IRT_RES_BOA`, it returns an invalid `QDate` (`QDate()`).
- If `issueDate(contextDate)` resolves to an invalid date (e.g., because the ticket data is empty or the type is unsupported), the subsequent `.addDays()` call operates on an invalid `QDate`, and the invalid state propagates.

Callers should always verify `QDate::isValid()` on the return value before using it.

## Examples

### Example 1: Valid Type-1 Departure Date
```cpp
#include <QDateTime>
#include <QDebug>

SSBv3Ticket ticket = /* previously configured ticket with type IRT_RES_BOA */;
QDateTime context = QDateTime::fromString("2024-03-10T12:00:00", Qt::ISODate);

QDate departure = ticket.type1DepartureDay(context);
if (departure.isValid()) {
    qDebug() << "Departure date:" << departure.toString(Qt::ISODate);
} else {
    qDebug() << "Unable to determine departure date for this ticket.";
}
```
> This example assumes the ticket has valid `issueDate` data and `type1DepartureDate()` provides a meaningful offset. The output is the exact departure day computed from the issuance baseline.

### Example 2: Non-Type-1 Ticket Handling
```cpp
SSBv3Ticket nonType1Ticket = /* ticket with type other than IRT_RES_BOA */;
QDateTime ctx = QDateTime::currentDateTime();

QDate departure = nonType1Ticket.type1DepartureDay(ctx);
qDebug() << "Is departure valid?" << departure.isValid();
```
> Since the ticket is not a type-1 `IRT_RES_BOA`, the method returns an invalid `QDate`, and the log prints `false`.

### Example 3: Dependent on `issueDate`
```cpp
SSBv3Ticket ticket = /* type IRT_RES_BOA but with issuance cycle data */;
QDateTime context = QDateTime::fromString("2031-11-11T00:00:00", Qt::ISODate);

QDate departure = ticket.type1DepartureDay(context);
if (departure.isValid()) {
    // Use departure date for schedule display
} else {
    // Fall back to alternative handling (e.g., user prompt)
}
```
> This demonstrates that the method indirectly inherits all of `issueDate`’s conditions, such as needing valid ticket metadata and the correct issuance cycle.

## Notes

- **Ticket Type Guard**: The method immediately checks whether the ticket type is `IRT_RES_BOA`. For any other type, it returns an invalid `QDate` without attempting to compute the departure.
- **Dependency on `issueDate`**: `type1DepartureDay` relies on `issueDate(contextDate)` to yield a valid issuance baseline. If `issueDate` returns an invalid date (e.g., due to empty data or unsupported type), the final result will also be invalid.
- **Departure Offset**: `type1DepartureDate()` is assumed to return a day offset (likely zero-based). The method adds this offset directly to the issuance date to compute the final departure.
- **Date Arithmetic Stability**: Since `QDate` handles leap years and month boundaries correctly, there’s no need for manual validation when adding days.
- **Invalid Date Checking**: Consumers should always guard against invalid `QDate`s via `QDate::isValid()` before using the computed departure date in scheduling or display logic.
```

# type2ValidFrom

## Overview
`type2ValidFrom` determines the **first valid calendar date** for a Type-2 (NRT) version‑3 ticket. It is only meaningful for ticket types coded as `SSBv3Ticket::NRT`; for any other type it returns an invalid `QDate`. Internally, it leverages the result of `issueDate(contextDate)` as the baseline and shifts that date forward by `type2FirstDayOfValidity()` days to produce the first date on which the ticket is valid.

## Parameters

| Name          | Type                       | Description |
|---------------|----------------------------|-------------|
| `contextDate` | `const QDateTime &`        | A reference date/time used to compute the ticket’s issue date within its 10-year cycle. This date is forwarded to `issueDate` to resolve the exact issuance calendar date. |

## Returns

| Type   | Description |
|--------|-------------|
| `QDate` | The calculated first valid day for a Type-2 ticket. If the ticket type is not `SSBv3Ticket::NRT`, or if `issueDate(contextDate)` is invalid, the method returns an invalid `QDate` (i.e., `QDate()`). |

## Exceptions / Errors
- The method does **not** throw C++ exceptions.
- It returns an **invalid `QDate`** in the following cases:
  - The ticket type is not `NRT`.
  - `issueDate(contextDate)` returns an invalid date (e.g., because the ticket data is empty or the stored type code is unsupported).
  
Consumers should always verify `QDate::isValid()` before using the returned date.

## Examples

### 1. Valid NRT Ticket
```cpp
QDateTime contextDate = QDateTime::fromString("2023-05-14T00:00:00", Qt::ISODate);
SSBv3Ticket ticket(/* ... */); // ticketTypeCode() == SSBv3Ticket::NRT
// Assume type2FirstDayOfValidity() == 5 and issueDate(contextDate) == QDate(2027, 2, 1)

QDate validFrom = ticket.type2ValidFrom(contextDate);
if (validFrom.isValid()) {
    qDebug() << "Type-2 ticket is valid from:" << validFrom.toString(Qt::ISODate);
}
```

**Output**
```
Type-2 ticket is valid from: "2027-02-06"
```

### 2. Unsupported Ticket Type
```cpp
QDateTime contextDate = QDateTime::currentDateTime();
SSBv3Ticket rptTicket(/* ... */); // ticketTypeCode() != SSBv3Ticket::NRT

QDate validFrom = rptTicket.type2ValidFrom(contextDate);
qDebug() << "Is valid?" << validFrom.isValid();
```

**Output**
```
Is valid? false
```

## Notes
- `type2ValidFrom` depends on `issueDate(contextDate)` to anchor the calculation. That function aligns the context year to the ticket’s 10-year issuance cycle and converts the stored “issuing day” offset into a concrete `QDate`.
- The method simply adds `type2FirstDayOfValidity()` days to the issue date. If `type2FirstDayOfValidity()` returns zero, the ticket becomes valid on the same day it was issued.
- Leap-year handling and other date arithmetic are delegated to `QDate::addDays()`.
- Always guard the result with `QDate::isValid()` because the method may return an invalid date for unsupported ticket types or malformed ticket data.

# type2ValidUntil

# `type2ValidUntil`

## Overview

Calculates the final calendar date through which a **type‑2, non‑refundable ticket (NRT)** remains valid. The method delegates to `issueDate(contextDate)` to compute when the ticket was issued, then extends that date by the ticket’s stored “last day of validity” span. If the ticket is not of the NRT type, the method returns an invalid `QDate` to signal that the query is not applicable.

## Parameters

| Name           | Type                  | Description |
|----------------|-----------------------|-------------|
| `contextDate`  | `const QDateTime &`   | Reference date/time that determines the relevant 10‑year rollout cycle when computing the issuance date. This value is forwarded to `issueDate()`.

## Returns

| Type   | Description |
|--------|-------------|
| `QDate` | The inclusive last day that the ticket may be used when it is a type‑2 NRT. If the ticket is not type NRT—or if issuance cannot be determined—the function returns an **invalid** `QDate`.

## Errors & Exceptions

- **Non‑NRT Tickets**: If `ticketTypeCode()` does not equal `SSBv3Ticket::NRT`, the ticket does not qualify for type‑2 processing and the method immediately returns an invalid `QDate`.
- **Underlying Issuance Failure**: Even for NRT tickets, if `issueDate(contextDate)` yields an invalid date (e.g., due to missing data or an unsupported ticket type), the invalid result propagates and the returned `QDate` is also invalid.

_No C++ exceptions are thrown._

## Examples

### Example 1 – Valid type‑2 NRT ticket

```cpp
#include <QDateTime>
#include <QDebug>

SSBv3Ticket ticket(/*...*/);
// The ticket stores: typeCode = NRT, yearOfIssue() = 7, issuingDay() = 32, type2LastDayOfValidity() = 89.

QDateTime contextDate = QDateTime::fromString("2023-05-14T00:00:00", Qt::ISODate);
QDate validUntil = ticket.type2ValidUntil(contextDate);

if (validUntil.isValid()) {
    qDebug() << "Ticket valid through:" << validUntil.toString(Qt::ISODate);
} else {
    qDebug() << "Ticket is not type‑2 NRT or lacks valid data.";
}
```

Assuming `issueDate()` returns **2027-02-01** and `type2LastDayOfValidity()` returns **89**, the output will be:
```
Ticket valid through: "2027-05-31"
```
*Explanation*: The method adds 89 days to 2027‑02‑01 (inclusive), so the last valid day is 2027‑05‑31.

### Example 2 – Non‑NRT ticket

```cpp
SSBv3Ticket rptTicket(/*...*/);
// typeCode = SSBv3Ticket::RPT (not NRT)

QDateTime ctx = QDateTime::currentDateTime();
QDate notValid = rptTicket.type2ValidUntil(ctx);

qDebug() << "Result is valid?" << notValid.isValid();
```

Output:
```
Result is valid? false
```
Because the ticket is not an NRT, `type2ValidUntil` returns an invalid `QDate`.

## Notes

- **Dependency on `issueDate()`**: The method relies on `issueDate(contextDate)` to compute the starting date. All the validation rules and 10‑year cycle adjustments explained in that function apply implicitly.
- **Day Offset Semantics**: `type2LastDayOfValidity()` represents the number of days after the issuance date (inclusive) that the ticket remains valid. The method adds this offset directly (`issueDate + offset`), so an offset of `0` means the ticket is only valid on the day it was issued.
- **Validity Guards**: Always call `QDate::isValid()` on the result before using it. An invalid return value indicates either that the ticket is not a type‑2 NRT or that `issueDate()` could not resolve a valid issuance date.
- **Time Zones / Context**: The `contextDate` parameter is treated purely for its date (year) component, so only the calendar date (not time zones) influences the 10‑year cycle alignment.

# type3ValidFrom

# `type3ValidFrom`

## Overview
`type3ValidFrom` computes the first valid calendar date for a **type 3 situation** (commonly related to "GRT" tickets) relative to a provided context timestamp. It leverages the official issuance date (derived from `contextDate`) and advances it by the ticket’s stored “first day of validity” offset. This method intentionally only produces a meaningful `QDate` when the ticket’s type code is `SSBv3Ticket::GRT`; for all other ticket types, it returns an invalid/empty date.

## Parameters

| Name          | Type                     | Description |
| ------------- | ------------------------ | ----------- |
| `contextDate` | `const QDateTime &`      | Reference date/time that anchors the 10-year cycle used by `issueDate`. The year component of `contextDate` determines which issuance year is applicable when calculating the type 3 validity start. |

## Returns

| Type   | Description |
| ------ | ----------- |
| `QDate` | The date when type 3 coverage becomes valid. If the ticket is not of type `GRT` or if the underlying issuance data is invalid/empty, the method returns an **invalid `QDate`** (equivalent to `QDate()`). |

## Exceptions / Errors
- The method does **not** throw C++ exceptions.
- Returned `QDate` might be invalid if:
  - The ticket’s `ticketTypeCode()` is not `SSBv3Ticket::GRT`.
  - `issueDate(contextDate)` yields an invalid date (e.g., due to empty ticket data or unsupported ticket type).
  - `type3FirstDayOfValidity()` is undefined/invalid, though typically this returns a valid day-count offset.

Consumers should always verify the validity of the result using `QDate::isValid()` before using it.

## Examples

### 1. Valid GRT Ticket
```cpp
QDateTime context = QDateTime::fromString("2025-06-01T00:00:00", Qt::ISODate);
SSBv3Ticket ticket(/* pre-filled data for a GRT ticket */);

// Assume ticket.issueDate(context) returns QDate(2025, 06, 15)
// and ticket.type3FirstDayOfValidity() == 10
QDate validFrom = ticket.type3ValidFrom(context);
if (validFrom.isValid()) {
    qDebug() << "Type 3 validity begins on:" << validFrom.toString(Qt::ISODate);
}
```
**Output**  
```
Type 3 validity begins on: "2025-06-25"
```

### 2. Non-GRT Ticket
```cpp
QDateTime context = QDateTime::currentDateTime();
SSBv3Ticket nonGRTicket(/* data for a non-GRT ticket */);
QDate validFrom = nonGRTicket.type3ValidFrom(context);

qDebug() << "Is valid?" << validFrom.isValid();
```
**Output**  
```
Is valid? false
```
Since the ticket is not type `GRT`, the method correctly returns an invalid date, signaling that type 3 validity does not apply.

## Notes
- `type3ValidFrom` is tightly coupled with `issueDate`; it builds upon the canonical issuance date and then moves forward by `type3FirstDayOfValidity()` days.  
- The method guards against misuse by returning an invalid `QDate` when invoked on tickets that are not of type `SSBv3Ticket::GRT`, ensuring that callers can detect unsupported scenarios early.  
- Because both `issueDate()` and `type3FirstDayOfValidity()` may depend on internal ticket data, callers must ensure the ticket is properly initialized before calling this method.
- `QDate::addDays()` handles leap year transitions seamlessly, so no extra adjustments are needed when adding the offset.

# type3ValidUntil

```markdown
# `type3ValidUntil`

## Overview
`type3ValidUntil` calculates the final valid date of a version‑3 “Type 3” ticket relative to a supplied context date. It is specifically meaningful for tickets whose type code is `SSBv3Ticket::GRT`; for any other ticket types, the method immediately returns an invalid `QDate`. For `GRT` tickets, it first determines the official issuance date (using `issueDate()`) based on the same context, and then adds the ticket’s configured Type‑3 validity duration to compute the “valid until” date.

## Parameters

| Name           | Type                         | Description |
|----------------|------------------------------|-------------|
| `contextDate`  | `const QDateTime &`          | The reference date/time used to resolve the 10‑year issuance cycle and compute the underlying issue date. This parameter is forwarded to `issueDate()` to keep all derived dates consistent. |

## Returns

| Type     | Description |
|----------|-------------|
| `QDate`  | The inclusive “valid until” date of the ticket. If the ticket type is not `SSBv3Ticket::GRT`, the method returns an invalid `QDate` (i.e., `QDate()`). In other cases the result is the issue date plus `type3LastDayOfValidity()` days. |

## Errors / Exceptions
- The method never throws C++ exceptions.
- Invalid states are surfaced via `QDate::isValid()`; specifically:
  - If the ticket is not of type `GRT`, the method returns an invalid `QDate`.
  - If `issueDate(contextDate)` returns an invalid date (e.g., because the ticket data is empty or has an unsupported type), the result is also invalid.

Consumers should always check the returned `QDate` with `QDate::isValid()` before relying on it.

## Examples

### 1. Valid GRT Ticket
```cpp
QDateTime context = QDateTime::fromString("2024-11-05T00:00:00", Qt::ISODate);
SSBv3Ticket ticket = /* initialized with GRT, valid data */
QDate validUntil = ticket.type3ValidUntil(context);

if (validUntil.isValid()) {
    qDebug() << "Type 3 ticket valid until:" << validUntil.toString(Qt::ISODate);
} else {
    qDebug() << "Ticket is not a GRT or has invalid data.";
}
```
_Assuming `issueDate(context)` resolves to 2027‑02‑01 and `type3LastDayOfValidity()` returns 91, the output will be:_
```
Type 3 ticket valid until: "2027-05-03"
```

### 2. Non‑GRT Ticket
```cpp
QDateTime ctx = QDateTime::currentDateTime();
SSBv3Ticket childTicket = /* initialized with non‑GRT type code */;
QDate expiry = childTicket.type3ValidUntil(ctx);

if (!expiry.isValid()) {
    qDebug() << "Type 3 validity does not apply to this ticket.";
}
```
_Output:_
```
Type 3 validity does not apply to this ticket.
```

### 3. Invalid Issue Date Propagation
```cpp
SSBv3Ticket emptyTicket; // internally m_data is empty
QDateTime ctx = QDateTime::currentDateTime();
QDate validUntil = emptyTicket.type3ValidUntil(ctx);

Q_ASSERT(!validUntil.isValid());
```
_The invalid `QDate` arises because `issueDate()` can’t compute a date for empty data, so even after adding `type3LastDayOfValidity()`, the result remains invalid._

## Notes
- **GRT Requirement**: This method is only meaningful for tickets whose `ticketTypeCode()` equals `SSBv3Ticket::GRT`. All other ticket types short‑circuit to an invalid `QDate`.
- **Dependency on `issueDate()`**: The method relies on `issueDate(contextDate)` to calculate the base date. The same context is used so that both dates fall within the same 10‑year cycle.
- **Offset Addition**: `type3LastDayOfValidity()` is assumed to return an integer number of days to add to the issue date to reach the final validity day. Leap years and month boundaries are handled by `QDate::addDays()`.
- **Invalid Date Handling**: If the ticket lacks data or the ticket type is unsupported, `issueDate()` will already return an invalid `QDate`, which causes `type3ValidUntil()` to also return an invalid date. Always guard with `QDate::isValid()` when consuming the result.

```

# rawData

```markdown
# `SSBv3Ticket::rawData`

## Overview

`rawData()` is a simple, read‑only accessor on the `SSBv3Ticket` class that returns the underlying raw byte payload of the ticket. In typical usage, the ticket’s binary content (for example, for storage, transmission, or further parsing) is stored internally in a `QByteArray` member (`m_data`). Calling this method provides a copy of that data for your application to consume.

---

## Declaration

```cpp
QByteArray SSBv3Ticket::rawData() const;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Return Type    | Description                                                                                     |
|:--------------:|:-----------------------------------------------------------------------------------------------:|
| `QByteArray`   | A copy of the internal byte buffer (`m_data`) representing the raw ticket contents.             |

---

## Exceptions / Errors

This function does not throw any exceptions and does not report errors. If the ticket has no data, it will simply return an empty `QByteArray`.

---

## Examples

### Example 1: Retrieving and inspecting the raw data

```cpp
#include <QDebug>
#include "SSBv3Ticket.h"

void printTicketHex(const SSBv3Ticket& ticket)
{
    // Obtain the raw byte array
    QByteArray data = ticket.rawData();

    // Convert to hexadecimal string for human‐readable output
    QString hexString = data.toHex(' ').toUpper();
    qDebug() << "Ticket bytes (hex):" << hexString;
}
```

### Example 2: Writing the ticket to a file

```cpp
#include <QFile>
#include <QIODevice>
#include <QDebug>
#include "SSBv3Ticket.h"

bool saveTicketToDisk(const SSBv3Ticket& ticket, const QString& filePath)
{
    QFile file(filePath);
    if (!file.open(QIODevice::WriteOnly)) {
        qWarning() << "Failed to open" << filePath << "for writing.";
        return false;
    }

    // Write the raw data directly to disk
    QByteArray raw = ticket.rawData();
    qint64 written = file.write(raw);
    file.close();

    return (written == raw.size());
}
```

### Example 3: Sending the ticket over a QTcpSocket

```cpp
#include <QTcpSocket>
#include "SSBv3Ticket.h"

void sendTicket(SSBv3Ticket ticket, QTcpSocket* socket)
{
    if (socket->state() != QAbstractSocket::ConnectedState) {
        // Handle not connected…
        return;
    }

    // Send the raw ticket bytes
    socket->write(ticket.rawData());
    socket->flush();
}
```

---

## Notes

- **Implicit Sharing**  
  `QByteArray` is implicitly shared (copy‑on‑write). Returning it by value is efficient: until either copy is modified, no deep copy of the buffer occurs.

- **Const Correctness**  
  The method is marked `const`, guaranteeing it will not modify the `SSBv3Ticket` object’s internal state.

- **Empty Data**  
  If `m_data` was never initialized or cleared (e.g., due to an uninitialized ticket), `rawData()` returns an empty `QByteArray`. Always check for `isEmpty()` if your logic depends on non‑empty content.

- **Thread Safety**  
  Reading from the same `SSBv3Ticket` instance in multiple threads is safe, provided no other thread is modifying that ticket concurrently. The `const` guarantee applies to your code’s ABI but does not enforce mutexes—take care with concurrent writes.

- **Use Cases**  
  - Serializing or deserializing the ticket to/from disk or network.  
  - Passing the ticket payload into external cryptographic or parsing routines.  
  - Logging or debugging the raw binary content of the ticket.

---

*End of `SSBv3Ticket::rawData` Documentation*  
```