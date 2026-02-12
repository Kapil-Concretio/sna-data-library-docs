---
sidebar_position: 2
---

# Transform Reference

Detailed documentation for each transform type available in the Data Library.

## pad_left

Left-pads a value with zeros to reach a specified length.

### Configuration

```json
{
  "transform": {
    "type": "pad_left",
    "length": 5,
    "condition": "Country == 'United States'"
  }
}
```

### Parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| length | Yes | — | Target string length |
| pad_char | No | "0" | Character to pad with |
| condition | No | — | Only apply when condition is true |

### Examples

| Input | Length | Output |
|-------|--------|--------|
| "1234" | 5 | "01234" |
| "12345" | 5 | "12345" |
| "123456" | 5 | "123456" (unchanged) |

### Use Cases

- US ZIP codes (5 digits)
- Phone extensions (4 digits)
- Legacy IDs with leading zeros

---

## boolean

Converts various truthy/falsy values to Salesforce checkbox format.

### Configuration

```json
{
  "transform": {
    "type": "boolean"
  }
}
```

### Conversion Table

| Input Values | Output |
|--------------|--------|
| `1`, `true`, `True`, `TRUE` | `true` |
| `yes`, `Yes`, `YES`, `Y`, `y` | `true` |
| `0`, `false`, `False`, `FALSE` | `false` |
| `no`, `No`, `NO`, `N`, `n` | `false` |
| Empty, `NULL`, `null`, `N/A` | *(field not set)* |

### Use Cases

- HasOptedOutOfEmail
- DoNotCall
- Active/Inactive flags

---

## datetime

Formats date values to ISO 8601 format for Salesforce.

### Configuration

```json
{
  "transform": {
    "type": "datetime",
    "input_format": "%m/%d/%Y",
    "output_format": "%Y-%m-%d"
  }
}
```

### Parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| input_format | No | Auto-detect | Python strftime format |
| output_format | No | ISO 8601 | Output format |

### Auto-Detection

The transform automatically detects common formats:

| Input | Detected Format | Output |
|-------|-----------------|--------|
| "01/15/2024" | %m/%d/%Y | "2024-01-15" |
| "15-Jan-2024" | %d-%b-%Y | "2024-01-15" |
| "2024-01-15" | %Y-%m-%d | "2024-01-15" |
| "1/15/24" | %m/%d/%y | "2024-01-15" |

### Use Cases

- StartDate, EndDate
- CreatedDate, ModifiedDate
- Any date/datetime field

---

## email_mask

Adds `.invalid` suffix to email addresses. Used for sandbox environments to prevent accidental emails.

### Configuration

```json
{
  "transform": {
    "type": "email_mask",
    "suffix": ".invalid"
  }
}
```

### Parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| suffix | No | ".invalid" | Suffix to append |

### Examples

| Input | Output |
|-------|--------|
| "user@example.com" | "user@example.com.invalid" |
| "test@company.org" | "test@company.org.invalid" |

### Use Cases

- Sandbox data loads
- Test environments
- Preventing accidental email sends

---

## concatenate

Joins multiple source fields into a single target field.

### Configuration

```json
{
  "virtual_fields": {
    "MailingStreet": {
      "type": "concatenate",
      "source_fields": ["Line1", "Line2", "Line3", "Line4"],
      "separator": "\n",
      "skip_empty": true
    }
  }
}
```

### Parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| source_fields | Yes | — | List of fields to join |
| separator | No | "" | Separator between values |
| skip_empty | No | true | Skip empty/null values |

### Examples

```
Line1: "123 Main St"
Line2: "Suite 100"
Line3: ""
Line4: ""

Result: "123 Main St\nSuite 100"
```

### Use Cases

- Address lines → MailingStreet
- Name components → FullName
- Any multi-part field

---

## recordtype

Maps a text value to a Salesforce RecordType ID.

### Configuration

```json
{
  "transform": {
    "type": "recordtype",
    "mapping": {
      "School": "0121234567890ABCDEF",
      "School District": "0121234567890GHIJKL",
      "Company": "0121234567890MNOPQR"
    }
  }
}
```

### Parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| mapping | Yes | — | Value to RecordTypeId map |
| default | No | — | Default if no match |

### Runtime Resolution

RecordType IDs can also be resolved at runtime:

```json
{
  "transform": {
    "type": "recordtype",
    "resolve_at_runtime": true,
    "sobject": "Account"
  }
}
```

### Use Cases

- CompanyType → Account RecordType
- AffiliationType → Affiliation RecordType

---

## null_default

Sets a default value when the source field is null or empty.

### Configuration

```json
{
  "transform": {
    "type": "null_default",
    "default_value": "Unknown"
  }
}
```

### Parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| default_value | Yes | — | Value to use for nulls |

### Examples

| Input | Default | Output |
|-------|---------|--------|
| "John" | "Unknown" | "John" |
| "" | "Unknown" | "Unknown" |
| null | "Unknown" | "Unknown" |

### Use Cases

- Required picklist fields
- Default status values
- Fallback names

---

## Combining Transforms

Multiple transforms can be applied in sequence:

```json
{
  "transform": [
    { "type": "null_default", "default_value": "00000" },
    { "type": "pad_left", "length": 5 }
  ]
}
```

Execution order:
1. Apply null_default (empty → "00000")
2. Apply pad_left ("1234" → "01234")
