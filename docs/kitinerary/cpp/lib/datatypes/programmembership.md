# tokenType

# `ProgramMembership::tokenType`

Retrieves the underlying token type for this program membership instance by delegating to the `Token::tokenType()` helper.

---

## Overview

The `tokenType()` method returns the classification of the stored authentication token associated with a `ProgramMembership` object. Internally, it forwards the call to the static helper `Token::tokenType()`, passing in the raw token string held in the private data (PIMPL) of the `ProgramMembership` instance.

This allows client code to quickly determine whether the token is, for example, an OAuth bearer token, a refresh token, or another custom token type.

---

## Signature

```cpp
Token::TokenType ProgramMembership::tokenType() const;
```

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| —         | —    | — |

---

## Returns

| Return Type           | Description                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `Token::TokenType`    | An enum value representing the category of the currently stored token.                          |

---

## Exceptions / Errors

This function is guaranteed not to throw any C++ exceptions:

- If the stored token is empty or unrecognized, `Token::tokenType(...)` will typically return a sentinel value (e.g. `Token::Unknown` or `Token::Invalid`) as defined by the `Token::TokenType` enumeration.  
- No other error conditions are expected.

---

## Examples

### Example 1: Simple `switch` on token type

```cpp
#include "ProgramMembership.h"
#include "Token.h"

void handleMembership(const ProgramMembership& membership)
{
    switch (membership.tokenType())
    {
        case Token::Bearer:
            std::cout << "Using Bearer token for API access." << std::endl;
            break;
        case Token::Refresh:
            std::cout << "Using Refresh token to obtain a new access token." << std::endl;
            break;
        case Token::Session:
            std::cout << "Session token in use." << std::endl;
            break;
        default:
            std::cout << "Unknown or invalid token type." << std::endl;
            break;
    }
}
```

### Example 2: Conditional logic based on token type

```cpp
#include "ProgramMembership.h"
#include "Token.h"

bool ensureValidAccess(const ProgramMembership& membership)
{
    if (membership.tokenType() != Token::Bearer)
    {
        // Attempt to refresh or reauthenticate
        std::cerr << "Invalid token type for direct access. Refresh required." << std::endl;
        return false;
    }

    // Proceed with API call using the bearer token
    performApiCall(membership.token());
    return true;
}
```

---

## Notes

- **PIMPL pattern**: Internally, `ProgramMembership` uses the private implementation pointer `d` to store the raw token string (`d->token`). Clients of `ProgramMembership` do not need to know about this detail.
- **Const-correctness**: This method is marked `const`, guaranteeing it will not modify the state of the `ProgramMembership` instance.
- **Extensibility**: If you add new token types to your system, simply extend the `Token::TokenType` enum and update the implementation of `Token::tokenType()` accordingly. The `ProgramMembership::tokenType()` wrapper will continue to function without changes.
- **Thread safety**: Calling `tokenType()` is read‑only and thus safe to invoke concurrently on the same `ProgramMembership` instance, assuming the underlying data isn’t being modified simultaneously elsewhere.

# tokenData

# `ProgramMembership::tokenData`

Retrieves the serialized token data associated with a `ProgramMembership`. Internally, this method forwards the call to `Token::tokenData()` and returns the result as a `QVariant`. The returned variant typically holds a map or JSON‐like structure representing all relevant token fields.

---

## Declaration

```cpp
QVariant ProgramMembership::tokenData() const;
```

---

## Overview

`ProgramMembership::tokenData()` provides a convenient, read‐only access point to obtain the underlying token’s data for a given program membership. This data can be used for debugging, logging, serialization, or passing into QML/JavaScript layers.

---

## Parameters

This member function does **not** take any parameters.

| Name | Type | Description |
|:----:|:----:|:-----------:|
| —    | —    | —           |

---

## Returns

| Type     | Description                                                                                         |
|:--------:|-----------------------------------------------------------------------------------------------------|
| `QVariant` | A `QVariant` encapsulating the token’s data. Typically, this is a `QVariantMap` (or JSON object) containing all relevant token fields (e.g., issuer, subject, expiration). If the internal token is invalid or not set, an invalid/empty `QVariant` is returned. |

---

## Exceptions / Errors

- This function is guaranteed **not** to throw C++ exceptions.
- If the underlying token pointer is null or the token has not been initialized, the method returns an invalid `QVariant`. Always validate the returned variant before use.

---

## Examples

### Example 1: Inspecting token data in C++

```cpp
#include <QVariant>
#include <QVariantMap>
#include <QDebug>

// Assume pm is a valid ProgramMembership object
ProgramMembership pm = /* … obtain membership … */;

// Retrieve token data
QVariant variantData = pm.tokenData();

// Safely convert to a map and inspect fields
if (variantData.canConvert<QVariantMap>()) {
    QVariantMap tokenMap = variantData.toMap();
    qDebug() << "Token Issuer:" << tokenMap.value("issuer").toString();
    qDebug() << "Token Expires At:" << tokenMap.value("expiresAt").toDateTime();
} else {
    qWarning() << "Failed to retrieve valid token data.";
}
```

---

### Example 2: Exposing token data to QML

```cpp
// In your C++ class header
class MyController : public QObject {
    Q_OBJECT
    Q_PROPERTY(QVariant tokenData READ tokenData NOTIFY tokenDataChanged)
public:
    explicit MyController(QObject *parent = nullptr);

    QVariant tokenData() const { return m_programMembership.tokenData(); }

signals:
    void tokenDataChanged();

private:
    ProgramMembership m_programMembership;
};

// In QML (MyView.qml)
import QtQuick 2.15
import QtQuick.Controls 2.15

Rectangle {
    width: 400; height: 200

    Text {
        id: tokenInfo
        text: {
            var data = controller.tokenData;
            return data.issuer + " (expires: " + data.expiresAt + ")";
        }
        anchors.centerIn: parent
    }
}
```

---

## Notes

- **Implementation Detail**  
  This method is a thin wrapper around the static helper:
  ```cpp
  QVariant Token::tokenData(const QSharedPointer<Token> &token);
  ```
  The real serialization logic lives in `Token::tokenData()`, which assembles a QVariant‐compatible structure.

- **Thread Safety**  
  Being a `const` member function, `tokenData()` does not modify the `ProgramMembership` instance. However, ensure that the underlying `Token` object is not mutated concurrently on other threads.

- **Performance**  
  Returning `QVariant` by value incurs a shallow copy (implicit sharing). The actual data is copied only on write, so this call is relatively inexpensive unless you alter the returned structure.

- **Validation**  
  Always check `QVariant::isValid()` or `QVariant::canConvert<YourExpectedType>()` before unpacking to avoid runtime errors.

---

## See Also

- [`Token::tokenData(const QSharedPointer<Token>&)`](#) – Core serialization functionality for token objects.  
- [`QVariant`](https://doc.qt.io/qt-5/qvariant.html) – Qt container for dynamically typed values.  

---

*Document generated for `ProgramMembership::tokenData()` – a part of the Program Membership token management API.*