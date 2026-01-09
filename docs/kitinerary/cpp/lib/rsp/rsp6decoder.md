# decodeBase45Backward

# `decodeBase45Backward`

Decode a reversed alphabetic “base‑26” representation (using characters **A**–**Z**) into its raw binary form. This function interprets the input range `[begin, end)` as a big‑endian base‑26 integer (with “A”=0, “B”=1, …, “Z”=25), reading from **right to left**, then converts the resulting `BIGNUM` into a little‑endian `QByteArray`.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Returns](#returns)  
5. [Errors & Failure Modes](#errors--failure-modes)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

```cpp
static QByteArray decodeBase45Backward(const char *begin, const char *end);
```

- **Purpose.**  
  Convert an uppercase‑letter string (A–Z) into raw bytes by treating the string as a base‑26 number in **big‑endian** order, but **processing characters from end to begin**.  
- **Use Case.**  
  Often used when you have a custom encoding that maps binary data to letters A–Z (e.g., an internal short code) and you need to reverse that mapping back into the original bytes.

---

## Function Signature

```cpp
static QByteArray decodeBase45Backward(const char *begin, const char *end);
```

---

## Parameters

| Name   | Type         | Description                                                                                       |
|:-------|:-------------|:--------------------------------------------------------------------------------------------------|
| `begin`| `const char*`| Pointer to the first character of the encoded input.                                              |
| `end`  | `const char*`| Pointer **one past** the last character of the encoded input.                                      |

- The algorithm processes the range **[begin, end)**.  
- If `begin == end`, the function treats the input as the integer 0 and returns its minimal byte representation.

---

## Returns

```cpp
QByteArray
```

- A **little‑endian** byte array representing the decoded numeric value.
- Returns an **empty** `QByteArray` if an error or invalid character is detected.

---

## Errors & Failure Modes

- **Invalid Character**  
  If any character in the range is outside the ASCII range `'A'` to `'Z'`, the function returns an empty `QByteArray`.
- **Memory / BIGNUM Errors**  
  Underneath, OpenSSL’s `BN_new()` or `BN_mul_word()` could fail (out-of-memory, etc.). Such failures typically result in an empty return or an exception/assert, depending on your OpenSSL and error‑handling configuration.
- **Naming Quirk**  
  Despite its name, the implementation uses a **base‑26** (letters A–Z) alphabet, not base‑45. This may be a historical artifact.

---

## Examples

> **Note:** For clarity, these examples use `qDebug()` and `toHex()` to display the resulting bytes in hexadecimal form.

### Example 1: Simple Decode of `"AB"`

```cpp
#include <QDebug>
#include <QByteArray>

// Suppose the function is in namespace MyNamespace:
using namespace MyNamespace;

int main()
{
    const char *str = "AB";
    QByteArray decoded = decodeBase45Backward(str, str + 2);

    // 'A' → 0, 'B' → 1  
    // Interpreted (big‑endian) as: 0*26 + 1 = 1  
    // Byte array (little‑endian) = 0x01
    qDebug() << "Decoded AB →" << decoded.toHex(); // Prints: "01"
    return 0;
}
```

### Example 2: Decode a Multi‑Letter Code `"BZ"`

```cpp
#include <QDebug>
#include <QByteArray>

int main()
{
    const char *code = "BZ";
    QByteArray result = decodeBase45Backward(code, code + 2);

    // Processing order (right-to-left):
    //  1) 'Z' → 25      → bn = 25
    //  2) bn*26 + ('B'-'A'=1) = 25*26 + 1 = 651
    //
    // 651 decimal = 0x0283  (big‑endian)
    // Little‑endian bytes: { 0x83, 0x02 }
    qDebug() << "Decoded BZ →" << result.toHex(); // Prints: "8302"
    return 0;
}
```

### Example 3: Invalid Character

```cpp
#include <QDebug>
#include <QByteArray>

int main()
{
    const char *bad = "A1Z";  // '1' is not in A–Z
    QByteArray out = decodeBase45Backward(bad, bad + 3);
    Q_ASSERT(out.isEmpty());  // Invalid input → empty result
    qDebug() << "Invalid input yields empty QByteArray";
    return 0;
}
```

---

## Notes

1. **Processing Direction**  
   The loop runs from `end - 1` down to `begin`, effectively decoding the string **right-to-left**.  
2. **Base Multiplier**  
   Each iteration multiplies the accumulator `BIGNUM` by 26 (`BN_mul_word(..., 26)`), then adds the character offset (`'A'`→0, …, `'Z'`→25).  
3. **Endianness Conversion**  
   - `Bignum::toByteArray(bn)` returns a big‑endian byte array.  
   - A final `std::reverse(...)` flips it into **little‑endian** order (least significant byte first).  
4. **Empty Input**  
   If `begin == end`, the loop is skipped, leaving the big‑number at zero.  
   The returned `QByteArray` then represents zero in its minimal form (often a single `\0` byte or empty, depending on `Bignum::toByteArray` implementation).  
5. **Thread Safety**  
   OpenSSL’s BIGNUM functions are thread-safe if you link a thread‑safe OpenSSL build and avoid sharing the same `BIGNUM` across threads without synchronization.
6. **Potential Improvements**  
   - Rename to `decodeAlphaBase26Backward` or fix the base to match “45” if truly intended.  
   - Accept lowercase letters or digits by normalizing input before the loop.

---

*End of documentation.*

# bn

```markdown
# Function: `bn`

---

## Overview

`bn` is a simple factory function that allocates a new OpenSSL **BIGNUM** object and returns it wrapped in a RAII‐style smart pointer (`openssl::bn_ptr`). By using this helper, you eliminate manual calls to `BN_free()` and greatly reduce the risk of memory leaks when working with OpenSSL big‐integer (BIGNUM) arithmetic.

---

## Signature

```cpp
namespace openssl {
    bn_ptr bn();
}
```

---

## Parameters

This function takes **no** parameters.

| Name | Type | Description |
| ---- | ---- | ----------- |
| ―    | ―    | ―           |

---

## Returns

**`openssl::bn_ptr`**  
A smart pointer that owns a freshly allocated `BIGNUM*`. When the returned `bn_ptr` goes out of scope, its custom deleter calls `BN_free()` automatically.

---

## Exceptions / Errors

Depending on your project’s error‐handling policy, one of the following may occur:

- **`std::runtime_error`** if `BN_new()` returns `nullptr`, indicating an allocation failure.
- **`std::bad_alloc`** (or other allocation‐related exceptions) if the internal `bn_ptr` constructor fails to allocate resources for its control block.

> **Note:** If you prefer a no‐throw policy, simply check `bn_ptr.get() != nullptr` after calling `bn()` and handle the error accordingly.

---

## Examples

### Example 1: Basic BIGNUM allocation and initialization
```cpp
#include <openssl/bn.h>
#include "your_openssl_wrappers.hpp"  // where bn_ptr and bn() are defined
#include <stdexcept>
#include <iostream>

int main() {
    try {
        // Create a new BIGNUM wrapped in bn_ptr
        auto x = openssl::bn();
        if (!x) {
            throw std::runtime_error("Failed to allocate BIGNUM with BN_new()");
        }

        // Initialize x to zero
        if (!BN_zero(x.get())) {
            throw std::runtime_error("BN_zero() failed");
        }

        std::cout << "Successfully allocated and zeroed a BIGNUM." << std::endl;
    }
    catch (const std::exception& ex) {
        std::cerr << "Error: " << ex.what() << std::endl;
        return 1;
    }
    return 0;
}
```

### Example 2: Arithmetic with two BIGNUMs
```cpp
#include <openssl/bn.h>
#include "your_openssl_wrappers.hpp"
#include <stdexcept>
#include <iostream>

int main() {
    // Allocate three big numbers: a, b, and sum
    auto a   = openssl::bn();
    auto b   = openssl::bn();
    auto sum = openssl::bn();

    if (!a || !b || !sum) {
        throw std::runtime_error("BN_new() returned nullptr");
    }

    // Assign values to a and b
    BN_set_word(a.get(), 12345);
    BN_set_word(b.get(), 67890);

    // Compute sum = a + b
    if (!BN_add(sum.get(), a.get(), b.get())) {
        throw std::runtime_error("BN_add() failed");
    }

    // Print the result in decimal form
    char* dec_str = BN_bn2dec(sum.get());
    if (!dec_str) {
        throw std::runtime_error("BN_bn2dec() failed");
    }
    std::cout << "12345 + 67890 = " << dec_str << std::endl;
    OPENSSL_free(dec_str);
    
    return 0;
}
```

---

## Notes

- **Header & Library Requirements**  
  ```cpp
  #include <openssl/bn.h>
  ```
  Link against OpenSSL’s crypto library (e.g. `-lcrypto`).

- **Definition of `bn_ptr`**  
  Typically, in your wrapper namespace you will have something like:
  ```cpp
  namespace openssl {
      using bn_ptr = std::unique_ptr<BIGNUM, decltype(&BN_free)>;
  
      inline bn_ptr bn() {
          bn_ptr ptr(BN_new(), &BN_free);
          if (!ptr) {
              throw std::runtime_error("BN_new() failed");
          }
          return ptr;
      }
  }
  ```

- **Error Handling**  
  - You can adapt the error policy to your needs: either throw exceptions on allocation failure or return a null smart pointer and check errors manually.
  - Always verify that calls to OpenSSL functions (e.g. `BN_add`, `BN_mul`, `BN_bn2dec`) succeed before using their results.

- **Thread Safety**  
  - As with all OpenSSL data structures, BIGNUM objects themselves are *not* thread‐safe if shared across threads without external synchronization. However, each thread may use its own `bn_ptr` independently without concerns.

---

*End of `bn` documentation.*
```

# loadKeys

# `loadKeys`

```cpp
static std::vector<openssl::evp_pkey_ptr> loadKeys(std::string_view keyId);
```

---

## Overview

`loadKeys` is a helper function that loads one or more RSA public keys from a JSON specification file embedded in the Qt resource system. Given a **key identifier**, it locates a corresponding `*.json` file in the `:/org.kde.pim/kitinerary/rsp6/keys/` resource path, parses an array of Base64‑encoded RSA parameters (`n` and `e`), constructs OpenSSL `EVP_PKEY` objects for each entry, and returns them as a vector of smart pointers.

This mechanism is typically used in RSP‑6 (Rail Signaling Protocol 6) implementations—for example, to fetch the set of public keys published by an issuer for signature verification of ticket or passenger data.

---

## Syntax

```cpp
static std::vector<openssl::evp_pkey_ptr> loadKeys(std::string_view keyId);
```

---

## Parameters

| Name   | Type                   | Description                                                                                      |
| ------ | ---------------------- | ------------------------------------------------------------------------------------------------ |
| keyId  | `std::string_view`     | Identifier (file base name) of the key‐set to load. This value is concatenated into the Qt resource path `<keyId>.json`. |

---

## Return Value

| Type                                            | Description                                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `std::vector<openssl::evp_pkey_ptr>`             | A vector of smart pointers to `EVP_PKEY` objects, each representing an RSA public key loaded from the JSON file. <br>- **Empty vector** if the file cannot be opened or if no valid keys could be constructed. |

---

## Errors & Logging

The function uses Qt’s logging macros (`qDebug()`, `qWarning()`) and OpenSSL’s error strings to report issues:

| Condition                                                         | Logging / Behavior                                                                                               |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Resource JSON file cannot be opened                               | `qWarning() << "failed to open RSP-6 key file:" << keyFileName << keyFile.errorString();` <br>Returns empty vector |
| JSON is invalid or not an array                                   | No explicit warning; `QJsonDocument::fromJson(...).array()` yields an empty array → returns empty vector          |
| Missing or malformed `"n"`/`"e"` fields, invalid Base64 decoding   | Base64 decode produces empty byte-array → BIGNUM creation likely fails → EVP_PKEY creation will fail and be skipped|
| OpenSSL EVP_PKEY construction failure (`EVP_PKEY_fromdata` ≤ 0)     | `qWarning() << ERR_error_string(ERR_get_error(), nullptr);` <br>That key entry is skipped; loop continues          |

---

## Examples

### Example 1: Basic Key Loading & Inspection

```cpp
#include <QDebug>
#include <openssl/evp.h>
#include <iostream>

// Suppose loadKeys() is declared in KeyLoader.h
#include "KeyLoader.h"

int main()
{
    // Load all public keys for the "passenger-page" key set.
    auto keys = loadKeys("passenger-page");

    if (keys.empty()) {
        std::cerr << "⚠️  No public keys found for 'passenger-page'." << std::endl;
        return 1;
    }

    std::cout << "✅ Loaded " << keys.size() << " RSA public key(s)." << std::endl;
    for (const auto &pkey_ptr : keys) {
        // Query the key size in bits
        int bits = EVP_PKEY_get_bits(pkey_ptr.get());
        std::cout << "   • Key size: " << bits << " bits" << std::endl;
    }

    return 0;
}
```

---

### Example 2: Verifying a Message Signature

```cpp
#include <QDebug>
#include <openssl/evp.h>
#include <openssl/err.h>
#include <vector>
#include <string>

// Declaration of loadKeys()
std::vector<openssl::evp_pkey_ptr> loadKeys(std::string_view keyId);

// Helper to verify SHA‑256/ECDSA signature using a loaded EVP_PKEY
bool verifySignature(EVP_PKEY *pubKey,
                     const std::string &message,
                     const std::vector<unsigned char> &signature)
{
    bool ok = false;
    EVP_MD_CTX *mdctx = EVP_MD_CTX_new();
    if (!mdctx)
        return false;

    if (EVP_DigestVerifyInit(mdctx, nullptr, EVP_sha256(), nullptr, pubKey) == 1 &&
        EVP_DigestVerifyUpdate(mdctx, message.data(), message.size()) == 1 &&
        EVP_DigestVerifyFinal(mdctx, signature.data(), signature.size()) == 1) {
        ok = true;
    } else {
        unsigned long err = ERR_get_error();
        char buf[256] = {0};
        ERR_error_string_n(err, buf, sizeof(buf));
        qWarning("Signature verification failed: %s", buf);
    }

    EVP_MD_CTX_free(mdctx);
    return ok;
}

int main()
{
    // 1) Load the issuer's public keys
    auto pubKeys = loadKeys("ticket-issuer");
    if (pubKeys.empty()) {
        qWarning() << "No issuer public keys available – cannot verify ticket.";
        return -1;
    }

    // 2) Prepare the message and signature (example data)
    std::string ticketData = "UserID=12345;Timestamp=2023-08-01T12:00:00Z";
    std::vector<unsigned char> sig{/* raw signature bytes from the ticket */};

    // 3) Try verifying with the first available key
    if (verifySignature(pubKeys.front().get(), ticketData, sig)) {
        qDebug() << "✅ Ticket signature is valid.";
        return 0;
    } else {
        qDebug() << "❌ Ticket signature is invalid.";
        return -1;
    }
}
```

---

## Notes & Implementation Details

1. **Resource Path Convention**  
   The function assumes a Qt resource path of the form:  
   ```
   :/org.kde.pim/kitinerary/rsp6/keys/<keyId>.json
   ```
   where `<keyId>` is exactly the string passed in `keyId`.

2. **JSON Format**  
   The JSON file must contain an array of objects, each with two Base64‑encoded strings:  
   ```jsonc
   [
     {
       "n": "<Base64‑encoded RSA modulus>",
       "e": "<Base64‑encoded RSA exponent>"
     },
     ...
   ]
   ```

3. **OpenSSL 3.x Parameter API**  
   - Builds BIGNUM parameters (`n`, `e`) via `OSSL_PARAM_BLD`.
   - Uses `EVP_PKEY_fromdata()` to create an RSA public key without directly invoking legacy `RSA` structures.

4. **Error Handling Strategy**  
   - **File open failure** → Immediate return of an empty vector.  
   - **Per‑key construction errors** → Logged and skipped; other entries still processed.

5. **Smart Pointer Ownership**  
   - `openssl::evp_pkey_ptr` is assumed to be an RAII‐style wrapper that frees the `EVP_PKEY*` on destruction.

6. **Thread Safety & Caching**  
   - Loading is done on demand; if keys are requested frequently, consider caching the result externally.
   - Qt resource system is inherently thread‑safe for reads, but OpenSSL contexts should not be shared unsafely across threads.

---

## Potential Enhancements

- **Explicit JSON validation**: Log warnings if the JSON document is not an array or missing required fields.
- **Private‐key support**: Extend to load private keys if secure storage or decryption is required.
- **Configuration override**: Allow specifying an external directory or URL fallback if the resource is missing.
- **Key caching**: Avoid reparsing the JSON and rebuilding BIGNUMs on every call for the same `keyId`.

---

*End of Documentation*

# keyFile

```markdown
# `keyFile`

---

## Overview
The `keyFile` function is a simple factory-style helper that creates and returns a `QFile` object initialized with a given file name or file path. It does **not** open the file; it merely constructs the `QFile` wrapper so you can later open, read from, write to, or check the status of your key file as needed.

---

## Declaration

```cpp
#include <QFile>
#include <QString>

/**
 * @brief Constructs a QFile object for the specified key file name or path.
 *
 * @param keyFileName The name or absolute/relative path of the key file.
 * @return A QFile instance initialized with `keyFileName`. The file is not opened.
 */
QFile keyFile(const QString &keyFileName);
```

---

## Parameters

| Parameter     | Type          | Description                                                        |
| ------------- | ------------- | ------------------------------------------------------------------ |
| `keyFileName` | `QString`     | The file name or path (absolute or relative) to the key file.      |

---

## Returns

| Return Type | Description                                                                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `QFile`     | A `QFile` object constructed with the supplied `keyFileName`. The returned file object is **not opened**; call `open()` yourself. |

---

## Exceptions / Errors

- **Function Itself**  
  - Does **not** throw exceptions.
  - Simply returns a `QFile` object even if the path is invalid or the file does not exist.
- **Runtime Errors (when opening/reading/writing)**  
  - If you subsequently call `file.open(…)` on the returned `QFile`:
    - Returns `false` on failure (e.g., file does not exist, permission denied).
    - You can query `file.error()` or call `file.errorString()` to get human‑readable error information.

---

## Usage Examples

### Example 1: Open a key file for reading

```cpp
#include <QDebug>
#include <QFile>
#include <QString>

// Suppose you have a function keyFile(...) as declared above.
int main()
{
    QString path = "/etc/myapp/secret.key";
    QFile file = keyFile(path);

    if (!file.open(QIODevice::ReadOnly)) {
        qWarning() << "Failed to open key file:" << file.errorString();
        return -1;
    }

    QByteArray keyData = file.readAll();
    file.close();

    qDebug() << "Key data loaded (" << keyData.size() << " bytes)";
    // ... process keyData ...
    return 0;
}
```

### Example 2: Check existence and file size without opening

```cpp
#include <QDebug>
#include <QFile>
#include <QString>

int main()
{
    QString keyPath = "config/app.key";
    QFile keyFileObj = keyFile(keyPath);

    if (!keyFileObj.exists()) {
        qDebug() << "Key file does not exist at" << keyPath;
    } else {
        qDebug() << "Key file found. Size:" << keyFileObj.size() << "bytes";
    }

    // You can still open it later if needed:
    // keyFileObj.open(QIODevice::ReadOnly);
    return 0;
}
```

---

## Notes

- **No Automatic Opening**  
  The returned `QFile` is merely constructed; you must explicitly call one of the `open()` overloads (e.g., `ReadOnly`, `WriteOnly`, etc.) before performing I/O.
- **Path Handling**  
  - Relative paths are resolved against the current working directory.
  - For robust path handling, consider using `QDir` or `QStandardPaths` to build absolute paths.
- **Thread Safety**  
  Individual `QFile` instances should not be accessed concurrently from multiple threads. If you need cross‑thread file access, use proper synchronization or separate `QFile` instances per thread.
- **Ownership**  
  The caller takes ownership of the returned `QFile` object. It will be destroyed (and the file closed if still open) when it goes out of scope.

---

## See Also

- [`QFile` Class Reference](https://doc.qt.io/qt-5/qfile.html)
- [`QIODevice`](https://doc.qt.io/qt-5/qiodevice.html)
- [`QDir`](https://doc.qt.io/qt-5/qdir.html)
- [`QStandardPaths`](https://doc.qt.io/qt-5/qstandardpaths.html)
```

---

### Implementation Snippet

For completeness, here is a possible implementation of the `keyFile` function:

```cpp
#include <QFile>
#include <QString>

QFile keyFile(const QString &keyFileName)
{
    return QFile(keyFileName);
}
```

This minimal implementation simply forwards the file name to the `QFile` constructor. You can expand it with logging, path normalization, or other policies as your application requires.

# param_bld

# `param_bld`

```cpp
#include <openssl/param_build.h>
#include <openssl/param_build.hpp>  // For the C++ RAII wrapper

/**
 * @brief Creates a new OpenSSL parameter builder (`OSSL_PARAM_BLD`) wrapped
 *        in a RAII smart‐pointer.
 *
 * This helper function wraps the raw `OSSL_PARAM_BLD_new()` call in an
 * `openssl::ossl_param_bld_ptr`, ensuring that `OSSL_PARAM_BLD_free()`
 * is automatically called when the builder goes out of scope.
 *
 * @return openssl::ossl_param_bld_ptr
 *         A unique‐pointer managing a newly allocated `OSSL_PARAM_BLD` object.
 *         If the allocation fails, the pointer will be null (or an exception
 *         is thrown—see Exceptions/Errors below).
 *
 * @throws std::runtime_error
 *         If `OSSL_PARAM_BLD_new()` returns a null pointer (out‐of‐memory or
 *         internal OpenSSL failure).
 */
inline openssl::ossl_param_bld_ptr param_bld()
{
    openssl::ossl_param_bld_ptr bld(OSSL_PARAM_BLD_new());
    if (!bld) {
        throw std::runtime_error("param_bld(): failed to allocate OSSL_PARAM_BLD");
    }
    return bld;
}
```

---

## Overview

`param_bld` is a thin C++ wrapper that creates and returns an OpenSSL parameter‐builder object (`OSSL_PARAM_BLD*`) managed by an RAII smart pointer (`openssl::ossl_param_bld_ptr`). This ensures:

- Automated cleanup (`OSSL_PARAM_BLD_free`) when the builder goes out of scope.
- Clear ownership semantics in modern C++ codebases.
- Simplified error handling when setting up parameters for OpenSSL 3.x APIs.

Use this builder to accumulate name/value/type triplets and then convert them to an `OSSL_PARAM*` array for passing to OpenSSL functions.

---

## Parameters

This function has **no** input parameters.

| Parameter | Type | Description |
|:---------:|:----:|:------------|
| —         | —    | No parameters. The function simply wraps `OSSL_PARAM_BLD_new()`. |

---

## Returns

| Return Type                    | Description                                                                                       |
|:-------------------------------|:--------------------------------------------------------------------------------------------------|
| `openssl::ossl_param_bld_ptr`  | A `std::unique_ptr<OSSL_PARAM_BLD, decltype(&OSSL_PARAM_BLD_free)>` managing the builder object. |

- If memory allocation succeeds, you receive a valid builder.
- If allocation fails (or OpenSSL refuses to create the builder), a null pointer is returned (and/or a `std::runtime_error` is thrown, see Exceptions/Errors).

---

## Exceptions / Errors

| Exception Type        | Condition                                                                                   |
|:----------------------|:--------------------------------------------------------------------------------------------|
| `std::runtime_error`  | Thrown when `OSSL_PARAM_BLD_new()` returns `nullptr` (out‐of‐memory or OpenSSL internal error). |

> **Note**: Depending on your project’s exception‐policy, you can catch this exception or check the returned pointer for null before proceeding.

---

## Examples

### Example 1 – Building Integer and String Parameters

```cpp
#include <openssl/param_build.hpp>
#include <openssl/param_construct.h>  // for OSSL_PARAM_BLD_push, OSSL_PARAM_BLD_to_param
#include <stdexcept>

void generate_rsa_key_with_builder()
{
    // 1. Create the builder
    auto bld = param_bld();

    // 2. Prepare parameter values
    int key_bits = 2048;
    const char* pub_exp_str = "65537";

    // 3. Push parameters into the builder
    if (OSSL_PARAM_BLD_push_uint(bld.get(), "bits", &key_bits, sizeof(key_bits)) <= 0 ||
        OSSL_PARAM_BLD_push_utf8_string(bld.get(), "pubexp", const_cast<char*>(pub_exp_str), 0) <= 0)
    {
        throw std::runtime_error("Failed to push builder parameters");
    }

    // 4. Finalize into an OSSL_PARAM array
    OSSL_PARAM* params = OSSL_PARAM_BLD_to_param(bld.get());
    if (!params)
        throw std::runtime_error("Failed to convert builder to OSSL_PARAM array");

    // 5. Use 'params' in key-generation call, then free it when done
    //    e.g. EVP_PKEY* pkey = EVP_PKEY_new();
    //          EVP_PKEY_keygen_init(ctx);
    //          EVP_PKEY_keygen_set_params(ctx, params);
    //          EVP_PKEY_keygen(ctx, &pkey);
    //          OSSL_PARAM_free(params);
}

```

---

### Example 2 – Assembling Digest Algorithm Parameters

```cpp
#include <openssl/param_build.hpp>
#include <openssl/param_construct.h>  // for OSSL_PARAM_BLD_push and to_param
#include <vector>
#include <iostream>

void configure_digest_with_salt()
{
    // 1. Instantiate builder
    auto bld = param_bld();

    // 2. Define salt and digest size
    unsigned char salt[16] = { /* random bytes */ };
    int digest_len = 32;  // e.g. for SHA-256

    // 3. Push salt and length
    if (OSSL_PARAM_BLD_push_octet_string(bld.get(), "salt", salt, sizeof(salt)) <= 0 ||
        OSSL_PARAM_BLD_push_int(bld.get(), "digest_len", &digest_len, sizeof(digest_len)) <= 0)
    {
        std::cerr << "Error: unable to set digest parameters\n";
        return;
    }

    // 4. Finalize and consume
    OSSL_PARAM* alg_params = OSSL_PARAM_BLD_to_param(bld.get());
    if (!alg_params) {
        std::cerr << "Error: failed to build OSSL_PARAM array\n";
        return;
    }

    // 5. Pass 'alg_params' to your digest init call...
    //    EVP_DigestInit_ex2(md_ctx, EVP_sha256(), alg_params);

    // 6. Clean up
    OSSL_PARAM_free(alg_params);
}
```

---

## Notes

- **OpenSSL Version:**  
  Requires OpenSSL 3.0 or later. The `OSSL_PARAM_BLD` API is not available in OpenSSL 1.1.x.

- **Header Files:**  
  ```cpp
  #include <openssl/param_build.h>      // C API: OSSL_PARAM_BLD_*
  #include <openssl/param_build.hpp>    // C++ wrapper: openssl::ossl_param_bld_ptr
  ```

- **RAII Wrapper:**  
  `openssl::ossl_param_bld_ptr` is typically defined as:
  ```cpp
  using ossl_param_bld_ptr =
      std::unique_ptr<OSSL_PARAM_BLD, decltype(&OSSL_PARAM_BLD_free)>;
  ```
  This alias automatically calls `OSSL_PARAM_BLD_free()` when it goes out of scope.

- **Thread Safety:**  
  Each builder instance (`OSSL_PARAM_BLD*`) is independent. Construction and destruction are thread‐safe, but concurrent pushes on the **same** builder object require external synchronization.

- **Finalization:**  
  After pushing all desired parameters, use `OSSL_PARAM_BLD_to_param()` to obtain a null‐terminated array of `OSSL_PARAM` structs, which must be freed via `OSSL_PARAM_free()` once consumed.

- **Error Handling:**  
  Always check for `nullptr` (or catch the thrown exception) right after calling `param_bld()`. Likewise, check return values of `OSSL_PARAM_BLD_push*()` and `OSSL_PARAM_BLD_to_param()` to handle any allocation errors or mis‐typed parameters.

---

*End of Documentation*

# decode

# `decode`

## Overview
`Rsp6Decoder::decode` is responsible for validating and decrypting an RSP-6 payload encoded in a custom, issuer-specific transport format. It verifies the version signature, locates the corresponding issuer RSA public keys, removes the base-26 transport encoding, and attempts RSA signature/recovery using each key until a decrypted payload is recovered and depadded. This function is typically used to obtain the raw, signed payload embedded in an RSP-6 (Rail Signaling Protocol 6) response message.

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `data` | `const QByteArray &` | The raw RSP-6 message to decode. Expected to start with the version prefix `"06"` and contain enough data (at least 20 bytes) for the protocol metadata, including a two-byte key identifier and a base-26 encoded payload that follows. |

## Returns
| Type | Description |
| ---- | ----------- |
| `QByteArray` | The decrypted and depadded payload extracted from the RSP-6 message. Returns an empty `QByteArray` if the message is invalid, no matching keys are found, or decryption/depadding fails for every candidate key. |

## Exceptions / Errors
`decode` itself does not throw exceptions. Instead, it uses Qt logging plus the following implicit failure modes:

1. **Invalid input**  
   - Input shorter than 20 bytes or not prefixed with `"06"` → early return empty array.
2. **Key loading failure**  
   - `loadKeys` returns an empty vector (missing/invalid JSON, unknown issuer) → warning logged, empty result.
3. **Base-26 decoding failure**  
   - `decodeBase45Backward` returns invalid data (malformed characters or internal failure) → subsequent decryption attempts fail and ultimately return an empty array.
4. **RSA recovery/padding failure**  
   - Every loaded key fails in `EVP_PKEY_verify_recover` or both PKCS#1 type 1/type 2 depadders return ≤ 0 → function returns empty array after exhausting keys.

Qt’s `qWarning()` is used for key-related issues, and OpenSSL errors propagate silently through return values.

## Examples

### Example 1: Basic payload extraction
```cpp
#include <QByteArray>
#include <QDebug>

// Suppose decoder is already instantiated.
Rsp6Decoder decoder;
QByteArray rsp6Message = ...; // e.g., received from a scanner

QByteArray payload = decoder.decode(rsp6Message);
if (payload.isEmpty()) {
    qWarning() << "Failed to decode RSP-6 message";
} else {
    qDebug() << "Decoded payload:" << payload.toHex();
}
```
This example reads a binary RSP-6 message, decodes it, and prints the raw payload in hexadecimal form if successful.

### Example 2: Integrating with ticket flow
```cpp
void handleScan(const QByteArray &scanData)
{
    Rsp6Decoder decoder;
    QByteArray ticketPayload = decoder.decode(scanData);

    if (ticketPayload.isEmpty()) {
        throw std::runtime_error("RSP-6 payload could not be decrypted");
    }

    // The payload contains structured ticket information (e.g., protobuf/CBOR).
    Ticket ticket = TicketParser::fromData(ticketPayload);
    processTicket(ticket);
}
```
Here, `decode` is used inside a ticket processing routine. If decoding succeeds, the payload is handed over to a parser; otherwise, the function signals an error.

## Notes
- **Version & Size Check**: The first validation step ensures the data begins with `"06"` and contains at least the minimum header (20 bytes). This guards against truncated or incompatible messages.
- **Issuer Key Selection**: Bytes 13–14 of the message specify the issuer’s key identifier. `loadKeys` loads one or more RSA public keys from `:/org.kde.pim/kitinerary/rsp6/keys/<keyId>.json`. Multiple keys allow smooth key rotation.
- **Base-26 Decoding**: The payload starting at byte 15 is decoded via `decodeBase45Backward`, which maps characters `A`–`Z` (treated as big-endian base-26 digits, processed from right to left) into the binary blob that the issuer signed.
- **RSA Signature Recovery**: For each key:
  1. `EVP_PKEY_verify_recover` performs the RSA operation without knowing the precise padding beforehand.
  2. The code tries both PKCS#1 type 1 and type 2 depadding functions (`RSA_padding_check_PKCS1_type_1` / `_type_2`) against the recovered blob.
  3. If one padding type succeeds, the depadded result is immediately returned.
- **Depadding Strategy**: Both padding types are attempted because not every message uses the same padding scheme. This brute-force approach ensures maximum compatibility.
- **Failure Behavior**: If all keys fail to decrypt or depad (e.g., due to key mismatch or message tampering), `decode` returns an empty `QByteArray`, leaving it to the caller to handle the error.
- **Threading**: `Rsp6Decoder` uses OpenSSL contexts per key. Ensure not to share the same `EVP_PKEY_CTX` across threads without synchronization. Qt and OpenSSL must be initialized appropriately before calling this method.
- **Dependencies**:
  - `loadKeys` – resolves issuer key files within Qt resources.
  - `decodeBase45Backward` – reverses the transport encoding applied to the encrypted payload.

These considerations make `decode` suitable for secure, issuer-locked extraction of ticket or credential data in the RSP-6 protocol stack.