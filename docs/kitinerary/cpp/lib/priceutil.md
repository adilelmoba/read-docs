# hasPrice

# `PriceUtil::hasPrice`

---

## Overview

Determines whether a given JSON-LD item (wrapped in a `QVariant`) contains valid pricing information. In particular, it checks:

1. **Direct Price Check**  
   - The item must declare a `totalPrice` (as a non-NaN number) **and** a `priceCurrency` (non-null).
2. **Reservation Delegation**  
   - If the item is a `Reservation`, it recursively checks the nested `reservedTicket`.

Before performing any checks, the function consults `PriceUtil::canHavePrice()` to ensure the item type is eligible for pricing.

---

## Function Signature

```cpp
namespace PriceUtil {
    bool hasPrice(const QVariant &item);
}
```

---

## Parameters

| Name   | Type             | Description                                                                                          |
| ------ | ---------------- | ---------------------------------------------------------------------------------------------------- |
| `item` | `const QVariant&`| A JSON-LD “thing” (e.g., `Offer`, `Ticket`, `Reservation`, etc.) represented as a `QVariant`.        |

- The `QVariant` is expected to hold a JSON object (e.g., represented via `QVariantMap`/`QJsonObject`) that can be queried with JSON-LD helpers (`JsonLdDocument::readProperty`, `JsonLd::canConvert`, etc.).

---

## Return Value

| Type    | Description                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| `bool`  | `true` if the item has a valid price (or, for a `Reservation`, its nested `reservedTicket` has a valid price); |
|         | otherwise, `false`.                                                                                            |

---

## Exceptions / Errors

`PriceUtil::hasPrice` itself does **not** throw any exceptions. However, be aware of the following:

- **JSON‑LD Helpers**  
  - `JsonLdDocument::readProperty` or `JsonLd::convert` might throw if the underlying JSON-LD document is severely malformed or if conversion to your target C++ type fails.
- **Recursion Depth**  
  - In pathological cases of deeply nested reservations, you could hit stack limits. Typical usage (one level of nesting) is safe.

---

## Examples

### Example 1: Direct Ticket with Price

```cpp
#include <QVariant>
#include <QVariantMap>
#include "PriceUtil.h"
#include "JsonLdDocument.h"

int main()
{
    // Construct a minimal Ticket JSON-LD object with price info
    QVariantMap ticket;
    ticket.insert("@type", "Ticket");
    ticket.insert("totalPrice", 49.99);
    ticket.insert("priceCurrency", "USD");

    QVariant item = ticket;
    bool has = PriceUtil::hasPrice(item);

    // has == true (because totalPrice is a valid number and priceCurrency is set)
    qDebug() << "Ticket has price? " << has;
    return 0;
}
```

### Example 2: Reservation Delegates to reservedTicket

```cpp
#include <QVariant>
#include <QVariantMap>
#include "PriceUtil.h"
#include "JsonLd.h"

int main()
{
    // Create a Ticket WITHOUT pricing
    QVariantMap ticketNoPrice;
    ticketNoPrice.insert("@type", "Ticket");

    // Wrap it inside a Reservation
    QVariantMap reservation;
    reservation.insert("@type", "Reservation");
    reservation.insert("reservedTicket", ticketNoPrice);

    QVariant resItem = reservation;
    bool hasPriceOnReservation = PriceUtil::hasPrice(resItem);

    // hasPriceOnReservation == false (reservedTicket has no price properties)

    // Now add price to the reservedTicket
    ticketNoPrice.insert("totalPrice", 120.0);
    ticketNoPrice.insert("priceCurrency", "EUR");
    reservation["reservedTicket"] = ticketNoPrice;

    hasPriceOnReservation = PriceUtil::hasPrice(QVariant(reservation));
    // hasPriceOnReservation == true

    qDebug() << "Reservation has price? " << hasPriceOnReservation;
    return 0;
}
```

---

## Notes

1. **Eligible Types**  
   - The very first check calls `PriceUtil::canHavePrice(item)`. If that returns `false`, `hasPrice` immediately returns `false`.  
   - Typical eligible types include `Offer`, `Ticket`, `Product`, etc., as defined by your application’s JSON-LD schema logic.

2. **Property Names Are Case‑Sensitive**  
   - It specifically looks for `"totalPrice"` and `"priceCurrency"` (matching Schema.org naming).

3. **`std::isnan` for Price Validation**  
   - A `totalPrice` that cannot be converted to a double yields `NaN`; such cases are treated as “no price”.

4. **Recursive Reservation Handling**  
   - If the item is a `Reservation`, the method pulls out the nested `reservedTicket` and re-invokes `hasPrice` on it.
   - This recursion terminates once the item no longer converts to a `Reservation`.

5. **Thread Safety**  
   - The function itself is stateless and reentrant. Thread safety depends on the thread-safety guarantees of `JsonLdDocument` and related helpers.

6. **Performance Considerations**  
   - Two property reads and one potential conversion (for `Reservation`) are performed in the common path.  
   - Avoid over‑nesting reservations to prevent deep recursion.

---

*End of `PriceUtil::hasPrice` Documentation*

# canHavePrice

# `PriceUtil::canHavePrice`

Determines whether a given JSON-LD item is eligible to have an associated price. Under the hood, it checks if the item is a **Ticket**, or a **Reservation** (but **not** a `FoodEstablishmentReservation`).

---

## Table of Contents

1. [Overview](#overview)  
2. [Signature](#signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

In many booking- and ticketing-based systems, items such as **Tickets** or generic **Reservations** can carry a price, whereas certain specialized reservation types (e.g., a reservation at a food establishment) may not be priced by your system.  
`PriceUtil::canHavePrice` encapsulates this logic by using JSON-LD type checks to decide whether the provided item is allowed to have a price.

---

## Signature

```cpp
namespace PriceUtil {
    bool canHavePrice(const QVariant &item);
}
```

---

## Parameters

| Name | Type         | Description                                                                                     |
| ---- | ------------ | ----------------------------------------------------------------------------------------------- |
| `item` | `const QVariant &` | A Qt `QVariant` wrapping the JSON-LD object you wish to inspect. It is expected to hold or be convertible to a JSON-LD structure with a `@type` field. |

---

## Return Value

| Type   | Description                                                                                                           |
| ------ | --------------------------------------------------------------------------------------------------------------------- |
| `bool` | Returns **true** if `item` is one of the following: <br>• A `Ticket` (JSON-LD type) <br>• A `Reservation` **except**<br>&nbsp;&nbsp;&nbsp;&nbsp;a `FoodEstablishmentReservation` <br><br>Returns **false** otherwise. |

---

## Exceptions / Errors

This function itself does **not** throw exceptions. However, it relies on `JsonLd::isA<T>()` and `JsonLd::canConvert<T>()`:

- If the underlying JSON-LD parsing or type-conversion routines fail, those utilities may log errors or throw exceptions depending on your JSON-LD library’s configuration.
- Ensure that `item` is a valid JSON-LD object/quasi-object. If it is totally unrelated to JSON-LD structures, `canConvert`/`isA` will simply return `false`.

---

## Examples

### Example 1: Checking a Ticket

```cpp
#include <QVariant>
#include "PriceUtil.h"
#include "JsonLd.h"

// Suppose `ticketData` is a QVariant-wrapped JSON-LD object with "@type": "Ticket"
QVariant ticketData = JsonLd::fromJson(R"({
    "@type": "Ticket",
    "name": "Concert VIP Pass"
})");

bool canPriceTicket = PriceUtil::canHavePrice(ticketData);
// canPriceTicket == true
```

### Example 2: Checking a Generic Reservation

```cpp
#include <QVariant>
#include "PriceUtil.h"
#include "JsonLd.h"

// A JSON-LD object representing a generic Reservation
QVariant reservationData = JsonLd::fromJson(R"({
    "@type": "Reservation",
    "reservationNumber": "ABC123"
})");

bool canPriceReservation = PriceUtil::canHavePrice(reservationData);
// canPriceReservation == true
```

### Example 3: Excluding Food Establishment Reservations

```cpp
#include <QVariant>
#include "PriceUtil.h"
#include "JsonLd.h"

// A JSON-LD object representing a FoodEstablishmentReservation
QVariant foodResData = JsonLd::fromJson(R"({
    "@type": "FoodEstablishmentReservation",
    "reservationNumber": "FOOD-456"
})");

bool canPriceFoodRes = PriceUtil::canHavePrice(foodResData);
// canPriceFoodRes == false
```

---

## Notes

- **JSON-LD Dependency**:  
  This utility relies on your JSON-LD helper (`JsonLd::isA<T>()`, `JsonLd::canConvert<T>()`) to interpret `QVariant` data. Make sure your JSON-LD context is properly initialized so type checks work as expected.
- **Extensibility**:  
  If in the future you add new reservable types that should (or should not) carry a price, extend the boolean logic here rather than duplicating checks elsewhere.
- **No Side Effects**:  
  `canHavePrice` is a pure query; it does not modify the input `item` or any global state.
- **Thread Safety**:  
  Provided your JSON-LD utilities are thread-safe for read-only operations, this function can be called from multiple threads concurrently.

---

*End of `PriceUtil::canHavePrice` Documentation*

# price

# `PriceUtil::price`

Compute the monetary amount associated with a JSON‑LD “item” that may represent either a **Reservation** or a **Ticket**. If the item is neither, the function returns `NaN`.

---

## Overview

`PriceUtil::price` inspects a generic `QVariant` to determine whether it wraps a `Reservation` or a `Ticket` object (via JSON‑LD bindings).  

- **If** the item can be converted to a `Reservation`, it returns the reservation’s total price **if** that price is a valid number; otherwise, it falls back to pricing the underlying ticket.  
- **Else if** the item is a `Ticket`, it returns that ticket’s total price.  
- **Otherwise**, it returns `NaN` to indicate that no price could be determined.

---

## Function Signature

```cpp
double PriceUtil::price(const QVariant &item);
```

---

## Parameters

| Name   | Type              | Description                                                                 |
|:-------|:------------------|:----------------------------------------------------------------------------|
| `item` | `const QVariant&` | A generic container that (at runtime) may hold or reference a Reservation or Ticket object, encoded via JSON‑LD. |

---

## Return Value

| Type     | Description                                                                                                             |
|:---------|:------------------------------------------------------------------------------------------------------------------------|
| `double` | - A non-NaN double representing the resolved total price.<br>- `NaN` (Not‑a‑Number) if the QVariant does not wrap a valid Reservation or Ticket, or if neither branch can yield a numeric price. |

---

## Exceptions / Error Handling

- **No exceptions** are explicitly thrown by this function under normal operation.
- If `JsonLd::convert<Reservation>(item)` is called, it is *guaranteed* safe only because the preceding `JsonLd::canConvert<Reservation>(item)` check passed.  
- If the item is neither a Reservation nor a Ticket, the function will simply return `NaN`—no error is raised.

---

## Examples

### Example 1: Pricing a `Ticket`

```cpp
#include <QVariant>
#include "JsonLd.h"
#include "PriceUtil.h"
#include "Ticket.h"

// Suppose we have a Ticket instance:
Ticket ticket;
ticket.setTotalPrice(49.99);

// Wrap it in a QVariant via JSON‑LD mechanisms:
QVariant varTicket = JsonLd::wrap(ticket);

// Compute the price:
double price = PriceUtil::price(varTicket);
// price == 49.99
```

### Example 2: Pricing a `Reservation` with a valid totalPrice

```cpp
#include <QVariant>
#include "JsonLd.h"
#include "PriceUtil.h"
#include "Reservation.h"
#include "Ticket.h"

// Create a Ticket and a Reservation for it:
Ticket ticket;
ticket.setTotalPrice(75.00);

Reservation reservation;
reservation.setTotalPrice(120.00);
reservation.setReservedTicket(ticket);

QVariant varRes = JsonLd::wrap(reservation);

double price = PriceUtil::price(varRes);
// price == 120.00 (uses the Reservation's totalPrice)
```

### Example 3: Pricing a `Reservation` with an undefined totalPrice

```cpp
#include <QVariant>
#include "JsonLd.h"
#include "PriceUtil.h"
#include "Reservation.h"
#include "Ticket.h"

// Ticket with a price:
Ticket ticket;
ticket.setTotalPrice(85.50);

// Reservation with NaN totalPrice forces fallback to the ticket:
Reservation reservation;
reservation.setTotalPrice(std::numeric_limits<double>::quiet_NaN());
reservation.setReservedTicket(ticket);

QVariant varRes = JsonLd::wrap(reservation);

double price = PriceUtil::price(varRes);
// price == 85.50 (fallback to reservedTicket)
```

---

## Notes

1. **JSON‑LD Integration**  
   This routine relies on a JSON‑LD binding layer (`JsonLd::canConvert`, `JsonLd::convert`, `JsonLd::isA`) to interrogate and extract `Reservation` or `Ticket` types from a polymorphic `QVariant`.

2. **Recursive Fallback**  
   When a `Reservation` exists but its `totalPrice()` is `NaN`, `price()` recurses on `reservation.reservedTicket()` to retrieve the ticket’s price.

3. **Dependency on `<cmath>`**  
   The check for NaN uses `std::isnan`; ensure you include `<cmath>` if needed.

4. **Return of `NaN`**  
   Returning `NAN` (the C macro) signals an “unknown” or unsupported type. Consumers of `PriceUtil::price` should guard against NaN results:
   ```cpp
   double result = PriceUtil::price(someVariant);
   if (std::isnan(result)) {
       // handle missing or unrecognized price
   }
   ```

5. **Thread Safety**  
   This function is effectively stateless and thread-safe provided that the underlying `JsonLd` utilities and data types (`Reservation`/`Ticket`) are themselves thread-safe.

---

*End of documentation for `PriceUtil::price`.*

# currency

# `PriceUtil::currency`

Retrieves the currency code associated with a price from a JSON-LD-wrapped `Reservation` or `Ticket` object. If the currency is not directly specified on a `Reservation`, it falls back to the currency of its associated `Ticket`.

---

## Overview

The `PriceUtil::currency` function inspects a `QVariant`-encapsulated JSON‑LD object and returns the ISO 4217 currency code used for that object's price. It supports two JSON‑LD types:

1. **Reservation**:  
   - If `priceCurrency` is set on the `Reservation`, that value is returned.  
   - Otherwise, it delegates to the nested `reservedTicket` (which must be a `Ticket`).

2. **Ticket**:  
   - Returns the `priceCurrency` field directly.

If the item is neither a `Reservation` nor a `Ticket`, an empty string is returned.

---

## Function Signature

```cpp
QString PriceUtil::currency(const QVariant &item);
```

---

## Parameters

| Name | Type            | Description                                                                            |
| ---- | --------------- | -------------------------------------------------------------------------------------- |
| item | `const QVariant&` | A variant holding a JSON‑LD object. Must be convertible to one of the supported types: `Reservation` or `Ticket`. |

---

## Returns

| Type       | Description                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------- |
| `QString`  | The ISO 4217 currency code associated with the price (`"USD"`, `"EUR"`, etc.). Returns an empty string (`""`) if: <ul><li>`item` is not a `Reservation` or `Ticket`.</li><li>`priceCurrency` is empty on both a `Reservation` and its nested `Ticket`.</li></ul> |

---

## Exceptions / Error Handling

- **No exceptions thrown** by `PriceUtil::currency` itself.
- If the JSON‑LD conversion fails (e.g., the variant cannot convert to the requested type), `JsonLd::convert<>()` or `JsonLd::canConvert<>()` may log errors or assert in debug builds, depending on your JSON‑LD infrastructure.
- Invalid or unexpected input types simply result in an empty `QString` return value.

---

## Examples

### Example 1: Direct `Ticket` Conversion

```cpp
#include "PriceUtil.h"
#include "models/Ticket.h"
#include <QVariant>
#include <QDebug>

Ticket ticket;
ticket.setPriceCurrency("USD");

QVariant variantTicket = QVariant::fromValue(ticket);
QString currencyCode = PriceUtil::currency(variantTicket);

qDebug() << currencyCode;  // Output: "USD"
```

### Example 2: `Reservation` with Explicit Currency

```cpp
#include "PriceUtil.h"
#include "models/Reservation.h"
#include <QVariant>
#include <QDebug>

Reservation reservation;
reservation.setPriceCurrency("EUR");

// Even if reservedTicket has a different currency, the reservation's own currency takes precedence
Ticket innerTicket;
innerTicket.setPriceCurrency("GBP");
reservation.setReservedTicket(innerTicket);

QVariant variantRes = QVariant::fromValue(reservation);
qDebug() << PriceUtil::currency(variantRes);  // Output: "EUR"
```

### Example 3: `Reservation` Falling Back to `Ticket`

```cpp
#include "PriceUtil.h"
#include "models/Reservation.h"
#include <QVariant>
#include <QDebug>

Reservation reservation;
reservation.setPriceCurrency("");  // No explicit currency on the reservation

Ticket innerTicket;
innerTicket.setPriceCurrency("CAD");
reservation.setReservedTicket(innerTicket);

QVariant variantRes = QVariant::fromValue(reservation);
qDebug() << PriceUtil::currency(variantRes);  // Output: "CAD"
```

---

## Notes

- **JSON‑LD Helpers**  
  The implementation relies on `JsonLd::canConvert<T>()` and `JsonLd::convert<T>()` to safely cast the `QVariant` into the actual model object (`Reservation` or `Ticket`). Ensure your project is linked against the JSON‑LD utilities and that the proper type registrations exist.

- **Recursive Fallback**  
  If the reservation’s `priceCurrency` is empty, `currency()` is called recursively on `reservation.reservedTicket()`. This elegantly handles the common case where the ticket defines the currency but the reservation does not.

- **Empty Return for Unsupported Types**  
  Any `QVariant` that is not a `Reservation` or `Ticket` will yield an empty `QString`, making it safe to call without additional type checks.

- **Thread Safety & Performance**  
  This function performs only lightweight checks and string retrievals. It does not modify shared state and is safe to call from multiple threads, provided the underlying JSON‑LD machinery is also thread-safe.

---

*End of Documentation*

# setPrice

## Overview
`PriceUtil::setPrice` is a utility helper for augmenting a `QVariant` representation (typically of a JSON-LD document) with pricing information. It writes the `totalPrice` and `priceCurrency` properties directly onto the provided item, enabling consistent serialization of price data in upstream consumers.

## Parameters
- `QVariant &item`  
  A mutable reference to the QVariant that models the JSON-LD entity to be annotated. This could be a map or object representation that will eventually be serialized.
- `double price`  
  The numeric total price that should be associated with the entity. This value is stored under the `totalPrice` property.
- `const QString &currency`  
  A string representing the ISO currency code (e.g., `"USD"`, `"EUR"`) stored under the `priceCurrency` property.

## Returns
- `void`  
  The function performs in-place mutation of `item` and does not return a value.

## Exceptions/Errors
- This method itself does not throw explicitly. However, depending on the implementations of `JsonLdDocument::writeProperty`, exceptions may propagate if writing into the QVariant fails (for example, if the variant is not convertible to an object/map).
- Passing an invalid currency code or a malformed QVariant structure could result in invalid output, but will not be signalled as an exception by this helper.

## Examples
### Example 1: Adding price to a ticket item
```cpp
QVariant ticket = QVariant::fromValue(QJsonObject{
    {"name", "Museum Entrance"},
    {"description", "General admission"}
});
PriceUtil::setPrice(ticket, 25.0, "USD");
// ticket now has totalPrice: 25.0 and priceCurrency: "USD"
```

### Example 2: Enriching a nested offer structure
```cpp
QVariant offer(QJsonObject{
    {"@type", "Offer"},
    {"availability", "InStock"}
});
PriceUtil::setPrice(offer, 149.99, "EUR");
// The offer object now carries price metadata for serialization
```

## Notes
- The helper writes two discrete properties (`totalPrice`, `priceCurrency`) and assumes the caller handles serialization boundaries (e.g., wrapping the variant inside an array or parent object).
- There is an outstanding TODO (within the source) to detect and respect nested tickets; currently, calling `setPrice` will overwrite existing price properties rather than merging with deeper structures.
- Since the function works directly on `QVariant`, ensure that the variant is mutable and is not a shallow copy whose lifetime is shorter than expected when passed by reference.

# decimalCount

# `PriceUtil::decimalCount`

Returns the number of decimal places used by a given ISO 4217 currency code. If the currency code is not found in the internal lookup table, a sensible default of **2** decimal places is returned.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Error Handling](#exceptions--error-handling)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`decimalCount` is a utility function in `PriceUtil` that looks up the number of fractional digits (decimal places) for a given ISO 4217 currency code (e.g., “USD” → 2, “JPY” → 0). Internally, it performs a binary search on a statically defined, sorted map (`currency_decimals_map`) of currency codes to decimal counts. If the requested currency is not found, the function returns a default of **2** decimal places.

---

## Function Signature

```cpp
int PriceUtil::decimalCount(QStringView currency);
```

---

## Parameters

| Name     | Type          | Description                                                                                  |
|:--------:|:--------------|:---------------------------------------------------------------------------------------------|
| currency | `QStringView` | A view wrapper around a string containing an ISO 4217 currency code (typically exactly 3 characters). |

---

## Return Value

| Type | Description                                                                                     |
|:----:|:------------------------------------------------------------------------------------------------|
| `int`| The number of decimal places defined for the given currency. <br>- Returns the mapped value if found.<br>- Returns **2** if the currency code is not present in the lookup table. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by this function.
- If `currency` is empty or does not match any entry in the internal map, the function falls back to a default return value of **2**.

---

## Examples

```cpp
#include <QStringView>
#include "PriceUtil.h"

int main()
{
    // Example 1: Standard currency (US Dollar → 2 decimals)
    int usdDecimals = PriceUtil::decimalCount(QStringView{"USD"});
    // usdDecimals == 2

    // Example 2: Zero-decimal currency (Japanese Yen → 0 decimals)
    int jpyDecimals = PriceUtil::decimalCount(QStringView{"JPY"});
    // jpyDecimals == 0

    // Example 3: Unknown / non-ISO code (fallback to default = 2)
    int xyzDecimals = PriceUtil::decimalCount(QStringView{"XYZ"});
    // xyzDecimals == 2

    return 0;
}
```

---

## Notes

- **Underlying Data Structure**  
  The function relies on a static array or vector `currency_decimals_map` that pairs 3‑character ISO 4217 codes (`m.isoCode`) with their corresponding decimal counts (`m.decimals`). This array **must** be sorted lexicographically by the ISO code to ensure correct behavior of `std::lower_bound`.

- **Binary Search**  
  A call to `std::lower_bound` provides an O(log N) lookup into `currency_decimals_map`, making `decimalCount` efficient even when the table grows.

- **String Comparison**  
  Comparisons are performed using `QLatin1StringView(m.isoCode, 3)` versus the input `QStringView currency`. This avoids costly Unicode conversions and enforces exactly 3‑character comparisons.

- **Default Fallback**  
  Per ISO 4217 conventions, many currencies use 2 decimal places. The default fallback of 2 is chosen to be sensible for most “unknown” or “future” currencies.

- **Qt Version Compatibility**  
  This implementation assumes availability of `QStringView` and `QLatin1StringView` (Qt 6 and later). If you are using an earlier Qt version, consider analogous classes such as `QString`, `QLatin1String`, or custom string‑view utilities.

---

*End of Documentation*

# decimalCount

# `PriceUtil::decimalCount(const QString &currency)`

## Overview
Retrieves the number of decimal places (the “minor unit” precision) for a given currency code.  
This overload accepts a `QString` and forwards the lookup to the `QStringView`‑based implementation. This is typically used to determine how many digits come after the decimal point when formatting or parsing monetary amounts in a specific currency (e.g., USD → 2, JPY → 0).

```cpp
// Forward-declaration style signature (usually in PriceUtil.h):
class PriceUtil {
public:
    static int decimalCount(const QString &currency);
    // ...
};
```

## Parameters

| Name      | Type         | Description                                                                 |
|:----------|:-------------|:----------------------------------------------------------------------------|
| `currency`| `const QString &` | A string containing the ISO 4217 currency code (e.g., `"USD"`, `"EUR"`, `"JPY"`). |

## Returns
| Type | Description                                                                                         |
|:-----|:----------------------------------------------------------------------------------------------------|
| `int`| The number of decimal digits for the specified currency.                                            |
|      | For example, returns `2` for `"USD"` (United States Dollar), `0` for `"JPY"` (Japanese Yen), etc.   |

## Exceptions / Errors
- **No exceptions thrown** in this overload.  
- Invalid or unrecognized currency codes are handled by the underlying `QStringView`‑based implementation. Typically, if the code is not found in the ISO 4217 table, a default or fallback decimal count (often 2) is returned.

## Examples

### Example 1: Common ISO 4217 Codes
```cpp
#include <QString>
#include "PriceUtil.h"

int main()
{
    QString usdCode = "USD";
    QString jpyCode = "JPY";

    int usdDecimals = PriceUtil::decimalCount(usdCode);  // returns 2
    int jpyDecimals = PriceUtil::decimalCount(jpyCode);  // returns 0

    qDebug() << "USD decimals:" << usdDecimals;  // Output: "USD decimals: 2"
    qDebug() << "JPY decimals:" << jpyDecimals;  // Output: "JPY decimals: 0"
}
```

### Example 2: Handling Unknown or Lower‑Case Codes
```cpp
#include <QString>
#include "PriceUtil.h"

int main()
{
    // Lower‑case code – implementation may perform case-insensitive lookup
    QString eurLower = "eur";
    int eurDecimals = PriceUtil::decimalCount(eurLower);  // likely returns 2

    // Unknown currency code – falls back to default (e.g., 2)
    QString fooCode = "FOO";
    int fooDecimals = PriceUtil::decimalCount(fooCode);   // e.g., returns 2 as a safe default

    qDebug() << "EUR decimals:" << eurDecimals;  // Output: "EUR decimals: 2"
    qDebug() << "FOO decimals (fallback):" << fooDecimals;
}
```

## Notes
- **Forwarding overload**: This method simply wraps the `QStringView` variant:
  ```cpp
  int PriceUtil::decimalCount(const QString &currency)
  {
      return PriceUtil::decimalCount(QStringView(currency));
  }
  ```
- All currency‑to‑precision mappings are ultimately maintained in the `QStringView` implementation (typically via an internal lookup table keyed on ISO 4217 codes).
- The lookup is generally **case-insensitive**, but it is best practice to supply uppercase ISO 4217 codes.
- If you already have a `QStringView` (or substring) of the currency code, prefer calling the `QStringView` overload directly to avoid constructing a temporary `QStringView` from `QString`.
- No thread‑safety issues arise from this call if the underlying table is read‑only once initialized.  
- The default fallback decimal count (when an unknown code is passed) is implementation-defined but normally set to **2** minor units. Adjust your code if you need a different fallback policy.