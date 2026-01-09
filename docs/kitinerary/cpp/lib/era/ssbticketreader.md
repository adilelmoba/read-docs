# isBase64Char

# `isBase64Char`

A small utility function to determine whether a given character is a valid Base64 character (including the padding character).

---

## Overview

The `isBase64Char` function checks if a single `char` value belongs to the Base64 alphabet. Specifically, it returns `true` for:

- Uppercase letters `A–Z`
- Lowercase letters `a–z`
- Digits `0–9`
- The standard Base64 symbols `+` and `/`
- The padding character `=`

This function can be used when validating or parsing Base64‐encoded data.

---

## Function Signature

```cpp
[[nodiscard]] static bool isBase64Char(char c);
```

---

## Parameters

| Name | Type | Description |
|:----:|:----:|:------------|
| `c`  | `char` | The character to test against the Base64 alphabet. |

---

## Return Value

| Type   | Description |
|:------:|:------------|
| `bool` | Returns `true` if `c` is a valid Base64 character (`A–Z`, `a–z`, `0–9`, `+`, `/`, `=`); otherwise, returns `false`. |

---

## Exceptions / Errors

This function does **not** throw any exceptions. It performs a simple range check on the input character.

---

## Examples

### Example 1: Validating a Base64 String

```cpp
#include <iostream>
#include <string>

// Assume isBase64Char is in the current scope

bool isValidBase64(const std::string& input) {
    for (char c : input) {
        if (!isBase64Char(c)) {
            return false;
        }
    }
    return true;
}

int main() {
    std::string s1 = "U29mdHdhcmU=";  // "Software" in Base64
    std::string s2 = "Hello_World!";  // contains invalid Base64 chars '_' and '!'

    std::cout << std::boolalpha;
    std::cout << "s1 is valid Base64: " << isValidBase64(s1) << "\n";  // true
    std::cout << "s2 is valid Base64: " << isValidBase64(s2) << "\n";  // false

    return 0;
}
```

### Example 2: Filtering Out Non‐Base64 Characters

```cpp
#include <iostream>
#include <string>
#include <algorithm>

// Assume isBase64Char is in the current scope

std::string filterBase64Chars(const std::string& input) {
    std::string output;
    output.reserve(input.size());
    for (char c : input) {
        if (isBase64Char(c)) {
            output += c;
        }
    }
    return output;
}

int main() {
    std::string noisy = "SGVsbG8gV29ybGQh==***";
    std::string clean = filterBase64Chars(noisy);

    std::cout << "Noisy input: " << noisy << "\n";
    std::cout << "Filtered Base64: " << clean << "\n";  // SGVsbG8gV29ybGQh==
    return 0;
}
```

---

## Implementation

```cpp
[[nodiscard]] static bool isBase64Char(char c)
{
    return (c >= '0' && c <= '9')   // digits
        || (c >= 'A' && c <= 'Z')   // uppercase letters
        || (c >= 'a' && c <= 'z')   // lowercase letters
        || c == '+'                // plus sign
        || c == '/'                // slash
        || c == '=';               // padding character
}
```

---

## Notes

1. **Performance**  
   - The function performs a fixed number of comparisons (constant time, O(1)).  
   - It is ideal for tight loops or streaming parsers where you need to validate or filter Base64 data.

2. **ASCII‐Only**  
   - This implementation assumes the standard 7‑bit ASCII character set.  
   - For signed‐char platforms, characters above 127 will compare as negative (and thus fail), which is safe here since Base64 never uses such values.

3. **Padding Character**  
   - The `=` character is included to allow detection of Base64 padding at the end of an encoded string.
   - If you wish to strictly validate a Base64 *payload* (without padding), you may omit the `c == '='` check.

4. **Extensibility**  
   - If you need URL‐safe Base64 (i.e., `-` and `_` instead of `+` and `/`), you can extend or modify this function accordingly.

---

*End of documentation.*

# maybeBase64

# `maybeBase64`

A utility function to quickly check whether a given byte‐sequence consists entirely of characters valid in Base64 encoding.

---

## Overview

`maybeBase64` inspects each byte in the provided `QByteArrayView` and returns `true` if—and only if—every character is a valid Base64 character. It does **not** attempt to decode the data or validate padding rules beyond character membership. Internally, it uses `std::all_of` together with an `isBase64Char` predicate.

```cpp
[[nodiscard]] static bool maybeBase64(QByteArrayView data)
{
    return std::all_of(data.begin(), data.end(), isBase64Char);
}
```

---

## Parameters

| Name   | Type             | Description                                                                    |
|:-------|:-----------------|:-------------------------------------------------------------------------------|
| `data` | `QByteArrayView` | A non‑owning view over the byte sequence to test. Typically this is an ASCII‑based buffer (e.g., a `QByteArray`, ` QByteArrayView`, or raw data). |

---

## Returns

| Type    | Description                                                                                           |
|:--------|:------------------------------------------------------------------------------------------------------|
| `bool`  | `true` if **every** byte in `data` is one of the 64 Base64 alphabet characters (including padding `=`), otherwise `false`. |

---

## Exceptions / Errors

This function is `noexcept` in practice—there are no thrown exceptions or error codes.  
- **Error Conditions**: None.  
- **Edge Cases**:  
  - An **empty** `QByteArrayView` returns `true`, as "all of zero elements satisfy the predicate" by definition of `std::all_of`.

---

## Examples

### Example 1: Checking a Valid Base64 String
```cpp
#include <QByteArray>
#include <QtGlobal>   // for qDebug()

void exampleValid() {
    QByteArray input = "SGVsbG8gV29ybGQh"; // "Hello World!"
    bool ok = maybeBase64(input);
    qDebug() << "Is valid Base64?" << ok; 
    // Expected output: Is valid Base64? true
}
```

### Example 2: Rejecting an Invalid String
```cpp
#include <QByteArrayView>
#include <QtGlobal>   // for qDebug()

void exampleInvalid() {
    // Note: '!' is not part of Base64 alphabet
    QByteArrayView inputView = "!NV@l1d*Data";
    bool ok = maybeBase64(inputView);
    qDebug() << "Is valid Base64?" << ok;
    // Expected output: Is valid Base64? false
}
```

### Example 3: Empty Input
```cpp
#include <QByteArrayView>
#include <QtGlobal>   // for qDebug()

void exampleEmpty() {
    QByteArrayView emptyView;
    bool ok = maybeBase64(emptyView);
    qDebug() << "Empty input valid Base64?" << ok;
    // Expected output: Empty input valid Base64? true
}
```

---

## Notes

- **`[[nodiscard]]` Attribute**  
  The function is marked `[[nodiscard]]` to encourage callers not to ignore the boolean result.  
- **Character Predicate**  
  The helper `isBase64Char(char c)` (not shown here) should typically allow:
  - Uppercase letters `A–Z`
  - Lowercase letters `a–z`
  - Digits `0–9`
  - Symbols `+` and `/`
  - Padding character `=`
- **Padding and Length Checks**  
  This function does *not* enforce proper padding placement or check for correct length (multiples of 4). It only tests character membership. Use a full Base64 decoder/validator if you need complete format compliance.
- **Performance**  
  Because it uses `std::all_of`, the check runs in O(N) time, where N is the number of bytes in `data`. There is no additional memory allocation.

---

*End of `maybeBase64` documentation.*

# maybeSSB

# SSBTicketReader::maybeSSB

```cpp
bool SSBTicketReader::maybeSSB(const QByteArray &data)
{
    if (SSBv1Ticket::maybeSSB(data) ||
        SSBv2Ticket::maybeSSB(data) ||
        SSBv3Ticket::maybeSSB(data)) {
        return true;
    }

    // base64‐encoded tickets are sometimes found in the wild,
    // even though the spec doesn’t mandate it
    if (data.size() > 168 || !maybeBase64(data)) { // 4/3 * largest SSB ticket size
        return false;
    }

    const auto decoded = QByteArray::fromBase64(data);
    return SSBv1Ticket::maybeSSB(decoded) ||
           SSBv2Ticket::maybeSSB(decoded) ||
           SSBv3Ticket::maybeSSB(decoded);
}
```

---

## Overview

`maybeSSB` inspects an arbitrary byte buffer to determine whether it **might** represent a valid SSB (Secure Static Binding) ticket in **v1**, **v2**, or **v3** format. It first attempts a raw‐data check against all supported versions. If that fails and the input is short enough (≤168 bytes) _and_ consists entirely of Base64 characters, it will perform a Base64‐decode and retry the version checks on the decoded payload.

This function is a **quick‐check**—it does **not** fully validate cryptographic signatures or ticket contents. Instead, it reports whether the buffer “looks like” an SSB ticket of any supported version.

---

## Parameters

| Name   | Type                  | Description                                                                                   |
|:-------|:----------------------|:----------------------------------------------------------------------------------------------|
| `data` | `const QByteArray &`  | The raw or Base64‐encoded byte sequence to test. Typically this comes from disk, network, or user input. |

---

## Returns

| Return Type | Description                                                                                                                                      |
|:------------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `bool`      | `true` if **either**:<br>• The input buffer (`data`) appears to match SSBv1, SSBv2, or SSBv3 ticket format (raw), **or**<br>• The input is ≤168 bytes, consists only of Base64 characters, decodes successfully, and the decoded payload matches one of the supported SSB versions.<br><br>Otherwise, returns `false`. |

---

## Errors / Exceptions

- This function never throws C++ exceptions.
- All error conditions (e.g., too large input, invalid Base64 character, failed version checks) simply lead to a `false` result.
- **Edge Cases**:
  - If `data` is empty, the initial version checks (`SSBv*Ticket::maybeSSB`) and Base64 check will both fail → returns `false`.
  - If `data.size() > 168`, the Base64 path is skipped, and the function returns `false` immediately (unless raw‐data checks already succeeded).

---

## Examples

### Example 1: Valid Raw SSB Ticket

```cpp
#include <QByteArray>
#include <QtDebug>

// Assume generateRawV2Ticket() returns a QByteArray containing a valid SSBv2 ticket in raw form.
QByteArray rawTicket = generateRawV2Ticket();

if (SSBTicketReader::maybeSSB(rawTicket)) {
    qDebug() << "Input looks like a valid raw SSB ticket (v1/v2/v3).";
    // Proceed to full parsing & validation...
} else {
    qDebug() << "Not an SSB ticket (raw).";
}
```

### Example 2: Valid Base64‑Encoded SSB Ticket

```cpp
#include <QByteArray>
#include <QtDebug>

// Suppose someone stored the SSB ticket as Base64 text.
QString b64String = loadTicketFromConfigFile(); 
QByteArray b64Data = b64String.toUtf8();

if (SSBTicketReader::maybeSSB(b64Data)) {
    qDebug() << "Input looks like a Base64‑encoded SSB ticket (v1/v2/v3).";
    // Decode & fully validate...
} else {
    qDebug() << "Not an SSB ticket (Base64 path).";
}
```

### Example 3: Clearly Invalid Data

```cpp
#include <QByteArray>
#include <QtDebug>

QByteArray junk = "This is definitely not an SSB ticket.";
bool ok = SSBTicketReader::maybeSSB(junk);
qDebug() << "Detected SSB ticket?" << ok;  // expected output: false
```

---

## Notes

1. **Version Delegation**  
   Detection is delegated to `SSBv1Ticket::maybeSSB()`, `SSBv2Ticket::maybeSSB()`, and `SSBv3Ticket::maybeSSB()`. Each of those functions checks for version‑specific headers/magic values.

2. **Base64 Fallback**  
   - Only triggers when `data.size() ≤ 168` (i.e. `4/3 * max_raw_ticket_size`) **and** `maybeBase64(data)` returns `true`.  
   - Uses `QByteArray::fromBase64()` to decode; invalid padding or non‑Base64 characters cause the function to bail out early.

3. **Performance Characteristics**  
   - **Raw Check**: O(N) per version check, where N is `data.size()`.  
   - **Base64 Path**: Additional O(N) scan for valid Base64 characters (`maybeBase64`) plus O(N) decode cost.  
   - In the common case, only the raw checks execute.

4. **Limitations**  
   - This is a lightweight “does it _look_ like” check. It does **not** verify digital signatures, expiry timestamps, or any internal ticket integrity. For production use, follow up with a full parsing & cryptographic validation routine once `maybeSSB` returns `true`.

5. **Related Utilities**  
   - **`maybeBase64(QByteArrayView)`**: Quickly verifies that all bytes in the input are legal Base64 characters.  
   - **`QByteArray::fromBase64()`**: Performs full Base64 decoding (including padding handling).

---

*End of `SSBTicketReader::maybeSSB` documentation.*

# readInternal

```markdown
# `readInternal`

## Overview
`readInternal` is a low-level factory-like helper that interprets raw Nintendo SSB (Super Smash Bros.) ticket data, determines its version, optionally forces a specific version, and instantiates the corresponding versioned ticket wrapper (`SSBv1Ticket`, `SSBv2Ticket`, or `SSBv3Ticket`). It validates the deserialized ticket before returning it, providing an abstraction over the version-specific constructors while centralizing validation logic.

## Parameters

| Name             | Type        | Description |
|------------------|-------------|-------------|
| `ticketData`     | `QByteArray`| Raw ticket payload. The function inspects and, if necessary, mutates the first byte in order to ensure the encoded version matches the requested override. |
| `versionOverride`| `int`       | If greater than zero, this signals that the caller explicitly wants to interpret the ticket data as a specific version. The function updates the high nibble of the first byte to reflect `versionOverride` before instantiating the ticket. If `versionOverride` is zero or matches the detected version, no modification occurs. |

## Returns
`QVariant`

Returns a `QVariant` containing a valid `SSBv1Ticket`, `SSBv2Ticket`, or `SSBv3Ticket` instance when the data matches one of the supported versions and the constructed ticket reports itself as valid. If the version is unsupported or the ticket validation fails, an empty `QVariant` is returned.

## Exceptions / Errors
- No C++ exceptions are thrown directly by `readInternal`, but the caller should handle the case where the returned `QVariant` is empty, which indicates either:
  - The version extracted from `ticketData` (or forced via `versionOverride`) is not 1, 2, or 3.
  - The underlying `SSBv*Ticket` object determined that the provided data is invalid (e.g., format corruption, checksum mismatch).

## Examples

```cpp
QByteArray rawTicket = loadTicketFromDisk(path);
QVariant ticketVariant = readInternal(rawTicket, 0);
if (ticketVariant.isValid()) {
    auto ticket = ticketVariant.value<SSBv3Ticket>();
    // Work with the ticket (e.g., inspect entitlement data)
} else {
    qWarning() << "Ticket is invalid or unsupported";
}
```

```cpp
QByteArray rawTicket = fetchNetworkTicket();
int desiredVersion = 2;
QVariant ticketVariant = readInternal(rawTicket, desiredVersion);
if (ticketVariant.canConvert<SSBv2Ticket>()) {
    SSBv2Ticket ticket = ticketVariant.value<SSBv2Ticket>();
    processVersion2Ticket(ticket);
} else {
    qWarning() << "Failed to parse ticket as version" << desiredVersion;
}
```

## Notes
- The version nibble resides in the high four bits of `ticketData[0]`; the function respects this when auto-detecting the version and optionally overrides it by writing the desired version back into that nibble.
- Because the ticket constructors (`SSBv1Ticket`, `SSBv2Ticket`, `SSBv3Ticket`) are expected to validate their input, `readInternal` simply re-wraps the outcome: it returns a `QVariant` only when `ticket.isValid()` returns `true`.
- Any callers expecting a specific ticket type should use `QVariant::canConvert`/`QVariant::value` to safely extract the ticket or handle the empty variant scenario.
- Only versions 1–3 are supported. Tickets with higher versions or malformed high nibble values silently result in an empty return value rather than throwing errors.
- The function is marked `[[nodiscard]]` to remind callers that ignoring the return value discards useful validation information.

# ticket

# `ticket`

```cpp
SSBv1Ticket ticket(const std::vector<uint8_t>& ticketData);
```

---

## Overview

The `ticket` function constructs and initializes an `SSBv1Ticket` object by parsing raw binary ticket data (version 1).  
An SSBv1 ticket typically contains metadata (e.g. title ID, rights ID), cryptographic signatures, and access flags used in secure software distribution. This function performs structural validation, extracts all relevant fields, and prepares the ticket object for further inspection or signature verification.

---

## Parameters

| Name         | Type                              | Description                                                                                     |
|:-------------|:----------------------------------|:------------------------------------------------------------------------------------------------|
| `ticketData` | `const std::vector<uint8_t>&`     | A contiguous buffer containing the full binary representation of an SSBv1 ticket. This buffer **must** be exactly the expected ticket size (usually `0xA00` bytes for SSBv1). |

---

## Returns

| Type           | Description                                                                                   |
|:---------------|:----------------------------------------------------------------------------------------------|
| `SSBv1Ticket`  | A fully initialized `SSBv1Ticket` object with parsed header fields, embedded signatures, and rights information extracted from the input data. |

---

## Exceptions / Errors

| Exception Type            | When It’s Thrown                                                                                      |
|:--------------------------|:------------------------------------------------------------------------------------------------------|
| `std::invalid_argument`   | If `ticketData` size is zero or does not match the required ticket size (e.g. not exactly `0xA00` bytes). |
| `TicketParseException`    | If the internal structure of the ticket is malformed (bad CRC checks, invalid section headers, etc.).    |
| `SignatureVerifyException`| If the built‑in signature verification (public key check) fails during construction.                     |

---

## Examples

### Example 1: Parsing a Ticket from Disk

```cpp
#include <fstream>
#include <iostream>
#include <vector>

// Utility: Load an entire file into a byte vector.
std::vector<uint8_t> loadFile(const std::string& path) {
    std::ifstream in{path, std::ios::binary | std::ios::ate};
    if (!in) throw std::runtime_error("Failed to open file: " + path);
    auto fileSize = in.tellg();
    in.seekg(0, std::ios::beg);

    std::vector<uint8_t> buffer(static_cast<size_t>(fileSize));
    in.read(reinterpret_cast<char*>(buffer.data()), buffer.size());
    return buffer;
}

int main() {
    try {
        auto rawData = loadFile("super_smash_bros_ticket.bin");
        SSBv1Ticket ticket = ticket(rawData);

        std::cout << "Title ID: 0x"
                  << std::hex << ticket.titleID() << std::dec << "\n";
        std::cout << "Rights ID: " << ticket.rightsID() << "\n";
    }
    catch (const std::exception& e) {
        std::cerr << "Error parsing ticket: " << e.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

### Example 2: Verifying a Ticket Signature with a Known Public Key

```cpp
#include <iostream>
#include <vector>

// Assume loadPublicKey() and loadTicketData() are implemented elsewhere.
extern std::vector<uint8_t> loadPublicKey(const std::string& path);
extern std::vector<uint8_t> loadTicketData(const std::string& path);

int main() {
    auto ticketData = loadTicketData("game_ticket.bin");
    auto pubKey     = loadPublicKey("sw-crypto-public-key.pem");

    try {
        SSBv1Ticket ticket(ticketData);

        if (ticket.verifySignature(pubKey)) {
            std::cout << "Ticket signature is VALID. Proceeding with installation...\n";
        } else {
            std::cerr << "Ticket signature is INVALID! Aborting.\n";
            return EXIT_FAILURE;
        }
    }
    catch (const SignatureVerifyException& sve) {
        std::cerr << "Signature verification failed: " << sve.what() << "\n";
        return EXIT_FAILURE;
    }
    catch (const std::exception& e) {
        std::cerr << "Failed to initialize ticket: " << e.what() << "\n";
        return EXIT_FAILURE;
    }

    return EXIT_SUCCESS;
}
```

---

## Notes

- **Ticket Size**  
  SSBv1 tickets have a fixed, well‑known size (`kTicketSize = 0xA00` bytes). The constructor checks the buffer length against this constant.
  
- **Endianness**  
  Multi‑byte fields in the ticket header (e.g., title ID, issuing authority) are stored in **big‑endian** format and are transparently converted to the host’s endianness during parsing.
  
- **Deep Validation**  
  The constructor _immediately_ performs:
  1. Structural parsing (header sanity checks, section offsets).
  2. CRC checks on critical segments.
  3. Embedded signature verification (optional; can be skipped if you use a second-phase call to `verifySignature`).
  
- **Performance Consideration**  
  Parsing and signature checks are relatively expensive. Avoid constructing `SSBv1Ticket` in tight loops unless you cache the resulting object.
  
- **Further Inspection**  
  After construction, you can query:
  - `ticket.titleID()`
  - `ticket.rightsID()`
  - `ticket.issuer()`
  - `ticket.validFrom()` / `ticket.validUntil()`
  - `ticket.flags()` (e.g. demo, retail, debug)
  - And many other fields defined by the SSBv1 specification.
  
- **Thread Safety**  
  Once constructed, `SSBv1Ticket` instances are read‑only and thus safe to share across threads. The constructor itself is not thread‑safe when operating on the same raw data buffer. Ensure each thread uses its own buffer or synchronizes access.

---

*Document generated by the Software Engineering Documentation Team.*

# ticket

```markdown
# `ticket`

Parses raw SSBv2 ticket data and returns a fully‑typed `SSBv2Ticket` object that encapsulates Nintendo Switch license metadata, cryptographic signature information, and content access control.

---

## Prototype

```cpp
#include "SSBv2Ticket.h"

/// Parse raw ticket bytes into an SSBv2Ticket.
/// @param ticketData Byte buffer containing the raw SSBv2 ticket blob.
/// @returns A parsed SSBv2Ticket instance ready for inspection and signature verification.
/// @throws std::invalid_argument  If ticketData is empty or too short to be a valid ticket.
/// @throws TicketParseError       If the blob fails internal integrity/format checks.
/// @throws CryptoException        If any cryptographic operations (e.g., RSA parsing) fail.
SSBv2Ticket ticket(const std::vector<uint8_t>& ticketData);
```

---

## Overview

The `ticket` function is a high‑level entry point for consuming raw ticket blobs (typically read from a `ticket.bin` file). It:

- Validates that the data conforms to the SSBv2 ticket format (magic, lengths, version).
- Parses header fields (TitleID, issuer, version, device permissions, etc.).
- Extracts and stores the embedded RSA signature for later verification.
- Wraps everything in an easy‑to‑use `SSBv2Ticket` object.

---

## Parameters

| Name         | Type                            | Description                                                            |
|:------------:|:-------------------------------:|:-----------------------------------------------------------------------|
| **ticketData** | `const std::vector<uint8_t>&` | Raw bytes of the ticket blob. Must be at least the minimum ticket size and follow the SSBv2 layout. |

---

## Returns

| Return Type   | Description                                                                 |
|:-------------:|:----------------------------------------------------------------------------|
| `SSBv2Ticket` | A parsed ticket object exposing header fields, content rights, device lists, and signature data. |

---

## Exceptions / Errors

- **`std::invalid_argument`**  
  Thrown if `ticketData` is empty or its size is below the required minimum for an SSBv2 ticket (usually 0xF0 bytes).
- **`TicketParseError`**  
  Thrown when low‑level parsing fails (invalid magic, unexpected lengths, missing sections).
- **`CryptoException`**  
  Thrown if any cryptographic primitives (e.g., DER decoding, RSA key parsing) encounter an error.

---

## Examples

### Example 1: Basic Parsing

```cpp
#include "FileUtil.h"      // readFile helper
#include "SSBv2Ticket.h"
#include <iostream>

int main() {
    // Load the raw ticket blob from disk
    auto raw   = readFile("Product/ticket.bin");
    try {
        // Parse into a structured ticket
        SSBv2Ticket tik = ticket(raw);

        std::cout << "Parsed ticket for TitleID: 0x"
                  << std::hex << tik.titleId() << std::dec << "\n"
                  << "Issuer   : " << tik.issuer() << "\n"
                  << "Version  : " << tik.version() << "\n";
    }
    catch (const std::exception& ex) {
        std::cerr << "Error parsing ticket: " << ex.what() << "\n";
        return 1;
    }
    return 0;
}
```

### Example 2: Signature Verification & Access Rights

```cpp
#include "CryptoCore.h"    // for RSA public key loading
#include "SSBv2Ticket.h"
#include <iostream>

int main() {
    // Read ticket file into memory
    std::vector<uint8_t> rawTicket = readFile("update/00000002/ticket");

    // Parse the ticket
    SSBv2Ticket tik = ticket(rawTicket);

    // Load Nintendo CA public key (PEM, DER, or built‑in)
    RsaPublicKey caKey = CryptoCore::loadRsaPublicKey("nintendo_ca_pub.pem");

    // Verify the ticket signature
    if (!tik.verifySignature(caKey)) {
        std::cerr << "Invalid or untrusted ticket signature.\n";
        return 1;
    }

    // Enumerate permitted device regions
    std::cout << "Allowed Regions:\n";
    for (auto region : tik.deviceRegions()) {
        std::cout << "  - " << region << "\n";
    }

    return 0;
}
```

---

## Notes & Considerations

1. **Ticket Size & Magic**  
   - The standard SSBv2 ticket is 0xF0 bytes. The first four bytes must be the ASCII magic `"TIK2"`.  
2. **Byte Order**  
   - Multi‑byte numeric fields in the ticket header are big‑endian by specification.
3. **Signature Handling**  
   - The function extracts the RSA‑2048 signature but does **not** automatically verify it. Use `SSBv2Ticket::verifySignature(...)` with a trusted CA key.
4. **Thread Safety**  
   - Parsing is stateless and reentrant. The returned `SSBv2Ticket` object is independent; no shared global state is modified.
5. **Error Classification**  
   - Distinct exception types (`TicketParseError` vs. `CryptoException`) help you pinpoint whether a parsing bug or a crypto failure occurred.
6. **Extensibility**  
   - Future ticket versions (e.g., SSBv3) may require separate parsing logic. Keep an eye on magic/version fields before casting to SSBv2 types.

---

*End of `ticket` documentation.*
```

# ticket

# `ticket`

---

## Overview

The `ticket` function serves as a parser and validator for Secure Session Bus Version 3 (SSBv3) tickets. Given a raw byte buffer (`ticketData`) that represents a serialized SSBv3 ticket, it:

1. Decodes the ticket structure (e.g., CBOR/JSON header, payload, signature).
2. Verifies integrity and authenticity via cryptographic signature checks.
3. Constructs and returns a fully-populated `SSBv3Ticket` object for downstream use.

This routine is typically used when receiving a client‐issued ticket (server side) or when parsing a server‐issued ticket (client side). It abstracts away low‐level parsing and signature‐verification details, exposing a clean, high‐level C++ interface.

---

## Function Signature

```cpp
#include <vector>
#include "SSBv3Ticket.hpp"

/// Parse and verify an SSBv3 ticket from raw bytes.
SSBv3Ticket ticket(const std::vector<uint8_t>& ticketData);
```

---

## Parameters

| Name         | Type                         | Description                                                                                  |
| :----------- | :--------------------------- | :------------------------------------------------------------------------------------------- |
| `ticketData` | `const std::vector<uint8_t>&` | Raw binary buffer containing the serialized SSBv3 ticket. Must include version header, payload, and signature. |

---

## Returns

**Type:** `SSBv3Ticket`  
**Description:**  
An object representing the decoded SSBv3 ticket. It exposes all standard ticket fields—such as version, issuer ID, audience, timestamp, payload contents, and signature metadata—through its public API.

---

## Exceptions / Errors

| Exception Type                          | Condition                                                                                          |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------- |
| `std::invalid_argument`                 | Thrown if `ticketData` is empty or obviously malformed (e.g., missing header bytes).               |
| `SSBv3Ticket::ParseError`               | Thrown when CBOR/JSON decoding of ticket fields fails.                                             |
| `SSBv3Ticket::UnsupportedVersionError`  | Thrown if the ticket’s version field is not `3` (only SSBv3 is supported).                         |
| `SSBv3Ticket::VerificationError`        | Thrown if cryptographic signature validation fails (ticket tampering or wrong signing key).       |

---

## Examples

### Example 1: Basic Parsing & Field Access

```cpp
#include <iostream>
#include "SSBv3Ticket.hpp"

// Suppose fetchTicketFromNetwork() returns a std::vector<uint8_t> with the raw ticket bytes.
std::vector<uint8_t> rawTicket = fetchTicketFromNetwork();

try {
    // Parse and verify the ticket in one call.
    SSBv3Ticket t = ticket(rawTicket);

    // Access standard fields.
    std::cout << "Version: "    << t.version()    << "\n"
              << "Issuer: "     << t.issuer()     << "\n"
              << "Audience: "   << t.audience()   << "\n"
              << "Timestamp: "  << t.timestamp()  << "\n"
              << "Payload Size: "<< t.payload().size() << " bytes\n";
}
catch (const std::exception& ex) {
    std::cerr << "Failed to parse ticket: " << ex.what() << std::endl;
}
```

### Example 2: Handling Signature Verification Failure

```cpp
#include <iostream>
#include "SSBv3Ticket.hpp"

std::vector<uint8_t> ticketData = /* ... load from file or DB ... */;

try {
    SSBv3Ticket t = ticket(ticketData);
    // Proceed with business logic, e.g., granting access to resources
    grantAccess(t.audience());
}
catch (const SSBv3Ticket::VerificationError& ve) {
    std::cerr << "Ticket signature is invalid or untrusted: " << ve.what() << std::endl;
    // Trigger re-authentication or reject the request
}
catch (const std::exception& e) {
    std::cerr << "General ticket parsing error: " << e.what() << std::endl;
}
```

---

## Notes

- **Deep Copy**: The function makes an internal copy of `ticketData`. The caller retains ownership of the original buffer.
- **Cryptographic Prerequisites**:  
  Ensure that your application has initialized the underlying crypto library (e.g., OpenSSL, libsodium) before invoking `ticket()`. Failure to do so may result in unexpected errors during signature verification.
- **Thread Safety**:  
  - Parsing and verification are thread-safe as long as the crypto library is properly initialized in a thread-safe manner.  
  - The returned `SSBv3Ticket` instance is independent and may be used concurrently across threads once constructed.
- **Performance Considerations**:  
  - Large payloads (multi-megabyte) can incur non-trivial parsing and hashing overhead.  
  - If you only need to inspect high-level metadata (e.g., version or timestamp), consider using a lighter‐weight “header‐only” parser (not shown here).
- **Versioning**:  
  This function strictly enforces Version 3 of the SSB ticket protocol. Future backward or forward compatibility is not guaranteed unless explicitly documented.

---

*End of documentation for `ticket`.*

# read

# `read`

## Overview
`SSBTicketReader::read` is the high-level entry point for decoding and validating Nintendo SSB (Super Smash Bros.) ticket data. It accepts raw bytes and returns a QVariant-wrapped ticket object (version 1, 2, or 3) if the contents represent a valid ticket. The function transparently handles two common encodings: raw binary tickets and Base64-encoded tickets. It first attempts to parse the input as-is, and if that yields an invalid ticket while the data appears to be Base64, it performs a Base64 decoding pass before re-running the parsing logic.

## Parameters

| Name               | Type            | Description |
|--------------------|-----------------|-------------|
| `data`             | `QByteArray`    | The raw payload that should represent an SSB ticket. This can be either the binary ticket itself or a Base64-encoded representation. |
| `versionOverride`  | `int`           | Optional hint for forcing a specific ticket version (1–3). When greater than zero, the high nibble of the first byte in the packet is adjusted before parsing so that the underlying `readInternal` interprets the data as the requested version. When zero, the detected version is used. |

## Returns
| Type    | Description |
|---------|-------------|
| `QVariant` | A `QVariant` containing a valid `SSBv1Ticket`, `SSBv2Ticket`, or `SSBv3Ticket` when parsing succeeds or the decoded ticket is valid. Returns an empty `QVariant` if the input is invalid, unsupported, or cannot be decoded as a ticket. |

## Exceptions / Errors
- No C++ exceptions are thrown by `read`.  
- The caller must inspect the returned `QVariant::isValid()` (or check for the expected ticket type) to detect parse failures, invalid data, or unsupported versions.
- Empty input (`data.isEmpty() == true`) short-circuits immediately and results in an empty `QVariant`.

## Examples

### Example 1: Reading a Binary Ticket
```cpp
QByteArray binaryTicket = loadTicketFromFile("ticket.bin");
QVariant ticketVariant = SSBTicketReader::read(binaryTicket, 0);
if (ticketVariant.isValid()) {
    auto ticket = ticketVariant.value<SSBv3Ticket>();
    processTicket(ticket);
} else {
    qWarning() << "Ticket failed validation or is an unsupported version.";
}
```

### Example 2: Handling Base64-Encoded Input with Version Override
```cpp
QByteArray base64Ticket = fetchTicketFromApi();
int forcedVersion = 2;
QVariant ticketVariant = SSBTicketReader::read(base64Ticket, forcedVersion);
if (ticketVariant.canConvert<SSBv2Ticket>()) {
    SSBv2Ticket ticket = ticketVariant.value<SSBv2Ticket>();
    examineTicket(ticket);
} else {
    qWarning() << "Unable to parse supplied data as version" << forcedVersion;
}
```

## Notes
- The function first attempts to parse the provided bytes directly via `readInternal`. If the returned `QVariant` is invalid, and the input length exceeds 168 bytes while consisting solely of Base64 characters (as determined by `maybeBase64`), it decodes the data using `QByteArray::fromBase64` and retries parsing.
- The `maybeBase64` check ensures that only plausible Base64 payloads are decoded, avoiding unnecessary allocations or invalid conversions on binary data.
- Data smaller than or equal to 168 bytes is never base64-decoded—this threshold is based on typical ticket lengths and optimizes for the most common format.
- Because `readInternal` enforces ticket validity, `read` simply returns the `QVariant` it produces; there is no additional validation beyond the Base64-decoding heuristic.