---
sidebar_position: 6
---

# Affiliation Mapping

Maps enriched Contact Chapter data (with Segment IDs) to Salesforce **Affiliation__c** object.

## Overview

| Property | Value |
|----------|-------|
| **Source** | Enriched data with Segment IDs |
| **Target Object** | Affiliation__c |
| **External ID** | None (INSERT only) |
| **Operation** | Insert (not upsert) |
| **Prerequisite** | Segment import complete |

## Field Mapping Table

| Source (Enriched) | Transform | Target (Salesforce) | Type | Notes |
|-------------------|-----------|---------------------|------|-------|
| ID | Lookup | Contact__r.Legacy_Id__c | 🔗 FK | Contact lookup |
| sf_AccountId | — | Account__c | Standard | Chapter Account ID |
| sf_SegmentId | — | Segment__c | 🔗 FK | Created Segment ID |
| chapter | — | Chapter_Unit__c | Standard | Chapter name |
| subChapter | — | Sub_Chapter__c | Standard | Sub-chapter name |
| membershipStartDate | datetime | Start_Date__c | 📐 | ISO format |
| graceDate | datetime | End_Date__c | 📐 | ISO format |
| RecordTypeName | recordtype | RecordTypeId | 📐 | "chapter" → Chapter RT |

## RecordType Mapping

All Affiliations use the "chapter" RecordType:

| RecordTypeName | Salesforce RecordType |
|----------------|----------------------|
| chapter | Chapter |

## Import Process

Affiliations require Segment IDs from the previous import step:

```mermaid
flowchart LR
    A[Segment Import] --> B[Extract Segment IDs]
    B --> C[Join to Enriched Data]
    C --> D[Prepare Affiliation CSV]
    D --> E[Bulk API Insert]
```

### Data Flow

1. **Segment Import**: Creates Segment records, returns IDs
2. **Extract IDs**: Parse success CSV for Segment IDs
3. **Join**: Match Segment IDs to enriched data by Contact ID
4. **Prepare**: Add sf_SegmentId column, RecordTypeName
5. **Import**: Bulk API insert Affiliations

### Required Fields

| Field | Required | Source |
|-------|----------|--------|
| Contact__c | Yes | ID → Contact.Legacy_Id__c lookup |
| Account__c | Yes | sf_AccountId |
| Segment__c | Yes | sf_SegmentId (from Segment import) |
| RecordTypeId | Yes | "chapter" → Chapter RecordType |

## Deduplication

Before import, duplicates are removed based on key fields:

| Deduplication Key |
|-------------------|
| ID + sf_SegmentId + latestMembership |

This prevents:
- Multiple affiliations for the same Contact-Segment combination
- Duplicate records from enrichment process

## Common Import Errors

### Segment Not Found

**Error**: `Invalid Segment ID`

**Cause**: sf_SegmentId doesn't match a valid Segment.

**Solution**:
1. Ensure Segment import completed successfully
2. Verify Segment IDs were extracted correctly
3. Check join logic matched records correctly

### Contact Not Found

**Error**: `Foreign key external ID: XXXXX not found for field Legacy_Id__c in entity Contact`

**Cause**: Contact with that Legacy_Id__c doesn't exist.

**Solution**:
1. Ensure all Contacts are imported first
2. Verify Contact exists in Salesforce

### Missing Required Field

**Error**: `Required fields are missing: [Account__c]`

**Cause**: sf_AccountId is empty for some records.

**Solution**:
1. Check enrichment results
2. Verify Chapter Accounts have proper BillingStateCode

### Duplicate Affiliation

**Error**: `Duplicate value found`

**Cause**: Trying to create duplicate Contact-Chapter relationship.

**Solution**:
1. Check deduplication ran correctly
2. Verify unique constraints in data

## Statistics Example

Typical Affiliation import:
- **Source records**: ~100,000 (from enriched data)
- **After deduplication**: ~95,000
- **Successful inserts**: ~94,000
- **Failed records**: ~1,000 (various lookup issues)
