---
sidebar_position: 2
---

# Organizations vs Companies

## Overview

In the Aptify data model, **Organizations** and **Companies** represent different concepts that both map to the Salesforce **Account** object but with different RecordTypes.

## Organization

An Organization represents a membership or chapter-related entity.

### Characteristics
- Has members (Contacts)
- May be a chapter or subchapter
- Has chapter/region assignments
- Primary focus is membership management

### Salesforce Mapping
- **RecordType**: Organization
- **Key Fields**: Legacy_Id__c, Chapter__c, SubChapter__c

## Company

A Company represents an employer or business entity.

### Characteristics
- Employs persons (Contacts)
- Has hierarchical structure (parent/child)
- May be a school district containing schools
- Primary focus is business relationships

### Salesforce Mapping
- **RecordType**: School, School District, Company
- **Key Fields**: Legacy_Id__c, Parent.Legacy_Id__c

## CompanyType Mapping

The Aptify `CompanyType` field determines the Salesforce RecordType:

| Aptify CompanyType | Salesforce RecordType |
|--------------------|----------------------|
| School | School |
| School District | School District |
| Company | Company |
| Organization | Organization |
| (default) | Organization |

## Hierarchy Example

```mermaid
graph TB
    D[School District<br/>RootCompanyID: 1001] --> S1[School A<br/>CompanyID: 1002]
    D --> S2[School B<br/>CompanyID: 1003]
    D --> S3[School C<br/>CompanyID: 1004]

    S1 --> C1[Contact 1]
    S1 --> C2[Contact 2]
    S2 --> C3[Contact 3]
    S3 --> C4[Contact 4]
```

## Impact on Migration

### Contact Assignment
- Each Contact's `CompanyID` links to one Account
- This creates the Employee relationship in Salesforce

### Membership Grouping
- District memberships are grouped by `RootCompanyID`
- This creates parent-child membership relationships

### Reporting
- Hierarchies enable rollup reports
- District-level metrics aggregate school data
