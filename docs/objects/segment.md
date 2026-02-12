---
sidebar_position: 5
---

# Segment Mapping

Maps enriched Contact Chapter data to Salesforce **element__Segment__c** object.

## Overview

| Property | Value |
|----------|-------|
| **Source** | Enriched Contact Chapter data |
| **Target Object** | element__Segment__c |
| **External ID** | None (INSERT only) |
| **Operation** | Insert (not upsert) |
| **Prerequisite** | Contact Chapter Enrichment |

## Field Mapping Table

| Source (Enriched) | Transform | Target (Salesforce) | Type | Notes |
|-------------------|-----------|---------------------|------|-------|
| ID | Lookup | element__Contact__r.Legacy_Id__c | 🔗 FK | Contact lookup |
| sf_AccountId | — | element__Account__c | Standard | Chapter Account ID |
| sf_SegmentClassId | — | element__Segment_Class__c | Standard | Segment Class ID |
| membershipStatus | boolean | element__Active__c | 📐 | Active → true |
| latestMembership | Lookup | element__Membership__r.Legacy_Id__c | 🔗 FK | Membership lookup |
| membershipStartDate | datetime | element__Start_Date__c | 📐 | ISO format |
| graceDate | datetime | element__End_Date__c | 📐 | ISO format |

## Enrichment Prerequisite

Segment import requires Contact Chapter Enrichment to run first. This enrichment:

1. Matches contacts with their latest membership
2. Extracts chapter/subchapter picklists from Salesforce
3. Matches with billing state codes
4. Gets Account IDs and Segment Class IDs

### Enriched Data Structure

```csv
ID,latestMembership,membershipStartDate,membershipStatus,chapter,subChapter,sf_AccountId,sf_SegmentClassId
12345,MEM-001,2024-01-01,Active,Massachusetts,Boston Metro,a0X...,a1Y...
```

## Boolean Conversion

The `membershipStatus` field is converted:

| Input | Output |
|-------|--------|
| Active | true |
| Grace | false |
| Expired | false |
| (any other) | false |

## Import Process

Since Segments don't have an external ID field, they use INSERT instead of UPSERT:

```mermaid
flowchart LR
    A[Enriched CSV] --> B[Convert via Mapping]
    B --> C[Bulk API Insert]
    C --> D[Capture Segment IDs]
    D --> E[Join to Affiliation Data]
```

### Bulk API Insert

The import uses Salesforce Bulk API 2.0 directly:

1. Create job with operation=insert
2. Upload CSV data
3. Wait for completion
4. Download success results (contains new Segment IDs)

### Extracting Segment IDs

Success results contain the created Segment IDs:

```csv
Id,sf:Created
a0X1234567890ABC,true
a0X1234567890DEF,true
```

These IDs are joined back to the enriched data for Affiliation import.

## Common Import Errors

### Contact Not Found

**Error**: `Foreign key external ID: XXXXX not found for field Legacy_Id__c in entity Contact`

**Cause**: Contact with that Legacy_Id__c doesn't exist.

**Solution**:
1. Ensure all Contacts are imported first
2. Verify Contact exists in Salesforce

### Invalid Account ID

**Error**: `Invalid Account ID`

**Cause**: sf_AccountId doesn't match a valid Account in Salesforce.

**Solution**:
1. Re-run Contact Chapter Enrichment
2. Ensure Chapter Accounts have BillingStateCode values

### Missing Segment Class

**Error**: `Required field missing: element__Segment_Class__c`

**Cause**: sf_SegmentClassId is empty.

**Solution**:
1. Check BillingStateCode values on Chapter Accounts
2. Re-run enrichment to pick up correct Segment Classes
