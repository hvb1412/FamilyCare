# ROLE: UX/UI ARCHITECT & HEALTHCARE OPERATIONS EXPERT

Analyze the current Clinic Manager prototype and redesign ONLY the following modules:

1. Clinic Operations
2. Staff & Patient Management

The goal is not to add more screens blindly, but to optimize workflows, reduce redundancy, and make the Manager role behave like a real clinic operator.

---

GENERAL REQUIREMENTS

* Keep the current design language.
* Do not redesign unrelated modules.
* Avoid feature duplication.
* Prioritize operational efficiency.
* Every screen must have a clear business purpose.
* Every workflow must have a beginning, decision point, and outcome.
* Remove unnecessary screens if the same task can be completed inside another workflow.
* The result must feel like a real Family Clinic SaaS platform.

==================================
PART 1
RESTRUCTURE INFORMATION ARCHITECTURE
====================================

REMOVE:

"Staff & Patients"

This module mixes two completely different entities:

* Internal resources (staff)
* Customers (patients)

This creates poor information architecture.

REPLACE WITH:

Clinic Management

├── Operations
├── Patients
├── Staff

==================================
PART 2
OPERATIONS MODULE
=================

CREATE a dedicated Operations module.

Purpose:

Provide a real-time operational control center for clinic managers.

Operations Dashboard should include:

1. Today's Overview

* Doctors working today
* Doctors absent today
* Total appointments today
* Pending appointments
* Completed appointments
* Overdue appointments

2. Operational Alerts

Examples:

* Doctor absent unexpectedly
* Doctor overloaded
* Large number of cancellations
* Schedule conflict
* Unassigned appointments

3. Workload Distribution

Display:

Doctor A → 5 appointments

Doctor B → 18 appointments

Doctor C → 20 appointments

Highlight overloaded doctors.

4. Quick Actions

* Reassign appointments
* Approve schedule change requests
* Open doctor schedules
* Open pending appointments

DO NOT create a separate module for dispatching.

Dispatching must be integrated directly into Operations.

==================================
PART 3
PATIENT MANAGEMENT
==================

CREATE a dedicated Patients module.

REMOVE unnecessary patient-management duplication from other modules.

Patients module should contain:

---

## A. Patient Directory

Features:

* Search
* Filter
* Patient profile
* Medical history access
* Assigned family doctor

---

## B. Family Management

Because this is a Family Clinic.

Add:

Family List

Example:

Nguyen Family

* Father
* Mother
* Child

Manager can:

* View family members
* View assigned family doctor
* View family health summary

---

## C. Doctor Assignment

Manager must be able to:

Assign Family Doctor

Reassign Family Doctor

Bulk Reassign Families

Example:

Move 50 families
from Doctor A
to Doctor B

without editing each profile individually.

---

## D. Patient Status

Separate statuses into:

Account Status

* Active
* Pending Verification
* Suspended

Care Status

* Normal
* Periodic Follow-up
* High Priority

Do not combine these into one status field.

==================================
PART 4
STAFF MANAGEMENT
================

Focus only on doctor-related operations.

KEEP:

* Doctor Directory
* Schedule Management
* Schedule Change Requests

ADD:

---

## A. Capacity Management

Each doctor must display:

Current Families

Example:

42 / 50 Families

Manager must understand assignment capacity.

---

## B. Workload Monitoring

Display:

* Weekly appointments
* Family count
* Utilization level

Generate warnings when overloaded.

Example:

⚠ Doctor exceeds recommended capacity.

---

## C. Bulk Doctor Reassignment

When a doctor resigns, transfers, or becomes unavailable:

Manager can:

Select Doctor A
→ Select replacement Doctor B
→ Transfer families
→ Transfer future appointments
→ Confirm

Create a complete workflow.

---

## D. Availability Management

Add doctor availability settings.

Manager can:

* View working schedules
* View leave schedules
* View unavailable periods
* Configure recurring work schedules

This must be treated as a core function.

==================================
PART 5
REMOVE REDUNDANCY
=================

Delete any screen that only displays information already available elsewhere.

Merge similar management pages when possible.

Prefer:

1 screen with tabs

instead of

3 nearly identical screens.

==================================
PART 6
WORKFLOW VALIDATION
===================

Validate all Manager workflows.

Scenario 1:

Doctor requests leave
→ Manager reviews
→ Approves
→ Schedule updates automatically
→ Operational alert cleared

Scenario 2:

Doctor overloaded
→ Manager receives warning
→ Reassign families
→ Workload balanced

Scenario 3:

Doctor resigns
→ Manager transfers patients
→ Future appointments reassigned
→ Operations dashboard updated

Scenario 4:

New family joins clinic
→ Manager assigns family doctor
→ Family appears in doctor's capacity count

Ensure every workflow is complete and connected.

==================================
FINAL GOAL
==========

The Clinic Manager role should become:

* Operations Supervisor
* Staff Coordinator
* Patient Relationship Manager

instead of merely a viewer of reports and schedules.

All redesigned flows must feel realistic for an actual Family Clinic environment.
