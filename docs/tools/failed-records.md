---
sidebar_position: 1
---

# Failed Records Review

This page helps you analyze and resolve import failures.

## Understanding Error Files

When an import fails, the system generates two files:

| File | Contents |
|------|----------|
| `*_success-records.csv` | Records that imported successfully |
| `*_failed-records.csv` | Records that failed with error details |

## Common Error Patterns

### Foreign Key Not Found

**Error Message:**
```
Foreign key external ID: 472771 not found for field Legacy_Id__c in entity Account
```

**Cause:** The record references an Account/Contact/Membership that doesn't exist yet.

**Resolution:**
1. Verify the parent record exists in Salesforce
2. Import parent objects first
3. Check for typos in the reference ID

### Required Field Missing

**Error Message:**
```
Required fields are missing: [LastName]
```

**Cause:** A required field is empty in the source data.

**Resolution:**
1. Review source data for empty required fields
2. Add default values where appropriate
3. Clean data before import

### Duplicate Value

**Error Message:**
```
Duplicate value found: Legacy_Id__c duplicates value on record with id: a0X...
```

**Cause:** A record with this external ID already exists.

**Resolution:**
1. This is expected for upsert operations - not an error
2. If unexpected, verify data quality in source
3. Check for duplicate records in source file

### Invalid Field Value

**Error Message:**
```
Invalid email address: john@
```

**Cause:** Field value doesn't meet Salesforce validation.

**Resolution:**
1. Fix the invalid value in source data
2. Set to blank if value is irreparably invalid
3. Add data cleansing step to pipeline

### Circular Dependency

**Error Message:**
```
CIRCULAR_DEPENDENCY
```

**Cause:** Self-lookup field references a record being created in same batch.

**Resolution:**
1. This is expected for Contact.Recruiter__r
2. Will be resolved in Phase 2 import
3. No action needed

## Error Resolution Guide

### Step 1: Identify Error Type

Read the error message and categorize:

| Category | Error Pattern | Severity |
|----------|---------------|----------|
| Missing Reference | "not found for field" | High |
| Data Quality | "Required fields", "Invalid" | Medium |
| Duplicate | "Duplicate value" | Low |
| Self-Reference | "CIRCULAR_DEPENDENCY" | Low |

### Step 2: Analyze Impact

Check how many records are affected:

```bash
# Count errors by type
grep -o '"sf__Error":"[^"]*"' failed-records.csv | sort | uniq -c
```

### Step 3: Determine Resolution

| Error Type | Resolution |
|------------|------------|
| Missing Reference | Import missing parent records |
| Data Quality | Fix source data, re-run import |
| Duplicate | Expected for upsert - ignore |
| Self-Reference | Processed in Phase 2 |

### Step 4: Re-import

After fixing issues:

1. Extract failed record IDs
2. Fix source data for those records
3. Re-run import with fixed data only

## Sample Error Analysis

### Example: Contact Import Failures

**Failed Records Summary:**
- Total failed: 173
- Foreign key not found: 145 (84%)
- Required field missing: 15 (9%)
- Invalid email: 8 (5%)
- Duplicate value: 5 (3%)

**Resolution Plan:**

1. **Foreign Key (145 records)**
   - These reference Account.Legacy_Id__c = 472771
   - That Account doesn't exist
   - Check if Account import had failures
   - Import missing Account first

2. **Required Field (15 records)**
   - Missing LastName field
   - Update source data with valid names
   - Re-import

3. **Invalid Email (8 records)**
   - Malformed email addresses
   - Fix format or clear field
   - Re-import

4. **Duplicate (5 records)**
   - Already exist in Salesforce
   - Expected for upsert - ignore

## Best Practices

### Before Import

1. Validate data quality before import
2. Check all referenced IDs exist
3. Verify required fields are populated

### During Import

1. Monitor real-time logs
2. Note any warnings
3. Wait for completion before next step

### After Import

1. Review success/failure counts
2. Analyze failure patterns
3. Document issues for resolution
4. Re-import failed records after fixing

## Discussion

Have questions about specific errors? Use the discussion section below to:
- Ask about error resolution
- Share common patterns you've found
- Request clarification on error messages
