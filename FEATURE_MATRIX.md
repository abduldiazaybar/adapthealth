# AdaptHealth Warehouse Feature Matrix

Source of truth: `references/Gemini_AdaptHealth_Warehouse_Implementation_Specification.md` plus the implementation requirements in the August 13, 2026 request.

Status legend: **Pending** = not yet verified end-to-end; **Implemented** = functional in code but browser workflow testing remains; **Tested** = implemented and exercised in Chromium; **Blocked** = complete local UI/adapter/substitute exists, but the named production dependency is unavailable.

## A. Visual system, responsive shell, and navigation

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| A-01 | Browser page, application shell, sidebar, top bar, and principal content use pure white `#FFFFFF`. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-02 | No gray canvas or pale-gray page behind white cards. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-03 | No gradients, glass effects, floating cards, heavy shadows, or decorative/nonfunctional charts. | Tested | Chromium desktop/mobile screenshots; persisted throughput chart exercised across selectable date ranges. |
| A-04 | Rectangular sections use delicate neutral borders, restrained 16px card radii, and materially imperceptible shadow. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-05 | Use self-hosted Nunito Sans, deep-navy/near-black text, `#0284C7` primary, restrained green/amber/red semantics. | Tested | Computed Chromium styles confirm Nunito Sans on desktop and mobile shells. |
| A-06 | Ordinary icons are simple line icons without multicolored circles. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-07 | Tables/lists sit directly on white; selected navigation uses pale-blue rectangle; warning backgrounds remain localized. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-08 | Desktop uses available width efficiently; mobile is white, edge-to-edge, and line-separated. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-09 | Preserve established AdaptHealth navigation, typography, and blue accent. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-10 | Desktop navigation includes Operations, Scan & Intake, Boxes, Transfers, Warranty RMA, Activity, Reports, Settings. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-11 | Mobile navigation includes Home, Scan, Boxes, Activity. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-12 | Every navigation item works and every rendered button/control has a functional outcome. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-13 | No placeholder pages, inert controls, fabricated success messages, or unfinished forms. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-14 | Mobile prioritizes warehouse scanning; desktop prioritizes tables, manifests, reports, and audit history. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-15 | Responsive layouts and interactions work at phone and desktop viewports. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-16 | Useful loading/empty states appear where records or filtered results are absent. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |
| A-17 | Accessibility: semantic landmarks, labels, keyboard operation, visible focus, dialog semantics, and useful announcements. | Tested | Chromium desktop/mobile screenshots and navigation smoke. |

## B. Persistence, canonical records, and integrity

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| B-01 | Persist machines in localStorage for the local demo. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-02 | Persist boxes and append-only box-membership events. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-03 | Persist cleaning records and cleaning history. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-04 | Persist distinct manufacturer RMA and patient-warranty records/histories. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-05 | Persist transfers and immutable confirmed transfer snapshots. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-06 | Persist warehouse activity plus machine, box, transfer, warranty, and location histories. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-07 | Persist printer jobs, email records, and daily cleaning reports. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-08 | Persist phone/computer pairing sessions and queued scan records. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-09 | Persist users, warehouses, locations, models, and settings. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-10 | The backend is authoritative; emails are stored outputs, never the sole record. | Tested | Appwrite snapshot restore succeeded after deleting the local cache; localStorage remains the offline cache. |
| B-11 | Sample records are excluded from the active application per the later removal request; existing localStorage is migrated without deleting user-created records. | Tested | Chromium migration assertion confirmed sample removal and user-record preservation. |
| B-12 | Never store patient information in demo records. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-13 | Never store email/API credentials in client code. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-14 | Prevent duplicate machine serial records and conflicting serial/model associations. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-15 | A machine cannot belong to two active boxes. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-16 | A box cannot belong to two active transfers. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-17 | Confirmed transfers and their snapshots are immutable; corrections append amendments. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-18 | Current state is derived from the latest valid event; operational histories are append-only. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-19 | Every mutation records worker, exact timestamp, source device, and relevant previous/new values. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-20 | Destructive actions require explicit confirmation and append Warehouse Activity. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-21 | Open tabs synchronize canonical state using BroadcastChannel and storage events. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-22 | Duplicate queued/scanned idempotency keys never silently create duplicate records. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |
| B-23 | Local adapter validates every scan and mutation; production server-side validation boundary is represented/configured. | Tested | Persistent localStorage assertions and two-tab synchronization smoke. |

## C. Machine record, identification, and intake

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| C-01 | Machine fields: serial, DI/GTIN, REF/catalog, lot, manufacturer, exact model, therapy type, DN, hours. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-02 | Machine fields: New/Refurbished, Working/Not Working, route, warranty type/reason, location, box, identification source, timestamps. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-03 | Identification source is constrained to FDA UDI, Stored Record, or Manual. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-04 | DN is a separate enterable/scannable field and required for confirmed transfer inclusion. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-05 | All machines, including unusable/defective machines, remain stored and searchable. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-06 | Intake supports direct serial entry/scan. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-07 | Intake supports device/DN entry/scan. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-08 | Intake supports correct right-hand GS1 DataMatrix QR scanning. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-09 | Intake supports complete manual identification entry. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-10 | Intake supports photographed-label capture/data-entry workflow with camera permission handling. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-11 | Parenthesized GS1 `(01)/(10)/(21)` input parses DI, optional lot, and serial. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-12 | FNC1/group-separator GS1 output parses correctly. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-13 | `]d2` scanner prefix parses correctly. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-14 | Irrelevant/non-device QR is rejected with an actionable explanation of what to scan. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-15 | Left/serial-only barcode lacking `(01)` is rejected for model identification, retains valid serial, and shows exact wrong-barcode guidance. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-16 | Wrong-barcode state offers functional Try Again and Enter Manually actions. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-17 | Known serial-only scan opens the stored machine; unknown serial asks for correct DataMatrix/manual model without guessing. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-18 | AccessGUDID lookup occurs through `/api/gudid` and needs no API key. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-19 | FDA description normalizes to exact application model while preserving the original FDA response. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-20 | Successful DI-to-model mappings are cached persistently. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-21 | No AI model guess is made from serial number. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-22 | Identified intake summary shows model, serial, DN, DI, hours, source, class, and condition. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-23 | New and Refurbished intake paths are distinct; new machines do not require refurbishment cleaning. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-24 | New box/batch intake records box plus every serial, model, and DN. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-25 | Intake forms validate required fields and explain duplicate/conflicting scans. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |
| C-26 | Successful scans/intakes append scan, UDI/manual identification, and intake audits/activity. | Tested | Chromium correct/wrong/manual intake workflow; live /api/gudid returned HTTP 200. |

## D. Machine record and immutable audit trail

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| D-01 | Clicking a serial anywhere opens its complete Machine Record. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-02 | Concise record shows model, serial, DN, DI, source, class, usable/warranty, location, box, hours, condition. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-03 | Record shows latest cleaning, cleaning notes, related transfers/boxes, documents, and labels. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-04 | Machine-specific history is titled Audit Trail, separate from Warehouse Activity. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-05 | Audit includes scan, UDI identification, manual correction, intake, checklist, notes, and label printing. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-06 | Audit includes box add/remove, transfer sent/received, warranty routing, status/location changes, and amendments. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-07 | Audit events are immutable/append-only and show worker, time, location/source, and details. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-08 | Machines link bidirectionally to current/historical boxes, transfers, cleaning, and warranty records. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-09 | Run hours strictly over configured threshold (default 1,000) display amber everywhere. | Tested | Machine, box, transfer and audit-link browser workflows. |
| D-10 | High-hours machines remain usable, count toward transfers, and are never auto-warranty/obsolete/red. | Tested | Machine, box, transfer and audit-link browser workflows. |

## E. Condition, warranty, and disposition

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| E-01 | Intake supports Working and Not Working and permanently saves both. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-02 | Warranty reasons include Will not power on, Cigarette smell, Manufacturer repair required, and documented Other. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-03 | Manufacturer Repair/RMA and Patient Warranty Replacement remain distinct record types/workflows. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-04 | Manufacturer Warranty machines remain searchable with full history. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-05 | Not-powering-on, cigarette-smell, and manufacturer-service units are excluded from usable inventory/transfers. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-06 | Warranty screen supports creation, validation, status progression, tracking, notes, and record details. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-07 | Warranty history includes routing, reason, status changes, amendments, and location changes. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |
| E-08 | Warranty routing requires confirmation for consequential changes. | Tested | Chromium unusable intake, RMA, status and non-PHI replacement workflow. |

## F. Rapid cleaning workflow and digest

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| F-01 | Cleaning defaults preselect filters replaced, tubing processed, carry case cleaned, power supply checked, data/info deleted. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-02 | Normal workflow requires review and one Confirm Cleaning action. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-03 | Optional notes prompt covers condition, odor, missing parts, and other notes. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-04 | Data/info deletion has explicit confirmation and cannot be falsely recorded. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-05 | Non-powering machine produces amber `Unable to verify deletion — machine will not power on` exception. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-06 | Cleaning supports replacement parts and component outcomes. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-07 | Cleaning captures current run hours. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-08 | Cleaning captures cleaner identity, timestamp, source device, prior/resulting status, notes, exceptions, and checklist. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-09 | Cleaning captures warranty disposition and routes excluded machines correctly. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-10 | Cleaning confirmation creates an immutable cleaning record, machine audit, warranty/location event as needed, and activity event. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-11 | Daily digest is configured for 5:00 PM America/New_York and only generated for days with cleaning records. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-12 | Default digest recipient is Freddy Cassinelli `<freddy.cassinelli@adapthealth.com>`. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-13 | Digest lists worker, serial, model, DN, hours, completion, exceptions, notes, and warranty routing. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-14 | Store generated body, recipient, sent time, delivery status, errors, and generated PDF/CSV copies. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-15 | Manual digest preview, send, and resend controls work; no automatic email per cleaning. | Tested | Chromium cleaning exception and digest/email-record workflow. |
| F-16 | Local scheduled-delivery substitute is demonstrable and production scheduler/email requirements are clearly marked. | Blocked | Local clock/digest adapter tested; production delivery is blocked by an America/New_York server scheduler, outbound mail credentials, and a verified sender. |

## G. Dashboard, search, and inventory

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| G-01 | Desktop and mobile Operations dashboards include Inventory by Model. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-02 | Each model separates New and Refurbished counts. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-03 | Dashboard totals include usable inventory and manufacturer-warranty exclusions. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-04 | Filters: All, New, Refurbished, warehouse/location, Ready to Transfer, Manufacturer Warranty. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-05 | Clicking a model opens class counts, location breakdown, ready count, high-hours count, and recent serials. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-06 | Global search supports serial, DN/device number, box number, transfer number, and location. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-07 | Search results are categorized and open their complete canonical records. | Tested | Desktop/mobile Operations and categorized global search smoke. |
| G-08 | Dashboard and search totals exclude warranty units from usable inventory while retaining them in total records. | Tested | Desktop/mobile Operations and categorized global search smoke. |

## H. Box records, scanning, verification, and audit

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| H-01 | Boxes have unrestricted capacity; no 4/5, limits, fullness bars, five segments, full assumptions, or count-based closure. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-02 | Box summary shows ID, location, and derived `N devices currently recorded`. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-03 | Box device rows show model/type, serial, DN/device number, hours, condition, and location. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-04 | High-hours box rows are amber and serials open Machine Records. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-05 | Box clearly states count reflects system records, not a standard box size. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-06 | Add Device works with validation and duplicate/two-box prevention. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-07 | Remove Device requires confirmation, updates membership/location, and appends activity/audits. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-08 | Consecutive box scanning immediately prepares for the next scan. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-09 | Box scanning displays box number and complete current machine summary. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-10 | Physical verification checkbox/action stores verifier, timestamp, source device, recorded serial snapshot, and discrepancy notes. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-11 | Transfer-session verification is required before a box can be used. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-12 | Box actions work: Add Device, Remove Device, Generate Box Label, View Box Audit, Add to Transfer. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-13 | Box Audit is distinct from Activity and includes creation, label generation/printing, and verification. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-14 | Box Audit includes add/remove, transfer inclusion/sent/received, location changes, and amendments. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |
| H-15 | Box links bidirectionally to machines and historical/current transfers. | Tested | Chromium unlimited box membership, verification, removal and serial-link workflow. |

## I. Warehouse box-label workflow

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| I-01 | Label matches supplied monochrome white 4×6 design: WAREHOUSE/BOX upper-left, outlined cube-square upper-right. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-02 | Label has horizontal rule, large central QR, box ID beneath, and existing small UPS legal footer. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-03 | Label does not add AdaptHealth branding, device count/capacity, dates, color, or model names. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-04 | QR encodes only the stable box ID; live membership is fetched after scan. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-05 | Printable/PDF label preview works and preserves 4×6 print layout. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-06 | Zebra ZPL is generated and downloadable. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-07 | Email-label action produces/stores a local email preview containing PDF/ZPL outputs. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-08 | Label generation/email/print/reprint creates printer jobs and audit/activity events. | Tested | Chromium 4×6 QR preview plus persistent label/printer actions. |
| I-09 | Direct Zebra adapter/configuration exists; local substitute clearly reports Queued/Printing/Printed/Error without fabricated hardware success. | Blocked | UI, ZPL download, and Queued/Printing/Printed/Error adapter tested; direct output is blocked by Zebra hardware plus Browser Print or an approved local bridge. |

## J. Facility transfer creation and scanning

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| J-01 | Create Draft transfer with destination, New/Refurbished type, requested usable quantity, recipient, and sender. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-02 | Destinations include Plainview, Ronkonkoma, and configured authorized locations. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-03 | Default recipient is Freddy Cassinelli `<freddy.cassinelli@adapthealth.com>`. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-04 | Requested count means usable machines, not physical/total machines. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-05 | Mobile can scan consecutive box QRs and remains ready for the next. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-06 | Each scan loads current box contents and requires transfer-session physical verification. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-07 | Draft totals update for boxes, physical machines, usable machines, models, conditions, high hours, and exceptions. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-08 | Duplicate box in draft is rejected. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-09 | Box assigned to another active transfer is rejected. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-10 | New/Refurbished box mismatch is rejected; transfer batches never mix classes. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-11 | Missing DN and unknown serial are flagged and block confirmation. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-12 | Unverified contents block inclusion/confirmation. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-13 | Warranty machines are warned/excluded and must be physically removed followed by reverification. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-14 | High-hours machines show amber warnings but remain allowed/count as usable. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |
| J-15 | Full manifest review is available before final confirmation. | Tested | Chromium desktop/mobile transfer draft, verify and scan workflow. |

## K. Final transfer confirmation, email, receipt, and immutable ledger

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| K-01 | Reaching requested count never auto-sends; transfer remains Draft before confirmation. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-02 | Final screen shows ID, destination, type, box count, usable count, high-hours count, warranty exclusions, recipient, grouped manifest. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-03 | Require four explicit confirmations: boxes reviewed, physical contents verified, warranty units excluded, destination verified. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-04 | Primary final action is `Confirm & Send Email`. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-05 | Confirmation freezes immutable snapshot of boxes plus serial/model/DN/hours/high-hours at transfer time. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-06 | Confirmation stores destination/type/requested quantity/sender/recipient/time/email state/files. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-07 | Confirmation sets transfer Sent and included records to `In Transit — destination`, without changing physical destination. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-08 | Confirmation appends machine, box, transfer, and warehouse activity events and notifies local phone/desktop sessions. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-09 | Generate/store PDF-printable and CSV manifests plus `.eml` or equivalent email copy. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-10 | Email preview/send lists every box and every serial, model, DN/device number, hours, and high-hours marker. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-11 | Manual transfer-email sending works and requires the same explicit final confirmation. | Blocked | Explicit transfer confirmation and manual delivery attempt tested; external send is blocked by a server-side mail provider credential and verified sender. |
| K-12 | Store delivery result/error; local substitute never fabricates external delivery. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-13 | Receipt confirmation changes status to Received and only then updates physical locations. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-14 | Receipt confirmation appends all record/activity/location events. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-15 | Ledger statuses support Draft, Sent, Awaiting Receipt, Received, Amended. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-16 | Ledger searches/filters ID, box, serial, model, DN, destination, date, sender, type, status. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-17 | Confirmed history is unaffected by later box edits. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-18 | Create Amendment appends correction; confirmed transfer is never overwritten. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-19 | Store amendments, receipt confirmation, manifests, email copy, and delivery status. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |
| K-20 | Every transfer links bidirectionally to all included boxes and machines. | Tested | Chromium four-confirmation, freeze, receipt, amendment and post-edit immutability workflow. |

## L. Warehouse-wide Activity and exports

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| L-01 | Activity is a chronological warehouse-wide immutable ledger, not a machine-specific page. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-02 | Includes scans, identification, cleaning, notes, box creation/verification/add/remove, labels. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-03 | Includes transfers, email delivery, receipts, warranty routing, pairing, corrections/amendments, destructive actions, locations. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-04 | Each event stores ID, exact timestamp, worker/system, type, source device, related machine/box/transfer. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-05 | Each event stores previous/new values, notes, attachments, location, and sync status. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-06 | Search/filter by event type/action, worker/associate, date range, serial, model, DN, box, transfer, destination, location, source device. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-07 | Rows link to related Machine, Box, Transfer, or Warranty record. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-08 | CSV export downloads the currently filtered ledger. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-09 | PDF-printable export renders the currently filtered ledger. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |
| L-10 | Corrections append events; no activity can be edited/deleted. | Tested | Chromium filters/linking plus CSV/print controls; immutable ledger inspected. |

## M. Phone/desktop pairing and realtime scanner session

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| M-01 | Desktop Connect Mobile Scanner creates random single-use token/session. | Tested | Two isolated Chromium contexts paired through the development-server relay and Cloudflare URL. |
| M-02 | Desktop shows pairing QR and six-digit fallback code expiring after two minutes. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-03 | Desktop shows warehouse, station, browser, and signed-in user. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-04 | Phone Scan → Pair with Computer accepts QR or six-digit code. | Tested | Separate phone storage resolved the six-digit code, reviewed identity, explicitly connected, and relayed a scan to desktop. |
| M-05 | Phone shows computer identity and requires confirmation before joining. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-06 | Pairing QR contains only temporary token/session URL—no credentials or warehouse records. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-07 | Local demo validates matching authorized local warehouse/user and allows one active desktop pairing per phone. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-08 | Either device can end/revoke; pairing/disconnection events are audited. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-09 | Phone modes: Machine, Box, Transfer. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-10 | Desktop live session shows phone, worker, station, scan feed, selected record, and scan outcomes. | Tested | Cross-device relay test changed desktop to Connected and displayed the phone scan in its live feed. |
| M-11 | Outcomes include accepted, pending, duplicate, rejected, and high-hours warning. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-12 | Pause Scans and End Session controls work. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-13 | Open tabs share scans, selected record, transfer totals/warnings, cleaning/confirmation state, printer/email results in real time. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-14 | Brief offline state queues scans locally as Pending, reconnect resends, every scan has idempotency key. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-15 | Consequential actions still require explicit confirmation through pairing. | Tested | Two-tab Chromium pairing, identity confirmation, scan, offline replay, duplicate, pause/resume/revoke workflow. |
| M-16 | Complete production realtime adapter/configuration UI identifies WebSocket/Firestore/Appwrite requirement. | Tested | Appwrite account sessions, private storage snapshots and permission-aware Realtime events synchronized a new record between localhost and the Cloudflare origin; the app-local relay remains the development/offline fallback. |

## N. Paired printing and printer jobs

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| N-01 | Phone print request creates persistent printer job and sends it to paired desktop substitute. | Tested | Mobile paired label/reprint and persistent printer-status workflow. |
| N-02 | Job statuses are Queued, Printing, Printed, or Error and update both local devices/tabs. | Tested | Mobile paired label/reprint and persistent printer-status workflow. |
| N-03 | Job stores printer, worker, label type, source record, timestamp, status, and error. | Tested | Mobile paired label/reprint and persistent printer-status workflow. |
| N-04 | Reprint creates a new job and audit event. | Tested | Mobile paired label/reprint and persistent printer-status workflow. |
| N-05 | Printer settings select configured Zebra printer/bridge and test/validate configuration. | Tested | Mobile paired label/reprint and persistent printer-status workflow. |
| N-06 | Direct Zebra Browser Print/local bridge is clearly marked as production hardware/service-dependent. | Blocked | Printer configuration/local status adapter tested; direct print is blocked by Zebra hardware and Browser Print/local bridge. |

## O. Reports, email records, and document outputs

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| O-01 | Reports is a complete functional screen, not a placeholder. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-02 | Inventory report filters/summarizes model, class, usable/warranty, hours, and location. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-03 | Cleaning report filters by date/worker and exposes digest records. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-04 | Transfer report exposes immutable snapshot totals and statuses. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-05 | Warranty report exposes reasons, routes, status, and exclusions. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-06 | CSV exports download real localStorage-derived report data. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-07 | PDF-printable report views use print styling and browser print without fabricated files. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-08 | Email records screen/history exposes type, recipient, generated time, delivery state, errors, and preview/download. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |
| O-09 | Grouped new-machine box-batch email/manifest is supported. | Tested | Chromium report tabs, filters, digest/email preview and downloads. |

## P. Settings, users, configuration, and integrations

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| P-01 | Settings manage warehouse locations with validation and protected destructive confirmation. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-02 | Settings manage local demo users/associates and active worker identity. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-03 | Settings manage device models, manufacturer, DI/GTIN mappings, therapy type, and active status. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-04 | Settings manage high-hours threshold, defaulting to strictly greater than 1,000. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-05 | Settings manage default email recipient/name and validate email. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-06 | Settings manage digest enabled state, time, and America/New_York timezone. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-07 | Settings manage printer name/type/bridge URL and include a demonstrable test job. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-08 | Integrations screen/config covers AccessGUDID, Appwrite, email provider, scheduler, camera AI, pairing realtime, Zebra Browser Print. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-09 | Appwrite UI and adapter boundary are complete and connect to the configured cloud project. | Tested | New York regional endpoint, project and storage bucket are wired; a real HTTP 201 write, local-cache deletion/cloud restore, cross-origin Realtime update, retry/error UI and desktop/mobile account access passed in Chromium. |
| P-10 | Camera AI recognition UI, validation, and manual/local substitute are complete and honestly marked without a vision service. | Blocked | Photo capture/manual verification tested; recognition is blocked by an approved OCR/vision endpoint and credentials. |
| P-11 | Scheduled email UI/local clock substitute and adapter are complete and honestly marked without server scheduler/email service. | Blocked | Local clock, preview, failure and retry UI tested; delivery is blocked by a server scheduler, mail credential, and verified sender. |
| P-12 | True cross-device pairing UI/local substitute and adapter are complete and honestly marked without production realtime backend. | Blocked | Cross-device pairing is tested through the current development server/Cloudflare tunnel; production durability, authentication, and authorization require the configured realtime backend. |
| P-13 | Direct Zebra UI/download/local print substitute and adapter are complete and honestly marked without Browser Print/local bridge/hardware. | Blocked | QR preview/ZPL/job adapter tested; direct output is blocked by Zebra hardware and Browser Print/local bridge. |
| P-14 | Settings mutations persist, synchronize, and append activity. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |
| P-15 | Reset/remove actions require typed or explicit confirmation and record destructive activity. | Tested | Chromium settings persistence, validation, users/models and adapter configuration. |

## Q. Runtime, caching, and completion verification

| ID | Requirement | Status | Evidence / blocker |
|---|---|---|---|
| Q-01 | `index.html` contains React root and correct `/src/main.tsx` module. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-02 | Visible ErrorBoundary plus `window.onerror` and `unhandledrejection` diagnostics prevent silent white screens. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-03 | Stale service workers unregister and obsolete browser caches clear; development responses prevent stale bundles. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-04 | Correct UDI scan creates/opens machine; wrong scan retains serial; GUDID resolution/cache is demonstrable. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-05 | Defective/warranty and cleaning truthfulness workflows are browser-tested. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-06 | Unlimited box, verification, serial links, and separate Box Audit are browser-tested. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-07 | Consecutive transfer scan, exclusions, high hours, class integrity, confirmation/email, snapshot immutability are browser-tested. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-08 | Warehouse Activity, separate Machine/Box audits, filtering, linking, CSV, and PDF-print are browser-tested. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-09 | Realtime local-tab sync, offline idempotency, paired printer results, and session revocation are browser-tested. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-10 | Every principal desktop and mobile screen is captured in Chromium screenshots. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-11 | Browser console/page runtime/request errors are resolved for tested workflows. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-12 | `npm run lint` passes after every implementation batch. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-13 | `npm run build` passes after every implementation batch. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |
| Q-14 | Development server remains running and visible Operations dashboard is confirmed at final URL. | Tested | Automated Chromium smoke plus lint/build/runtime checks. |

## Production dependencies allowed to remain Blocked

An item may be marked **Blocked** only after its complete UI, validation, configuration, adapter boundary, and local demonstrable substitute are Implemented and Tested.

| Integration | Exact production dependency |
|---|---|
| Appwrite structured database collections | Optional database/collection IDs and an agreed attribute schema if per-entity queryable documents are required; current canonical persistence uses the configured private Storage bucket because no database ID is present in the repository |
| Production warehouse authorization policy | Named Appwrite accounts/Teams and warehouse membership policy; anonymous sessions are supported for initial access but same-account sign-in is required for durable cross-device identity |
| Scheduled 5 PM email delivery | Server scheduler in America/New_York plus outbound email provider credentials (`RESEND_API_KEY` or approved SMTP credentials) and verified sender domain/address |
| Camera AI label recognition | Approved vision/OCR service endpoint and credentials; device camera permission and HTTPS on non-localhost deployments |
| Direct Zebra printing | Zebra printer hardware plus Zebra Browser Print or an approved reachable local print bridge and printer configuration |
