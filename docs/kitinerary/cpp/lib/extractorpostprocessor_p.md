# processPlace

# `processPlace`

## Overview
`processPlace` is a helper that finalizes a `Place` object after extraction by normalizing the name, refining the address, and ensuring the telephone number is normalized with full context. It orchestrates `StringUtil` cleanup for the place name, delegates to `processAddress` to normalize the associated postal address (taking the original phone and geo data into account), and finally runs the place’s telephone number through `processPhoneNumber` with the freshly normalized address so that the country inference has the best chance of succeeding.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `place` | `T` | A generic `Place` (templated) object that contains at least a name, address, telephone, and geo information. The function mutates and returns the provided instance after normalization. |

## Returns
**Type:** `T`  
**Description:** The same `Place` instance supplied as input, but with:
- the name whitespace-collapsed and cleaned (`StringUtil::clean`),
- the postal address normalized via `processAddress` (which may recover missing country information and re-parse address components),
- the telephone number normalized through `processPhoneNumber`, benefiting from the normalized address context.

## Exceptions / Errors
`processPlace` itself does not throw explicitly, but it may propagate exceptions originating from its callees:
- `processAddress` can surface errors from country lookups (`KCountry`), the address parser, or the phone number utilities it uses.
- `processPhoneNumber` may rely on `i18n::phonenumbers` internals when `HAVE_PHONENUMBER` is defined; any initialization failures there would bubble up accordingly.

In normal operation, failures are handled gracefully (e.g., country inference or phone parsing falls back to simpler representations), so documented exceptions are only expected in exceptional library initialization or misconfiguration scenarios.

## Examples

### Example 1: Normalizing a Place with Raw Name and Nested Address

```cpp
Place place;
// Suppose place has been filled from a third-party API:
place.setName("  Example Café  ");
place.setAddress(rawAddress);      // rawAddress has unnormalized fields
place.setTelephone("555-1234");
place.setGeo(rawGeo);              // some GeoCoordinates

ExtractorPostprocessorPrivate pp;
Place normalized = pp.processPlace(place);

// Results:
// - normalized.name() -> "Example Café"
// - normalized.address() -> output of processAddress(rawAddress, phone, geo)
// - normalized.telephone() -> normalized phone string
```

### Example 2: Ensuring Phone Normalization After Address Recovery

```cpp
Place place;
place.setName("Joe's Diner");
place.setAddress(rawAddress);       // maybe missing country, etc.
place.setTelephone("(020) 7946 0018");
place.setGeo(GeoCoordinates(51.510067, -0.134362)); // London

ExtractorPostprocessorPrivate pp;
Place cooked = pp.processPlace(place);

// processAddress may enrich the address with "GB" (from geo/phone) and
// processPhoneNumber then produces "+44 20 7946 0018" when HAVE_PHONENUMBER is enabled.
```

## Notes
- The function assumes `place` provides setters/getters such as `name()`, `address()`, `telephone()`, and `geo()`.
- Address normalization happens before telephone normalization so that `processPhoneNumber` receives a cleaned `PostalAddress`, improving country inference accuracy.
- Name cleanup relies on `StringUtil::clean`, which trims and collapses whitespace plus removes undesirable characters.
- The template allows reusing this logic with different `Place`-like types as long as they follow the expected interface.