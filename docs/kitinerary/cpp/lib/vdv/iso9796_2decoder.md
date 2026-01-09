# Iso9796_2Decoder

# Iso9796_2Decoder Constructor

```cpp
/// Default‐constructs an ISO/IEC 9796‑2 signature decoder (message recovery).
Iso9796_2Decoder::Iso9796_2Decoder() = default;
```

---

## Overview

The `Iso9796_2Decoder` class implements the ISO/IEC 9796‑2 digital signature scheme with partial or full message recovery. Its default constructor initializes an empty decoder instance using the library’s default settings (e.g. digest algorithm, trailer field, internal state) and prepares it to verify and recover messages from signatures.

---

## Parameters

This constructor does **not** take any parameters.

| Parameter | Type | Description |
|:---------:|:----:|:-----------:|
| *(none)*  | —    | —           |

---

## Returns

This constructor does not return a value; it initializes a new `Iso9796_2Decoder` object in a valid, ready‑to‑use state.

---

## Exceptions / Error Conditions

The default constructor is `noexcept` and is guaranteed not to throw. All configuration and error checking is deferred to the actual decoding/verification methods (e.g., invalid key, malformed signature, digest mismatch, etc.).

---

## Examples

Below are two common usage patterns for `Iso9796_2Decoder`. The first demonstrates basic signature recovery and verification using a public RSA key. The second integrates it into a higher‑level filter pipeline.

---

### Example 1: Basic Signature Verification & Message Recovery

```cpp
#include <iostream>
#include <string>
#include <vector>
#include <cryptopp/iso9796.h>
#include <cryptopp/rsa.h>
#include <cryptopp/osrng.h>
#include <cryptopp/secblock.h>

using namespace CryptoPP;

int main()
{
    // 1. Prepare keys
    AutoSeededRandomPool rng;
    InvertibleRSAFunction params;
    params.GenerateRandomWithKeySize(rng, 2048);
    RSA::PrivateKey  privateKey(params);
    RSA::PublicKey   publicKey(params);

    // 2. Sign a message with ISO9796-2 (using SHA-1 as default digest)
    std::string message = "The quick brown fox jumps over the lazy dog";
    std::string signature;
    StringSource ss1(message, true,
        new SignerFilter(rng,
            ISO9796_2_Raw_Signer<RSASSA_PKCS1v15, SHA1>(privateKey),
            new StringSink(signature)
        )
    );

    // 3. Decode/verify and recover the message
    Iso9796_2Decoder decoder;  // default constructor
    std::string recovered;
    bool valid = decoder.VerifyMessage(publicKey, (const byte*)signature.data(),
                                       signature.size(), recovered);

    if (valid && recovered == message) {
        std::cout << "Signature is valid.\nRecovered message: " << recovered << std::endl;
    } else {
        std::cout << "Signature verification failed or message corrupted.\n";
    }

    return valid ? 0 : 1;
}
```

---

### Example 2: Integrating with a Filter Pipeline

```cpp
#include <cryptopp/filters.h>
#include <cryptopp/hex.h>
#include <cryptopp/iso9796.h>
#include <cryptopp/rsa.h>
#include <cryptopp/osrng.h>

using namespace CryptoPP;

// Reads a hex‑encoded signature, decodes it, and prints the recovered payload.
void RecoverFromHexSignature(const std::string& hexSig, const RSA::PublicKey& pubKey)
{
    // Convert hex to raw bytes
    std::string rawSig;
    StringSource(hexSig, true,
        new HexDecoder(
            new StringSink(rawSig)
        )
    );

    // Default‐construct the ISO9796‐2 decoder
    Iso9796_2Decoder decoder;

    // Attempt verification & recovery
    std::string recovered;
    bool ok = decoder.VerifyMessage(pubKey,
                                    reinterpret_cast<const byte*>(rawSig.data()),
                                    rawSig.size(),
                                    recovered);
    if (ok) {
        std::cout << "Recovered payload: " << recovered << std::endl;
    } else {
        std::cerr << "ISO9796-2 verification failed." << std::endl;
    }
}
```

---

## Notes

- **Default Settings**: The default constructor selects the library’s standard digest (commonly SHA‑1) and trailer (0xBC) fields. Custom digest or trailer configurations require using specialized constructors or setter methods (if available).
- **Thread Safety**: Instances of `Iso9796_2Decoder` are **not** thread‑safe. Use separate decoder objects or external synchronization when decoding in parallel threads.
- **Error Handling**: All decoding and verification errors (e.g., invalid signature format, mismatched digest, wrong key) are reported by the decoding methods (`VerifyMessage`, `Decode`, etc.) via boolean return values or exceptions defined by the library (such as `DecodingErr` or `InvalidArgument`).
- **Standards Compliance**: Follows ISO/IEC 9796‐2:1998(E) with message recovery. Partial recovery (truncation) or full recovery modes depend on how the signature was generated.
- **Performance**: Lightweight initialization; all heavy lifting (modular exponentiation, digesting) happens in the `VerifyMessage`/`Decode` calls.

---

*End of documentation.*

# setRsaParameters

# `setRsaParameters`

## Overview
`setRsaParameters` initializes the ISO 9796‑2 decoder’s internal RSA public key context by loading the provided modulus and exponent raw byte arrays. Internally, it converts the byte buffers into OpenSSL big numbers, builds the necessary EVP_PKEY parameters, and creates an RSA public key used by the decoder for signature verification or related cryptographic operations.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `modulus` | `const uint8_t *` | Pointer to the big-endian byte array representing the RSA modulus (n). |
| `modulusSize` | `uint16_t` | Length of the modulus byte array in bytes. |
| `exponent` | `const uint8_t *` | Pointer to the big-endian byte array representing the RSA public exponent (e). |
| `exponentSize` | `uint16_t` | Length of the exponent byte array in bytes. |

## Returns
- **Type**: `void`
- **Description**: The method does not return a value. Instead, it updates the internal RSA key (`m_key`) of the decoder instance. After successful execution, the decoder is configured to use the provided RSA public key.

## Exceptions / Errors
- The function does not throw C++ exceptions by itself, but if `EVP_PKEY_fromdata` fails (e.g., due to malformed modulus/exponent data or insufficient OpenSSL configuration), it logs the OpenSSL error string using `qWarning()` and leaves `m_key` unset.
- OpenSSL functions may set the error queue; callers should be aware that logging occurs and that failure results in no key being set.

## Examples

### Example 1: Loading a 2048-bit key
```cpp
std::array<uint8_t, 256> modulus = /* modulus bytes */;
std::array<uint8_t, 3> exponent = {0x01, 0x00, 0x01}; // common 65537

decoder.setRsaParameters(modulus.data(), modulus.size(), exponent.data(), exponent.size());
```
This example initializes the decoder with a 2048-bit modulus and the commonly used exponent 65537 (`0x010001`), preparing it to verify ISO 9796-2 signatures created with that key.

### Example 2: Dynamic key initialization from buffer sources
```cpp
std::vector<uint8_t> modulusBuffer = readKeyComponent("rsa_modulus.bin");
std::vector<uint8_t> exponentBuffer = readKeyComponent("rsa_exponent.bin");

decoder.setRsaParameters(modulusBuffer.data(), modulusBuffer.size(),
                         exponentBuffer.data(), exponentBuffer.size());
```
This demonstrates initializing the decoder’s RSA key from modulus and exponent data loaded at runtime (e.g., from files or a secure element).

## Notes
- The method relies on OpenSSL’s `Bignum`, `OSSL_PARAM`, and EVP_PKEY APIs to transform raw byte arrays into a usable RSA public key context.
- `Bignum::fromByteArray` is expected to interpret the provided data as big-endian integers; callers must ensure the byte order matches OpenSSL’s expectations.
- If `EVP_PKEY_fromdata` fails, the OpenSSL error queue is logged with `qWarning` for debugging, but no exception is thrown.
- `m_key`, an internal smart pointer, takes ownership of the freshly created `EVP_PKEY`. If creation fails, `m_key` remains empty, so subsequent calls depending on a valid key must verify success (e.g., via decoder state checks).
- This method should be called before performing signature verification or any operation requiring the RSA public key.

# param_bld

```markdown
# `param_bld`

## Overview
```cpp
openssl::ossl_param_bld_ptr param_bld();
```
The `param_bld` function creates and returns a RAII‑style OpenSSL parameter builder. Internally it calls `OSSL_PARAM_BLD_new()` to allocate a new `OSSL_PARAM_BLD` structure and immediately wraps it in a smart pointer (`openssl::ossl_param_bld_ptr`) that will automatically free the builder when it goes out of scope. This utility function centralizes allocation and basic error checking, making it simpler and safer to construct `OSSL_PARAM` arrays for OpenSSL 3.0+ APIs (e.g., key generation, cipher configuration, signature parameters).

---

## Parameters
This function takes **no** parameters.

---

## Returns
**Type:** `openssl::ossl_param_bld_ptr`  
**Description:**  
A unique‐ownership smart pointer managing a newly allocated `OSSL_PARAM_BLD`. The caller owns the builder and may immediately begin adding parameters via `OSSL_PARAM_BLD_push_*`. When the `ossl_param_bld_ptr` goes out of scope, `OSSL_PARAM_BLD_free()` is invoked automatically.

---

## Exceptions / Errors
- If `OSSL_PARAM_BLD_new()` fails (for example, due to memory exhaustion), the returned `openssl::ossl_param_bld_ptr` will hold a `nullptr`.  
- Users **must** check that the pointer is not null before attempting to add parameters.  
- Any underlying OpenSSL errors will be recorded in the OpenSSL error queue and can be retrieved via `ERR_get_error()` / `ERR_print_errors_fp()`.

---

## Examples

### Example 1: Basic Builder Initialization
```cpp
#include <openssl/params.h>
#include <iostream>
// your_wrapper.hpp defines openssl::ossl_param_bld_ptr and param_bld()
#include "your_wrapper.hpp"

int main()
{
    auto builder = param_bld();
    if (!builder) {
        std::cerr << "ERROR: Failed to allocate OSSL_PARAM_BLD builder\n";
        return 1;
    }

    // Now you can use builder.get() with OSSL_PARAM_BLD_push_* calls...
    // e.g. OSSL_PARAM_BLD_push_int(builder.get(), "foo", 42);

    return 0;
}
```

### Example 2: Building RSA Key‑Generation Parameters
```cpp
#include <openssl/core_names.h>
#include <openssl/params.h>
#include <openssl/err.h>
#include <iostream>
#include "your_wrapper.hpp"  // defines openssl::ossl_param_bld_ptr and param_bld()

int generate_rsa_key()
{
    // Step 1: Allocate the builder
    auto builder = param_bld();
    if (!builder) {
        std::cerr << "ERROR: Cannot create parameter builder\n";
        return -1;
    }

    // Step 2: Push RSA parameters (2048 bits, public exponent = 65537)
    if ( OS SL_PARAM_BLD_push_uint(builder.get(), OSSL_PKEY_PARAM_BITS, 2048) != 1 ||
         OSSL_PARAM_BLD_push_utf8_string(builder.get(), OSSL_PKEY_PARAM_PUB_EXP, "65537", 0) != 1 )
    {
        std::cerr << "ERROR: Failed to populate RSA parameters\n";
        ERR_print_errors_fp(stderr);
        return -1;
    }

    // Step 3: Finalize builder into an OSSL_PARAM array
    OSSL_PARAM *params = OSSL_PARAM_BLD_to_param(builder.get());
    if (!params) {
        std::cerr << "ERROR: OSSL_PARAM_BLD_to_param() returned null\n";
        ERR_print_errors_fp(stderr);
        return -1;
    }

    // Step 4: Pass `params` to EVP_PKEY_keygen_init() / EVP_PKEY_CTX_set_params(), etc.
    // ... your keygen code here ...

    // Cleanup: free the parameter array
    OSSL_PARAM_free(params);
    return 0;
}
```

---

## Notes
- **RAII Wrapper**:  
  `openssl::ossl_param_bld_ptr` is typically defined as:
  ```cpp
  using ossl_param_bld_ptr =
      std::unique_ptr<OSSL_PARAM_BLD, decltype(&OSSL_PARAM_BLD_free)>;
  ```
  This ensures `OSSL_PARAM_BLD_free()` is called automatically.

- **OpenSSL Version**:  
  This API relies on OpenSSL 3.0+ core provider interfaces. It is not available in legacy OpenSSL versions (< 3.0).

- **Thread Safety**:  
  Each call to `param_bld()` returns an independent builder instance; no shared state is used internally. Concurrent calls from multiple threads are safe.

- **Error Queue**:  
  All OpenSSL errors encountered during subsequent `OSSL_PARAM_BLD_push_*` or `OSSL_PARAM_BLD_to_param()` calls will be queued in the global error queue. Use `ERR_get_error()` or `ERR_print_errors_*` to diagnose failures.

- **Parameter Cleanup**:  
  After converting the builder to an `OSSL_PARAM*` array via `OSSL_PARAM_BLD_to_param()`, remember to call `OSSL_PARAM_free()` on the array to avoid memory leaks.
```


# addWithRecoveredMessage

## Overview
`Iso9796_2Decoder::addWithRecoveredMessage` attempts to recover and append a signed message from provided RSA-encrypted data, according to the ISO/IEC 9796-2 signature scheme. It initializes an OpenSSL verification context using the RSA public key stored inside the decoder, performs the recover operation, validates the recovered message format, and finally appends the extracted plaintext portion to the internal recovered message buffer. This is typically used when handling signatures that embed the original message for verification and recovery.

---

## Parameters

| Name   | Type              | Description |
|--------|-------------------|-------------|
| `data` | `const uint8_t*`  | Pointer to the RSA signature block that potentially contains the embedded message. The caller must ensure the buffer is valid and contains at least `size` bytes. |
| `size` | `int`             | Length of the signature block in bytes. |

---

## Returns
**`void`**  
This method does not return a value. Instead, it appends the recovered plaintext portion of the signature to `m_recoveredMsg`. On failure, it logs a warning and leaves the recovered buffer unchanged.

---

## Exceptions / Errors

- **OpenSSL verification failure**:  
  If `EVP_PKEY_verify_recover` fails (e.g., because the signature is invalid or the key/context is misconfigured), an OpenSSL error is logged via `qWarning()` with the latest error string from `ERR_error_string`. No exception is thrown; the method simply returns early.

- **Invalid recovered message format**:  
  After recovery, the method checks that:
  - The leading byte is `0x6A` (ISO 9796-2 requirement),
  - The trailing byte is `0xBC`,
  - Total size is at least 22 bytes (minimum: 20-byte SHA-1 hash plus padding and trailer).
  If any of these checks fail, a warning is logged with a hex dump of the recovered data, and no message is appended.

---

## Examples

### Example 1: Recovering a message from a known signature

```cpp
Iso9796_2Decoder decoder;
decoder.setKey(rsaPublicKey);
QByteArray signature = ...; // Signature stored elsewhere

decoder.addWithRecoveredMessage(reinterpret_cast<const uint8_t*>(signature.constData()), signature.size());

// After this call, decoder.recoveredMessage() contains the plain text if recovery succeeded.
```

### Example 2: Processing a signature stream

```cpp
Iso9796_2Decoder decoder;
decoder.setKey(loadPublicKey("signer.pem"));

// Incoming signature data arrives in chunks, e.g., from a network socket
std::vector<uint8_t> signatureBlock = receiveSignatureBlock();

decoder.addWithRecoveredMessage(signatureBlock.data(), static_cast<int>(signatureBlock.size()));

// Verify that recovered message matches expected protocol data
if (!decoder.recoveredMessage().isEmpty()) {
    processRecoveredMessage(decoder.recoveredMessage());
}
```

---

## Notes

- The method assumes `m_key` is already initialized with a valid RSA public key (`EVP_PKEY`) that matches the signature.
- Padding is explicitly set to `RSA_NO_PADDING` because ISO 9796-2 uses its own structured padding.
- The method performs recovery twice: first to determine the required output buffer size (`outSize`), and second to actually fill the buffer.
- Only the bytes between the leading padding bytes and the 20-byte SHA-1 hash + trailer are appended (`out.size() - 22`), as PEM-encoded ISO 9796-2 signatures embed the hash and trailer after the message.
- Logging is done via `qWarning()` from Qt; ensure Qt’s logging configuration is appropriate for your application's logging policy.
- If more than one message block is processed, `m_recoveredMsg` accumulates the combined plaintext, so be mindful of duplicates or partial data.

# add

# `Iso9796_2Decoder::add`

---

## Overview

Appends a raw data buffer to the internal “recovered message” buffer within an ISO 9796‑2 decoder instance. This method is typically called as part of an incremental decoding workflow, where data arrives in chunks. If the decoder has already entered a failure state (the internal buffer has been cleared), further calls to `add()` are no‑ops.

---

## Prototype

```cpp
void Iso9796_2Decoder::add(const uint8_t *data, int size);
```

---

## Parameters

| Name   | Type               | Description                                                                                  |
|:-------|:-------------------|:---------------------------------------------------------------------------------------------|
| `data` | `const uint8_t*`   | Pointer to the input bytes to append. Must point to a valid buffer of at least `size` bytes. |
| `size` | `int`              | Number of bytes to read from `data` and append. Must be ≥ 0.                                 |

---

## Return Value

This method does not return a value (return type is `void`).

---

## Errors & Exceptions

- **Failure State Check**  
  If the internal buffer (`m_recoveredMsg`) is empty, the decoder is considered to have failed previously. In that case, `add()` returns immediately and does **not** append anything.
- **Invalid Arguments**  
  - Passing a null pointer (`data == nullptr`) when `size > 0` results in undefined behavior.  
  - Passing a negative `size` leads to undefined behavior. Always ensure that `size` is non-negative and that `data` is valid.

This method itself does **not** throw C++ exceptions.

---

## Examples

### Example 1: Incremental Data Feeding

```cpp
#include "Iso9796_2Decoder.h"

// Assume we have an instance of the decoder
Iso9796_2Decoder decoder;

// Simulate feeding the decoder in two chunks
std::vector<uint8_t> chunk1 = { 0x6A, 0x7B, 0x8C };
std::vector<uint8_t> chunk2 = { 0x9D, 0xAE };

// First chunk
decoder.add(chunk1.data(), static_cast<int>(chunk1.size()));
// Some processing or waiting for more data…
decoder.add(chunk2.data(), static_cast<int>(chunk2.size()));

// At this point, decoder.m_recoveredMsg (internally) contains all five bytes.
```

---

### Example 2: Handling a Previous Decode Failure

```cpp
#include "Iso9796_2Decoder.h"

Iso9796_2Decoder decoder;

// Suppose a previous operation cleared the buffer to signal failure:
decoder.reset();            // resets internal state
decoder.performDecode(...); // fails internally and leaves m_recoveredMsg empty

// Any further calls to add() do nothing:
uint8_t moreData[] = { 0x01, 0x02, 0x03 };
decoder.add(moreData, 3);

// Since m_recoveredMsg.isEmpty() == true, no data is appended and the decoder remains in failure state.
```

---

## Notes

- **Internal Buffer (`m_recoveredMsg`)**  
  The method relies on an internal `std::string`-like buffer (`m_recoveredMsg`) where decoded bytes are stored as `char`. The cast `(const char*)data` is safe provided that the input bytes are used strictly as opaque binary data.
- **Thread Safety**  
  This method is **not** thread-safe. Concurrent calls to `add()` on the same decoder instance must be externally synchronized.
- **Performance Considerations**  
  - Frequent small-buffer appends may reallocate the internal string. If the total size is known in advance, consider reserving capacity (e.g., `m_recoveredMsg.reserve(totalSize)`).
  - Avoid passing very large `size` values in one call to prevent excessive memory allocation.
- **Error Propagation**  
  A completely empty recovered-message buffer is the decoder’s convention for “fatal error – no further data accepted.” Always check the decoder’s completion or validity status before using its output.

---

*End of `Iso9796_2Decoder::add` documentation.*

# recoveredMessage

# `recoveredMessage()`

Retrieves the plaintext message recovered by the ISO 9796‑2 signature decoder.

---

## Overview

`Iso9796_2Decoder::recoveredMessage()` is a simple accessor that returns the message block recovered during the ISO 9796‑2 signature verification/decoding process. After you decode or verify a signature with an `Iso9796_2Decoder` instance, this method gives you the original message that was embedded in the signature.

---

## Declaration

```cpp
QByteArray Iso9796_2Decoder::recoveredMessage() const;
```

---

## Parameters

This method takes **no** parameters.

| Parameter | Type          | Description |
|-----------|---------------|-------------|
| –         | –             | –           |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QByteArray` | A byte array containing the recovered plaintext message. If no decoding has been performed, it returns an empty `QByteArray`. |

---

## Exceptions / Error Handling

This function itself does **not** throw exceptions. However, you should ensure that:

- You have successfully called the appropriate decode/verify method on the `Iso9796_2Decoder` instance before calling `recoveredMessage()`.
- If the decoder failed (e.g., invalid signature format or incorrect key), the recovered message may be empty.

---

## Examples

### Example 1: Basic Signature Decoding Flow

```cpp
#include <QByteArray>
#include "Iso9796_2Decoder.h"

// ... (set up publicKey, signature, etc.) ...

Iso9796_2Decoder decoder;
bool verified = decoder.verifySignature(signature, publicKey);

if (verified) {
    QByteArray plain = decoder.recoveredMessage();
    qDebug() << "Recovered message:" << plain;
} else {
    qWarning() << "Signature verification failed. No message recovered.";
}
```

### Example 2: Extracting Message After Manual Decode

```cpp
#include <QByteArray>
#include "Iso9796_2Decoder.h"

// Assume 'encodedBlock' contains the raw ISO 9796‑2 encoded data.
QByteArray encodedBlock = /* ... */;

Iso9796_2Decoder decoder;
bool ok = decoder.decode(encodedBlock);

if (ok) {
    // Grab the recovered payload (original message)
    QByteArray originalMsg = decoder.recoveredMessage();
    // Process the message as needed
    processData(originalMsg);
} else {
    // Handle decode errors (invalid format, tampering, etc.)
    qCritical() << "Decoding failed. Unable to recover message.";
}
```

---

## Notes

- **Immutable accessor**: Being a `const` method, `recoveredMessage()` does not modify the internal state of the decoder.
- **Copy-on-return**: `QByteArray` employs implicit sharing; returning a `QByteArray` is efficient (no deep copy until modification).
- **Precondition**: Ensure that decoding or signature verification has been performed successfully. Otherwise, `m_recoveredMsg` will be empty.
- **Thread safety**: If you access the same `Iso9796_2Decoder` instance from multiple threads, synchronize externally to avoid race conditions during decode/verify and reading the recovered message.
- **Encoding details**: The recovered message corresponds exactly to the payload embedded by the ISO 9796‑2 encoding scheme, excluding padding and trailer fields.

---

*End of documentation for `Iso9796_2Decoder::recoveredMessage()`*