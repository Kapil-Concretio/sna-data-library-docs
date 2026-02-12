---
slug: /
sidebar_position: 1
---

# SNA Data Library Documentation

Welcome to the SNA Data Library documentation. This platform provides comprehensive documentation for the Aptify to Salesforce data migration project.

## Overview

The Data Library is a suite of tools and recipes that orchestrate the complete migration of data from Aptify systems to Salesforce. This documentation covers:

- **Field Mappings**: Detailed documentation of how each Aptify field maps to Salesforce
- **Transform Rules**: Explanation of data transformation logic (ZIP padding, boolean conversion, etc.)
- **Object Dependencies**: Understanding import order and relationships
- **Error Resolution**: Guides for common import errors and solutions

## Quick Links

| Section | Description |
|---------|-------------|
| [Business Model](/business-model/overview) | Understanding Aptify data structures |
| [Object Mappings](/objects) | Field-by-field mapping documentation |
| [Transforms](/transforms) | Data transformation rules |
| [Diagrams](/diagrams/data-flow) | Visual data flow and ERD |
| [Error Review](/tools/failed-records) | Failed records analysis |

## Import Sequence

Data must be imported in this specific order due to lookup dependencies:

```mermaid
flowchart TB
    A[1. Account] --> B[2. Contact]
    B --> C[3. Membership]
    C --> D[4. Segment]
    D --> E[5. Affiliation]
```

1. **Account** - No dependencies, imported first
2. **Contact** - Requires Account (CompanyID → Account.Legacy_Id__c)
3. **Membership** - Requires Contact & Account
4. **Segment** - Requires Contact & Membership
5. **Affiliation** - Requires Contact, Segment & Account

## Key Concepts

### External IDs

All objects use `Legacy_Id__c` as the external ID for upsert operations. This ensures:
- Duplicate prevention
- Update capability for existing records
- Cross-object reference via external ID lookup

### Two-Phase Imports

Some objects require two-phase imports:

1. **Contact Phase 1**: Create all contacts
2. **Contact Phase 2**: Update Recruiter (self-lookup) relationships

### Transform Engine

The Generic_SF_BulkImport tool handles all data transformations including:
- Virtual fields (concatenation)
- Conditional transforms (ZIP padding for US only)
- Boolean conversion
- Date formatting
- RecordType mapping

## Getting Help

This documentation is interactive. You can:
- **Search**: Use the search bar to find specific fields or topics
- **Comment**: Each page has a discussion section for questions
- **Navigate**: Use the sidebar to browse by category

For technical issues, please contact the development team.
