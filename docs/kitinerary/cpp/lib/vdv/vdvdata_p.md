# headerSize

```markdown
# `headerSize`

---

## Overview

Computes the total size (in bytes) of the certificate header by combining the fixed-size `VdvCertificateKey` structure with the dynamically determined OID length, and then subtracting one byte to satisfy the VDV certificate encoding rules.

This method is typically used when building or parsing a VDV (Virtual Data Vault) certificate to know exactly how many header bytes must be read or written.

---

## Declaration

```cpp
inline uint8_t headerSize() const;
```

---

## Parameters

This member function takes **no** parameters.

---

## Returns

| Type     | Description                                                                                  |
|:---------|:---------------------------------------------------------------------------------------------|
| `uint8_t`| The total header size in bytes: `sizeof(VdvCertificateKey)` + `oidSize()` − 1.              |

---

## Exceptions / Errors

This function is `noexcept` and does **not** throw any C++ exceptions. However, because the return type is an unsigned 8‑bit integer (`uint8_t`), an underflow or overflow wrap‑around can occur if the computed value exceeds the range `[0, 255]`. In well-formed VDV certificates, this should never happen.

---

## Examples

### Example 1: Retrieving and printing the header size

```cpp
#include <iostream>
// Assume Certificate is a class that implements headerSize() and oidSize()
Certificate cert;
std::cout << "Certificate header size is: "
          << static_cast<int>(cert.headerSize())
          << " bytes." << std::endl;
```

### Example 2: Reserving buffer space for serialization

```cpp
#include <vector>
// Assume MyVdvCert wraps a VDV certificate and provides headerSize() and serialize()
MyVdvCert myCert;

// Determine how many bytes we need for the header portion
uint8_t hdrLen = myCert.headerSize();

// Reserve space up front
std::vector<uint8_t> buffer;
buffer.reserve(hdrLen + myCert.payloadSize());

// Serialize header into buffer
myCert.serializeHeader(buffer);

// ... then serialize the rest of the certificate
myCert.serializePayload(buffer);
```

---

## Notes

1. **Inline implementation**  
   The function is marked `inline` to eliminate call overhead, since the calculation is trivial.
2. **Subtracting one byte**  
   The `- 1` adjustment accounts for the fact that the first byte of the OID encoding is already counted in the `VdvCertificateKey` structure according to the VDV certificate format specification.
3. **Dependency on `oidSize()`**  
   This method assumes `oidSize()` returns the correct number of bytes for the Object Identifier portion. Ensure `oidSize()` is implemented and returns a valid length before calling `headerSize()`.
4. **Range limitations**  
   As the return type is `uint8_t`, keep header lengths below 256 bytes to avoid wrap‑around. If larger headers are possible, consider using a wider integer type or performing bounds checking.
```