---
sidebar_position: 4
---

# Membership Mapping

Maps Aptify **Memberships** to Salesforce **element__Membership__c** object.

## Overview

| Property | Value |
|----------|-------|
| **Source** | Aptify Memberships |
| **Target Object** | element__Membership__c |
| **External ID** | Legacy_Id__c |
| **Total Records** | ~330,000 |
| **Import Phases** | 2 (Groups, then Individuals) |

## Field Mapping Table

| Source (Aptify) | Transform | Target (Salesforce) | Type | Notes |
|-----------------|-----------|---------------------|------|-------|
| ID | — | Legacy_Id__c | 🔑 PK | External ID for upsert |
| RecipientID | Lookup | element__Contact__r.Legacy_Id__c | 🔗 FK | Contact lookup |
| AccountID | Lookup | Account_Name__r.Legacy_Id__c | 🔗 FK | Account lookup |
| Product | — | element__Product__c | Standard | Membership type |
| Status | — | element__Status__c | Standard | Active/Grace/Expired |
| StartDate | datetime | element__Start_Date__c | 📐 | ISO format |
| EndDate | datetime | element__End_Date__c | 📐 | ISO format |
| — | calculate | element__Renewal_Process_Date__c | 📐 | EndDate - 30 days |
| — | calculate | element__Grace_Date__c | 📐 | EndDate + 90 days |
| Matched_sdmExtId | Lookup | Parent_Membership__r.Legacy_Id__c | 🔗 FK | Parent group (for individuals) |
| AdminContactID | Lookup | Financial_Contact__r.Legacy_Id__c | 🔗 FK | Financial contact |

## Calculated Fields

### Renewal Process Date

Calculated as **EndDate - 30 days**:

| EndDate | Renewal Process Date |
|---------|---------------------|
| 2024-12-31 | 2024-12-01 |
| 2025-06-30 | 2025-05-31 |

### Grace Date

Calculated as **EndDate + 90 days**:

| EndDate | Grace Date |
|---------|------------|
| 2024-12-31 | 2025-03-31 |
| 2025-06-30 | 2025-09-28 |

## Account/Contact Logic

Membership lookup fields depend on the membership type:

### Individual Memberships

```
ContactId = RecipientID → Contact.Legacy_Id__c
AccountId = Contact's CompanyID → Account.Legacy_Id__c
```

### Corporate Memberships

```
AccountId = AccountID (direct)
ContactId = NULL (no individual contact)
```

## Two-Phase Import

Membership import requires two phases for district grouping:

### Phase 1: Import Groups

1,821 group membership records:

```csv
Legacy_Id__c,element__Contact__r.Legacy_Id__c,element__Start_Date__c,element__End_Date__c,MemberCount
Dist-101,12345,2024-01-01,2024-12-31,45
Dist-102,12346,2024-01-01,2024-12-31,32
```

**Wait 3 minutes** for Salesforce to process and index.

### Phase 2: Import All Memberships

327,963 total records with parent references:

```csv
Legacy_Id__c,element__Contact__r.Legacy_Id__c,Parent_Membership__r.Legacy_Id__c
123456,67890,Dist-101
123457,67891,Dist-101
123458,67892,
```

## Group Membership Creation

District memberships are aggregated into groups:

### Aggregation Rules

| Field | Aggregation |
|-------|-------------|
| StartDate | MIN of individual StartDates |
| EndDate | MAX of individual EndDates |
| MemberCount | COUNT of individuals |
| Financial_Contact | Most common AdminContactID |
| AccountID | RootCompanyID (district) |

### Example

```
Input: 45 individual school memberships at District XYZ
Output: 1 group membership record

- Legacy_Id__c: Dist-101
- StartDate: MIN(2024-01-01, 2024-02-01, ...) = 2024-01-01
- EndDate: MAX(2024-12-31, 2025-06-30, ...) = 2025-06-30
- MemberCount: 45
- AccountID: District XYZ's ID
```

## Common Import Errors

### Contact Not Found

**Error**: `Foreign key external ID: XXXXX not found for field Legacy_Id__c in entity Contact`

**Cause**: RecipientID references a Contact that doesn't exist.

**Solution**:
1. Import Contacts first
2. Verify Contact exists with that Legacy_Id__c

### Parent Membership Not Found

**Error**: `Foreign key external ID: Dist-XXX not found for field Legacy_Id__c`

**Cause**: Trying to link individual to a group that wasn't imported.

**Solution**:
1. Ensure Phase 1 (groups) completed successfully
2. Wait adequate time between phases
3. Verify group Legacy_Id__c matches

### Required Field Missing

**Error**: `Required fields are missing: [element__Start_Date__c]`

**Cause**: Date field is empty or invalid.

**Solution**:
1. Fix date format in source data
2. Ensure date is not empty
