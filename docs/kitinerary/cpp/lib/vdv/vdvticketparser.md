# VdvTicketParser

# VdvTicketParser

The `VdvTicketParser` class provides functionality to parse VDV‑compliant ticket data (e.g. German public‑transport tickets) from various input sources (strings, streams, files) into a unified `Ticket` data model. This documentation covers the default constructor for `VdvTicketParser`, its behavior, and how to use it in practice.

---

## Overview

`VdvTicketParser()` is the default constructor for the `VdvTicketParser` class. It initializes a new parser instance with the library’s standard parsing configuration. Internally, it performs no operations beyond setting up a trivial, ready‑to‑use parser object. All further configuration (e.g. setting custom validation rules or date/time formats) must be applied via the parser’s setter methods after construction.

```cpp
VdvTicketParser::VdvTicketParser() = default;
```

---

## Parameters

This constructor takes **no** parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

This constructor does **not** return a value. It constructs an instance of `VdvTicketParser`.

| Return Type | Description |
|:-----------:|-------------|
| —           | —           |

---

## Exceptions / Errors

The default constructor is guaranteed **not** to throw any exceptions. It is marked `noexcept` by virtue of being a trivial, compiler‑generated constructor.

---

## Examples

Below are two practical examples demonstrating how to construct and use `VdvTicketParser` in a C++ application. Although only the default constructor is documented here, subsequent examples assume the existence of member functions such as `parse()`.

---

### Example 1: Basic Instantiation

```cpp
#include "VdvTicketParser.h"

int main()
{
    // Create a parser with default settings
    VdvTicketParser parser;

    // (Further configuration via setter methods could follow here.)
    return 0;
}
```

---

### Example 2: Parsing a Raw Ticket String

```cpp
#include <iostream>
#include "VdvTicketParser.h"
#include "Ticket.h"             // Hypothetical data model
#include "VdvParseException.h"  // Hypothetical exception

int main()
{
    // Step 1: Instantiate the parser
    VdvTicketParser parser;

    // (Optional) Customize parser settings, e.g. date format, time zone, etc.
    // parser.setDateFormat("dd.MM.yyyy");
    // parser.setTimeZone("Europe/Berlin");

    // Step 2: Obtain raw ticket data (e.g. from NFC reader or HTTP response)
    std::string rawTicketData = R"(VDV-TICKET example payload...)";

    try
    {
        // Step 3: Parse into the unified Ticket model
        Ticket ticket = parser.parse(rawTicketData);

        // Step 4: Work with the parsed ticket
        std::cout << "Ticket ID: "           << ticket.id            << "\n"
                  << "Passenger Name: "       << ticket.passengerName << "\n"
                  << "Valid From: "           << ticket.validFrom     << "\n"
                  << "Valid Until: "          << ticket.validUntil    << "\n";
    }
    catch (const VdvParseException& ex)
    {
        std::cerr << "Failed to parse VDV ticket: " << ex.what() << std::endl;
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

## Notes

- **Trivial Initialization**: By using `= default;`, this constructor is synthesized by the compiler, ensuring minimal overhead and trivial initialization semantics (i.e., it is `noexcept` and trivially copyable/movable).
- **No Side‑Effects**: Construction does not open files, allocate external resources, or modify global state.
- **Further Configuration**: Any non‑default parsing behavior (strict validation, custom field mappings, date/time formats, logging hooks) must be applied via dedicated setter methods *after* instantiation.
- **Thread Safety**: A freshly constructed parser instance is safe to use in a single thread. For concurrent parsing, create one instance per thread or synchronize access externally.
- **Lifetime**: The parser does not own the input data; callers must ensure that any buffers or streams remain valid for the duration of the parsing call.

---

*Document generated on* `YYYY-MM-DD` *by expert software engineer.*

# parse

# `VdvTicketParser::parse`

---

## Overview

The `parse` method of `VdvTicketParser` takes a raw VDV ticket (in BER‑encoded binary form), verifies its digital signature chain, extracts and validates the embedded CV (Card Verifier) certificate against a trusted CA certificate, and finally recovers the original ticket payload. On success, it populates the parser’s internal `VdvTicket` object (`m_ticket`) for downstream use.

This operation proceeds in four high‑level steps:

1. **Extract and validate the signature elements**  
2. **Locate and validate the CV certificate**  
3. **Resolve the CA reference and retrieve the CA certificate**  
4. **Decode the ticket payload with RSA (ISO/9796‐2) recovery**  

If any step fails, detailed debug/warning messages are emitted (via Qt’s logging macros) and the method returns `false`.

---

## Syntax

```cpp
bool VdvTicketParser::parse(const QByteArray &data);
```

---

## Parameters

| Name   | Type                   | Description                                                                                   |
|--------|------------------------|-----------------------------------------------------------------------------------------------|
| `data` | `const QByteArray &`   | Raw VDV ticket bytes (BER‑encoded sequence containing signature, CV certificate, CA reference, and payload). |

---

## Return Value

| Type   | Description                                                                                               |
|--------|-----------------------------------------------------------------------------------------------------------|
| `bool` | `true` if the ticket was parsed, validated, and the internal `VdvTicket` was successfully constructed;   <br>`false` on any failure in parsing, validation, or cryptographic decoding. |

---

## Error Handling

This method does **not** throw C++ exceptions. Instead, any error or unexpected format is logged and the function immediately returns `false`. The following failure modes are detected and logged:

| Failure Mode                                           | Logged Message (Qt)                                        |
|--------------------------------------------------------|-------------------------------------------------------------|
| Invalid or missing signature element                   | `Invalid VDV ticket signature.`                             |
| Invalid or missing signature remainder element         | `Invalid VDV signature remainder.`                          |
| CV certificate malformed or not parseable               | `Invalid CV signature: …`                                   |
| Missing or invalid CA Reference block                  | `Invalid CA Reference.` or `Cannot obtain CA Reference.`    |
| No matching CA certificate found in the PKI repository  | `Could not find CA certificate …`                           |
| CV certificate fails to verify or decrypt               | `Failed to decode CV certificate.`                          |

After a logged failure, `parse()` immediately returns `false`.

---

## Examples

### Example 1: Basic Parsing and Ticket Retrieval

```cpp
#include <QByteArray>
#include <QFile>
#include <QDebug>
#include "vdvticketparser.h"

int main()
{
    // 1. Load raw VDV ticket from file
    QFile file("raw_ticket.ber");
    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open ticket file.";
        return -1;
    }
    QByteArray rawData = file.readAll();
    file.close();

    // 2. Parse the ticket
    VdvTicketParser parser;
    if (!parser.parse(rawData)) {
        qWarning() << "VDV ticket parsing failed!";
        return -1;
    }

    // 3. Retrieve the decoded ticket object
    VdvTicket ticket = parser.ticket();
    qDebug() << "Ticket successfully parsed:";
    qDebug() << "  ID:" << ticket.id();
    qDebug() << "  Valid until:" << ticket.validUntil();

    return 0;
}
```

### Example 2: Integrating into a Transport System

```cpp
#include <QCoreApplication>
#include "vdvticketparser.h"
#include "vdvticket.h"

bool processIncomingTicket(const QByteArray &incomingBer)
{
    VdvTicketParser parser;
    if (!parser.parse(incomingBer)) {
        qWarning() << "[TicketService] Ticket verification failed.";
        return false;
    }

    VdvTicket ticket = parser.ticket();
    // Example: check passenger entitlement
    if (!ticket.isEntitled("ZoneA")) {
        qWarning() << "[TicketService] Passenger not entitled for ZoneA travel.";
        return false;
    }

    qInfo() << "[TicketService] Ticket valid. Processing boarding for passenger"
            << ticket.passengerName();
    return true;
}

// In your application entry point:
int main(int argc, char *argv[])
{
    QCoreApplication a(argc, argv);
    QByteArray receivedBer = /* receive from network or NFC */;
    processIncomingTicket(receivedBer);
    return a.exec();
}
```

---

## Notes

- **BER Structure Awareness**  
  The parser uses `BER::TypedElement<TagSignature>` and `TagSignatureRemainder` to decode the first two BER segments (the signature and its remainder), then advances by their sizes to locate the CV certificate and CA reference tags.

- **Lazy CA‐Key Handling**  
  `VdvCertificate` may initially be invalid or require only a CA public key to complete parsing (`needsCaKey()`). We detect both conditions before fetching the CA certificate from `VdvPkiRepository`.

- **Cryptographic Steps**  
  Once a valid CA certificate is obtained, the CV certificate’s public key parameters (modulus & exponent) are extracted and fed into an `Iso9796_2Decoder`. This recovers the original signed message (the ticket payload) in conformance with ISO/9796‑2.

- **Logging**  
  All diagnostic messages use Qt’s categorized logging (`qCDebug(Log)`, `qCWarning(Log)`). Integrate your logging configuration to capture these debug/warning outputs.

- **Thread Safety**  
  Separate `VdvTicketParser` instances may be used in different threads, but care must be taken if the underlying `VdvPkiRepository` or Qt cryptographic backends are not inherently thread‑safe.

- **Performance**  
  Parsing and cryptographic operations can be relatively expensive. Cache CA certificates in `VdvPkiRepository` and avoid reparsing the same ticket data multiple times.

---

*End of `VdvTicketParser::parse` documentation.*

# maybeVdvTicket

# `maybeVdvTicket`

Determine whether a raw byte buffer potentially contains a valid VDV ticket signature and marker.

---

## Overview

The `maybeVdvTicket` method performs a quick, non‑cryptographic check to determine if a given byte buffer (`QByteArray`) could be a valid VDV (Verband Deutscher Verkehrsunternehmen) ticket. It verifies:

1. That the buffer is at least 352 bytes in length.
2. That the buffer begins with a valid BER‑encoded signature element.
3. That, immediately after the signature element, a remainder BER element is valid.
4. That the last five bytes of the remainder contain the ASCII marker `"VDV"`.

This function is intended as a fast pre‑filter before attempting more expensive or strict ASN.1/BER parsing and cryptographic validation of VDV tickets.

---

## Declaration

```cpp
bool VdvTicketParser::maybeVdvTicket(const QByteArray& data);
```

---

## Parameters

| Name | Type               | Description                                                                                         |
| ---- | ------------------ | --------------------------------------------------------------------------------------------------- |
| `data` | `const QByteArray&` | Raw input buffer containing the purported ticket data (ASN.1 BER‑encoded signature plus payload).   |

---

## Returns

| Return Type | Description                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| `bool`      | `true` if `data` passes the minimal VDV signature and marker checks; `false` otherwise (size or format). |

---

## Exceptions / Errors

- This method does **not** itself throw exceptions, but the underlying BER parsing utilities (`BER::TypedElement`) may throw on malformed input or memory errors.
- If you are using a build configuration where `BER::TypedElement` constructors throw on error, consider catching `std::exception`, `std::runtime_error`, or the specific BER‑related exception types as appropriate.

---

## Examples

The following examples illustrate how to call `maybeVdvTicket()` in typical scenarios.

### Example 1: Rejecting Too‑Short Buffers

```cpp
#include <QByteArray>
#include "VdvTicketParser.h"

int main() {
    VdvTicketParser parser;
    // A buffer shorter than 352 bytes can never be a valid VDV ticket.
    QByteArray tooShortData(100, '\x00');
    bool result = parser.maybeVdvTicket(tooShortData);
    // result == false
    return (result ? 0 : 1);
}
```

### Example 2: Checking a BER‑Encoded Buffer for VDV Marker

```cpp
#include <QByteArray>
#include "VdvTicketParser.h"

int main() {
    VdvTicketParser parser;

    // Simulate a BER-encoded signature + remainder
    QByteArray berBuffer;
    berBuffer.reserve(360);
    // 1) Append fake BER signature header (TagSignature) + content
    berBuffer.append("\x30\x82\x01\x40" /* TLV tag + length (352 bytes) */);
    berBuffer.append(QByteArray(348, '\xAA')); // placeholder signature content

    // 2) Append remainder header (TagSignatureRemainder) + content
    berBuffer.append("\x30\x05" /* TLV tag + length (5 bytes) */);
    berBuffer.append("xxVDV"); // last 3 bytes are "VDV"

    bool maybeTicket = parser.maybeVdvTicket(berBuffer);
    if (maybeTicket) {
        // Proceed with full BER/ASN.1 parsing & cryptographic validation...
    } else {
        // Quickly reject.
    }

    return maybeTicket ? 0 : 1;
}
```

### Example 3: Integrating into a Ticket‑Processing Pipeline

```cpp
#include <QFile>
#include "VdvTicketParser.h"

void processTicketFile(const QString& filePath) {
    VdvTicketParser parser;
    QFile file(filePath);

    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Cannot open file:" << filePath;
        return;
    }

    QByteArray rawData = file.readAll();
    if (!parser.maybeVdvTicket(rawData)) {
        qWarning() << "File does not appear to be a VDV ticket.";
        return;
    }

    // At this point, rawData has passed the quick VDV signature check.
    // You can call parser.parseTicket(rawData) or other deeper validation logic.
    // ...
}
```

---

## Notes

- **Performance**: This is a **fast** pre‑filter designed to reject obviously invalid buffers before investing in full BER/ASN.1 parsing and cryptographic signature verification.
- **Size Threshold**: The magic number `352` bytes corresponds to the minimum size of a VDV ticket signature block plus the marker. Buffers shorter than this are immediately rejected.
- **BER Parsing**: Relies on `BER::TypedElement<TagSignature>` and `BER::TypedElement<TagSignatureRemainder>`. These template-based helpers validate TLV (Tag‑Length‑Value) structure without interpreting the inner contents.
- **Marker Location**: The `"VDV"` ASCII marker is expected to be the last 3 bytes of the remainder content (offset `contentSize() - 5`).
- **Safety**: No dynamic memory allocation is performed by this function itself. However, the underlying BER parser may allocate internally.
- **Thread Safety**: The function is stateless; multiple threads may safely call `maybeVdvTicket()` on the same `VdvTicketParser` instance if the BER utilities are thread‑safe.

---

*End of Documentation*

# ticket

```markdown
# VdvTicketParser::ticket() const

Retrieves the parsed `VdvTicket` object stored internally in the parser.

---

## Overview

The `ticket()` method provides read‐only access to the internally stored `VdvTicket` instance that the parser has produced. It does **not** re‑parse or modify the object; it simply returns the current state of the ticket.

---

## Signature

```cpp
VdvTicket VdvTicketParser::ticket() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type | Description |
|-----------|------|-------------|
| —         | —    | This method does not accept any arguments. |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `VdvTicket` | A copy of the parsed ticket object (`m_ticket`). Contains all the fields extracted by the parser. |

---

## Exceptions / Error Handling

This method itself does **not** throw any exceptions. However, be aware of the following conditions:

- If you call `ticket()` **before** calling a parsing method (e.g., `parse()`), you will receive the default‐constructed `VdvTicket` instance, which may be in an invalid or empty state.
- Any error handling related to parsing (e.g., syntax errors, validation failures) must be performed via the parser’s parsing API, **not** via `ticket()`.

---

## Examples

### Example 1: Basic Parsing and Retrieval

```cpp
#include "VdvTicketParser.h"

int main() {
    // Raw data to parse (could be JSON, XML, binary, etc.)
    std::string rawData = /* ... */;

    // Create a parser and parse the raw data
    VdvTicketParser parser;
    if (!parser.parse(rawData)) {
        std::cerr << "Failed to parse ticket data.\n";
        return EXIT_FAILURE;
    }

    // Retrieve the parsed VdvTicket
    VdvTicket myTicket = parser.ticket();
    std::cout << "Ticket ID: " << myTicket.id() << "\n";
    // ... further processing ...

    return EXIT_SUCCESS;
}
```

### Example 2: Using a Const Reference to Avoid an Extra Copy

```cpp
#include "VdvTicketParser.h"

// Function that takes a ticket by const-ref for read-only operations
void logTicketDetails(const VdvTicket& ticket);

void processAndLog(const std::string& data) {
    VdvTicketParser parser;
    if (parser.parse(data)) {
        // Call ticket() on a const-qualified parser to emphasize read-only access
        const VdvTicketParser& constParser = parser;
        const VdvTicket& ticketRef = constParser.ticket();
        logTicketDetails(ticketRef);
    }
    else {
        std::cerr << "Parsing error: invalid ticket format.\n";
    }
}
```

---

## Notes

- **Copy Semantics**: The method returns `VdvTicket` by **value**. Ensure that the `VdvTicket` class implements efficient copy/move constructors if the object is large.
- **Const-Correctness**: Because `ticket()` is marked `const`, it can be safely called on const‐qualified parser instances.
- **Thread Safety**: 
  - Calling `ticket()` concurrently on **the same** parser instance is safe as long as no other thread is modifying the parser (i.e., no concurrent calls to parsing or assignment).
  - Concurrent access to **different** parser instances is always safe.
- **Default State**: Until you invoke a parsing operation, `m_ticket` remains its default‐constructed state. Always check your parser’s return status (e.g., from `parse()`) before using the ticket contents.
- **Implementation Detail**: This is a simple inline accessor that returns the private member `m_ticket`. Any logic related to populating or validating the ticket resides elsewhere (in parsing methods).

---
```