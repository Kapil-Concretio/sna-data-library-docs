---
sidebar_position: 1
---

# Entity Relationship Diagram

Visual representation of the data model and relationships between Salesforce objects.

## Complete ERD

```mermaid
erDiagram
    Account ||--o{ Contact : "employs"
    Account ||--o{ Account : "parent of"
    Account ||--o{ Membership : "owns"

    Contact ||--o{ Membership : "holds"
    Contact ||--o| Contact : "recruited by"
    Contact ||--o{ Segment : "has"
    Contact ||--o{ Affiliation : "affiliated"

    Membership ||--o{ Membership : "parent group"

    Segment ||--o{ Affiliation : "links"

    Account {
        string Legacy_Id__c PK
        string Name
        string ParentId FK
        string RootCompanyId FK
        string CompanyType
        string RecordTypeId
    }

    Contact {
        string Legacy_Id__c PK
        string AccountId FK
        string FirstName
        string LastName
        string Email
        string RecruiterId FK
    }

    Membership {
        string Legacy_Id__c PK
        string ContactId FK
        string AccountId FK
        string ParentMembershipId FK
        string Product
        string Status
        date StartDate
        date EndDate
    }

    Segment {
        string Id PK
        string ContactId FK
        string AccountId FK
        string SegmentClassId FK
        boolean Active
    }

    Affiliation {
        string Id PK
        string ContactId FK
        string AccountId FK
        string SegmentId FK
        string Chapter
        string SubChapter
    }
```

## Account Hierarchy

```mermaid
graph TB
    subgraph District["School District (RootCompanyID: 1001)"]
        D[District Account<br/>ID: 1001]
    end

    subgraph Schools["Child Schools"]
        S1[School A<br/>ID: 1002<br/>ParentID: 1001]
        S2[School B<br/>ID: 1003<br/>ParentID: 1001]
        S3[School C<br/>ID: 1004<br/>ParentID: 1001]
    end

    D --> S1
    D --> S2
    D --> S3

    C1[Contact 1] --> S1
    C2[Contact 2] --> S1
    C3[Contact 3] --> S2
    C4[Contact 4] --> S3
```

## Membership Relationships

```mermaid
graph TB
    subgraph Group["Group Membership (Dist-101)"]
        GM[Group Membership<br/>Legacy_Id__c: Dist-101<br/>MemberCount: 45]
    end

    subgraph Individuals["Individual Memberships"]
        M1[Membership 1<br/>Parent: Dist-101]
        M2[Membership 2<br/>Parent: Dist-101]
        M3[Membership 3<br/>Parent: Dist-101]
        M4[...]
        M5[Membership 45<br/>Parent: Dist-101]
    end

    GM --> M1
    GM --> M2
    GM --> M3
    GM --> M4
    GM --> M5
```

## Contact Self-Lookup

The Recruiter relationship is a self-lookup on Contact:

```mermaid
graph LR
    C1[Contact A<br/>ID: 100] -->|recruited| C2[Contact B<br/>ID: 200]
    C1 -->|recruited| C3[Contact C<br/>ID: 300]
    C2 -->|recruited| C4[Contact D<br/>ID: 400]
```

## Segment-Affiliation Flow

```mermaid
graph TB
    C[Contact] --> S[Segment]
    C --> A[Affiliation]
    S --> A
    SC[Segment Class] --> S
    ACC[Chapter Account] --> S
    ACC --> A
```

## Key Relationships Summary

| Relationship | Type | Description |
|--------------|------|-------------|
| Account → Account | Self-lookup | Parent hierarchy |
| Account → Contact | Lookup | Employer relationship |
| Contact → Contact | Self-lookup | Recruiter relationship |
| Contact → Membership | Lookup | Membership holder |
| Account → Membership | Lookup | Account for membership |
| Membership → Membership | Self-lookup | Parent group |
| Contact → Segment | Lookup | Chapter participation |
| Contact → Affiliation | Lookup | Chapter affiliation |
| Segment → Affiliation | Lookup | Segment reference |
