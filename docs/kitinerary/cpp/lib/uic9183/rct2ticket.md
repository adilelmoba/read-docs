# firstDayOfValidity

```markdown
# `firstDayOfValidity`

## Overview
`firstDayOfValidity` extracts the first valid date found in the ticket layout (specifically from the row located at layout coordinates (3, 1) with a width of 48 characters). It scans the retrieved text for the first digit sequence, attempts to parse it using a set of predefined date formats, and normalizes two-digit years by assuming they belong to the 21st century (i.e., if the year is less than 2000, 100 years are added). The method returns the parsed `QDate` if a valid date is found; otherwise, it returns an invalid `QDate`.

## Parameters
This method does not take any parameters.

## Returns
- **Type:** `QDate`
- **Description:** The earliest valid date parsed from the text region described above. Returns an invalid `QDate` if no parseable date is found.

## Exceptions / Errors
- This method does not throw exceptions.
- If no digit-containing substring is found or no supported date format matches, the method safely returns an invalid `QDate`.

## Examples

**Example 1: Parsing a full date**
```cpp
// Assume layout.text(3, 1, 48, 1) yields "Valid from: 05.07.2024"
const auto validFrom = ticketPrivate.firstDayOfValidity();
if (validFrom.isValid()) {
    qDebug() << "Ticket is valid starting on" << validFrom.toString(Qt::ISODate);
}
```
_Result_: `validFrom` becomes `QDate(2024, 7, 5)`.

**Example 2: Handling a two-digit year and slash format**
```cpp
// Assume layout.text(3, 1, 48, 1) yields "Gültig ab: 15/12/24"
const auto startDate = ticketPrivate.firstDayOfValidity();
// `startDate.year()` is 2024 because two-digit years are shifted into the 2000s
```
_Result_: `startDate` becomes `QDate(2024, 12, 15)`.

## Notes
- The method reads a specific layout segment by calling `layout.text(3, 1, 48, 1)` and works with the resulting `QString`.
- It locates the first digit in the text and then treats the remainder as the candidate date string.
- Supported formats are, in priority order:
  1. `dd.MM.yyyy`
  2. `dd/MM/yyyy`
  3. `dd.MM.yy`
  4. `yyyy`
- When parsing succeeds, any year less than 2000 is adjusted by adding 100 to accommodate two-digit years that likely reference 21st-century dates (e.g., `24` becomes `2024`).
- The method safely returns an invalid `QDate` when no matching format yields a valid date, allowing callers to check `isValid()` before usage.
- The localization-aware `_L1` literal is used for format strings to keep consistency with the surrounding Qt codebase.
```

# parseTime

# `Rct2TicketPrivate::parseTime`

## Overview
`parseTime` takes a date fragment (day and month) and a time fragment (hours and minutes) as strings, parses them in a variety of common formats, and combines them into a full `QDateTime`. The resulting year is inferred from the ticket’s first day of validity (if available) or from a fallback context date. If the computed date falls before that baseline, the year is automatically rolled over to the next calendar year to ensure a forward‐looking timestamp.

---

## Parameters

| Name       | Type             | Description                                                                                                                                         |
|------------|------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| `dateStr`  | `const QString&` | The day‑and‑month component to parse. Supported input patterns (tried in order):<br>• `dd.MM` (e.g. `"15.08"`)<br>• `dd/MM` (e.g. `"15/08"`)<br>• `dd-MM` (e.g. `"15-08"`) |
| `timeStr`  | `const QString&` | The hour‑and‑minute component to parse. Supported input patterns (tried in order):<br>• `hh:mm` (e.g. `"09:30"`)<br>• `hh.mm` (e.g. `"09.30"`)             |

---

## Returns

| Type         | Description |
|--------------|-------------|
| `QDateTime`  | A `QDateTime` combining the parsed date and time with an inferred year. If either the date or time portion cannot be parsed into a valid `QDate`/`QTime`, the returned `QDateTime` will be invalid (i.e. `dt.isValid() == false`). |

---

## Exceptions / Errors
- This method does **not** throw any exceptions on its own.
- All parsing uses Qt’s `QDate::fromString` and `QTime::fromString`, which will simply yield invalid `QDate`/`QTime` objects on failure.
- The constructed `QDateTime` may be invalid if either component fails to parse; callers must check `parsed.isValid()` before use.

---

## Examples

### Example 1: Basic usage with a valid ticket start date
```cpp
// Assume firstDayOfValidity() returns 2023-07-01
// and contextDt = QDateTime(QDate(2023,7,1), QTime(0,0))
QDateTime dt = ticketPrivate.parseTime("15.08", "14:30");
// dt => 2023-08-15 14:30
if (dt.isValid()) {
    qDebug() << "Parsed departure:" << dt.toString(Qt::ISODate);
}
```

### Example 2: Automatic year rollover
```cpp
// Suppose firstDayOfValidity() returns 2023-11-30
QDateTime dt1 = ticketPrivate.parseTime("01.01", "10:00");
// The parsed QDateTime would initially be 2023-01-01 10:00,
// but since 2023-01-01 < 2023-11-30, the year is bumped to 2024.
qDebug() << dt1.toString(Qt::ISODate); // "2024-01-01T10:00:00"
```

### Example 3: Fallback to context date when no validity start is set
```cpp
// If firstDayOfValidity() is invalid, contextDt.date() is used.
// Assume contextDt.date() is 2023-05-20.
QDateTime dt2 = ticketPrivate.parseTime("25-12", "08.45");
// Parses dateStr with '-' and timeStr with '.'
// dt2 => 2023-12-25 08:45
```

---

## Notes
- **Multiple format support**:  
  The method attempts three separators for the date (`.`, `/`, `-`) and two for the time (`:`, `.`), in that order, so you can feed it the most common localized representations without pre‑normalizing.
- **Year inference**:  
  1. If `firstDayOfValidity()` returns a valid `QDate`, that date supplies the base year.  
  2. Otherwise, `contextDt.date()` (a member `QDateTime` in `Rct2TicketPrivate`) provides the fallback year.  
- **Future‑proofing**:  
  After combining day/month and time, if the resulting `QDateTime` falls *before* the baseline date, the year is incremented by one to ensure the timestamp is in the future relative to the validity or context baseline.
- **Graceful failure**:  
  No exceptions are thrown; instead, callers should verify `dt.isValid()` and handle parse failures or invalid tickets at a higher level.
- **Const correctness**:  
  Being a `const` method, `parseTime` does not modify any member data and is safe to call on `const` instances of `Rct2TicketPrivate`.

# reservationPatternCapture

# `reservationPatternCapture`

## Overview
`reservationPatternCapture` examines a specific portion of the ticket layout text and attempts to extract a named capture group from a series of predefined reservation patterns. It iterates through each regular expression in `res_patterns`, matches it against the layout text, and returns the captured substring for the requested name when a match is found. This allows consistent extraction of reservation-related information (such as reservation codes, names, or dates) from the ticket display data.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `name` | `QStringView` | The identifier of the capture group within the regular expression. This string corresponds to a named group in the pattern (e.g., `"reservationCode"`). The method returns the text captured by this named group when a match occurs. |

## Returns
- **Type:** `QString`
- **Description:** The captured substring corresponding to `name` from the first matching regular expression in `res_patterns`. If no pattern matches the layout text, or if the named capture group is not present in any match, an empty `QString` is returned.

## Exceptions / Errors
- The method uses `Q_ASSERT(re.isValid());` to verify that each regular expression is valid. In debug builds, invalid patterns will trigger an assertion failure. In release builds, invalid patterns are silently ignored because the `Q_ASSERT` is inactive. Ensure all entries in `res_patterns` represent valid regular expressions.

## Examples

```cpp
// Example 1: Extracting reservation code from the layout
QStringView captureName = QStringLiteral("reservationCode");
QString reservationCode = ticketPrivate.reservationPatternCapture(captureName);
if (!reservationCode.isEmpty()) {
    qDebug() << "Reservation Code:" << reservationCode;
} else {
    qWarning() << "No reservation code found in layout.";
}
```

```cpp
// Example 2: Retrieving passenger name using a different named capture
QStringView passengerCapture = QStringLiteral("passengerName");
QString passengerName = ticketPrivate.reservationPatternCapture(passengerCapture);

// Use the passenger name for further processing, e.g. printing on boarding pass
if (!passengerName.isEmpty()) {
    printPassengerName(passengerName);
}
```

## Notes
- The method reads the text from the layout by calling `layout.text(8, 0, 72, 1)`. This should reflect the exact region where reservation-related information is rendered. Changing the layout might require updating this range.
- `res_patterns` is assumed to be a list (e.g., `QVector<const char *>`) of raw regular expression strings, each potentially containing named capture groups.
- Matching is case-insensitive due to `QRegularExpression::CaseInsensitiveOption`, ensuring patterns match regardless of capitalization.
- The method returns on the first successful match, so patterns should be ordered from most specific to least specific to avoid premature matches.
- Because it returns an empty string when no match is found, callers should always verify the result before using it.

# Rct2Ticket

# `Rct2Ticket::Rct2Ticket()` – Default Constructor

---

## Overview

The default constructor of the `Rct2Ticket` class initializes a brand‑new, empty ticket object. Internally it allocates and sets up a private data structure (`Rct2TicketPrivate`) using the PIMPL (Pointer to IMPLementation) idiom. This keeps implementation details out of the public header, preserves binary compatibility, and speeds up rebuilds when private members change.

```cpp
// Declaration in Rct2Ticket.cpp
Rct2Ticket::Rct2Ticket()
    : d(new Rct2TicketPrivate)
{
}
```

---

## Parameters

This constructor takes **no** parameters.

| Parameter | Type | Description        |
| --------- | ---- | ------------------ |
| —         | —    | —                  |

---

## Return Value

Constructors do **not** return a value.

---

## Exceptions / Error Handling

| Exception Type      | When Thrown                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `std::bad_alloc`    | If allocation of the internal `Rct2TicketPrivate` object fails due to insufficient memory.   |

> **Note:** If your project uses a custom allocator or Qt containers smart pointers (e.g., `QScopedPointer`), adjust exception guarantees accordingly.

---

## Examples

Below are several practical ways to create and work with an `Rct2Ticket` object using the default constructor.

### 1. Stack-based Instantiation

```cpp
#include "Rct2Ticket.h"

int main()
{
    // Creates a ticket on the stack.
    Rct2Ticket ticket;

    // Hypothetical usage: set an identifier or other fields.
    ticket.setIdentifier("TICKET-2021-001");
    ticket.setPrice(29.99);

    // ... use `ticket` as needed ...
    return 0;
}
```

### 2. Heap-based Instantiation with std::shared_ptr

```cpp
#include <memory>
#include "Rct2Ticket.h"

void processTicket(std::shared_ptr<Rct2Ticket> tkt);

int main()
{
    // Creates a ticket on the heap, managed by a shared_ptr.
    auto ticketPtr = std::make_shared<Rct2Ticket>();

    ticketPtr->setIdentifier("TICKET-HEAP-123");
    ticketPtr->setPrice(49.99);

    processTicket(ticketPtr);
    return 0;
}
```

### 3. Qt-style Scoped Pointer

```cpp
#include <QScopedPointer>
#include "Rct2Ticket.h"

int main()
{
    // Creates a ticket on the heap, managed by QScopedPointer (Qt).
    QScopedPointer<Rct2Ticket> scopedTicket(new Rct2Ticket());
    scopedTicket->setIdentifier("QT-EXAMPLE-456");
    scopedTicket->setPrice(19.95);

    // scopedTicket is automatically deleted when going out of scope.
    return 0;
}
```

---

## Notes

- **PIMPL Idiom**  
  The member `d` (typically a `std::unique_ptr<Rct2TicketPrivate>` or `QScopedPointer<Rct2TicketPrivate>`) hides all private data and implementation, enabling:
  - **Binary compatibility** when internals change.
  - **Faster compilation** since consumers don’t need to recompile when private headers change.
- **Copy & Move Semantics**  
  Ensure you review the copy constructor, copy-assignment operator, move constructor, and move-assignment operator to know whether they perform deep or shallow copies of the private data.
- **Thread Safety**  
  The default constructor itself is thread‑safe (aside from global allocator concerns). However, concurrent access to the same `Rct2Ticket` instance must be synchronized externally if modifications happen from multiple threads.
- **Exception Safety**  
  In low‑memory situations, allocation of `Rct2TicketPrivate` may throw `std::bad_alloc`. If you require a nothrow guarantee, consider using a nothrow new expression or pre‑allocating memory pools.

---

*End of documentation for `Rct2Ticket::Rct2Ticket()`.*

# Rct2Ticket

```markdown
# `Rct2Ticket` Constructor

## Overview
The `Rct2Ticket` constructor initializes a new instance of the `Rct2Ticket` class using a given UIC 918.3 ticket layout. Internally, it allocates a private data structure (PIMPL) and stores a copy of the provided layout. This object serves as the in‑memory representation of a UIC 918.3 “Rct2” ticket, ready for further population or serialization.

---

## Syntax
```cpp
Rct2Ticket::Rct2Ticket(const Uic9183TicketLayout &layout);
```

---

## Parameters

| Parameter | Type                                | Description                                                                 |
|-----------|-------------------------------------|-----------------------------------------------------------------------------|
| `layout`  | `const Uic9183TicketLayout &`       | Reference to a UIC 918.3 ticket layout descriptor. The constructor makes its own copy. |

---

## Return Value
This is a constructor; it does not return a value. Upon successful completion, a fully initialized `Rct2Ticket` object is available for use.

---

## Exceptions / Error Handling

| Exception Type      | Condition                                                                                   |
|---------------------|---------------------------------------------------------------------------------------------|
| `std::bad_alloc`    | Thrown if memory allocation for the private data (`Rct2TicketPrivate`) fails.               |
| Any exception       | Propagated from the copy constructor or assignment operator of `Uic9183TicketLayout`.       |

**Exception Safety Guarantee**:  
- If an exception is thrown during allocation or layout copy, no `Rct2Ticket` object will be constructed (strong guarantee).

---

## Examples

### Example 1 – Basic Construction
```cpp
#include "Rct2Ticket.h"
#include "Uic9183TicketLayout.h"

int main() {
    // 1. Prepare a standard UIC 918.3 ticket layout
    Uic9183TicketLayout layout;
    layout.setTicketType(Uic9183TicketLayout::Rct2);
    layout.setVersion("3.1");
    layout.setNumberOfSections(2);

    // 2. Construct an Rct2Ticket using the layout
    Rct2Ticket ticket(layout);

    // The 'ticket' object now holds a copy of 'layout' and is ready for population.
    return 0;
}
```

### Example 2 – Copying an Existing Layout
```cpp
#include "Rct2Ticket.h"
#include "Uic9183TicketLayout.h"

void generateSpecialTicket(const Uic9183TicketLayout &baseLayout) {
    // Reuse an existing layout template to create a specialized ticket
    Rct2Ticket specialTicket(baseLayout);

    // Modify the specialized ticket (e.g., add fare or passenger data)
    specialTicket.setFare(29.50);
    specialTicket.addPassenger("Doe", "John");

    // Serialize to a byte buffer or write to file
    std::vector<uint8_t> buffer = specialTicket.serialize();
    writeToFile("special_ticket.rct2", buffer);
}
```

---

## Notes
- **PIMPL Idiom**: Internally, `Rct2Ticket` uses a private implementation pointer (`Rct2TicketPrivate`) to hide details and reduce compilation dependencies.
- **Deep Copy**: The provided `Uic9183TicketLayout` is **copied** into the private data; subsequent modifications to the caller’s `layout` object do not affect the `Rct2Ticket` instance.
- **Thread Safety**: Construction is not inherently thread‑safe if multiple threads share and modify the same `Uic9183TicketLayout` instance concurrently. Synchronize externally if needed.
- **Performance**: Copying the layout may involve dynamic allocations proportional to the number of sections and fields. For large or complex layouts, consider move‑semantics if supported in later versions.

---

## See Also
- [`Uic9183TicketLayout`](#) – Definition of the ticket layout descriptor.
- [`Rct2Ticket::serialize()`](#) – Serialize the populated ticket to a byte stream.
- [`Rct2TicketPrivate`](#) – Internal implementation details.
```

# Rct2Ticket

# `Rct2Ticket::Rct2Ticket(const Rct2Ticket&) = default;`

---

## Overview

The copy‑constructor for the `Rct2Ticket` class. This defaulted constructor performs a member‑wise copy of all fields from an existing `Rct2Ticket` instance, allowing you to create a new ticket object as an exact duplicate of another.

By using `= default;`, the compiler generates this constructor automatically. It will be inline and will have the same exception‐safety and `noexcept` guarantees as the copy constructors of all its subobjects.

---

## Syntax

```cpp
class Rct2Ticket {
public:
    Rct2Ticket(const Rct2Ticket&) = default;
    // ...
};
```

---

## Parameters

| Name  | Type                        | Description                               |
| :---: | :-------------------------- | :---------------------------------------- |
| other | `const Rct2Ticket&`         | The source ticket to copy from.           |

---

## Return Value

This is a constructor—it does **not** return a value. Instead, it initializes a new `Rct2Ticket` object as a copy of `other`.

---

## Exceptions / Error Safety

- **Exception Guarantee**: This copy constructor is implicitly `noexcept` if and only if _all_ data members’ copy constructors are themselves `noexcept`.  
- If any member’s copy constructor can throw, then this constructor may also throw.
- No additional runtime errors are introduced by this default implementation beyond those of the member types.

---

## Examples

### Example 1: Simple Copy Construction

```cpp
#include "Rct2Ticket.hpp"

int main() {
    Rct2Ticket original;
//  — configure original (e.g. set fields, reservation data, etc.) —
    
    // Copy-construct a new ticket from the original
    Rct2Ticket copy(original);

    // Both `original` and `copy` now contain the same state
    return 0;
}
```

### Example 2: Copying in a Standard Container

```cpp
#include <vector>
#include "Rct2Ticket.hpp"

void processTickets(std::vector<Rct2Ticket> tickets) {
    // tickets is initialized via copy constructor for each element
    for (const auto& ticket : tickets) {
        // process ticket...
    }
}

int main() {
    Rct2Ticket t1;
    // … populate t1 …

    std::vector<Rct2Ticket> ticketList;
    ticketList.push_back(t1);          // invokes copy constructor
    ticketList.emplace_back(ticketList[0]); // another copy

    processTickets(ticketList);        // copies tickets by value
    return 0;
}
```

---

## Notes

- **Defaulted Implementation**  
  By declaring the copy constructor as `= default;`, you instruct the compiler to generate the standard member‐wise copy logic. There is no additional user‑written code.
  
- **Shallow vs. Deep Copy**  
  The default copy constructor performs a shallow (member‐wise) copy. If `Rct2Ticket` holds raw pointers or non‑copyable resources, you may need to provide a custom copy constructor to manage deep copying or resource ownership correctly.

- **`constexpr` Possibility**  
  If all members of `Rct2Ticket` have `constexpr` copy constructors, this constructor may also become `constexpr`.

- **No Redundancy**  
  Declaring the copy constructor explicitly (even as `= default`) suppresses the implicit generation of the move constructor or move assignment if you declare other special members. Be mindful of the full rule‐of‑five if you later add custom destructor, copy assignment, or move operations.

# isValid

```markdown
# `Rct2Ticket::isValid`

---

## Overview

Checks whether an RCT2 ticket object has been successfully parsed and corresponds to the expected “RCT2” ticket format (allowing for a well‐known typo “RTC2” in some vendors’ exports). Internally, it validates the underlying binary layout and then verifies the ticket’s type string.

---

## Signature

```cpp
bool isValid() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Return Type | Description                                                                                                                                       |
|-------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if the ticket’s internal layout is valid **and** its `type()` is either `"RCT2"` or the common typo `"RTC2"`. `false` otherwise. |

---

## Exceptions / Errors

This function itself does **not** throw any exceptions.  
Any parsing or layout‐validation failures are absorbed by the call to `d->layout.isValid()`, which will simply return `false` on error. Consequently, `isValid()` will return `false` rather than propagating an exception.

---

## Examples

### Example 1: Valid RCT2 ticket

```cpp
#include "Rct2Ticket.h"

int main()
{
    // Load a ticket from disk (assume Rct2Ticket::fromFile handles parsing)
    Rct2Ticket ticket = Rct2Ticket::fromFile("ticket_rct2.dat");

    if (ticket.isValid()) {
        std::cout << "✅ Ticket is a valid RCT2 ticket.\n";
        // Proceed with further processing...
    } else {
        std::cerr << "❌ Invalid ticket format or type.\n";
    }
}
```

### Example 2: Detecting the common “RTC2” typo

```cpp
#include "Rct2Ticket.h"

void processTicket(const std::string &path)
{
    Rct2Ticket ticket = Rct2Ticket::fromFile(path);

    // Some providers export "RTC2" by mistake.
    if (ticket.isValid()) {
        std::cout << "Ticket accepted (either RCT2 or the 'RTC2' typo).\n";
    } else {
        std::cout << "Ticket rejected: not a recognized RCT2 layout/type.\n";
    }
}
```

---

## Notes

- **Layout validation**:  
  The call to `d->layout.isValid()` ensures that the raw/binary structure of the ticket meets the expected schema before any type‐string checks are performed.

- **Type strings**:  
  The code checks for two literal strings:
  - `"RCT2"_L1` – the correct identifier  
  - `"RTC2"_L1` – a legacy typo found in some third‐party ticket exports  
  The `_L1` suffix denotes a lightweight, single‐byte Qt localized string literal (QLatin1String) used for efficient comparisons.

- **Extensibility**:  
  If future variants or other known typos/identifiers must be supported, simply extend the boolean expression in this method.

- **Thread‐safety / constness**:  
  `isValid()` is marked `const` and does not modify the `Rct2Ticket` object. It is safe to call concurrently from multiple threads as long as no other thread is mutating the same ticket instance.
```

---

*Document generated by the Rct2Ticket code‐documentation guidelines.*

# tContextDate(c

```markdown
# `Rct2Ticket::setContextDate`

---

## Overview

The `setContextDate` member function assigns a new context date/time to an existing `Rct2Ticket` instance. Internally, it stores the provided `QDateTime` in the private implementation (pImpl) object so that subsequent operations on the ticket can reference this context timestamp.

```cpp
void Rct2Ticket::setContextDate(const QDateTime &contextDt)
{
    d->contextDt = contextDt;
}
```

---

## Parameters

| Name         | Type            | Description                                              |
|--------------|-----------------|----------------------------------------------------------|
| `contextDt`  | `QDateTime&`    | The new context date/time to associate with the ticket.  |

- Passed by const reference to avoid unnecessary copies while ensuring the original `QDateTime` is not modified.

---

## Returns

**Return Type:** `void`

This function does not return a value.

---

## Exceptions / Errors

- This setter never throws exceptions.
- Responsibility for ensuring `contextDt` is valid (e.g., not an invalid or null `QDateTime`) lies with the caller.
- No error codes or error states are emitted by this method.

---

## Usage Examples

### Example 1: Setting the context date to the current date/time

```cpp
#include <QDateTime>
#include "rct2ticket.h"

int main() {
    Rct2Ticket ticket;
    QDateTime now = QDateTime::currentDateTime();

    ticket.setContextDate(now);
    // The ticket’s context date is now set to the system’s current date/time.
    return 0;
}
```

### Example 2: Parsing an ISO‑formatted string and applying it

```cpp
#include <QDateTime>
#include "rct2ticket.h"

int main() {
    Rct2Ticket ticket;
    QDateTime customDate = QDateTime::fromString("2023-07-31T14:30:00", Qt::ISODate);

    if (customDate.isValid()) {
        ticket.setContextDate(customDate);
        // The ticket’s context date is now 2023-07-31 at 14:30
    } else {
        qWarning() << "Provided date string was invalid.";
    }

    return 0;
}
```

---

## Notes

- **pImpl Idiom**: This method uses the private implementation pointer (`d`) to store data. Callers do not interact with `d` directly.
- **Thread Safety**: Not inherently thread-safe. If multiple threads may modify the same `Rct2Ticket` instance, external synchronization is required.
- **Date Validity**: Although this setter does not enforce validity, it is recommended to check `contextDt.isValid()` before calling to avoid storing an invalid timestamp.
- **Side Effects**: Updating the context date may affect downstream operations such as price calculations, logging, or ticket generation that rely on the ticket’s timestamp.

---
```

# rstDayOfValidity()

I noticed a small discrepancy between your stated method name (`rstDayOfValidity()`) and the snippet (which defines `firstDayOfValidity() const`). Could you please clarify which name you’d like me to document? Once I have that, I’ll proceed with the full Markdown documentation. Thank you!

# pe()

# Rct2Ticket::type

Retrieves the ticket type from the parsed RCT2 ticket layout by inspecting the “ticket type” region in one or more languages.  
It attempts an exact match first, then a loose (substring) match, and finally falls back to scanning *all* fields in the title area for even more creative placements.

---

## Overview

```cpp
Rct2Ticket::Type Rct2Ticket::type() const;
```

The `type()` method reads the ticket‑type text area from the internal `layout` buffer (columns 15–51 in a standard RCT2 ticket image) and maps it to a known `Rct2Ticket::Type` enum.  
It handles the following cases in order:

1. **Exact Match**  
2. **Substring Match**  
3. **Fallback Scan** (all text fields in the title region)  
4. **Unknown** (if no match is found)

This multi‑pass approach accommodates nonstandard ticket providers who may overrun or shift the type string, and also supports an alternate‑language variant of the ticket type.

---

## Parameters

This member function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type                         | Description                                                                                              |
|------------------------------|----------------------------------------------------------------------------------------------------------|
| `Rct2Ticket::Type`           | An enum value representing the recognized ticket type, or `Unknown` if no mapping could be established.  |

---

## Exceptions / Error Handling

This function does **not** throw exceptions on its own.  
- If the internal `d->layout` or the underlying data is malformed, any Qt calls (`text()`, `fields()`, etc.) may trigger their own exceptions/asserts, but `type()` itself does not propagate exceptions.  
- Failing to match any type simply yields `Rct2Ticket::Type::Unknown`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "rct2ticket.h"

int main()
{
    // Assume `parser` has already loaded and parsed the ticket image/layout
    Rct2Ticket ticket = parser.parseTicket("ride_ticket.png");

    // Query the ticket type
    Rct2Ticket::Type ticketType = ticket.type();

    // Act based on the ticket type
    if (ticketType == Rct2Ticket::Type::SeasonPass) {
        std::cout << "This is a season pass.\n";
    }
    else if (ticketType == Rct2Ticket::Type::DayTicket) {
        std::cout << "This is a day ticket.\n";
    }
    else {
        std::cout << "Unrecognized ticket type.\n";
    }

    return 0;
}
```

### Example 2: Switch‑Case on Ticket Type

```cpp
#include "rct2ticket.h"

void handleTicket(const Rct2Ticket &ticket)
{
    switch (ticket.type()) {
        case Rct2Ticket::Type::Child:
            std::cout << "Child ticket – apply child discount.\n";
            break;
        case Rct2Ticket::Type::Adult:
            std::cout << "Adult ticket – full price.\n";
            break;
        case Rct2Ticket::Type::VIP:
            std::cout << "VIP ticket – upgrade privileges.\n";
            break;
        default:
            std::cout << "Unknown ticket type – manual check required.\n";
            break;
    }
}
```

---

## Notes

- **Layout Coordinates**  
  - The code comments refer to columns 15–18 as “blank” and 19–51 as the ticket type region using 1‑based indexing. Internally, a 0‑based API is used:  
    ```cpp
    // (row, column, width, height)
    d->layout.text(0, 14, 38, 1);
    d->layout.text(1, 14, 38, 1);
    ```
- **Whitespace & Case Handling**  
  - Leading/trailing whitespace is trimmed.
  - All internal spaces are removed (`remove(QLatin1Char(' '))`).
  - Comparison is case‑insensitive (`toCaseFolded()`).
- **Language Variants**  
  - The first scan (`typeName1`) reads the primary language line.
  - The second scan (`typeName2`) reads an alternative language line (if present).
- **Matching Strategy**  
  1. **Exact ==** match on `rct2_ticket_type_map.name`  
  2. **Contains** (substring) match on `rct2_ticket_type_map.name`  
  3. **Field scan**: search *every* field in the 2‑row title block for a substring match  
- **Fallback**  
  - If all attempts fail, it returns `Rct2Ticket::Type::Unknown`.
- **Performance Consideration**  
  - In most realistic layouts, the exact or contains match on the two pre‑extracted lines succeeds quickly; only in nonstandard or corrupted layouts does the method scan all title‑block fields.

---

*Document generated on* YYYY‑MM‑DD *by the RCT2 Ticket Parsing Library*

# tle()

```markdown
# `tle()`

## Overview
`tle()` reads the pre‑printed title block of a parsed RCT2 ticket layout and extracts the best available title string in a resilient, context‑aware manner. Because real-world ticket graphics are not always perfectly aligned, the method handles multiple layout fashions—standard, “creative”, and the abbreviated fields used on RCT2 Rail Pass tickets—so that you always get the most meaningful text available.

## Parameters
This method takes **no parameters**.

| Name | Type | Description |
|------|------|-------------|
| —    | —    | —           |

## Returns
| Type | Description |
|------|-------------|
| `QString` | The trimmed title string extracted from the layout. Returns an empty string if no text is present in any of the inspected regions. |

## Exceptions / Errors
This function does **not** throw exceptions on its own.  
- Any errors would originate from underlying Qt string/layout handling (e.g., if `d->layout` is malformed or null), but `tle()` assumes that `d->layout` is valid.
- If no text is found or available, the method simply returns an empty `QString`.

## Examples

### Example 1: Display the Ticket Title
```cpp
Rct2Ticket ticket = parser.parseTicket("entrance_ticket.png");
QString title = ticket.tle();

if (!title.isEmpty()) {
    std::cout << "Ticket title: " << title.toStdString() << "\n";
} else {
    std::cout << "Title could not be determined.\n";
}
```

### Example 2: Use Title in Logging
```cpp
void logTicketInfo(const Rct2Ticket &ticket)
{
    qDebug() << "Processing ticket titled:" << ticket.tle();
    // Further processing depends on title for categorization
}
```

## Notes
- **Layout Handling**  
  - Rail Pass tickets use a shorter, dedicated title field (`text(0, 18, 19, 1)`), so `tle()` reads this when the ticket type is `Rct2Ticket::RailPass`.
  - For standard tickets, the method first checks whether the presumed standard title region (row 0, columns 15–17) is empty. If it is, it fetches longer title strings from row 0 or, if needed, row 1.
  - If neither of the standard title blocks contains text, it falls back to the “creative layout” area (`text(0, 0, 52, 1)`), which covers the entire first row.

- **Whitespace Handling**  
  - All returned strings are trimmed of leading/trailing whitespace to avoid user-visible padding.

- **Robustness**  
  - The method gracefully handles empty or irregular layouts by attempting multiple fallback regions before concluding with an empty string.

- **Related Functions**  
  - `type()` determines the ticket’s type by inspecting similar regions. Together with `tle()`, these methods help reconstruct the human-readable metadata from a parsed RCT2 ticket image.

*Document generated on YYYY-MM-DD by the RCT2 Ticket Parsing Library*
```

# ssengerName()

# `passengerName()`

## Overview
`passengerName()` retrieves the passenger name from the ticket layout data. It accesses a specific position in the layout grid (row 0, column 52, width 19, height 1), trims whitespace, and performs a sanity check to ensure the extracted text is a plausible name (i.e., contains no digits). If the text fails the sanity check, an empty `QString` is returned.

## Parameters
This method takes **no parameters**.

## Returns
- **Type**: `QString`
- **Description**: Returns the trimmed passenger name if it contains only non-digit characters. If digits are present (indicating the data is not a valid passenger name), an empty `QString` is returned.

## Exceptions/Errors
- No explicit exceptions are thrown.
- Implicitly relies on valid layout data; if the layout does not contain the expected region, `d->layout.text(...)` may return an empty string.

## Examples
```cpp
Rct2Ticket ticket = readTicketFromData(data);
QString name = ticket.passengerName();
if (!name.isEmpty()) {
    qDebug() << "Passenger:" << name;
} else {
    qWarning() << "Passenger name is missing or invalid.";
}
```

```cpp
// When generating a boarding pass summary:
QString summary = "Boarding pass for " + ticket.passengerName();
printSummary(summary);
```

## Notes
- The layout coordinates `(0, 52, 19, 1)` are hardcoded and assume a fixed ticket format.
- The sanity check uses `std::any_of` to detect digits, guarding against non-name entries that some providers may place in the same layout cell.
- No localization is performed; the method returns the raw string as extracted.
- Depending on the source ticket format, additional validation (e.g., acceptance of accented characters) may be required.

# tboundDepartureTime()

```markdown
# `Rct2Ticket::outboundDepartureTime`

```cpp
QDateTime outboundDepartureTime() const;
```

---

## Overview

`Rct2Ticket::outboundDepartureTime()` extracts and parses the departure **date** and **time** of the outbound (first) journey from a raw railway ticket layout. Internally, it reads two text regions (time and date) from a pre‐loaded layout model and hands them off to a parsing helper. The result is a fully‑formed `QDateTime` representing when the outbound train departs.

---

## Parameters

This method takes **no** parameters.

| Name | Type     | Description                   |
| ---- | -------- | ----------------------------- |
| —    | —        | (None – data is read from the internal layout) |

---

## Returns

| Type      | Description                                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QDateTime` | A `QDateTime` object representing the outbound departure date and time. <br> If parsing fails (e.g. malformed text, missing fields), the returned `QDateTime` will be invalid (`!isValid()`). |

---

## Exceptions / Error Handling

- **No C++ exceptions are thrown** directly by `outboundDepartureTime()`.
- If the internal call to `d->parseTime(...)` cannot interpret the raw strings:
  - It will return an **invalid** `QDateTime`.
  - Callers should always verify validity with `QDateTime::isValid()` before using the result.

---

## Examples

### Example 1: Simple retrieval and logging

```cpp
#include <QDebug>
#include "rct2ticket.h"

int main()
{
    // Assume `ticket` has been initialized with a valid ticket layout/document.
    Rct2Ticket ticket;
    
    QDateTime departure = ticket.outboundDepartureTime();
    if (departure.isValid()) {
        qDebug() << "Outbound departure is at:"
                 << departure.toString(Qt::ISODate);
    } else {
        qWarning() << "Failed to parse outbound departure time.";
    }
}
```

### Example 2: Comparing departure time to “now”

```cpp
#include <QDateTime>
#include <iostream>
#include "rct2ticket.h"

void checkDelay(const Rct2Ticket &ticket)
{
    QDateTime departure = ticket.outboundDepartureTime();
    if (!departure.isValid()) {
        std::cerr << "Error: Unable to determine departure time." << std::endl;
        return;
    }

    QDateTime now = QDateTime::currentDateTime();
    if (departure > now) {
        std::cout << "Your train departs in "
                  << now.secsTo(departure) / 60
                  << " minutes." << std::endl;
    } else {
        std::cout << "Departure time has already passed." << std::endl;
    }
}
```

---

## Notes

1. **Hard‐coded layout indices**  
   The method reads two text snippets from a 2D layout (row/column grid):
   - **Time**: `d->layout.text(6, 1, 5, 1)`
   - **Date**: `d->layout.text(6, 7, 5, 1)`
   These indices correspond to fixed positions on the ticket form and should only change if the ticket template is updated.

2. **Trimming whitespace**  
   Both fields are trimmed (`.trimmed()`) before parsing to eliminate stray spaces or non‐printable characters.

3. **Delegation to `parseTime()`**  
   The real work is done by `d->parseTime(const QString &timeText, const QString &dateText)`, which:
   - Parses the time (e.g. “14:35” or “1435” depending on locale).
   - Parses the date (e.g. “23.11” or “23/11”).
   - Combines them into a `QDateTime`, inferring the year if necessary.

4. **Time zone & locale**  
   Parsing respects the locale and timezone rules built into `parseTime()`. If your application runs in multiple locales, verify that `parseTime()` handles them as expected.

5. **Thread safety**  
   This method is `const`, but the underlying layout and parser (`d->layout`, `d->parseTime`) must be considered if accessed concurrently from multiple threads.

---

*End of documentation for `Rct2Ticket::outboundDepartureTime()`*  
```

# tboundArrivalTime()

# `Rct2Ticket::outboundArrivalTime`

## Overview
`outboundArrivalTime()` reads and interprets the scheduled **arrival** time of the outbound (first) journey from the ticket’s raw layout. It extracts both the arrival **time** and the associated **date** fragments from predefined cells in the layout, feeds them into the internal parser, and returns a fully formed `QDateTime`. Special handling is included for the “24” placeholder, which signals that no concrete arrival time is present (e.g., the ticket is valid until the end of service rather than anchored to a specific arrival moment).

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| — | — | This method takes **no** parameters; it reads the necessary data directly from the stored ticket layout representation. |

## Returns

| Type | Description |
| --- | ----------- |
| `QDateTime` | A `QDateTime` representing the parsed arrival date and time. If parsing fails or the layout indicates “24” (a placeholder meaning “end of validity”), an **invalid** `QDateTime` is returned. |

## Exceptions / Errors

- No C++ exceptions are thrown directly by this method.
- If the retrieved strings cannot be parsed, `d->parseTime()` will return an invalid `QDateTime`. Callers should verify validity with `QDateTime::isValid()` before using the result.
- When the time field starts with `"24"` (a placeholder for “valid until end of period”), the method returns an invalid `QDateTime` to signal that no actual arrival instant exists.

## Examples

### Example 1: Logging outbound arrival time

```cpp
#include <QDebug>
#include "rct2ticket.h"

void logArrival(const Rct2Ticket &ticket)
{
    QDateTime arrival = ticket.outboundArrivalTime();
    if (arrival.isValid()) {
        qDebug() << "Outbound arrival is scheduled at"
                 << arrival.toString(Qt::ISODate);
    } else {
        qDebug() << "Arrival time could not be determined.";
    }
}
```

### Example 2: Comparing arrival to departure

```cpp
#include <QDateTime>
#include <iostream>
#include "rct2ticket.h"

void printJourneyDuration(const Rct2Ticket &ticket)
{
    QDateTime departure = ticket.outboundDepartureTime();
    QDateTime arrival = ticket.outboundArrivalTime();

    if (!departure.isValid() || !arrival.isValid()) {
        std::cerr << "Unable to compute journey duration (invalid times)." << std::endl;
        return;
    }

    if (arrival < departure) {
        std::cerr << "Arrival time appears earlier than departure; check if overnight crossing is handled correctly." << std::endl;
        return;
    }

    qint64 minutes = departure.secsTo(arrival) / 60;
    std::cout << "Outbound journey duration: " << minutes << " minutes." << std::endl;
}
```

## Notes

1. **Hard-coded layout indices**  
   The method accesses two specific regions of the ticket layout grid:
   - **Arrival time**: `d->layout.text(6, 58, 5, 1)`
   - **Arrival date**: `d->layout.text(6, 52, 5, 1)`
   These positions must align with the ticket template; changes to the form require updating the indices here.

2. **Whitespace trimming**  
   Both strings are trimmed (`.trimmed()`) before parsing to avoid issues with stray spaces or unprintable characters.

3. **Special “24” placeholder**  
   If the time string begins with `"24"` (e.g., “24:00”), the method assumes this is a placeholder meaning “valid until end of validity” rather than a concrete arrival time and returns an invalid `QDateTime`.

4. **Year rollover handling**  
   After parsing, if the arrival `QDateTime` is valid but occurs before the departure time, it is assumed the trip crosses into the next calendar year and one year is added to the arrival date (`dt.addYears(1)`).

5. **Delegate parsing logic**  
   The bulk of the parsing work is handled by `d->parseTime()`, which must understand the locale-specific time/date formats used on the ticket.

6. **Thread safety**  
   While the method is `const`, accessing `d->layout` and `d->parseTime()` must be synchronized externally if multiple threads operate on the same ticket instance.

*End of documentation for `Rct2Ticket::outboundArrivalTime()`*

# t2Clean(c

# `rct2Clean`

> **Note:** This function is declared `static` in the translation unit where it lives, meaning it has internal linkage and is not exposed outside that source file.

---

## Overview

The `rct2Clean` utility inspects an input `QString` and “cleans” it by checking whether the string consists **solely** of the asterisk character (`'*'`). In many data‐exchange or form‐filling workflows, `'*'` is used as a placeholder to denote “unset” or “not provided.” If the entire string is just one or more `'*'` characters (or even an empty string), `rct2Clean` will return an empty `QString`. Otherwise, it leaves the string intact.

---

## Function Signature

```cpp
static QString rct2Clean(const QString &s);
```

---

## Parameters

| Parameter | Type            | Description                                                                 |
| :-------- | :-------------- | :-------------------------------------------------------------------------- |
| `s`       | `const QString&` | The input string to be examined and potentially “cleaned.”                  |

---

## Returns

| Return Type | Description                                                                                                                                                                                   |
| :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `QString`   | - If `s` consists **exclusively** of one or more `'*'` characters (or if `s` is empty), returns an empty `QString` (`""`).<br>- Otherwise, returns `s` unchanged. |

---

## Exceptions / Errors

- This function **does not** throw exceptions.
- It relies on Qt containers and the C++ Standard Library only; there are no runtime error conditions beyond the normal behavior of `QString` and `std::all_of`.
- Passing a default‐constructed (null) `QString` is treated the same as an empty string and results in an empty return value.

---

## Complexity

- **Time Complexity:** O(n), where n = `s.length()`, since each character is inspected once.
- **Space Complexity:** O(1) extra (excluding the space for the returned `QString` itself).

---

## Examples

### Example 1: String of Asterisks → Empty String

```cpp
QString input = "*****";
QString cleaned = rct2Clean(input);
// cleaned.isEmpty() == true
```

### Example 2: Empty String → Empty String

```cpp
QString input = "";
QString cleaned = rct2Clean(input);
// cleaned.isEmpty() == true
```

### Example 3: Mixed Characters → Unchanged

```cpp
QString input = "*User123*";
QString cleaned = rct2Clean(input);
// cleaned == "*User123*"
```

### Example 4: Regular Text → Unchanged

```cpp
QString input = "Hello, World!";
QString cleaned = rct2Clean(input);
// cleaned == "Hello, World!"
```

---

## Notes

1. **Placeholder Semantics**  
   The asterisk (`'*'`) is commonly chosen in certain data‐entry or reporting contexts as a sentinel for “no value” or “not set.” This helper function centralizes that logic.

2. **Empty vs. Null**  
   A default-constructed `QString()` is considered empty, so it also yields an empty result. No distinction is made between empty and null `QString` here.

3. **Character Comparison**  
   We use `QLatin1Char('*')` to compare each `QChar` in a fast, Latin‑1–aware manner.

4. **`static` Linkage**  
   Because the function is declared `static` at file scope, it cannot be called from other translation units. If you need broader access, remove the `static` keyword or move it into an appropriate class/namespace.

5. **Alternative Approaches**  
   - You could check using a regular expression (`^\\*+$`), but that introduces regex overhead.  
   - A loop that bails early on the first non-`*` character would achieve the same effect with minimal branching.

---

**Author:** Expert Software Engineer  
**Date:** 2023‑XX‑XX  
**License:** As per project conventions.

# tboundDepartureStation()

# Rct2Ticket::outboundDepartureStation

```cpp
QString Rct2Ticket::outboundDepartureStation() const;
```

## Overview

Parses and returns the **outbound departure station** name from a parsed RCT2 ticket layout.  
Most RCT2 tickets print the departure‐station string in a dedicated text field at a fixed location. This method:

1. **Skips** station lookup for rail passes (they do not carry a defined “departure station” field).  
2. Attempts to locate a **contained field** at the “official” station‑name coordinates.  
3. If that field is present as a single multi‑part piece, returns its cleaned text.  
4. Otherwise, falls back to reading the raw text region at a slightly expanded coordinate window.  
5. Always runs the extracted text through `rct2Clean()` to normalize whitespace and strip non‑printable characters.

---

## Parameters

This member function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type           | Description                                                                                   |
|:---------------|:----------------------------------------------------------------------------------------------|
| `QString`      | The cleaned outbound departure station string.                                                |
|                | If the ticket type is `RailPass` **or** no station name is found, returns an empty `QString`. |

---

## Exceptions / Error Handling

- This function does **not** throw exceptions on its own.
- If the internal layout data is severely malformed, Qt’s own APIs (e.g. `layout.containedFields()` or `layout.text()`) may assert or throw—but this method does not catch or rethrow them.
- A missing or unrecognized departure‐station simply results in an empty `QString`.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "rct2ticket.h"
#include <QDebug>

void printDepartureStation(const Rct2Ticket &ticket)
{
    QString station = ticket.outboundDepartureStation();
    if (station.isEmpty()) {
        qDebug() << "No outbound departure station found.";
    } else {
        qDebug() << "Outbound Departure Station:" << station;
    }
}

// ...
Rct2Ticket ticket = parser.parseTicket("ride_ticket.png");
printDepartureStation(ticket);
```

### Example 2: Handling Rail Passes

```cpp
#include "rct2ticket.h"
#include <iostream>

int main()
{
    Rct2Ticket pass = parser.parseTicket("rail_pass.png");
    // Rail passes do not carry a departure station:
    QString station = pass.outboundDepartureStation();
    if (station.isEmpty()) {
        std::cout << "Rail pass – no departure station recorded.\n";
    } else {
        std::cout << "Departure station: " << station.toStdString() << "\n";
    }
    return 0;
}
```

---

## Notes

### Layout Coordinate Details

- **Primary field scan** uses **(row 6, column 13, width 17, height 1)** per the RCT2 spec, via:
  ```cpp
  d->layout.containedFields(6, 13, 17, 1);
  ```
- **Fallback raw read** expands the window by one column on each side:
  ```cpp
  d->layout.text(6, 12, 18, 1);
  ```

### Cleaning & Normalization

All extracted text is passed through `rct2Clean()`, which typically:

1. Trims leading/trailing whitespace.
2. Collapses consecutive internal spaces.
3. Removes or replaces non‑printable characters.

### Interaction with `type()`

```cpp
if (type() == Rct2Ticket::Type::RailPass) {
    return {};
}
```
Tickets recognized as a **RailPass** — which inherently lack an “outbound departure station” field — immediately return an empty string.

---

*Document generated by the RCT2 Ticket Parsing Library*

# tboundArrivalStation()

# `Rct2Ticket::outboundArrivalStation`

Retrieves the **arrival station** printed on an outbound ticket (i.e. the destination of travel).  
If the ticket is a Rail Pass, no arrival station is printed, and an empty string is returned.

---

## Declaration

```cpp
QString Rct2Ticket::outboundArrivalStation() const;
```

---

## Overview

The `outboundArrivalStation()` member function reads a fixed region of the internal ticket layout buffer and returns the textual content of the “Arrival Station” field for outbound journeys. This field is only valid for non‑Rail‑Pass ticket types; if the ticket type is `RailPass`, the function returns an empty `QString`.

---

## Parameters

This method takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type       | Description                                                                                               |
|:-----------|:----------------------------------------------------------------------------------------------------------|
| `QString`  | The cleaned (trimmed, control‑code‑stripped) arrival station text for outbound tickets, or an empty string for rail passes. |

---

## Exceptions / Error Handling

This function does **not** throw exceptions on its own.  
- If the internal layout buffer (`d->layout`) is malformed, Qt’s own error/assertion machinery may trigger, but `outboundArrivalStation()` does not explicitly propagate exceptions.  
- For `RailPass` tickets, the method simply returns an empty `QString` rather than trying to parse layout data.

---

## Examples

### Example 1: Simple Retrieval

```cpp
#include "rct2ticket.h"

int main()
{
    // Assume 'ticket' has been parsed elsewhere
    Rct2Ticket ticket = parser.parseTicket("ticket_daytrip.png");

    // Print the arrival station if this is not a Rail Pass
    QString station = ticket.outboundArrivalStation();
    if (!station.isEmpty()) {
        qDebug() << "Outbound arrival station:" << station;
    } else {
        qDebug() << "No arrival station (Rail Pass or unknown layout).";
    }

    return 0;
}
```

### Example 2: Guarding by Ticket Type

```cpp
#include "rct2ticket.h"

void displayJourney(const Rct2Ticket &ticket)
{
    using Type = Rct2Ticket::Type;

    // Only non-Rail-Pass tickets carry an arrival station for outbound trips
    if (ticket.type() != Type::RailPass) {
        QString dest = ticket.outboundArrivalStation();
        std::cout << "Traveling to: " << dest.toStdString() << std::endl;
    }
    else {
        std::cout << "Rail pass detected—no destination printed on outbound stub." << std::endl;
    }
}
```

---

## Notes

- **Layout Coordinates**  
  - Reads text at row 6, column 34, width 17, height 1 of the ticket image buffer:  
    ```cpp
    d->layout.text(6, 34, 17, 1)
    ```
- **Cleaning & Trimming**  
  - The raw `QString` from `layout.text()` is `.trimmed()` first to remove leading/trailing whitespace.  
  - `rct2Clean()` is then applied to strip out any internal control codes or non‑printable characters.
- **Rail Pass Special Case**  
  - For tickets identified as `RailPass`, the function skips layout parsing altogether and returns an empty `QString`.
- **Dependency**  
  - Relies on `Rct2Ticket::type()` (to detect `RailPass`) and the helper `rct2Clean(const QString&)` to sanitize the extracted text.
- **Performance**  
  - This is a simple read–clean–return operation; it has negligible overhead compared to the overall ticket‑parsing process.  

---

*Document generated on* YYYY‑MM‑DD *by the RCT2 Ticket Parsing Library*

# tboundClass()

```markdown
# `Rct2Ticket::outboundClass()`

## Overview

The `outboundClass()` member function retrieves and cleans the ticketing class code for the outbound segment of an RCT2‐formatted ticket. Internally, it reads a fixed‐position field from the ticket layout, trims any extraneous whitespace, and applies a cleaning routine to normalize or strip unwanted control characters.

---

## Prototype

```cpp
QString Rct2Ticket::outboundClass() const;
```

---

## Parameters

This method does **not** take any parameters.

---

## Returns

| Type     | Description                                                                                  |
|----------|----------------------------------------------------------------------------------------------|
| `QString`| The cleaned, trimmed ticket class code (usually a 1–2 character IATA booking class).        |

If the underlying layout field is empty or uninitialized, it returns an empty `QString`.

---

## Exceptions / Error Handling

- **No exceptions** are thrown directly by `outboundClass()`.
- A segmentation fault or access violation **may occur** if the internal data pointer (`d`) or `d->layout` is not properly initialized before calling this method.
- Be aware that malformed RCT2 data may result in unexpected or empty return values. Always validate the returned string before using it in business logic.

---

## Usage Examples

### Example 1: Simple Retrieval and Logging

```cpp
#include <QDebug>
#include "rct2ticket.h"

void printOutboundClass(const Rct2Ticket &ticket)
{
    QString cls = ticket.outboundClass();
    if (!cls.isEmpty()) {
        qDebug() << "Outbound booking class:" << cls;
    } else {
        qDebug() << "Outbound booking class not found or empty.";
    }
}
```

### Example 2: Conditional Processing in a Reservation Workflow

```cpp
#include "rct2ticket.h"
#include <iostream>

void processTicket(const Rct2Ticket &ticket)
{
    QString cls = ticket.outboundClass().toUpper();

    if (cls == "J" || cls == "C") {
        std::cout << "Premium cabin class detected ("
                  << cls.toStdString() << "). Up-sell lounge access." 
                  << std::endl;
    } else if (cls.isEmpty()) {
        std::cout << "No outbound class information available." << std::endl;
    } else {
        std::cout << "Economy or other class: "
                  << cls.toStdString() << std::endl;
    }
}
```

---

## Notes

1. **Field Offsets**  
   The hard‐coded indices `(6, 66, 5, 1)` correspond to the outbound class location in the RCT2 layout specification:
   - **Row**: 6  
   - **Column**: 66  
   - **Width**: 5 characters  
   - **Lines**: 1

2. **String Cleaning**  
   The call to `rct2Clean(...)` standardizes the raw field by:
   - Removing control characters  
   - Collapsing multiple spaces  
   - Converting non‑printable glyphs to a consistent form  

3. **Data Availability**  
   Before invoking `outboundClass()`, ensure that the ticket has been loaded or parsed successfully so that `d->layout` is properly populated.

4. **Future Maintenance**  
   If the RCT2 layout specification changes, or additional cabin‐class subfields are introduced, the hard‐coded offsets and/or the cleaning logic may require updating.

---

*Document generated by the Engineering Documentation Team.*
```

# turnDepartureTime()

```markdown
# `Rct2Ticket::returnDepartureTime()`

Retrieves and parses the departure date/time for a ticket from its internal layout fields.

---

## Overview

The `returnDepartureTime()` method is a member of the `Rct2Ticket` class. It reads two text fields from the ticket’s underlying layout (one containing the date, the other containing the time), trims any surrounding whitespace, and passes them to the internal parser (`d->parseTime`) to produce a single `QDateTime` object representing the departure moment.

---

## Function Signature

```cpp
QDateTime Rct2Ticket::returnDepartureTime() const;
```

---

## Parameters

This function takes **no** explicit parameters.

> **Note:** Internally, it uses the private data pointer `d` and its `layout` member to fetch text at coordinate positions `(7,1,5,1)` for the date and `(7,7,5,1)` for the time.

---

## Returns

| Type         | Description                                                                 |
|--------------|-----------------------------------------------------------------------------|
| `QDateTime`  | A `QDateTime` object representing the parsed departure date and time.       |

- If the textual fields are empty, malformed, or cannot be parsed correctly, the returned `QDateTime` will be invalid. You can check this by calling [`QDateTime::isValid()`](https://doc.qt.io/qt-5/qdatetime.html#isValid).

---

## Exceptions / Errors

This function itself does **not** throw C++ exceptions. Instead, it relies on its internal parser:

- **Invalid/Unparsable Text**  
  If `d->parseTime()` cannot interpret the supplied date or time strings, it will typically return an invalid `QDateTime`.
- **Out-of‑Bounds Layout Access**  
  If the layout grid has fewer rows or columns than expected, `layout.text()` may return an empty `QString`, leading to an invalid date/time.

---

## Usage Examples

### Example 1: Simple Retrieval

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "Rct2Ticket.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Assume ticket is already populated from a file or buffer
    Rct2Ticket ticket;
    // ... code that sets up ticket layout ...

    QDateTime departure = ticket.returnDepartureTime();
    if (departure.isValid()) {
        qDebug() << "Departure Time:" << departure.toString(Qt::ISODate);
    } else {
        qWarning() << "Failed to parse departure time from ticket.";
    }

    return 0;
}
```

### Example 2: Integrating with a Scheduling Module

```cpp
#include "Rct2Ticket.h"
#include "ScheduleManager.h"

void scheduleDeparture(const Rct2Ticket &ticket, ScheduleManager &manager)
{
    QDateTime depTime = ticket.returnDepartureTime();
    if (!depTime.isValid()) {
        throw std::runtime_error("Invalid departure time in Rct2Ticket");
    }
    // Add to a centralized schedule
    manager.addDeparture(depTime, ticket.id());
}
```

---

## Notes

- **Layout Coordinates**  
  The hard‑coded grid coordinates `(7,1,5,1)` and `(7,7,5,1)` correspond to the specific positions in the ticket’s text layout where departure date and time are printed. Changes to the layout format or grid indexing will require updating these coordinates.
- **Trimming Whitespace**  
  Both extracted strings are `.trimmed()` to remove leading/trailing spaces or control characters before parsing.
- **Private Data Pointer (`d`)**  
  The implementation assumes `d` is a valid private-data pointer (p‑impl idiom). Ensure the object is properly initialized before calling this method.
- **Time Zone Handling**  
  `d->parseTime()` is responsible for interpreting the date/time in the correct time zone. Review its implementation if you need custom time‑zone support.

---

*Document generated on* `YYYY-MM-DD`  
*Author:* Expert Software Engineer  
```

# turnArrivalTime()

# `Rct2Ticket::returnArrivalTime()`

Retrieves and parses the arrival date/time for a ticket from its internal layout fields.  
It handles a special “24”‑hour placeholder (indicating the end of validity rather than an actual arrival), and it adjusts the year in case the parsed arrival time falls before the departure time (to accommodate year‑crossing journeys).

---

## Function Signature

```cpp
QDateTime Rct2Ticket::returnArrivalTime() const;
```

---

## Overview

- **Purpose**  
  Reads two text segments from the ticket’s layout—one for the arrival **date** and one for the arrival **time**—and combines them into a single `QDateTime`.  
- **Special Cases**  
  1. If the time field starts with `"24"`, this is a dummy placeholder denoting “end of validity” (no real arrival); the function immediately returns an invalid/empty `QDateTime`.  
  2. If the parsed arrival moment is **before** the departure time, it is assumed the journey spans into the next calendar year and the year is incremented by one.

---

## Parameters

This method takes **no** explicit parameters. Internally it uses the private implementation pointer `d` and its `layout` member to fetch text regions:

| Field       | Layout Coordinates | Meaning            |
|-------------|--------------------|--------------------|
| **Date**    | `(7, 52, 5, 1)`    | Arrival date text  |
| **Time**    | `(7, 58, 5, 1)`    | Arrival time text  |

Both strings are trimmed of leading/trailing whitespace before further processing.

---

## Returns

| Type        | Description                                                                                   |
|-------------|-----------------------------------------------------------------------------------------------|
| `QDateTime` | A `QDateTime` object representing the parsed arrival date and time, or an **invalid** one if: <br>• The time placeholder `"24"` is detected. <br>• Parsing fails (malformed/empty text). |

You can test for validity by calling [`QDateTime::isValid()`](https://doc.qt.io/qt-5/qdatetime.html#isValid).

---

## Exceptions / Errors

This function does **not** throw C++ exceptions. Instead, error conditions manifest as an **invalid** `QDateTime`:

| Condition                              | Result                                                           |
|----------------------------------------|------------------------------------------------------------------|
| Layout indices out of bounds           | `layout.text()` returns empty → parse → **invalid** `QDateTime`  |
| Encountered “24”‑hour placeholder      | Immediate return of **invalid** `QDateTime`                      |
| Malformed or unparsable date/time text | `d->parseTime()` returns **invalid** `QDateTime`                 |

---

## Usage Examples

### Example 1: Basic Retrieval and Validation

```cpp
#include <QCoreApplication>
#include <QDebug>
#include "Rct2Ticket.h"

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // Assume ticket is populated (e.g. read from a file or buffer)
    Rct2Ticket ticket;
    // ... code that initializes ticket layout ...

    QDateTime arrival = ticket.returnArrivalTime();
    if (arrival.isValid()) {
        qDebug() << "Arrival Time:" << arrival.toString(Qt::ISODate);
    } else {
        qWarning() << "No valid arrival time found for this ticket.";
    }

    return 0;
}
```

---

### Example 2: Handling the “End‑of‑Validity” Placeholder

```cpp
Rct2Ticket ticket;
// ... set up ticket so that layout.text(7,58,5,1) yields "24:00" ...
QDateTime arrival = ticket.returnArrivalTime();

if (!arrival.isValid()) {
    // The “24” prefix indicates this ticket has no concrete arrival—
    // it’s just valid until the end of the day (or beyond).
    qInfo() << "This ticket does not specify a concrete arrival time.";
}
```

---

### Example 3: Integrating into a Schedule Manager

```cpp
#include "Rct2Ticket.h"
#include "ScheduleManager.h"

void addArrivalToSchedule(const Rct2Ticket &ticket, ScheduleManager &mgr)
{
    QDateTime arrTime = ticket.returnArrivalTime();
    if (!arrTime.isValid()) {
        throw std::runtime_error("Invalid arrival time in Rct2Ticket");
    }

    mgr.scheduleArrival(arrTime, ticket.id());
}
```

---

## Notes & Implementation Details

- **PIMPL Idiom**  
  This method relies on the private-data pointer (`d`) being properly initialized.  
- **Layout Coordinates**  
  The hard‑coded grid indices `(7,52,5,1)` and `(7,58,5,1)` correspond to the ticket’s text layout. Any change in the underlying format/layout requires updating these values.  
- **Whitespace Trimming**  
  Both the date and time substrings are `.trimmed()` to remove leading/trailing spaces or control characters prior to parsing.  
- **Year Rollover Logic**  
  If the parsed arrival `QDateTime` is valid but strictly earlier than the departure time (`returnDepartureTime()`), one year is added to the arrival—useful for multi‑year validity spans (e.g., end‑of‑year tickets).  
- **Time‑Zone Awareness**  
  The actual interpretation of date/time strings (including time zones) is delegated to `d->parseTime()`. Consult its documentation if custom time‑zone handling is required.

---

*Document generated on* `YYYY-MM-DD`  
*Author:* Expert Software Engineer

# turnDepartureStation()

```markdown
# `Rct2Ticket::returnDepartureStation()`

## Overview
Retrieves the parsed **departure station** name from the internal RCT2 ticket layout buffer.  
The function reads the single-line field where the departure station is expected to appear (around row 7, column 12 of the layout grid) and returns it as a cleaned, trimmed `QString`—**unless** the ticket type is `RailPass`, in which case there is no departure station and an empty string is returned.

## Parameters
This method takes **no parameters**.

| Name | Type | Description |
|:----:|:----:|:-----------|
| — | — | — |

## Returns
| Type | Description |
| --- | ----------- |
| `QString` | The trimmed and cleaned departure station text that was parsed from the ticket layout, or an empty string if the ticket type is `RailPass` (which does not carry station-specific routes). |

## Exceptions / Errors
This method does **not** throw exceptions directly.  
- If the underlying layout buffer `d->layout` is corrupted, any Qt accessors such as `text()` may assert or throw; this function does not add additional safeguards.  
- No explicit error codes are emitted—failure to find a station is simply represented by either an empty string or the `RailPass` shortcut.

## Examples

### Example 1: Basic usage
```cpp
Rct2Ticket ticket = parser.parseTicket("ride_ticket.png");
QString departure = ticket.returnDepartureStation();
if (!departure.isEmpty()) {
    qDebug() << "Departure station:" << departure;
} else {
    qDebug() << "Departure station is not available for this ticket type.";
}
```

### Example 2: Guarding against RailPass tickets
```cpp
void printRoute(const Rct2Ticket &ticket)
{
    QString departure = ticket.returnDepartureStation();
    if (departure.isEmpty()) {
        qInfo() << "No departure station (rail pass).";
    } else {
        qInfo() << "Route starts at" << departure;
    }
}
```

## Notes
- The method only reads the region that historically contains the departure station (`layout.text(7, 12, 18, 1)`).  
- The extracted string is trimmed and passed through `rct2Clean()` to normalize whitespace and remove any scan artifacts before returning.  
- Because some RCT2 layouts break the documented field positions, the comment indicates that the “1990 spec” positions do not always match real data, but position `text(7, 12, 18, 1)` has proven reliable enough for this extractor.  
- Rail passes are recognized via `type()`; when the type equals `RailPass`, no station is returned even if some text exists in that slot.

# turnArrivalStation()

```markdown
# `turnArrivalStation()`

### Overview
`turnArrivalStation()` extracts the formatted arrival station name from a parsed RollerCoaster Tycoon 2 ticket layout. It reads the predefined region dedicated to the arrival station label, trims whitespace, and applies `rct2Clean()` to normalize the text (remove stray marks, fix capitalization, etc.). To avoid misleading data, the function returns an empty string when the ticket is recognized as a `RailPass`, since those layouts do not populate the arrival station field.

### Parameters
This member function takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| — | — | — |

### Returns
| Type | Description |
|------|-------------|
| `QString` | The cleaned arrival station text if the ticket isn’t a `RailPass`; otherwise an empty string. |

### Exceptions / Errors
This function does **not** throw exceptions on its own.

- If the underlying `d->layout` buffer is malformed, Qt’s `text()` or `trimmed()` helpers may assert or propagate their own errors, but `turnArrivalStation()` performs no additional error handling.
- When the ticket type cannot be determined reliably (e.g., due to layout corruption), `type()` may return `Unknown`. In such cases, the function still attempts to read the arrival station; no exception is raised.

### Examples

#### Example 1: Reading the arrival station from a standard ticket
```cpp
#include "rct2ticket.h"

void printArrival(const Rct2Ticket &ticket)
{
    if (ticket.type() != Rct2Ticket::Type::RailPass) {
        QString arrival = ticket.turnArrivalStation();
        qDebug() << "Arrival station:" << (arrival.isEmpty() ? "Unknown" : arrival);
    } else {
        qDebug() << "Rail pass tickets do not include an arrival station.";
    }
}
```

#### Example 2: Safe handling when the ticket might be a Rail Pass
```cpp
#include "rct2ticket.h"

QString getArrivalForDisplay(const Rct2Ticket &ticket)
{
    QString station = ticket.turnArrivalStation();
    return station.isEmpty() ? QStringLiteral("Arrival station not available") : station;
}
```

### Notes
- **Layout Coordinates**: The function reads from `d->layout.text(7, 34, 17, 1)`. The coordinates correspond to the single row and column block where the arrival station is rendered in standard RCT2 ticket images.
- **Rail Passs**: Rail pass tickets repurpose this area (or leave it blank), so `turnArrivalStation()` pre-checks `type()` against `Rct2Ticket::Type::RailPass`. When a match is found, the method skips the layout read and immediately returns an empty `QString`.
- **Normalization**: Before returning the field, the text is trimmed of whitespace and passed through `rct2Clean()`, aligning it with other normalized fields (e.g., stripping diacritics or unprintable characters).
- **Empty Results**: An empty string does not necessarily mean the layout reading failed. It can also mean the arrival station truly is blank (e.g., for custom tickets or corrupted scans) or the ticket is a rail pass.
```

# turnClass()

# `Rct2Ticket::returnClass() const`

```cpp
QString Rct2Ticket::returnClass() const
{
    return rct2Clean(d->layout.text(7, 66, 5, 1).trimmed());
}
```

---

## Overview

`returnClass()` extracts the “class” field from a RollerCoaster Tycoon‑2 ticket layout, trims any leading/trailing whitespace, and performs cleanup of any non‑printable or stray characters. Internally, it reads a fixed rectangle of text (row 7, column 66, width 5, height 1) from the ticket’s raw layout data, then passes the result through `rct2Clean()` to ensure it’s safe for display or further processing.

---

## Parameters

This method is a **const** member function and takes **no** parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| –         | –    | – |

---

## Returns

| Return Type | Description |
|:-----------:|:-----------|
| `QString`   | A cleaned, trimmed string representing the ticket’s class code. If the layout cell is empty or only contains whitespace/non‑printable characters, an empty `QString` is returned. |

---

## Exceptions / Errors

- **Segmentation fault**: If the private data pointer (`d`) or its `layout` member is null or uninitialized, calling `text()` may crash. Ensure the `Rct2Ticket` instance has been properly loaded or initialized before invoking this method.
- **Out‑of‑range**: If the layout’s dimensions are smaller than the rectangle `(7, 66, 5, 1)`, `text()` may return an empty string or trigger an assert in debug builds of the layout subsystem.

> **Note:** `rct2Clean()` itself should not throw exceptions under normal operation. It merely strips or replaces control characters and normalizes encoding quirks.

---

## Examples

### Example 1 – Simple console debug

```cpp
#include <QDebug>
#include "Rct2Ticket.h"

void printTicketClass(const Rct2Ticket &ticket) {
    QString cls = ticket.returnClass();
    if (cls.isEmpty()) {
        qDebug() << "No class code found in ticket.";
    } else {
        qDebug() << "Ticket class:" << cls;
    }
}

// Usage
Rct2Ticket myTicket;
myTicket.loadFromFile("example.rct2");  // hypothetical loader
printTicketClass(myTicket);
```

### Example 2 – Displaying in a Qt widget

```cpp
#include <QLabel>
#include "Rct2Ticket.h"

void setupTicketClassLabel(QLabel *label, const Rct2Ticket &ticket) {
    // Set a default if empty
    QString cls = ticket.returnClass();
    label->setText(cls.isEmpty() ? QStringLiteral("N/A") : cls);
    label->setToolTip(tr("Ticket Class (raw code at layout 7×66)"));
}

// Usage in a dialog constructor
// QLabel *classLabel = new QLabel(this);
// setupTicketClassLabel(classLabel, loadedTicket);
```

---

## Notes

- **Hard‑coded layout offsets**  
  The rectangle `(7, 66, 5, 1)` is specific to the internal ticket format (row 7, column 66, width 5 characters, height 1 line). Changing the ticket file format or using a different layout will require updating these magic numbers.

- **`rct2Clean()` behavior**  
  This helper function typically:
  - Replaces or removes non‑ASCII/control characters.
  - Collapses multiple spaces.
  - Fixes encoding glitches specific to RCT2 data files.

- **Thread safety**  
  `returnClass()` itself does not modify shared state, but the underlying `d->layout` should not be mutated concurrently by another thread while you call this method.

- **Performance**  
  Because the function creates temporary `QString`s (via `trimmed()` and `rct2Clean()`), calling it in a tight loop may incur allocations. Cache the result if you need to query the same ticket many times.

---

*End of documentation for `Rct2Ticket::returnClass()`*

# ainNumber()

```markdown
# `Rct2Ticket::trainNumber()`

## Overview
`trainNumber()` extracts the human-readable train designation printed on reservation-style RCT2 tickets (e.g., “ICE 123”, “RJ 45”). It only applies to ticket types that involve seat/transport reservations (`Reservation`, `TransportReservation`, `Upgrade`). The method first tries to read the captured reservation-specific fields (`train_category` + `train_number`). If those fields are empty, it falls back to the raw layout blocks (columns in the reservation area), carefully handling cases where the train number bleeds into the adjacent field (common on ÖBB IRT/RES layouts). It then reconstructs the category + number string or returns whatever number information is available. Non-reservation ticket types simply return an empty string.

## Parameters
This method does **not** accept any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

## Returns
| Type | Description |
|------|-------------|
| `QString` | The formatted train number (e.g., `"ICE 002"`, `"RJ 52"`). If no train information is available (non-reservation tickets or missing fields), returns an empty string. |

## Exceptions / Errors
- This method does **not** throw exceptions itself.
- Any issues arise only from underlying Qt calls (`d->reservationPatternCapture`, `d->layout.text`, etc.); misconfigured or malformed layouts might cause those lower-level helpers to behave unexpectedly, but `trainNumber()` contains no explicit error handling beyond returning an empty string when content is missing.

## Examples

### Example 1: Displaying the Train Number for Reservation Tickets
```cpp
#include "rct2ticket.h"
#include <iostream>

void printTrainNumber(const Rct2Ticket &ticket)
{
    const QString train = ticket.trainNumber();
    if (!train.isEmpty()) {
        std::cout << "Train: " << train.toStdString() << '\n';
    } else {
        std::cout << "No train number found (ticket is not a reservation type or data missing)." << '\n';
    }
}
```

### Example 2: Filtering Only Reservation Tickets with Valid Train Data
```cpp
#include "rct2ticket.h"

bool hasValidTrainInfo(const Rct2Ticket &ticket)
{
    // Only reservation-related ticket types have train numbers
    const auto type = ticket.type();
    if (type == Rct2Ticket::Reservation ||
        type == Rct2Ticket::TransportReservation ||
        type == Rct2Ticket::Upgrade) {
        return !ticket.trainNumber().isEmpty();
    }
    return false;
}
```

## Notes
- **Reservation Pattern Capture First**  
  The method prioritizes data captured via `d->reservationPatternCapture(u"train_number")` / `train_category`, ensuring it favors explicit matches over layout guessing.
- **Layout Coordinates**  
  Fallback fields are fetched from the ticket layout (rows/columns near the reservation area):  
  - Category: `d->layout.text(8, 13, 3, 1)`  
  - Number: `d->layout.text(8, 7, 5, 1)`
- **Train Number Bleeding Fix**  
  Some operators (notably ÖBB) print the train number so that it overlaps the left neighbor. The method scans the 6 characters immediately left of the number field (`d->layout.text(8, 1, 6, 1)`) and prepends any trailing digits to the number before trimming whitespace.
- **Concatenation Logic**  
  - If both category and number are present, returns `"CATEGORY NUMBER"`.  
  - If the category field is empty, returns just the trimmed number.  
  - If neither is available, returns an empty `QString`.
- **Early Exit for Non-Reservation Types**  
  For ticket types outside the reservation family, the method immediately returns `{}` (an empty `QString`).
```

# chNumber()

```markdown
# `chNumber()` / `Rct2Ticket::coachNumber()`

## Overview
`chNumber()` retrieves the coach number associated with a transportation reservation ticket. Depending on the reservation type, it either extracts a previously captured pattern named “coach” or falls back to a fallback layout lookup. This ensures the coach number is always derived from the most reliable source available.

## Parameters
This method does not take any parameters.

## Returns
- **Type:** `QString`
- **Description:** Returns the coach number as a trimmed string. If the ticket is not a `Reservation` or `TransportReservation`, or if no coach information is found, an empty string is returned.

## Exceptions / Errors
- This method does not throw exceptions. It safely returns an empty string when no coach data is present.

## Examples

### Example 1: Direct coach capture
```cpp
Rct2Ticket ticket = ...;
QString coach = ticket.coachNumber();
if (!coach.isEmpty()) {
    qDebug() << "Coach number from capture:" << coach;
}
```

### Example 2: Fallback retrieval
```cpp
Rct2Ticket ticket = ...; // Ticket without captured pattern
QString coach = ticket.coachNumber();
qDebug() << "Coach number (fallback layout):" << (coach.isEmpty() ? "Not available" : coach);
```

## Notes
- The method only acts on tickets whose type is `Reservation` or `TransportReservation`. Other ticket types instantly yield an empty string.
- When a reservation pattern capture (keyed by `"coach"`) exists, it takes precedence over the layout-based fallback.
- The fallback uses `d->layout.text(8, 26, 3, 1)` and trims the result to remove whitespace, ensuring consistent formatting.

# tNumber()

## `seatNumber()`

### Overview
`seatNumber()` is a constant member function of the `Rct2Ticket` class that extracts and returns the assigned seat identifier from the ticket data. It primarily targets tickets representing reservations or transport reservations and attempts to derive the seat information using a priority of data sources within the ticket’s parsed layout.

### Parameters
This function takes no parameters.

### Returns
- **Type:** `QString`
- **Description:** Returns the seat number (e.g., row and seat label) if the ticket contains one. If no seat information is found or the ticket is not a reservation/transport reservation, an empty `QString` is returned.

### Exceptions/Errors
This function does not throw exceptions. It operates defensively by checking the ticket type and each data source in sequence, returning an empty string if no seat information is available.

### Examples

```cpp
Rct2Ticket ticket;
if (ticket.type() == Rct2Ticket::Reservation) {
    QString seat = ticket.seatNumber();
    if (!seat.isEmpty()) {
        qDebug() << "Assigned seat:" << seat;
    } else {
        qDebug() << "Seat not specified on this reservation.";
    }
}
```

```cpp
// Utility function that prints seat info for transport reservations.
void printTransportSeat(const Rct2Ticket &ticket) {
    if (ticket.type() == Rct2Ticket::TransportReservation) {
        qDebug() << "Transport seat:" << ticket.seatNumber().trimmed();
    } else {
        qDebug() << "Ticket is not a transport reservation.";
    }
}
```

### Notes
- The function first checks whether the ticket represents a reservation or transport reservation, as those are the only types expected to carry seat information.
- Seat data is retrieved in order:
  1. A structured capture labeled `"seat"` from the reservation pattern.
  2. A textual snippet from layout row 8 (columns 48–70).
  3. As a fallback, a simplified text snippet spanning rows 9–10 (columns 32–70).
- All text-based sources are trimmed or simplified to remove extraneous whitespace before returning.
- If none of the data sources yield a seat identifier, the function returns an empty `QString`, signifying that the seat could not be determined.

# rency()

# `Rct2Ticket::currency()`

## Overview
Retrieves the currency code associated with the current `Rct2Ticket` instance by analyzing the decoded ticket layout data. Internally, it queries the `PriceFinder` to determine available monetary values and returns the currency when a single unambiguous result exists.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `QString`
- **Description:** Returns the currency code (e.g., `"USD"`, `"EUR"`) when exactly one matching price result is found. If the search yields zero or multiple currencies, it returns an empty `QString`.

## Exceptions/Errors
- This function does not throw exceptions. Any issues (for example, no unique currency found) are handled gracefully by returning an empty string.

## Examples

### Example 1: Retrieve currency for a valid ticket
```cpp
Rct2Ticket ticket = loadTicket("ticket123.rct2");
QString currencyCode = ticket.currency();
if (!currencyCode.isEmpty()) {
    qDebug() << "Detected currency:" << currencyCode;
} else {
    qWarning() << "Unable to determine currency from this ticket.";
}
```
*This example assumes the ticket layout yields a single, clear currency result.*

### Example 2: Guard against ambiguous or missing currency
```cpp
if (ticket.currency().isEmpty()) {
    // Fallback logic when currency could not be determined uniquely
    handleMissingCurrency();
} else {
    processPayment(ticket.currency());
}
```
*Use-case for handling scenarios where the ticket data does not resolve to one currency.*

## Notes
- The function strips asterisks (`*`) from the layout field at coordinates (13, 52, 19, 1) before querying the `PriceFinder`.
- `PriceFinder::findAll` populates a list of possible `PriceFinder::Result` entries, and only a single result yields a definitive currency.
- If more than one result is found (e.g., ticket contains mixed currency values), the function deliberately returns an empty string to signal ambiguity.
- Dependence on layout coordinates and the `PriceFinder` class means changes in layout design or parsing logic could affect currency detection.

# ce()

```markdown
# `ce()`

## Overview
`ce()` is a const member function of `Rct2Ticket` that determines a price value based on the current layout data contained in the ticket object. It extracts a specific text field (as defined by layout coordinates) from the ticket, strips any leading `*` characters, feeds the cleaned string to `PriceFinder`, and returns the unique matching price if exactly one match is found. Otherwise, it signals the absence of a valid single price by returning `NAN`.

## Parameters
This method takes no parameters.

## Returns
- **Type:** `double`
- **Description:** Returns the price found by `PriceFinder` if there is exactly one match. If zero or multiple matches are found (indicating an ambiguous or missing price), the function returns `NAN` to signal that a definitive price could not be determined.

## Exceptions/Errors
- This function does not throw exceptions directly. However, callers should handle the `NAN` return value as an indicator that `PriceFinder` did not yield a unique pricing result.
- If `PriceFinder::findAll` has internal failure modes (e.g., due to malformed layout data), those would propagate according to `PriceFinder`’s implementation. There are no explicit error checks inside `ce()`.

## Examples
```cpp
Rct2Ticket ticket = ...; // Assume ticket is properly initialized
double ticketPrice = ticket.ce();
if (std::isnan(ticketPrice)) {
    // Handle missing/ambiguous price
} else {
    std::cout << "Price resolved to " << ticketPrice << '\n';
}
```

```cpp
auto tickets = loadTickets(...);
for (const Rct2Ticket &ticket : tickets) {
    double price = ticket.ce();
    if (!std::isnan(price)) {
        report.addEntry(ticket.id(), price);
    } else {
        logWarning("Ticket " + ticket.id() + " has no unique price");
    }
}
```

## Notes
- The function queries layout coordinates `(13, 52, 19, 1)` to extract the text snippet, so any changes to the relevant UI/layout may require updating these coordinates.
- A leading `*` character is explicitly removed before price lookup to guard against formatting artifacts in the source text.
- The function relies on `PriceFinder::findAll`, which populates the `result` vector. `ce()` assumes `PriceFinder` is capable of handling the given text and that a unique value implies a valid price.
- Returning `NAN` is the defined mechanism for indicating that no single price could be resolved, so callers should use `std::isnan` or an equivalent check when handling the return value.
```

# firstDayOfValidity

# `firstDayOfValidity`

Retrieves the first (earliest) day on which this object’s validity period begins.

---

## Overview

`firstDayOfValidity()` is a constant member function that returns the start date of the validity period for the object in question. This is typically used in contexts such as licenses, access tokens, contracts, events, or any domain where an entity has a well‐defined valid‐from date.

---

## Prototype

```cpp
QDate firstDayOfValidity() const;
```

---

## Parameters

This function does **not** take any parameters.

| Name | Type | Description |
|:---:|:-----|:------------|
| —    | —    | No parameters. |

---

## Returns

| Type  | Description |
|:-----:|:------------|
| `QDate` | The date on which the validity period begins. If no valid start date has been set internally, an invalid `QDate` (i.e. `QDate::isValid() == false`) is returned. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by this function itself.
- If the internal start date has not been initialized or is out of range, the returned `QDate` will be invalid. Callers should verify validity with:
  
  ```cpp
  QDate start = obj.firstDayOfValidity();
  if (!start.isValid()) {
      // Handle missing / invalid start date
  }
  ```

---

## Examples

### Example 1: Retrieving the start of a validity period

```cpp
#include <QCoreApplication>
#include <QDate>
#include <QDebug>

// Assume ValidityPeriod is a class that wraps a start/end QDate.
ValidityPeriod period(QDate(2023, 1, 1), QDate(2023, 12, 31));

QDate firstDay = period.firstDayOfValidity();
qDebug() << "The policy begins on:" << firstDay.toString(Qt::ISODate);
// Output: The policy begins on: "2023-01-01"
```

### Example 2: Checking for an uninitialized start date

```cpp
#include <QDate>
#include <iostream>

// Example class exposing firstDayOfValidity()
class License {
public:
    QDate firstDayOfValidity() const { return m_startDate; }
    void setValidityStart(const QDate& start) { m_startDate = start; }

private:
    QDate m_startDate;  // defaults to invalid
};

int main() {
    License license;
    // Not calling setValidityStart(), so m_startDate is invalid

    QDate start = license.firstDayOfValidity();
    if (!start.isValid()) {
        std::cout << "Start date not set. Please configure the license validity period.\n";
    } else {
        std::cout << "License valid from: " << start.toString(Qt::ISODate).toStdString() << "\n";
    }
    return 0;
}
```

---

## Notes

- **Const-correctness**: Being a `const` member function, `firstDayOfValidity()` guarantees not to modify the object’s state.
- **Thread safety**: As a simple accessor, it is inherently thread-safe for concurrent reads, assuming no other thread is modifying the underlying date simultaneously.
- **Internal storage**: Usually implemented as an inline getter returning a private `QDate m_startDate;`.
- **Invalid dates**: A returned `QDate` may be invalid if the start date was never set or was set outside the valid QDate range. Use `QDate::isValid()` or `QDate::isNull()` to detect this case.
- **Time zones**: `QDate` only represents a calendar date (year, month, day) without time‑of‑day or time zone considerations.

---

*Document generated on* 📅 *`firstDayOfValidity()` — Qt/C++ Accessor*

# parseTime

# `parseTime`

---

## Overview

The `parseTime` method fuses a date string and a time string into a single `QDateTime` object. It provides a consistent way to interpret textual date and time representations—such as user input or configuration settings—into Qt’s native `QDateTime` type, handling parsing, validation, and default time zone considerations in one place.

---

## Function Signature

```cpp
QDateTime parseTime(const QString &dateStr, const QString &timeStr) const;
```

---

## Parameters

| Parameter  | Type           | Description                                                                                      |
|------------|----------------|--------------------------------------------------------------------------------------------------|
| `dateStr`  | `QString const&` | A textual representation of the date portion. Accepted formats are typically locale-aware (e.g., `"yyyy-MM-dd"`, `"dd.MM.yyyy"`), depending on your application’s configuration. |
| `timeStr`  | `QString const&` | A textual representation of the time portion. Common formats include `"HH:mm"`, `"HH:mm:ss"`, or with fractional seconds `"HH:mm:ss.zzz"`.                              |

---

## Returns

| Return Type | Description                                                                                  |
|-------------|----------------------------------------------------------------------------------------------|
| `QDateTime` | A `QDateTime` object constructed from the supplied date and time strings. If parsing fails, the returned `QDateTime` will be invalid (i.e., `isValid()` returns `false`). |

---

## Errors & Exceptions

- **Invalid Input**  
  - If either `dateStr` or `timeStr` cannot be parsed according to the expected formats, the method will **not** throw an exception.  
  - Instead, it returns an **invalid** `QDateTime` (you can detect this via `QDateTime::isValid()`).

- **Assertions (Debug Builds)**  
  - In debug builds, malformed inputs may trigger `Q_ASSERT` or log warnings to help diagnose incorrect format usage early in development.

---

## Usage Examples

### Example 1: Basic Parsing

```cpp
#include <QCoreApplication>
#include <QDebug>
#include <QDateTime>

class MyTimeParser
{
public:
    QDateTime parseTime(const QString &dateStr, const QString &timeStr) const
    {
        // Assume ISO format by default: "yyyy-MM-dd" and "HH:mm:ss"
        const QString dateFormat = "yyyy-MM-dd";
        const QString timeFormat = "HH:mm:ss";
        const QDate date = QDate::fromString(dateStr, dateFormat);
        const QTime time = QTime::fromString(timeStr, timeFormat);
        
        return QDateTime(date, time, Qt::LocalTime);
    }
};

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    MyTimeParser parser;
    QDateTime dt = parser.parseTime("2023-11-15", "14:30:00");

    if (dt.isValid())
        qDebug() << "Parsed datetime:" << dt.toString(Qt::ISODate);
    else
        qDebug() << "Failed to parse date/time.";

    return 0;
}
```

**Output:**
```
Parsed datetime: "2023-11-15T14:30:00"
```

---

### Example 2: Handling Invalid Input and Custom Formats

```cpp
#include <QCoreApplication>
#include <QDebug>
#include <QDateTime>
#include <QLocale>

class MyTimeParser
{
public:
    QDateTime parseTime(const QString &dateStr, const QString &timeStr) const
    {
        // Use German locale for day-month-year format
        QLocale germanLocale(QLocale::German);

        // Parse date/time according to locale
        QDate date = germanLocale.toDate(dateStr, "dd.MM.yyyy");
        QTime time = QTime::fromString(timeStr, "HH:mm");

        // Return an invalid QDateTime if either part failed
        if (!date.isValid() || !time.isValid())
            return QDateTime();

        return QDateTime(date, time, Qt::UTC);
    }
};

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    MyTimeParser parser;

    // Valid input in German format
    QDateTime validDt = parser.parseTime("07.12.2023", "08:45");
    qDebug() << "Valid input ->" << validDt.toString(Qt::ISODate);

    // Invalid input (wrong date format)
    QDateTime invalidDt = parser.parseTime("2023/12/07", "08:45");
    if (!invalidDt.isValid())
        qDebug() << "Invalid input detected. Please check format.";

    return 0;
}
```

**Possible Output:**
```
Valid input -> "2023-12-07T08:45:00Z"
Invalid input detected. Please check format.
```

---

## Notes & Considerations

1. **Locale Awareness**  
   - By default, this method uses either Qt’s default locale or explicitly configured `QLocale`. Always document or enforce the expected date/time format to avoid ambiguity in internationalized applications.

2. **Time Zones**  
   - The returned `QDateTime` can be set to `Qt::LocalTime`, `Qt::UTC`, or a specific `QTimeZone`. Ensure you choose the appropriate time specifier for your application’s requirements.

3. **Validation**  
   - Always check `QDateTime::isValid()` before using the returned value. Invalid results can propagate logic bugs if unchecked.

4. **Thread Safety**  
   - Parsing operations (`QDate::fromString`, `QTime::fromString`) are thread-safe as long as no shared mutable locale state is modified concurrently.

5. **Performance**  
   - Repeated parsing in tight loops may incur a performance cost. Consider caching parsed results or designing a bulk-parsing routine if needed.

---

*End of Documentation*

# reservationPatternCapture

# `reservationPatternCapture`

```cpp
QString reservationPatternCapture(QStringView name) const;
```

---

## Overview

`reservationPatternCapture` generates a **named capturing–group** regular‑expression fragment from a given identifier. This fragment can be composed with other regex pieces to build a full reservation‑matching pattern. Internally, the function sanitizes the provided name, wraps it in a named capture group, and defines a character‐class that excludes common delimiters (by default `/`, `:`, and space).

---

## Parameters

| Parameter | Type          | Description                                                                                      |
|:----------|:--------------|:-------------------------------------------------------------------------------------------------|
| `name`    | `QStringView` | The placeholder identifier to turn into a named‐capture regex group. <br/>• Must not be empty. <br/>• May contain only ASCII letters (`A–Z`, `a–z`), digits, or underscore (`_`). |

---

## Returns

**Type:** `QString`

A regular‐expression fragment of the form:

```
(?P<name>[^/: ]+)
```

- `name` is the sanitized version of the input identifier.
- `[^/: ]+` matches one or more characters *except* `/`, `:`, or space.
- If `name` is empty or contains invalid characters, an empty `QString` is returned.

---

## Exceptions / Errors

- **No exceptions are thrown.**  
- If `name` is empty or contains disallowed characters, the function:
  1. Emits a warning to the application log.
  2. Returns an empty `QString`.

---

## Examples

### 1. Building a Simple Reservation Regex

```cpp
#include <QString>
#include <QStringView>
#include <QRegularExpression>

// Suppose this is a member call:
QString fragRoom = reservationPatternCapture("roomId");
// fragRoom == "(?P<roomId>[^/: ]+)"

QString fragDate = reservationPatternCapture("date");
// fragDate == "(?P<date>[^/: ]+)"

// Combine fragments into a full pattern: "roomId/date"
QRegularExpression fullPattern(
    "^" + fragRoom + "/" + fragDate + "$"
);
// fullPattern.pattern() == "^(?P<roomId>[^/: ]+)\\/(?P<date>[^/: ]+)$"

QString input = "A101/2021-12-31";
auto match = fullPattern.match(input);
if (match.hasMatch()) {
    QString room = match.captured("roomId");  // "A101"
    QString date = match.captured("date");    // "2021-12-31"
}
```

---

### 2. Handling Invalid or Empty Names

```cpp
#include <QString>
#include <QStringView>

// Invalid: empty name
QString emptyFrag = reservationPatternCapture("");
// emptyFrag == "" (warning logged)

// Invalid: name with spaces or symbols
QString badFrag = reservationPatternCapture("guest name!");
// badFrag == "" (warning logged)
```

---

## Notes

- **Delimiter Exclusions**  
  The default character class `[^/: ]+` excludes slash (`/`), colon (`:`), and space. Adjust this set if your domain uses different separators.
  
- **Sanitization**  
  Internally, the function trims whitespace and verifies that the identifier contains only letters, digits, or underscores. All other characters are considered invalid.
  
- **Const-Correctness**  
  Marked `const`, so it does not modify object state and can be safely called from read‑only contexts.
  
- **Logging**  
  Warnings on invalid input are emitted via Qt’s logging system (e.g., `qWarning()`), under a category such as `reservations.pattern`.

---

*End of `reservationPatternCapture` documentation.*