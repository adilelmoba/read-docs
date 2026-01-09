# isApplicableForPrice

## `isApplicableForPrice`

### Overview
`isApplicableForPrice` is a static helper method that determines whether the given JSON-LD (`QVariant`) object is a suitable candidate for price extraction or enrichment. It uses utility predicates and schema-specific rules to skip objects that either already carry pricing information or are known to be irrelevant or misleading for generic price handling, such as confirmed reservation types with boarding passes, rental car reservations, or entries marked explicitly for custom extraction.

### Parameters
| Name | Type | Description |
|------|------|-------------|
| `res` | `const QVariant &` | A JSON-LD blob representing an entity or resource. The method inspects schema.org derived properties (via `JsonLd` helpers) along with shared pricing utilities to decide if pricing can be applied or inferred on this entity. |

### Returns
| Type | Description |
|------|-------------|
| `bool` | Returns `true` if the provided resource is eligible for price handling (no existing price, no skip markers, and no excluded reservation types). Returns `false` if the resource already has a price, is marked to skip generic extraction, represents an unconfirmed/cancelled reservation, is a flight boarding pass, or is a rental car reservation. |

### Exceptions/Errors
- The function does not throw exceptions; it relies on safe Qt and utility methods which internally handle invalid data gracefully. All checks are guarded, so invalid types simply result in a `false` return value rather than errors.

### Examples

```cpp
QVariant hotelReservation = JsonLdDocument::parse("{ \"@type\": \"Reservation\", \"reservationStatus\": \"ReservationConfirmed\" }");
// Assume hotelReservation does not yet have price info
if (isApplicableForPrice(hotelReservation)) {
    // Proceed to enrich resource with price data
}
```

```cpp
QVariant flightBoardingPass = JsonLdDocument::parse(R"({
    "@type": "FlightReservation",
    "reservedTicket": {
        "@type": "Ticket",
        "ticketToken": "ABC123"
    }
})");
if (!isApplicableForPrice(flightBoardingPass)) {
    // Skip price extraction since boarding pass already contains token
}
```

### Notes
- The method first consults `PriceUtil::canHavePrice` and `PriceUtil::hasPrice` to ensure no existing price is present and pricing is even applicable.
- A check on `priceCurrency` allows extractor scripts to opt out of generic handling by populating currency with an empty string (`""`) while keeping the property non-null.
- Reservation types are explicitly filtered:
  - Only confirmed reservations (`ReservationConfirmed`) are considered; other statuses (e.g., cancellations) return `false`.
  - Flight reservations with a non-empty ticket token are treated as boarding passes and are skipped to avoid redundant extraction.
  - Rental car reservations are excluded due to historically unreliable or scammy insurance content.
- These safeguards ensure price enrichment runs only on relevant, non-duplicative resources.

# postExtract

# `postExtract`

## Overview
`postExtract` is a helper method used after initial extraction to enrich or validate price information for JSON-LD nodes. It ensures that a single, unambiguous currency value extracted from the raw text is applied to all relevant reservation-like entries within the node’s result set that are eligible for price augmentation. The method guards against ambiguous multi-price situations, duplicate currency contexts, and ensures no conflicting pricing already exists before updating the data.

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `text` | `const QString &` | The raw textual content (typically of a reservation confirmation) from which prices are extracted. |
| `node` | `ExtractorDocumentNode &` | The document node that contains a JSON-LD result set. This node is inspected and potentially updated with the inferred price value. |

## Returns
| Type | Description |
|------|-------------|
| `void` | No direct return value. The method may mutate `node` by applying a consistent price to applicable entries based on the extracted data. If the conditions for enrichment are not met, the node remains unchanged. |

## Exceptions/Errors
- The method does not throw exceptions. All operations (text extraction, currency parsing, result access) are performed through utility classes that safely handle edge cases. Invalid or incomplete data results in early returns without side effects.

## Examples

```cpp
// Suppose `node` contains multiple reservation entries without price info,
// and `text` includes a single confirmed price in USD.
extractor.postExtract(text, node);
// After this call, the applicable reservation entry in node now has price USD filled in.
```

```cpp
// Example where extraction is skipped because multiple currencies or prices are found.
QString text = "Reservation: €50 per night, also $60 for upgrades.";
ExtractorDocumentNode node = ...; // contains EligibleResource
extractor.postExtract(text, node);
// No changes occur because `PriceFinder::findAll` detected conflicting/multiple currencies.
```

## Notes
- Early exits prevent overwriting existing results: if the node has no result, contains multiple currencies, or the JSON-LD entries are not eligible (`isApplicableForPrice`), the method returns without changes.
- Ambiguity handling: when there are multiple resource entries and multiple price values, the method opts out to avoid misattributing a single price.
- The method relies on `PriceFinder` to locate all prices, ensure a single currency context, and select the highest value as the most likely total.
- Only entries that pass `isApplicableForPrice` (i.e., do not already contain price information and are deemed safe for generic enrichment) are updated via `PriceUtil::setPrice`.
- After applying the determined price, the updated result set is moved back into the node to commit the enrichment (`node.setResult(std::move(results));`).