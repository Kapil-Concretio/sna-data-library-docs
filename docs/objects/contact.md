---
sidebar_position: 3
---

# Contact Mapping

Maps Aptify **Persons** data to Salesforce **Contact** object.

## Overview

| Property | Value |
|----------|-------|
| **Source** | Aptify Persons |
| **Target Object** | Contact |
| **External ID** | Legacy_Id__c |
| **Total Fields** | ~35 |
| **Import Phases** | 2 (self-lookup in Phase 2) |

## Field Mapping Table

| Source (Aptify) | Transform | Target (Salesforce) | Type | Notes |
|-----------------|-----------|---------------------|------|-------|
| ID | — | Legacy_Id__c | 🔑 PK | External ID for upsert |
| FirstName | — | FirstName | Standard | First name |
| MiddleName | — | MiddleName | Standard | Middle name |
| LastName | — | LastName | Standard | Last name |
| Suffix | — | Suffix | Standard | Name suffix |
| CompanyID | Lookup | Account.Legacy_Id__c | 🔗 FK | Links to parent Account |
| Title | — | Title | Standard | Job title |
| Phone | — | Phone | Standard | Main phone |
| PhoneExtension | — | Phone_Extension__c | Standard | Phone extension |
| Email | validate | Email | 📐 | Email validation |
| CellPhone | — | MobilePhone | Standard | Mobile number |
| EmailExclude | boolean | HasOptedOutOfEmail | 📐 | 1/true → true |
| DoNotCall | boolean | DoNotCall | 📐 | 1/true → true |
| ReferredBy | Self-lookup | Recruiter__r.Legacy_Id__c | ⏳ Phase 2 | Processed after all contacts exist |

### Address Fields (Preferred)

| Source | Transform | Target | Notes |
|--------|-----------|--------|-------|
| Preferred_Line1-4 | concatenate | MailingStreet | 📋 Virtual field |
| Preferred_City | — | MailingCity | Standard |
| Preferred_State | — | MailingState | Standard |
| Preferred_ZipCode | pad_left(5) | MailingPostalCode | 📐 US only |
| Preferred_Country | — | MailingCountry | Standard |

### Address Fields (Secondary)

| Source | Transform | Target | Notes |
|--------|-----------|--------|-------|
| Secondary_Line1-4 | concatenate | OtherStreet | 📋 Virtual field |
| Secondary_City | — | OtherCity | Standard |
| Secondary_State | — | OtherState | Standard |
| Secondary_ZipCode | pad_left(5) | OtherPostalCode | 📐 US only |
| Secondary_Country | — | OtherCountry | Standard |

## Address Consolidation

Aptify stores multiple address types (Home, Business, Seasonal). The **PreferredAddress** field indicates which is preferred.

### Consolidation Logic

```mermaid
flowchart TB
    A[PreferredAddress Field] --> B{Value?}
    B -->|Home| C[Home → Preferred<br/>Business → Secondary]
    B -->|Business| D[Business → Preferred<br/>Home → Secondary]
    B -->|Seasonal| E[Seasonal → Preferred<br/>Home → Secondary]
    B -->|Empty| F[Home → Preferred<br/>Business → Secondary]
```

### Result

- **Preferred_*** columns → MailingStreet, MailingCity, etc.
- **Secondary_*** columns → OtherStreet, OtherCity, etc.

## Virtual Field: MailingStreet

Multiple address lines are concatenated into a single field:

```
Preferred_Line1 + "\n" + Preferred_Line2 + "\n" + Preferred_Line3 + "\n" + Preferred_Line4
```

Empty lines are skipped automatically.

## Boolean Conversion

Checkbox fields are converted from various formats:

| Input Values | Output |
|--------------|--------|
| `1`, `true`, `yes`, `Y` | `true` |
| `0`, `false`, `no`, `N` | `false` |
| Empty, `NULL`, `N/A` | *(not set)* |

## Two-Phase Import

Contact import requires two phases due to self-lookup:

### Phase 1: Create Contacts

All contacts are created with standard fields and Account lookup.

**Wait 60 seconds** for Salesforce to index records.

### Phase 2: Update Recruiter

The `ReferredBy` field creates a self-lookup relationship. This must happen after all contacts exist.

```mermaid
flowchart LR
    A[Phase 1: Create Contacts] --> B[Wait 60s]
    B --> C[Phase 2: Update Recruiter Links]
```

## Common Import Errors

### Account Not Found

**Error**: `Foreign key external ID: XXXXX not found for field Legacy_Id__c in entity Account`

**Cause**: CompanyID references an Account that doesn't exist.

**Solution**:
1. Import Accounts first
2. Verify Account with that Legacy_Id__c exists
3. Check for data quality issues in source

### Invalid Email

**Error**: `Invalid email address: XXXXX`

**Cause**: Email format doesn't meet Salesforce validation.

**Solution**:
1. Fix email format in source data
2. Or set to blank if invalid

### Recruiter Not Found (Phase 2)

**Error**: `Foreign key external ID: XXXXX not found for field Legacy_Id__c in entity Contact`

**Cause**: ReferredBy references a Contact that doesn't exist.

**Solution**:
- This is expected for some records - not all recruiters may exist
- These records will be skipped in Phase 2
