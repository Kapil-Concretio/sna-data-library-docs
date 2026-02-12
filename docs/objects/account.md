---
sidebar_position: 2
---

# Account Mapping

Maps Aptify **Companies** and **Organizations** to Salesforce **Account** object.

## Overview

| Property | Value |
|----------|-------|
| **Source** | Aptify Companies/Organizations |
| **Target Object** | Account |
| **External ID** | Legacy_Id__c |
| **Total Fields** | ~25 |
| **RecordTypes** | School, School District, Company, Organization |

## Field Mapping Table

| Source (Aptify) | Transform | Target (Salesforce) | Type | Notes |
|-----------------|-----------|---------------------|------|-------|
| ID | — | Legacy_Id__c | 🔑 PK | External ID for upsert |
| Name | — | Name | Standard | Company name |
| ParentID | Lookup | Parent.Legacy_Id__c | 🔗 FK | Parent account hierarchy |
| CompanyType | RecordType | RecordTypeId | 📐 | Maps to School/District/etc |
| BillingStreet | — | BillingStreet | Standard | Address line 1 |
| BillingCity | — | BillingCity | Standard | City |
| BillingState | — | BillingState | Standard | State/Province |
| BillingPostalCode | pad_left(5) | BillingPostalCode | 📐 | US ZIP padding |
| BillingCountry | — | BillingCountry | Standard | Country |
| Phone | — | Phone | Standard | Main phone |
| Fax | — | Fax | Standard | Fax number |
| Website | — | Website | Standard | Company website |
| RootCompanyID | Lookup | Root_Company__r.Legacy_Id__c | 🔗 FK | Ultimate parent |

## RecordType Mapping

The `CompanyType` field determines which Salesforce RecordType is assigned:

| Aptify CompanyType | Salesforce RecordType |
|--------------------|----------------------|
| School | School |
| School District | School District |
| Company | Company |
| Organization | Organization |
| (empty/default) | Organization |

## Hierarchy Relationships

Accounts support hierarchical relationships via the `ParentID` field:

```mermaid
graph TB
    D[School District<br/>ID: 1001] --> S1[School A<br/>ParentID: 1001]
    D --> S2[School B<br/>ParentID: 1001]
    S1 --> C1[Contact 1]
    S2 --> C2[Contact 2]
```

## ZIP Code Padding

US postal codes are padded to 5 digits:

| Input | Output | Country |
|-------|--------|---------|
| 1234 | 01234 | United States |
| 12345 | 12345 | United States |
| ABC123 | ABC123 | Canada (unchanged) |

**Condition**: Only applied when Country = "United States"

## Common Import Errors

### Parent Account Not Found

**Error**: `Foreign key external ID: XXXXX not found for field Legacy_Id__c`

**Cause**: ParentID references an Account that doesn't exist yet.

**Solution**:
1. Ensure parent accounts are imported first
2. Or import in topological order (roots first, then children)

### Duplicate External ID

**Error**: `Duplicate value found: Legacy_Id__c duplicates value on record`

**Cause**: Account with this Legacy_Id__c already exists.

**Solution**:
1. Use upsert (default behavior)
2. Or verify if it's a data quality issue in source
