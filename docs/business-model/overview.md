---
sidebar_position: 1
---

# Business Model Overview

Understanding the Aptify data model is essential for a successful Salesforce migration. This document outlines key concepts, data relationships, and important considerations.

## Core Entities

### Organizations vs Companies

In Aptify, **Organizations** and **Companies** are related but distinct concepts:

| Aspect | Organization | Company |
|--------|--------------|---------|
| Purpose | Legal/Membership entity | Employer/Location |
| Salesforce Object | Account (RecordType: Organization) | Account (RecordType: Company) |
| Contains | Members, Chapters | Employees, Locations |

### Persons (Contacts)

Aptify **Persons** map to Salesforce **Contacts** with these key relationships:

- `CompanyID` → Lookup to parent Account
- `ReferredBy` → Self-lookup to another Contact (Recruiter)

### Memberships

Memberships represent the subscription relationship between a Person and the organization:

- Individual memberships
- Group/District memberships (aggregated from individuals)
- Multiple active memberships per person (handled via deduplication)

## Data Relationships

```mermaid
erDiagram
    Account ||--o{ Contact : "has employees"
    Account ||--o{ Account : "parent hierarchy"
    Contact ||--o{ Membership : "holds"
    Contact ||--o| Contact : "recruited by"
    Membership ||--o{ Membership : "part of group"
    Contact ||--o{ Segment : "has"
    Segment ||--o{ Affiliation : "creates"
```

## Key Data Patterns

### Address Handling

Aptify stores multiple address types per person:
- Home Address
- Business Address
- Seasonal Address

The **PreferredAddress** field indicates which address type is preferred. Our consolidation:
- **Preferred_*** fields → Mailing address in Salesforce
- **Secondary_*** fields → Other address in Salesforce

### Company Hierarchy

Accounts have hierarchical relationships via `RootCompanyID`:
- Schools → School Districts
- Branches → Parent Organizations

This enables:
- District-level membership grouping
- Rollup reporting
- Hierarchical navigation

### Membership Products

Ten specific product types are processed:
1. School Membership (Individual)
2. School Membership (District)
3. School Membership (School Admin)
4. District Only Member
5. Associate Member
6. Premium Member
7. Professional Member
8. Student Member
9. Retired Member
10. Honorary Member

## Data Quality Considerations

### Missing Data

Some fields may be empty or contain placeholder values:
- `NULL`, `null`, blank → Treated as missing
- Required fields → Will cause import failures

### Duplicates

Multiple active memberships per person are handled:
- Keep the membership with the latest EndDate
- Generate duplicate reports for review

### Date Handling

Dates are transformed for Salesforce:
- `StartDate` → Direct mapping
- `EndDate` → Direct mapping
- `RenewalDate` → Calculated as EndDate - 30 days
- `GraceDate` → Calculated as EndDate + 90 days
