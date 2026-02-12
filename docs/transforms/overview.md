---
sidebar_position: 1
---

# Transform Overview

The Data Library transform engine handles data transformations during the import process. This document explains how transforms work and when they're applied.

## Transform Engine

The Generic_SF_BulkImport tool processes transforms defined in mapping JSON files:

```mermaid
flowchart LR
    A[Raw CSV] --> B[Load Data]
    B --> C[Apply Transforms]
    C --> D[Generate Salesforce CSV]
    D --> E[Bulk API Import]
```

## Transform Types

| Type | Description | Example |
|------|-------------|---------|
| **pad_left** | Left-pad with zeros | "1234" → "01234" |
| **boolean** | Convert to true/false | "1" → "true" |
| **datetime** | Format date to ISO | "01/15/2024" → "2024-01-15" |
| **email_mask** | Add .invalid suffix | Sandbox only |
| **concatenate** | Join multiple fields | Virtual field |
| **recordtype** | Map to RecordType ID | "School" → RecordTypeId |
| **null_default** | Set default for nulls | Empty → default value |

## How Transforms Are Defined

In the mapping JSON file:

```json
{
  "field_mapping": {
    "SimpleField": "SF_Field",
    "TransformedField": {
      "sf_field": "SF_Field__c",
      "transform": {
        "type": "pad_left",
        "length": 5,
        "condition": "Country == 'United States'"
      }
    }
  }
}
```

## Transform Execution Order

Transforms are applied in this order:

1. **Virtual fields** - Computed first (concatenations)
2. **Conditional transforms** - Applied based on conditions
3. **Type transforms** - Boolean, datetime, etc.
4. **RecordType mapping** - Resolved last

## Conditional Transforms

Some transforms only apply when conditions are met:

```json
{
  "transform": {
    "type": "pad_left",
    "length": 5,
    "condition": "Preferred_Country == 'United States'"
  }
}
```

This ensures ZIP codes are only padded for US addresses.

## Virtual Fields

Virtual fields are computed from multiple source fields:

```json
{
  "virtual_fields": {
    "MailingStreet": {
      "type": "concatenate",
      "source_fields": ["Preferred_Line1", "Preferred_Line2", "Preferred_Line3", "Preferred_Line4"],
      "separator": "\n",
      "skip_empty": true
    }
  }
}
```

## Performance

Transforms are applied using pandas vectorized operations for performance:

| Records | Transform Time |
|---------|---------------|
| 10,000 | < 1 second |
| 100,000 | ~5 seconds |
| 500,000 | ~20 seconds |
