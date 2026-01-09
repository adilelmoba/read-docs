# PopplerGlobalParams

# `PopplerGlobalParams` Constructor

## Overview

The `PopplerGlobalParams` constructor provides RAII‐style management of Poppler’s global parameter object (`GlobalParams`). On construction, it ensures that a valid `GlobalParams` instance exists (allocating one if necessary) and then installs it as the library’s active global parameters. The previously active parameters are saved in a member variable for later restoration (typically in the destructor).

This pattern allows multiple scopes or modules to temporarily override Poppler’s global settings and guarantees that the original settings are restored automatically when the `PopplerGlobalParams` object goes out of scope.

---

## Definition

```cpp
// In PopplerGlobalParams.cpp

PopplerGlobalParams::PopplerGlobalParams()
{
    if (!s_globalParams) {
        // First‐time initialization of the global params singleton
        s_globalParams = std::make_unique<GlobalParams>();
    }

    // Swap pointers to activate the new global params
    std::swap(globalParams, m_prev);
    std::swap(s_globalParams, globalParams);
}
```

---

## Syntax

```cpp
PopplerGlobalParams::PopplerGlobalParams();
```

### Parameters

This constructor takes **no parameters**.

### Return Value

Constructors do not return values.

---

## Exceptions

| Exception Type     | Conditions                                                                 |
| :----------------- | :------------------------------------------------------------------------- |
| `std::bad_alloc`   | Thrown if memory allocation fails during `std::make_unique<GlobalParams>()`. |
| None               | `std::swap` operations are `noexcept`.                                     |

---

## Examples

### Example 1: Basic Scoped Initialization

```cpp
#include <poppler/GlobalParams.h>
#include "PopplerGlobalParams.h"

void renderPdf(const std::string &filename) {
    // Install Poppler global params for this scope
    PopplerGlobalParams paramsGuard;

    // Now `globalParams` is guaranteed to be valid.
    std::unique_ptr<poppler::document> doc =
        poppler::document::load_from_file(filename);
    if (doc) {
        // Render, extract text, etc.
    }
} // paramsGuard destructor restores the previous globalParams automatically
```

### Example 2: Integrating with Custom GlobalParams

```cpp
#include <poppler/GlobalParams.h>
#include "PopplerGlobalParams.h"

// A subclass that tweaks the default DPI and enables font subsetting.
class CustomGlobalParams : public GlobalParams {
public:
    CustomGlobalParams() {
        setDpi(150);
        setFontSubsetting(true);
    }
};

void convertPdfToImages(const std::string &filename) {
    // Ensure our custom settings are in effect for this scope
    // First, ensure s_globalParams points to our derived type:
    s_globalParams = std::make_unique<CustomGlobalParams>();

    // Now install it via RAII guard:
    PopplerGlobalParams customGuard;

    // Poppler will now use CustomGlobalParams internally:
    auto doc = poppler::document::load_from_file(filename);
    // …perform image conversion…
} // customGuard destructor restores the original globalParams
```

---

## Notes & Implementation Details

- **`s_globalParams`**  
  A private static `std::unique_ptr<GlobalParams>` that holds the “next” GlobalParams instance to install.  
- **`globalParams`**  
  A (typically) global pointer used by Poppler internals to fetch the active `GlobalParams`.
- **`m_prev`**  
  A member pointer that stores the previously active `globalParams` for restoration.
- **RAII Safety**  
  By swapping pointers in the constructor (and swapping them back in the destructor), this class ensures strong exception safety and automatic cleanup—no manual restore is required.
- **Threading Considerations**  
  Poppler’s global parameters are process‑wide. Use care when invoking this in multi‑threaded contexts; changes apply globally.
- **No Copy/Move**  
  Copying or moving `PopplerGlobalParams` would break the pointer‐swap logic. The copy/move constructors and assignment operators are typically deleted.

---

*End of documentation.*