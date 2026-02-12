---
sidebar_position: 2
---

# Data Flow Diagram

Visual representation of the complete data import pipeline from Aptify to Salesforce.

## Master Import Flow

```mermaid
flowchart TB
    subgraph Input["📄 Input Files"]
        A1[Account CSV]
        A2[Contact CSV]
        A3[Membership CSV]
        A4[Contact Chapter CSV]
        A5[Contact Admin CSV]
    end

    subgraph Step1["Step 1: Import Accounts"]
        S1A[Load Account CSV]
        S1B[Apply Transforms]
        S1C[Bulk API Upsert]
        S1D[Wait 60s]
    end

    subgraph Step2["Step 2: Import Contacts"]
        S2A[Address Consolidation]
        S2B[Load Contact CSV]
        S2C[Apply Transforms]
        S2D[Bulk API Upsert]
        S2E[Wait 60s]
    end

    subgraph Step3["Step 3: Import Memberships"]
        S3A[Enrich with Account/Contact]
        S3B[Identify Districts]
        S3C[Create Groups]
        S3D[Import Groups]
        S3E[Wait 3min]
        S3F[Import All Memberships]
    end

    subgraph Step4["Step 4: Segment & Affiliation"]
        S4A[Contact Chapter Enrichment]
        S4B[Import Segments]
        S4C[Extract Segment IDs]
        S4D[Import Affiliations]
    end

    subgraph SF["☁️ Salesforce"]
        SF1[(Account)]
        SF2[(Contact)]
        SF3[(Membership)]
        SF4[(Segment)]
        SF5[(Affiliation)]
    end

    A1 --> S1A
    S1A --> S1B --> S1C --> S1D
    S1D --> SF1

    A2 --> S2A
    S2A --> S2B --> S2C --> S2D --> S2E
    S2E --> SF2

    A3 --> S3A
    A5 --> S3A
    S3A --> S3B --> S3C --> S3D --> S3E --> S3F
    S3F --> SF3

    A4 --> S4A
    A3 --> S4A
    S4A --> S4B --> S4C --> S4D
    S4B --> SF4
    S4D --> SF5

    SF1 -.->|Account.Legacy_Id__c| SF2
    SF2 -.->|Contact.Legacy_Id__c| SF3
    SF3 -.->|Membership.Legacy_Id__c| SF4
    SF4 -.->|Segment ID| SF5
```

## Transform Pipeline

```mermaid
flowchart LR
    subgraph Input["Raw Data"]
        R[CSV File]
    end

    subgraph Preprocessing["Preprocessing"]
        P1[Address Consolidation]
        P2[Membership Enrichment]
    end

    subgraph Transform["Generic Importer"]
        T1[Virtual Fields]
        T2[pad_left]
        T3[Boolean Convert]
        T4[DateTime Format]
        T5[RecordType Map]
        T6[Email Validate]
    end

    subgraph Output["SF-Ready CSV"]
        O[Transformed CSV]
    end

    R --> P1 --> Transform
    R --> P2 --> Transform
    T1 --> T2 --> T3 --> T4 --> T5 --> T6 --> O
```

## Contact Address Consolidation

```mermaid
flowchart TB
    subgraph Raw["Raw Contact Data"]
        R1[Home_Line1, Home_City, etc.]
        R2[Business_Line1, Business_City, etc.]
        R3[Seasonal_Line1, Seasonal_City, etc.]
        R4[PreferredAddress Field]
    end

    subgraph Logic["Consolidation Logic"]
        L1{PreferredAddress?}
        L1 -->|Home| H[Home → Preferred<br/>Business → Secondary]
        L1 -->|Business| B[Business → Preferred<br/>Home → Secondary]
        L1 -->|Seasonal| S[Seasonal → Preferred<br/>Home → Secondary]
        L1 -->|Empty| D[Home → Preferred<br/>Business → Secondary]
    end

    subgraph Output["Consolidated"]
        O1[Preferred_Line1, Preferred_City, etc.]
        O2[Secondary_Line1, Secondary_City, etc.]
    end

    Raw --> Logic
    H --> Output
    B --> Output
    S --> Output
    D --> Output
```

## Membership Grouping Flow

```mermaid
flowchart TB
    subgraph Input["327,963 Memberships"]
        I1[All Membership Records]
    end

    subgraph Filter["Filter District Memberships"]
        F1[Filter: Product = School Membership]
        F2[Filter: Status = Active]
        F3[Filter: CompanyType = School District]
    end

    subgraph Enrich["Enrich"]
        E1[Add AdminContactID]
        E2[Add RootCompanyID]
        E3[Deduplicate]
    end

    subgraph Group["Group by District"]
        G1[Group by RootCompanyID]
        G2[MIN StartDate, MAX EndDate]
        G3[Select Financial Contact]
        G4[Generate Dist-XXX IDs]
    end

    subgraph Output["Output Files"]
        O1[1,821 Group Records]
        O2[36,411 Individual-to-Group Links]
        O3[327,963 with Parent References]
    end

    I1 --> F1 --> F2 --> F3
    F3 -->|36,460| E1 --> E2 --> E3
    E3 -->|36,460| G1 --> G2 --> G3 --> G4
    G4 --> O1
    G4 --> O2
    I1 --> O3
    O2 --> O3
```

## Import Sequence Timeline

```mermaid
gantt
    title Master Import Timeline (Estimated)
    dateFormat HH:mm
    axisFormat %H:%M

    section Accounts
    Import Accounts      :a1, 00:00, 10m
    Wait for indexing    :a2, after a1, 1m

    section Contacts
    Address Consolidation :c1, after a2, 3m
    Import Contacts       :c2, after c1, 15m
    Wait for indexing     :c3, after c2, 1m

    section Memberships
    Enrichment           :m1, after c3, 5m
    Import Groups        :m2, after m1, 2m
    Wait for indexing    :m3, after m2, 3m
    Import All           :m4, after m3, 20m

    section Segments
    Enrichment           :s1, after m4, 5m
    Import Segments      :s2, after s1, 5m
    Extract IDs          :s3, after s2, 1m
    Import Affiliations  :s4, after s3, 5m
```
