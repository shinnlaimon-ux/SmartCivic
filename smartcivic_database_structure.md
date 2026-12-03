# SmartCivic — Database Structure & Schema Documentation

## 1. Database Architecture Overview

**SmartCivic** uses a centralized **relational SQL database — Firebase Data Connect (PostgreSQL)** to store structured, permanent municipal records that require strict referential integrity (foreign keys), ACID compliance, and multi-table joins. Authentication for both citizens and municipal officers is managed through **Firebase Auth**, while all core application records reside in six relational tables: **Citizen**, **Service Category**, **Staff Officer**, **Grievance**, **Linked Complaint**, and **FAQ**.

---

## 2. Entity Relationships and Cardinalities

The database model consists of five core entities connected through six one-to-many ($1 : N$) relationships, plus one standalone multilingual lookup entity (**FAQ**).

| Parent Entity | Relationship | Child Entity | Cardinality | Business Rule |
| :--- | :--- | :--- | :---: | :--- |
| **Citizen** | Submits | **Grievance** | $1 : N$ | One registered citizen can submit zero, one, or multiple formal grievances over time. |
| **Citizen** | Reports | **Linked Complaint** | $1 : N$ | One citizen can submit multiple duplicate reports that get linked to existing master grievances. |
| **Service Category** | Classifies | **Grievance** | $1 : N$ | Each municipal service category routes and classifies many citizen grievances. |
| **Service Category** | Assigns | **Staff Officer** | $1 : N$ | Each department/service category has multiple staff officers assigned across administrative tiers. |
| **Staff Officer** | Handles | **Grievance** | $1 : N$ | One staff officer manages and updates statuses for many assigned grievances. |
| **Grievance** | Groups | **Linked Complaint** | $1 : N$ | One master grievance can group multiple duplicate citizen reports under a single tracking ID. |

*(Note: **FAQ** operates as an independent multilingual reference table queried directly by civic intent and chosen language.)*

---

## 3. Relational Database Structure (Firebase Data Connect)

### 3.1 Citizen
**Purpose:** Stores profile and contact information for residents who register on the portal to submit municipal grievances, link duplicate complaints, and track resolution progress in their preferred regional language.

| Attribute Name | Data Type | Key / Constraints | Functional Description |
| :--- | :--- | :--- | :--- |
| **Citizen ID** | Integer (Auto-Increment) | Primary Key, Not Null | Unique internal database identifier for each citizen. |
| **Firebase UID** | Text (128 chars) | Unique, Nullable | Links the citizen's database profile to their **Firebase Auth** account (nullable if guest submission is permitted). |
| **Full Name** | Text (120 chars) | Not Null | Full name of the citizen submitting complaints. |
| **Phone Number** | Text (20 chars) | Unique, Not Null | Primary mobile number used for citizen identification and complaint follow-ups. |
| **Email** | Text (150 chars) | Unique, Nullable | Optional email address associated with the citizen's account. |
| **Preferred Language** | Text (5 chars) | Not Null, Default `'EN'` | Citizen's preferred portal language restricted to `'EN'` (English), `'HI'` (Hindi), or `'PA'` (Punjabi). |
| **Ward Location** | Text (100 chars) | Nullable | Default residential ward or neighborhood of the citizen. |
| **Registered Time** | Timestamp | Not Null, Default Current Time | Exact date and time the citizen profile was created. |

---

### 3.2 Service Category
**Purpose:** Defines the five municipal service domains supported by SmartCivic (*Property Tax*, *Water Supply*, *Garbage Collection*, *Birth and Death Certificates*, and *Streetlight*), maps each domain to its responsible municipal department queue, and establishes the Service-Level Agreement (SLA) resolution deadline.

| Attribute Name | Data Type | Key / Constraints | Functional Description |
| :--- | :--- | :--- | :--- |
| **Category ID** | Integer (Auto-Increment) | Primary Key, Not Null | Unique numeric identifier for each municipal service category. |
| **Category Name** | Text (100 chars) | Unique, Not Null | Official name of the civic service category. |
| **Department Name** | Text (150 chars) | Not Null | Name of the municipal department responsible for resolving tickets in this category. |
| **SLA Hours** | Integer | Not Null ($> 0$) | Maximum allowed time window (in hours) before an unresolved grievance is flagged as overdue. |

---

### 3.3 Staff Officer
**Purpose:** Stores profile details, department assignments, and hierarchy levels for municipal officers who log in to the administrative dashboard to review department queues and update ticket statuses.

| Attribute Name | Data Type | Key / Constraints | Functional Description |
| :--- | :--- | :--- | :--- |
| **Staff ID** | Integer (Auto-Increment) | Primary Key, Not Null | Unique internal database identifier for each staff officer. |
| **Firebase UID** | Text (128 chars) | Unique, Not Null | Links the officer's database profile to their authenticated **Firebase Auth** account. |
| **Category ID** | Integer | Foreign Key $\rightarrow$ Service Category, Not Null | Identifies the specific service department queue the officer belongs to. |
| **Officer Name** | Text (120 chars) | Not Null | Full name of the municipal staff member displayed on the dashboard. |
| **Email** | Text (150 chars) | Unique, Not Null | Official email address used for staff dashboard login. |
| **Tier Level** | Integer | Not Null, Default `1` | Administrative escalation level (`1` = Ward-level staff, `2+` = Supervisory/Escalation officers). |

---

### 3.4 Grievance
**Purpose:** Acts as the central transactional record for all formal citizen complaints registered through the system. It connects the submitting citizen, service category, and assigned staff officer while tracking complaint details, location, current lifecycle status, and escalation tier.

| Attribute Name | Data Type | Key / Constraints | Functional Description |
| :--- | :--- | :--- | :--- |
| **Tracking ID** | Text (30 chars) | Primary Key, Not Null | Unique human-readable complaint reference code issued immediately to the citizen upon confirmation. |
| **Citizen ID** | Integer | Foreign Key $\rightarrow$ Citizen, Not Null | Identifies the citizen who submitted the primary grievance. |
| **Category ID** | Integer | Foreign Key $\rightarrow$ Service Category, Not Null | Links the complaint to its civic service category and department SLA rules. |
| **Staff ID** | Integer | Foreign Key $\rightarrow$ Staff Officer, Nullable | References the staff officer currently assigned to the grievance (null until claimed or assigned). |
| **Description** | Long Text | Not Null | Detailed description of the civic problem written by the citizen in English, Hindi, or Punjabi. |
| **Ward Location** | Text (100 chars) | Nullable | Optional ward number or neighborhood identifier used for spatial routing and duplicate detection. |
| **Status** | Text (20 chars) | Not Null, Default `'Open'` | Current lifecycle state restricted to four values: `'Open'`, `'In Progress'`, `'Overdue'`, or `'Resolved'`. |
| **Officer Tier** | Integer | Not Null, Default `1` | Current administrative tier handling the ticket; incremented automatically if the SLA expires. |
| **Created Time** | Timestamp | Not Null, Default Current Time | Exact date and time the grievance was submitted; used by the SLA engine to calculate elapsed time. |
| **Updated Time** | Timestamp | Not Null, Default Current Time | Timestamp recording the most recent status update made by staff or the escalation engine. |

---

### 3.5 Linked Complaint
**Purpose:** Prevents duplicate ticket congestion by merging repeated reports of the same local issue (detected via text cosine similarity within the same category and ward) into a single master **Grievance**. Municipal staff can view the total number of linked reports to prioritize widespread civic faults.

| Attribute Name | Data Type | Key / Constraints | Functional Description |
| :--- | :--- | :--- | :--- |
| **Link ID** | Integer (Auto-Increment) | Primary Key, Not Null | Unique identifier for each linked duplicate report entry. |
| **Tracking ID** | Text (30 chars) | Foreign Key $\rightarrow$ Grievance, Not Null | References the primary master grievance that consolidates all duplicate reports. |
| **Citizen ID** | Integer | Foreign Key $\rightarrow$ Citizen, Nullable | References the registered citizen reporting the duplicate fault (nullable if linked via quick contact). |
| **Similarity Score** | Decimal ($4,3$) | Not Null ($0.000$ to $1.000$) | Cosine similarity score calculated between the new complaint text and the existing master grievance. |
| **Citizen Contact** | Text (100 chars) | Nullable | Optional phone number or contact detail of the citizen reporting the duplicate issue. |
| **Linked Time** | Timestamp | Not Null, Default Current Time | Timestamp when the citizen confirmed linking their report to the existing tracking ID. |

---

### 3.6 FAQ Knowledge Base
**Purpose:** Stores verified, step-by-step municipal procedures indexed by intent and language. Storing answers in a relational table allows municipal administrators to update civic instructions or add new regional translations without modifying application code.

| Attribute Name | Data Type | Key / Constraints | Functional Description |
| :--- | :--- | :--- | :--- |
| **FAQ ID** | Integer (Auto-Increment) | Primary Key, Not Null | Unique numeric identifier for each FAQ entry. |
| **Intent Name** | Text (80 chars) | Not Null | Civic service intent label (e.g., Property Tax, Water Supply, Garbage Collection). |
| **Language** | Text (5 chars) | Not Null | Language code restricted to `'EN'` (English), `'HI'` (Hindi), or `'PA'` (Punjabi). |
| **Answer Text** | Long Text | Not Null | Verified procedural instructions rendered in the citizen's selected language and script. |

*(A composite uniqueness constraint on **Intent Name** and **Language** guarantees exactly one authoritative answer per intent in each supported language.)*

---

## 4. Data Integrity, Security, and Lifecycle Flow

1. **Referential Integrity & Cascading Rules:**
   * In **Firebase Data Connect**, foreign keys prevent orphan records: every **Grievance** must belong to a valid **Citizen** and **Service Category**, and every **Staff Officer** must belong to a valid department category.
   * If a master **Grievance** is removed during administrative cleanup, all associated **Linked Complaint** records cascade-delete automatically.
2. **Domain & Validation Constraints:**
   * **Language Codes** across **Citizen** and **FAQ** are strictly validated to `'EN'`, `'HI'`, or `'PA'`.
   * **Grievance Status** transitions are restricted to `'Open'`, `'In Progress'`, `'Overdue'`, and `'Resolved'`.
3. **Access Control & Security:**
   * Citizens authenticated via **Firebase Auth** can submit new grievances, link duplicate reports, and view the status of their own submitted tickets.
   * Write access to **FAQ** entries, **Service Category** SLA rules, and **Grievance** status updates is restricted to authenticated staff sessions verified via **Firebase Auth** tokens.
4. **End-to-End Data Lifecycle:**
   * **Stage 1 (Citizen Intake & Duplicate Check):** A citizen submits a complaint through the portal. FastAPI runs cosine similarity against open grievances in the same category and ward.
   * **Stage 2 (Transactional Commit):** Once confirmed, FastAPI commits the permanent record into the SQL **Grievance** table linked to the citizen's **Citizen ID** (or creates a **Linked Complaint** entry if merged with an existing master ticket).
   * **Stage 3 (Automated SLA Monitoring):** A background scheduler periodically scans SQL **Grievance** records where status is `'Open'` or `'In Progress'`. If the elapsed time since **Created Time** exceeds the linked category's **SLA Hours**, the system updates **Status** to `'Overdue'` and increments **Officer Tier**.