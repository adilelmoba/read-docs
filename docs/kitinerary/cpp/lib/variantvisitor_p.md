# visit

# `visit`

```cpp
auto inline visit(const QVariant &v) -> decltype(m_func(v.value<T>())) {
    using RetT = decltype(m_func(v.value<T>()));
    return visitImpl<RetT, T, Ts...>(v);
}
```

---

## Overview

`visit` is the public entry point of a template‐based visitor for `QVariant`. Given a compile‐time list of candidate types (`T, Ts...`) and a stored functor `m_func`, it:

1. **Deduces** the return type (`RetT`) from calling `m_func` with an extracted `T`.
2. **Delegates** to a recursive helper (`visitImpl`) that tries to match the actual type held by the `QVariant` against `T, Ts...`.
3. **Invokes** `m_func` on the first matching extracted value and returns the result.

This pattern enables type‐safe, compile‐time dispatch over a `QVariant`’s contents without manual `if-else` chains or `switch` statements.

---

## Parameters

| Name | Type              | Description                                                       |
|:----:|:------------------|:-------------------------------------------------------------------|
| `v`  | `const QVariant&` | The Qt variant to visit. The method will attempt to extract one of the supported types (`T, Ts...`) from this `QVariant`. |

---

## Returns

`decltype(m_func(v.value<T>()))`  
: The result of invoking your callback (`m_func`) on the extracted `T` value. The return type is deduced at compile time. If your callback returns `void`, then `visit()` also returns `void`.

---

## Exceptions / Errors

- **Type‐mismatch fallback**  
  If the actual type stored in `v` does not match any of the types in the pack (`T, Ts...`), `visitImpl` will (typically) throw a `std::runtime_error` (or another user‐defined exception) indicating “no matching type.”  
- **Callback exceptions**  
  Any exception thrown by `m_func` when processing the extracted value will propagate out of `visit()`.  
- **`QVariant::value<T>()` behavior**  
  Note that `QVariant::value<T>()` does *not* throw on a type mismatch; it returns a default-constructed `T`. As a result, if you rely on `value<T>()` to detect the type, you should be aware that you may end up invoking your callback on a default value.

---

## Examples

Below are two practical examples showing how to set up and use `visit`.

### Example 1: Converting Variants to a String Representation

```cpp
#include <QVariant>
#include <QString>
#include <QDebug>

// Hypothetical helper to build the visitor in one line:
template<typename Func, typename... Types>
auto makeVariantVisitor(Func&& f) {
    return QVariantVisitor<Func, Types...>(std::forward<Func>(f));
}

int main() {
    // Build a visitor that turns int, double or QString into a human-readable QString
    auto toStringVisitor = makeVariantVisitor<
        std::function<QString(int)>,
        int, double, QString
    >(
        [](int i)       { return QString("int(%1)").arg(i); },
        [](double d)    { return QString("dbl(%1)").arg(d, 0, 'f', 2); },
        [](QString s)   { return QString("str(%1)").arg(s); }
    );

    QVariant v1 = 123;
    QVariant v2 = 3.1415;
    QVariant v3 = QString("Qt");

    qDebug() << toStringVisitor.visit(v1); // "int(123)"
    qDebug() << toStringVisitor.visit(v2); // "dbl(3.14)"
    qDebug() << toStringVisitor.visit(v3); // "str(Qt)"

    return 0;
}
```

### Example 2: Summing Numeric and String Variants

```cpp
#include <QVariant>
#include <QDebug>

// Visitor that converts int, double or numeric QString into an int
auto sumVisitor = QVariantVisitor<
    std::function<int(int)>,
    int, double, QString
>(
    [](int i)       { return i; },
    [](double d)    { return static_cast<int>(d); },
    [](QString s)   { return s.toInt(); }
);

int main() {
    QVariant a = 10;
    QVariant b = 2.7;
    QVariant c = QString("42");

    qDebug() << sumVisitor.visit(a); // 10
    qDebug() << sumVisitor.visit(b); // 2
    qDebug() << sumVisitor.visit(c); // 42

    return 0;
}
```

---

## Notes

- **Compile‐time return‐type deduction**  
  Uses `decltype(m_func(v.value<T>()))` to infer `visit()`’s return type from the callback and the first candidate type `T`.
- **Inline for performance**  
  Marked `inline` to minimize code‐gen overhead in header‐only scenarios.
- **Recursive dispatch**  
  Internally calls `visitImpl<RetT, T, Ts...>(v)` which recurses over the type pack until a match is found or it runs out of types.
- **Time complexity**  
  O(N) in the number of types (`T, Ts...`) at compile time.  
- **QVariant::value<T>() default‐constructibility**  
  Requires that each `T` in the candidate list be default‐constructible (since `qvariant.value<T>()` may return a default `T` on mismatch).  
- **Customizable error handling**  
  You can tailor `visitImpl` to throw, return an `std::optional`, or perform other fallback logic if no type matches.

# visitImpl

# `visitImpl` Function Template

> **Category**: Internal utility for `QVariant`-based visitation  
> **Header**: (part of a variant visitor implementation; not a standalone Qt API)

---

## Overview

`visitImpl` is a helper function template that drives a compile-time recursive “type-list” visitor over a `QVariant`. Given a target return type `RetT` and a list of candidate types (`T, Ts...`), it checks whether the contained `QVariant` value matches the first type `T` in the list. If so, it invokes a stored callable (`m_func`) on the extracted value of type `T` and returns its result. Otherwise, it recurses into the remaining type list (`Ts...`) until a match is found (or a terminal base case is reached).

This pattern enables strongly typed, safe access to a `QVariant`’s payload—similar in spirit to `std::visit` on `std::variant`—by leveraging Qt’s meta-type system (`QMetaType`).

---

## Template Parameters

| Parameter | Description |
|:---------:|:------------|
| `RetT`    | The return type of the visitor function (`m_func`). |
| `T`       | The first candidate type to check against the `QVariant`. |
| `Ts...`   | Zero or more additional candidate types to check if `T` does not match. |

---

## Parameters

| Name         | Type                      | Description |
|:------------:|:--------------------------|:------------|
| `v`          | `const QVariant&`         | The `QVariant` instance to inspect and extract. |

---

## Returns

| Return Type | Description |
|:-----------:|:------------|
| `RetT`      | The result of calling `m_func` on the extracted `T`-typed value from the `QVariant`. |

---

## Exceptions / Error Handling

- If the type of `v` does not match **any** of the types in the parameter pack (`T, Ts...`), the recursion will eventually reach the **base-case overload** of `visitImpl`.  
  - **Typically**, that base-case should handle the “no matching type” scenario, e.g. by throwing an exception (`std::bad_variant_access`-style), asserting, or returning a default-constructed `RetT`.  
- **Runtime assertion** or exception logic is **not** included in this snippet; you must supply a suitable terminal overload for `visitImpl<RetT>()` to handle unmatched types.

---

## Detailed Implementation Notes

1. **Inline Recursion**  
   The function is marked `inline` to allow compiler optimizations across translation units and to enable tail-recursion elimination where supported.

2. **Meta-Type Check**  
   ```cpp
   if (v.typeId() == qMetaTypeId<T>()) {
       // Matched the first type in the list
       return m_func(v.value<T>());
   }
   ```
   - `v.typeId()` returns the `QMetaType::Type` ID of the stored value.
   - `qMetaTypeId<T>()` yields the compile-time meta-type ID for `T`.
   - `v.value<T>()` extracts the value as type `T`. Requires that `T` is registered with Qt’s meta-type system if it’s a custom type.

3. **Recursive Dispatch**  
   If the type does _not_ match, the call falls through to:
   ```cpp
   return visitImpl<RetT, Ts...>(v);
   ```
   This shifts the head of the type list off (`T`) and tries the next candidate types (`Ts...`).

4. **Base-Case Requirement**  
   You must provide a non-variadic overload, such as:
   ```cpp
   inline RetT visitImpl(const QVariant &v) {
       throw std::bad_variant_access();  // or your policy for “no match”
   }
   ```
   to terminate recursion.

---

## Usage Examples

### Example 1: Visiting a `QVariant` of Basic Types

```cpp
#include <QVariant>
#include <QMetaType>
#include <iostream>

// A simplified visitor class (partial)
template<typename RetT, typename... Ts>
class QtVariantVisitor {
public:
    using FuncType = std::function<RetT(const QVariant&)>; // or std::function<RetT(T)>
    
    QtVariantVisitor(FuncType func) : m_func(std::move(func)) {}

    // Forward to recursive implementation
    RetT visit(const QVariant &v) {
        return visitImpl<RetT, Ts...>(v);
    }

private:
    FuncType m_func;

    // Recursive case (snippet from documentation)
    template<typename T, typename... Rest>
    inline RetT visitImpl(const QVariant &v) {
        if (v.typeId() == qMetaTypeId<T>()) {
            return m_func(v.value<T>());
        }
        return visitImpl<RetT, Rest...>(v);
    }

    // Base case: no more types → throw
    inline RetT visitImpl(const QVariant &v) {
        throw std::bad_variant_access();
    }
};

int main() {
    QVariant v1 = 42;
    QVariant v2 = QStringLiteral("Hello");

    // Create a visitor that handles int and QString
    QtVariantVisitor<QString, int, QString> visitor(
        [](auto val) {
            // val will be either int or QString
            return QString("Value is: %1").arg(val);
        }
    );

    std::cout << visitor.visit(v1).toStdString() << "\n";  // Output: Value is: 42
    std::cout << visitor.visit(v2).toStdString() << "\n";  // Output: Value is: Hello
}
```

---

### Example 2: Handling Custom Types in a QVariant

```cpp
#include <QVariant>
#include <QMetaType>
#include <iostream>

struct Point {
    int x, y;
};
Q_DECLARE_METATYPE(Point)

int main() {
    // Register custom type with Qt meta-type system
    qRegisterMetaType<Point>("Point");

    // Create a QVariant holding a Point
    Point p{ 7, 13 };
    QVariant v = QVariant::fromValue(p);

    // Visitor that returns area or length based on type
    auto func = [](auto val) {
        using T = std::decay_t<decltype(val)>;
        if constexpr (std::is_same_v<T, Point>) {
            return val.x * val.y;           // area = x * y
        } else if constexpr (std::is_arithmetic_v<T>) {
            return val * val;               // square for numbers
        }
        return 0;                           // fallback
    };

    // Visit for Point, int, double
    QtVariantVisitor<int, Point, int, double> visitor(func);

    std::cout << visitor.visit(v) << "\n";   // Output: 91 (7 * 13)
    std::cout << visitor.visit(QVariant(5)) << "\n";     // Output: 25 (5 * 5)
    std::cout << visitor.visit(QVariant(3.0)) << "\n";   // Output: 9  (3.0 * 3.0)
}
```

---

## Notes & Best Practices

- **Meta-Type Registration**  
  Custom types (`struct`, `class`) must be registered with `qRegisterMetaType<T>()` (and declared via `Q_DECLARE_METATYPE`) before being stored in a `QVariant`.

- **Exception Safety**  
  Provide a clear base-case policy for unmatched types (e.g. throw exceptions, `Q_UNREACHABLE()`, or return a default value). Without it, a runtime stack overflow or undefined behavior may occur.

- **Performance**  
  - The recursion depth equals the number of candidate types (`1 + sizeof...(Ts)`). Keep that list short to avoid deep recursion or compile-time bloat.
  - Marking the function `inline` helps the compiler optimize away much of the overhead—especially when the set of types is known at compile time.

- **Alternative Approaches**  
  For a fixed, small set of types, consider `std::variant` + `std::visit` (C++17+) for potentially clearer semantics and compile-time guarantees.

---

> **End of `visitImpl` Documentation**  
> This function is intended for internal use within a template-based Qt variant-visiting utility. Adjust exception and base-case behavior to match your application’s error-handling policy.