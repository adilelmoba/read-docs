# ticketTokenType

```markdown
# `Ticket::ticketTokenType`

```cpp
Token::TokenType Ticket::ticketTokenType() const;
```

---

## Overview

Retrieves the classification of the token stored in this `Ticket` object. Internally, this method delegates to the static helper `Token::tokenType()`, passing along the raw token value held in the private implementation (`d->ticketToken`). Use this to determine how the token should be interpreted (for example, access token, refresh token, single‑use token, etc.).

---

## Parameters

This method does **not** take any parameters.

| Parameter | Type | Description |
| :-------- | :--- | :---------- |
| —         | —    | No parameters. |

---

## Returns

| Return Type           | Description                                                                                  |
| :-------------------- | :------------------------------------------------------------------------------------------- |
| `Token::TokenType`    | Enumeration value indicating the type/category of the ticket’s token. See `Token::TokenType` for possible values (e.g., `Access`, `Refresh`, `Unknown`, etc.). |

---

## Exceptions / Error Handling

- This method itself does **not** throw exceptions.
- Any error behavior (for example, if the raw token string is malformed) is governed by `Token::tokenType(const std::string&)`.  
  Refer to the documentation of `Token::tokenType()` for details on how invalid or unrecognized tokens are handled.

---

## Examples

### Example 1: Simple retrieval and logging

```cpp
#include <iostream>
#include "Ticket.h"
#include "Token.h"

void logTicketInfo(const Ticket& ticket)
{
    Token::TokenType type = ticket.ticketTokenType();
    std::cout << "Ticket token type: "
              << Token::tokenTypeName(type)  // assume helper to get a string name
              << std::endl;
}

// Usage:
Ticket myTicket = TicketManager::instance().createTicket("XyZ123");
logTicketInfo(myTicket);
```

### Example 2: Filtering tickets by a specific token type

```cpp
#include <algorithm>
#include "Ticket.h"
#include "Token.h"

std::vector<Ticket> filterRefreshTokens(const std::vector<Ticket>& allTickets)
{
    std::vector<Ticket> result;
    std::copy_if(
        allTickets.begin(),
        allTickets.end(),
        std::back_inserter(result),
        [](const Ticket& t) {
            return t.ticketTokenType() == Token::TokenType::Refresh;
        }
    );
    return result;
}

// Usage:
auto tickets = TicketManager::instance().listTickets();
auto refreshTickets = filterRefreshTokens(tickets);
std::cout << "Found " << refreshTickets.size() << " refresh tokens.\n";
```

---

## Notes

- **Delegation**: This method is a thin wrapper around `Token::tokenType(d->ticketToken)`. Any changes to token‐type logic in `Token::tokenType` will automatically apply here.
- **Const correctness**: Marked `const` since it does not modify the `Ticket` object.
- **Complexity**: `O(1)` — simply calls a static helper and returns an enum.
- **Thread safety**: Safe to call concurrently as long as no other thread is modifying the same `Ticket` instance (i.e., its private data member `d->ticketToken`).
- **PIMPL requirement**: Relies on the private member pointer `d` being properly initialized. Calling on a moved‑from or uninitialized `Ticket` instance is undefined behavior.

---
```

# ticketTokenData

```markdown
# `Ticket::ticketTokenData`

Retrieves the raw token data associated with this ticket.

---

## Overview

`ticketTokenData` is a constant member function of the `Ticket` class that returns the raw token payload (wrapped in a `QVariant`) associated with the ticket’s internal token object. Internally, it delegates to `Token::tokenData()` to extract a `QVariant` representation of the token’s internal data.

---

## Declaration

```cpp
QVariant Ticket::ticketTokenData() const;
```

---

## Parameters

This method does not take any parameters.

| Name | Type      | Description              |
| ---- | --------- | ------------------------ |
| —    | —         | No parameters required.  |

---

## Return Value

| Type       | Description                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------- |
| `QVariant` | A `QVariant` encapsulating the internal token data for this ticket. Depending on how the token was constructed, this might be a string, a byte array, a number, or even a custom-serialized Qt type. |

---

## Exceptions / Error Handling

This function does not throw any exceptions on its own. However, keep in mind:

- If `d->ticketToken` is in an invalid or uninitialized state, the returned `QVariant` may be default-constructed (i.e., invalid).
- Any error or boundary checks must be performed by the caller if they expect a specific type or validity guarantee.

---

## Examples

### 1. Basic retrieval of a string-based token

```cpp
#include <QVariant>
#include "Ticket.h"

void printTicketToken(const Ticket &myTicket)
{
    QVariant tokenVar = myTicket.ticketTokenData();
    if (tokenVar.isValid() && tokenVar.canConvert<QString>()) {
        QString tokenString = tokenVar.toString();
        qDebug() << "Ticket token (string):" << tokenString;
    } else {
        qDebug() << "Ticket token is invalid or not a string.";
    }
}
```

### 2. Handling a byte-array token (e.g., binary or serialized data)

```cpp
#include <QByteArray>
#include <QVariant>
#include "Ticket.h"

void processBinaryToken(const Ticket &ticket)
{
    QVariant var = ticket.ticketTokenData();
    if (var.canConvert<QByteArray>()) {
        QByteArray rawData = var.toByteArray();
        // Deserialize or process binary payload...
        parseBinaryPayload(rawData);
    } else {
        qWarning() << "Expected a QByteArray token, but received:" << var.typeName();
    }
}
```

---

## Notes

- **Pimpl Idiom**  
  The `Ticket` class appears to use the Pimpl (pointer-to-implementation) pattern (`d->ticketToken`). This function simply forwards to `Token::tokenData()`, isolating implementation details from the public API.

- **Type Flexibility**  
  Since the return value is a `QVariant`, the caller must know or check the underlying type (`QString`, `QByteArray`, `int`, custom Qt metatype, etc.) before converting.

- **Thread Safety**  
  This accessor is `const`, but thread-safety depends on how `Ticket` and its internal `Token` are managed. Ensure proper synchronization if accessing the same `Ticket` from multiple threads.

- **Performance**  
  Converting to/from `QVariant` may incur a small overhead. Cache or convert once if you need repeated access to the same token data.

---
```