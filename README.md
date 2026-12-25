# Uniwave Go Freight — Freight Operations

Uniwave Go Freight is a back-office system for freight forwarding. It replaces the editable jobsheet as the primary record with a shipping note that carries shipment details, supporting documents, charges, and review decisions from intake to internal export.

[Explore the freight operations case study](https://billytran-portfolio.netlify.app/en/work/freight-operations)

![Uniwave Go Freight desktop screens showing mode-specific shipment intake for GALLERY-01-061 and the read-only VND financial summary](assets/readme/freight-ledger-showcase.webp)

_Authentic Uniwave Go Freight desktop interfaces displayed with 100% synthetic demonstration data (no real customers, shipments, or carrier rates)._

## A single record across several handoffs

Sales and operations enter shipment data while partners, routing details, and transport documents are still coming together. Accounting needs the same record to review charges, exchange rates, tax decisions, and invoice evidence. Administrators need to see what was checked, what changed, and which file was issued. The product supports those handoffs in one workspace while giving each role a view suited to its responsibilities.

## How the jobsheet moves through the system

### One shipping note, with fields for the mode of transport

Sea, air, and domestic shipments share commercial and operational information but need different transport fields. The shipping note uses a shared record with mode-specific validation. The server clears incompatible fields when a mode changes. Reusable partner and location records support intake, while party snapshots preserve the details recorded on the note. This lets a shipment move into review with one consistent record of its parties and transport data.

### Make handoffs and permissions part of the workflow

A note moves from draft and submission through accounting review, checking, approval, and locking. The server checks the user’s role, the record scope, and its current state before a transition or edit. Read queries and role-specific views also apply scope on the server. For example, sales can see a limited buying-rate and gross-profit view on notes they created, while accounting has a fuller review view. The same record can serve distinct roles without giving every role the same edit permissions or financial fields.

### Make a financial check apply to the data that was reviewed

Selling and buying charges retain original currency amounts and their VND equivalents. Charge-level exchange rates and shared decimal arithmetic keep conversion and rounding consistent. Accounting can record tax treatments and documented exceptions. When a note is marked checked, the server verifies tax completeness and confirms that the financial data still matches the revision shown to the reviewer. A change to the reviewed inputs requires a fresh review. Audit events record important transitions and decisions.

### Keep the issued document reproducible as a file

Internal documents need a predictable layout and a record of what was issued. Eligible notes are mapped to an export-specific view of shipment details, charges, and tax snapshots. ExcelJS fills a versioned XLSX template and React PDF renders a separate PDF layout from the same structured data. Export records track generation status and file metadata, and authorized downloads retrieve and verify the stored bytes. This lets a reviewer reopen the file that was generated for the note.

![Side-by-side zoomed bands of the synthetic Internal Shipping Note PDF export for GALLERY-01-061 showing shipment metadata, selling charges, tax summary, buying charges, and VND gross profit](assets/readme/freight-shipping-note-closeup.webp)

_Zoomed upper and lower bands of the generated Internal Shipping Note PDF for synthetic jobsheet `GALLERY-01-061` (fictional entities: Fableport Valve Works, Asterquay Industrial, Harbor Loom Agency)._

## Application and storage boundaries

The Next.js and TypeScript application contains the office interface and server-side feature modules. Better Auth supplies authenticated identities for the server authorization checks. Drizzle maps shipping notes, charges, review decisions, export history, and audit records to PostgreSQL tables. Supporting files and generated exports use a storage interface so the database can retain their associations and metadata separately from the file contents.

## Delivery and professional attribution

Uniwave Go Freight has been delivered to production. The [case study](https://billytran-portfolio.netlify.app/en/work/freight-operations) documents representative intake, accounting, and export workflows demonstrated with synthetic data in an isolated environment. The [source quality-gate run](https://github.com/BillNotAGamer/uniwave-go-freight/actions/runs/44921482632) passed for the [reviewed source revision](https://github.com/BillNotAGamer/uniwave-go-freight/commit/b6477baa6f125d797cbd6fdf99b306f55d7bf6f8).

Billy Tran led requirements, product design, and engineering using a human-directed, AI-assisted workflow. The bundled Noto Sans fonts retain their [SIL Open Font License](assets/fonts/noto-sans/OFL-1.1-LICENSE.txt).

[Explore the freight operations case study](https://billytran-portfolio.netlify.app/en/work/freight-operations)

See the [development guide](DEVELOPMENT.md) for local setup and repository checks.
