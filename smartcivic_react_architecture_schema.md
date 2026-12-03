# SmartCivic — React Project Architecture Schema

## 1. Project Directory Structure

```text
smartcivic-react/
├── public/
│   └── favicon.ico
├── src/
│   ├── assets/
│   │   └── placeholders/              # Default announcement & attachment thumbnails
│   ├── context/
│   │   ├── ThemeContext.jsx           # Light/Dark CSS variable state management
│   │   ├── LanguageContext.jsx        # Active locale state (en, hi, pa) & translator
│   │   └── AuthContext.jsx            # Active user session & Citizen/Staff role state
│   ├── data/
│   │   ├── i18n/
│   │   │   ├── en.json                # English UI strings
│   │   │   ├── hi.json                # हिन्दी (Hindi) UI strings
│   │   │   └── pa.json                # ਪੰਜਾਬੀ (Punjabi) UI strings
│   │   ├── complaints.json            # Citizen & staff complaint records + timelines
│   │   ├── announcements.json         # Ward news, featured updates & drafts
│   │   ├── faqs.json                  # Categorized FAQ questions & answers
│   │   ├── users.json                 # Citizen & Staff profile & preference data
│   │   ├── analytics.json             # Staff dashboard KPIs, bar metrics & trend data
│   │   └── config.json                # Categories, statuses, priorities & nav links
│   ├── hooks/
│   │   ├── useTranslation.js          # Helper hook to resolve keys from i18n JSONs
│   │   ├── useFilterAndSort.js        # Reusable search, chip/select filter & sort logic
│   │   └── usePagination.js           # Client-side pagination state
│   ├── layouts/
│   │   ├── CitizenLayout.jsx          # Top navbar + main container + mobile bottom nav
│   │   └── StaffLayout.jsx            # Left sidebar + top search/utility bar + main container
│   ├── components/
│   │   ├── common/                    # Stateless UI primitives
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── FilterChip.jsx
│   │   │   ├── Avatar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── FormField.jsx
│   │   │   ├── FileDropzone.jsx
│   │   │   ├── AttachmentChip.jsx
│   │   │   ├── DataTable.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── AccordionItem.jsx
│   │   │   └── ConfirmBox.jsx
│   │   ├── navigation/                # Shell & portal switching components
│   │   │   ├── CitizenNavbar.jsx
│   │   │   ├── MobileBottomNav.jsx
│   │   │   ├── StaffSidebar.jsx
│   │   │   ├── StaffTopbar.jsx
│   │   │   ├── LanguageSelector.jsx
│   │   │   └── PortalSwitcher.jsx     # Replaces prototype "Jump to page" bar
│   │   └── domain/                    # Feature-specific smart components
│   │       ├── HeroBanner.jsx
│   │       ├── ComplaintCard.jsx
│   │       ├── ComplaintTimeline.jsx
│   │       ├── ComplaintInspector.jsx
│   │       ├── AnnouncementCard.jsx
│   │       ├── AnnouncementDetail.jsx
│   │       ├── AnnouncementForm.jsx
│   │       ├── HorizontalBarChart.jsx
│   │       ├── TrendLineChart.jsx
│   │       └── ProfilePreferences.jsx
│   ├── pages/
│   │   ├── citizen/
│   │   │   ├── CitizenHomePage.jsx
│   │   │   ├── RegisterComplaintPage.jsx
│   │   │   ├── MyComplaintsPage.jsx
│   │   │   ├── RequestDetailsPage.jsx
│   │   │   ├── FaqPage.jsx
│   │   │   ├── AnnouncementsPage.jsx
│   │   │   └── CitizenProfilePage.jsx
│   │   └── staff/
│   │       ├── StaffDashboardPage.jsx
│   │       ├── StaffComplaintsPage.jsx
│   │       ├── StaffAnnouncementsPage.jsx
│   │       └── StaffProfilePage.jsx
│   ├── routes/
│   │   └── AppRouter.jsx              # Route definitions for /citizen/* and /staff/*
│   ├── styles/
│   │   ├── tokens.css                 # Root & .dark CSS custom properties
│   │   └── global.css                 # Typography, layout grids & responsive breakpoints
│   ├── App.jsx
│   └── main.jsx
└── package.json
```

---

## 2. JSON Data Schemas (`src/data/`)

To replace hardcoded HTML blocks and inline translation arrays with dynamic JS rendering, organize your JSON files as follows:

* **`data/i18n/{en,hi,pa}.json`**
  * Structured key-value dictionaries grouped by namespace (`nav`, `common`, `status`, `home`, `register`, `complaints`, `faq`, `announcements`, `profile`, `staff`) extracted from the prototype's translation map.
* **`data/config.json`**
  * Holds static lookup arrays: complaint categories (`Roads and Infrastructure`, `Water Supply`, `Electricity`, etc.), status metadata (key, label, badge color variant), priority levels (`High`, `Medium`, `Low`), and navigation route definitions.
* **`data/complaints.json`**
  * Array of complaint objects containing: `id` (e.g., `SC-2026-00412`), `title`, `category`, `status`, `priority`, `submittedAt`, `updatedAt`, `location`, `description`, `citizen` (name, contact), `assignedOfficer` (name, department), `attachments` (filename, size), `staffResponse`, and `timeline` (array of step objects with `stage`, `timestamp`, `note`, `completed`).
* **`data/announcements.json`**
  * Array of notice objects containing: `id`, `title`, `category`, `status` (`Published` or `Draft`), `isFeatured` (boolean), `department`, `publishedDate`, `summary`, `fullContent`, `attachments`, `targetAudience`, and `relatedIds`.
* **`data/faqs.json`**
  * Array of FAQ objects containing: `id`, `category`, `questionKey`, `answerKey`, and `defaultOpen` (boolean).
* **`data/users.json`**
  * Object containing `citizen` (`Gurpreet Singh`, `GS`, address, contact, notification toggles) and `staff` (`Ravinder Kaur`, `RK`, `STF-0142`, department, designation, last login) profiles.
* **`data/analytics.json`**
  * Object feeding the Staff Dashboard: `kpis` (Total, New, Pending, In Progress, Resolved), `byCategory` (label, count, percentage), `statusDistribution` (label, count, percentage), `sixMonthTrend` (array of `{ month, count }`), and `priorityOverview` (`High`, `Medium`, `Low` counts).

---

## 3. UI Component Breakdown

### Layout & Navigation Components
* **`CitizenLayout` & `StaffLayout`**: Wrap page views with the appropriate navigation shell and apply the active `.dark` or light theme class.
* **`CitizenNavbar` & `MobileBottomNav`**: Render desktop links (`Home`, `Register Complaint`, `My Complaints`, `FAQ`, `Announcements`, `Profile`), sticky mobile bottom links, `LanguageSelector`, theme toggle button, `Alerts` counter badge, and user `Avatar`.
* **`StaffSidebar` & `StaffTopbar`**: Render the 240px ward office sidebar (`Dashboard`, `Complaint Management`, `Announcements`, `Profile`) alongside the top global complaint search bar and utility controls.
* **`PortalSwitcher`**: Optional top utility bar replacing the prototype's `#jp` dropdown so you can switch between Citizen and Staff roles during development.

### Common Primitives (`src/components/common/`)
* **`Button`**: Supports primary (`solid`), secondary (`outline`), and danger (`red`) variants.
* **`Card`**: Standard surface container with an optional `tinted` (`--sf2`) background variant.
* **`StatusBadge`**: Maps status strings (`Submitted`, `Under Review`, `In Progress`, `Resolved`, `Rejected`) to their semantic pill colors.
* **`FilterChip`**: Interactive pill toggles used in FAQ, Citizen Announcements, and Staff Announcements.
* **`Avatar`**: Circular initials badge (`GS`, `RK`) supporting standard (`40px`) and profile (`72px`) sizes.
* **`StatCard`**: Displays a numeric KPI figure paired with a muted label.
* **`FormField`**: Standardized wrapper pairing a `<label>`, input/select/textarea control, character counter, and validation `.err` message.
* **`FileDropzone` & `AttachmentChip`**: Dashed upload area and removable file pills (e.g., `light.jpg · 1.2 MB`).
* **`DataTable` & `Pagination`**: Reusable responsive table with configurable column definitions and page controls.
* **`AccordionItem`**: Collapsible FAQ item with built-in `"Helpful"` / `"Not helpful"` feedback state.
* **`ConfirmBox`**: Inline confirmation card used for complaint submission and announcement deletion/publishing.

### Domain Components (`src/components/domain/`)
* **`HeroBanner`**: Dark banner used on Citizen Home (welcome + primary CTA) and Citizen Announcements (featured ward notice).
* **`ComplaintCard`**: Renders individual complaint summaries with ID, `StatusBadge`, title, category/date metadata, and `"View Details"` link.
* **`ComplaintTimeline`**: Vertical left-bordered stepper displaying chronological status history.
* **`ComplaintInspector`**: Right-hand staff panel on the Staff Complaints page for viewing citizen details, updating status, writing internal/public remarks, and resolving/rejecting issues.
* **`AnnouncementCard` & `AnnouncementDetail`**: Grid card (thumbnail placeholder, category badge, summary, date) and full expanded view with attachments and related links.
* **`AnnouncementForm`**: Staff creation/editing form with draft/publish actions.
* **`HorizontalBarChart` & `TrendLineChart`**: Data-driven bar rows (`By category`, `Status distribution`) and dynamic SVG polyline chart (`Trend 6 months`).
* **`ProfilePreferences`**: Shared sidebar cards for notification checkboxes, theme/language selectors, and account security actions.

---

## 4. Page-to-Component & JSON Mapping

### Citizen Portal (`/citizen/*`)
1. **`CitizenHomePage` (`/`)**: Renders `HeroBanner`, 4 quick-action `Card` links, 4 `StatCard` metrics derived from `complaints.json`, recent complaints list, FAQ shortcut links (`faqs.json`), and latest news snippet (`announcements.json`).
2. **`RegisterComplaintPage` (`/register`)**: Renders the multi-field `FormField` group, `FileDropzone`, `ConfirmBox`, and post-submission ID receipt card.
3. **`MyComplaintsPage` (`/complaints`)**: Connects search/status/category/sort controls to `useFilterAndSort` over `complaints.json`, rendering a 2-column grid of `ComplaintCard` items and `Pagination`.
4. **`RequestDetailsPage` (`/complaints/:id`)**: Fetches a single record from `complaints.json` by route `:id` and renders its description, `AttachmentChip` list, staff response actions, `ComplaintTimeline`, and assigned officer card.
5. **`FaqPage` (`/faq`)**: Filters `faqs.json` by search query and `FilterChip` category, rendering `AccordionItem` entries and the `"No answer found?"` fallback card.
6. **`AnnouncementsPage` (`/announcements`)**: Reads `announcements.json` to render the featured `HeroBanner`, category `FilterChip` bar, 3-column `AnnouncementCard` grid, and `AnnouncementDetail` panel.
7. **`CitizenProfilePage` (`/profile`)**: Binds `users.json` (`citizen`) to the personal info form and `ProfilePreferences`.

### Staff Portal (`/staff/*`)
8. **`StaffDashboardPage` (`/staff`)**: Reads `analytics.json` and `complaints.json` to render 5 KPI `StatCard`s, `HorizontalBarChart`s, `TrendLineChart`, recent complaints `DataTable`, and priority quick-actions.
9. **`StaffComplaintsPage` (`/staff/complaints`)**: Combines a 5-control filter bar with `DataTable` (`complaints.json`) on the left and the interactive `ComplaintInspector` on the right.
10. **`StaffAnnouncementsPage` (`/staff/announcements`)**: Combines `FilterChip` tabs (`All`, `Drafts`, `Published`), a management `DataTable` (`announcements.json`), `ConfirmBox`, and `AnnouncementForm`.
11. **`StaffProfilePage` (`/staff/profile`)**: Binds `users.json` (`staff`) to the official staff form (`Staff ID`, `Department`, `Designation`) and `ProfilePreferences`.

---

## 5. Context & Dynamic Rendering Flow

1. **Localization (`LanguageContext` + `useTranslation`)**: Selecting `English`, `हिन्दी`, or `ਪੰਜਾਬੀ` in `LanguageSelector` saves the code (`en`, `hi`, `pa`) to `localStorage`, updates `<html lang="...">`, and swaps the active JSON dictionary so all labels, placeholders, and statuses re-render dynamically.
2. **Theming (`ThemeContext`)**: Toggling `Theme` switches the `.dark` class on the root wrapper, seamlessly swapping the `--bg`, `--sf`, `--tx`, and `--ac` CSS variables defined in `tokens.css`.
3. **Dynamic Content State**: All JSON imports initialize local React state (or Context providers), allowing actions like submitting a new complaint, updating a complaint status in `ComplaintInspector`, or publishing a draft in `AnnouncementForm` to immediately update lists and dashboard counters across views.