# Database Audit Report

## Database Objects Usage Analysis

### Functions (3 total)

1. **fn_GetResponseTime** ✅ USED
   - Location: database/incident_db1.sql:219
   - Used in: backend/controllers/reportController.js
   - Purpose: Calculates response time for a report in hours
   - Status: ACTIVE - Used when fetching report details

2. **fn_GetResponderScore** ✅ USED
   - Location: database/incident_db1.sql:235
   - Used in: backend/controllers/responderController.js (2 places)
   - Purpose: Calculates performance score for responders
   - Status: ACTIVE - Used when fetching responder information

3. **fn_GetCategoryCount** ❌ NOT USED
   - Location: database/incident_db1.sql:260
   - Used in: None
   - Purpose: Get count of reports for a category
   - Status: INACTIVE - Can be removed or kept for future use

### Stored Procedures (5 total)

1. **sp_SubmitReport** ✅ USED
   - Location: database/incident_db1.sql:124
   - Used in: backend/controllers/reportController.js
   - Purpose: Submit new incident report
   - Status: ACTIVE - Used in createReport endpoint

2. **sp_AssignResponder** ✅ USED
   - Location: database/incident_db1.sql:147
   - Used in: backend/controllers/reportController.js
   - Purpose: Assign responder to a report
   - Status: ACTIVE - Used in updateReportStatus endpoint

3. **sp_AddAction** ✅ USED
   - Location: database/incident_db1.sql:164
   - Used in: backend/controllers/actionController.js
   - Purpose: Add action to a report
   - Status: ACTIVE - Used in createAction endpoint

4. **sp_GetReportStatistics** ✅ USED
   - Location: database/incident_db1.sql:177
   - Used in: backend/controllers/reportController.js
   - Purpose: Get comprehensive report statistics
   - Status: ACTIVE - Used in getReportStats endpoint

5. **sp_ResolveReport** ❌ NOT USED
   - Location: database/incident_db1.sql:190
   - Used in: None (backend uses direct UPDATE queries instead)
   - Purpose: Mark report as resolved and add action
   - Status: INACTIVE - Can be removed or integrated into backend

### Triggers (5 total - All Active)

All triggers are automatically fired by MySQL events, so they are all considered "in use":

1. **trg_BeforeInsertReport** ✅ ACTIVE
   - Location: database/incident_db1.sql:282
   - Fires: BEFORE INSERT on reports
   - Purpose: Validate category exists and set timestamp
   - Status: ACTIVE - Fires on every report creation

2. **trg_AfterInsertReport** ✅ ACTIVE
   - Location: database/incident_db1.sql:298
   - Fires: AFTER INSERT on reports
   - Purpose: Log report creation to audit_log
   - Status: ACTIVE - Fires on every report creation

3. **trg_AfterUpdateReport** ✅ ACTIVE
   - Location: database/incident_db1.sql:308
   - Fires: AFTER UPDATE on reports
   - Purpose: Log status changes and update responder stats
   - Status: ACTIVE - Fires on every report update

4. **trg_BeforeDeleteReport** ✅ ACTIVE
   - Location: database/incident_db1.sql:326
   - Fires: BEFORE DELETE on reports
   - Purpose: Prevent deletion of active reports
   - Status: ACTIVE - Fires on every delete attempt

5. **trg_AfterInsertAction** ✅ ACTIVE
   - Location: database/incident_db1.sql:337
   - Fires: AFTER INSERT on actionstaken
   - Purpose: Log action creation to audit_log
   - Status: ACTIVE - Fires on every action creation

## Recommendations

### 1. Unused Objects to Consider Removing
- **fn_GetCategoryCount**: Not currently used, but could be useful for category statistics
- **sp_ResolveReport**: Not used - backend uses direct queries. Consider:
  - Remove from database if not needed
  - OR integrate into backend for consistency with other operations

### 2. Audit Log Integration
The audit_log table has been updated to track changes properly:
- Changed `ChangedBy VARCHAR(100)` to `ChangedBy INT`
- Added `ChangedByType ENUM('USER', 'RESPONDER')`
- This allows proper tracking of who made changes

### 3. ResponderID in Reports Table
- ✅ Already exists in schema (line 58)
- ✅ Foreign key constraint in place
- ✅ Used by backend controllers
- Status: Working correctly

### 4. ActionType Removal
- ✅ Removed from actionstaken table
- ✅ Removed from all stored procedures
- ✅ Removed from all backend queries
- Status: Complete

## Summary
- Total Functions: 3 (2 active, 1 inactive)
- Total Procedures: 5 (4 active, 1 inactive)
- Total Triggers: 5 (all active)
- Overall: 10/13 database objects are actively used (77%)
