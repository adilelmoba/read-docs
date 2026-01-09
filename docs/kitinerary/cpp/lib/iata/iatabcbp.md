# IataBcbp

# IataBcbp Constructor Documentation

```cpp
IataBcbp::IataBcbp() = default;
```

---

## Overview

The `IataBcbp` default constructor initializes a new instance of the `IataBcbp` class, which encapsulates parsing, validation, and serialization logic for IATA Bar‑Coded Boarding Pass (BCBP) data. By using the compiler‑generated default constructor, all data members are value‑initialized according to their own default constructors or built‑in default initialization rules.

---

## Declaration

```cpp
/// Default constructor for IataBcbp.
///
/// All internal fields are value‑initialized to their default states.
IataBcbp::IataBcbp() = default;
```

---

## Parameters

This constructor does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | This is a default (parameterless) constructor. |

---

## Returns

This constructor does **not** return a value (it constructs an object in place).

| Return Type | Description                     |
|:-----------:|:-------------------------------:|
| —           | Constructs an object in place.  |

---

## Exceptions / Errors

This default constructor is compiler‑generated and is **`noexcept`** by default if all member sub-object constructors are `noexcept`. It does **not** throw any exceptions.

| Exception Type | Condition                             |
|:--------------:|:-------------------------------------:|
| None           | This constructor is `noexcept`.       |

---

## Examples

### Example 1: Stack Allocation and Basic Usage

```cpp
#include <iostream>
#include "IataBcbp.hpp"

int main() {
    // Use default constructor to create a BCBP parser object on the stack
    IataBcbp boardingPass;

    // (Assuming parse() and toString() are member functions)
    std::string rawData = "M1DOE/JOHN          E1234567890ABCD123456789012345";
    if (boardingPass.parse(rawData)) {
        std::cout << "Successfully parsed: "
                  << boardingPass.toString() 
                  << std::endl;
    } else {
        std::cerr << "Failed to parse BCBP data." << std::endl;
    }

    return 0;
}
```

### Example 2: Dynamic Allocation with Smart Pointer

```cpp
#include <memory>
#include <iostream>
#include "IataBcbp.hpp"

int main() {
    // Dynamically allocate using a smart pointer
    auto bpPtr = std::make_unique<IataBcbp>();

    // Suppose we have a method to set fields manually
    bpPtr->setPassengerName("SMITH/ALICE");
    bpPtr->setFlightNumber("UA1234");
    bpPtr->setBoardingGroup("3");

    std::string serialized = bpPtr->toString();
    std::cout << "Serialized BCBP data: " << serialized << std::endl;

    return 0;
}
```

---

## Notes

- **Value Initialization**  
  The `= default;` directive instructs the compiler to generate a constructor that value‑initializes all members. Built‑in types become zeroed (e.g., integers = `0`, pointers = `nullptr`), and member objects invoke their own default constructors.
  
- **`noexcept` Guarantee**  
  If all member constructors are themselves `noexcept`, this constructor is implicitly `noexcept`, enabling more efficient container operations (e.g., `std::vector::push_back`).

- **Use Cases**  
  - **Parsing**: Create an empty `IataBcbp` instance and invoke a `parse()` method to decode a raw barcode string.  
  - **Serialization**: Default‑construct, set individual fields (e.g., passenger name, flight number), then call a `toString()` or `serialize()` method to obtain a BCBP‑compliant string.

- **Further Initialization**  
  After default construction, you must initialize the object properly—either by parsing a raw BCBP payload or by setting individual data members—before performing validation or serialization operations.

---

*End of documentation for `IataBcbp::IataBcbp()`*

# IataBcbp

```markdown
# `IataBcbp` Constructor Documentation

## Overview
Constructs an `IataBcbp` object from a raw boarding pass data string (the IATA BCBP format). The constructor validates the provided data before initializing the object; invalid input results in an empty/invalid instance. This ensures only well-formed, printable boarding pass data is stored.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `data` | `const QString&` | The raw boarding pass data string to parse. The string must adhere to the minimum length constraint, start with the correct format character (`'M'`), and contain only printable ASCII characters. Trailing whitespace (e.g., newlines) is tolerated via trimming. |

## Returns
Constructors do not return a value. Successful construction results in a fully populated `IataBcbp` instance; invalid input results in an object whose internal data buffer is cleared (effectively invalid).

## Exceptions / Errors
This constructor does not throw exceptions. Instead, validation failures lead to an early return and the guard clears `m_data`, leaving the object in an invalid state. Failure cases include:
- Input shorter than `MinimumViableSize`.
- Input not starting with `'M'`.
- Second character is not a digit.
- Non-printable characters present.
- Invalid or missing mandatory sections (`uniqueMandatorySection`).
- Invalid unique conditional section when such a section is present.
- Repeated mandatory sections that are shorter than required or invalid.

## Examples

```cpp
// Example 1: Valid boarding pass data
QString rawData = "M1...."; // Simplified; assume valid BCBP structure
IataBcbp boardingPass(rawData);
if (boardingPass.isValid()) {
    // Process boarding pass fields
}
```

```cpp
// Example 2: Invalid boarding pass data (missing mandatory fields)
QString incompleteData = "M1"; // Too short
IataBcbp boardingPass(incompleteData);
assert(!boardingPass.isValid()); // Object remains invalid due to validation failure
```

## Notes
- The constructor uses a scope guard (`qScopeGuard`) to clear `m_data` automatically if any validation step fails, ensuring no partial or corrupt data persists.
- Data validation includes checking the unique mandatory and conditional sections, as well as iterating through each repeated mandatory section to ensure each is valid.
- The underlying parsing routines rely on `QStringView` to avoid unnecessary copies while trimming and slicing the input string.
- A valid instance must have both `uniqueMandatorySection()` and (if present) `uniqueConditionalSection()` return valid values, plus each repeated mandatory section must be valid; otherwise, the constructor aborts early.
```

# isValid

# IataBcbp::isValid

---

## Overview

`IataBcbp::isValid()` reports whether the `IataBcbp` object currently holds a valid (non‑empty) BCBP record. Internally, `IataBcbp` stores the raw Bar‑Coded Boarding Pass data in a member (commonly named `m_data`). As soon as that data buffer is populated (for example, via a parse or load operation), the object becomes "valid". Conversely, an empty buffer indicates an invalid or uninitialized state.

---

## Syntax

```cpp
bool isValid() const;
```

---

## Parameters

This method takes **no** parameters.

---

## Returns

| Type  | Description                                                                 |
|:-----:|:----------------------------------------------------------------------------|
| bool  | `true` if the internal data buffer is **not** empty (i.e. the object is valid);<br>`false` if the buffer is empty (i.e. invalid or uninitialized). |

---

## Exceptions / Errors

This function is guaranteed **not** to throw any exceptions. It simply performs a quick emptiness check on the internal buffer.

---

## Examples

### Example 1: Verify after parsing a raw BCBP string

```cpp
#include <iostream>
#include "IataBcbp.h"

int main()
{
    IataBcbp bcbp;
    // Attempt to parse a raw IATA BCBP string
    bcbp.parse("M1SMITH/JOHN           ECOMAA0088LAXNYC230F50Y0853 0031 ");

    if (bcbp.isValid())
    {
        std::cout << "Parsed BCBP is valid.\n"
                  << "Passenger Name: " << bcbp.passengerName() << "\n";
    }
    else
    {
        std::cerr << "Failed to parse BCBP record.\n";
    }

    return 0;
}
```

### Example 2: Guarding downstream data access

```cpp
#include <iostream>
#include "IataBcbp.h"

void printBoardingPassInfo(const IataBcbp& bcbp)
{
    if (!bcbp.isValid())
    {
        std::cout << "No boarding pass data available. Please load or scan first.\n";
        return;
    }

    std::cout << "Flight Number: " << bcbp.flightNumber() << "\n"
              << "Date        : " << bcbp.boardingDate()   << "\n";
}

int main()
{
    IataBcbp emptyBcbp;
    printBoardingPassInfo(emptyBcbp);  // Will report “no data available”

    // Load a valid boarding pass
    IataBcbp loadedBcbp;
    loadedBcbp.parse("M1DOE/JOHN           AAEZY0010DXBJFK190F40Y0375 0042 ");
    printBoardingPassInfo(loadedBcbp); // Prints flight info

    return 0;
}
```

---

## Notes

- **Internal Storage**  
  The private member `m_data` (often a `QByteArray`, `std::string`, or similar container) holds the raw BCBP record.  
- **Performance**  
  Checking emptiness is an O(1) operation—very cheap and suitable for tight loops or preconditions.  
- **Thread Safety**  
  The method itself is `const` and does not modify state, but if multiple threads share the same `IataBcbp` instance, external synchronization is required.  
- **Related Methods**  
  - `parse(const QByteArray& raw)` (or equivalent) → populates `m_data`.  
  - `clear()` → empties the internal buffer (after which `isValid()` returns `false`).  
  - Field accessors (e.g. `passengerName()`, `flightNumber()`, etc.) presume a valid state; always guard them with `isValid()`.  

---  
*End of documentation for `IataBcbp::isValid()`*

# uniqueMandatorySection

# `IataBcbp::uniqueMandatorySection()`

```cpp
IataBcbpUniqueMandatorySection IataBcbp::uniqueMandatorySection() const;
```

---

## Overview

Extracts the **unique mandatory section** from the raw IATA Bar Coded Boarding Pass (BCBP) data stored in the `IataBcbp` instance. According to the IATA BCBP specification, the unique mandatory section is a fixed‑length segment (defined by `UniqueMandatorySize`) at the very beginning of the boarding‑pass string that uniquely identifies the passenger’s boarding pass. This method uses `QStringView` to reference the underlying data without a full copy, and then constructs an `IataBcbpUniqueMandatorySection` for downstream parsing and field access.

---

## Parameters

This method takes **no** parameters.

---

## Returns

**Type:** `IataBcbpUniqueMandatorySection`

An object encapsulating up to `UniqueMandatorySize` characters from the start of the internal BCBP data (`m_data`). Consumers can use this object’s member functions to parse out fields like airline code, passenger name, ticket number, etc.

---

## Exceptions / Errors

- **No exceptions are thrown** by this function itself.
- If the internal data length is **less** than `UniqueMandatorySize`, `QStringView::left()` will simply return the entire available string (no padding or filling), and the resulting `IataBcbpUniqueMandatorySection` will contain a truncated data segment.  
- Clients requiring strict length validation should verify the raw data length before calling this method.

---

## Examples

### Example 1: Basic Extraction and Printing

```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    // Raw BCBP string (must conform to IATA spec)
    QString rawData = "M1DOE/JOHN          E1234567890123456ABCDEF...";
    IataBcbp bcbp(rawData);

    // Extract the unique mandatory section
    IataBcbpUniqueMandatorySection section = bcbp.uniqueMandatorySection();

    // Print the raw data of the unique mandatory section
    std::cout << "Unique Mandatory Section: "
              << section.rawData().toStdString() << std::endl;

    return 0;
}
```

### Example 2: Handling Truncated Data Safely

```cpp
#include "IataBcbp.h"
#include <cassert>
#include <iostream>

// A helper that reads passenger info from the unique mandatory section
void parsePassengerInfo(const IataBcbpUniqueMandatorySection& section)
{
    std::cout << "Passenger Name : " << section.passengerName().toStdString() << "\n"
              << "Ticket Number  : " << section.ticketNumber().toStdString() << "\n";
}

int main()
{
    // Intentionally shorter than UniqueMandatorySize
    QString shortData = "M1DOE/JOHN"; 
    IataBcbp bcbp(shortData);

    // Extract (will be truncated to whatever is available)
    auto section = bcbp.uniqueMandatorySection();

    // Parse what we can
    parsePassengerInfo(section);

    // Verify no overflow occurred
    assert(section.rawData().size() <= IataBcbp::UniqueMandatorySize);

    return 0;
}
```

---

## Notes / Implementation Details

- **`UniqueMandatorySize`**  
  A compile‑time constant (e.g. `static constexpr int UniqueMandatorySize = 30;`) defined in `IataBcbp` that specifies the exact length of the unique mandatory section as per the IATA BCBP standard.

- **Zero‑copy slicing**  
  Internally uses `QStringView(m_data).left(UniqueMandatorySize)` to grab a view of the first `UniqueMandatorySize` characters without performing a full string allocation. This optimizes both performance and memory usage.

- **Truncation behavior**  
  If `m_data.length() < UniqueMandatorySize`, `QStringView::left()` returns the entire `m_data`. No exceptions are thrown, but downstream parsing may produce incomplete fields if the data is too short.

- **Const‑correctness**  
  The method is marked `const`; it guarantees not to modify the internal state of the `IataBcbp` object.

- **Further parsing**  
  The returned `IataBcbpUniqueMandatorySection` class typically provides dedicated accessors (e.g. `.airlineDesignator()`, `.documentSerialNumber()`, `.passengerName()`) to interpret and extract individual fields from the raw segment.

---

*End of documentation for `IataBcbp::uniqueMandatorySection()`.*


# hasUniqueConditionalSection

# `IataBcbp::hasUniqueConditionalSection()`

```cpp
bool IataBcbp::hasUniqueConditionalSection() const;
```

---

## Overview

`hasUniqueConditionalSection()` inspects the internal BCBP (Bar Coded Boarding Pass) data buffer of the `IataBcbp` object and determines whether a **unique conditional section** is present. In the IATA specification, the unique conditional section (if it exists) follows the mandatory header sections and is delimited by a special marker (`'>'_L1`). This method returns `true` if all of the following conditions are met:

1. The raw data buffer is long enough to potentially contain a conditional section.
2. The character immediately after the mandatory sections is the end‑of‑section delimiter (`'>'_L1`).
3. The length of the first repeated mandatory section’s variable‑length field exceeds the minimum threshold required for a valid unique conditional section.

---

## Parameters

This method does **not** take any parameters.

---

## Return Value

| Return Type | Description                                                                                 |
|-------------|---------------------------------------------------------------------------------------------|
| `bool`      | `true` if a unique conditional section is present and valid; otherwise, `false`.           |

---

## Exceptions / Errors

Although `hasUniqueConditionalSection()` returns a simple `bool`, it may propagate exceptions in two places:

| Exception Type          | Condition                                                                                                           |
|-------------------------|---------------------------------------------------------------------------------------------------------------------|
| `std::out_of_range`     | If `m_data.size()` is too small and `m_data.at(index)` is out‑of‑bounds.                                             |
| Implementation‑defined* | If `repeatedMandatorySection(0)` or its `variableFieldSize()` call throw (e.g., invalid section index, malformed data). |

<sup>\* Depends on the implementation of `repeatedMandatorySection()` and `variableFieldSize()`. </sup>

---

## Examples

### Example 1: Checking for a Unique Conditional Section
```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    // Suppose rawData contains a full boarding pass scan.
    std::string rawData = /* ... BCBP data string ... */;
    IataBcbp bcbp(rawData);

    if (bcbp.hasUniqueConditionalSection())
    {
        std::cout << "Unique conditional section found!\n";
    }
    else
    {
        std::cout << "No unique conditional section present.\n";
    }

    return 0;
}
```

### Example 2: Guarding Against Exceptions
```cpp
#include "IataBcbp.h"
#include <iostream>

void analyzeBoardingPass(const std::string& rawData)
{
    try
    {
        IataBcbp bcbp(rawData);
        if (bcbp.hasUniqueConditionalSection())
        {
            // Process the unique conditional fields…
        }
        else
        {
            // Handle absence of conditional data…
        }
    }
    catch (const std::out_of_range& e)
    {
        std::cerr << "Data buffer too short: " << e.what() << "\n";
    }
    catch (const std::exception& e)
    {
        std::cerr << "Malformed BCBP data: " << e.what() << "\n";
    }
}
```

---

## Notes

- **Constants Used**  
  - `UniqueMandatorySize` and `RepeatedMandatorySize` are class‑level constants defining the fixed lengths of the mandatory header sections.  
  - `MinimumUniqueConditionalSize` is the smallest allowed length for a valid unique conditional section.

- **Delimiter Check**  
  - The method checks for `'>'_L1`, a user‑defined character literal representing the end‑of‑section marker as specified by IATA.

- **Indexing Safety**  
  - `m_data.at(pos)` is deliberately used instead of `operator[]` to trigger `std::out_of_range` on invalid access rather than undefined behavior.

- **Section Parsing**  
  - `repeatedMandatorySection(0)` returns an object representing the first repeated mandatory field; its `variableFieldSize()` indicates how many characters follow the fixed header. This size must exceed the minimum threshold (`MinimumUniqueConditionalSize`) to qualify as a unique conditional section.

By using `hasUniqueConditionalSection()`, client code can quickly determine whether to continue parsing the conditional portion of a boarding‑pass data record.

# uniqueConditionalSection

# `IataBcbp::uniqueConditionalSection()`

```cpp
IataBcbpUniqueConditionalSection IataBcbp::uniqueConditionalSection() const;
```

## Overview

The `uniqueConditionalSection()` method extracts and returns the **unique conditional section** of an IATA BCBP (Bar Coded Boarding Pass) data record. In the BCBP format, this variable‑length section (if present) immediately follows the fixed‑length mandatory header and the first repeated mandatory field. Internally, the method calls `hasUniqueConditionalSection()` to verify the presence of a valid conditional section before slicing the raw data buffer with a `QStringView`. If no valid section exists, an empty `IataBcbpUniqueConditionalSection` object is returned.

## Parameters

This method takes **no** parameters.

## Returns

| Return Type                       | Description                                                                                                   |
|-----------------------------------|---------------------------------------------------------------------------------------------------------------|
| `IataBcbpUniqueConditionalSection` | An object encapsulating the unique conditional section data. If no conditional section is present or valid, the returned object will be empty. |

## Exceptions / Errors

Although `uniqueConditionalSection()` presents a simple, no‑arguments interface, it may propagate exceptions from its internal operations:

| Exception Type          | Condition                                                                                                                            |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| `std::out_of_range`     | Thrown if the underlying raw data buffer (`m_data`) is too short, causing out‑of‑bounds access in `hasUniqueConditionalSection()` or in `QStringView::mid()`. |
| Implementation‑defined* | Any exception thrown by `repeatedMandatorySection()`, `variableFieldSize()`, or by the `IataBcbpUniqueConditionalSection` constructor (e.g., due to malformed or unexpected data). |

<sup>\* Depends on the concrete implementations and the Qt build/configuration.</sup>

## Examples

### Example 1: Extracting the Unique Conditional Section

```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    std::string rawData = /* … scanned BCBP data … */;
    IataBcbp bcbp(rawData);

    // Verify presence before extracting
    if (bcbp.hasUniqueConditionalSection())
    {
        IataBcbpUniqueConditionalSection section = bcbp.uniqueConditionalSection();
        // Print the raw conditional content
        std::cout << "Conditional section content: "
                  << section.toString().toStdString() << "\n";
    }
    else
    {
        std::cout << "No unique conditional section present.\n";
    }
    return 0;
}
```

### Example 2: Exception‑Safe Parsing

```cpp
#include "IataBcbp.h"
#include <iostream>

void analyzeBoardingPass(const std::string& rawData)
{
    try
    {
        IataBcbp bcbp(rawData);
        // Retrieve the section directly; it will be empty if absent
        IataBcbpUniqueConditionalSection section = bcbp.uniqueConditionalSection();

        if (!section.isEmpty())
        {
            // Hypothetical API: extract a specific field from the conditional section
            QString fieldValue = section.fieldValue("ABC");
            std::cout << "Field ABC: " << fieldValue.toStdString() << "\n";
        }
        else
        {
            std::cout << "No unique conditional section available.\n";
        }
    }
    catch (const std::out_of_range& e)
    {
        std::cerr << "Buffer too short or invalid indexing: " << e.what() << "\n";
    }
    catch (const std::exception& e)
    {
        std::cerr << "Error parsing BCBP conditional section: " << e.what() << "\n";
    }
}
```

## Notes

- **Offset Calculation**  
  The conditional section start‐offset is computed as  
  `UniqueMandatorySize + RepeatedMandatorySize`,  
  where both are class‑level constants defining the lengths of the fixed and first repeated mandatory header segments.
- **Empty‑Section Semantics**  
  When no valid conditional section is detected, an empty `IataBcbpUniqueConditionalSection` (constructed from an empty `QStringView`) is returned. Use `section.isEmpty()` or check the underlying view length to detect this condition.
- **Presence Check Guard**  
  Internally, this method relies on `hasUniqueConditionalSection()` to ensure the section is present and appears valid before slicing the raw buffer.
- **Qt `QStringView::mid()` Behavior**  
  In Qt’s default implementation, calling `mid(pos)` with `pos > size()` returns an empty view rather than throwing. Custom builds or non‑Qt environments may differ.
- **See Also**  
  - `IataBcbp::hasUniqueConditionalSection()` — Verifies the presence and basic validity of the unique conditional section.  
  - `IataBcbpUniqueConditionalSection` — Encapsulates parsing and field extraction from the conditional section.

# repeatedMandatorySection

# `repeatedMandatorySection`

Retrieves the **n-th repeated mandatory section** from an IATA BCBP (Boarding Pass) data buffer. This method calculates the correct byte offset for the requested “leg” (flight segment) in the encoded boarding‐pass string and returns a parsed `IataBcbpRepeatedMandatorySection` view into that data.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Errors & Exceptions](#errors--exceptions)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

The IATA BCBP standard can encode multiple “legs” (flight segments) in a single boarding pass. Each leg has a small **fixed-length** mandatory section (`RepeatedMandatorySize`) plus a **variable-length** field for optional data.

- **Purpose**: Jump directly to the start of leg `leg`’s repeated mandatory section.
- **How it works**:
  1. Skip the unique mandatory section shared by all legs (`UniqueMandatorySize` bytes).
  2. For each leg index `< leg`, parse its repeated section’s variable‐length field to know its exact size.
  3. Accumulate offsets until you land exactly at the fixed‐length portion of leg `leg`.
  4. Return a new `IataBcbpRepeatedMandatorySection` pointing at that location.

---

## Function Signature

```cpp
IataBcbpRepeatedMandatorySection
IataBcbp::repeatedMandatorySection(int leg) const;
```

---

## Parameters

| Name | Type   | Description |
|------|--------|-------------|
| `leg` | `int` | Zero-based index of the repeated mandatory section (flight segment) to retrieve. |

---

## Return Value

**Type:** `IataBcbpRepeatedMandatorySection`

An object that wraps a `QStringView` over the fixed‐length bytes (`RepeatedMandatorySize`) of the requested leg’s repeated mandatory section. From there, you can query all mandatory fields (e.g. from/to airports, carrier code, flight number, date, etc.).

---

## Errors & Exceptions

| Condition                                                      | Behavior / Exception                                   |
|----------------------------------------------------------------|---------------------------------------------------------|
| `leg < 0`                                                      | **Undefined behavior** (invalid index).                  |
| `leg` is greater than or equal to the total number of legs in the BCBP | May throw `std::out_of_range` or result in an incomplete/invalid parse. |
| Underlying buffer (`m_data`) too short for computed offset     | May throw or trigger an assertion inside `QStringView::mid()` or the section parser. |

> **Recommendation:**  
> Always verify the number of legs via `IataBcbp::numberOfLegs()` (or equivalent) before calling `repeatedMandatorySection()`.

---

## Examples

### Example 1: Accessing the First Leg’s Mandatory Section

```cpp
#include "IataBcbp.h"
#include "IataBcbpRepeatedMandatorySection.h"

IataBcbp bcbp(rawBoardingPassData);
int totalLegs = bcbp.numberOfLegs();

// Fetch and print the first leg’s carrier code + flight number
if (totalLegs > 0) {
    auto firstLegSection = bcbp.repeatedMandatorySection(0);
    QString carrier     = firstLegSection.carrierCode();
    QString flightNo    = firstLegSection.flightNumber();
    qDebug() << "First leg:" << carrier << flightNo;
}
```

### Example 2: Looping Over All Legs

```cpp
#include <iostream>
#include "IataBcbp.h"

IataBcbp bcbp(dataBuffer);
int legs = bcbp.numberOfLegs();

for (int i = 0; i < legs; ++i) {
    auto legSection = bcbp.repeatedMandatorySection(i);
    std::cout << "Leg " << i << ": "
              << legSection.originAirportCode().toStdString()
              << " → "
              << legSection.destinationAirportCode().toStdString()
              << "  on " << legSection.flightDate().toString().toStdString()
              << "\n";
}
```

---

## Notes

- **Internal constants**:
  - `UniqueMandatorySize` – number of bytes in the boarding pass data that precede all repeated sections.
  - `RepeatedMandatorySize` – fixed byte length of each mandatory section per leg (excluding its variable field).
- **Variable‐length parsing**:  
  The loop uses `IataBcbpRepeatedMandatorySection(QStringView(m_data).mid(offset)).variableFieldSize()` to read the variable part of each preceding leg and adjust the offset correctly.
- **Performance**:  
  This method does a linear scan over the preceding legs once, so access is _O(n)_ in the number of legs. Cache or reuse parsed sections if you traverse them multiple times.
- **Safety**:  
  - Always check `leg` against the reported number of legs to avoid undefined behavior.
  - Ensure the underlying buffer (`m_data`) remains valid for the lifetime of the returned `IataBcbpRepeatedMandatorySection`.

---

*Document Version: 1.0 · Last Updated: 2023‑09‑25*

# repeatedConditionalSection

# `IataBcbp::repeatedConditionalSection`

```cpp
IataBcbpRepeatedConditionalSection IataBcbp::repeatedConditionalSection(int leg) const;
```

---

## Overview

In the IATA Bar Coded Boarding Pass (BCBP) format, each flight leg may carry an optional **repeated conditional section** immediately following its repeated mandatory header.  
`repeatedConditionalSection(int leg)` computes the byte‐offset of the requested leg’s conditional section within the raw BCBP data buffer, slices out that portion, and returns it as an `IataBcbpRepeatedConditionalSection` object. Client code can then inspect or parse the fields contained in that section.

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `leg` | `int` | Zero‑based index of the flight leg for which to extract the repeated conditional section. <br>– **0** for the first leg, **1** for the second, and so on. |

---

## Returns

| Return Type                          | Description |
| ------------------------------------ | ----------- |
| `IataBcbpRepeatedConditionalSection` | An object encapsulating the conditional fields for the specified leg. <br>If the computed offset is beyond the buffer (i.e. no such section exists), the returned object will typically be empty. |

---

## Exceptions / Errors

| Exception Type         | Condition                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `std::out_of_range`    | Thrown if the internal buffer is too small or `leg` is negative, causing out‑of‑bounds access (e.g. via `m_data.at()`) during offset computation or slicing. |
| Implementation‑defined* | Any exception thrown by the following calls: <br>– `hasUniqueConditionalSection()` <br>– `uniqueConditionalSection()` <br>– `repeatedMandatorySection()` <br>– `variableFieldSize()` <br>– `IataBcbpRepeatedConditionalSection`’s constructor |

<sup>\* Depends on the concrete implementations (Qt’s `QStringView::mid()`, section‐parsers, etc.).</sup>

---

## Examples

### Example 1: Extracting the First Leg’s Conditional Section

```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    std::string rawData = /* ... raw BCBP data ... */;
    IataBcbp bcbp(rawData);

    try
    {
        // Leg 0 → first repeated conditional section
        IataBcbpRepeatedConditionalSection section = bcbp.repeatedConditionalSection(0);
        if (!section.isEmpty())
        {
            std::cout << "Leg 0 conditional data: "
                      << section.toString().toStdString() << "\n";
        }
        else
        {
            std::cout << "No conditional section for leg 0.\n";
        }
    }
    catch (const std::exception& e)
    {
        std::cerr << "Error parsing repeated conditional section: " << e.what() << "\n";
    }

    return 0;
}
```

---

### Example 2: Looping Over All Repeated Conditional Sections

```cpp
#include "IataBcbp.h"
#include <iostream>

// Hypothetical helper to determine how many legs are present
extern int numberOfLegsIn(const IataBcbp& bcbp);

void printAllConditionalSections(const std::string& rawData)
{
    try
    {
        IataBcbp bcbp(rawData);
        int totalLegs = numberOfLegsIn(bcbp);

        for (int leg = 0; leg < totalLegs; ++leg)
        {
            auto condSection = bcbp.repeatedConditionalSection(leg);
            std::cout << "Leg " << leg << " Conditional Section:\n";

            if (!condSection.isEmpty())
            {
                for (const auto& field : condSection.fields())
                {
                    std::cout << "  [" << field.tag() << "] = "
                              << field.value().toStdString() << "\n";
                }
            }
            else
            {
                std::cout << "  <none>\n";
            }
        }
    }
    catch (const std::out_of_range& e)
    {
        std::cerr << "Buffer too short or invalid leg index: " << e.what() << "\n";
    }
    catch (const std::exception& e)
    {
        std::cerr << "Failed to extract repeated conditional sections: " << e.what() << "\n";
    }
}
```

---

## Notes

### Offset Computation

1. **Base Offset**  
   Start at `UniqueMandatorySize` (the fixed header length for all legs).  
2. **Skip Unique Conditional Section** _(only for leg 0)_  
   ```cpp
   if (leg == 0 && hasUniqueConditionalSection()) {
     offset += uniqueConditionalSection().fieldSize() + MinimumUniqueConditionalSize;
   }
   ```
3. **Skip Previous Legs’ Repeated Mandatory Sections**  
   For each `i` in `[0, leg)`:
   ```cpp
   offset +=
     RepeatedMandatorySize +
     repeatedMandatorySection(i).variableFieldSize();
   ```
4. **Return the Conditional Section**  
   The conditional section for the target leg immediately follows its repeated mandatory header:
   ```cpp
   return IataBcbpRepeatedConditionalSection(
     QStringView(m_data).mid(offset + RepeatedMandatorySize)
   );
   ```

### Important Constants

| Constant                        | Meaning                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| `UniqueMandatorySize`           | Fixed‑length header size before any conditional or repeated sections.                            |
| `MinimumUniqueConditionalSize`  | Minimum length of the unique conditional section (if present).                                   |
| `RepeatedMandatorySize`         | Fixed‑length header size for each repeated mandatory section (per leg).                          |

### Behavior on Out‑of‑Bounds

- **Qt Default (`QStringView::mid`)**  
  If the `pos` parameter exceeds the view’s length, an empty `QStringView` is returned (no exception).  
- **Non‑Qt or Custom Builds**  
  Behavior may differ; out‑of‑range access **might** throw or produce undefined results.  

### Leg Indexing

- BCBP leg indices are **zero‑based**.
- Requesting `leg` ≥ actual number of legs may yield an empty section or throw, depending on the underlying implementations.

---

**See Also**  
- `IataBcbp::hasUniqueConditionalSection()`  
- `IataBcbp::uniqueConditionalSection()`  
- `IataBcbp::repeatedMandatorySection(int)`  
- `IataBcbpRepeatedConditionalSection` (parser & field‑access API)

# airlineUseSection

# `IataBcbp::airlineUseSection`

## Overview

`airlineUseSection(int leg)` extracts the **airline use section** for the requested leg from the raw BCBP (Bar Coded Boarding Pass) data buffer. This variable-length section typically follows the mandatory and conditional sections defined by the IATA 2D barcode specification. The method navigates the buffer by accounting for the fixed-length headers, any present unique conditional section (which is only valid for the first leg), and the repeated mandatory/conditional sections of each leg until it reaches the airline use block. Special handling is added for carriers such as EasyJet that omit the unique conditional section but still place an airline use section directly after the fixed mandatory block.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `leg` | `int` | Zero-based index identifying which flight leg’s airline use section to retrieve. `0` corresponds to the first leg. |

## Returns

| Type | Description |
|------|-------------|
| `QString` | The raw airline use section for the requested leg. If the requested section is empty or the offsets resolve to an empty range, an empty `QString` is returned. |

## Exceptions / Errors

| Exception Type | Condition |
|----------------|-----------|
| `std::out_of_range` | Triggered if underlying helper methods (e.g., parsing repeated sections) attempt to read past the end of `m_data`. |
| `std::exception` (implementation-defined) | Any exceptions propagated by `IataBcbpRepeatedMandatorySection`, `IataBcbpRepeatedConditionalSection`, or `uniqueConditionalSection()` due to malformed data, invalid offsets, or constructor logic. |

> Note: Qt’s `QString::mid()`/`QStringView::mid()` do **not** throw on out-of-bounds offsets. However, helper routines invoked to compute offsets (such as reading field sizes) may throw if the BCBP buffer is truncated or corrupted.

## Examples

### Example 1: Retrieve the Airline Use Section for the First Leg

```cpp
#include "IataBcbp.h"
#include <iostream>

void printFirstLegAirlineUse(const std::string& rawData)
{
    IataBcbp bcbp(rawData);
    QString airlineUse = bcbp.airlineUseSection(0);
    if (!airlineUse.isEmpty()) {
        std::cout << "Airline use (leg 0): " 
                  << airlineUse.toStdString() << "\n";
    } else {
        std::cout << "No airline use section found for leg 0.\n";
    }
}
```

### Example 2: Iterate All Legs and Log Their Airline Use Sections

```cpp
#include "IataBcbp.h"
#include <iostream>

void logAirlineUsePerLeg(const std::string& rawData, int legCount)
{
    IataBcbp bcbp(rawData);
    for (int leg = 0; leg < legCount; ++leg) {
        try {
            QString section = bcbp.airlineUseSection(leg);
            std::cout << "Leg " << leg << " airline use: "
                      << section.toStdString() << "\n";
        } catch (const std::exception& e) {
            std::cerr << "Failed to parse airline use for leg " << leg
                      << ": " << e.what() << "\n";
        }
    }
}
```

## Notes

- **Offset Calculation Strategy**  
  - Starts after `UniqueMandatorySize`.  
  - For each preceding leg, adds `RepeatedMandatorySize` plus the variable field size of that leg’s repeated mandatory block.  
  - When `leg == 0` and a unique conditional section exists, the method subtracts the unique conditional’s size (`fieldSize() + MinimumUniqueConditionalSize`) from the airline use block length and shifts the offset accordingly.

- **Unique Conditional Section Handling**  
  - The unique conditional section exists only on the first leg and is verified via `hasUniqueConditionalSection()`.  
  - If present, the airline use section is located after both the fixed mandatory block and the unique conditional section.  
  - For carriers that omit the unique conditional section (e.g., EasyJet), the method simply treats the airline use section as following the mandatory block without any extra offset.

- **Repeated Conditional Section Adjustment**  
  - A repeated conditional section immediately follows the repeated mandatory block for each leg. Its length (obtained through `IataBcbpRepeatedConditionalSection::conditionalFieldSize()`) is used to skip past it when locating the airline use section.

- **Empty Returns**  
  - An empty `QString` signifies either that the airline use section was absent, the computed length was zero, or that the underlying offsets extended beyond the available buffer.

- **Leg Bounds**  
  - The caller must ensure `leg` is within the valid range of legs contained in the BCBP. Out-of-range values may cause helper methods to throw exceptions or return empty strings.

- **Qt’s QStringView Usage**  
  - Slicing is performed through `QStringView::mid()`, which is safe even if offsets exceed the buffer size (Qt returns an empty view rather than throwing). Any exceptions are expected to originate from user-created helper objects invoked to compute the offsets.

By following this logic, `airlineUseSection()` provides a reliable mechanism to isolate and retrieve airline-specific data embedded in each boarding pass leg.

# hasSecuritySection

# `IataBcbp::hasSecuritySection`

```cpp
bool IataBcbp::hasSecuritySection() const;
```

---

## Overview

Determines whether the raw IATA Bar‐Coded Boarding Pass (BCBP) data stored in this `IataBcbp` instance contains a **security section**. According to the IATA BCBP specification, the security section—when present—is introduced by a caret (`^`) delimiter immediately following all mandatory sections (unique + repeated). This method computes the exact offset where that delimiter would appear and checks for its presence.

---

## Parameters

This method takes **no** parameters.

---

## Returns

**Type:** `bool`

- `true` if the computed offset is within the bounds of the internal data and the character at that position is `'^'` (the security‐section delimiter).  
- `false` otherwise (either the data is too short or the delimiter is not present).

---

## Exceptions / Errors

- This method does **not** throw.
- If the internal string (`m_data`) is shorter than the sum of its unique mandatory and all repeated mandatory sections (including their variable‐length fields), the check `offset < m_data.size()` fails and the method safely returns `false` (no out‐of‐bounds access occurs).

---

## Examples

### Example 1: BCBP String **with** a Security Section

```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    // A sample raw BCBP payload that includes '^SEC' as the security section.
    QString rawData =
      "M1DOE/JOHN          E1234567890123456ABCDEF"   // Unique mandatory
      "...(repeated legs + variable fields)..."        // Repeated mandatory
      "^SECURITY_PAYLOAD";                             // Security section starts with '^'

    IataBcbp bcbp(rawData);

    if (bcbp.hasSecuritySection())
        std::cout << "Security section detected.\n";
    else
        std::cout << "No security section.\n";

    return 0;
}
```

**Output:**
```
Security section detected.
```

---

### Example 2: BCBP String **without** a Security Section

```cpp
#include "IataBcbp.h"
#include <cassert>

int main()
{
    // This BCBP string ends right after the repeated mandatory fields—
    // there is no '^' delimiter for a security section.
    QString rawData =
      "M1DOE/JOHN          E1234567890123456ABCDEF"
      "...(repeated legs + variable fields)...";

    IataBcbp bcbp(rawData);

    // Expect hasSecuritySection() to return false
    assert(bcbp.hasSecuritySection() == false);

    return 0;
}
```

---

## Notes / Implementation Details

### Offset Calculation

1. **Start at** `UniqueMandatorySize`, the fixed length of the unique mandatory section.  
2. **Loop over each flight leg** (obtained via `uniqueMandatorySection().numberOfLegs()`) and advance the offset by:  
   - `RepeatedMandatorySize` (the fixed‐length portion of each repeated mandatory section)  
   - **plus** the variable‐field length for that leg as returned by  
     `IataBcbpRepeatedMandatorySection(QStringView(m_data).mid(offset)).variableFieldSize()`.  

### Delimiter Check

- After consuming all mandatory data sections, the method confirms two conditions:
  1. `offset < m_data.size()` to ensure there is at least one more character.
  2. `m_data[offset] == '^'` (Latin‑1 literal `'^'_L1`), which signals the start of the security section.

### Safety and Performance

- **Bounds‐checked**: The `offset < m_data.size()` guard prevents out‐of‐bounds access.  
- **No heap allocations**: Uses `QStringView` for zero‑copy slicing when computing variable‐field sizes.

### Dependencies

- **`uniqueMandatorySection()`** – to determine the number of legs.  
- **`IataBcbpRepeatedMandatorySection`** – to parse each repeated mandatory block and obtain its variable‐field length.  
- **Constants**:  
  - `UniqueMandatorySize` &mdash; length of the unique mandatory section.  
  - `RepeatedMandatorySize` &mdash; length of each repeated mandatory section (fixed part).

---

*End of documentation for `IataBcbp::hasSecuritySection()`*

# securitySection

# `IataBcbp::securitySection()`

```cpp
IataBcbpSecuritySection IataBcbp::securitySection() const
{
    int offset = UniqueMandatorySize;
    for (auto i = 0; i < uniqueMandatorySection().numberOfLegs(); ++i) {
        offset += RepeatedMandatorySize
                + IataBcbpRepeatedMandatorySection(QStringView(m_data).mid(offset))
                      .variableFieldSize();
    }
    return IataBcbpSecuritySection(QStringView(m_data).mid(offset));
}
```

---

## Overview

Parses and returns the **security section** of an IATA Bar‑Coded Boarding Pass (BCBP) record. The security section immediately follows:

1. The **unique mandatory section** (fixed length: `UniqueMandatorySize`), and  
2. All **repeated mandatory sections** (one per flight leg), each of which may include a variable‑length field.

This method computes the byte offset into the raw BCBP data buffer (`m_data`) by:

- Starting at the end of the unique mandatory section.
- Iterating once for each leg (as reported by `uniqueMandatorySection().numberOfLegs()`), advancing the offset by the fixed `RepeatedMandatorySize` plus whatever extra bytes that leg’s variable‑length field consumes.
- Slicing the remainder of the string from that computed offset and constructing an `IataBcbpSecuritySection`, which exposes all security‑related fields (e.g. security data, version, etc.).

---

## Parameters

This method takes **no parameters**.

---

## Returns

| Type                          | Description                                                                                       |
|-------------------------------|---------------------------------------------------------------------------------------------------|
| `IataBcbpSecuritySection`     | An object wrapping the raw security‑section substring of the BCBP data. Consumers can use its accessors (e.g. `.securityData()`, `.securityVersion()`) to parse individual fields. |

---

## Exceptions / Errors

- **No exceptions** are thrown by this function itself.
- If the internal data buffer (`m_data`) is **shorter** than the computed offset, `QStringView::mid()` will return an empty (or truncated) view. Downstream parsing of `IataBcbpSecuritySection` may then yield incomplete or empty fields.
- Client code desiring strict conformance should verify raw data length or validate the returned section’s size before interpreting its fields.

---

## Examples

### Example 1: Basic Extraction and Printing

```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    // Example raw BCBP string (unique + repeated + security data)
    QString rawData =
        "M1DOE/JOHN          E1234567890123456ABCDEF…"   // Unique mandatory (30 chars)
        "001YNY  051YNY      "                          // Repeated mandatory #1 (fixed + var)
        "SECURITYDATA12345";                             // Security section

    IataBcbp bcbp(rawData);

    // Extract security section
    IataBcbpSecuritySection sec = bcbp.securitySection();

    // Print the raw security payload
    std::cout << "Security Section Raw Data: "
              << sec.rawData().toStdString() << std::endl;

    return 0;
}
```

### Example 2: Multi‑Leg Boarding Pass and Field Access

```cpp
#include "IataBcbp.h"
#include <iostream>

int main()
{
    // Construct a BCBP string with 2 legs (numberOfLegs() == 2).
    QString multiLegData =
        "M1SMITH/JOHN         E9999999999999999XXXXXX…"   // Unique mandatory
        "001YNY  051YNYdataA"                              // Repeated mandatory – leg 1
        "002YNY  062YNYdataB"                              // Repeated mandatory – leg 2
        "SEC12345ABCDE";                                   // Security section

    IataBcbp bcbp(multiLegData);

    // Confirm number of legs
    int legs = bcbp.uniqueMandatorySection().numberOfLegs();
    std::cout << "Number of Legs: " << legs << std::endl;

    // Retrieve and parse the security section
    auto security = bcbp.securitySection();
    std::cout << "Security Version : " << security.securityVersion().toStdString() << "\n"
              << "Security Data    : " << security.securityData().toStdString() << std::endl;

    return 0;
}
```

---

## Notes / Implementation Details

### Offsets and Sizes

| Constant                   | Description                                                                                         |
|----------------------------|-----------------------------------------------------------------------------------------------------|
| `UniqueMandatorySize`      | Fixed length (in bytes/characters) of the unique mandatory section as per IATA BCBP spec.            |
| `RepeatedMandatorySize`    | Fixed length of each repeated mandatory section header (does **not** include the variable‑length tail). |

### Offset Calculation

1. **Start** at `offset = UniqueMandatorySize`.
2. For **each leg** (`i = 0; i < numberOfLegs(); ++i`):
   - Slice the next `RepeatedMandatorySize` bytes.
   - Read that leg’s variable‑length field length via  
     `IataBcbpRepeatedMandatorySection(QStringView(m_data).mid(offset)).variableFieldSize()`.
   - Advance `offset` by the sum of the fixed header and its variable tail.
3. **Slice** the remainder of `m_data` (`QStringView(m_data).mid(offset)`) to feed the `IataBcbpSecuritySection` constructor.

### Zero‑Copy Slicing

- Utilizes **`QStringView`** to avoid extra allocations or copies when slicing the original raw string (`m_data`).

### Truncation Behavior

- If `m_data.length() < offset`, `QStringView::mid()` yields an empty view.
- No thrown exceptions, but the resulting `IataBcbpSecuritySection` may contain incomplete data.

---

*End of documentation for `IataBcbp::securitySection()`.*

# rawData

# `rawData`

Retrieves the underlying raw IATA BCBP (Bar Coded Boarding Pass) data string stored within the `IataBcbp` instance.

---

## Overview

The `rawData` method is a simple getter that returns the complete, unparsed IATA BCBP payload as a Qt `QString`. This is useful for scenarios in which you need to:

- Log or display the original boarding‑pass payload.
- Pass the raw data on to another system or component for custom parsing/validation.
- Store or archive the exact BCBP string without any transformations.

```cpp
QString IataBcbp::rawData() const;
```

---

## Parameters

This method does **not** take any parameters.

| Name | Type | Description          |
|:----:|:----:|:---------------------|
| —    | —    | No parameters required |

---

## Returns

| Type    | Description                                          |
|---------|------------------------------------------------------|
| QString | A copy of the internal raw IATA BCBP data string.    |

---

## Exceptions / Errors

This function is guaranteed not to throw any exceptions:

- **No exceptions thrown.**  
- Always returns a valid `QString` (possibly empty if no data was set).

---

## Examples

### Example 1: Basic Retrieval

```cpp
#include <QDebug>
#include "IataBcbp.h"

void printBoardingPass(const IataBcbp& pass) {
    // Retrieve the raw BCBP payload
    QString data = pass.rawData();
    qDebug() << "Raw BCBP data:" << data;
}

int main() {
    IataBcbp boardingPass("M1DOE/JOHN           E1234567890ABC1234XYZ");
    printBoardingPass(boardingPass);
    return 0;
}
```

**Output:**
```
Raw BCBP data: "M1DOE/JOHN           E1234567890ABC1234XYZ"
```

---

### Example 2: Saving Raw Data to a File

```cpp
#include <QFile>
#include <QTextStream>
#include "IataBcbp.h"

bool saveRawBcbpToFile(const IataBcbp& pass, const QString& filePath) {
    QFile file(filePath);
    if (!file.open(QIODevice::WriteOnly | QIODevice::Text)) {
        return false;  // Could not open file for writing
    }

    QTextStream out(&file);
    out << pass.rawData() << "\n";
    file.close();
    return true;
}

int main() {
    IataBcbp bp("M1DOE/SMITH          E9876543210DEF5678UVW");
    if (saveRawBcbpToFile(bp, "boarding_pass.txt")) {
        qDebug() << "BCBP data saved successfully.";
    } else {
        qDebug() << "Failed to save BCBP data.";
    }
    return 0;
}
```

---

## Notes

- **Const-correctness**: This method is declared `const` and will not modify the object’s state.
- **Copy semantics**: Returns a deep copy of the internal `m_data` member. If you require zero-copy performance, consider exposing a `const QString&` accessor (though this may expose internal state).
- **Thread safety**: As long as no other thread modifies the same `IataBcbp` instance concurrently, reading via `rawData()` is safe.
- **Empty data**: If the `IataBcbp` object was default constructed or no data was set, `rawData()` returns an empty `QString`.

---

*End of documentation for `IataBcbp::rawData()`*

# maybeIataBcbp

# `IataBcbp::maybeIataBcbp`

## Overview

`maybeIataBcbp` is a lightweight, heuristic check to determine whether a raw data buffer **might** conform to the IATA Bar Coded Boarding Pass (BCBP) specification. It verifies that:

1. The buffer length meets a predefined minimum size (`MinimumViableSize`).
2. The first character is the literal ASCII `'M'`.
3. The second character is an ASCII digit (`'0'`–`'9'`), representing the BCBP format version.

This function is **not** a full parser or validator of the BCBP standard; it only filters out obviously invalid payloads before performing more expensive parsing or validation steps.

---

## Signature

```cpp
bool IataBcbp::maybeIataBcbp(const QByteArray &data);
```

---

## Parameters

| Name   | Type                      | Description                                                                                 |
| ------ | ------------------------- | ------------------------------------------------------------------------------------------- |
| `data` | `const QByteArray &`      | Raw byte sequence to inspect. Typically this is the entire scanned barcode or mag‑stripe dump. |

---

## Returns

`bool`  
- **`true`** if `data` passes the minimal checks for an IATA BCBP (size, leading `'M'`, version digit).  
- **`false`** otherwise.

---

## Exceptions / Errors

This function is exception‑safe and does **not** throw. All accesses to `data` are guarded by the `data.size() >= MinimumViableSize` check.

---

## Examples

### Example 1: Quick check for a valid-looking BCBP record

```cpp
#include <QByteArray>
#include <QDebug>

// Assume MinimumViableSize is defined elsewhere, e.g. 60
if (IataBcbp::maybeIataBcbp(QByteArray("M1SMITH/JOHN           EWRLAX   012A 060F"))) {
    qDebug() << "Looks like a BCBP record – proceed with full parsing.";
} else {
    qDebug() << "Not a BCBP boarding pass.";
}
```

**Output (approximate):**
```
"Looks like a BCBP record – proceed with full parsing."
```

---

### Example 2: Filtering out invalid data streams

```cpp
#include <QByteArray>
#include <iostream>

void processStream(const QByteArray& chunk) {
    if (!IataBcbp::maybeIataBcbp(chunk)) {
        std::cout << "Skipping non-BCBP data segment.\n";
        return;
    }
    // At this point, you may call your full BCBP parser/validator...
    std::cout << "Buffer passes preliminary BCBP check.\n";
}

int main() {
    QByteArray junkData("XYZ123");
    QByteArray possibleBcbp("M2A12345678EXAMPLE/FIRSTNAME  JFKLHR   045C 015D");
    
    processStream(junkData);        // Skipped
    processStream(possibleBcbp);    // Passed
    return 0;
}
```

**Output:**
```
Skipping non-BCBP data segment.
Buffer passes preliminary BCBP check.
```

---

## Notes

- **Heuristic only**: Passing this test does _not_ guarantee conformance to the full IATA BCBP specification. You must still invoke a dedicated parser/validator for complete field‐level checks (e.g., date, airport codes, seat designators).
- **`MinimumViableSize`**: Defined elsewhere in the `IataBcbp` class (commonly around 60 characters for the mandatory fields in the IATA standard). Adjust this constant if you support newer/extended BCBP versions.
- **Character set**: This check assumes ASCII encoding for the first two bytes (`'M'` and `'0'–'9'`). Non‑ASCII or multibyte encodings should be normalized before calling this function.
- **Performance**: Extremely fast—only three simple operations are performed: a size check, a byte comparison, and a digit test. Ideal for streaming or bulk‐scan scenarios.

# maybeIataBcbp

# `maybeIataBcbp`

```cpp
bool IataBcbp::maybeIataBcbp(const QString &data)
{
    return data.size() >= MinimumViableSize
        && data[0] == 'M'_L1
        && data[1].isDigit();
}
```

---

## Overview

`maybeIataBcbp` is a lightweight validation helper that checks whether a given `QString` plausibly conforms to the minimal requirements of an IATA BCBP (Boarding Pass) data record. In particular, it verifies:

1. The input string meets or exceeds the class’s predefined minimum length (`MinimumViableSize`).
2. The first character is `'M'`, indicating the mandatory format identifier.
3. The second character is a digit, representing the format version or subclass.

Use this function to quickly filter out strings that cannot possibly be a valid BCBP before performing any heavier parsing or decoding.

---

## Parameters

| Name   | Type               | Description                                                         |
|--------|--------------------|---------------------------------------------------------------------|
| `data` | `const QString &`  | The raw boarding-pass data string to be tested for minimal validity. |

---

## Returns

| Type   | Description                                                                                   |
|--------|-----------------------------------------------------------------------------------------------|
| `bool` | `true` if `data` has at least `MinimumViableSize` characters, starts with `'M'`, and has a digit at position 1; otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw exceptions.  
- If `data.size() < MinimumViableSize`, the function simply returns `false` (safe short‑circuit).  
- No out‑of‑bounds access occurs because the size check precedes any indexing.

---

## Examples

### Example 1: Valid BCBP Header

```cpp
#include <QString>
#include <QDebug>

// Suppose MinimumViableSize is defined as 2 (for demonstration).
// In real usage, it will be much larger (e.g. 60+ characters for a full BCBP record).

QString rawPass = "M1SMITH/JOHN      AA123 Y  20231201";
if (IataBcbp::maybeIataBcbp(rawPass)) {
    qDebug() << "Looks like a valid BCBP header. Proceed with parsing.";
} else {
    qDebug() << "Not a valid BCBP header.";
}
```

**Output:**
```
"Looks like a valid BCBP header. Proceed with parsing."
```

---

### Example 2: Invalid or Non‑BCBP String

```cpp
#include <QString>
#include <QDebug>

QString rawData = "B2345XYZ";  // Does not start with 'M', or is too short.
if (!IataBcbp::maybeIataBcbp(rawData)) {
    qDebug() << "Rejecting data: not a boarding‑pass record.";
}
```

**Output:**
```
"Rejecting data: not a boarding‑pass record."
```

---

## Notes

- **`MinimumViableSize`**  
  A class‑level constant that defines the minimal length (in characters) for a plausible BCBP record. This prevents out‑of‑bounds indexing and ensures that further parsing will have at least the mandatory header fields present.

- **Literal `'M'_L1`**  
  Uses Qt’s [`QChar` literal operator](https://doc.qt.io/qt-5/qchar.html#literal-operators) (`_L1`) to create a high‑performance single‑character literal of type `QChar`.

- **Digit Check**  
  `data[1].isDigit()` leverages `QChar::isDigit()`, which covers all Unicode digits (0–9 and other digit sets). For strict ASCII-only digits, consider `data[1].isLatin1() && data[1].unicode() >= '0' && data[1].unicode() <= '9'`.

- **Performance**  
  This function performs only three very cheap operations (size check, character comparison, digit test). It is safe to call repeatedly on large datasets as a preliminary filter before more expensive parsing steps.

- **Thread Safety**  
  As a `const` method operating on an immutable `QString` reference and static constants, `maybeIataBcbp` is thread‑safe.