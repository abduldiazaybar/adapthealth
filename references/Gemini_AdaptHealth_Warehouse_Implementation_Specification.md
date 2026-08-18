# Gemini Implementation Specification: AdaptHealth Warehouse Operations

Paste this specification into **Gemini 3.1 Pro Preview**. Continue developing the existing AdaptHealth Warehouse Operations application. Inspect the current code first and preserve all working features. Implement the requirements below as functional, persistent mobile and desktop workflows—not static mockups, placeholder buttons, or temporary arrays.

Do not stop after describing a plan. Make the changes in the application. Use the existing backend and authentication system. If the application currently has no backend, use Firebase Authentication, Firestore, Cloud Functions and scheduled functions. Do not introduce a second database if one already exists.

## 1. Mandatory visual correction

The present gray dashboard background is wrong.

The application must use a minimalist, all-white, rectangular enterprise design:

- Set the browser page, application shell, sidebar, top bar and principal content area to pure white: `#FFFFFF`.
- Do not place the interface upon a gray canvas.
- Do not use a pale-gray page background behind white cards.
- Do not use gradients, glass effects, floating cards or heavy shadows.
- Use rectangular sections separated by thin `#E5E7EB` borders.
- Use no shadow, or only an almost imperceptible one where technically necessary.
- Keep border radius between `0px` and `4px`.
- Use Inter or a close system sans-serif.
- Primary text: deep navy or near-black.
- Primary action color: `#0284C7`.
- Success: restrained green.
- High-hours warning: amber.
- Warranty exclusion and invalid scan: restrained red.
- Do not place ordinary icons inside multicolored circles.
- Use simple line icons.
- Tables and lists should sit directly upon the white page.
- Selected navigation may use a pale-blue rectangular background.
- Warnings may use pale amber or pale red, but these colors must never become the general page background.
- Desktop content should use the available screen width efficiently.
- Mobile screens must be white and edge-to-edge, using lines rather than excessive cards.

Apply this globally:

```css
html,
body,
#root,
.app-shell,
.app-main,
.page-content {
  background: #ffffff !important;
}

.panel,
.card,
.table-container {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 2px;
  box-shadow: none;
}
```

Do not redesign the established AdaptHealth navigation, typography or blue accent. Merely correct the gray background and excessive card styling.

## 2. One responsive application

The desktop and mobile interfaces must use the same backend and canonical records.

Desktop navigation:

- Operations
- Scan & Intake
- Boxes
- Transfers
- Warranty RMA
- Activity
- Reports
- Settings

Mobile navigation:

- Home
- Scan
- Boxes
- Activity

The mobile interface is primary for barcode scanning while walking through the warehouse. Desktop is primary for reviewing tables, manifests, reports and audit history.

## 3. Core records

Create persistent records for:

- Machines
- Boxes
- Box membership events
- Cleaning records
- Warranty records
- Transfers
- Immutable transfer snapshots
- Warehouse activity events
- Machine audit events
- Box audit events
- Printer jobs
- Email records
- Daily cleaning reports
- Phone/computer pairing sessions
- Users, warehouses and locations

Never use an email as the sole record. The database is authoritative; emails and attachments are stored outputs.

### Machine record

Each machine must support:

```text
Serial number
Device identifier / GTIN
REF or catalog number
Lot number
Manufacturer
Exact model
Therapy type
DN device number
Run hours
Inventory class: New or Refurbished
Condition: Working or Not Working
Operational route
Warranty type and reason
Current warehouse/location
Current box
Identification source
Created/updated timestamps
```

Identification source must be one of:

- FDA UDI
- Stored Record
- Manual

The DN is a separate device-number field. It may be entered or scanned according to existing warehouse practice. Require it before a machine enters a confirmed transfer.

All machines belong in the database, including machines that do not work.

## 4. Machine barcode scanning

The correct barcode is the right-hand GS1 DataMatrix containing at least:

- `(01)` Device Identifier
- `(21)` Serial Number
- optionally `(10)` Lot Number

Support:

- Parenthesized GS1 text
- FNC1/group-separator output
- Scanner prefix such as `]d2`

Example:

```text
(01)00619498395170(10)1855579(21)23251105870
```

Parse as:

```json
{
  "deviceIdentifier": "00619498395170",
  "lotNumber": "1855579",
  "serialNumber": "23251105870"
}
```

Resolve the device identifier through AccessGUDID:

```http
GET https://accessgudid.nlm.nih.gov/api/v2/devices/lookup.json?di=00619498395170
```

If browser CORS prevents the request, perform it through a secure server-side endpoint. No AccessGUDID API key is required.

Normalize the FDA description into the application’s exact model name, but preserve the original FDA response. Cache successful Device-Identifier-to-Model associations.

Do not ask AI to guess a precise model from a serial number.

### Wrong barcode behavior

The left barcode may contain a serial but no Device Identifier.

If a scan lacks GS1 `(01)`:

1. Reject it for model identification.
2. Retain any valid serial that can be extracted.
3. Display:

```text
Wrong barcode scanned

This code does not contain a Device ID.
Scan the right DataMatrix containing Device ID and Serial.

Serial 23251105870 retained.
```

4. Offer `Try Again` and `Enter Manually`.
5. Never present an estimated model as confirmed.

If a serial-only scan matches an existing machine, open its stored record. If it is unknown, retain the serial and request the correct DataMatrix or manual model selection.

Prevent duplicate machine records and conflicting serial/model associations.

## 5. Machine intake

After identification, show:

```text
Exact model
Serial
DN
Device Identifier
Hours
Identification source
New or Refurbished
Working or Not Working
```

A machine marked `Not Working` must still be saved permanently.

Manufacturer-warranty reasons include:

- Will not power on
- Cigarette smell
- Manufacturer repair required
- Other documented defect

Machines routed to Manufacturer Warranty remain searchable, retain full audit history and are excluded from usable transfer inventory.

Support both warranty categories:

- Manufacturer Repair/RMA
- Patient Warranty Replacement

Keep their records and workflows distinct.

## 6. Rapid cleaning

Reduce the number of touches.

Preselect department-default cleaning items:

- Filters replaced
- Tubing processed
- Carry case cleaned
- Power supply checked
- Data and Info deleted

The worker should ordinarily review and press one `Confirm Cleaning` button.

Also provide one optional `Cleaning Notes` field:

```text
Add condition, odor, missing parts, or other notes
```

Do not record an impossible task falsely. For example, if a machine will not power on, `Data and Info deleted` must become an amber exception:

```text
Unable to verify deletion — machine will not power on
```

Cleaning confirmation creates an immutable event containing:

- Worker
- Timestamp
- Machine
- All checklist values
- Exceptions
- Notes
- Source device
- Previous and resulting status

## 7. Daily cleaning email

Create one daily cleaning digest at 5:00 PM America/New_York.

Recipient:

```text
Freddy Cassinelli
freddy.cassinelli@adapthealth.com
```

Send only when cleaning records exist for that day. Include:

- Worker
- Serial
- Model
- DN
- Hours
- Cleaning completion
- Exceptions
- Notes
- Warranty routing

Store:

- Generated email body
- Recipient
- Sent timestamp
- Delivery status
- Error information
- PDF/CSV copies where generated

Provide a manual preview and resend option. Do not send a separate email after every cleaning unless specifically selected later.

## 8. New versus Refurbished inventory

`New` and `Refurbished` are distinct classifications.

Never mix New and Refurbished machines within the same transfer batch.

New-machine intake differs from refurbishment:

- Record the box.
- Record all serials, models and DNs.
- Do not require the refurbishment cleaning checklist unless the machine is actually processed as refurbished.
- Allow grouped box-batch email and transfer manifests.

## 9. Dashboard inventory by model

Add an `Inventory by Model` section to both desktop and mobile Operations dashboards.

For every model, display separate counts:

```text
Model                     New    Refurbished
AirSense 11 AutoSet        24        38
AirSense 10 AutoSet         8        21
AirCurve 10 VAuto           6        14
AirCurve 11 ASV             4        11
AirSense 11 CPAP           10         9
```

Provide filters:

- All
- New
- Refurbished
- Warehouse/location
- Ready to Transfer
- Manufacturer Warranty

Clicking a model opens:

- New count
- Refurbished count
- Location breakdown
- Ready-to-transfer count
- High-hours count
- Recent serials

High-hours machines remain usable.

## 10. High run hours

A run-hours value strictly greater than `1,000` is High Hours.

High Hours:

- Remains usable
- Counts toward a requested transfer quantity
- Is highlighted in amber
- Does not automatically route to warranty
- Does not use red
- Does not become “obsolete” automatically

## 11. Box records

There is no standard number of machines per box.

Remove all:

- `4/5`
- Capacity limits
- Fullness bars
- Five-segment indicators
- “Box full” assumptions
- Automatic closure based upon count

A box displays only:

```text
BX-615582
Bronx Warehouse
4 devices currently recorded
```

The device count is derived from current box-membership records.

Display:

- Serial number
- Device type
- Hours

Highlight hours over 1,000 in amber.

Every serial is clickable and opens its Machine Record.

Add an explicit verification control:

```text
☐ I verified the physical box contents
```

Store:

- Who verified
- Timestamp
- Source device
- Recorded serials at verification
- Any discrepancy notes

Display:

```text
Device count reflects system records, not a standard box size.
```

A transfer cannot use a box until the worker has physically verified its contents for that transfer session.

Box actions:

- Add Device
- Remove Device
- Generate Box Label
- View Box Audit
- Add to Transfer

## 12. Box QR labels

Preserve the supplied physical label design exactly:

- White monochrome 4×6 label
- `WAREHOUSE` and `BOX` at upper left
- Outlined cube inside a square at upper right
- Horizontal rule
- Large central QR
- Box ID beneath it
- Existing small UPS legal footer

Do not add:

- AdaptHealth branding
- Device count
- Capacity
- Dates
- Colored elements
- Model names

The QR should encode the stable box ID, for example:

```text
BX-615582
```

The application retrieves live box contents after scanning; box membership is not encoded inside the QR.

Support:

- Zebra ZPL generation
- PDF preview
- Direct Zebra printing through the configured local print service or Zebra Browser Print
- Emailing the PDF and ZPL
- Stored printer-job status and audit event

## 13. Facility transfer workflow

Destinations include:

- Plainview
- Ronkonkoma
- Other authorized locations

The requested number means usable machines.

For example:

```text
Destination: Plainview
Requested usable machines: 50
Type: Refurbished
Recipient: Freddy Cassinelli
```

Mobile workflow:

1. Create a Draft transfer.
2. Select destination.
3. Select New or Refurbished.
4. Enter requested usable quantity.
5. Begin scanning box QR codes.
6. Scan one box and then immediately prepare for the next.
7. Load the box’s present recorded machines.
8. Require physical-content verification.
9. Add verified contents to the draft manifest.
10. Update total boxes, physical machines and usable machines.
11. Continue until 50 usable machines are reached.
12. Review the entire manifest.
13. Require final confirmation.
14. Only then send the email and create the immutable transfer.

Reject or flag:

- Duplicate box in the same transfer
- Box already assigned to another active transfer
- New box in a Refurbished transfer
- Refurbished box in a New transfer
- Missing DN
- Unknown serial
- Unverified physical contents
- Machine currently routed to warranty

If a box contains a Manufacturer Warranty machine, warn the worker and require that machine to be physically removed and the box reverified before confirming the transfer.

High-hours machines are amber but allowed.

## 14. Final transfer confirmation

Email must never send merely because the target count was reached.

Display a final screen containing:

- Transfer ID
- Destination
- Type
- Box count
- Usable-machine count
- High-hours count
- Warranty exclusions
- Recipient
- Complete grouped manifest

Require confirmation of:

- All boxes reviewed
- Physical contents verified
- Warranty units excluded
- Destination verified

Primary button:

```text
Confirm & Send Email
```

Recipient:

```text
Freddy Cassinelli
freddy.cassinelli@adapthealth.com
```

Before confirmation, the transfer remains Draft.

After confirmation:

1. Freeze an immutable snapshot of every box and machine.
2. Set transfer status to `Sent`.
3. Set included machines and boxes to `In Transit — Plainview` or the selected destination.
4. Create machine, box, transfer and warehouse activity events.
5. Generate PDF and CSV manifests.
6. Email Freddy.
7. Store an `.eml` or equivalent email copy.
8. Store delivery result.
9. Notify the phone and computer.
10. Do not mark the destination as the current physical location until receipt is confirmed.

When receipt is confirmed, change status to `Received` and update physical location to the destination.

## 15. Transfer manifest format

Use a clear grouped format:

```text
Subject: Plainview Transfer — 50 Machines — TR-2026-0812-04

Destination: Plainview
Type: Refurbished
Boxes: 10
Usable machines: 50
High-hours machines: 3

BOX BX-615582 — 5 UNITS

Serial: 23251105870
Device: AirSense 11 AutoSet
DN: 643
Hours: 412

Serial: 23254790116
Device: AirCurve 10 VAuto
DN: 712
Hours: 1,284 — HIGH HOURS

BOX BX-615579 — 6 UNITS
...
```

Box unit totals are derived from the confirmed snapshot. They are not box-capacity values.

## 16. Permanent transfer ledger

Create one shared Transfer Ledger for mobile and desktop.

Statuses:

- Draft
- Sent
- Awaiting Receipt
- Received
- Amended

Search and filter by:

- Transfer ID
- Box ID
- Serial
- Model
- DN
- Destination
- Date
- Sender
- Type
- Status

A confirmed transfer must preserve an immutable snapshot of:

- Destination
- Type
- Requested quantity
- Included boxes
- Every included serial
- Model
- DN
- Hours at transfer time
- High-hours flag
- Sender
- Recipient
- Confirmation time
- Email state
- Generated files

Later changes to a box must never change an older transfer manifest.

Corrections use `Create Amendment`. Do not overwrite confirmed transfers.

Store:

- Manifest PDF
- Manifest CSV
- Email copy
- Delivery status
- Amendments
- Receipt confirmation

Every box and machine links bidirectionally to the transfer record.

## 17. Machine Record and Machine Audit Trail

Clicking a serial from a box opens the individual Machine Record.

The first view should remain concise:

- Model
- Serial
- DN
- Device Identifier
- Identification source
- New or Refurbished
- Usable or Warranty
- Current location
- Current box
- Hours
- Condition
- Latest cleaning
- Cleaning notes
- Related transfer and box records
- Documents and labels

Machine-specific history is called `Audit Trail`, not Warehouse Activity.

The Machine Audit Trail includes:

- Scan
- UDI identification
- Manual correction
- Intake
- Cleaning checklist
- Cleaning notes
- Label printing
- Added to box
- Removed from box
- Transfer sent
- Transfer received
- Warranty routing
- Status changes
- Amendments

All events are append-only.

## 18. Box Audit

Each Box Record has a separate Box Audit containing:

- Box creation
- Label generation and printing
- Physical verification
- Devices added
- Devices removed
- Transfer inclusion
- Transfer sent
- Transfer received
- Location changes
- Amendments

Do not confuse Box Audit with the warehouse-wide Activity page.

## 19. Warehouse-wide Activity

The principal `Activity` tab is a chronological ledger for the entire warehouse, not one machine.

Include events from all workers and systems:

- Machine scans
- Identification
- Cleaning
- Notes
- Box creation
- Box verification
- Device add/remove
- Label printing
- Transfers
- Email delivery
- Receipts
- Warranty routing
- Pairing sessions
- Corrections and amendments

Search and filter by:

- Event type
- Worker
- Date
- Serial
- Model
- DN
- Box
- Transfer
- Destination
- Location
- Source device

Each event stores:

```text
Event ID
Exact timestamp
Worker or system
Event type
Source device
Related machine
Related box
Related transfer
Previous value
New value
Notes
Attachments
Sync status
```

Each activity row links into the related Machine Record, Box Record, Transfer Record or Warranty Record.

Provide CSV and PDF export.

Warehouse Activity is immutable. Corrections are appended as new events.

## 20. Pair the phone with the desktop

Implement `Connect Mobile Scanner`.

The phone behaves like a wireless Zebra scanner inside this application. Do not emulate a global USB keyboard.

Desktop:

1. User opens `Connect Mobile Scanner`.
2. Server creates a random, single-use pairing token.
3. Display a QR code.
4. Also display a six-digit fallback code.
5. Code expires after two minutes.
6. Display warehouse, station, browser and signed-in user.

Phone:

1. Open `Scan → Pair with Computer`.
2. Scan the desktop pairing QR or enter the six-digit code.
3. Display the computer identity before confirming.
4. Join the same authenticated live session.

The pairing QR contains only a temporary token/session URL. It must not contain passwords, permanent credentials or warehouse records.

Require:

- Same authenticated account or explicitly authorized warehouse account
- Warehouse-access validation
- One active desktop pairing per phone by default
- Either device can end or revoke the session
- Pairing and disconnection audit events

Use WebSocket, Firestore real-time listeners or the existing equivalent.

Both devices must receive the same canonical server state:

- Scan results
- Open machine/box
- Transfer totals
- Warnings
- Cleaning state
- Confirmation state
- Printer result
- Email result

Phone scanner modes:

- Machine
- Box
- Transfer

Desktop live session displays:

- Connected phone
- Worker
- Station
- Scan feed
- Selected record
- Accepted, pending, duplicate and rejected scans
- High-hours warning
- Pause Scans
- End Session

During a brief connection loss:

- Queue phone scans locally.
- Mark them visibly as `Pending`.
- Resend after reconnection.
- Give every scan an idempotency key.
- Never create duplicate records silently.

Final transfers, deletion, warranty routing and similar consequential actions still require explicit confirmation.

## 21. Printing through the paired computer

When the phone requests a print:

1. Create a server printer job.
2. Send it to the paired desktop session.
3. Desktop sends the ZPL to the configured Zebra printer.
4. Return `Queued`, `Printing`, `Printed` or `Error` to both devices.
5. Store the printer, worker, label type, source record and timestamp.
6. Permit reprint with a new audit event.

Do not pretend the browser can print directly without a configured local Zebra print bridge. Use the existing print service, Zebra Browser Print or another approved local print agent.

## 22. Data integrity rules

- No duplicate serial records.
- No machine may belong to two active boxes simultaneously.
- No box may belong to two active transfers simultaneously.
- Confirmed transfers are immutable.
- Current state is derived from the latest valid event.
- Corrections append events.
- High hours does not mean unusable.
- Manufacturer Warranty means excluded from ordinary usable inventory.
- Box count never implies capacity.
- Email is not the database.
- Never store patient information.
- Never place email or API credentials in client code.
- Validate every scan and mutation server-side.
- Record worker, timestamp and source device for every operational action.

## 23. Completion requirements

Do not leave nonfunctional controls.

Before considering the work complete, verify:

1. A correct UDI scan creates or opens a machine.
2. A wrong/left barcode is rejected without losing an extracted serial.
3. AccessGUDID identifies a model and caches the result.
4. A defective machine is stored and routed to warranty.
5. Cleaning defaults require only one normal confirmation.
6. Cleaning exceptions are truthful.
7. A box accepts any number of machines.
8. Physical box verification is stored.
9. Every box serial opens its Machine Record.
10. Transfer scanning accepts consecutive boxes.
11. Warranty machines are excluded.
12. High-hours machines remain usable and amber.
13. New and Refurbished batches cannot mix.
14. Transfer email requires final confirmation.
15. Freddy receives the stored manifest email.
16. Transfer history remains unchanged after later box edits.
17. Warehouse Activity shows events from the whole warehouse.
18. Machine Audit and Box Audit remain separate.
19. Phone and computer update one another in real time.
20. Duplicate queued scans do not create duplicate records.
21. Zebra print results return to both devices.
22. All principal screens use the all-white rectangular design.

Use realistic development seed data only when necessary for testing. Do not expose seed data as genuine production records. Preserve the existing application and implement these requirements incrementally without removing already working modules.
