---
sidebar_position: 1
---

# Object Mappings Overview

This section documents the field-by-field mappings from Aptify to Salesforce for each object type.

## Mapped Objects

| Object | Salesforce API Name | Records | External ID |
|--------|---------------------|---------|-------------|
| [Account](/objects/account) | Account | ~50,000 | Legacy_Id__c |
| [Contact](/objects/contact) | Contact | ~300,000 | Legacy_Id__c |
| [Membership](/objects/membership) | element__Membership__c | ~330,000 | Legacy_Id__c |
| [Segment](/objects/segment) | element__Segment__c | ~100,000 | (none - insert only) |
| [Affiliation](/objects/affiliation) | Affiliation__c | ~100,000 | (none - insert only) |

## Mapping File Structure

Each mapping is defined in a JSON file with this structure:

```json
{
  "sobject_name": "Contact",
  "external_id_field": "Legacy_Id__c",
  "field_mapping": {
    "SourceField": "TargetField",
    "SourceField2": {
      "sf_field": "TargetField2",
      "transform": { "type": "pad_left", "length": 5 }
    }
  },
  "virtual_fields": {
    "MailingStreet": {
      "type": "concatenate",
      "source_fields": ["Preferred_Line1", "Preferred_Line2"],
      "separator": "\\n"
    }
  }
}
```

## Field Types

### Standard Mapping
Direct field-to-field mapping with no transformation:
```
"FirstName" → "FirstName"
```

### Lookup Mapping
References another object via external ID:
```
"CompanyID" → "Account.Legacy_Id__c"
```

### Self-Lookup
References the same object (processed in Phase 2):
```
"ReferredBy" → "Recruiter__r.Legacy_Id__c"
```

### Virtual Field
Computed from multiple source fields:
```
["Preferred_Line1", "Preferred_Line2", "Preferred_Line3", "Preferred_Line4"]
  → "MailingStreet" (concatenated)
```

## Transform Types

| Transform | Description | Example |
|-----------|-------------|---------|
| pad_left | Pad with zeros | "1234" → "01234" |
| boolean | Convert to true/false | "1" → "true" |
| datetime | Format date | "2024-01-15" → ISO format |
| email_mask | Add .invalid suffix | For sandbox only |

## Import Order

Objects must be imported in dependency order:

```mermaid
flowchart LR
    A[Account] --> B[Contact]
    B --> C[Membership]
    C --> D[Segment]
    D --> E[Affiliation]
```

## Legend

Throughout the mapping tables:

- 🔑 **PK**: External ID field for upsert
- 🔗 **FK**: Foreign key lookup to another object
- 📐 **Transform**: Field has transformation applied
- 📋 **Virtual**: Computed from multiple source fields
- ⏳ **Phase 2**: Processed in second import pass
