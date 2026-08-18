# Approved Design Audit

Visual authority: `references/approved-designs/` only. Markdown specifications remain authoritative for behavior and data rules. Where pictured sample copy conflicts with an explicit workflow requirement (for example, a fixed box capacity), the application preserves the workflow rule while matching the pictured structure and styling.

Status legend: **Pending**, **Implemented**, **Tested**. All entries below were exercised in the live Chromium application at desktop or phone width; production integrations remain tracked separately in `FEATURE_MATRIX.md`.

| Approved screenshot | View(s) shown | Application route / state | Status | Implementation / verification |
|---|---|---|---|---|
| `Screenshot_20260813_121230_ChatGPT.jpg` | Desktop warehouse Activity table and event inspector | Desktop **Activity** (`activity`) | Tested | Dense table, filters, tabs, exports, selectable event rows, related links, and right inspector. Captured at 1440×900. |
| `Screenshot_20260813_121234_ChatGPT.jpg` | Phone box detail, Activity list, Activity event | Phone **Boxes → Box detail**; **Activity → Event** | Tested | Fixed four-item bottom navigation, linked records, box detail, and immutable mobile ledger. Captured at 390×844. |
| `Screenshot_20260813_121236_ChatGPT.jpg` | Desktop scanner pairing and connected live session | Desktop **Settings → Pairing / Live session** | Tested | Large QR, expiring short code, identity details, connection controls, and live scan feed. Captured at 1440×900. |
| `Screenshot_20260813_121237_ChatGPT.jpg` | Phone pairing, connected state, paired scanner | Phone **Scan → Pair with Computer** | Tested | QR-token/short-code review, explicit computer confirmation, connected/paused/end states, scan outcomes, and local tab synchronization. |
| `Screenshot_20260813_121243_ChatGPT.jpg` | Desktop complete machine record | Desktop **Machine Record** (`machines`) | Tested | Breadcrumb, compact identity hero, current-state rail, immutable timeline, cleaning details, related records, documents, and working actions. Captured at 1440×900. |
| `Screenshot_20260813_121244_ChatGPT.jpg` | Phone box detail, machine detail, machine activity | Phone **Boxes → Box detail → Machine detail → Activity** | Tested | Linked serials and complete machine/audit screen. The pictured capacity meter is replaced by unrestricted recorded-device count per specification. Captured at 390×844. |
| `Screenshot_20260813_121246_ChatGPT.jpg` | Phone transfer history, transfer manifest, transfer audit/files | Phone **Activity/Transfers → Transfer workflow** | Tested | Stored drafts/sent records, manifest snapshots, warnings, receipt, documents/email state, and immutable audit remain functional. |
| `Screenshot_20260813_121248_ChatGPT.jpg` | Phone Operations, model inventory, final transfer confirmation | Phone **Home → Inventory**; **Transfer → Confirm** | Tested | Model/class totals, location filtering, high-hours visibility, transfer checklist, and explicit final confirmation. Operations and Transfer captured at 390×844. |
| `Screenshot_20260813_121250_ChatGPT.jpg` | Phone wrong-code scan, machine intake, rapid cleaning | Phone **Scan → Machine → Cleaning** | Tested | Camera/manual scan handling, wrong-code guidance, persisted intake routing, and functional mobile cleaning form with defaults/exceptions/hours/parts/notes. Captured at 390×844. |
| `Screenshot_20260813_121252_ChatGPT.jpg` | Phone new transfer, box scanning, review/send | Phone **Transfer workflow** | Tested | Destination/type/quantity setup, consecutive verified-box scans, detailed manifest review, email preview, and gated confirmation. Captured at 390×844. |
| `Screenshot_20260813_121258_ChatGPT.jpg` | Desktop box scanner and box record/label panel | Desktop **Boxes** (`boxes`) | Tested | Box list/detail split, serial table, verification, transfer assignment, and exact warehouse label composition. Captured at 1440×900. |
| `Screenshot_20260813_121259_ChatGPT.jpg` | Phone box scanner, box record, label preview | Phone **Boxes** and **Box label** | Tested | Camera entry, unrestricted membership list, responsive 4×6 preview, print/ZPL/email/queue actions. Captured at 390×844 without horizontal overflow. |
| `Screenshot_20260813_121304_ChatGPT.jpg` | Desktop Cleaning Intake and machine label printing | Desktop **Cleaning** (`cleaning`) and **Print label** | Tested | Persistent checklist, defaults, hours, replacement parts, notes, cleaner/timestamps, audit, and label adapter. Captured at 1440×900. |
| `Screenshot_20260813_121305_ChatGPT.jpg` | Desktop Operations and Scan & Intake | Desktop **Operations** (`dashboard`) and **Scan & Intake** (`scan`) | Tested | Compact actionable KPI strip, real event throughput, live activity, printer status, inventory management, and split scan/record workspace. Captured at 1440×900. |
| `Screenshot_20260813_121307_ChatGPT.jpg` | Phone Operations, serial scanner, Cleaning Intake | Phone **Home**, **Scan**, and **Cleaning** | Tested | White task-first scanner now matches the approved centered header, instruction, square camera panel, white reticle, blue ready pill, manual/flash actions, connection row, and fixed nav. Captured at 390×844 with one continuously advancing video element. |

## Shared visual system

| Requirement | Status |
|---|---|
| Pure white application/page background on desktop and phone | Tested |
| Rectangular composition with thin neutral borders and dividers | Tested |
| Self-hosted Nunito Sans with 34px/800 page titles, 22px/800 section titles, and warm 17px body copy | Tested |
| Desktop global header with AdaptHealth wordmark, warehouse selector, centered search, alerts, and user menu | Tested |
| Desktop fixed left navigation with blue active row and black line icons | Tested |
| Phone full-width content with fixed four-item bottom navigation | Tested |
| Blue primary buttons/links; green success; amber high-hours; red error/exclusion | Tested |
| No gradients, pronounced shadows, floating controls, gray page backgrounds, or excessive rounding; restrained 16px cards only | Tested |
| Responsive desktop tables become phone-specific cards/lists rather than horizontally compressed pages | Tested |
| Chromium-confirmed desktop and phone screenshots with no console/runtime errors | Tested |

## Verification artifacts

Chromium suite: `app/approved-design-smoke.mjs`. Final polish run: 16 screenshots, no page errors, no console errors, white body background, computed `"Nunito Sans", sans-serif` on both shells, desktop `scrollWidth === clientWidth` (1440), and phone `scrollWidth === clientWidth` (390). Home limits activity to its three newest human-readable events; the complete immutable log remains on Activity. Detailed inventory follows the principal desktop dashboard and has a dedicated phone screen.

- `app/screenshots/approved-design/desktop-operations-1440x900.png`
- `app/screenshots/approved-design/desktop-scan-intake-1440x900.png`
- `app/screenshots/approved-design/desktop-boxes-1440x900.png`
- `app/screenshots/approved-design/desktop-box-label-1440x900.png`
- `app/screenshots/approved-design/desktop-machine-record-1440x900.png`
- `app/screenshots/approved-design/desktop-cleaning-1440x900.png`
- `app/screenshots/approved-design/desktop-activity-1440x900.png`
- `app/screenshots/approved-design/desktop-pairing-1440x900.png`
- `app/screenshots/approved-design/mobile-operations-390x844.png`
- `app/screenshots/approved-design/mobile-scan-390x844.png`
- `app/screenshots/approved-design/mobile-box-detail-390x844.png`
- `app/screenshots/approved-design/mobile-box-label-390x844.png`
- `app/screenshots/approved-design/mobile-machine-record-390x844.png`
- `app/screenshots/approved-design/mobile-cleaning-390x844.png`
- `app/screenshots/approved-design/mobile-activity-390x844.png`
- `app/screenshots/approved-design/mobile-transfer-390x844.png`
- `app/screenshots/approved-design/mobile-camera-390x844.png`
- `app/screenshots/approved-design/desktop-functional-throughput-1440x900.png`
- `app/screenshots/approved-design/appwrite-cloud-desktop-1440x900.png`
- `app/screenshots/approved-design/appwrite-cloud-mobile-390x844.png`
- `app/screenshots/approved-design/appwrite-realtime-cloudflare-desktop-1440x900.png`
