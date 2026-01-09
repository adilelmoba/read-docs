# registerBuiltInTypes

# `registerBuiltInTypes`

---

## Overview

`registerBuiltInTypes` is a utility function that populates a user-supplied container with metadata for all of the system’s built‑in (fundamental and standard) types. It is typically called once during the initialization phase of a type‑introspection, serialization, or reflection system to ensure that basic types such as integers, floating‑point numbers, booleans, strings, and commonly used STL containers are available for lookup.

---

## Function Signature

```cpp
static void registerBuiltInTypes(std::vector<TypeInfo> &r);
```

---

## Parameters

| Name | Type                              | Description                                                                                                                                               |
|:----:|:----------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `r`  | `std::vector<TypeInfo> &`         | A reference to a `std::vector` that will be filled with `TypeInfo` objects representing each built‑in type. The vector is appended to; existing entries are **not** cleared by this call. |

---

## Returns

**Type:** `void`  
**Description:** This function does not return a value. Upon successful completion, all built‑in types have been appended to the provided vector.

---

## Exceptions / Errors

- **`std::bad_alloc`**  
  May be thrown if the underlying `std::vector` needs to reallocate memory and allocation fails.
- **No other exceptions** are thrown directly by `registerBuiltInTypes`, assuming that constructing each `TypeInfo` does not throw. Any exceptions propagated from `TypeInfo`’s constructor or assignment will pass through.

---

## Examples

### Example 1: Basic Usage

```cpp
#include <iostream>
#include <vector>
#include "TypeInfo.h"         // Definition of TypeInfo
#include "BuiltInRegistrar.h" // Declaration of registerBuiltInTypes

int main() {
    std::vector<TypeInfo> registry;
    
    // Populate the registry with all built-in types
    registerBuiltInTypes(registry);

    // Print out the names of all registered built-in types
    std::cout << "Registered Built-In Types:\n";
    for (const auto &ti : registry) {
        std::cout << "  - " << ti.name() << "\n";
    }

    return 0;
}
```

**Output (sample):**
```
Registered Built-In Types:
  - bool
  - char
  - int
  - float
  - double
  - std::string
  - std::vector
  - std::map
  ...
```

---

### Example 2: Integrating with a TypeRegistry Class

```cpp
#include <unordered_map>
#include <string>
#include <vector>
#include "TypeInfo.h"
#include "BuiltInRegistrar.h"

class TypeRegistry {
public:
    // Add all built-in types to the registry
    void initialize() {
        std::vector<TypeInfo> builtIns;
        registerBuiltInTypes(builtIns);

        for (auto &ti : builtIns) {
            registry_[ti.name()] = ti;
        }
    }

    // Lookup a type by name
    const TypeInfo* find(const std::string &typeName) const {
        auto it = registry_.find(typeName);
        return (it != registry_.end()) ? &it->second : nullptr;
    }

private:
    std::unordered_map<std::string, TypeInfo> registry_;
};

int main() {
    TypeRegistry tr;
    tr.initialize();

    if (const TypeInfo* ti = tr.find("int")) {
        std::cout << "Found type '" << ti->name()
                  << "' (size: " << ti->size() << " bytes)\n";
    } else {
        std::cout << "Type 'int' not found.\n";
    }

    return 0;
}
```

---

## Notes

- **Idempotence**: This function *appends* to the provided vector and does *not* clear it. If you need a fresh list of built‑in types, clear your vector before calling:
  ```cpp
  r.clear();
  registerBuiltInTypes(r);
  ```
- **Ordering**: The order of types appended is deterministic but not strictly specified beyond “fundamental types first, then standard containers.” Do not rely on a particular index for a given type.
- **Extensibility**: To add custom or domain‑specific types, first call `registerBuiltInTypes(...)` and then append your own `TypeInfo` entries.
- **Thread Safety**: The function itself is thread‑safe with respect to the static data it reads (if any). However, concurrent modifications of the same vector `r` by multiple threads must be externally synchronized.
- **Memory Footprint**: Every `TypeInfo` instance may contain strings, pointers, or other metadata. Be mindful of the aggregate memory usage if you register types in very constrained environments.

---

*End of Documentation*

# typeResgistry

# `typeResgistry`

## Overview
`typeResgistry` provides access to the global `TypeInfo` registry for the system’s known types. It wraps a lazily-initialized `std::vector<TypeInfo>` so that the built-in type metadata is registered only once, on the first invocation. Subsequent calls return the same container, making it suitable for use in introspection, serialization, and reflection subsystems that require fast lookup of type information.

## Parameters
This function takes **no parameters**.

## Returns
- **Type:** `std::vector<TypeInfo>&`  
- **Description:** Returns a reference to the singleton `std::vector<TypeInfo>` that holds metadata for all registered types. The first time the function is called, `registerBuiltInTypes` is invoked to populate the vector with the built-in types; thereafter, the same populated container is returned.

## Exceptions / Errors
- **`std::bad_alloc`**  
  May be thrown during the first call when `registerBuiltInTypes` appends entries to the vector and a memory allocation occurs. Once initialization completes, further calls simply return the already-initialized vector and do not throw.

## Examples

### Example 1: Iterate Over Registered Types
```cpp
#include <iostream>

int main() {
    const auto &registry = typeResgistry();

    std::cout << "Registered Types:\n";
    for (const auto &type : registry) {
        std::cout << "  - " << type.name() << " (" << type.size() << " bytes)\n";
    }

    return 0;
}
```
*This example prints the name and size of every type that has been registered in the global registry.*

### Example 2: Use Registry to Validate Type Support
```cpp
#include <iostream>
#include <string>
#include <algorithm>

bool isTypeSupported(const std::string &name) {
    const auto &registry = typeResgistry();
    return std::any_of(registry.begin(), registry.end(),
                       [&](const TypeInfo &info) { return info.name() == name; });
}

int main() {
    std::cout << "Supports 'int': " << (isTypeSupported("int") ? "yes" : "no") << "\n";
    std::cout << "Supports 'custom::Widget': " << (isTypeSupported("custom::Widget") ? "yes" : "no") << "\n";

    return 0;
}
```
*This example demonstrates using the shared registry to check if a particular type name has been registered.*

## Notes
- **Lazy Initialization:** Built-in types are registered only once, when the registry is first accessed, making the function efficient even when called multiple times.
- **Shared Lifetime:** The returned vector is static and lives for the duration of the program. Do not modify (e.g., clear or resize) it unless you understand the implications for all consumers.
- **Thread Safety:** The initialization performed by the first call is thread-safe due to the C++ guarantee for function-static variables. However, concurrent iteration or modification of the returned vector must be externally synchronized.

# add

# `add<T>()`

```cpp
template<typename T>
static void add(std::vector<TypeInfo> &registry);
```

---

## Overview

The `add<T>()` function template appends a new `TypeInfo` entry for the type `T` into the provided registry. Each `TypeInfo` record contains:

- **Type name** (`T::typeName()`)
- **Pointer to Qt Meta-Object** (`&T::staticMetaObject`)
- **Qt metatype ID** (`qMetaTypeId<T>()`)

This mechanism is commonly used in custom meta‑object systems or plugin architectures to enable run‑time type introspection, dynamic creation, and property access based on Qt’s meta‑object capabilities.

---

## Template Parameters

| Name | Description                                                  |
|:----:|:-------------------------------------------------------------|
| `T`  | The type being registered. <br>**Requirements:** <br>• Must provide a static member `staticMetaObject`.<br>• Must provide a static method `typeName()`. <br>• Must be declared to Qt’s meta‑type system (e.g., via `Q_DECLARE_METATYPE`). |

---

## Parameters

| Parameter  | Type                      | Description                                 |
|:----------:|:-------------------------:|:--------------------------------------------|
| `registry` | `std::vector<TypeInfo>&`  | Reference to the vector of `TypeInfo` records. <br>The new entry for `T` will be appended here. |

---

## Return Value

```cpp
void
```

This function does not return a value.

---

## Exceptions / Errors

- **Compile-time errors** if `T` does not satisfy the template requirements:
  - Missing static method `T::typeName()`.
  - Missing static member `T::staticMetaObject`.
  - `qMetaTypeId<T>()` is not available (i.e., `T` is not registered with Qt’s meta‑type system).
- **No run-time exceptions** are thrown by this routine itself.

---

## Usage Examples

### Example 1: Registering a Qt `Q_GADGET` Type

```cpp
#include <vector>
#include <QMetaType>
#include <QDebug>

// Define a Qt gadget with meta‑information:
struct MyType {
    Q_GADGET
public:
    static constexpr const char* typeName() { return "MyType"; }
    static const QMetaObject staticMetaObject;
    // ... properties, enums, etc. ...
};
Q_DECLARE_METATYPE(MyType)
const QMetaObject MyType::staticMetaObject = MyType::staticMetaObject;

// Suppose TypeRegistrar is a helper that exposes add<T>()
template<typename T>
struct TypeRegistrar {
    static void add(std::vector<TypeInfo> &registry) {
        registry.push_back({ T::typeName(),
                             &T::staticMetaObject,
                             qMetaTypeId<T>() });
    }
};

int main() {
    std::vector<TypeInfo> registry;

    // Register MyType into the registry.
    TypeRegistrar<MyType>::add(registry);

    // Inspect the last entry:
    const auto &info = registry.back();
    qDebug() << "Name:"       << info.name
             << "MetaObject:"<< info.metaObject
             << "MetaType ID:" << info.metaTypeId;
    return 0;
}
```

### Example 2: Bulk Registration Using Parameter Pack

```cpp
#include <vector>
#include <QString>
#include <QMetaType>
#include <QDebug>

// A simple enum with Qt meta‑data:
enum class CustomEnum { ValueA, ValueB };
Q_DECLARE_METATYPE(CustomEnum)

// Reuse TypeRegistrar<T>::add from the previous example.

// Helper that registers multiple types in one call:
template<typename... Ts>
void registerTypes(std::vector<TypeInfo>& registry) {
    (TypeRegistrar<Ts>::add(registry), ...);
}

int main() {
    std::vector<TypeInfo> registry;
    
    // Bulk-register int, QString, and CustomEnum.
    registerTypes<int, QString, CustomEnum>(registry);

    for (const auto &info : registry) {
        qDebug() << "Registered"
                 << info.name
                 << "(MetaObject:" << info.metaObject
                 << ", MetaTypeId:" << info.metaTypeId << ")";
    }
    return 0;
}
```

---

## Notes

- **Type Registration Requirement**  
  Before calling `add<T>()`, ensure that `T` is registered in Qt’s meta‑type system (e.g., via `Q_DECLARE_METATYPE(T)` or `Q_ENUM`/`Q_GADGET` macros). Otherwise, `qMetaTypeId<T>()` will trigger a compile‑time or run‑time error.

- **Static Initialization Order**  
  If used in global/static initialization contexts, be cautious of the static‑initialization‑order fiasco. It is safer to invoke `add<T>()` after the Qt runtime has been initialized (for example, after creating a `QCoreApplication`).

- **Thread Safety**  
  The function itself does not perform any locking. If multiple threads push to the same `registry`, synchronization (e.g., a mutex) must be provided externally.

- **Performance**  
  `std::vector::push_back` has amortized constant time complexity. If you know the number of types in advance, consider calling `registry.reserve(...)` to avoid repeated reallocations.

- **Dependencies**  
  ```cpp
  #include <vector>
  #include <QMetaType>
  // + the definition of TypeInfo:
  //
  //   struct TypeInfo {
  //       const char*      name;
  //       const QMetaObject* metaObject;
  //       int              metaTypeId;
  //   };
  ```
  
---

*End of `add<T>()` documentation.*

# registerBuiltInTypes

## Overview
`registerBuiltInTypes` is a utility function that populates a provided `std::vector<TypeInfo>` with all of the built-in schema type descriptors the system supports. It is typically used during initialization of a type registry so that every fundamental schema type (such as `Person`, `Event`, `FlightReservation`, etc.) is available to downstream systems. After adding each type, the function asserts that the vector is sorted alphabetically by name to guarantee deterministic ordering.

## Parameters
| Name | Type | Description |
| --- | --- | --- |
| `r` | `std::vector<TypeInfo>&` | A reference to the vector that will receive the built-in type descriptors. The vector is extended in-place; existing contents are preserved, so callers can use it to accumulate additional custom types as needed before or after invoking this function.

## Returns
`void`  
This function does not return a value; it updates the provided vector through the reference parameter.

## Exceptions/Errors
- `assert`: In debug builds, the function asserts that the vector `r` is lexicographically sorted by the `name` member of each `TypeInfo`. If the assertion fails, it typically indicates that the `TypeInfo` objects were not inserted in the expected order (either because a new type was added in the wrong position or an earlier assumption about sorting was violated).

## Examples

### Example 1: Initialize a type registry with built-in types
```cpp
std::vector<TypeInfo> registry;
registerBuiltInTypes(registry);

// registry now contains all built-in schema types, sorted alphabetically by name.
initializeTypeRegistry(registry);
```

### Example 2: Combine built-in and custom types
```cpp
std::vector<TypeInfo> schemaTypes;
registerBuiltInTypes(schemaTypes);

// Suppose CustomThingInfo was created elsewhere
schemaTypes.push_back(CustomThingInfo);
std::sort(schemaTypes.begin(), schemaTypes.end(), [](const TypeInfo &a, const TypeInfo &b) {
    return std::strcmp(a.name, b.name) < 0;
});

// The combined vector can now be passed to systems that expect sorted type lists.
registerTypesWithSystem(schemaTypes);
```

## Notes
- `registerBuiltInTypes` relies on a helper template function `add<T>(std::vector<TypeInfo>&)` that instantiates the type descriptor for each schema type and appends it to the vector.
- The assertion at the end ensures that the resulting vector is always sorted, which may be required by downstream algorithms that rely on binary search or deterministic iteration order.
- Callers should avoid invoking this function multiple times on the same vector unless intentional deduplication and re-sorting are performed afterward.
- Since the list of types is hard-coded, adding new built-in schema types requires updating this function to include the new `add<NewType>(r);` statement while maintaining alphabetical order for the assertion to succeed.

# createInstance

# `createInstance`

---

## Overview

The `createInstance` function is a static factory method that constructs and returns a new object based on the data contained in a given `QJsonObject`. Internally, it examines the JSON payload (e.g., type tags and properties) and instantiates the corresponding C++ class, wrapping the result in a `QVariant` for type-erased storage and convenient Qt-based signal/slot or property-system integration.

---

## Function Signature

```cpp
static QVariant createInstance(const QJsonObject &obj);
```

---

## Parameters

| Name | Type                | Description                                                                                  |
| ---- | ------------------- | -------------------------------------------------------------------------------------------- |
| `obj`| `const QJsonObject&`| A JSON object containing all necessary fields to identify which class to instantiate and to initialize its properties. Typically includes a `"type"` field plus any constructor or setter data required by that type. |

---

## Returns

| Type           | Description                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `QVariant`     | A `QVariant` holding a pointer or value of the newly created instance. The exact contained type depends on the `"type"` field in the input JSON. |

---

## Exceptions / Error Handling

`createInstance` does **not** throw C++ exceptions by default. Instead, errors are reported through one of the following mechanisms:

1. **Invalid or Missing `"type"` Field**  
   - Returns an invalid `QVariant` (i.e. `QVariant()`), which can be tested via `QVariant::isValid()`.
   - May log a warning using `qWarning()` or a similar logging facility.

2. **Unsupported Type**  
   - If the `"type"` field specifies a class that the factory does not recognize, the function returns an invalid `QVariant` and logs an error.

3. **Malformed or Incomplete JSON Data**  
   - If required constructor or property fields are missing or have incompatible types, the function either:
     - Falls back to default values (if the underlying class supports defaults), or
     - Returns an invalid `QVariant` and logs a descriptive error.

---

## Examples

### Example 1: Instantiating a `Person` Object

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QVariant>

// Example JSON payload describing a Person
QJsonObject personJson {
    { "type", "Person" },
    { "name", "Alice" },
    { "age", 30 }
};

// Create instance and extract the pointer
QVariant personVar = MyFactory::createInstance(personJson);
if (personVar.isValid() && personVar.canConvert<Person*>()) {
    Person *person = personVar.value<Person*>();
    qDebug() << "Created Person:" << person->name() << ", age" << person->age();
} else {
    qWarning() << "Failed to create Person instance from JSON.";
}
```

### Example 2: Instantiating a `Shape` (e.g., Circle or Rectangle)

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QVariant>

// Example JSON payload describing a Circle
QJsonObject circleJson {
    { "type",        "Circle" },
    { "radius",      5.0 },
    { "borderColor", "blue" }
};

QVariant circleVar = MyFactory::createInstance(circleJson);
if (circleVar.isValid() && circleVar.canConvert<Circle*>()) {
    Circle *circle = circleVar.value<Circle*>();
    qDebug() << "Circle radius:" << circle->radius()
             << "Color:" << circle->borderColor();
} else {
    qWarning() << "Failed to create Circle instance from JSON.";
}
```

---

## Notes

- **Type Dispatching**:  
  The implementation typically reads a `"type"` key from the JSON object, then uses a series of `if`/`else if` statements or a registration-based lookup (e.g., a `QMap<QString, FactoryFunction>`) to dispatch to the correct constructor or builder function.

- **Ownership Model**:  
  - By convention, pointers returned inside the `QVariant` are allocated on the heap. The caller is responsible for memory management (e.g., using `std::unique_ptr`, `QSharedPointer`, or manual `delete`) unless the factory documentation specifies otherwise.
  - If using Qt’s parent–child hierarchy, the factory may assign a parent to newly created `QObject`-derived instances to simplify lifetime management.

- **Extensibility**:  
  - To support new types, extend the dispatch logic (or register a new factory callback) that maps the JSON `"type"` string to the appropriate constructor or builder.
  - Ensure that any new classes are also registered with Qt’s meta-type system (via `Q_DECLARE_METATYPE` and `qRegisterMetaType<T>()`) if you want to safely store them in `QVariant`.

- **Thread Safety**:  
  - If multiple threads may call `createInstance` concurrently, ensure that any internal type-registration maps or static caches are protected (e.g., via `QReadWriteLock`) or initialized in a thread-safe manner.

- **Default Values & Validation**:  
  - It’s common to define a minimal set of required fields for each type. Missing fields can either use class-specific defaults or cause the factory to reject the JSON (returning an invalid `QVariant`).

---

*Last updated: 2023-XX-XX*  
*Authored by: [Your Name], Software Engineer*

# createInstance

# `createInstance`

Deserialize a JSON object into a `QVariant` whose contained value is automatically instantiated to match the type described by a Qt `QMetaProperty`. This utility method leverages Qt’s meta‑type and meta‑object systems to construct basic data types, Qt containers, `QObject`‑derived types, enums, and user‑defined types from a `QJsonObject`.

---

## Overview

```cpp
static QVariant createInstance(const QJsonObject &obj,
                               const QMetaProperty &prop);
```

- **Purpose**  
  - Inspect the type information in `prop` (a `QMetaProperty`) and convert or build an instance of that type by reading fields from the given `QJsonObject`.
  - Support built‑in Qt and C++ types (ints, doubles, strings), Qt containers (`QList`, `QVector`, `QMap`), enums, `QObject`‑derived classes (via dynamic property assignment), and any user‑registered meta‑type.
- **When to use**  
  - In a generic JSON → QObject/structure deserializer where property metadata is available via Qt’s reflection API.
  - To eliminate manual parsing logic for each custom type and rely on Qt’s `QMetaType`/`QMetaProperty` machinery.

---

## Parameters

| Name | Type | Description |
|------|------|-------------|
| `obj`  | `const QJsonObject &` | The source JSON object containing key/value pairs to populate the new instance. Keys should match property names (for `QObject`‑derived types) or container element indices/keys. |
| `prop` | `const QMetaProperty &` | A reference to the meta‑property describing the desired target type (as obtained via `QObject::metaObject()->property(...)`). |

---

## Returns

| Return Type | Description |
|-------------|-------------|
| `QVariant`  | A variant encapsulating a newly instantiated value of the type described by `prop`. <br>Returns an **invalid** `QVariant` if instantiation or conversion fails, or if the JSON structure does not match the expected schema. |

---

## Exceptions / Error Handling

- **No exceptions are thrown** by default; error conditions are reported in one of two ways:
  1. **Invalid QVariant**  
     Returned if the function cannot map `obj` to the requested meta‑type (e.g., missing required JSON fields, type mismatch).
  2. **Runtime warnings**  
     Error details are emitted via `qWarning()` when conversion failures or unsupported types are encountered.
- **Preconditions**  
  - Any custom or user‑defined type must be registered with Qt’s meta‑type system:
    ```cpp
    qRegisterMetaType<MyCustomType>("MyCustomType");
    ```
  - Stream operators (`QDataStream` in/out) should be registered for complex types if serialization/deserialization through `QVariant` is required.

---

## Examples

### 1. Deserialize a Simple `QObject`‑Derived Class

Assume we have a `Person` class:

```cpp
class Person : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString name MEMBER m_name)
    Q_PROPERTY(int age     MEMBER m_age)

public:
    Person(QObject *parent = nullptr) : QObject(parent), m_age(0) {}

private:
    QString m_name;
    int     m_age;
};
Q_DECLARE_METATYPE(Person*)
```

**Usage:**

```cpp
// 1) Create JSON
QJsonObject personJson;
personJson["name"] = "Alice";
personJson["age"]  = 30;

// 2) Retrieve the QMetaProperty for a 'person' member in some parent object
const QMetaObject* parentMeta = parentObject->metaObject();
int idx = parentMeta->indexOfProperty("person");
QMetaProperty personProp = parentMeta->property(idx);

// 3) Create the instance
QVariant varPerson = createInstance(personJson, personProp);
if (varPerson.isValid()) {
    Person* p = varPerson.value<Person*>();
    qDebug() << "Name:" << p->property("name").toString()
             << "Age:"  << p->property("age").toInt();
}
```

---

### 2. Deserialize a `QList<int>` from a JSON Array

```cpp
// JSON representing an array of integers:
QJsonObject containerJson;
containerJson["values"] = QJsonArray{ 10, 20, 30, 40 };

// Assume we have a property `QList<int> values;` in some QObject subclass
const QMetaObject* objMeta = myObj->metaObject();
int idx = objMeta->indexOfProperty("values");
QMetaProperty listProp = objMeta->property(idx);

// Build the QList<int> inside a QVariant
QVariant varList = createInstance(containerJson, listProp);
if (varList.canConvert<QVariantList>()) {
    QVariantList qList = varList.toList();
    QList<int> ints;
    for (const QVariant& v : qList) {
        ints.append(v.toInt());
    }
    qDebug() << "Deserialized ints:" << ints;
}
```

---

### 3. Deserialize a `QMap<QString, double>`

```cpp
QJsonObject mapJson {
    {"a", 1.1},
    {"b", 2.2},
    {"c", 3.3}
};

// Property: QMap<QString,double> metrics;
const QMetaObject* mMeta = metricsHolder->metaObject();
int mIdx = mMeta->indexOfProperty("metrics");
QMetaProperty mapProp = mMeta->property(mIdx);

QVariant varMap = createInstance(mapJson, mapProp);
if (varMap.canConvert<QVariantMap>()) {
    QVariantMap vm = varMap.toMap();
    QMap<QString,double> result;
    for (auto it = vm.begin(); it != vm.end(); ++it)
        result.insert(it.key(), it.value().toDouble());
    qDebug() << "Deserialized map:" << result;
}
```

---

## Notes & Implementation Details

1. **Meta‑Type Registration**  
   - Custom types must be registered with the Qt meta‑type system via `qRegisterMetaType<YourType>("YourType")` for pointer or value-based conversion.
2. **QObject Instantiation**  
   - For `QObject`‑derived meta‑types (pointer types), `createInstance` internally calls the default constructor, sets the new object’s dynamic properties (using `setProperty(...)`), and does **not** assign a parent. Caller is responsible for lifetime management.
3. **Container Support**  
   - Recognizes `QVariantList`/`QList<T>`, `QVariantMap`/`QMap<QString,T>`, `QVector<T>`. Nested JSON arrays/objects are recursively parsed.
4. **Enum Handling**  
   - If `prop` denotes an enum type, the JSON value is looked up against the enum names or integer values via `QMetaEnum::keyToValue()`/`valueToKey()`.
5. **Error Reporting**  
   - All mismatches (missing JSON keys, unsupported element types, constructor failures) are reported via `qWarning()`, and an invalid `QVariant` is returned.
6. **Performance Considerations**  
   - Reflection via `QMetaType` and `QMetaProperty` incurs overhead. For large-scale parsing, consider generating custom parsing code or caching meta‑information.

---

**End of Documentation** `<small>(Generated on &lt;YYYY-MM-DD&gt;)</small>`

# isEmptyJsonLdObject

# `isEmptyJsonLdObject`

Determines whether a given JSON-LD object (represented as `QJsonObject`) is "empty"—that is, it only contains `@type` entries (which the function intentionally ignores) and/or nested JSON objects that themselves are empty by the same definition. Any other property (primitive, array, or non‑empty nested object) marks the JSON object as non‑empty.

---

## Table of Contents

1. [Overview](#overview)  
2. [Function Signature](#function-signature)  
3. [Parameters](#parameters)  
4. [Return Value](#return-value)  
5. [Exceptions / Errors](#exceptions--errors)  
6. [Examples](#examples)  
7. [Notes](#notes)  

---

## Overview

`isEmptyJsonLdObject` is a utility function intended for use when working with JSON-LD structures in Qt. It inspects every key/value pair in the provided `QJsonObject` and:

- **Ignores** any property whose key is exactly `"@type"`.
- **Rejects** (returns `false`) as soon as it finds:
  - A value that is _not_ a `QJsonObject`.
  - A nested `QJsonObject` that, when checked recursively, is found to be non‑empty.

If none of these rejection conditions occur, the JSON object is considered “empty” in the JSON‑LD sense and the function returns `true`.

---

## Function Signature

```cpp
static bool isEmptyJsonLdObject(const QJsonObject &obj);
```

---

## Parameters

| Name | Type                  | Description                                                                           |
|:----:|-----------------------|:--------------------------------------------------------------------------------------|
| obj  | `const QJsonObject &` | The JSON-LD object to inspect. Must be a valid `QJsonObject`.                         |

---

## Return Value

| Type   | Description                                                                                                              |
|:------:|:-------------------------------------------------------------------------------------------------------------------------|
| `bool` | `true` if `obj` contains only `"@type"` keys and/or nested objects that themselves contain no other data.<br>`false` otherwise. |

---

## Exceptions / Errors

- This function does **not** throw C++ exceptions.
- Excessively deep or cyclic JSON structures may cause a stack overflow due to its recursive implementation.
- If `obj` contains a deeply nested or cyclic reference (not typical in `QJsonObject`), behaviour is undefined.

---

## Examples

### Example 1: A Bare Object with Only `@type`

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

// Suppose the JSON-LD object is just a @type declaration
QJsonObject obj;
obj.insert("@type", "Person");

bool empty = isEmptyJsonLdObject(obj);
qDebug() << "Is empty JSON-LD object?" << empty;  // Outputs: true
```

### Example 2: Nested Empty Objects

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QVariantMap>
#include <QDebug>

// Construct nested JSON-LD objects that only contain @type fields
QJsonObject child;
child.insert("@type", "ChildType");

QJsonObject parent;
parent.insert("@type", "ParentType");
parent.insert("child", child);

bool empty = isEmptyJsonLdObject(parent);
qDebug() << "Is empty JSON-LD object?" << empty;  // Outputs: true
```

### Example 3: Non-Empty JSON-LD Object (Primitive Property)

```cpp
#include <QJsonObject>
#include <QDebug>

// A JSON-LD object with a primitive field other than @type
QJsonObject obj;
obj.insert("@type", "Person");
obj.insert("name", "Alice");  // name is a string, not an object

bool empty = isEmptyJsonLdObject(obj);
qDebug() << "Is empty JSON-LD object?" << empty;  // Outputs: false
```

### Example 4: Non-Empty JSON-LD Object (Nested Non-Empty Object)

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QDebug>

// Nested object has an actual data field
QJsonObject address;
address.insert("street", "Main Street");

QJsonObject person;
person.insert("@type", "Person");
person.insert("address", address);

bool empty = isEmptyJsonLdObject(person);
qDebug() << "Is empty JSON-LD object?" << empty;  // Outputs: false
```

---

## Notes

- **Key Ignored**: The function explicitly skips over keys equal to `"@type"`. This is based on typical JSON-LD patterns where `@type` declares the semantic type rather than substantive data.
- **Recursion**: All non-`@type` values must themselves be `QJsonObject` instances. The function is recursively applied to each nested object.
- **Non-Object Values**: Any primitive type (`String`, `Number`, `Bool`, `Null`) or `Array` immediately disqualifies the object from being “empty.”
- **Use Case**: Particularly useful for filtering out JSON-LD templates or skeletons that haven’t yet been populated with real data.
- **Performance**: Operates in _O(n)_ time where _n_ is the total number of key/value pairs (including nested). Watch out for very large or deeply nested objects to avoid stack overflows.

---

*End of documentation.*

# timeZone

```markdown
# `timeZone`

## Overview
`timeZone` is a helper function that returns a `QTimeZone` instance corresponding to the provided timezone identifier. It maintains an internal cache (`QHash`) of previously requested timezones so that repeated lookups for the same identifier reuse the cached object instead of constructing a new `QTimeZone`. This improves performance when the same timezone identifiers are requested multiple times.

## Parameters

| Name   | Type          | Description |
|--------|---------------|-------------|
| `tzId` | `QByteArray`  | The timezone identifier (e.g., `"UTC"`, `"America/New_York"`) used to initialize and look up the `QTimeZone`. |

## Returns

| Type       | Description |
|------------|-------------|
| `QTimeZone` | The `QTimeZone` object corresponding to the given identifier. If the identifier is invalid or empty, the returned `QTimeZone` is invalid (check `QTimeZone::isValid()` on the result). |

## Exceptions/Errors
- This function does not throw exceptions.
- If `tzId` does not correspond to a known timezone, `QTimeZone(tzId)` produces an invalid `QTimeZone`. Callers should verify validity via `QTimeZone::isValid()` if required.

## Examples

### Example 1: Getting a timezone for scheduling
```cpp
QByteArray tzId = "Europe/London";
QTimeZone tz = timeZone(tzId);
if (tz.isValid()) {
    qDebug() << "Offset for now:" << tz.offsetFromUtc(QDateTime::currentDateTimeUtc());
}
```

### Example 2: Reusing cached timezone identifiers
```cpp
QByteArray tzIdNY = "America/New_York";
QTimeZone tz1 = timeZone(tzIdNY);
QTimeZone tz2 = timeZone(tzIdNY); // returned from cache, no new construction
Q_ASSERT(tz1 == tz2);
```

## Notes
- The function uses a `static QHash<QByteArray, QTimeZone>` to cache previously created `QTimeZone` instances. Thus, the cache lives for the program duration and avoids repeated costly constructions for frequently used timezones.
- Because the cache (`QHash`) and the function are `static`, they are shared across all callers within a translation unit. If multiple threads invoke `timeZone`, there is no inherent synchronization, so callers should ensure thread safety around this helper if used concurrently.
- The cache lookup uses `constFind`, so it does not insert entries for invalid timezone identifiers; an invalid `QTimeZone` is still stored so subsequent requests for the same invalid identifier return the same invalid object.
- `QTimeZone` objects are implicitly shared in Qt, so returning by value is efficient; the cache ensures the same object instance is reused internally.
```

# propertyValue

# `propertyValue`

---

## Overview

`propertyValue` is a helper function that maps a JSON value (`QJsonValue`) to the type expected by a Qt meta-property (`QMetaProperty`). It is part of the JSON‑LD parsing flow and is responsible for interpreting the JSON payload in a type-safe way before assigning it to an object's property via Qt's meta-object system. This includes handling enums, date/time formats, numeric conversions, nested objects, and arrays while leveraging helper utilities such as `createInstance`, `isEmptyJsonLdObject`, and `timeZone`.

The function ensures that:
- Enum values provided as strings are normalized and converted to the correct integer constant.
- Standard Qt meta-types (`QString`, `QDate`, `QDateTime`, `QTime`, `QUrl`, etc.) are parsed from JSON in the most appropriate way (e.g., handling `ISODate`, fallback patterns, and timezone metadata).
- Nested objects and arrays are converted into the correct `QVariant` form, potentially invoking `createInstance` recursively to construct typed objects.
- “Empty” JSON-LD objects are treated specially to avoid instantiating placeholder entities.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `prop` | `const QMetaProperty &` | The meta-property that will receive the parsed value. Provides type information (user-type, enum metadata, user-set converters) required to interpret the JSON payload. |
| `v` | `const QJsonValue &` | The JSON value that should be converted to match the type declared by `prop`. It may represent primitives, strings, objects, or arrays. |

---

## Returns

| Type | Description |
| --- | --- |
| `QVariant` | The converted value, ready to be set on the target object via `QMetaProperty::write()`. Returns an invalid QVariant when conversion/instantiation fails (e.g., unknown enum string or unsupported structure). |

---

## Exceptions / Errors

- `propertyValue` does **not** throw C++ exceptions.
- Failures are signaled by returning an invalid `QVariant` (empty) and/or logging warnings:
  - **Unknown Enum Value**: Logs `qCWarning(Log)` and returns an invalid QVariant.
  - **Datetime Parsing Failure**: Logs `qCDebug(Log)` if no known format matches.
  - **Nested Object Instantiation**: If `createInstance` returns an invalid variant due to missing `"type"` or unsupported JSON, that invalid variant is propagated.
- Invalid or empty JSON-LD objects (with only `@type` entries) result in an empty QVariant when the target type is `QVariant`.

---

## Examples

### Example 1: Populating a `QDateTime` Meta-Property

```cpp
QMetaProperty dtProp = myObject->metaObject()->property(myObject->metaObject()->indexOfProperty("timestamp"));
QJsonValue jsonValue = QJsonDocument::fromJson(R"("2023-01-04T12:34:56Z")").array().first(); // or simply QJsonValue(QString)

QVariant converted = propertyValue(dtProp, jsonValue);
if (converted.isValid()) {
    dtProp.write(myObject, converted);
} else {
    qWarning() << "Failed to parse timestamp.";
}
```

This will convert the ISO-8601 string into a `QDateTime` while ensuring the `Z` suffix is honored by forcing UTC when necessary.

---

### Example 2: Instantiating a Nested Object via an Array

```cpp
QMetaProperty listProp = myObject->metaObject()->property(
    myObject->metaObject()->indexOfProperty("children"));
QJsonArray childrenArray = QJsonDocument::fromJson(R"([
    {
        "type": "Person",
        "name": "Alice"
    },
    {
        "type": "Person",
        "name": "Bob"
    }
])").array();

QVariant converted = propertyValue(listProp, QJsonValue(childrenArray));
if (converted.canConvert<QVariantList>()) {
    QVariantList children = converted.toList();
    listProp.write(myObject, QVariant::fromValue(children));
}
```

Each array element is converted via `createInstance`, so only entries that result in valid objects (non-empty `QVariant`) are appended.

---

## Notes

- **Enum Handling**: Enums are normalized using `JsonLd::normalizeTypeName()` before being looked up in the property’s enumerator. This ensures JSON-LD strings match Qt enum keys despite differences in naming conventions.
- **Datetime Parsing**: 
  - Handles embedded timezone hints by checking `@type`/`@value` wrappers and optional `"timezone"` keys (converted via `timeZone()`).
  - Applies several fallback string formats defined in `fallbackDateTimePattern` for resilience.
  - Forces UTC when the parsed value is unexpectedly converted to `Qt::LocalTime` but the original string ended with `'Z'`.
- **Numeric Conversion**: 
  - `QString`-typed properties convert integer-valued numbers without losing precision, returning a stringified integer when the JSON number has no fractional part.
  - Floating point fields gracefully parse strings and return empty variants when parsing fails.
- **Nested Objects**: 
  - Uses `createInstance()` to build QObject-derived instances from JSON objects when meta-property type is `QVariant` (often a pointer to a QObject subclass) or part of a list.
  - Avoids instantiating objects for empty JSON-LD skeletons by calling `isEmptyJsonLdObject()`; this prevents pure metadata placeholders from creating meaningless instances.
- **Arrays**: Only JSON arrays containing strings or inline objects are accepted when the target property is `QVariantList`. Objects are individually converted via `createInstance`, while strings are inserted directly.
- **URL/Time Parsing**: `QUrl`, `QDate`, and `QTime` conversions rely on their ISO representations and fall back to Qt’s built-in parsers.
- **Threading**: While `propertyValue()` itself is stateless, helper functions like `timeZone()` may rely on static caches without internal synchronization. Care must be taken if invoking this function concurrently from multiple threads.
- **Logging**: Uses the logging categories `Log` via `qCWarning` and `qCDebug` to report failed conversions, making it easy to trace issues during JSON deserialization.

---

*End of documentation.*

# createInstance

## Overview

`createInstance` is a helper function that populates a Qt gadget or QObject instance from a JSON-LD representation by walking through the properties declared in the provided `QMetaObject`. It iterates over each key/value pair in the JSON object, resolves the corresponding `QMetaProperty`, converts the JSON value to the expected Qt type using `propertyValue`, and writes the value into the target gadget via `QMetaProperty::writeOnGadget`. Properties whose keys start with `'@'` are treated as metadata and ignored during instantiation. This function is typically invoked recursively (e.g., via `propertyValue`) to build nested object graphs from JSON structures.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `mo` | `const QMetaObject *` | Meta-object describing the target type. Used to look up property metadata such as type, name, and enumerators. |
| `v` | `void *` | Pointer to the gadget or `QObject` instance whose properties should be populated. Must be compatible with `mo`. |
| `obj` | `const QJsonObject &` | JSON object containing key/value pairs that should be mapped to the gadget’s properties. Keys beginning with `'@'` are skipped. |

## Returns

- `void` — The function does not return a value. Instead, it mutates the object pointed to by `v`.

## Exceptions / Errors

- `createInstance` never throws exceptions.
- Errors are signaled via logging:
  - If a JSON key does not match any property in `mo`, a debug message is emitted: `property <name> could not be set on object of type <type>`.
  - Conversion failures inside `propertyValue` (e.g., invalid enum names, parse failures) prevent the property from being written but do not abort the loop.
- If `propertyValue` returns an invalid `QVariant`, the property write is skipped silently (aside from any logging already performed by `propertyValue`).

## Examples

### Example 1: Constructing a QObject-like structure from JSON

```cpp
// Assume Person is a QObject with Q_PROPERTY(QString name MEMBER m_name)
const QMetaObject *mo = &Person::staticMetaObject;
Person person;
QJsonObject json = {
    { "name", "Alice" },
    { "@type", "Person" }
};

createInstance(mo, &person, json);
qDebug() << person.name(); // prints "Alice"
```

Here, `"name"` is mapped to the `name` property while the `"@type"` metadata entry is skipped.

### Example 2: Nested object creation via propertyValue

```cpp
Person person;
const QMetaObject *mo = &Person::staticMetaObject;
QJsonObject childJson = {
    { "name", "Bob" },
    { "age", 10 }
};
QJsonObject json = {
    { "name", "Alice" },
    { "friends", QJsonArray{ childJson } }
};

createInstance(mo, &person, json);
```

If `Person` declares a `Q_PROPERTY(QVariantList friends MEMBER m_friends)`, then `propertyValue` will call `createInstance` on each entry in the `"friends"` array. Only entries that successfully map to `Person` instances (i.e., have required properties) end up stored in `friends`.

## Notes

- `createInstance` relies on Qt’s meta-object system and assumes `mo` accurately describes the layout of the object pointed to by `v`.
- Property names are matched using `QMetaObject::indexOfProperty` and require exact ASCII matches; invalid or misspelled keys are skipped with debug logging.
- Values are converted through `propertyValue`, which handles enums, date/time strings, nested objects, arrays, and other Qt meta-types. Any conversion failure results in the property being left at its default value.
- Properties whose keys begin with `'@'` (JSON-LD metadata, e.g., `@id`, `@type`) are ignored to avoid accidentally overwriting actual data members.
- Since `createInstance` writes directly to the provided memory (`void *v`), it can be used for both QObject-derived classes and plain gadgets.
- Logging uses the `Log` category (via `qCDebug(Log)`), making it easy to trace issues without throwing exceptions.

# createInstance

# `createInstance`

---

## Overview

The `createInstance` function is a static factory helper that constructs a new instance of a registered type (or a special-case Qt type) from JSON data. It looks up the requested type in a global registry of `TypeInfo` entries, uses Qt’s meta-type system to allocate and initialize the instance, and wraps it in a `QVariant`. If the requested type is `"QDateTime"`, it deserializes a date/time string and timezone information instead.  Unsupported or unrecognized types yield an invalid `QVariant`.

---

## Function Signature

```cpp
static QVariant createInstance(const QJsonObject &obj, const QString &type);
```

---

## Parameters

| Name   | Type                      | Description                                                                                          |
| ------ | ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `obj`  | `const QJsonObject &`     | The JSON object containing serialized data for the instance. Typically includes property keys/values. |
| `type` | `const QString &`         | The name of the type to instantiate (must match an entry in the global **type registry**, or `"QDateTime"`). |

---

## Returns

| Type       | Description                                                                                                      |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `QVariant` | A `QVariant` wrapping the newly created instance (pointer or value).<br>- **Valid**: If the type was recognized and successfully initialized.<br>- **Invalid** (`!isValid()`): If the type was not registered, the JSON was malformed, or any initialization step failed. |

---

## Error Handling

- **No Exceptions Thrown**  
  This function does not throw C++ exceptions.  
- **Unrecognized Type**  
  Returns an invalid `QVariant`.  
- **Malformed JSON or Missing Fields**  
  If required JSON properties are absent or cannot be converted, the function will fail quietly and return an invalid `QVariant`.  
- **Logging**  
  (Optionally) May emit diagnostic messages via `qWarning()` or your logging framework when lookup or initialization fails.

---

## Examples

### 1. Instantiating a Registered Custom Type

Assume you have registered a `Person` type in the global type registry:

```cpp
// JSON payload describing a Person
QJsonObject personJson;
personJson["name"] = "Alice";
personJson["age"]  = 30;

// Create the instance via the factory
QVariant var = createInstance(personJson, QStringLiteral("Person"));

if (var.isValid() && var.canConvert<Person*>()) {
    // Extract the Person* from the QVariant
    Person *person = var.value<Person*>();
    qDebug() << "Created Person:" << person->name()
             << ", age" << person->age();
} else {
    qWarning() << "Failed to create Person instance from JSON.";
}
```

### 2. Deserializing a `QDateTime`

When requesting the `"QDateTime"` type, the function reads an ISO‑formatted string and an optional timezone:

```cpp
// JSON payload for a QDateTime
QJsonObject dtJson;
dtJson["@value"]  = "2023-07-15T14:30:00Z";         // ISO date/time string
dtJson["timezone"] = "America/New_York";            // Timezone identifier

// Invoke createInstance for QDateTime
QVariant dtVar = createInstance(dtJson, QStringLiteral("QDateTime"));

if (dtVar.isValid() && dtVar.canConvert<QDateTime>()) {
    QDateTime dt = dtVar.toDateTime();
    qDebug() << "Deserialized QDateTime:" << dt.toString(Qt::ISODate)
             << "Offset:" << dt.offsetFromUtc();
} else {
    qWarning() << "Failed to deserialize QDateTime from JSON.";
}
```

### 3. Handling an Unsupported Type

```cpp
QJsonObject fooJson;
fooJson["foo"] = 123;

// Request a type not in the registry
QVariant fooVar = createInstance(fooJson, QStringLiteral("UnknownType"));
Q_ASSERT(!fooVar.isValid());  // Should be invalid if type is not recognized
```

---

## Notes

### Type Registry Lookup

Internally, `createInstance` calls:

```cpp
const auto &registry = typeResgistry();
auto it = std::lower_bound(
    registry.begin(), registry.end(), type,
    [](const TypeInfo &lhs, const QString &rhs) {
        return QLatin1StringView(lhs.name) < rhs;
    });
```

- **`typeResgistry()`** returns a sorted `std::vector<TypeInfo>` of known types.
- The code checks if `it->name == type` and, if so, uses the stored meta‑object (`mo`) and `metaTypeId` to allocate and initialize the instance.

### Qt Meta‑Type Construction

```cpp
QVariant value(QMetaType((*it).metaTypeId), nullptr);
createInstance((*it).mo, value.data(), obj);
return value;
```

- Allocates uninitialized storage for the requested meta‑type.
- Invokes an overload of `createInstance` (not shown here) that knows how to walk the meta‑object (`mo`) and populate its properties from `obj`.

### Special Case: `QDateTime`

If `type == "QDateTime"`, the function:

1. Parses an ISO‑formatted date/time from `obj["@value"]`.
2. Reads `obj["timezone"]`, converts it to `QTimeZone` via the helper `timeZone(...)`.
3. Returns a fully initialized `QDateTime`.

### Default (Unsupported) Return

If no matching registry entry is found and `type != "QDateTime"`, the function returns an **invalid** `QVariant` (`QVariant{}`), signaling failure to the caller.

---

## See Also

- **`timeZone(const QByteArray &tzId)`** – Helper that caches and returns a `QTimeZone` for a given identifier.  
- **`typeResgistry()`** – Provides the global registry of `TypeInfo` entries used for dynamic lookup and instantiation.

---

*Last updated: 2023-07-XX*  
*Authored by: Your Name*

# createInstance

```markdown
# `createInstance`

## Overview
`createInstance` is a static factory helper that analyzes a supplied `QJsonObject` and constructs the appropriate C++ object described by that JSON payload. The function determines the target type (e.g., via a `"type"` field) and instantiates the matching class, then returns the result wrapped inside a `QVariant`. This makes it convenient to work with Qt’s meta-object and property systems, especially when instances need to traverse signal/slot boundaries or be stored in heterogeneously-typed containers.

---

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `obj` | `const QJsonObject &` | The JSON object that contains all necessary information to identify and initialize the requested object. It usually includes a `"type"` field plus any constructor/setter data for that type. |

---

## Returns

| Type | Description |
| --- | --- |
| `QVariant` | A `QVariant` that contains the newly created instance. The actual contained type depends on the `"type"` value contained within `obj`. If the payload is invalid or the type is unknown, the function returns an invalid `QVariant`. |

---

## Exceptions / Errors
- **Invalid or missing `"type"` field**: The function returns an invalid `QVariant` (i.e., `QVariant()`), and typically logs a warning using `qWarning()` or a similar logging facility.
- **Unsupported type string**: If the specified type has no registered constructor, the function again returns an invalid `QVariant` and logs an error describing the unrecognized type.
- **Malformed payload or missing required properties**: If the JSON lacks required constructor data or property values cannot be converted to expected types, `createInstance` either falls back to suitable defaults (when possible) or returns an invalid `QVariant` while logging the validation failure.

---

## Examples

### Example 1: Creating a `Person` Instance
```cpp
QJsonObject personJson {
    { "type", "Person" },
    { "name", "Alice" },
    { "age", 30 }
};

QVariant personVar = MyFactory::createInstance(personJson);
if (personVar.isValid() && personVar.canConvert<Person*>()) {
    Person *person = personVar.value<Person*>();
    qDebug() << "Created Person:" << person->name() << ", age" << person->age();
} else {
    qWarning() << "Failed to instantiate Person from JSON.";
}
```

### Example 2: Creating a Shape (Circle)
```cpp
QJsonObject circleJson {
    { "type", "Circle" },
    { "radius", 5.0 },
    { "borderColor", "blue" }
};

QVariant circleVar = MyFactory::createInstance(circleJson);
if (circleVar.isValid() && circleVar.canConvert<Circle*>()) {
    Circle *circle = circleVar.value<Circle*>();
    qDebug() << "Circle radius:" << circle->radius()
             << "Color:" << circle->borderColor();
} else {
    qWarning() << "Failed to instantiate Circle from JSON.";
}
```

---

## Notes
- **Type Dispatching**: The implementation typically reads the `"type"` value from the JSON, then dispatches (via `if`/`else if`, switch, or a registered map) to the correct constructor or builder. Extending the factory requires adding new entries to this dispatch logic or registering new type handlers.
- **Ownership**: Objects returned inside the `QVariant` are generally heap allocated. The caller is responsible for managing their lifetime—e.g., by setting parents for `QObject` subclasses or wrapping the pointer in smart pointers.
- **Qt Meta-type Registration**: To store pointers or values inside `QVariant`, the target types must be registered with Qt’s meta-type system using `Q_DECLARE_METATYPE` and `qRegisterMetaType<>`.
- **Thread Safety**: When used from multiple threads, any shared registration map or cache must be properly synchronized (e.g., via `QReadWriteLock`).
- **Defaulting & Validation**: Factories often specify which fields are required versus optional. Missing required fields can cause the factory to reject the payload by returning an invalid `QVariant`, while optional data may default to sane fallbacks.
- **Logging**: The function should log descriptive errors when the input JSON is malformed, missing required fields, or references an unknown type to aid debugging.

*Last updated: 2023-XX-XX*  
*Authored by: [Your Name], Software Engineer*
```

# createInstance

# `createInstance(const QJsonObject &obj, const QMetaProperty &prop)`

---
  
## Overview

This static helper function attempts to instantiate an object from a JSON‑LD payload (`QJsonObject`) by first looking for an explicit `@type` declaration. If no type declaration is found, it falls back to using the compile‑time property type information (`QMetaProperty`) to construct a default instance of that type. The newly created instance (pointer or value) is wrapped in a `QVariant` for seamless integration with Qt’s meta‑object and property systems.

---

## Function Signature

```cpp
static QVariant createInstance(const QJsonObject &obj, const QMetaProperty &prop);
```

---

## Parameters

| Name   | Type                         | Description |
|--------|------------------------------|-------------|
| `obj`  | `const QJsonObject &`        | The JSON‑LD object that may contain an `@type` field (via `JsonLd::typeName`) and all the data needed to initialize the target instance. |
| `prop` | `const QMetaProperty &`      | The meta‑property describing the target type when no explicit `@type` is present in the JSON. Used to recover the type information at runtime. |

---

## Return Value

| Type       | Description |
|------------|-------------|
| `QVariant` | A variant holding the newly created instance. The stored type depends on the JSON‑LD `@type` or, if absent, on the `prop`’s user type. If neither path yields a valid type, an invalid `QVariant` is returned (`QVariant::isValid() == false`). |

---

## Error Handling

This function does **not** throw exceptions. Instead, errors and fallback conditions are handled as follows:

1. **Explicit `@type` Path**  
   - If `JsonLd::typeName(obj)` returns a non‑empty string, the function dispatches to the overload `createInstance(obj, typeName)`.  
   - If that overload fails to recognize or instantiate the requested type, it returns an invalid `QVariant`.

2. **Fallback via `QMetaProperty`**  
   - If no explicit `@type` is provided (or is empty) **and** the meta‑type described by `prop.userType()` has an associated `QMetaObject`, a default instance is constructed.  
   - If the meta‑type is not registered (i.e. `metaObject()` returns `nullptr`), the fallback path fails.

3. **Final Fallback**  
   - If neither the explicit `@type` path nor the `QMetaProperty` path succeeds, the function returns an invalid `QVariant`.  
   - It is the caller’s responsibility to check `QVariant::isValid()` before using the returned value.

---

## Examples

### Example 1: Instantiation via Explicit `@type`

```cpp
#include <QJsonObject>
#include <QMetaProperty>
#include <QVariant>

// Suppose JsonLd::typeName(...) reads from the "@type" key internally.
QJsonObject personJson{
    { "@type", "Person" },
    { "name",  "Alice" },
    { "age",   30 }
};

// We don’t really need 'prop' here for type resolution, but the API requires it.
// Use a dummy meta-property (only used if @type is missing).
const QMetaProperty dummyProp = QMetaType::fromType<int>().metaObject()->property(0);

QVariant var = MyJsonLdFactory::createInstance(personJson, dummyProp);
if (var.isValid() && var.canConvert<Person*>()) {
    Person *p = var.value<Person*>();
    qDebug() << "Created Person:" << p->name() << "(" << p->age() << ")";
} else {
    qWarning() << "Failed to instantiate Person from JSON-LD.";
}
```

### Example 2: Fallback Instantiation from `QMetaProperty`

```cpp
#include <QJsonObject>
#include <QMetaProperty>
#include <QVariant>

class Widget : public QObject {
    Q_OBJECT
    Q_PROPERTY(int width  MEMBER m_width)
    Q_PROPERTY(int height MEMBER m_height)
public:
    int m_width{0};
    int m_height{0};
};

// Register the type so that QMetaType(prop.userType()).metaObject() is valid
Q_DECLARE_METATYPE(Widget)
qRegisterMetaType<Widget>("Widget");

// JSON payload is missing "@type"
QJsonObject widgetJson{
    { "width",  200 },
    { "height", 100 }
};

// Obtain the meta-property for a Widget member (any property will do)
const QMetaObject *mo = &Widget::staticMetaObject;
int        idx = mo->indexOfProperty("width");
QMetaProperty widgetProp = mo->property(idx);

// Call the factory: no @type → fallback to prop’s meta‑object
QVariant widgetVar = MyJsonLdFactory::createInstance(widgetJson, widgetProp);
if (widgetVar.isValid() && widgetVar.canConvert<Widget>()) {
    Widget w = widgetVar.value<Widget>();
    qDebug() << "Widget created from fallback:"
             << "width =" << w.m_width
             << "height =" << w.m_height;
} else {
    qWarning() << "Could not create Widget instance via fallback.";
}
```

---

## Notes & Considerations

- **Meta‑Type Registration**  
  - For the fallback mechanism to work, the target type **must** be registered with Qt’s meta‑type system (`Q_DECLARE_METATYPE()` + `qRegisterMetaType<T>()`). Otherwise, `QMetaType(prop.userType()).metaObject()` returns `nullptr` and no instance is created.

- **Dependency on Other Overloads**  
  - The explicit `@type` path delegates to another overload:  
    ```cpp
    QVariant createInstance(const QJsonObject &obj, const QString &typeName);
    ```
  - Ensure that this overload is implemented and knows how to construct all supported types.

- **Memory Management & Ownership**  
  - If the instance is a pointer type (e.g. `QObject*`), ownership semantics should be documented by the calling code (parent–child hierarchy, smart pointers, etc.).
  - For value types (e.g. POD structs), the object is stored directly inside the `QVariant`.

- **Thread Safety**  
  - Concurrent calls to this function are safe only if all internal type‑registration lookups and any static data in `JsonLd::typeName()` or the `createInstance(obj, typeName)` overload are themselves thread‑safe.

- **Error Reporting**  
  - Internally, this function may emit warnings via `qWarning()` if it cannot resolve a type or fails to instantiate. Users should monitor the debug output when diagnosing type‑resolution issues.

---

*Last Updated: 2023-XX-XX*  
*Author: Your Name*

# fromJson

# JsonLdDocument::fromJson

Converts a JSON-LD array (`QJsonArray`) into a Qt list of `QVariant` objects by recursively parsing each element as a JSON-LD document.

---

## Overview

`JsonLdDocument::fromJson(const QJsonArray &array)` takes a `QJsonArray` representing a JSON-LD array and transforms each element into a `QVariant` (typically a map or list) by invoking the overloaded `fromJson(const QJsonObject&)` on each entry. The result is a `QList<QVariant>` containing a QVariant representation of each JSON-LD element in the input array.

---

## Signature

```cpp
static QList<QVariant> JsonLdDocument::fromJson(const QJsonArray &array);
```

---

## Parameters

| Name    | Type           | Description                                                                                     |
|:--------|:---------------|:------------------------------------------------------------------------------------------------|
| `array` | `QJsonArray &` | A reference to the JSON array to be parsed. Each element is expected to be a JSON object that represents a JSON-LD document fragment. |

---

## Returns

| Type               | Description                                                                                      |
|:-------------------|:-------------------------------------------------------------------------------------------------|
| `QList<QVariant>`  | A list of QVariant entries, each corresponding to one element of the input JSON array.           |

Each `QVariant` typically contains a `QVariantMap` or `QVariantList` representation of the parsed JSON-LD object, as produced by the `JsonLdDocument::fromJson(const QJsonObject&)` overload.

---

## Exceptions / Error Handling

- **No exceptions thrown**: This function does not throw.  
- **Invalid JSON values**: Non-object array entries are converted to an empty `QVariantMap` (depending on the implementation of `fromJson(const QJsonObject&)`).  
- **Memory allocation**: If memory allocation fails when reserving or appending to the list, Qt will handle it internally (no user‑thrown exceptions).

---

## Examples

### Example 1: Basic JSON array of objects

```cpp
#include <QJsonDocument>
#include <QJsonArray>
#include <QVariant>
#include <QDebug>

// Sample JSON-LD array string
const QByteArray jsonString = R"json(
[
  { "@id": "http://example.com/1", "name": "Alice" },
  { "@id": "http://example.com/2", "name": "Bob" }
]
)json";

// Parse into QJsonArray and convert
QJsonDocument doc = QJsonDocument::fromJson(jsonString);
QJsonArray jsonArray = doc.array();

QList<QVariant> list = JsonLdDocument::fromJson(jsonArray);

// Iterate and print
for (const QVariant &entry : list) {
    QVariantMap map = entry.toMap();
    qDebug() << "ID:" << map.value("@id").toString()
             << ", name:" << map.value("name").toString();
}
```

**Output:**
```
ID: "http://example.com/1" , name: "Alice"
ID: "http://example.com/2" , name: "Bob"
```

---

### Example 2: Nested JSON-LD array within a document

```cpp
#include <QJsonDocument>
#include <QJsonObject>
#include <QJsonArray>
#include <QVariant>
#include <QDebug>

// Construct a nested JSON-LD document containing an array
QJsonObject nestedObj;
nestedObj["@id"] = "http://example.com/group";
QJsonArray members;
members.append(QJsonObject{{"@id", "http://example.com/1"}, {"role", "admin"}});
members.append(QJsonObject{{"@id", "http://example.com/2"}, {"role", "user"}});
nestedObj["members"] = members;

// Suppose we only want to parse the "members" array
QList<QVariant> membersList = JsonLdDocument::fromJson(nestedObj["members"].toArray());

// Display each member’s role
for (const QVariant &memberVar : membersList) {
    QVariantMap memberMap = memberVar.toMap();
    qDebug() << "Member ID:" << memberMap["@id"].toString()
             << ", Role:" << memberMap["role"].toString();
}
```

**Output:**
```
Member ID: "http://example.com/1" , Role: "admin"
Member ID: "http://example.com/2" , Role: "user"
```

---

## Notes

- **Delegation to overload**: Internally, this method calls `JsonLdDocument::fromJson(const QJsonObject&)` on each element. That overload is responsible for parsing individual JSON-LD objects into the appropriate `QVariant` representation.
- **Preallocation**: The `reserve()` call pre-allocates memory for performance, minimizing reallocations when appending elements.
- **Empty or invalid entries**: If an array element is not a JSON object (`toObject()` returns an empty object), the behavior and result depend on your implementation of the `fromJson(const QJsonObject&)` variant. Typically it would yield an empty map.
- **Thread safety**: This method is reentrant (no shared mutable state), but not inherently thread‑safe if the underlying `fromJson(const QJsonObject&)` overload uses shared resources.

---

*Document generated by OpenAI’s expert software engineer assistant.*

# fromJson

# `JsonLdDocument::fromJson`

---

## Overview

`JsonLdDocument::fromJson` is a convenience method that transforms a raw JSON-LD object into a list of instantiated Qt value objects. It first normalizes the input JSON data using `JsonLdImportFilter::filterObject`, and then attempts to build concrete instances from each normalized fragment via the `createInstance` factory method. Invalid or unsupported fragments are silently skipped, meaning that the final result contains only successfully created, non-null `QVariant` instances.

---

## Parameters

| Name   | Type                  | Description                                                                                       |
| ------ | --------------------- | ------------------------------------------------------------------------------------------------- |
| `obj`  | `const QJsonObject&`  | The JSON-LD document fragment to import. This is passed through normalization before instantiation, so it can be in any JSON-LD-compatible shape as long as `JsonLdImportFilter` can handle it. |

---

## Returns

| Type             | Description                                                                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `QList<QVariant>`| A list of `QVariant` objects, each wrapping an instance returned by `createInstance`. Only successfully created instances are included; invalid or null results are omitted. |

---

## Exceptions / Errors

`fromJson` does not throw exceptions. Errors originate from the normalization or instantiation steps:

1. **Normalization Failure**  
   If `JsonLdImportFilter::filterObject` cannot produce a usable normalized structure, the returned list will be empty because there are no fragments to process. Any logging is handled internally by the filter.

2. **Instantiation Failure**  
   `createInstance` returns an invalid `QVariant` when it cannot interpret a normalized fragment (for example, due to missing `"type"` data or unsupported types). These invalid variants are skipped, so the caller only receives valid instances. Any diagnostic messages are emitted by `createInstance`.

---

## Examples

### Example 1: Importing a Simple Entity

```cpp
QJsonObject json {
    { "@context", "https://schema.org" },
    { "@type", "Person" },
    { "name", "Alice" },
    { "age", 30 }
};

QList<QVariant> entities = JsonLdDocument::fromJson(json);
for (const QVariant &variant : entities) {
    if (variant.canConvert<Person*>()) {
        Person *person = variant.value<Person*>();
        qDebug() << "Imported person:" << person->name();
    }
}
```

In this example, the JSON-LD object describing a person is normalized and then converted to a `Person` instance, assuming `createInstance` recognizes the `"Person"` type.

---

### Example 2: Handling Multiple Fragments After Normalization

```cpp
QJsonObject json {
    { "@context", "https://example.com/context" },
    { "@graph", QJsonArray {
        QJsonObject { { "@type", "Circle" }, { "radius", 5.5 } },
        QJsonObject { { "@type", "Rectangle" }, { "width", 10 }, { "height", 4 } }
    }}
};

QList<QVariant> shapes = JsonLdDocument::fromJson(json);
qDebug() << "Created" << shapes.size() << "shape instances.";
```

Here, the JSON-LD document contains multiple graph nodes. After normalization, each node is sent to `createInstance`, resulting in a list containing both the circle and rectangle objects (provided the factory supports those types).

---

## Notes

- **Normalization Step**  
  The method first passes the entire JSON object to `JsonLdImportFilter::filterObject`, which reorganizes or expands the data into a predictable format. This step is essential for handling context resolution, aliasing, and nested structures typical in JSON-LD.

- **Instance Creation**  
  For each normalized piece, `createInstance` is responsible for examining type indicators (such as `"@type"` or `"type"`) and instantiating the appropriate Qt class. Only non-null `QVariant`s are kept, which simplifies usage for callers: they can assume every entry is a valid, fully constructed object.

- **Memory Management**  
  Objects returned via `createInstance` are wrapped in `QVariant`. Depending on the underlying type, they may hold pointers (e.g., `MyClass*`). Owners should follow the conventions described in `createInstance` documentation — typically managing object lifetimes via Qt parents or smart pointers.

- **Thread Safety**  
  While `fromJson` itself is lightweight, thread safety depends on the underlying `JsonLdImportFilter` and `createInstance` implementations. Ensure any shared registration structures or Qt meta-type initializations are thread-safe if calling this method from multiple threads.

- **Extensibility**  
  To support additional JSON-LD types, extend the normalization logic or register new factory handlers used by `createInstance`. No changes to `fromJson` are necessary unless the normalization contracts change.

---

*Last updated: 2024-04-XX*  
*Authored by: [Your Name], Software Engineer*

# fromJsonSingular

# `fromJsonSingular`

---

## Overview

`JsonLdDocument::fromJsonSingular` is a helper that converts a single JSON-LD object into a corresponding Qt type. It first normalizes and filters the provided `QJsonObject` via `JsonLdImportFilter::filterObject`, then takes the first entry of the resulting normalized array and delegates instance creation to `createInstance`. This method is useful when you expect the JSON-LD input to describe exactly one entity and you want to obtain a `QVariant` that holds the instantiated object.

---

## Parameters

| Name | Type | Description |
| ---- | ---- | ----------- |
| `obj` | `const QJsonObject&` | The raw JSON-LD object to be processed. Typically includes `@context`, `@type`, and other descriptive fields. The object undergoes normalization/filtering before instantiation. |

---

## Returns

| Type | Description |
| ---- | ----------- |
| `QVariant` | A `QVariant` holding the instance created from the normalized JSON object. If the input object is empty or normalization produces no usable data, returns an invalid `QVariant` (`QVariant()`). The contained type depends on the `"type"` field and the logic in `createInstance`. |

---

## Exceptions / Error Handling

`fromJsonSingular` itself does not throw exceptions. Error conditions manifested as:

1. **Empty Input or Filter Result**  
   - If `JsonLdImportFilter::filterObject(obj)` returns an empty array, the method returns an invalid `QVariant`. This indicates that nothing met the filtering criteria.

2. **Unsupported or Malformed Data**  
   - Even when normalization succeeds, `createInstance` may return an invalid `QVariant` if the `"type"` is missing/unknown or data is malformed. Check `QVariant::isValid()` after calling to ensure success.

3. **Multiple Instances in Document**  
   - This method only instantiates the first normalized object (`normalized.at(0)`). Extra entries are ignored; therefore, if your document contains multiple entities, use the plural counterpart (e.g., `fromJsonPlural`) or iterate manually.

---

## Examples

### Example 1: Creating a Person Instance

```cpp
QJsonObject personJson {
    { "@context", "https://schema.org/" },
    { "@type", "Person" },
    { "name", "Alice" },
    { "age", 30 }
};

QVariant personVar = jsonLdDoc.fromJsonSingular(personJson);
if (personVar.isValid()) {
    if (personVar.canConvert<Person*>()) {
        Person *person = personVar.value<Person*>();
        qDebug() << "Created Person:" << person->name() << "age" << person->age();
    } else {
        qWarning() << "Instance is not a Person.";
    }
} else {
    qWarning() << "Failed to parse Person from JSON-LD.";
}
```

### Example 2: Handling Filtered Input Before Instantiation

```cpp
QJsonObject rawInput {
    { "@context", "https://schema.org/" },
    { "@type", "Circle" },
    { "radius", 5.0 },
    { "borderColor", "blue" }
};

// Suppose JsonLdImportFilter strips unsupported properties and rewrites terms.
QVariant circleVar = jsonLdDoc.fromJsonSingular(rawInput);
if (!circleVar.isValid()) {
    qWarning() << "Circle could not be created. Check JSON-LD normalization.";
} else {
    Circle *circle = circleVar.value<Circle*>();
    qDebug() << "Circle radius:" << circle->radius() << "color:" << circle->borderColor();
}
```

---

## Notes

- **Normalization & Filtering**  
  - The method relies on `JsonLdImportFilter::filterObject` to normalize and sanitize the input. This filter may expand prefixes, remove irrelevant properties, or enforce required fields. Only the first normalized object is used.

- **Single Entity Assumption**  
  - Designed for JSON-LD documents representing exactly one entity. If the normalized array contains more than one object, the method silently ignores the rest.

- **Delegation to `createInstance`**  
  - Instance creation and type dispatching are handled by `createInstance(const QJsonObject&)`. Errors such as unknown `"type"` values are surfaced by `createInstance` returning an invalid `QVariant`.

- **Ownership & Memory**  
  - The returned `QVariant` typically holds a heap-allocated pointer (e.g., `QObject*` subclass). Ensure proper lifetime management, especially when Qt’s parent hierarchy is not available.

- **Threading**  
  - If used in multithreaded contexts, ensure that any shared resources within `JsonLdImportFilter` or `createInstance` are thread-safe.

---

# valueIsNull

```markdown
# `JsonLd::valueIsNull`

## Overview
`JsonLd::valueIsNull` is a utility helper that performs a deep null/empty check on a `QVariant` value. Because `QVariant::isNull()` can be shallow for certain types (notably since Qt6), this function inspects the stored type and applies a type-specific notion of “null” or “empty” that better matches JSON-LD semantics. It is useful for preparing data before serializing to JSON-LD or validating incoming data.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `v` | `const QVariant &` | The QVariant instance whose nullness is being evaluated. The function discriminates based on the contained type and applies the appropriate validation logic. |

## Returns
| Type | Description |
|------|-------------|
| `bool` | `true` if the input value should be considered null/empty for JSON-LD purposes (invalid URL, NaN, empty list, null string/date/time, etc.), otherwise `false`. |

## Exceptions / Errors
The function does not throw exceptions. It relies on `QVariant` and Qt type conversion routines, which themselves are exception-safe.

## Examples

### Example 1: Safe serialization to JSON-LD
```cpp
QVariant value = QVariant::fromValue(QUrl("invalid://"));
if (JsonLd::valueIsNull(value)) {
    // Skip serialization of invalid URL fields contained in JSON-LD output
}
```

### Example 2: Filtering out empty values from mixed metadata
```cpp
QVariantList metadata = { QVariant(""), QVariant(QDate::fromString("2020-01-01")), QVariantList{} };
std::vector<QVariant> nonNullValues;
for (const QVariant &item : metadata) {
    if (!JsonLd::valueIsNull(item)) {
        nonNullValues.push_back(item);
    }
}
```

## Notes
- Handles Qt types where `QVariant::isNull()` would be insufficient:
  - `QUrl`: Considers invalid URLs as null.
  - Floating point: Detects `NaN` values via `std::isnan`.
  - `QVariantList`: Treats empty lists as null-equivalent.
  - Qt6+ considerations: Deeply inspects `QString`, `QDate`, and `QDateTime`, because `QVariant::isNull()` only performs a shallow check.
- For types not explicitly listed in the `switch`, the function falls back to the general `v.isNull()` check.
- Designed to support JSON-LD value normalization and avoid emitting invalid or semantically empty fields when building JSON-LD documents.

# typeName

# `typeName`

Retrieves a concise type name for a JSON‑LD object, using an explicit `"className"` override if present or falling back to the Qt meta‑object’s C++ class name (stripped of any namespace qualifiers).

---

## Overview

The `typeName` function is a utility that determines the appropriate type identifier for a JSON‑LD document element. It first checks whether the JSON‑LD object carries a `"className"` property and uses that value if present. If not, it falls back to inspecting the Qt meta‑object (`QMetaObject`) of the containing C++ class, extracting the unqualified class name (i.e., trimming any leading `Namespace::` prefix).

---

## Function Signature

```cpp
static QString typeName(const QMetaObject *mo, const QVariant &v);
```

---

## Parameters

| Name | Type                         | Description                                                                                                         |
|:-----|:-----------------------------|:--------------------------------------------------------------------------------------------------------------------|
| `mo` | `const QMetaObject*`         | Pointer to the Qt meta‑object for the C++ class that represents the JSON‑LD element. Must not be `nullptr`.          |
| `v`  | `const QVariant&`            | A QVariant wrapping the JSON‑LD object (typically parsed as a `QJsonObject` internally); used to read `"className"`. |

---

## Returns

**Type:** `QString`

A string representing the type name:

1. If the JSON‑LD object has a non-empty `"className"` property, that value is returned verbatim.
2. Otherwise, the function inspects `mo->className()`.  
   - If it contains a C++ namespace separator `::`, only the substring after the last `::` is returned.
   - If no `::` is found, the entire class name is returned.

---

## Exceptions / Error Handling

- **Null Pointer Dereference:**  
  Passing a `nullptr` for `mo` leads to undefined behavior (dereferencing `mo->className()`). Ensure `mo` is always valid.
- **No Qt Exceptions:**  
  This function does not throw Qt exceptions. At worst, an empty or invalid `QVariant` simply yields an empty string which is then replaced by the fallback class name.

---

## Usage Examples

### Example 1: JSON‑LD override via `"className"`

```cpp
#include <QMetaObject>
#include <QVariant>
#include <QDebug>

// Suppose JsonLdDocument::readProperty(v, "className")
// returns a QVariant holding "CustomType"

QVariant jsonObject = /* ... loaded JSON-LD object ... */;
const QMetaObject *metaObj = MyEntity::staticMetaObject;

QString result = typeName(metaObj, jsonObject);
qDebug() << result; // Output: "CustomType"
```

### Example 2: Fallback to C++ class name (namespace stripped)

```cpp
#include <QMetaObject>
#include <QVariant>
#include <QDebug>

// jsonObject has no "className" property or it is empty.
QVariant jsonObject = /* ... loaded JSON-LD object without className ... */;

// The C++ type is declared in a namespace:
const QMetaObject *metaObj = MyNamespace::MyClass::staticMetaObject;

QString result = typeName(metaObj, jsonObject);
qDebug() << result; // Output: "MyClass"
```

### Example 3: Fallback with a global (no-namespace) class

```cpp
QVariant jsonObject = /* ... loaded JSON-LD ... */;
const QMetaObject *metaObj = GlobalClass::staticMetaObject;

QString result = typeName(metaObj, jsonObject);
qDebug() << result; // Output: "GlobalClass"
```

---

## Notes

- **JsonLdDocument Dependency**  
  Internally, `typeName` invokes:
  ```cpp
  JsonLdDocument::readProperty(v, "className").toString();
  ```
  Ensure that `JsonLdDocument::readProperty` is capable of extracting the `"className"` field from the `QVariant`-wrapped JSON‑LD object (commonly a `QJsonObject`).

- **UTF‑8 Safety**  
  The function uses `QString::fromUtf8(...)` to convert the raw C‑string returned by `mo->className()` into a `QString`, preserving any UTF‑8 encoded characters in the class name.

- **Namespace Stripping**  
  By design, only the part after the last `::` separator is used when no override is specified. This yields a shorter, more readable “type” identifier suitable for JSON‑LD contexts (where namespaces in C++ are generally irrelevant).

- **Thread Safety**  
  Reading from `QMetaObject` and converting strings is thread‑safe provided the Qt meta‑object system is initialized. No modifications are performed.

---

*End of documentation.*

# toJsonValue

# `toJsonValue`

## Overview
`JsonLdDocument::toJsonValue` serializes a `QVariant` held value into a `QJsonValue` suitable for JSON‑LD emission. It handles both primitive QVariant types and Qt meta‑object-aware composite objects. This function is the core bridge between Qt data structures (including nested lists and QObject/Q_GADGET-based types) and JSON‑serializable representations, automatically recursing into compound values, honoring `QMetaObject` metadata (properties, enums), and emitting structured JSON objects when needed.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `v` | `const QVariant &` | The source value that needs to be converted. May represent a primitive (QString, int, QDateTime, etc.), a list (`QVariantList`/`QSequentialIterable`), or a QObject/Q_GADGET-derived type exposed via Qt meta-object information. |

## Returns

**Type:** `QJsonValue`

A JSON-serializable representation of the input variant:

- Primitive values (strings, numbers, booleans, URLs, dates, times) are converted to their JSON equivalents.  
- Dates/times emit ISO 8601 strings, with additional metadata if a `QTimeZone` other than UTC is involved.  
- Enumerable containers become `QJsonArray`.  
- Composite types produce `QJsonObject` instances containing an `"@type"` entry (from `typeName`) plus serialized properties (respecting stored properties, enums, and `JsonLd::valueIsNull`).  
- Unhandled or empty inputs return a null JSON value.

## Exceptions / Errors

- No exceptions are thrown explicitly.  
- If the variant’s type lacks associated `QMetaObject` metadata and isn’t a handled primitive or iterable, the function logs (via `qCDebug`) an “unhandled value” warning and returns an empty `QJsonValue`.  
- Passing non-serializable or unsupported custom types will lead to the same fallback behavior—produce `{}` and log the issue.  
- The function assumes Qt meta-object information is accurate for composite types; missing or malformed metadata can result in incomplete serialization but not a crash.

## Examples

### Example 1: Primitive conversion

```cpp
QVariant primitive = QStringLiteral("https://example.org");
QJsonValue json = JsonLdDocument::toJsonValue(primitive);
// json is the string "https://example.org"
```

### Example 2: Composite object with enums and nested arrays

```cpp
MyGadget gadget;
// gadget has Q_GADGET with properties including enums and nested list
gadget.setStatus(MyGadget::Status::Active);
gadget.setIdentifiers({QStringLiteral("id1"), QStringLiteral("id2")});

QVariant value = QVariant::fromValue(gadget);
QJsonValue json = JsonLdDocument::toJsonValue(value);

// json is a QJsonObject like:
// {
//   "@type": "MyGadget",
//   "status": "Active",
//   "identifiers": ["id1", "id2"],
//   ...
// }
```

### Example 3: DateTime with non-UTC timezone

```cpp
QDateTime dt = QDateTime(QDate(2023, 6, 1), QTime(10, 0), QTimeZone("Europe/Berlin"));
QVariant value = dt;
QJsonValue json = JsonLdDocument::toJsonValue(value);

// json is an object:
// {
//    "@type": "QDateTime",
//    "@value": "2023-06-01T10:00:00",
//    "timezone": "Europe/Berlin"
// }
```

### Example 4: List conversion

```cpp
QVariant list = QVariant::fromValue(QVariantList{1, 2, 3});
QJsonValue json = JsonLdDocument::toJsonValue(list);
// json is a QJsonArray: [1, 2, 3]
```

## Notes

- **Meta-object awareness:** When a `QVariant` wraps a QObject/Q_GADGET, the function consults its `QMetaObject`. Stored properties are serialized recursively, with enums converted to their string keys. External enums (`QMetaType::IsEnumeration`) use `toString()` for legitimacy.
- **Type annotation:** Every serialized composite object gains an `"@type"` key whose value is derived from `typeName(mo, v)` ensuring JSON-LD context clarity.
- **Null filtering:** Properties whose values are considered null by `JsonLd::valueIsNull` are skipped, preventing unnecessary JSON clutter.
- **Iterable support:** `QSequentialIterable` is used to drain lists/arrays (including `QStringList`, `QVariantList`, etc.). Empty iterables map to a JSON null.
- **Enum namespacing workaround:** For classes under `KItinerary::`, enum values are prefixed with `http://schema.org/` to maintain compatibility with broader schema usage.
- **DateTime handling:** UTC datetimes emit pure ISO strings; timezone-aware datetimes produce objects with `"@type"`, `"@value"`, and `"timezone"` keys.
- **Logging:** Unhandled types are logged for debugging, enabling developers to extend serialization support as needed.

# toJson

# `toJson`

## Overview
`JsonLdDocument::toJson` transforms a Qt variant list into a JSON-LD compatible array. It iterates over each element in the provided `QList<QVariant>`, leverages `toJsonValue` to convert each entry into a `QJsonValue`, filters out non-object values, injects the JSON-LD `"@context"` declaration referencing Schema.org, and produces a `QJsonArray` where every entry represents a fully-formed JSON-LD object. This function is ideal when emitting structured JSON-LD documents from Qt data models.

## Parameters

| Name | Type | Description |
| --- | --- | --- |
| `data` | `const QList<QVariant> &` | The list of Qt variants that should be serialized into JSON-LD. Each element is converted via `toJsonValue` and must result in a JSON object to be included in the output array. Non-object values are silently skipped. |

## Returns
**Type:** `QJsonArray`  
The resulting JSON array contains the serialized (object) representations of the input variants. Each object includes the `"@context": "http://schema.org"` entry to ensure Schema.org semantics.

## Exceptions / Errors
- The function itself does not throw exceptions.
- Non-object results from `toJsonValue` are ignored, so they simply do not appear in the final array.
- Issues during serialization (e.g., unsupported types) are handled by `toJsonValue` (typically via logging and returning an empty value), which results in those elements being skipped silently.

## Examples

### Example 1: Serializing a list of gadgets
```cpp
QList<QVariant> gadgets;
gadgets << QVariant::fromValue(MyGadget{/*...*/});
gadgets << QVariant::fromValue(MyGadget{/*...*/});

QJsonArray array = document.toJson(gadgets);
// Each gadget becomes an object with "@context": "http://schema.org"
// and the returned array is suitable for embedding into a JSON-LD document body.
```

### Example 2: Combining primitives and composites
```cpp
QList<QVariant> input;
input << QStringLiteral("https://example.org"); // primitive gets ignored because not an object
input << QVariant::fromValue(MyCompositeObject{/*...*/});

QJsonArray array = document.toJson(input);
// Only the composite object appears in the output; primitives without object structure are filtered out.
```

## Notes
- Relies on `JsonLdDocument::toJsonValue` to perform the heavy lifting of serializing each QVariant. Only JSON objects produced by that helper are retained.
- Inserts `"@context": "http://schema.org"` into every object to align with JSON-LD expectations for Schema.org vocabulary.
- Useful when building a JSON-LD array of resources (affinities, places, actions, etc.) to be consumed by clients or emitted to schema-aware services.
- The function does not recurse itself; it trusts `toJsonValue` to properly represent nested lists, QObject/Q_GADGET structures, enums, dates, and other Qt types.

# toJson

# JsonLdDocument::toJson

```cpp
QJsonObject JsonLdDocument::toJson(const QVariant& data);
```

## Overview

Converts a Qt `QVariant` into a JSON‑LD document (`QJsonObject`) by leveraging the internal `toJsonValue()` serializer and injecting the standard Schema.org context. This function is intended as the final step in producing a valid JSON‑LD object: it ensures that the top‑level structure is a JSON object and annotates it with `@context : "http://schema.org"` so that downstream consumers can interpret the types and properties correctly.

## Parameters

| Name | Type               | Description                                                                                                                                 |
|:----:|:-------------------|:--------------------------------------------------------------------------------------------------------------------------------------------|
| data | `const QVariant&`  | The source value to be serialized. May represent a primitive (e.g. `int`, `QString`, `QDateTime`), a container (`QVariantList`, `QStringList`, etc.), or a Qt meta‑object type (QObject/Q_GADGET). Internally delegated to `toJsonValue()`. |

## Returns

**Type:** `QJsonObject`

A JSON object ready for JSON‑LD consumption:

- Contains all serialized properties from `data` (as produced by `toJsonValue()`), **if** `data` serializes to an object.
- Always includes an `@context` entry set to `"http://schema.org"`.
- Returns an **empty** `QJsonObject` if `data` does **not** serialize to an object (e.g. primitive values or arrays).

## Exceptions / Errors

- This function does **not** throw exceptions.
- If the input does not yield a JSON object via `toJsonValue()`, it silently returns an empty `QJsonObject`.
- Any logging or warnings for unhandled types occur inside `toJsonValue()`, not here.

## Examples

### Example 1: Serializing a Qt gadget (QObject/Q_GADGET)

```cpp
// Assume MyGadget is a Q_GADGET or QObject with properties: status (enum) and identifiers (QStringList).
MyGadget gadget;
gadget.setStatus(MyGadget::Status::Active);
gadget.setIdentifiers({ QStringLiteral("id1"), QStringLiteral("id2") });

QVariant variant = QVariant::fromValue(gadget);
QJsonObject jsonLd = JsonLdDocument::toJson(variant);

/*
 jsonLd == {
   "@context": "http://schema.org",
   "@type":    "MyGadget",
   "status":   "Active",
   "identifiers": ["id1", "id2"]
 }
*/
```

### Example 2: Handling primitive or non‑object input

```cpp
// Serializing a simple string produces no object, so toJson() returns {}.
QVariant primitive = QStringLiteral("Hello, world!");
QJsonObject jsonLd = JsonLdDocument::toJson(primitive);

// jsonLd.isEmpty() == true
```

### Example 3: Embedding a QDateTime with timezone

```cpp
// QDateTime with Europe/Berlin timezone becomes a JSON-LD object.
QDateTime dt(QDate(2023, 6, 1), QTime(10, 0), QTimeZone("Europe/Berlin"));
QVariant value = dt;

QJsonObject jsonLd = JsonLdDocument::toJson(value);
/*
 jsonLd == {
   "@context":  "http://schema.org",
   "@type":     "QDateTime",
   "@value":    "2023-06-01T10:00:00",
   "timezone":  "Europe/Berlin"
 }
*/
```

## Notes

- **Relies on `toJsonValue()`**: All heavy lifting of serializing primitives, lists, dates, enums, and meta‑object properties is delegated to `JsonLdDocument::toJsonValue(const QVariant&)`.  
- **Top‑level object enforcement**: If `toJsonValue()` returns anything other than a `QJsonObject` (e.g. array or primitive), `toJson()` drops it and returns an empty object.  
- **Automatic context injection**: After successful object serialization, `@context` is set to `"http://schema.org"`, conforming to common JSON‑LD conventions.  
- **No additional metadata**: Unlike `toJsonValue()`, `toJson()` does *not* add an `@type` key itself (that is handled upstream); it solely manages the context envelope.  
- **Zero-overhead error handling**: Non‑object inputs do not cause exceptions or logs here—calling code should check for an empty result if objectness is required.  

---

## See Also

- **JsonLdDocument::toJsonValue** — Recursively converts `QVariant` data into a `QJsonValue`, handling primitives, iterables, Q_GADGET/QObject types, enums, date/time zones, and composite objects.  
- **JSON‑LD Specification** — Understanding the role of `@context` in linked data documents:  
  <https://www.w3.org/TR/json-ld11/>.

# readProperty

# `readProperty`

## Overview
`readProperty` is a utility function provided by `JsonLdDocument` that retrieves a property value from a Qt meta-object-based gadget (typically a `QVariant` wrapping a Qt struct or class). It introspects the stored type, locates the named property via Qt’s meta-object system, and reads the value directly from the gadget’s memory.

This function is useful when you need to dynamically access properties of QVariant-backed objects without needing compile-time type information, such as when processing JSON-LD conversions or generic serialization/deserialization routines.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `obj` | `const QVariant &` | The QVariant wrapping a gadget or meta-object instance. The function uses the variant’s user type to locate the meta-object containing the requested property. |
| `name` | `const char *` | The name of the property to read. The name must exactly match a property declared in the gadget’s Q_PROPERTY declarations. |

## Returns
`QVariant`

- The value of the requested property wrapped as a QVariant.
- Returns an empty QVariant if:
  - The variant’s user type has no associated meta-object.
  - The named property does not exist on the meta-object.
  - The propertyexists but cannot be read (e.g., lacks a reader).

## Exceptions/Errors
- This function does not throw exceptions; instead, it uses empty QVariant as an error/absence indicator.
- If the caller passes a `nullptr` or invalid property name, the function safely returns an empty QVariant.
- The property must be declared with the `Q_PROPERTY` macro; otherwise, it cannot be found via `QMetaObject`.

## Examples

### Example 1: Reading a Property from a Gadget
```cpp
struct Person {
    Q_GADGET
    Q_PROPERTY(QString name MEMBER name)
    QString name;
};

QVariant personVariant = QVariant::fromValue(Person{"Alice"});
QVariant nameValue = document.readProperty(personVariant, "name");

qDebug() << nameValue.toString(); // Outputs: "Alice"
```

### Example 2: Safely Handling Missing Properties
```cpp
struct Point {
    Q_GADGET
    Q_PROPERTY(int x MEMBER x)
    int x;
};

QVariant pointVariant = QVariant::fromValue(Point{42});
QVariant yValue = document.readProperty(pointVariant, "y");  // Property "y" does not exist

if (!yValue.isValid()) {
    qWarning() << "Requested property not found.";
}
```

## Notes
- `readProperty` relies on Qt’s meta-object system, so the wrapped type must be registered with `Q_DECLARE_METATYPE` and employ `Q_GADGET`/`Q_OBJECT` with `Q_PROPERTY` declarations.
- The function uses `QMetaType(obj.userType()).metaObject()` to obtain the meta-object; this operation returns `nullptr` for types without static meta-object metadata.
- Since the function accesses the gadget’s memory via `prop.readOnGadget(obj.constData())`, the QVariant must remain valid for the duration of the property read.
- This method performs read-only access; to modify a property, use the corresponding `prop.writeOnGadget`.
- The property name lookup is case-sensitive and must match the name used in the `Q_PROPERTY` declaration.

# writeProperty

# `writeProperty`

```cpp
void JsonLdDocument::writeProperty(QVariant &obj, const char *name, const QVariant &value)
```

---

## Overview

`writeProperty` is a convenience helper in **JsonLdDocument** that uses Qt’s meta‑object system to dynamically assign a named property on an object wrapped inside a `QVariant`. It:

1. Retrieves the `QMetaObject` for the QVariant’s contained type.
2. If a meta‑object exists, delegates to `writePropertyImpl()` to perform the actual property lookup and assignment.

This is particularly useful when building JSON‑LD representations of C++ objects (both `QObject` subclasses and `Q_GADGET` types) without compile‑time knowledge of their concrete class definitions.

---

## Parameters

| Name    | Type             | Description                                                                                                                                      |
|:-------:|:-----------------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| `obj`   | `QVariant &`     | Reference to a `QVariant` that wraps an instance of a Qt meta‑object type (e.g. a `QObject*` or a `Q_GADGET`‐annotated struct/class).              |
| `name`  | `const char *`   | The exact name of the property to write. Must match a `Q_PROPERTY` identifier declared in the target’s meta‑object.                               |
| `value` | `const QVariant &` | The new value for the property. Must be convertible to the target property’s declared type (e.g. `QString`, `int`, a custom meta‑type, etc.). |

---

## Return Value

```cpp
void
```

This function does **not** return a value. If the required meta‑object or property cannot be found, it simply returns early without making any changes.

---

## Errors / Exceptions

- **No exceptions thrown**.  
- If `obj` does not contain a registered Qt meta‑object type (i.e. `QMetaType(obj.userType()).metaObject()` yields `nullptr`), the method returns immediately.
- If the given `name` does not correspond to a valid `Q_PROPERTY` in the meta‑object, or if converting `value` to the property’s type fails, the underlying `writePropertyImpl()` will handle (and possibly log) the failure and the property remains unchanged.

---

## Examples

### Example 1: Writing to a `QObject`‑derived class

```cpp
#include <QObject>
#include <QVariant>
#include <QDebug>
#include "JsonLdDocument.h"

class Person : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString name  READ name  WRITE setName)
    Q_PROPERTY(int     age   READ age   WRITE setAge)

public:
    using QObject::QObject;

    QString name() const { return m_name; }
    void    setName(const QString &n) { m_name = n; }

    int     age() const { return m_age; }
    void    setAge(int a) { m_age = a; }

private:
    QString m_name;
    int     m_age = 0;
};

int main()
{
    Person person;
    QVariant personVariant = QVariant::fromValue(&person);

    JsonLdDocument doc;
    doc.writeProperty(personVariant, "name", QVariant("Alice"));
    doc.writeProperty(personVariant, "age",  QVariant(30));

    qDebug() << "Name:" << person.name();  // Output: "Alice"
    qDebug() << "Age: " << person.age();   // Output: 30

    return 0;
}
```

---

### Example 2: Writing to a `Q_GADGET`‑based struct

```cpp
#include <QVariant>
#include <QDebug>
#include "JsonLdDocument.h"

struct Address {
    Q_GADGET
    Q_PROPERTY(QString city    MEMBER city)
    Q_PROPERTY(QString country MEMBER country)

    QString city;
    QString country;
};
Q_DECLARE_METATYPE(Address)

int main()
{
    Address addr;
    QVariant addrVariant = QVariant::fromValue(addr);

    JsonLdDocument doc;
    doc.writeProperty(addrVariant, "city",    QVariant("Paris"));
    doc.writeProperty(addrVariant, "country", QVariant("France"));

    // Extract the updated gadget
    Address updated = addrVariant.value<Address>();
    qDebug() << "City:   " << updated.city;    // Output: "Paris"
    qDebug() << "Country:" << updated.country; // Output: "France"

    return 0;
}
```

---

## Implementation Notes

- **Meta‑Object Requirement**  
  The target type **must** be a Qt meta‑object (either a `QObject` subclass or a `Q_GADGET` with `Q_DECLARE_METATYPE`). Otherwise, the method will silently no‑op.

- **Delegation to `writePropertyImpl()`**  
  All actual property resolution, QVariant conversion, and potential logging happen inside `writePropertyImpl()`. This call passes:
  ```cpp
  writePropertyImpl(mo, obj.data(), name, value);
  ```
  where `mo` is the pointer to the type’s `QMetaObject`.

- **Silent Failure**  
  By design, `writeProperty` does not throw exceptions or print errors on missing properties/meta‑objects—this allows higher‑level JSON‑LD generation logic to remain streamlined.

- **Thread Safety**  
  The method itself is not inherently thread‑safe if the wrapped object is accessed concurrently. Ensure proper synchronization when modifying properties from multiple threads.

- **Use Cases**  
  - Dynamically building JSON‑LD documents from heterogeneous C++ objects  
  - Generic property injection into Qt meta‑types without compile‑time type branching  
  - Bridging C++ data structures and JSON‑LD serialization layers in Qt applications  

---  

*End of documentation for `JsonLdDocument::writeProperty`.*

# writePropertyImpl

```markdown
# `writePropertyImpl`

## Overview
`writePropertyImpl` is an internal helper that writes a `QVariant` value into a property exposed through a Qt `QMetaObject`. It is typically used in `JsonLdDocument` to populate fields of Qt-based “gadget” objects (lightweight value types) when constructing JSON-LD payloads. The method looks up the named property in the provided meta-object and, if found, forwards the value into the gadget using Qt’s meta-property system.

## Parameters

| Name    | Type                        | Description |
|---------|-----------------------------|-------------|
| `mo`    | `const QMetaObject*`        | The meta-object describing the gadget or QObject whose property should be written. It must describe a type that exposes the property named in `name`. |
| `obj`   | `void*`                      | Pointer to the gadget or QObject instance into which the property is written. The object must be compatible with `mo`. |
| `name`  | `const char*`                | Null-terminated string containing the name of the property to set. |
| `value` | `const QVariant&`            | The value to assign to the property. The type must be convertible to the meta-property’s expected type. |

## Returns
This function returns `void`. It performs the write operation as a side effect; there is no return value.

## Exceptions / Errors
- The function performs no exception throwing.
- If the property name is not found in `mo` (`indexOfProperty` returns a negative index), the method silently returns without modifying anything.
- Writing the value via `writeOnGadget` may fail (e.g., due to type mismatch), but Qt’s meta-object system will typically report this via debug output; the function itself does not report success or failure.

## Examples

### Example 1: Writing to a Qt gadget property
```cpp
struct Person {
    Q_GADGET
    Q_PROPERTY(QString name MEMBER name)
public:
    QString name;
};

Person person;
JsonLdDocument doc;
doc.writePropertyImpl(Person::staticMetaObject(), &person, "name", QVariant("Alice"));
// After the call, person.name == "Alice"
```

### Example 2: Updating a QObject property dynamically
```cpp
class Article : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString title READ title WRITE setTitle)
public:
    QString title() const { return m_title; }
    void setTitle(const QString& title) { m_title = title; }

private:
    QString m_title;
};

Article article;
JsonLdDocument doc;
doc.writePropertyImpl(Article::staticMetaObject(), &article, "title", QVariant("Introduction to JSON-LD"));
// Article title is now "Introduction to JSON-LD"
```

## Notes
- This helper is most useful when working with Qt’s meta-type system, where properties are declared with `Q_PROPERTY` or within `Q_GADGET`/`QObject`.
- The caller must ensure that `obj` truly points to an instance described by `mo`; otherwise, behavior is undefined.
- Because the method uses `writeOnGadget`, it can write into gadgets, not just QObject derivatives (as long as the meta-object is available).
- No thread-safety guarantees are provided; calls should respect Qt’s threading rules for the involved objects.
- It is the caller’s responsibility to ensure the `QVariant` holds a type compatible with the property’s declared type (or a type that Qt can convert to it).

# removeProperty

# `JsonLdDocument::removeProperty`

```cpp
void JsonLdDocument::removeProperty(QVariant &obj, const char *name)
```

---

## Overview

`removeProperty` is a convenience helper in **JsonLdDocument** for clearing or deleting a named property on a Qt meta‑object wrapped inside a `QVariant`. Under the hood, it simply delegates to `writeProperty()` with an empty `QVariant`, effectively resetting the target property to its default/invalid value or removing it from the JSON‑LD representation.

Use `removeProperty` when you need to “unset” a previously assigned `Q_PROPERTY` on a `QObject`‑derived class or a `Q_GADGET` type at runtime, without compile‑time knowledge of the concrete type.

---

## Parameters

| Name   | Type             | Description                                                                                                                                       |
|:------:|:-----------------|:--------------------------------------------------------------------------------------------------------------------------------------------------|
| `obj`  | `QVariant &`     | Reference to a `QVariant` that wraps an instance of a Qt meta‑object type (e.g. a `QObject*` or a `Q_GADGET`‑annotated struct/class).               |
| `name` | `const char *`   | The exact name of the property to remove. Must match a `Q_PROPERTY` identifier declared in the target’s meta‑object.                               |

---

## Returns

```cpp
void
```

This method does **not** return a value. If the target meta‑object or property cannot be found, it simply no‑ops without throwing or logging an error.

---

## Errors / Exceptions

- **No exceptions thrown.**  
- If `obj` does not contain a registered Qt meta‑object type (i.e. `QMetaType(obj.userType()).metaObject()` yields `nullptr`), the method returns immediately.  
- If `name` does not correspond to a valid `Q_PROPERTY` in the meta‑object, or if clearing the property fails, the underlying `writePropertyImpl()` will handle (and possibly log) the failure silently and the property remains unchanged.

---

## Examples

### Example 1: Removing a `QObject`‑derived property

```cpp
#include <QObject>
#include <QVariant>
#include <QDebug>
#include "JsonLdDocument.h"

class Person : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString name  READ name  WRITE setName)
    Q_PROPERTY(int     age   READ age   WRITE setAge)

public:
    using QObject::QObject;
    QString name() const { return m_name; }
    void    setName(const QString &n) { m_name = n; }
    int     age() const { return m_age; }
    void    setAge(int a) { m_age = a; }

private:
    QString m_name;
    int     m_age = 0;
};

int main()
{
    Person person;
    QVariant personVariant = QVariant::fromValue(&person);

    JsonLdDocument doc;
    // Set properties
    doc.writeProperty(personVariant, "name", QVariant("Alice"));
    doc.writeProperty(personVariant, "age",  QVariant(30));

    qDebug() << "Before removal:";
    qDebug() << "  Name:" << person.name();  // "Alice"
    qDebug() << "  Age: " << person.age();   // 30

    // Remove the 'age' property
    doc.removeProperty(personVariant, "age");

    qDebug() << "After removal:";
    qDebug() << "  Name:" << person.name();  // "Alice"
    qDebug() << "  Age: " << person.age();   // 0 (reset to default)

    return 0;
}
```

### Example 2: Removing a `Q_GADGET`‑based struct property

```cpp
#include <QVariant>
#include <QDebug>
#include "JsonLdDocument.h"

struct Address {
    Q_GADGET
    Q_PROPERTY(QString city    MEMBER city)
    Q_PROPERTY(QString country MEMBER country)

    QString city;
    QString country;
};
Q_DECLARE_METATYPE(Address)

int main()
{
    Address addr;
    QVariant addrVariant = QVariant::fromValue(addr);

    JsonLdDocument doc;
    // Set properties
    doc.writeProperty(addrVariant, "city",    QVariant("Paris"));
    doc.writeProperty(addrVariant, "country", QVariant("France"));

    qDebug() << "Before removal:";
    Address before = addrVariant.value<Address>();
    qDebug() << "  City:   " << before.city;    // "Paris"
    qDebug() << "  Country:" << before.country; // "France"

    // Remove the 'country' property
    doc.removeProperty(addrVariant, "country");

    qDebug() << "After removal:";
    Address after = addrVariant.value<Address>();
    qDebug() << "  City:   " << after.city;      // "Paris"
    qDebug() << "  Country:" << after.country;   // "" (empty QString)

    return 0;
}
```

---

## Notes

- **Delegation to `writeProperty`**  
  `removeProperty(obj, name)` is equivalent to:
  ```cpp
  writeProperty(obj, name, QVariant());
  ```
  All meta‑object lookup, property resolution, and conversion logic is handled by `writeProperty()` and its underlying `writePropertyImpl()`.

- **Meta‑Object Requirement**  
  The target type **must** be a Qt meta‑object (either a `QObject` subclass or a `Q_GADGET` with `Q_DECLARE_METATYPE`). Otherwise, no action is performed.

- **Silent Failure**  
  By design, `removeProperty` does not throw exceptions or produce error output on missing properties or meta‑objects, keeping higher‑level JSON‑LD workflow uncluttered.

- **Thread Safety**  
  Not inherently thread‑safe if the wrapped object is accessed concurrently. Synchronize externally when modifying properties from multiple threads.

- **Use Cases**  
  - Dynamically stripping optional or unset properties when building JSON‑LD documents.  
  - Resetting gadget or QObject fields to defaults without knowing the concrete class at compile time.  
  - Cleaning up previously injected metadata before serialization.  

---

*End of documentation for `JsonLdDocument::removeProperty`.*


# apply

# `JsonLdDocument::apply`

Merge two `QVariant` instances (typically wrapping Qt gadgets) in a deep‑merge fashion, letting non‑null values in the right‑hand side override or extend those in the left‑hand side. Handles nested gadgets and both internal and external enumeration properties.

---

## Overview

The `apply` function performs a recursive, property‑wise merge of two `QVariant` objects:

- **Null handling**:  
  - If `rhs` is null, returns `lhs`.  
  - If `lhs` is null, returns `rhs`.
- **Type checking**:  
  - If `lhs` and `rhs` have mismatched Qt metatype IDs, logs a warning and returns an empty `QVariant`.
- **Gadget merging** (`Q_GADGET` / `Q_OBJECT`):  
  - Iterates over all stored properties in the gadget’s `QMetaObject`.  
  - Writes non‑null values from `rhs` into the result.  
  - Recursively merges nested gadget properties.
- **Enumeration support**:  
  - Converts a `QString` value (`rhs`) into the corresponding enum constant, for both:  
    1. **Internal enums** declared in the gadget’s own `QMetaObject`.  
    2. **External enums** declared in other `QMetaObject`s with a matching type name.

Any invalid or unknown enum values, missing meta‑objects, or type mismatches are reported via `qCWarning(Log)`.

---

## Function Signature

```cpp
QVariant JsonLdDocument::apply(const QVariant& lhs, const QVariant& rhs);
```

---

## Parameters

| Name  | Type                | Description                                                                                  |
|-------|---------------------|----------------------------------------------------------------------------------------------|
| `lhs` | `const QVariant&`   | The “base” value or gadget to merge into. If null, the function returns `rhs`.              |
| `rhs` | `const QVariant&`   | The “override” value or gadget. Non‑null properties here overwrite or extend those in `lhs`. |

---

## Return Value

**Type:** `QVariant`

- A new `QVariant` holding the merged gadget/value.
- If both inputs are null, returns a null `QVariant`.
- If a type mismatch is detected (`lhs.userType() != rhs.userType()`), logs a warning and returns an empty `QVariant` (i.e., `QVariant{}`).

---

## Errors & Warnings

The function does **not** throw C++ exceptions but will emit warnings via `qCWarning(Log)` in these scenarios:

| Condition                                                 | Logged Message                                           |
|-----------------------------------------------------------|----------------------------------------------------------|
| `lhs` and `rhs` user types differ                         | `"type mismatch during merging: <lhs> <rhs>"`            |
| Encountered an internal enum but failed to map enum key   | `"Got unknown enum value <rhs> for <propertyType>"`      |
| No meta‑object found for an external enum type            | `"No meta object found for enum type: <propertyType>"`   |
| Could not locate the `QMetaEnum` for an external enum     | `"Could not find QMetaEnum for <propertyType>"`          |
| Unknown enum key for an external enum                     | `"Unknown enum value <rhs> for <propertyType>"`          |

---

## Examples

The following examples illustrate typical usage patterns of `apply()`. Assume that `doc` is an instance of `JsonLdDocument`.

---

### Example 1: Merging Simple Gadgets

```cpp
#include <QVariant>
#include <QDebug>

// Define nested gadget types
struct Address {
    Q_GADGET
    Q_PROPERTY(QString city MEMBER city)
    Q_PROPERTY(QString country MEMBER country)
public:
    QString city;
    QString country;
};

struct Person {
    Q_GADGET
    Q_PROPERTY(QString name MEMBER name)
    Q_PROPERTY(int age MEMBER age)
    Q_PROPERTY(Address address MEMBER address)
public:
    QString name;
    int age;
    Address address;
};

int main() {
    JsonLdDocument doc;

    // Base object
    Person base;
    base.name    = "Alice";
    base.age     = 30;
    base.address = {"New York", "USA"};

    // Override: only age and nested city
    Person override;
    override.age           = 31;
    override.address.city  = "San Francisco";
    // override.address.country is left default (empty)

    QVariant lhs = QVariant::fromValue(base);
    QVariant rhs = QVariant::fromValue(override);

    QVariant mergedVar = doc.apply(lhs, rhs);
    Person merged = mergedVar.value<Person>();

    qDebug() << merged.name
             << merged.age
             << merged.address.city
             << merged.address.country;
    // Output: "Alice" 31 "San Francisco" "USA"
}
```

---

### Example 2: Handling Enumerations from QString

```cpp
#include <QVariant>
#include <QDebug>

class ColorfulItem : public QObject {
    Q_OBJECT
    Q_PROPERTY(Color color MEMBER m_color)
public:
    enum Color { Red, Green, Blue };
    Q_ENUM(Color)
    Color m_color;
};

int main() {
    JsonLdDocument doc;

    // Base gadget with default color
    ColorfulItem baseItem;
    baseItem.m_color = ColorfulItem::Red;

    // Override color via QString
    QVariant rhs = QVariant::fromValue(QStringLiteral("Blue"));
    // Note: we must wrap rhs in a gadget-level QVariant<> for property-level merge:
    // use a temporary gadget or manually assign to the property.

    // Simplest approach: create a temp gadget holding the QString
    ColorfulItem overrideItem;
    overrideItem.setProperty("color", rhs);

    QVariant lhsVar = QVariant::fromValue(baseItem);
    QVariant rhsVar = QVariant::fromValue(overrideItem);

    QVariant resultVar = doc.apply(lhsVar, rhsVar);
    ColorfulItem result = resultVar.value<ColorfulItem>();

    qDebug() << "Merged color enum value:" << int(result.m_color);
    // Output: Merged color enum value: 2  (i.e. Blue)
}
```

---

## Notes & Implementation Details

- **Meta‑type driven**: Uses `QMetaType` and `QMetaObject` to introspect and iterate gadget properties.
- **Property filter**: Only merges properties for which `prop.isStored() == true`.
- **Deep merge**: If a property’s type is itself a gadget (i.e. `QMetaType::IsGadget`), `apply` is called recursively to merge nested sub‑objects.
- **Enum resolution**:
  - **Internal enums**: Declared in the same meta‑object. Looked up via `prop.enumerator()`.
  - **External enums**: Declared in other meta‑objects. Attempt to locate a `QMetaEnum` by name and convert the string key to its integer value.
- **Logging**: All anomalies (type mismatches, missing meta-information, unknown enum keys) are reported to the Qt logging category `Log` using `qCWarning(Log)`.

---

*End of Documentation*

# registerType

# `JsonLdDocument::registerType`

Registers a new type in the global JSON‑LD type registry so that `JsonLdDocument` can recognize, instantiate, and serialize/deserialize custom C++/Qt types by name.

---

## Overview

The `registerType` method inserts a new entry—comprising a string type name, a Qt meta‑object pointer, and a Qt meta‑type ID—into the shared, sorted `typeResgistry()`. This enables the JSON‑LD subsystem to look up type metadata at runtime for reflection, serialization, and deserialization. If the same type name is registered more than once, a warning is emitted and the registry remains unchanged.

```cpp
void JsonLdDocument::registerType(const char *typeName,
                                  const QMetaObject *mo,
                                  int metaTypeId);
```

---

## Parameters

| Name         | Type                       | Description                                                                                                                                       |
|--------------|----------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `typeName`   | `const char*`              | Null‑terminated, case‑sensitive name of the type. **Must** remain valid (e.g. string literal or static storage) for the lifetime of the program. |
| `mo`         | `const QMetaObject*`       | Pointer to the Qt meta‑object for the type (`&MyType::staticMetaObject`). Used for introspection and invocation of Qt’s meta‑type system.        |
| `metaTypeId` | `int`                      | Qt meta‑type ID (as returned by `QMetaType::type("MyType")` or `qRegisterMetaType<MyType>()`).                                                   |

---

## Returns

```cpp
void
```

This function does not return a value. On success, the global registry is updated in place. On duplicate registration, only a warning is issued.

---

## Exceptions / Errors

- **Memory Allocation**  
  - May throw `std::bad_alloc` if inserting into the underlying `std::vector<TypeInfo>` requires allocation.  
- **Duplicate Registration Warning**  
  - If `typeName` is already present in the registry (exact string match), no insertion occurs and a warning is emitted via Qt’s logging system:
    ```txt
    QJsonLdDocument: Type already registered: MyType
    ```

---

## Examples

### Example 1: Registering a Custom Type

```cpp
#include "JsonLdDocument.h"
#include <QMetaObject>
#include <QMetaType>

// Assume you have a custom C++/Qt class Foo:
class Foo { /* ... */ };
Q_DECLARE_METATYPE(Foo)

void registerFooType()
{
    // Ensure the Foo type is known to QMetaType first:
    qRegisterMetaType<Foo>("Foo");

    // Now register it with JsonLdDocument
    JsonLdDocument::registerType(
        "Foo",                      // type name for JSON‑LD
        &Foo::staticMetaObject,     // Qt meta‑object for Foo
        QMetaType::type("Foo")      // Qt meta‑type ID
    );
}
```

### Example 2: Handling Duplicate Registration

```cpp
#include "JsonLdDocument.h"

void registerMyWidgetTwice()
{
    // First registration
    JsonLdDocument::registerType("MyWidget", &MyWidget::staticMetaObject, QMetaType::type("MyWidget"));

    // Second registration of the same name issues a warning but does not overwrite:
    JsonLdDocument::registerType("MyWidget", &MyWidget::staticMetaObject, QMetaType::type("MyWidget"));
    // → Warning: Type already registered: MyWidget
}
```

---

## Notes

- **Sorted Insertion**  
  Internally, the function uses `std::lower_bound` on the sorted `typeResgistry()` vector for O(log n) lookup and insertion, ensuring fast retrieval by type name.
- **Lifetime of `typeName`**  
  The registry stores the raw `const char*` pointer. The pointed‐to string must remain valid for as long as the registry is used (typically the entire application lifetime).
- **Thread Safety**  
  - The underlying registry is initialized lazily (see `typeResgistry()`) in a thread‑safe manner due to C++11 function‑local `static`.  
  - **However**, concurrent calls to `registerType` (or any mutation of the registry) must be externally synchronized if used across threads.
- **Dependency**  
  Relies on the global `typeResgistry()` container (see [typeResgistry documentation](#typeResgistry) for details on lazy initialization and built‑in types).
- **Logging**  
  Warnings are emitted via Qt’s `qCWarning(Log)` where `Log` is the relevant `QLoggingCategory` for JSON‑LD operations.

---

### See Also

- **`typeResgistry()`** — Accessor for the global, lazily‑initialized type registry (`std::vector<TypeInfo>&`).
- **`QMetaObject`** / **`QMetaType`** — Qt reflection and meta‑type system.

# registerType

# `JsonLdDocument::registerType<T>`

Registers a C++/Qt type **`T`** in the global JSON‑LD type registry.  
This templated overload is a convenience wrapper that deduces all metadata from the type `T` (its JSON‑LD type name, its Qt meta‑object, and its Qt meta‑type ID) and forwards them to the non‑template overload:

```cpp
template <typename T>
static inline void JsonLdDocument::registerType()
{
    registerType(
        T::typeName(),
        &T::staticMetaObject,
        qMetaTypeId<T>()
    );
}
```

---

## Template Parameter

| Name | Requirements |
|:----:|--------------|
| `T`  | The C++/Qt class or struct to register. <br><br>**Must provide:**  
- A static function or constexpr `static const char* typeName()` returning a null‑terminated JSON‑LD type name.  
- A Qt meta‑object (via `Q_GADGET` or `Q_OBJECT`) so that `&T::staticMetaObject` is valid.  |

---

## Parameters

This overload takes **no runtime parameters**—all required data is extracted from the template type `T`:

| Source                      | Used For                                           |
|-----------------------------|----------------------------------------------------|
| `T::typeName()`             | JSON‑LD type name (must remain valid for the app’s lifetime) |
| `&T::staticMetaObject`      | Qt meta‑object pointer (introspection/serialization)        |
| `qMetaTypeId<T>()`          | Qt meta‑type ID (reflection/invocation)                     |

---

## Return Value

```cpp
void
```

No return value. On success, `T` is inserted into the global registry.

---

## Exceptions / Errors

| Condition                         | Behavior                                                                                   |
|-----------------------------------|--------------------------------------------------------------------------------------------|
| **Memory allocation failure**     | Throws `std::bad_alloc` if expanding the underlying container fails.                       |
| **Duplicate registration**        | If `T::typeName()` already exists in the registry, the call is skipped and a Qt warning is emitted:<br>`QJsonLdDocument: Type already registered: <typeName>` |

---

## Examples

### Example 1: Basic Registration of a Q_GADGET Type

```cpp
#include "JsonLdDocument.h"
#include <QMetaType>

class MyGadget {
    Q_GADGET
public:
    static constexpr const char* typeName() { return "MyGadget"; }
};
Q_DECLARE_METATYPE(MyGadget)

int main() {
    // Registers MyGadget::typeName()=="MyGadget", &MyGadget::staticMetaObject, qMetaTypeId<MyGadget>()
    JsonLdDocument::registerType<MyGadget>();
    return 0;
}
```

### Example 2: Ensuring Qt Meta‑Type Registration First

```cpp
#include "JsonLdDocument.h"
#include <QMetaType>

class Widget {
    Q_OBJECT
public:
    static const char* typeName() { return "Widget"; }
};
Q_DECLARE_METATYPE(Widget)

void initWidgetType() {
    // Make Qt aware of Widget (for queued signals/slots, etc.)
    qRegisterMetaType<Widget>("Widget");

    // Now register Widget with the JSON‑LD subsystem
    JsonLdDocument::registerType<Widget>();
}
```

### Example 3: Duplicate Registration Warning

```cpp
class CustomType {
    Q_GADGET
public:
    static constexpr const char* typeName() { return "CustomType"; }
};
Q_DECLARE_METATYPE(CustomType)

void registerCustomTypeTwice() {
    JsonLdDocument::registerType<CustomType>(); // first registration
    JsonLdDocument::registerType<CustomType>(); 
    // → Warning: QJsonLdDocument: Type already registered: CustomType
}
```

---

## Notes

- **Underlying Call**  
  Internally invokes:
  ```cpp
  void JsonLdDocument::registerType(const char* typeName,
                                    const QMetaObject* mo,
                                    int metaTypeId);
  ```
- **String Lifetime**  
  The registry stores raw `const char*` pointers. Ensure that `T::typeName()` returns a pointer to static or literal storage valid for the entire application.
- **Sorted Registry**  
  A sorted `std::vector<TypeInfo>` is used under the hood (via `std::lower_bound`) for O(log n) lookups and insertions.
- **Thread Safety**  
  The global registry is lazily initialized in a thread‑safe manner (C++11 function‑local `static`), but concurrent mutations (i.e. multiple `registerType` calls) must be synchronized externally.
- **Logging**  
  Warnings and errors are emitted via Qt’s logging system (`qCWarning(Log)`) under the JSON‑LD category.

---

## See Also

- **`JsonLdDocument::registerType(const char*, const QMetaObject*, int)`** – Core non-template registration function  
- **`typeResgistry()`** – Accessor for the lazily‑initialized global type registry  
- **[QMetaObject](https://doc.qt.io/qt-5/qmetaobject.html)** – Qt reflection and introspection  
- **[QMetaType](https://doc.qt.io/qt-5/qmetatype.html)** – Qt meta‑type system and runtime type IDs

# writeProperty

# `JsonLdDocument::writeProperty<T>`

```cpp
template<typename T>
inline void JsonLdDocument::writeProperty(T &obj, const char *name, const QVariant &value)
{
    writePropertyImpl(&T::staticMetaObject, &obj, name, value);
}
```

---

## Overview
`writeProperty` is a templated convenience wrapper in `JsonLdDocument` that writes a `QVariant` value into a named property of a Qt gadget or `QObject`‐derived instance. Internally, it forwards the call to the more general `writePropertyImpl`, automatically supplying the static meta-object for the type `T`. This is particularly useful when building JSON‑LD payloads by populating Qt‑based “lightweight” value types (gadgets) or standard `QObject` properties.

---

## Template Parameters

| Name | Requirements                                                                                 |
|------|----------------------------------------------------------------------------------------------|
| `T`  | A Qt gadget (annotated with `Q_GADGET`) or a `QObject` subclass (using `Q_OBJECT`) that exposes the target property via `Q_PROPERTY`. Must provide a public static member `staticMetaObject`. |

---

## Parameters

| Name     | Type                    | Description                                                                                                                                       |
|----------|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| `obj`    | `T &`                   | Reference to the gadget or `QObject` instance whose property will be written.                                                                      |
| `name`   | `const char *`          | Null-terminated C‑string specifying the name of the property to set. Must match one of the properties declared via `Q_PROPERTY` in `T`.           |
| `value`  | `const QVariant &`      | The value to assign to the property. Must be convertible (directly or via Qt’s type conversion) to the property’s declared type.                  |

---

## Returns
`void`  
> This function performs its action as a side effect and does not return a value.

---

## Exceptions / Errors
- **No exceptions are thrown** by `writeProperty`.  
- If the property name is not found in the meta-object (`indexOfProperty` < 0) or if the write fails (type mismatch, conversion error, etc.), the call will silently do nothing or emit Qt debug warnings. There is no direct error propagation from this method.

---

## Examples

### 1. Writing to a Qt Gadget Property

```cpp
struct Person {
    Q_GADGET
    Q_PROPERTY(QString name MEMBER name)
public:
    QString name;
};

Person person;
JsonLdDocument doc;
doc.writeProperty(person, "name", QVariant(QStringLiteral("Alice")));

// After the call, person.name == "Alice"
```

### 2. Updating a QObject Property Dynamically

```cpp
class Article : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString title READ title WRITE setTitle)
public:
    QString title() const { return m_title; }
    void setTitle(const QString& t) { m_title = t; }

private:
    QString m_title;
};

Article article;
JsonLdDocument doc;
doc.writeProperty(article, "title", QVariant(QStringLiteral("Introduction to JSON-LD")));

// article.title() → "Introduction to JSON-LD"
```

---

## Notes
- **Compile‑time convenience**: You do not need to specify the meta-object pointer manually; `writeProperty` picks up `T::staticMetaObject` for you.  
- **Type safety**: Ensure that the `QVariant` you pass can be converted to the target property’s type (or is already of that type).  
- **Undefined behavior**: Calling this on a type `T` that does not expose the requested property (or does not define `staticMetaObject`) will silently fail or lead to Qt meta‑object errors.  
- **Threading**: No explicit thread‑safety guarantees are provided; follow Qt’s threading rules for gadgets and `QObject` instances.  
- **Use case**: Commonly leveraged when serializing objects into JSON‑LD or populating intermediate Qt gadgets in a JSON‑LD document builder.