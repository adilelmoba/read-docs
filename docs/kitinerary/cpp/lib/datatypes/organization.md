# geoUri

```markdown
# Organization::geoUri

```cpp
QUrl Organization::geoUri() const;
```

---

## Overview

`Organization::geoUri()` returns a Qt `QUrl` wrapping a **geo URI** (`geo:`) for the current organization's latitude and longitude. Such a URI can be used to launch or embed mapping applications (Google Maps, Apple Maps, Qt WebView, etc.) and point directly to the organization’s physical location.

---

## Parameters

This method has **no explicit parameters**. It operates on the internal state of the `Organization` instance (i.e. `*this`), which must contain valid geographic coordinates:

| Parameter | Type             | Description                                                   |
|-----------|------------------|---------------------------------------------------------------|
| —         | —                | Uses the organization’s stored latitude/longitude values.     |

---

## Returns

| Return Type | Description                                                                                         |
|-------------|-----------------------------------------------------------------------------------------------------|
| `QUrl`      | A `geo:` URI in the form `geo:latitude,longitude`. If the organization’s coordinates are missing or invalid, the returned `QUrl` may be invalid or empty. |

---

## Exceptions / Errors

- **No C++ exceptions are thrown** by this function.
- If the underlying location data is invalid/missing:
  - The returned `QUrl` will be **invalid** (`url.isValid() == false`) or **empty** (`url.isEmpty() == true`).
- **Client code** should always verify the validity of the returned `QUrl` before using it.

---

## Examples

### Example 1: Open in Native Mapping Application

```cpp
#include <QDesktopServices>
#include <QDebug>

Organization org;
org.setLatitude(37.786971);
org.setLongitude(-122.399677);

QUrl geoUrl = org.geoUri();
if (geoUrl.isValid()) {
    QDesktopServices::openUrl(geoUrl);
} else {
    qWarning() << "Failed to generate a valid geo URI for the organization.";
}
```

### Example 2: Embed as an HTML Link in a Qt Widget

```cpp
#include <QLabel>
#include <QVBoxLayout>
#include <QWidget>

Organization org;
org.setName("Acme Corp.");
org.setLatitude(40.712776);
org.setLongitude(-74.005974);

QString link = QString("<a href=\"%1\">View %2 on Map</a>")
                   .arg(org.geoUri().toString())
                   .arg(org.name());

QWidget *window = new QWidget;
auto *layout = new QVBoxLayout(window);
auto *label  = new QLabel(link, window);
label->setTextFormat(Qt::RichText);
label->setTextInteractionFlags(Qt::TextBrowserInteraction);
label->setOpenExternalLinks(true);
layout->addWidget(label);

window->show();
```

---

## Notes

- **Implementation detail**: This function is a thin wrapper around `LocationUtil::geoUri(const Organization&)`. Any modifications to URI formatting (e.g. adding zoom, altitude, query parameters) must be done in `LocationUtil`.
- Because it is marked `const`, you can invoke `geoUri()` on const instances of `Organization`.
- Ensure that your `Organization` object has valid latitude and longitude before calling this function—otherwise you will get an invalid or empty URL.
- The `geo:` URI scheme is widely supported on mobile devices and modern desktops, but behavior may vary depending on the platform and installed mapping applications.
```