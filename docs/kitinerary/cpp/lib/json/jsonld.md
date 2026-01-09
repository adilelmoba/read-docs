# typeName

# `JsonLd::typeName`

Retrieves and normalizes the JSON‑LD `@type` value from a given JSON object.

---

## Overview

`JsonLd::typeName` is a convenience method for extracting the `@type` field from a `QJsonObject` (as used in JSON‑LD) and passing it through the `normalizeTypeName` helper to yield a clean, simplified type name. If the `@type` field is missing or not a string, an empty string will be returned.

---

## Syntax

```cpp
QString JsonLd::typeName(const QJsonObject &obj);
```

---

## Parameters

| Name | Type               | Description                                                       |
|:----:|:------------------:|:------------------------------------------------------------------|
| obj  | `const QJsonObject&` | The JSON object containing a JSON‑LD `@type` attribute.            |

---

## Returns

**Type:** `QString`

A normalized type name derived from the JSON‑LD `@type` field. If `@type` is missing or cannot be coerced to a string, returns an empty `QString`.

---

## Exceptions / Errors

This function does **not** throw exceptions. It relies on Qt’s `QJsonObject::value()`/`QJsonValue::toString()` API, which safely returns an empty string if the key is absent or not a string. Any further normalization issues are handled internally in `normalizeTypeName()`.

---

## Examples

### Example 1: Extracting a simple type

```cpp
#include <QJsonObject>
#include <QJsonValue>
#include <QString>
#include "JsonLd.h"

// JSON object with a plain @type
QJsonObject obj;
obj.insert("@type", QJsonValue("Person"));

QString type = JsonLd::typeName(obj);
qDebug() << type;  // Output: "Person"
```

### Example 2: Normalizing an IRI/URI type

```cpp
#include <QJsonObject>
#include <QJsonValue>
#include "JsonLd.h"

// JSON object with a full IRI in @type
QJsonObject obj;
obj.insert("@type", QJsonValue("http://schema.org/Book"));

QString type = JsonLd::typeName(obj);
qDebug() << type;  // Output: "Book"
// normalizeTypeName() strips the namespace and returns only the local name
```

### Example 3: Missing or non‑string @type

```cpp
#include <QJsonObject>
#include "JsonLd.h"

// JSON object without @type
QJsonObject objNoType;
QString noType = JsonLd::typeName(objNoType);
qDebug() << noType.isEmpty();  // Output: true

// JSON object with a non-string @type
QJsonObject objBadType;
objBadType.insert("@type", QJsonValue(12345));
QString badType = JsonLd::typeName(objBadType);
qDebug() << badType.isEmpty();  // Output: true
```

---

## Notes

- **Dependency on `normalizeTypeName()`**  
  Internally, `typeName()` calls `normalizeTypeName(const QString&)`, which typically:
  - Trims whitespace.
  - Splits on common JSON‑LD delimiters (`#`, `/`, `:`) to extract a local name.
  - Converts to a consistent casing (e.g., PascalCase).
  - May apply other project‑specific normalization rules.

- **JSON‑LD conformance**  
  `@type` is a standard JSON‑LD keyword. This helper function assumes your JSON objects follow the JSON‑LD data model. It will not validate or expand contexts—its sole purpose is to read and clean up the `@type` token.

- **Qt version**  
  Requires Qt 5 (or later) with QtCore and QtJson modules available, since it uses `QJsonObject`, `QJsonValue`, and `QStringLiteral` (via `"_L1"`).

- **Thread safety**  
  Stateless and reentrant; can be called from multiple threads concurrently as long as `normalizeTypeName()` is itself thread‑safe.

---

*End of `JsonLd::typeName` Documentation*

# normalizeTypeName

```markdown
# `JsonLd::normalizeTypeName`

## Overview
`normalizeTypeName` is a small helper function within the `JsonLd` namespace that normalizes type names coming from Schema.org. It strips the standard `http://schema.org/` or `https://schema.org/` prefixes from a given type name so that only the local, unqualified type identifier remains (e.g., `http://schema.org/Person` → `Person`).

This function is useful when working with JSON-LD data that may use fully qualified Schema.org URIs but the application logic expects the bare type names.

---

## Parameters

| Name      | Type           | Description |
|-----------|----------------|-------------|
| `typeName` | `QString&&`     | The type name that may include a fully qualified Schema.org URI. The function takes ownership of the string via move semantics, allowing efficient in-place modifications. |

---

## Returns

| Type     | Description |
|----------|-------------|
| `QString` | Returns the normalized type name, with `http://schema.org/` or `https://schema.org/` prefixes removed if present. If the input string does not start with these prefixes, it is returned unchanged. |

---

## Exceptions / Errors

This function does not throw any exceptions and does not perform any validation beyond prefix stripping. It assumes that the caller provides a valid `QString`.

---

## Examples

### Example 1: Normalizing a fully qualified Schema.org type
```cpp
QString type = QStringLiteral("https://schema.org/Person");
QString normalized = JsonLd::normalizeTypeName(std::move(type));
// normalized == "Person"
```

### Example 2: No prefix to strip
```cpp
QString type = QStringLiteral("Person");
QString normalized = JsonLd::normalizeTypeName(std::move(type));
// normalized == "Person"
```

---

## Notes

- The function uses move semantics (`QString&&`) to avoid unnecessary copies when the caller can relinquish ownership of the input string.
- Prefix checks use `QString::startsWith` against literal-schema constant (`"http://schema.org/"` and `"https://schema.org/"`), ensuring only the exact Namespace is stripped.
- The prefix lengths (`18` and `19`) correspond to the number of characters in the respective schema URIs, guaranteeing correct substring extraction.
- The implementation assumes that `QString` is the Qt string class and relies on Kotlin-style `QString::mid` for substring extraction.
- There is no normalization beyond prefix stripping; other URI forms (e.g., with trailing slashes or fragments) require preprocessing before calling this function if needed.


# isSchemaOrgNamespace

# `JsonLd::isSchemaOrgNamespace`

Determine whether a given URI uses the Schema.org namespace. This utility function checks if the input string begins with the canonical Schema.org HTTP or HTTPS prefix.

---

## Overview

`isSchemaOrgNamespace` is a convenience method in the `JsonLd` class that quickly verifies whether a URI (or URL) belongs to the Schema.org vocabulary by inspecting its prefix. It returns `true` if the URI starts with either the HTTP or HTTPS Schema.org base path; otherwise, it returns `false`.

---

## Function Signature

```cpp
bool JsonLd::isSchemaOrgNamespace(QStringView uri);
```

---

## Parameters

| Name | Type         | Description                                                 |
| ---- | ------------ | ----------------------------------------------------------- |
| uri  | `QStringView`| A lightweight view of the URI string to test against Schema.org's namespace. |

---

## Returns

| Return Type | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| `bool`      | `true` if `uri` starts with `"http://schema.org"` or `"https://schema.org"`, otherwise `false`. |

---

## Exceptions / Errors

This function does **not** throw exceptions. It relies solely on Qt’s `QStringView::startsWith()` operation, which is guaranteed not to throw.

---

## Examples

### Example 1: Simple namespace check

```cpp
#include <QString>
#include <QDebug>
#include "JsonLd.h"

int main()
{
    QString example1 = QStringLiteral("https://schema.org/Person");
    bool isSchema1 = JsonLd::isSchemaOrgNamespace(example1);
    qDebug() << example1 << "→" << (isSchema1 ? "Schema.org namespace" : "Not Schema.org");
    // Output: "https://schema.org/Person" → "Schema.org namespace"
    return 0;
}
```

### Example 2: Rejecting non-Schema.org URIs

```cpp
#include <QStringView>
#include <QDebug>
#include "JsonLd.h"

void testUri(QStringView uri)
{
    if (!JsonLd::isSchemaOrgNamespace(uri)) {
        qWarning() << uri << "is not in the Schema.org namespace.";
    }
}

int main()
{
    testUri("http://example.com/schema.org/Item");
    testUri("http://schema.org/Event/1234");
    // Logs:
    // "http://example.com/schema.org/Item" is not in the Schema.org namespace.
    // (No warning for the second URI, since it matches the prefix.)
    return 0;
}
```

---

## Notes

- **Prefix Matching Only**  
  This method performs a simple prefix check and does **not** validate the remainder of the URI (e.g., path components, query parameters, or fragment identifiers).

- **QT String Literal**  
  The implementation uses the Qt string literal suffix `_L1` to create a `QLatin1StringView`. This makes the `startsWith()` check efficient by avoiding a full `QString` construction for the constant literal.
  
- **Case Sensitivity**  
  The comparison is case-sensitive, aligning with the Schema.org specification for canonical URIs.

- **Performance**  
  Since `QStringView` is a non-owning string reference, this function introduces minimal overhead and is suitable for performance-sensitive code paths.

---

## Implementation Snippet

```cpp
bool JsonLd::isSchemaOrgNamespace(QStringView uri)
{
    return uri.startsWith("http://schema.org"_L1)
        || uri.startsWith("https://schema.org"_L1);
}
```

---  
*Document version: 1.0.0*  
*Last updated: 2023-11-16*