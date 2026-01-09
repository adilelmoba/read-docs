# applyPrice

# `applyPrice`

A static utility function that injects pricing information into a Qt JavaScript object (`QJSValue`). It takes a `PriceFinder::Result` (containing price value and currency) and, if the target `QJSValue` is an object, sets two properties on it: `totalPrice` and `priceCurrency`.

---

## Overview

The `applyPrice` function bridges C++ price‐finding logic with a JavaScript/QML context. Given a `PriceFinder::Result` (which typically holds a monetary amount and its currency code) and a `QJSValue` (the JS object to annotate), it populates the JS object with the following properties:

- **`totalPrice`**: The numeric/string representation of the price.
- **`priceCurrency`**: The ISO 4217 currency code (e.g., “USD”, “EUR”).

If the provided `QJSValue` is not an object, the function silently returns without any side effects.

---

## Function Signature

```cpp
static void applyPrice(const PriceFinder::Result &price, QJSValue obj);
```

---

## Parameters

| Name   | Type                                 | Description                                                                          |
| ------ | ------------------------------------ | ------------------------------------------------------------------------------------ |
| `price`| `const PriceFinder::Result &`        | Reference to a structure containing the price value and currency.                    |
| `obj`  | `QJSValue`                           | A Qt JavaScript value. If `obj.isObject()` is `true`, `totalPrice` and `priceCurrency` will be set on it. |

> **Note:**  
> It is the caller’s responsibility to ensure `obj` originates from a valid `QJSEngine` (or `QQmlEngine`) and has not been invalidated.

---

## Returns

```cpp
void
```

- This function does not return a value.  
- If `obj.isObject()` returns `false`, the function exits early without setting any properties.

---

## Exceptions / Errors

- **No exceptions thrown.**  
- **No error codes returned.**  
- Any misuse (for example, passing a non‐object `QJSValue`) simply results in a no‐op.

---

## Examples

### Example 1: Applying price in C++ before passing to QML

```cpp
#include <QCoreApplication>
#include <QJSEngine>
#include <QJSValue>
#include "PriceFinder.h"
#include "PriceUtils.h"  // Assume applyPrice is declared here

int main(int argc, char *argv[])
{
    QCoreApplication app(argc, argv);

    // 1. Simulate a price lookup
    PriceFinder::Result result;
    result.value    = QStringLiteral("49.95");
    result.currency = QStringLiteral("USD");

    // 2. Create a JS object in a QJSEngine
    QJSEngine engine;
    QJSValue jsObj = engine.newObject();

    // 3. Annotate the JS object with price information
    PriceUtils::applyPrice(result, jsObj);

    // 4. Read back the properties for demonstration
    qDebug() << "Total Price:"    << jsObj.property("totalPrice").toString();
    qDebug() << "Price Currency:" << jsObj.property("priceCurrency").toString();

    return app.exec();
}
```

### Example 2: Integrating `applyPrice` with a QML-exposed helper

```cpp
// PriceHelper.h
#include <QObject>
#include <QJSEngine>
#include <QJSValue>
#include "PriceFinder.h"

class PriceHelper : public QObject
{
    Q_OBJECT
public:
    explicit PriceHelper(QObject *parent = nullptr) : QObject(parent) {}

    Q_INVOKABLE QJSValue formatPrice(const PriceFinder::Result &price)
    {
        // Create a fresh JS object and apply the price
        QJSEngine *engine = qjsEngine(this);
        QJSValue obj = engine->newObject();
        applyPrice(price, obj);
        return obj;
    }

private:
    static void applyPrice(const PriceFinder::Result &price, QJSValue obj);
};
```

```qml
// main.qml
import QtQuick 2.15
import QtQuick.Controls 2.15

ApplicationWindow {
    width: 400; height: 200; visible: true

    // Assume priceHelper is registered as a context property
    // e.g., engine.rootContext()->setContextProperty("priceHelper", &priceHelper);

    Component.onCompleted: {
        var result = { value: "15.00", currency: "EUR" };
        // Use the helper to get a properly formatted JS object
        var priceInfo = priceHelper.formatPrice(result);
        console.log("The total is", priceInfo.totalPrice, priceInfo.priceCurrency);
    }
}
```

---

## Notes

- **PriceFinder::Result**  
  ```cpp
  namespace PriceFinder {
      struct Result {
          QString value;     // e.g. "19.99"
          QString currency;  // e.g. "USD", "EUR"
      };
  }
  ```
- **`QJSValue::isObject()` check**  
  Ensures that only valid JS objects receive new properties. Primitive JS values (string, number, undefined) or invalid values are left untouched.
- **String Literals**  
  Uses `QStringLiteral("totalPrice")`/`QStringLiteral("priceCurrency")` for zero‐overhead static strings.
- **Threading**  
  `QJSValue` and its associated `QJSEngine` must be used on the same thread (typically the GUI/main thread in Qt Quick applications).
- **Extensibility**  
  You can easily extend this helper to set additional metadata (e.g. discounts, taxes) by adding more `setProperty()` calls.

---

*Last reviewed: 2023‑11‑20*

# it

# `it`

```cpp
QJSValueIterator it(result);
```

---

## Overview

The declaration above constructs a **QJSValueIterator** named `it`, initialized to iterate over the enumerable properties of a JavaScript value (`QJSValue`) returned from a QJSEngine evaluation. This iterator allows you to traverse all key–value pairs of an ECMAScript object or array in Qt.

---

## Parameters

| Parameter | Type                   | Description                                                                                 |
|:---------:|:----------------------:|:--------------------------------------------------------------------------------------------|
| `result`  | `const QJSValue &`     | The JavaScript value (object or array) whose properties you want to enumerate.              |

---

## Returns

This is a **variable declaration**, so it does **not** return a value in the usual sense. Instead, it yields an instance:

```cpp
QJSValueIterator it;
```

- **Type**: `QJSValueIterator`  
- **Name**: `it`  
- **Purpose**: Provides access to `.hasNext()`, `.next()`, `.name()`, and `.value()` for traversing the properties of `result`.

---

## Exceptions / Errors

`QJSValueIterator`’s constructor itself does **not** throw exceptions. However, keep in mind:

- If `result` is not a valid JavaScript object or array (for example, if it is `undefined`, `null`, a primitive, or an invalid engine result), the iterator will simply have no properties to iterate over.
- Subsequent calls to `it.value()` or `it.name()` without a successful `it.next()` will return an empty `QJSValue` or an empty string, respectively.
- Altering the underlying `QJSValue` (e.g., adding/removing properties) while iterating may lead to undefined or inconsistent iteration order.

---

## Examples

### Example 1: Iterating Over a Simple Object

```cpp
QJSEngine engine;
QJSValue result = engine.evaluate(R"(
    ({
        name: "Alice",
        age: 30
    })
)");

QJSValueIterator it(result);
while (it.hasNext()) {
    it.next();
    QString key   = it.name();        // e.g. "name", then "age"
    QJSValue val  = it.value();       // e.g. QJSValue("Alice"), then QJSValue(30)
    qDebug() << key << ":" << val.toString();
}

// Expected output:
// "name" : "Alice"
// "age"  : "30"
```

---

### Example 2: Iterating Over an Array

```cpp
QJSEngine engine;
QJSValue result = engine.evaluate(R"(
    [ "red", "green", "blue" ]
)");

QJSValueIterator it(result);
while (it.hasNext()) {
    it.next();
    QString index = it.name();     // "0", "1", "2"
    QJSValue color = it.value();   // "red", "green", "blue"
    qDebug() << index << ":" << color.toString();
}

// Expected output:
// "0" : "red"
// "1" : "green"
// "2" : "blue"
```

---

## Notes

- **Enumerable Only**: `QJSValueIterator` visits only _enumerable_ properties, matching ECMAScript’s default property enumeration behavior.
- **Iteration Order**:  
  1. Array indices in ascending numeric order (if `result` is array‑like).  
  2. Other string keys in insertion order.  
- **Safety**: Always check `it.hasNext()` before calling `it.next()`, `it.name()`, or `it.value()`.
- **Nested Objects**: You can nest additional `QJSValueIterator` instances to walk deeper into object graphs.
- **No Side‑Effects**: Constructing an iterator does not modify the underlying `QJSValue`.

---

> **Tip:** For more advanced use (e.g., filtering, dynamic modifications), consider collecting names into a list first or copying the object structure to avoid invalidating the iterator mid‑loop.