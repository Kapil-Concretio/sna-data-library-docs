---
sidebar_position: 3
---

# Membership Model

## Overview

The membership model in Aptify represents the subscription relationship between individuals (Contacts) and the organization. This document explains how memberships are structured, grouped, and imported to Salesforce.

## Membership Types

### Individual Memberships

Standard one-to-one relationship:
- One Contact holds one Membership
- Direct import with Contact and Account lookups

### District Memberships

Aggregated memberships:
- Multiple individuals at schools within a district
- One "Group" membership record per district
- Individual memberships link to the group as parent

## District Grouping Process

```mermaid
flowchart LR
    A[Individual<br/>Memberships] --> B[Filter by<br/>District Type]
    B --> C[Group by<br/>RootCompanyID]
    C --> D[Aggregate<br/>Dates]
    D --> E[Create Group<br/>Membership]
    E --> F[Link Individuals<br/>to Group]
```

### Step-by-Step

1. **Filter**: Select School Membership products with Status = Active
2. **Identify Districts**: Filter to CompanyType = "School District"
3. **Group**: Aggregate individuals by RootCompanyID
4. **Calculate Dates**:
   - StartDate = MIN(individual StartDates)
   - EndDate = MAX(individual EndDates)
5. **Select Admin**: Most common AdminContactID becomes group Financial Contact
6. **Generate IDs**: Group Legacy_Id__c = "Dist-101", "Dist-102", etc.

## Import Phases

District memberships require a two-phase import:

### Phase 1: Import Groups

```
SDM_Membership_YYYYMMDD.csv
├── 1,821 group membership records
├── Unique Legacy_Id__c (Dist-XXX)
├── AccountID = RootCompanyID
└── No parent reference (they ARE parents)
```

**Wait 3 minutes** for Salesforce to process and index records.

### Phase 2: Import All Memberships

```
memberships_with_parents_YYYYMMDD.xlsx
├── 327,963 total membership records
├── 36,411 individuals with parent references
├── 291,552 non-district memberships (no parent)
└── Parent lookup via Matched_sdmExtId
```

## Data Fields

### Membership Record

| Field | Description | Example |
|-------|-------------|---------|
| Legacy_Id__c | External ID | 123456 |
| RecipientID | Contact lookup | Contact.Legacy_Id__c |
| AccountID | Account lookup | Account.Legacy_Id__c |
| Product | Membership type | School Membership |
| Status | Active/Grace/Expired | Active |
| StartDate | Membership start | 2024-01-01 |
| EndDate | Membership end | 2024-12-31 |
| RenewalDate | Calculated | EndDate - 30 days |
| GraceDate | Calculated | EndDate + 90 days |

### Group-Specific Fields

| Field | Description | Example |
|-------|-------------|---------|
| MemberCount | Individuals in group | 45 |
| FinancialContact | Admin for billing | Contact.Legacy_Id__c |
| Parent_Membership__c | Group lookup (for individuals) | Membership.Legacy_Id__c |

## Validation Rules

1. **No duplicate active memberships**: One active membership per Contact
2. **Required lookups**: Contact and Account must exist
3. **Group before individuals**: Parent groups must exist before children
4. **Date logic**: StartDate must be before EndDate

## Statistics Example

Typical district membership import:
- **Total records**: 327,963
- **District individuals**: 36,460 (identified for grouping)
- **Unique districts**: 1,821 (group records created)
- **Linked individuals**: 36,411 (with parent references)
