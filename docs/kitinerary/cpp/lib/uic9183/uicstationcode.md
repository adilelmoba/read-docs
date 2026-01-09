# ecksumDigit(i

```markdown
### `UicStationCode::checksumDigit(int uicCode)`

#### Overview
Computes the UIC (International Union of Railways) station code checksum digit using a Luhn-like algorithm over the last five digits of the provided six-digit UIC station code. This checksum digit can be used to verify the integrity of station codes, ensuring they have not been corrupted or mistyped.

#### Parameters
- `int uicCode`  
  The six-digit UIC station code whose checksum digit is to be calculated. Only codes between `100000` and `999999` inclusive are considered valid; this ensures that the function always processes exactly six-digit inputs.

#### Returns
- `int`  
  - Returns the checksum digit (a value between `0` and `9`) computed from the last five digits of `uicCode`.
  - Returns `-1` if the input is outside the valid six-digit range (`< 100000` or `> 999999`).

#### Exceptions / Errors
- No exceptions are thrown. Instead, invalid input values are signaled by returning `-1`.

#### Examples
```cpp
int checksum = UicStationCode::checksumDigit(123456);
// Process:
//   Consider digits 23456
//   Weighted sum (from rightmost digit alternating weights 2,1): ...
//   Resulting checksum digit = e.g. 5
```

```cpp
int checksum = UicStationCode::checksumDigit(500001);
// Valid six-digit value; checksum digit computed from digits 00001
// Expected return value: e.g. 6
```

#### Notes
- The function ignores the most significant digit and only processes the least significant five digits, applying alternating weights of 2 and 1 starting from the least significant digit.
- If a product of digit and weight is two digits (≥ 10), their digits are summed before being added to the running total; this mirrors the digit-summing step of the Luhn algorithm.
- The final checksum digit is computed as the amount needed to round the sum up to the next multiple of 10, implemented as `(10 - (sum % 10)) % 10`.
- Invalid station codes are gracefully handled without raising exceptions, ensuring the calling code can detect errors via the `-1` return value.
- This routine assumes that `uicCode` is non-negative; supplying negative numbers results in `-1` as well.
```