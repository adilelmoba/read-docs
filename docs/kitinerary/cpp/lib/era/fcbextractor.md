# ticketNameForDocument

```markdown
# `ticketNameForDocument`

## Overview
`ticketNameForDocument` is a helper function used to extract the most appropriate human-readable ticket name from a document variant. It inspects the supplied document object (which must be one of the supported versioned data types) and returns the first available descriptive string, preferring tariff descriptions, followed by pass descriptions for pass documents, and finally falling back to the document’s info text. This provides a consistent way to name tickets in UI presentations or logs without requiring callers to know the exact document type.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `doc` | `const T &` (a variant-like object) | The document instance to examine. `T` must be compatible with `std::visit` and contain one of the following versioned data types: `ReservationData`, `OpenTicketData`, or `PassData`. Each type is expected to expose `tariffs`, `infoText`, and, for `PassData`, `passDescription` members. |

## Returns
- **Type:** `QString`
- **Description:** The first non-empty string found in the following priority order:
  1. Description of the first tariff (`tariffDesc`).
  2. Pass description (`passDescription`) — only when the document is `PassData`.
  3. The document’s informational text (`infoText`).
  If none of the above values are available, an empty `QString` is returned.

## Exceptions/Errors
- This function does not throw exceptions by itself. However, it assumes that:
  - The `doc` variant holds a supported type.
  - Accessing `tariffs.at(0)` is safe because it is guarded by `isEmpty()`.
  - Member strings (like `tariffDesc`, `passDescription`, `infoText`) are accessible.

Ensure the document data is well-formed before calling this helper.

## Examples

### Example 1: Extracting a tariff description
```cpp
auto reservation = ReservationData{};
reservation.tariffs.append({ .tariffDesc = "Express Saver" });
reservation.infoText = "Standard reservation";

QString name = ticketNameForDocument(reservation);
// name == "Express Saver"
```

### Example 2: Falling back to pass description
```cpp
auto passDoc = PassData{};
passDoc.passDescription = "Weekend Pass";
passDoc.infoText = "Valid for the weekend only";
passDoc.tariffs.clear();

QString name = ticketNameForDocument(passDoc);
// name == "Weekend Pass"
```

### Example 3: Using info text as last resort
```cpp
auto ticket = OpenTicketData{};
ticket.infoText = "Open ticket, inquire at counter";
ticket.tariffs.clear();

QString name = ticketNameForDocument(ticket);
// name == "Open ticket, inquire at counter"
```

## Notes
- The function is marked `[[nodiscard]]` to encourage callers to use the returned value, preventing silent drops of ticket names.
- It uses `std::visit` to work with variant-like types in a type-safe manner.
- The helper relies on compile-time machinery (`is_any_of_v` with `FCB_VERSIONED`) to ensure it operates only on the supported document types.
- The checked order of fields captures the most specific description first (tariff), then fallbacks, guaranteeing the best available ticket naming information.
- Because it returns an empty `QString` when nothing is available, callers should handle empty strings gracefully, depending on the context (e.g., showing a default label or hiding the name).

# ticketName

```markdown
# `ticketName`

## Overview
`ticketName` extracts the most appropriate, human-readable name for a rail ticket represented by a `Fcb::UicRailTicketData` variant. It iterates through all contained transport documents, attempts to derive a descriptive label using the `ticketNameForDocument` helper, and returns the first non-empty result. This function centralizes the logic of selecting the best available ticket name for use in UI labels, logs, or notifications without exposing document internals to callers.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `fcb` | `const Fcb::UicRailTicketData &` | Variant containing one of the supported ticket data versions. Each variant holds a collection of transport documents to inspect for naming information. The function uses `std::visit` to handle the active variant type generically. |

## Returns
- **Type:** `QString`
- **Description:** The first non-empty ticket name extracted from the transport documents (via `ticketNameForDocument`). If no descriptive string is available across all documents, an empty `QString` is returned.

## Exceptions/Errors
- This function does not explicitly throw exceptions.
- It assumes that every visited variant type exposes a `transportDocument` iterable and that `ticketNameForDocument` safely handles each document. If `transportDocument` is empty or contains documents without usable names, an empty `QString` is returned.

## Examples

### Example 1: Retrieving the first available ticket name
```cpp
Fcb::UicRailTicketData ticketData = ...; // contains a variant such as ReservationData
QString name = FcbExtractor::ticketName(ticketData);
if (!name.isEmpty()) {
    ui->ticketLabel->setText(name);
}
```

### Example 2: Handling multiple documents with fallbacks
```cpp
Fcb::UicRailTicketData ticketData = ...; // contains documents with varying infoText
QString name = FcbExtractor::ticketName(ticketData);
// If the first document lacks a tariff description, the next document is checked,
// ensuring the UI still receives the best available label.
```

### Example 3: Gracefully handling empty descriptions
```cpp
Fcb::UicRailTicketData ticketData = ...; // all documents missing descriptions
QString name = FcbExtractor::ticketName(ticketData);
// name will be empty, so the caller can decide to display a placeholder instead.
```

## Notes
- The implementation relies on `std::visit` to operate on the variant in a type-safe way, keeping the function agnostic to specific FCB data versions.
- `ticketNameForDocument` encapsulates the priority logic of selecting `tariffDesc`, `passDescription`, or `infoText`, so `ticketName` does not need to duplicate that knowledge.
- Iterating through `transportDocument` ensures that even if the first document lacks a name, subsequent documents can still provide a descriptive string.
- Because an empty `QString` is a valid return, callers should always verify the result before presenting it to users, potentially falling back to a generic label.
```

# fcbReference

# `fcbReference`

Retrieves a standardized reference string from various FCB‐versioned data types.  
The function first checks for an IA5 (ASCII) reference and, if present, returns it; otherwise, it falls back to a numeric reference (if set). If neither is available—or if the caller passes a type outside the supported set—the function returns an empty `QString`.

---

## Table of Contents

1. [Overview](#overview)  
2. [Template Parameters](#template-parameters)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Usage Examples](#usage-examples)  
7. [Notes](#notes)  

---

## Overview

```cpp
[[nodiscard]] static QString fcbReference(const T &data);
```

- **Purpose**: Extracts a human‐readable reference from FCB‐versioned data (`ReservationData`, `OpenTicketData`, `PassData`).  
- **Behavior**:  
  1. If `data.referenceIA5` is non‐empty, returns it (converted from Latin‑1).  
  2. Else if `data.referenceNum` is set, returns its decimal string representation.  
  3. Otherwise, returns an empty `QString`.  

The function is marked `[[nodiscard]]` to discourage ignoring its return value.

---

## Template Parameters

| Name | Description |
|:----:|:------------|
| `T`  | A versioned FCB data type. Must satisfy `is_any_of_v<decltype(data), FCB_VERSIONED(ReservationData), FCB_VERSIONED(OpenTicketData), FCB_VERSIONED(PassData)>`. |

> **Note:**  
> `FCB_VERSIONED(X)` is a macro (or alias) that expands to all supported versioned variants of type `X` (e.g., `X_v1`, `X_v2`, …).  

---

## Parameters

| Name   | Type    | Description |
|:-------|:--------|:------------|
| `data` | `const T &` | The FCB data instance from which to extract the reference. Must be one of the versioned types:  
> - `FCB_VERSIONED(ReservationData)`  
> - `FCB_VERSIONED(OpenTicketData)`  
> - `FCB_VERSIONED(PassData)` |

---

## Return Value

| Type      | Description |
|:----------|:------------|
| `QString` | - IA5 reference (ASCII) if present.<br/>- Otherwise, decimal representation of the numeric reference if set.<br/>- Empty string if no reference is available or if `T` is not among the supported versioned types. |

---

## Exceptions / Error Handling

- **No explicit exceptions** are thrown by this function.  
- Underlying Qt calls (`QString::fromLatin1`, `QString::number`) are not expected to throw in normal usage.
- If `T` is not one of the supported types, the `if constexpr` branch is discarded at compile time, and the function simply returns an empty `QString`.

---

## Usage Examples

### Example 1: ReservationData with an IA5 reference

```cpp
#include <QString>
#include "reservationdata_v1.h"   // Defines FCB_VERSIONED(ReservationData)

// Assume ReservationData_v1 has a public member:
//   QByteArray referenceIA5;
//   void referenceNumIsSet() const;
//   quint64 referenceNum;

using ReservationV1 = FCB_VERSIONED(ReservationData);

ReservationV1 reservation;
reservation.referenceIA5 = "ABC123XYZ";  // IA5 reference set
reservation.referenceNum = 0;            // numeric part irrelevant
// reservation.referenceNumIsSet() == false

QString ref = MyClass::fcbReference(reservation);
// ref == "ABC123XYZ"
```

### Example 2: OpenTicketData with only a numeric reference

```cpp
#include <QString>
#include "openticketdata_v2.h"   // Defines FCB_VERSIONED(OpenTicketData)

using OpenTicketV2 = FCB_VERSIONED(OpenTicketData);

OpenTicketV2 ticket;
ticket.referenceIA5.clear();  // no IA5 reference
ticket.referenceNum = 7890;
ticket.setReferenceNumIsSet(true);

QString ref = MyClass::fcbReference(ticket);
// ref == "7890"
```

### Example 3: PassData with neither reference set

```cpp
#include <QString>
#include "passdata_v1.h"   // Defines FCB_VERSIONED(PassData)

using PassV1 = FCB_VERSIONED(PassData);

PassV1 pass;
// pass.referenceIA5 is empty by default
// pass.referenceNumIsSet() == false

QString ref = MyClass::fcbReference(pass);
// ref.isEmpty() == true
```

### Example 4: Unsupported type

```cpp
#include <QString>

struct OtherData { /* ... */ };
OtherData other;

QString ref = MyClass::fcbReference(other);
// Compile‐time: if constexpr discards the block; runtime ref == ""
```

---

## Notes

- **Compile‑time guard**  
  The use of `if constexpr` plus the `is_any_of_v<…>` trait ensures that the reference‐extraction code is only instantiated for the supported FCB‐versioned types. Other types will compile cleanly but always yield an empty string.
- **Character encoding**  
  IA5 references are stored as raw bytes (`QByteArray`) and interpreted as Latin‑1 (`fromLatin1`), matching the FCB schema for ASCII/IA5 strings.
- **No side effects**  
  This function does not modify `data` in any way.
- **Numeric reference formatting**  
  The numeric reference is always converted to a base‑10 string via `QString::number()`.
- **Return value sensitivity**  
  Marked `[[nodiscard]]` to remind callers to use the returned value; ignoring it may indicate a logic error.

---

_End of documentation._

# pnr

# `FcbExtractor::pnr`

Extracts the Passenger Name Record (PNR) from a UIC‑rail ticket data structure, giving priority to the issuer’s PNR and falling back to any transport‐document reference.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Error Handling](#error-handling)  
6. [Usage Examples](#usage-examples)  
7. [Notes & Implementation Details](#notes--implementation-details)  

---

## Overview

```cpp
QString FcbExtractor::pnr(const Fcb::UicRailTicketData &fcb);
```

The `pnr` function inspects a UIC‐rail ticket payload (`Fcb::UicRailTicketData`, which is a variant of several versioned ticket‐data types) and returns the most appropriate PNR (Passenger Name Record) string:

1. **Issuer PNR** – If the low‐level `issuingDetail.issuerPNR` field is non‐empty, return it (interpreted as Latin‑1).  
2. **Fallback via `fcbReference`** – Otherwise, iterate through all `transportDocument` entries; for each document’s `ticket`, call `fcbReference(doc)` and return the first non‐empty result.  
3. **Empty** – If neither source yields a PNR, return an empty `QString`.  

This allows calling code to consistently retrieve a PNR regardless of which versioned schema (v1, v2, …) the data conforms to.

---

## Function Signature

```cpp
QString FcbExtractor::pnr(const Fcb::UicRailTicketData &fcb);
```

---

## Parameters

| Name | Type                                    | Description                                                                                  |
|:----:|:----------------------------------------|:---------------------------------------------------------------------------------------------|
| `fcb`| `const Fcb::UicRailTicketData &`        | A UIC rail ticket data variant.  Internally this may be `UicRailTicketData_v1`, `_v2`, etc. |

---

## Return Value

| Type       | Description                                                                                                                                              |
|:-----------|:---------------------------------------------------------------------------------------------------------------------------------------------------------|
| `QString`  | - The issuer’s PNR (converted from Latin‑1) if `issuingDetail.issuerPNR` is non‐empty. <br>- Otherwise the first non‐empty reference returned by `fcbReference` for any transport document. <br>- An empty string if no PNR/reference is available. |

---

## Error Handling

- **No exceptions** are thrown by this function.  
- All Qt operations (`QString::fromLatin1`, variant visitation via `std::visit`, etc.) are exception‐safe in this context.  
- If the variant does not match any expected ticket schema versions, the lambdas simply fall through and return an empty `QString`.

---

## Usage Examples

### Example 1: Issuer‐provided PNR

```cpp
#include "UicRailTicketData_v1.h"
#include "FcbExtractor.h"

Fcb::UicRailTicketData ticket = /* assume populated variant with v1 data */;
// Inside the v1 schema:
ticket.get<UicRailTicketData_v1>().issuingDetail.issuerPNR = QByteArrayLiteral("ABC123");

QString pnr = FcbExtractor::pnr(ticket);
// pnr == "ABC123"
```

### Example 2: Fallback to `fcbReference` in Transport Document

```cpp
#include "UicRailTicketData_v2.h"
#include "FcbExtractor.h"

// Prepare a v2 ticket with no issuerPNR but with a transport document
Fcb::UicRailTicketData ticket = /* variant holds UicRailTicketData_v2 */;
auto &dataV2 = ticket.get<UicRailTicketData_v2>();

dataV2.issuingDetail.issuerPNR.clear();  // no direct PNR
// Suppose transportDocument is a vector of docs; each doc.ticket is a variant:
TransportDocument doc;
doc.ticket = /* some OpenTicketData_v1 or ReservationData_v2 with referenceIA5 = "XYZ789" */;
dataV2.transportDocument.push_back(doc);

QString pnr = FcbExtractor::pnr(ticket);
// pnr == "XYZ789"  (via fcbReference(doc))
```

### Example 3: No PNR Available

```cpp
#include "UicRailTicketData_v1.h"
#include "FcbExtractor.h"

Fcb::UicRailTicketData emptyTicket = /* empty or default‐constructed variant with v1 data */;
auto &d = emptyTicket.get<UicRailTicketData_v1>();
d.issuingDetail.issuerPNR.clear();      // no issuer PNR
// transportDocument is empty by default

QString pnr = FcbExtractor::pnr(emptyTicket);
// pnr.isEmpty() == true
```

---

## Notes & Implementation Details

- **Variant Dispatch**  
  Uses `std::visit` to handle all versioned variants of `UicRailTicketData` uniformly.  
- **Latin‑1 Encoding**  
  The issuer PNR (`issuerPNR`) is stored in a raw `QByteArray` (IA5/ASCII). We convert it to `QString` via `QString::fromLatin1`.  
- **Dependency on `fcbReference`**  
  This function delegates to `fcbReference(doc.ticket)` to extract a human‑readable reference (IA5 or numeric) from each transport document’s ticket payload.  
- **First‐found Semantics**  
  As soon as a non‐empty PNR/reference is encountered (either issuer or fallback), it is returned. Further documents are **not** examined.  
- **No Side Effects**  
  The input data (`fcb`) remains unmodified.  
- **Performance**  
  Both issuers and transport documents are typically small; the overhead of variant visitation and loop is negligible for real‑world ticket payload sizes.  

---

*End of Documentation.*

# seatingType

# `seatingType`

Retrieves the seating (class) code as a human‑readable string from a UIC rail ticket data structure. It inspects all transport documents in the ticket, picks the first one whose ticket payload carries a `classCode`, and converts that code via `FcbUtil::classCodeToString`. If no valid class code is found, an empty `QString` is returned.

---

## Table of Contents

1. [Overview](#overview)  
2. [Prototype](#prototype)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

The `seatingType` method is part of the `FcbExtractor` class and is designed to extract the passenger class code (e.g., first class, second class, etc.) from a UIC‐style rail ticket (`Fcb::UicRailTicketData`) representation. Internally, it uses two nested `std::visit` calls on `std::variant` types to handle multiple versions of ticket data (reservation, open ticket, pass data, etc.). It stops at the first transport document which provides a non‑empty class code.

---

## Prototype

```cpp
QString FcbExtractor::seatingType(const Fcb::UicRailTicketData &fcb);
```

---

## Parameters

| Name | Type                                    | Description                                                                                     |
| ---- | --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| fcb  | `const Fcb::UicRailTicketData &`        | A variant‐based structure representing a UIC rail ticket. Contains one or more transport documents, each holding a variant ticket payload. |

---

## Return Value

| Type        | Description                                                                                         |
|-------------|-----------------------------------------------------------------------------------------------------|
| `QString`   | The human‑readable class (seating) code, as produced by `FcbUtil::classCodeToString()`. Returns an empty string if no valid class code is found or if the ticket payload does not match the expected ticket types. |

---

## Exceptions / Error Handling

- **No exceptions** are thrown directly by `seatingType()`.
- If `FcbUtil::classCodeToString()` internally throws or asserts on invalid codes, those exceptions will propagate to the caller.
- If the provided `fcb` contains no transport documents or none match the known ticket types with a `classCode`, an empty `QString` is returned.

---

## Examples

### Example 1: Basic Usage

```cpp
#include "FcbExtractor.h"
#include "FcbTypes.h"
#include <QDebug>

void printSeating(const Fcb::UicRailTicketData &ticketData)
{
    QString seatClass = FcbExtractor::seatingType(ticketData);
    if (!seatClass.isEmpty()) {
        qDebug() << "Passenger class:" << seatClass;
    } else {
        qDebug() << "No seating class found in ticket.";
    }
}

// Somewhere in your code…
Fcb::UicRailTicketData myTicket = /* obtain or decode the ticket */;
printSeating(myTicket);
```

### Example 2: Constructing a ReservationData Ticket Manually

```cpp
#include "FcbExtractor.h"
#include "FcbTypes.h"
#include "FcbUtil.h"
#include <QDebug>

void demoReservation()
{
    // Manually create a reservation payload
    Fcb::ReservationData resData;
    resData.classCode = Fcb::ClassCode::Second;  // e.g., “2” for second class

    // Wrap into the variant-based UIC rail ticket container
    Fcb::UicRailTicketData uicTicket = resData;

    // Extract seating type
    QString result = FcbExtractor::seatingType(uicTicket);
    qDebug() << "Extracted class code:" << result;  
    // Expected output: "2nd Class" (or whatever FcbUtil::classCodeToString maps to)
}

int main()
{
    demoReservation();
    return 0;
}
```

---

## Notes

- **Nested `std::visit`**  
  - The outer `std::visit` dispatches on the versioned ticket type (`ReservationData`, `OpenTicketData`, `PassData`, etc.).  
  - The inner `std::visit` examines each transport document’s `.ticket` variant.
- **FCB_VERSIONED Macro**  
  The `FCB_VERSIONED(...)` macro is used to handle multiple versions of the same logical payload type. The `if constexpr (is_any_of_v<...>)` check filters only those document types that carry a `classCode`.
- **Early Exit**  
  As soon as a non‑empty string is returned (i.e., the first valid class code), the function stops scanning further documents.
- **Extensibility**  
  To support additional ticket types carrying a `classCode`, simply add them to the `is_any_of_v<...>` list in the inner `if constexpr` expression.
- **Dependencies**  
  ```cpp
  #include <variant>
  #include <QString>
  #include "FcbUtil.h"
  #include "FcbTypes.h"   // ReservationData, OpenTicketData, PassData, etc.
  ```

---

*Document generated by the FcbExtractor team – keep this reference up to date when ticket‐payload versions change.*

# formatIssuerId

# `formatIssuerId`

A utility function for converting an integer issuer identifier into a fixed‑width, zero‑padded `QString`. Ensures that IDs shorter than 4 characters are left‑padded with `'0'` characters to produce a minimum length of 4. If the numeric string is already 4 or more characters long, it is returned unchanged.

---

## Function Signature

```cpp
[[nodiscard]] static QString formatIssuerId(int num);
```

---

## Overview

`formatIssuerId` takes an integer value (`num`) and returns its decimal representation as a `QString`, left‑padding it with zeros so that the resulting string is at least 4 characters wide. This is commonly used when you need fixed‑width identifiers (e.g., invoice numbers, card issuer IDs, or sequence numbers) in user interfaces, reports, or data files.

---

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `num` | `int` | The integer issuer ID to format. Can be positive, zero, or negative. |

---

## Returns

**Type:** `QString`

A QString containing the decimal representation of `num`, left‑padded with `'0'` characters if its length is less than 4. If the number of digits (including a leading minus sign for negative values) is already ≥ 4, the function returns the full representation unchanged.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  May be thrown if memory allocation fails during `QString` operations. (Qt APIs do not typically throw exceptions, but standard library allocators might.)

_No other exceptions are explicitly thrown by this function._

---

## Examples

### Basic Usage

```cpp
QString id1 = MyClass::formatIssuerId(7);
// id1 == "0007"

QString id2 = MyClass::formatIssuerId(123);
// id2 == "0123"
```

### Boundary & Larger Values

```cpp
QString id3 = MyClass::formatIssuerId(1234);
// id3 == "1234"   (already 4 digits, no padding)

QString id4 = MyClass::formatIssuerId(12345);
// id4 == "12345"  (longer than 4 digits, returned as-is)
```

### Negative Numbers

```cpp
QString idNeg = MyClass::formatIssuerId(-7);
// idNeg == "00-7" 
// (minus sign counts toward total length: "-7" → pad 2 zeros → "00-7")
```

### Integrating with a UI

```cpp
// Suppose `orderIssuerNumber` is an int field in your data model.
auto paddedId = MyClass::formatIssuerId(orderIssuerNumber);
ui->issuerIdLabel->setText(paddedId);
```

---

## Notes

- **`[[nodiscard]]`**  
  The function is marked with C++17’s `[[nodiscard]]` attribute, which causes a compiler warning if the caller ignores the formatted string.
- **Zero‑padding implementation**  
  ```cpp
  if (id.size() < 4) {
      id.insert(0, QString(4 - id.size(), '0'_L1));
  }
  ```
  Uses Qt’s single‑character literal `_L1` (QLatin1Char) to efficiently build a temporary string of `'0'` characters.
- **No truncation**  
  If the numeric representation exceeds 4 characters, `formatIssuerId` does **not** truncate it; it preserves the full string.
- **Negative values**  
  The minus sign (`'-'`) is treated like any other character, so you may get padding on the left of the minus sign (e.g., `00-7`). If a different behavior is desired (e.g., `-007`), adjust the implementation accordingly.
- **Thread safety**  
  The function is `static` and does not rely on any shared mutable state; it is safe to call from multiple threads concurrently.

---

*End of documentation*

# issuerId

# `FcbExtractor::issuerId`

```cpp
QString FcbExtractor::issuerId(const Fcb::UicRailTicketData &fcb);
```

## Overview

`issuerId` extracts a human‑readable issuer identifier from a UIC rail ticket data object (`Fcb::UicRailTicketData`), which is represented internally as a `std::variant` of different ticket types. It visits the variant and inspects its `issuingDetail` substructure in a fixed priority:

1. **Numeric Issuer** (`issuerNum`)
2. **IA5‑encoded Issuer** (`issuerIA5`)
3. **Numeric Security Provider** (`securityProviderNum`)
4. **IA5‑encoded Security Provider** (`securityProviderIA5`)

If a numeric value is found, it is passed through `formatIssuerId()` (zero‑padding to at least 4 digits). If an IA5 field is found, it is converted to `QString` via `QString::fromLatin1()`. If none of the above fields are set, an empty `QString` is returned.

---

## Parameters

| Name  | Type                                      | Description                                                                                             |
|:------|:------------------------------------------|:--------------------------------------------------------------------------------------------------------|
| fcb   | `const Fcb::UicRailTicketData &`          | A variant containing one of the UIC rail ticket data structures. Each variant alternative must have an `issuingDetail` member with the fields checked by this function. |

---

## Returns

**Type:** `QString`

A `QString` representing the ticket issuer identifier:

- **Numeric issuer or security provider** &rarr; zero‑padded (minimum 4 characters) via `formatIssuerId(int)`.  
- **IA5 issuer or security provider** &rarr; raw ASCII converted with `QString::fromLatin1()`.  
- **No issuer information present** &rarr; empty `QString`.

---

## Exceptions / Errors

| Exception Type           | Condition                                                                                               |
|:-------------------------|:--------------------------------------------------------------------------------------------------------|
| `std::bad_variant_access`| If the internal `std::variant` is in a valueless-by-exception state (unlikely in normal operation).     |
| `std::bad_alloc`         | If memory allocation fails during Qt string operations (rare under normal conditions).                  |

> **Note:** Qt APIs themselves do not throw exceptions, but underlying allocator failures can manifest as `std::bad_alloc`.

---

## Examples

### 1. Extracting a zero‑padded numeric issuer

```cpp
// Suppose TicketA is one of the variants stored in Fcb::UicRailTicketData
Fcb::TicketA ticketA;
ticketA.issuingDetail.setIssuerNum(7);  
Fcb::UicRailTicketData dataA = ticketA;

QString idA = FcbExtractor::issuerId(dataA);
// idA == "0007"
```

### 2. Falling back to IA5‑encoded security provider

```cpp
// Suppose TicketB is another variant alternative
Fcb::TicketB ticketB;
// No issuerNum or issuerIA5 set on issuingDetail
ticketB.issuingDetail.setSecurityProviderIA5("RMT1");
Fcb::UicRailTicketData dataB = ticketB;

QString idB = FcbExtractor::issuerId(dataB);
// idB == "RMT1"
```

### 3. No issuer or security provider set

```cpp
Fcb::TicketC ticketC; // default–constructed; no issuingDetail fields set
Fcb::UicRailTicketData dataC = ticketC;

QString idC = FcbExtractor::issuerId(dataC);
// idC == ""  (empty QString)
```

---

## Notes

- **Priority order**  
  The function checks fields in the exact sequence:  
  1) `issuerNum`  
  2) `issuerIA5`  
  3) `securityProviderNum`  
  4) `securityProviderIA5`  
  This ensures the most “official” issuer ID is always returned first.

- **Numeric formatting**  
  Numeric values are routed through  
  [`formatIssuerId(int)`](#formatissuerid)  
  to produce a zero‑padded string of at least 4 digits (e.g., `7 → "0007"`).

- **IA5 to QString**  
  Raw IA5 (ASCII) byte arrays are efficiently converted via `QString::fromLatin1()`.

- **Empty fallback**  
  If none of the four fields are present, the function returns an empty `QString`.

- **Thread safety**  
  The method does not use any shared mutable state. It is safe to call concurrently on multiple threads, provided the `fcb` argument’s internals are not modified concurrently.

- **C++17 features**  
  Utilizes `std::visit` and a generic lambda to uniformly handle all variant alternatives. Ensure your code is compiled with C++17 (or later).

---

### Related

See also the documentation for **`formatIssuerId(int num)`** for details on how numeric IDs are zero‑padded to a minimum width of four characters.

# issuer

# `FcbExtractor::issuer`

## Overview

Constructs an `Organization` representation for the issuer of a UIC rail ticket by inspecting the ticket’s issuing detail. The function leverages `issuerId()` to derive a standardized identifier (prefixed with `uic:`) when available, and populates the issuer’s name from the ticket data. It is intended to provide a normalized view of the ticket issuer suitable for downstream processing or display.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `fcb` | `const Fcb::UicRailTicketData &` | Variant holding one of the UIC rail ticket data structures. Each variant alternative exposes an `issuingDetail` substructure that provides issuer identifier and name information. |

## Returns

**Type:** `Organization`

An `Organization` object representing the issuer. The returned object may contain:

- `identifier`: The issuer ID extracted via `issuerId()` and prefixed with `"uic:"` if the ID is non-empty.
- `name`: The issuer name directly copied from the ticket’s `issuingDetail` if present.

If no issuer information is available, the returned `Organization` will be default-initialized (empty identifier and name).

## Exceptions / Errors

| Exception Type | Condition |
| --- | --- |
| `std::bad_variant_access` | If `Fcb::UicRailTicketData` is in a valueless-by-exception state when `std::visit` is invoked (unlikely under normal circumstances). |
| `std::bad_alloc` | If memory allocation fails while Qt constructs the `Organization` fields or during string manipulation (rare under normal conditions). |

> **Note:** Qt APIs used here do not throw by themselves, but the process of constructing `QString` or other Qt objects may trigger `std::bad_alloc` on allocation failure.

## Examples

### 1. Issuer identifier and name both available

```cpp
Fcb::TicketA ticketA;
ticketA.issuingDetail.setIssuerNum(123);
ticketA.issuingDetail.setIssuerName("French Rail");
Fcb::UicRailTicketData dataA = ticketA;

Organization orgA = FcbExtractor::issuer(dataA);
// orgA.identifier == "uic:0123"
// orgA.name == "French Rail"
```

### 2. Only issuer name is set, no identifier

```cpp
Fcb::TicketB ticketB;
ticketB.issuingDetail.setIssuerName("Deutsche Bahn");
Fcb::UicRailTicketData dataB = ticketB;

Organization orgB = FcbExtractor::issuer(dataB);
// orgB.identifier == "" (empty because issuerId returned empty)
// orgB.name == "Deutsche Bahn"
```

### 3. No issuer data present

```cpp
Fcb::TicketC ticketC; // default constructed
Fcb::UicRailTicketData dataC = ticketC;

Organization orgC = FcbExtractor::issuer(dataC);
// orgC.identifier == ""
// orgC.name == ""
```

## Notes

- **Identifier prefixing**  
  When `issuerId(fcb)` returns a non-empty string (potentially zero-padded numeric or IA5 text), the function prefixes it with `"uic:"` to produce a canonical identifier string before assigning it to the `Organization`.

- **Variant visitation**  
  The function uses `std::visit` with a generic lambda to access the `.issuingDetail` of whichever ticket type is stored in the `std::variant`, ensuring consistent handling across all ticket alternatives.

- **Conditional name assignment**  
  The issuer’s name is set only if `issuingDetail.issuerNameIsSet()` returns `true`, preventing default/uninitialized text from being copied.

- **Thread safety**  
  No shared mutable state is used, so concurrent calls are safe provided `fcb` is not mutated concurrently.

- **C++17 requirement**  
  Relies on `std::visit` and generic lambdas; the code must be compiled with C++17 or later.

- **Related functions**  
  Refer to `FcbExtractor::issuerId()` (and its helper `formatIssuerId(int)`) for details on how the issuer identifier is derived and formatted from the ticket data.

# person

# `FcbExtractor::person`

## Overview
`FcbExtractor::person` extracts a single `Person` entity from the provided `Fcb::UicRailTicketData` instance. It inspects the traveler details contained within the ticket data, formats the traveler's name if available, and maps it into the `Person` domain model. The function gracefully handles missing or malformed traveler information by returning an empty/default `Person`.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `fcb` | `const Fcb::UicRailTicketData &` | The UIC rail ticket data from which traveler information should be extracted. This data structure may represent various ticket formats, so the function uses `std::visit` to handle the underlying variant type safely. |

## Returns
| Type | Description |
| --- | --- |
| `Person` | A populated `Person` instance when traveler details are present and valid; otherwise, a default-constructed `Person`. The returned object will have: <br>• `givenName` set to the concatenation of first and second names (if either exists), trimmed of surrounding whitespace.<br>• `familyName` set to the traveler's last name. |

## Exceptions / Errors
- This function does **not** throw exceptions.
- If there is no traveler detail set, or if the traveler list does not contain exactly one entry, the function silently returns a default `Person`.

## Examples

### Example 1: Extracting a valid traveler
```cpp
Fcb::UicRailTicketData ticketData = /* populated ticket with traveler detail */;
FcbExtractor extractor;
Person passenger = extractor.person(ticketData);

if (!passenger.givenName().isEmpty() || !passenger.familyName().isEmpty()) {
    qDebug() << "Passenger:" << passenger.givenName() << passenger.familyName();
}
```
*In this example, the ticket data contains exactly one traveler. The resulting `Person` will have the traveler's full name populated.*

### Example 2: Handling missing traveler detail
```cpp
Fcb::UicRailTicketData incompleteData = /* ticket missing traveler detail */;
FcbExtractor extractor;
Person anonymous = extractor.person(incompleteData);

// anonymous will remain default-constructed because traveler detail is absent
Q_ASSERT(anonymous.givenName().isEmpty());
Q_ASSERT(anonymous.familyName().isEmpty());
```
*When traveler detail is absent or contains multiple travelers, the function returns a default `Person` rather than throwing an error.*

## Notes
- The function relies on `std::visit` to operate on the variant held within `Fcb::UicRailTicketData`, which makes it resilient to the different ticket representations defined by `Fcb`.
- Only the first traveler is considered, and only when exactly one traveler is listed; multi-traveler tickets are intentionally ignored.
- The given name is assembled from the traveler's first and second names, joined by a localized space (`' '_L1`) and trimmed to prevent extra whitespace.
- Family name assignment happens unconditionally; if empty in the source data, the returned `Person` will carry an empty string for `familyName`.

# issuingDateTime

# `FcbExtractor::issuingDateTime`

Retrieves the issuing date and time from a UIC rail‑ticket data object by visiting the held variant and delegating to the underlying `issuingDetail`.

---

## Overview

`issuingDateTime` is a utility function in the `FcbExtractor` class that extracts the exact date and time at which a rail ticket was issued. The function works on a `Fcb::UicRailTicketData` variant (which can hold one of several ticket‐data types) and uniformly forwards the call to each type’s `issuingDetail.issueingDateTime()` method.

---

## Function Signature

```cpp
QDateTime FcbExtractor::issuingDateTime(const Fcb::UicRailTicketData& fcb);
```

---

## Parameters

| Name | Type                                         | Description                                                                 |
|:----:|:----------------------------------------------|:----------------------------------------------------------------------------|
| `fcb`| `const Fcb::UicRailTicketData&`              | A variant that encapsulates one of the supported UIC rail‑ticket data types. |

---

## Returns

`QDateTime`  
: The date and time when the ticket was issued.  

---

## Exceptions / Errors

- **`std::bad_variant_access`**  
  Thrown if `fcb` does not currently hold a valid alternative (i.e., the variant is in a valueless-by-exception state).
- **Any exception** propagated by the underlying call to `data.issuingDetail.issueingDateTime()`  
  – for example, if the implementation of `issueingDateTime()` in one of the ticket‐data types validates input and throws on error.

---

## Examples

### Example 1: Basic extraction for a first‑generation ticket

```cpp
#include <QDebug>
#include "FcbExtractor.h"
#include "FirstGenTicketData.h"

int main()
{
    // Suppose getFirstGenTicket() returns a concrete FirstGenTicketData
    Fcb::FirstGenTicketData firstGen = getFirstGenTicket();
    Fcb::UicRailTicketData ticketVariant = firstGen;

    // Extract and print the issuing date/time
    QDateTime issuingDt = FcbExtractor::issuingDateTime(ticketVariant);
    qDebug() << "Ticket issued on:" << issuingDt.toString(Qt::ISODate);

    return 0;
}
```

---

### Example 2: Handling multiple ticket‑data types with error handling

```cpp
#include <iostream>
#include <QDateTime>
#include "FcbExtractor.h"
#include "SecondGenTicketData.h"
#include "ThirdGenTicketData.h"

void printIssuingTime(const Fcb::UicRailTicketData& ticket)
{
    try {
        QDateTime dt = FcbExtractor::issuingDateTime(ticket);
        std::cout << "Issued at: "
                  << dt.toString("yyyy-MM-dd hh:mm:ss").toStdString()
                  << std::endl;
    }
    catch (const std::bad_variant_access& ex) {
        std::cerr << "Variant access error: " << ex.what() << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "Failed to get issuing date/time: " << ex.what() << std::endl;
    }
}

int main()
{
    Fcb::SecondGenTicketData secondGen = getSecondGenTicket();
    Fcb::ThirdGenTicketData thirdGen = getThirdGenTicket();

    printIssuingTime(secondGen);
    printIssuingTime(thirdGen);

    return 0;
}
```

---

## Notes

- **C++17 Requirement**: Uses `std::variant` and `std::visit`; your project must be built with at least C++17 support.
- **Spelling Quirk**: Internally calls `issueingDateTime()` — note the extra “e” in `issueing`. This matches older data‑model implementations; do not rename lightly unless you update all ticket‐data types.
- **Thread Safety**: The function is const‐correct and does not modify `fcb`. Ensure that concurrent access to the same `fcb` instance is properly synchronized if it is mutable elsewhere.
- **Time Zone**: The returned `QDateTime` preserves whatever time-zone or offset information the underlying data supplies. Convert to local time or UTC as needed (e.g., `dt.toLocalTime()` or `dt.toUTC()`).

---

*End of documentation.*

# validFrom

```markdown
# `validFrom`

## Overview
`FcbExtractor::validFrom` determines the validity start date/time for a given FCB (Facilitated Commercial Business) rail ticket data structure. It inspects ticket-specific transport documents nested within the provided `Fcb::UicRailTicketData` and returns the earliest valid departure or validity date—in preference order—based on known ticket data versions. The method uses C++ `std::visit` with compile-time type dispatch to safely handle variant structures.

## Parameters
| Name | Type | Description |
|------|------|-------------|
| `fcb` | `const Fcb::UicRailTicketData &` | Reference to the ticket data structure from which the validity date/time should be derived. This structure contains transport documents and issuing details that describe the ticket issuance context. |

## Returns
| Type | Description |
|------|-------------|
| `QDateTime` | The first valid date/time found among the transport documents. If no document provides a valid departure or validity timestamp (e.g., unsupported document types), an invalid `QDateTime` object is returned. |

## Exceptions / Errors
- The function does **not** throw exceptions explicitly. However, it returns an invalid `QDateTime` when:
  - No transport document contains recognized ticket data versions (`ReservationData`, `OpenTicketData`, or `PassData`).
  - Recognized documents do not produce a valid date/time when combined with the issuing timestamp.

## Examples

### Example 1: Extracting Validity from a Reservation
```cpp
Fcb::UicRailTicketData data = ...; // contains transportDocument with ReservationData
QDateTime start = extractor.validFrom(data);
if (start.isValid()) {
    qDebug() << "Reservation valid from:" << start.toString();
} else {
    qWarning() << "Unable to determine reservation validity.";
}
```
This uses `ReservationData::departureDateTime`, combining it with the issuance timestamp to determine when the journey starts.

### Example 2: Fallback to Open Ticket or Pass Validity
```cpp
Fcb::UicRailTicketData data = ...; // contains transportDocument with PassData
QDateTime validityStart = extractor.validFrom(data);
if (validityStart.isValid()) {
    qDebug() << "Pass valid from:" << validityStart.toString(Qt::ISODate);
}
```
If no reservation-specific data is present, the method automatically falls back to `OpenTicketData::validFrom` or `PassData::validFrom`, ensuring the ticket's activation moment is captured.

## Notes
- Internally, `std::visit` is used to handle nested variants safely according to the active type within the transport document.
- The method prioritizes `ReservationData` (departure date/time) because it often yields a specific journey timestamp. Only if that data is absent or invalid does it evaluate other document types.
- Issuing details (`fcb.issuingDetail.issueingDateTime()`) are required by the document-specific helper methods to resolve relative validity (e.g., durations or offsets).
- If the active variant does not match known data structures, the method shortly returns an invalid `QDateTime`, signaling that no validity information was found.
- This helper is useful when building ticket validity checks or enforcing business rules that depend on the earliest activation time associated with a rail ticket.
```

# validUntil

# FcbExtractor::validUntil

```cpp
#include <QDateTime>
#include <variant>
#include "FcbExtractor.hpp"
#include "FcbDefinitions.hpp"  // for FCB_VERSIONED, is_any_of_v, etc.

class FcbExtractor {
public:
    /**
     * @brief Extracts the expiration date/time of a UIC rail ticket.
     *
     * Iterates through all transport documents in the given FCB ticket data and returns
     * the first valid “valid-until” or “arrival” DateTime found.  
     * Supports ReservationData, OpenTicketData, and PassData versions.
     *
     * @param fcb  A variant holding UIC rail ticket data (any supported version).
     * @return     QDateTime representing when the ticket is no longer valid.
     *             If no valid date is found, returns an *invalid* QDateTime
     *             (i.e. `QDateTime::isValid() == false`).
     */
    static QDateTime validUntil(const Fcb::UicRailTicketData &fcb);
};
```

---

## Overview

`FcbExtractor::validUntil` determines the date/time at which a UIC rail ticket (encoded in the FCB format) ceases to be valid. Internally, it:

1. Visits the variant wrapper of the ticket payload (`Fcb::UicRailTicketData`).
2. Iterates over each `transportDocument` entry.
3. For each document, tries in turn:
   - **ReservationData** → uses `arrivalDateTime(issueDateTime)`
   - **OpenTicketData** or **PassData** → uses `validUntil(issueDateTime)`
4. Returns the first valid `QDateTime` found, or an invalid `QDateTime` if none match.

This allows uniform extraction of expiration or arrival times across multiple ticket types/versions.

---

## Parameters

| Name | Type                                          | Description                                                                                     |
|------|-----------------------------------------------|-------------------------------------------------------------------------------------------------|
| fcb  | `const Fcb::UicRailTicketData &`              | A `std::variant`‑based wrapper containing one of the supported FCB ticket payload structures.   |

---

## Return Value

**Type:** `QDateTime`

- A valid `QDateTime` indicating when the ticket expires (or when the passenger arrives, for reservations).  
- If no suitable document or date is found, returns an **invalid** `QDateTime` (i.e. `isValid() == false`).

---

## Exceptions / Error Handling

- **No exceptions thrown**.  
- If the variant does not contain a matching document type, or no document yields a valid date, the function simply returns an invalid `QDateTime`.

---

## Examples

### Example 1: Reservation Ticket

```cpp
#include <QDebug>
#include "FcbExtractor.hpp"
#include "FcbTypes.hpp"  // your definitions of ReservationData, etc.

// Helper to build a sample ReservationData ticket
Fcb::UicRailTicketData buildReservationTicket() {
    Fcb::UicRailTicketDataWrapper<Fcb::ReservationData> wrapper;
    // Assume issuingDetail.issueingDateTime has been set inside wrapper
    Fcb::ReservationData res;
    res.arrivalDateTime = [&](const QDateTime& issue) {
        // arrival = issue + 2 hours
        return issue.addSecs(2 * 3600);
    };
    wrapper.payload.transportDocument.push_back(
        {/*documentHeader=*/{}, /*ticket=*/res}
    );
    return Fcb::UicRailTicketData{wrapper};
}

int main() {
    auto ticket = buildReservationTicket();
    QDateTime expiry = FcbExtractor::validUntil(ticket);

    if (expiry.isValid()) {
        qDebug() << "Reservation arrival at:" << expiry.toString(Qt::ISODate);
    } else {
        qDebug() << "Could not determine reservation arrival/valid-until time.";
    }
    return 0;
}
```

### Example 2: Open Ticket / Season Pass

```cpp
#include <QDebug>
#include "FcbExtractor.hpp"
#include "FcbTypes.hpp"

// Build an OpenTicketData with a 30-day validity
Fcb::UicRailTicketData buildOpenTicket() {
    Fcb::UicRailTicketDataWrapper<Fcb::OpenTicketData> wrapper;
    Fcb::OpenTicketData openTicket;
    openTicket.validUntil = [&](const QDateTime& issue) {
        // valid for 30 days
        return issue.addDays(30);
    };
    wrapper.payload.transportDocument.push_back(
        {/*documentHeader=*/{}, /*ticket=*/openTicket}
    );
    return Fcb::UicRailTicketData{wrapper};
}

int main() {
    auto openTicket = buildOpenTicket();
    QDateTime expiresAt = FcbExtractor::validUntil(openTicket);

    if (expiresAt.isValid()) {
        qDebug() << "Open ticket valid until:" << expiresAt.toString(Qt::ISODate);
    } else {
        qDebug() << "No valid-until date available.";
    }
    return 0;
}
```

---

## Notes

- **C++17 Features**:  
  Uses `std::visit` combined with `if constexpr` to dispatch based on concrete document types without runtime overhead of dynamic casts.
- **Order of Checks**:  
  1. ReservationData → `arrivalDateTime(...)`  
  2. OpenTicketData / PassData → `validUntil(...)`  
  Stops at the first valid `QDateTime`.
- **Invalid QDateTime**:  
  The function signals “no date found” by returning an invalid `QDateTime`. Always check `isValid()` before usage.
- **Macro Usage**:  
  `FCB_VERSIONED(...)` wraps each document type into its version-specific namespace/type.  
  `is_any_of_v<..., ...>` is a helper to trigger compile‑time matching in `if constexpr`.
- **Performance**:  
  Linear in the number of transport documents; each document is visited twice at most (once for reservation, once for open/pass).
- **Thread Safety**:  
  Reentrant and thread‑safe as long as the provided `fcb` object remains immutable. No static or shared state is modified.

# price

```markdown
# `price` Function Documentation

## Overview
`FcbExtractor::price` extracts pricing information from a raw `Fcb::UicRailTicketData` structure. It inspects the nested variant payloads, reads the issuing currency and the transport document price (when available), normalizes the monetary value using the currency fraction, and returns a consolidated `PriceData` structure that contains both the currency code (as a `QString`) and the normalized price (as a `double`).

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `fcb` | `const Fcb::UicRailTicketData &` | Source ticket data containing issuing details and one or more transport documents. The function inspects this structure through `std::visit` to handle multiple possible variants inside the data model. |

## Returns
- **Type:** `FcbExtractor::PriceData`
- **Description:** A structure holding:
  - `currency`: The issuing currency, converted from the ticket's UTF-8 representation into a `QString`.
  - `price`: The normalized price (i.e., raw price divided by 10^currencyFraction). If no price is set in any transport document, the value will be `NAN` to indicate the absence of a determinable amount.

## Exceptions/Errors
- This function does not throw exceptions explicitly. It relies on `std::visit` and the variant types it inspects. If the provided data contains unsupported variants, the behavior depends on how those variants are implemented elsewhere; however, no runtime exceptions are generated by this function itself.
- Invalid price data results in `std::numeric_limits<double>::quiet_NaN()` being returned through the `price` field.

## Examples

### Example 1: Extracting price for a reservation ticket
```cpp
Fcb::UicRailTicketData ticket = /* populated reservation data */;
auto priceData = FcbExtractor::price(ticket);
if (!std::isnan(priceData.price)) {
    qDebug() << "Currency:" << priceData.currency << "Price:" << priceData.price;
} else {
    qDebug() << "Price not set for this ticket.";
}
```

### Example 2: Handling missing price information gracefully
```cpp
Fcb::UicRailTicketData ticket = /* ticket with pass data but no price set */;
auto priceData = FcbExtractor::price(ticket);
if (std::isnan(priceData.price)) {
    qWarning() << "Unable to determine price for currency" << priceData.currency;
} else {
    processPrice(priceData.currency, priceData.price);
}
```

## Notes
- The function performs two nested `std::visit` operations:
  1. The outer visit inspects the top-level `Fcb::UicRailTicketData` variant, ensuring the extraction logic works regardless of the specific version of ticket data received.
  2. The inner visit iterates over each transport document (`doc.ticket`) and handles specific ticket types (`ReservationData`, `OpenTicketData`, `PassData`, each versioned via `FCB_VERSIONED`). Only these variants are considered valid sources of a price.
- Currency normalization uses `std::pow(10, currencyFract)` to adjust the raw integer price into the expected decimal format.
- When a transport document has a price set (`doc.priceIsSet()`), it is immediately returned; otherwise, the function continues to the next document. If none of the documents provide a price, the result records `NAN`.
- The function assumes the `PriceData` structure has default-initialized members (e.g., `price` likely defaults to `NAN` or zero). Ensure the caller handles the `NAN` case appropriately.
```

# extractCustomerCard

```markdown
# `extractCustomerCard`

## Overview
`extractCustomerCard` constructs a `ProgramMembership` object from a `CardReferenceTypeT`. It extracts the card program name and sets a membership identifier based on whichever of the two possible ID representations is provided in the source card reference.

## Parameters
- `card` (`const CardReferenceTypeT &`): Source card reference containing the program name and potential membership identifiers. The structure is expected to expose `cardName`, `cardIdNum`, and `cardIdIA5`, as well as presence-checking methods `cardIdNumIsSet()` and `cardIdIA5IsSet()`.

## Returns
- `ProgramMembership`: A newly populated `ProgramMembership` object where:
  - `programName` is set to `card.cardName`.
  - `membershipNumber` is set from `card.cardIdNum` (converted via `QString::number`) if present, otherwise from the UTF-8 conversion of `card.cardIdIA5` if set.

## Exceptions / Errors
- None. The function relies solely on the presence-checking APIs of `CardReferenceTypeT`. If neither ID is set, the resulting `ProgramMembership` will simply have an empty membership number.

## Examples
```cpp
CardReferenceTypeT basicCard;
basicCard.cardName = "Rewards Plus";
basicCard.cardIdNum = 987654321;
basicCard.cardIdNumIsSet(true);

ProgramMembership membership = extractCustomerCard(basicCard);
// membership.programName == "Rewards Plus"
// membership.membershipNumber == "987654321"
```

```cpp
CardReferenceTypeT ia5Card;
ia5Card.cardName = "Global Traveler";
ia5Card.cardIdIA5 = "GT-2024-AB";
ia5Card.cardIdIA5IsSet(true);

ProgramMembership membership = extractCustomerCard(ia5Card);
// membership.programName == "Global Traveler"
// membership.membershipNumber == "GT-2024-AB"
```

## Notes
- The function prefers the numeric card identifier over the IA5 string when both are available.
- `ProgramMembership::setMembershipNumber` expects a `QString`, so numeric IDs are converted via `QString::number`, while IA5 byte arrays are converted using `QString::fromUtf8`.
- If neither identifier is present, the membership number remains unset, which callers should handle according to their requirements.
- `ProgramMembership::setProgramName` is always called, even when the card lacks identifiers, ensuring the program context remains available.
```

# extractCustomerCard

# `extractCustomerCard`

## Overview

`extractCustomerCard` scans a collection of tariffs and returns the first available customer discount card as a `ProgramMembership`. Internally, it iterates through each `TariffTypeT` in the provided list, examines its `reductionCard` entries (each a `CardReferenceTypeT`), and delegates to the overload of `extractCustomerCard` that accepts a single card. If no reduction (discount) cards are found across all tariffs, it returns a default-constructed (empty) `ProgramMembership`.

> **Note:** At present, if multiple discount cards are present, only the first one encountered is used; remaining cards are ignored.

---

## Signature

```cpp
static ProgramMembership extractCustomerCard(const QList<TariffTypeT> &tariffs);
```

---

## Parameters

| Name     | Type                              | Description                                                                                       |
|----------|-----------------------------------|---------------------------------------------------------------------------------------------------|
| `tariffs`| `const QList<TariffTypeT> &`      | A list of tariff descriptions (`TariffTypeT`). Each tariff may carry zero or more discount cards in its `reductionCard` member. |

---

## Returns

**Type:** `ProgramMembership`  
**Description:**  
- If at least one discount card is found in the input tariffs, returns the corresponding `ProgramMembership` constructed from that card (via the `extractCustomerCard(const CardReferenceTypeT&)` overload).  
- If no discount cards are found, returns a default-constructed `ProgramMembership` (i.e. empty program name and membership number).

---

## Exceptions / Errors

This function does **not** throw exceptions. It relies entirely on the safe APIs of `TariffTypeT` and the called overload `extractCustomerCard(const CardReferenceTypeT&)`. In the absence of any cards, it gracefully returns an empty `ProgramMembership`.

---

## Examples

### Example 1: No Reduction Cards → Empty Membership

```cpp
#include <QList>
#include "TariffTypeT.h"         // Defines TariffTypeT with member QList<CardReferenceTypeT> reductionCard
#include "ProgramMembership.h"   // Defines ProgramMembership
// Dependency: extractCustomerCard(const CardReferenceTypeT&)

int main() {
    QList<TariffTypeT> emptyTariffs;  // No tariffs → certainly no cards
    ProgramMembership membership = extractCustomerCard(emptyTariffs);

    // membership.programName() == ""          (empty)
    // membership.membershipNumber() == ""     (empty)
    return 0;
}
```

---

### Example 2: Single Tariff with a Discount Card

```cpp
#include <QList>
#include "TariffTypeT.h"
#include "CardReferenceTypeT.h"
#include "ProgramMembership.h"

// Assume extractCustomerCard(const CardReferenceTypeT&) is in scope

int main() {
    // Prepare a card reference
    CardReferenceTypeT goldCard;
    goldCard.cardName = "Gold Rewards";
    goldCard.cardIdIA5 = "GOLD-1234";
    goldCard.cardIdIA5IsSet(true);

    // Create a tariff that carries this reduction card
    TariffTypeT tariff;
    tariff.reductionCard.append(goldCard);

    // Collect into a list
    QList<TariffTypeT> tariffs{ tariff };

    // Extract the first (and only) discount card
    ProgramMembership membership = extractCustomerCard(tariffs);

    // membership.programName() == "Gold Rewards"
    // membership.membershipNumber() == "GOLD-1234"
    return 0;
}
```

---

## Notes

- **Early Exit:** The function returns immediately upon finding the first discount card. Subsequent tariffs and cards are not examined.
- **Multiple Cards:** There is currently no logic to handle multiple discount cards; only the very first card found is used.
- **Delegation:** Actual extraction of program name and membership number from a `CardReferenceTypeT` is performed by the overload:
  
  ```cpp
  ProgramMembership extractCustomerCard(const CardReferenceTypeT &card);
  ```
  
- **Default Return:** Returning `{}` yields a default-constructed `ProgramMembership` (empty fields).
- **Thread Safety:** This function is stateless and does not modify its inputs; it is safe to call from multiple threads as long as the underlying data structures (`QList`, `TariffTypeT`) remain unmodified concurrently.

# extractReservation

# `FcbExtractor::extractReservation`

## Overview

`extractReservation` converts raw FCB (Flight Control Board) reservation data into structured high-level ticketing information. It transforms versioned FCB reservation records into a `TrainReservation` object, complete with trip details, provider metadata, seating, pricing, and passenger associations, and pushes the fully populated reservation into the supplied result list. The method ensures that only fully valid `TrainTrip` data is emitted by running it through an `ExtractorValidator`.

## Parameters

| Name           | Type                                                                 | Description |
|----------------|----------------------------------------------------------------------|-------------|
| `res`          | `const QVariant &`                                                    | FCB versioned `ReservationData` encapsulated in a `QVariant`. The method dispatches to the correct version via `VariantVisitor`. |
| `fcb`          | `const Fcb::UicRailTicketData &`                                     | Common ticket-level metadata shared across reservations (e.g., issuing detail, passenger information, loyalty cards). |
| `ticket`       | `const Ticket &`                                                      | Reference ticket object providing fallback ticketing metadata, such as the issuing entity and overall ticket number. |
| `result`       | `QList<QVariant> &`                                                   | Output container that receives successfully validated `TrainReservation` objects (wrapped in `QVariant`). |

## Returns

`void` – The method does not return a value. It appends validated `TrainReservation` objects to the `result` list.

## Exceptions / Errors

- No explicit exceptions are thrown. 
- All invoked Qt/FCB APIs used here (such as `QString::fromUtf8`, arithmetic operations) are expected to be exception-safe in this context.
- Data is only appended to `result` if `ExtractorValidator` confirms `TrainTrip` validity; invalid data is silently discarded to avoid corrupt records.

## Examples

### Example 1: Populating Trip and Seat Information

```cpp
QVariant reservationVariant = createReservationVariant(); // Returns FCB versioned reservation data
Fcb::UicRailTicketData fcbData = loadFcbTicketData();
Ticket baseTicket = obtainTicketInfo();

QList<QVariant> extractedReservations;
FcbExtractor extractor;
extractor.extractReservation(reservationVariant, fcbData, baseTicket, extractedReservations);

// `extractedReservations` now contains TrainReservation instances
// with departure/arrival stations, train number, and seat info.
```

### Example 2: Extracting Price and Loyalty Memberships

```cpp
QVariant reservationVariant = ...; // Already populated
Fcb::UicRailTicketData fcbData = ...; // Contains issuingDetail.currency, passenger card info
Ticket baseTicket = ...;

QList<QVariant> result;
FcbExtractor::extractReservation(reservationVariant, fcbData, baseTicket, result);

// Each output reservation now includes:
// - Total price computed from `irt.price` and `issuingDetail.currencyFract`
// - Currency taken from `issuingDetail.currency`
// - `reservation.programMembershipUsed` populated through `extractCustomerCard`
```

## Notes

- **Variant Visitor Pattern**: The function uses `VariantVisitor` to handle all supported FCB reservation versions transparently. The actual processing body is executed for the resolved `ReservationData` type only.
- **Provider Fallback**: If the provider extracted from `fcb` is empty, the code falls back to `ticket.issuedBy()` to ensure the trip still has an issuer.
- **Time Handling**: Date/time fields are normalized using `irt.departureDateTime(issuingDateTime)` and `arrivalDateTime` helpers, ensuring consistent temporal references.
- **Seat Encoding**: Seat section and numbers are constructed from the `places` structure (coach, place IA5, placeNum). Other encoding variants are noted for future implementation.
- **Pricing and Currency**: Total price is derived by dividing the stored integer price by `currencyFract` (retrieved via `std::visit` on the versioned `fcb` data). Currency code is read similarly.
- **Ticket Numbers**: The reservation uses `fcbReference(irt)` to produce a consistent ticket reference, with fallback to the overall ticket number when no PNR is available.
- **Validation Guard**: Only reservations with valid `TrainTrip` data make it into the result list, thanks to `ExtractorValidator`.
- **Immutability of Inputs**: `ticket` is copied before modification (`Ticket t(ticket);`) to preserve the caller’s original object.

# t

# Function: `t`

```cpp
Ticket t(const Ticket& ticket);
```

---

## Overview

The function `t` creates and returns a new `Ticket` object by invoking the `Ticket` copy constructor. It produces a deep copy of the provided `ticket`, ensuring that the returned instance is completely independent of the original.

---

## Parameters

| Name     | Type                   | Description                                           |
|----------|------------------------|-------------------------------------------------------|
| `ticket` | `const Ticket&`        | A reference to the `Ticket` object to be cloned.      |

---

## Returns

**Type:** `Ticket`  
**Description:**  
A brand‑new `Ticket` instance that is an exact, deep copy of the input `ticket`.

---

## Exceptions

| Exception Type             | Condition                                                                                 |
|----------------------------|-------------------------------------------------------------------------------------------|
| `std::invalid_argument`    | If the provided `ticket` is in an invalid or inconsistent state (e.g., missing data).     |
| `std::bad_alloc`           | If memory allocation fails during the copy construction of the new `Ticket`.              |
| Any exception thrown by the copy constructor of `Ticket` or its member copy operations. |

---

## Examples

### 1. Basic Cloning

```cpp
#include "Ticket.hpp"

// Create an original ticket
Ticket original("TX1234", "Alice Smith", 75.50);

// Clone it using t()
Ticket copy = t(original);

// Verify they are independent objects
original.setPrice(80.00);
std::cout << "Original price: " << original.getPrice()  // prints 80.00
          << ", Copy price: " << copy.getPrice()      // prints 75.50
          << std::endl;
```

### 2. Cloning Tickets in a Collection

```cpp
#include <vector>
#include "Ticket.hpp"

// Function that processes tickets by making a safe copy of each
std::vector<Ticket> processTickets(const std::vector<Ticket>& tickets) {
    std::vector<Ticket> result;
    result.reserve(tickets.size());
    for (const auto& tk : tickets) {
        // Use t() to ensure we don't modify the original list
        result.push_back(t(tk));
    }
    return result;
}

int main() {
    std::vector<Ticket> originals = {
        Ticket("A1", "John", 50.0),
        Ticket("B2", "Jane", 65.0)
    };

    auto clonedList = processTickets(originals);
    // originals remain unchanged
}
```

---

## Notes

- **Implementation Detail**  
  Internally, `t` simply delegates to `Ticket`’s copy constructor:
  ```cpp
  Ticket t(const Ticket& ticket) {
      return Ticket(ticket);
  }
  ```
- **Deep vs. Shallow Copy**  
  This function guarantees a **deep copy** of all internal data members. Any dynamically‑allocated resources inside `Ticket` will be duplicated.
- **Performance Consideration**  
  If you no longer need the source object, prefer move semantics (`Ticket(Ticket&&)`) to avoid the cost of deep copies.
- **Copy Elision**  
  Modern C++ compilers may optimize away the copy (Guaranteed Copy Elision), but you should still write `t` as a clear wrapper for maintainability.

# extractValidRegion

```markdown
# `extractValidRegion`

## Overview
`extractValidRegion` attempts to derive a valid `TrainReservation` entry from region-specific validity data. It interprets a variant-based representation of regional validity, extracts and normalizes trip details (stations, departure times, train numbers), validates the resulting `TrainTrip`, and, if valid, appends a corresponding `TrainReservation` to the provided `result` list. This function is typically used in fare or reservation extraction pipelines to convert complex regional validity records into canonical reservation/trip objects.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `regionalValidity` | `const T &` (expects a `std::variant` of regional validity structures) | Variant containing region-specific validity metadata. Only variants matching `TrainLinkType` (via `FCB_VERSIONED(TrainLinkType)`) are handled; other types are ignored. |
| `stationCodeTable` | `CodeTableType` | Station code table used to resolve station identifiers to `TrainStation` objects during extraction. |
| `issuingDateTime` | `const QDateTime &` | Date/time used to resolve relative departure times (typically the issuing timestamp of a ticket or reservation). |
| `baseRes` | `const TrainReservation &` | Base reservation object whose properties (e.g., ticketed passenger) should be copied into any newly created reservation. |
| `baseTrip` | `const TrainTrip &` | Base trip object whose default fields are used as a starting point when constructing the extracted trip. |
| `result` | `QList<QVariant> &` | Output list that receives the newly created `TrainReservation` instance if extraction succeeds. The reservation is wrapped in `QVariant` so it can be stored in heterogeneous collections. |

## Returns
- **Type**: `bool`
- **Description**: Returns `true` if a valid `TrainReservation` was constructed and appended to `result` (i.e., the extracted `TrainTrip` passed validation). Returns `false` otherwise (either because the variant did not contain a supported type or validation failed).

## Exceptions/Errors
- No explicit exceptions are thrown by this function.
- Validation failures are handled gracefully by returning `false` without modifying `result`.
- If the input variant holds an unsupported type, the function simply returns `false`.

## Examples

### Example 1: Basic extraction flow
```cpp
QList<QVariant> reservations;
TrainReservation baseReservation = ...;
TrainTrip baseTrip = ...;
CodeTableType stationCodes = ...;
QDateTime issuingTime = QDateTime::currentDateTime();

bool ok = extractValidRegion(regionalValidityVariant, stationCodes, issuingTime, baseReservation, baseTrip, reservations);
if (ok) {
    // reservations now contains a validated TrainReservation derived from regionalValidityVariant
}
```

### Example 2: Handling multiple regional entries
```cpp
QList<QVariant> aggregatedResults;
for (const auto &validityEntry : seriesOfRegionalValidity) {
    bool extracted = extractValidRegion(validityEntry, stationCodes, issuingTime, baseReservation, baseTrip, aggregatedResults);
    if (!extracted) {
        qWarning() << "Failed to extract reservation from entry:" << validityEntry.index();
    }
}
```

## Notes
- The function uses `std::visit` with a lambda to process the variant. Only entries that match `FCB_VERSIONED(TrainLinkType)` are currently handled; all other entries are ignored by returning `false`.
- Departure/arrival station names are read using `FcbExtractor::readDepartureStation` and `FcbExtractor::readArrivalStation`, ensuring station resolution through the provided code table.
- The departure day is reset (`trip.setDepartureDay({})`) before setting the departure time, which helps when the trip departs after midnight and the original day offset should not persist.
- Train numbers are created from either a numeric (`trainNum`) or textual (`trainIA5`) field depending on the availability.
- `ExtractorValidator` ensures that only fully valid `TrainTrip` instances are turned into reservations, preventing incomplete or malformed data from being propagated.
- There is a `TODO` comment indicating that station identifiers should eventually be read more directly (e.g., `FcbExtractor::readArrivalStation`/`readDepartureStation` should be preferred when possible).
```

# trip

```markdown
# `trip`

Creates a new `TrainTrip` instance by performing a deep copy of an existing trip.

---

## Function Signature

```cpp
TrainTrip trip(const TrainTrip& baseTrip);
```

---

## Overview

The `trip` function is a simple factory-like helper that clones an existing `TrainTrip`.  
It performs a **deep copy** of all internal data (stations, dates, passengers, pricing, etc.), producing an independent `TrainTrip` object. This allows you to fork or archive an itinerary without mutating the original.

---

## Parameters

| Name       | Type                    | Description                                                   |
|:-----------|:------------------------|:--------------------------------------------------------------|
| `baseTrip` | `const TrainTrip&`      | Reference to the `TrainTrip` object you wish to duplicate.    |

---

## Returns

| Type         | Description                                                         |
|:-------------|:--------------------------------------------------------------------|
| `TrainTrip`  | A brand‑new `TrainTrip` instance initialized as an exact copy of `baseTrip`. |

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if the source `baseTrip` contains invalid or incomplete data (e.g., missing departure/arrival stations or dates).
- **`std::bad_alloc`**  
  Propagated if memory allocation fails during the deep‑copy process.

---

## Examples

### Example 1: Basic Copy and Modify

```cpp
#include "TrainTrip.h"
#include <iostream>

int main() {
    // Original trip: New York → Boston on 2023-07-20 for 2 passengers.
    TrainTrip original("New York", "Boston", "2023-07-20", 2, 99.50);

    // Clone the trip
    TrainTrip copyTrip = trip(original);

    // Modify the clone independently
    copyTrip.setNumPassengers(3);
    copyTrip.setPricePerPassenger(95.00);

    std::cout << "Original passengers: " << original.numPassengers() << "\n";  // Outputs 2
    std::cout << "Copied passengers:   " << copyTrip.numPassengers() << "\n";  // Outputs 3

    return 0;
}
```

### Example 2: Archiving a Trip History

```cpp
#include "TrainTrip.h"
#include <vector>

int main() {
    // Plan a weekend excursion
    TrainTrip weekend("San Francisco", "Los Angeles", "2023-09-01", 4, 120.00);

    // Archive the original plan before making changes
    std::vector<TrainTrip> history;
    history.push_back(trip(weekend));

    // Update the active trip (date & pricing)
    weekend.setDepartureDate("2023-09-02");
    weekend.setPricePerPassenger(110.00);

    // history[0] still reflects the original date/price
    return 0;
}
```

---

## Notes

- **Deep Copy**: Internally relies on `TrainTrip`’s copy constructor to duplicate all dynamic resources (seat assignments, station lists, pricing breakdowns, etc.).
- **Independence**: The returned object can be modified, canceled, or rescheduled without side effects on the source `baseTrip`.
- **Resource Management**: If `TrainTrip` manages raw resources (e.g., pointers or file handles), ensure you follow the Rule of Three/Five:
  - Implement or `=default` the copy constructor and copy‑assignment operator.
  - (C++11+) Provide move constructor and move‑assignment operator for optimal performance.
- **Performance**: For scenarios where a shallow copy or reference‑counted clone is sufficient, consider providing a custom `clone()` method instead of a full deep copy.

---
```

# res

```markdown
# `res`

Creates a new train reservation by cloning an existing one. This function (or constructor wrapper) produces a fresh `TrainReservation` object initialized from a given “base” reservation. It is typically used when you want to fork or branch reservations without mutating the original.

---

## Overview

The `res` operation takes an existing `TrainReservation` instance (`baseRes`) and returns a new, independent copy. All fields (train number, departure/arrival stations & times, passenger details, seat assignments, pricing, ancillary services, etc.) are duplicated. Modifications made to the returned reservation do **not** affect the original `baseRes`.

---

## Function Signature

```cpp
TrainReservation res(const TrainReservation& baseRes);
```

---

## Parameters

| Name      | Type                            | Description                                                                         |
|-----------|---------------------------------|-------------------------------------------------------------------------------------|
| `baseRes` | `const TrainReservation&`       | Reference to an existing reservation to clone. Must be a valid, fully constructed reservation. |

---

## Returns

| Type                | Description                                                                                       |
|---------------------|---------------------------------------------------------------------------------------------------|
| `TrainReservation`  | A brand‑new `TrainReservation` instance containing a deep copy of all data from `baseRes`.        |

---

## Exceptions / Errors

This function may throw under the following conditions:

| Exception Type            | Condition                                                                                                             |
|---------------------------|-----------------------------------------------------------------------------------------------------------------------|
| `std::invalid_argument`   | Thrown if `baseRes` is in an invalid or uninitialized state (e.g., missing mandatory fields like train number).      |
| `std::runtime_error`      | Thrown if an internal copy operation fails (e.g., due to low memory or failure in ancillary service copying routines). |

---

## Examples

### Example 1: Simple Clone and Modify Departure Time

```cpp
#include "TrainReservation.h"

// Suppose baseRes is a valid reservation already created elsewhere:
TrainReservation baseRes(/* train= */ 1234,
                         /* from= */ "Boston",
                         /* to=   */ "New York",
                         /* depart= */ "2023-09-15T08:00",
                         /* arrive= */ "2023-09-15T12:00",
                         /* passengerName= */ "Alice Smith");

// Create a forked reservation so we can adjust only the departure time:
TrainReservation myRes = res(baseRes);
myRes.setDepartureTime("2023-09-15T10:00");
myRes.setArrivalTime("2023-09-15T14:00");

std::cout << "Original departs at: " << baseRes.getDepartureTime() << "\n"
          << "My reservation departs at: " << myRes.getDepartureTime() << "\n";
```

### Example 2: Copy Then Add Special Services

```cpp
#include "TrainReservation.h"

// Pre-existing reservation for a family trip:
TrainReservation familyRes = /* ... populated elsewhere ... */;

// Clone it so we can add child discounts and extra luggage
TrainReservation childRes = res(familyRes);

// Add two children's fares and baggage services without altering familyRes
childRes.addPassenger("Charlie Johnson", PassengerType::Child);
childRes.addAncillaryService(AncillaryService::ExtraBaggage, 2);

std::cout << "Original passenger count: " << familyRes.getPassengerCount() << std::endl;
std::cout << "New child passenger count: " << childRes.getPassengerCount() << std::endl;
```

---

## Notes

- **Deep Copy Semantics**  
  Internally, `res` relies on the `TrainReservation` copy constructor (or equivalent clone utility) to perform a _deep_ copy of all nested structures (passenger lists, seat allocations, baggage/service lists, pricing breakdowns, etc.).

- **State Validation**  
  Before cloning, the function validates that `baseRes` is in a complete, consistent state. If mandatory fields (train number, route, passenger info) are missing or invalid, it raises `std::invalid_argument`.

- **Thread Safety**  
  Cloning via `res` is thread-safe as long as no other thread mutates `baseRes` concurrently. To guarantee this, synchronize external accesses to `baseRes`.

- **Performance Considerations**  
  Cloning large reservations (many passengers, multiple ancillaries) can be expensive. If you only need a shallow copy (e.g., to read data), consider passing `baseRes` by reference instead of invoking `res`.

- **Future Extensions**  
  - Support for selective cloning (e.g., skip seat assignments or ancillary services) could be added via optional flags.
  - Hook points for post‑clone callbacks to apply business rules (age-based discounts, auto‑upgrade).

---

*Document generated on 2023‑09‑XX.*  
```

# extractOpenTicket

# `FcbExtractor::extractOpenTicket`

## Overview
`extractOpenTicket` converts a versioned FCB ‌OpenTicket record into one or more canonical `TrainReservation` entries. It is responsible for interpreting the raw OpenTicket payload, populating ticket, passenger and journey details, applying regional validity constraints (including return trips), and appending the validated reservations to the supplied result list for further processing. This method is typically invoked when parsing OpenTicket responses received from the FCB interface.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `res` | `const QVariant &` | A versioned FCB payload that holds the OpenTicket data. The method internally visits this variant using `FCB_VERSIONED(OpenTicketData)` to extract the concrete version-specific fields. |
| `fcb` | `const Fcb::UicRailTicketData &` | The shared FCB metadata for the ticket, including issuing details, passenger information, pricing currency and number, etc. |
| `ticket` | `const Ticket &` | A pre-existing ticket object whose non-journey fields (e.g., passenger name, issuing agency) should be preserved when constructing the reservation. |
| `result` | `QList<QVariant> &` | Output list that receives the resulting `TrainReservation` entries. Each validated reservation is wrapped in a `QVariant` so it can be aggregated with other ticket/reservation types in the downstream pipeline. |

## Returns
`void` – Results are communicated by appending validated `TrainReservation` objects to the `result` list. If no valid trip can be constructed (e.g., because regional validity handling fails), the `result` list is left unchanged.

## Exceptions / Error Handling
- No exceptions are thrown.
- Validation failures (e.g., incomplete `TrainTrip` properties) are detected via `ExtractorValidator`. In such cases, the reservation is not appended to `result` and processing continues silently.
- Unsupported regional validity entries (e.g., variants other than `FCB_VERSIONED(TrainLinkType)`) are ignored (`extractValidRegion` returns `false`), preventing invalid data from being published.

## Examples

### Example 1: Basic extraction flow
```cpp
QList<QVariant> extractedReservations;
Fcb::UicRailTicketData fcbData = ...; // filled from FCB response
Ticket baseTicket = ...;               // existing Ticket object with passenger info
QVariant openTicketVariant = ...;      // variant wrapping FCB_VERSIONED(OpenTicketData)

FcbExtractor extractor;
extractor.extractOpenTicket(openTicketVariant, fcbData, baseTicket, extractedReservations);

// extractedReservations now contains one or more TrainReservation instances derived from the OpenTicket
```

### Example 2: Handling result list downstream
```cpp
// after extraction, iterate over the heterogeneous result list
for (const QVariant &entry : extractedReservations) {
    if (entry.canConvert<TrainReservation>()) {
        TrainReservation reservation = entry.value<TrainReservation>();
        qDebug() << "Reservation number:" << reservation.reservationNumber();
        if (reservation.reservationFor().isValid()) {
            qDebug() << "Trip from" << reservation.reservationFor().departureStation().name()
                     << "to" << reservation.reservationFor().arrivalStation().name();
        }
    }
}
```

## Notes
- **Variant visitation**: The method uses `VariantVisitor` to safely access the concrete OpenTicket version (`FCB_VERSIONED(OpenTicketData)`), allowing the same logic to work with future protocol revisions.
- **Seat & ticket population**: A temporary `Seat` object is created from the class code, attached to a copy of the supplied `ticket`, and then used as the `reservedTicket` for each reservation.
- **Pricing**: If the OpenTicket data includes a price, it is normalized by dividing by the currency’s fractional factor and the currency code is extracted from the issuing details.
- **Regional validity**: The method iterates through `nrt.validRegion` (and `validReturnRegion` for return trips), calling `extractValidRegion`. If any regional validity entry succeeds, it is relied upon to push reservations into `result`. Otherwise, the base trip is validated and added directly.
- **Provider fallback**: If the extracted `TrainTrip` lacks provider information, the original ticket’s `issuedBy()` value is used.
- **Return trips**: When `returnIncluded` is true, the method performs a second extraction pass for the return portion, mirroring the outbound processing, and validates the return trip separately.
- **Result accumulation**: Because `result` is a reference to an existing collection, callers can accumulate reservations from multiple FCB documents before combining or serializing them.

# t

```markdown
# Function `t`

```cpp
Ticket t(const Ticket& ticket) {
    // Invoke the Ticket copy‐constructor
    Ticket t(ticket);
    return t;
}
```

---

## Overview

The function `t` is a simple utility that creates and returns a new **deep copy** of an existing `Ticket` object. Internally, it leverages `Ticket`’s copy constructor and then returns the newly constructed instance by value, relying on copy‐elision or move semantics for efficiency.

---

## Signature

```cpp
Ticket t(const Ticket& ticket);
```

---

## Parameters

| Name     | Type                   | Description                                        |
|----------|------------------------|----------------------------------------------------|
| `ticket` | `const Ticket&`        | A reference to the existing `Ticket` to be copied. |

---

## Return Value

| Type     | Description                                                                 |
|----------|-----------------------------------------------------------------------------|
| `Ticket` | A newly constructed `Ticket` object that is an exact copy of the input.     |

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  May be thrown if the copy constructor of `Ticket` allocates memory (e.g., for internal buffers) and the allocation fails.
- **Any exception thrown by `Ticket`’s copy constructor**  
  If `Ticket` manages other resources (files, sockets, custom buffers), any exception it propagates will bubble up from this function.

---

## Examples

### Example 1: Basic Copy

```cpp
#include "Ticket.h"

// Assume Ticket has a constructor: Ticket(std::string id, std::string owner);
Ticket original("ABC123", "Alice");
Ticket copy = t(original);

std::cout << "Original ID: "  << original.id() 
          << ", Owner: "       << original.owner() << "\n";
std::cout << "Copy     ID: "  << copy.id() 
          << ", Owner: "       << copy.owner() << "\n";
```

### Example 2: Bulk Copy in a Vector

```cpp
#include <vector>
#include "Ticket.h"

std::vector<Ticket> inbound = {
    Ticket("X1", "Bob"),
    Ticket("X2", "Carol"),
    Ticket("X3", "Dave")
};

std::vector<Ticket> backup;
backup.reserve(inbound.size());

for (auto const& tk : inbound) {
    // Use t() to produce a separate copy of each Ticket
    backup.push_back(t(tk));
}

// Now 'backup' contains independent copies of all inbound tickets.
```

---

## Notes

- **Copy Elision / Move Semantics**  
  Modern C++ compilers will typically optimize away the extra copy when returning local objects (Named Return Value Optimization, NRVO). If not, the returned object may invoke the move constructor (C++11 and later), making this function highly efficient.
- **Deep vs. Shallow Copy**  
  Ensure that `Ticket`’s copy constructor correctly duplicates any internal resources (dynamic memory, file handles, etc.) so that the new instance is fully independent of the source.
- **Exception Safety**  
  If the copy constructor of `Ticket` throws, no resources should leak; make sure `Ticket` implements the strong exception‑safety guarantee.
- **Naming Consideration**  
  The function name `t` is deliberately minimal but may be too terse in large codebases. Consider renaming to something more descriptive (e.g., `cloneTicket` or `copyTicket`) if clarity is a priority.

---
```

# extractCustomerCard

```markdown
# `extractCustomerCard`

## Overview
`extractCustomerCard` is a helper function in `FcbExtractor` that transforms a customer card record (`ccd`) and related context into a standardized `ProgramMembership` entry. It extracts identifying information from the customer card, associates it with the travelling customer, applies validity constraints, and tags it with the current ticket token before appending the result to an output list.

This function is typically invoked when building customer profile or loyalty data structures from rail ticket data returned by the FCB (Fare Collection Backend) services. It ensures that every extracted customer card is normalized into the internal `ProgramMembership` representation used by downstream components.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `ccd` | `const QVariant &` | A serialized variant that contains versioned customer card data. `VariantVisitor` is used to unwrap the actual `CustomerCardData` payload. |
| `fcb` | `const Fcb::UicRailTicketData &` | Contextual ticketing data from the FCB response. Used to resolve the customer (`Person`) information via `FcbExtractor::person`. |
| `ticket` | `const Ticket &` | Current ticket object whose token is attached to the resulting `ProgramMembership`. |
| `result` | `QList<QVariant> &` | Output list where the constructed `ProgramMembership` object is appended. The variant wrapper allows flexible transport/storage of membership entries in heterogeneous lists.

## Returns
- **Type:** `void`
- **Description:** The function does not return a value. Instead, it appends a `ProgramMembership` instance (wrapped in a `QVariant`) to the provided `result` list.

## Exceptions / Errors
- No explicit exceptions are thrown.
- Implicit assumptions:
  - The provided `ccd` variant must hold a `CustomerCardData` object compatible with the handled version. If the variant cannot be visited with `FCB_VERSIONED(CustomerCardData)`, the visitor will not execute, and no entry is appended.
  - Accessors like `ccd.validFrom()` and `ccd.validUntil()` must be valid and set; otherwise, undefined behavior may occur depending on the underlying data class.

## Examples

### Example 1: Extracting a single customer card from a ticket response
```cpp
QVariant cardVariant = ...; // obtained from parsed FCB response
Fcb::UicRailTicketData fcbData = ...;
Ticket ticket = ...;
QList<QVariant> memberships;

FcbExtractor extractor;
extractor.extractCustomerCard(cardVariant, fcbData, ticket, memberships);

// memberships now contains one ProgramMembership entry describing the card
```

### Example 2: Processing multiple cards in a loop
```cpp
QList<QVariant> cards = response.customerCards();
Fcb::UicRailTicketData fcbData = response.ticketData();
Ticket ticket = response.ticket();
QList<QVariant> allMemberships;

for (const QVariant &card : cards) {
    FcbExtractor::extractCustomerCard(card, fcbData, ticket, allMemberships);
}

// `allMemberships` provides normalized membership data for all cards
```

## Notes
- Membership number resolution: The function prefers the numeric `cardIdNum` field when available, falling back to `cardIdIA5` (IA5-encoded string) otherwise.
- Validity window: `setValidFrom` and `setValidUntil` store dates aligned to the start of the day (`startOfDay()`), ensuring consistency for comparisons.
- Person association: The `ProgramMembership` entry references the person resolved from the ticket data through `FcbExtractor::person`, binding the card to the correct traveler.
- Token linkage: Each membership entry is tagged with the current ticket’s token (`ticket.ticketToken()`), which allows downstream components to trace which ticket/context produced the membership.
- Visitor pattern: The `VariantVisitor` with `FCB_VERSIONED(CustomerCardData)` ensures compatibility across multiple versions of FCB customer card payloads.

# readDepartureStation

# `FcbExtractor::readDepartureStation`

```cpp
void FcbExtractor::readDepartureStation(const QVariant &doc, TrainStation &station);
```

---

## Overview

Convenience overload that extracts departure‑station information from a Qt `QVariant` containing either a versioned `ReservationData` or `OpenTicketData` object. Internally, this function uses a `VariantVisitor` to dispatch at runtime to the strongly‑typed `FcbExtractor::readDepartureStation(...)` overload that knows how to parse the specific data structure and populate a `TrainStation` instance.

---

## Parameters

| Name      | Type                          | Description                                                                                              |
|:----------|:------------------------------|:---------------------------------------------------------------------------------------------------------|
| `doc`     | `const QVariant&`             | A Qt variant holding either an `FCB_VERSIONED(ReservationData)` or an `FCB_VERSIONED(OpenTicketData)` instance. |
| `station` | `TrainStation&`               | Output reference. Will be populated with the departure‐station details extracted from `doc`.             |

---

## Returns

- **Type:** `void`  
- **Description:** The extracted departure station is written into the `station` parameter. No value is returned.

---

## Exceptions / Error Handling

| Exception Type                   | Condition                                                                                              |
|:---------------------------------|:-------------------------------------------------------------------------------------------------------|
| `std::runtime_error`             | Thrown if `doc` does not contain one of the supported versioned data types, or required fields are missing. |
| `std::bad_variant_access`        | Propagated if the internal variant visitation fails unexpectedly.                                      |
| Implementation‐specific errors   | Any exceptions thrown by the underlying typed overloads (`FcbExtractor::readDepartureStation(const ReservationData&, ...)` or `FcbExtractor::readDepartureStation(const OpenTicketData&, ...)`). |

---

## Examples

### Example 1: Extracting from a ReservationData Wrapper

```cpp
#include <QVariant>
#include "FcbExtractor.h"
#include "ReservationDataV1.h"    // Assume FCB_VERSIONED(ReservationData) resolves to ReservationDataV1
#include "TrainStation.h"

int main() {
    // 1) Prepare a versioned ReservationData object
    ReservationDataV1 reservation{};
    reservation.departureStation.code = "MUC";
    reservation.departureStation.name = "Munich Hbf";
    // ... fill other required fields ...

    // 2) Wrap it in a QVariant
    QVariant doc = QVariant::fromValue(reservation);

    // 3) Extract departure station
    TrainStation departureStation;
    try {
        FcbExtractor::readDepartureStation(doc, departureStation);
        qDebug() << "Departure code:" << departureStation.code
                 << "Name:" << departureStation.name;
    }
    catch (const std::exception &ex) {
        qWarning() << "Failed to read departure station:" << ex.what();
    }

    return 0;
}
```

### Example 2: Extracting from an OpenTicketData Wrapper

```cpp
#include <QVariant>
#include "FcbExtractor.h"
#include "OpenTicketDataV2.h"     // Assume FCB_VERSIONED(OpenTicketData) resolves to OpenTicketDataV2
#include "TrainStation.h"

void processOpenTicket(const OpenTicketDataV2 &openTicket) {
    // Wrap open‐ticket data in a QVariant
    QVariant doc = QVariant::fromValue(openTicket);

    // Prepare output container
    TrainStation departureStation;

    // Perform extraction
    FcbExtractor::readDepartureStation(doc, departureStation);

    // Use the extracted station info
    std::cout << "Departing from: "
              << departureStation.code.toStdString()
              << " (" << departureStation.name.toStdString() << ")\n";
}
```

---

## Notes

- **Versioning macro**: The `FCB_VERSIONED(...)` macro expands to the appropriate versioned struct (e.g., `ReservationDataV1`, `OpenTicketDataV2`, etc.).  
- **Dispatch mechanism**: Relies on `VariantVisitor` to detect at runtime whether the `QVariant` holds a `ReservationData` or an `OpenTicketData` instance and then calls the corresponding typed overload.  
- **Typed overloads**: The heavy lifting is done by:
  ```cpp
  void FcbExtractor::readDepartureStation(const ReservationData&  data, TrainStation &station);
  void FcbExtractor::readDepartureStation(const OpenTicketData&   data, TrainStation &station);
  ```
- **Thread safety**: This method is not inherently thread‑safe. If calling from multiple threads, ensure external synchronization around shared data structures.  
- **Default‐constructed `TrainStation`**: Any fields not explicitly set during extraction will retain their existing values; it’s recommended to start with a fresh, default‐constructed `TrainStation` when calling this function.

---

*See also:*  
- `FcbExtractor::readArrivalStation(...)`  
- `FcbExtractor::readPassengerInfo(...)`  
- `VariantVisitor` utility in the FCB extraction framework.

# readArrivalStation

# `FcbExtractor::readArrivalStation`

---

## Overview

`FcbExtractor::readArrivalStation` is a convenience function that extracts the arrival‐station information from a Qt `QVariant`–wrapped FCB reservation or open‑ticket data object and populates a user‑supplied `TrainStation` structure. Internally, it dispatches to the versioned overloads of `readArrivalStation` for each supported data type, ensuring that client code does not need to manually check or cast the underlying QVariant content.

---

## Declaration

```cpp
namespace FcbExtractor {

    /**
     * @brief Extracts the arrival station from a QVariant‐wrapped ReservationData or OpenTicketData object.
     *
     * This overload uses a visitor pattern to dispatch to the
     * versioned ReservationData/OpenTicketData implementations of readArrivalStation().
     *
     * @param doc     A QVariant containing either a FCB_VERSIONED(ReservationData)
     *                or a FCB_VERSIONED(OpenTicketData) instance.
     * @param station Reference to an existing TrainStation struct which will be
     *                populated with the arrival station details.
     */
    void readArrivalStation(const QVariant &doc, TrainStation &station);

} // namespace FcbExtractor
```

---

## Parameters

| Name     | Type               | Description                                                                                                                                     |
| -------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `doc`    | `const QVariant&`  | A `QVariant` holding one of the supported FCB data types (`ReservationData` or `OpenTicketData`). The actual type is determined at runtime.     |
| `station`| `TrainStation&`    | Reference to a `TrainStation` struct that will be updated with the extracted arrival‐station information (station code, name, location, etc.).   |

---

## Return Value

```cpp
void
```

This function does **not** return a value. Upon successful completion, all relevant fields of the supplied `TrainStation` instance are filled in. If the extraction fails, an exception may be thrown (see **Exceptions**).

---

## Exceptions / Error Handling

| Exception Type           | Conditions                                                                                                                  |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `std::invalid_argument`  | The provided `QVariant` does not contain a supported FCB data type (`ReservationData` or `OpenTicketData`).                  |
| `std::runtime_error`     | The underlying data is missing mandatory arrival‐station fields or is in an unexpected format.                               |
| `Q_ASSERT` (debug only)  | Internal invariants fail (e.g., visitor dispatch cannot find a matching overload).                                          |

> **Note:** Clients should either ensure that `doc` holds one of the supported versioned types or handle the exceptions if invalid data is passed.

---

## Examples

### Example 1: Extracting from a Reservation Document

```cpp
#include <QVariant>
#include "TrainStation.h"
#include "FcbExtractor.h"

void processReservation(const QVariant &reservationDoc)
{
    TrainStation arrivalStation;
    try {
        // Populate arrivalStation with the details from reservationDoc
        FcbExtractor::readArrivalStation(reservationDoc, arrivalStation);

        qDebug() << "Reservation arrival station:"
                 << arrivalStation.name()
                 << "(" << arrivalStation.code() << ")"
                 << "at" << arrivalStation.location();
    }
    catch (const std::exception &ex) {
        qWarning() << "Failed to read arrival station from reservation:"
                   << ex.what();
        // Handle error (e.g., mark reservation as invalid or notify user)
    }
}
```

---

### Example 2: Extracting from an Open Ticket Document

```cpp
#include <QVariant>
#include "TrainStation.h"
#include "FcbExtractor.h"

void processOpenTicket(const QVariant &ticketDoc)
{
    TrainStation arrivalStation;
    // Assuming ticketDoc was fetched and contains FCB_VERSIONED(OpenTicketData)
    FcbExtractor::readArrivalStation(ticketDoc, arrivalStation);

    // Proceed with business logic
    if (!arrivalStation.code().isEmpty()) {
        // e.g., update UI or schedule passenger pickup
        showArrivalInfo(arrivalStation);
    }
    else {
        qWarning() << "Open ticket has no arrival station info!";
    }
}
```

---

## Notes

- **Versioned Data Support**  
  This function relies on the macro `FCB_VERSIONED(...)` to bind the correct data‐type version. Internally, the visitor dispatches between:
  - `FCB_VERSIONED(ReservationData)`
  - `FCB_VERSIONED(OpenTicketData)`

- **Visitor Pattern**  
  The implementation uses a `VariantVisitor` to avoid manual type checks or `qvariant_cast` calls in client code. This makes the extraction logic concise and robust across multiple data versions.

- **Thread Safety**  
  No shared state is modified; only the provided `TrainStation &station` is updated. The function is safe to call concurrently on distinct `TrainStation` instances.

- **Error Propagation**  
  Any issue in reading the underlying data (missing fields, schema mismatch, etc.) will be signaled via a thrown exception (`std::invalid_argument` or `std::runtime_error`). In debug builds, a failed internal invariant may trigger a `Q_ASSERT`.

- **Extensibility**  
  To support additional FCB data types in the future, simply add them to the template parameter list of `VariantVisitor::visit<...>(doc)`.

---

## See Also

- `FcbExtractor::readDepartureStation(const QVariant&, TrainStation&)`  
- `FcbExtractor::readTrainNumber(const QVariant&, QString&)`  
- `TrainStation` (data structure)  
- Qt Documentation: [`QVariant`](https://doc.qt.io/qt-5/qvariant.html)  

---

*Document generated on:* 2023‑08‑XX  
*Author:* FCB Integration Team / Internal SDK Docs.

# fixStationCode

# `fixStationCode`

## Overview

The `fixStationCode` method sanitizes and normalizes German train station identifiers by stripping unreliable UIC codes (those beginning with `"uic:80"`) and assigning a standardized country code. In many German rail‑operator systems, UIC codes are inconsistent or non‑standard, so this function forcibly removes them and ensures the station’s country is set to `"DE"` (Germany).

---

## Signature

```cpp
void FcbExtractor::fixStationCode(TrainStation &station);
```

---

## Parameters

| Name      | Type              | Description                                                                                      |
|-----------|-------------------|--------------------------------------------------------------------------------------------------|
| `station` | `TrainStation &`  | Reference to a `TrainStation` object to be inspected and potentially modified.                   |

- **`TrainStation`** is expected to provide at least:
  - A getter `QString identifier() const;`
  - A setter `void setIdentifier(const QString &);`
  - A setter `void setAddress(const PostalAddress &);`

---

## Returns

This function does **not** return a value. It mutates the passed-in `station` object in-place.

```cpp
void
```

---

## Exceptions / Error Handling

- **No exceptions are thrown** by this function.
- It assumes that `station.identifier()` and the `QString` operations (`startsWith`, assignment) are exception-safe in your environment.
- If your build of Qt or custom string wrappers can throw (e.g., out‑of‑memory), those exceptions will propagate naturally.

---

## Examples

### Example 1: Stripping a German UIC Code

```cpp
#include "FcbExtractor.h"
#include "TrainStation.h"
#include "PostalAddress.h"

int main() {
    FcbExtractor extractor;
    TrainStation station;

    // Simulate a faulty German UIC code:
    station.setIdentifier("uic:80012345");

    // Before fixStationCode:
    //   station.identifier() == "uic:80012345"
    //   station.address() has no country set or is default.

    extractor.fixStationCode(station);

    // After fixStationCode:
    //   station.identifier() == ""               (UIC code stripped)
    //   station.address().country() == "DE"      (Country forced to Germany)
    return 0;
}
```

### Example 2: No Change for Non‑UIC or Non‑German Codes

```cpp
#include "FcbExtractor.h"
#include "TrainStation.h"
#include "PostalAddress.h"

int main() {
    FcbExtractor extractor;
    TrainStation station;

    // A valid custom identifier or a foreign UIC (not starting with "uic:80"):
    station.setIdentifier("RAD123"); 

    PostalAddress originalAddress;
    originalAddress.setAddressCountry("US");
    station.setAddress(originalAddress);

    extractor.fixStationCode(station);

    // After fixStationCode:
    //   station.identifier() == "RAD123"         (unchanged)
    //   station.address().country() == "US"      (unchanged)
    return 0;
}
```

---

## Notes

- **Why strip `"uic:80"` codes?**  
  In Germany’s rail system, UIC codes prefixed with `"80"` are often inconsistent across operators. Removing them avoids unreliable lookups or mismatches in downstream systems.

- **Country override:**  
  If a station identifier is stripped, the country is forcibly set to `"DE"`. Any pre‑existing country setting is discarded in that scenario.

- **In-place mutation:**  
  The `station` object passed by reference is modified directly. Callers should be aware that this method does not clone or return a new object.

- **Thread safety:**  
  This method is not inherently thread-safe. If multiple threads may modify the same `TrainStation` instance concurrently, external synchronization is required.

- **Extensibility:**  
  - If additional unreliable code prefixes are discovered in the future, update the `startsWith("uic:80")` check accordingly (e.g., support `"uic:81"`).  
  - For other countries’ normalization, consider extracting the prefix list and country code into configurable parameters.