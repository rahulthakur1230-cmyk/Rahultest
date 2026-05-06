# AurumBill Jewellery Billing Software

AurumBill is a browser-based jewellery billing starter app for small retail counters. It helps staff prepare itemised invoices for gold, silver, diamond, and stone jewellery without installing a backend service.

## Features

- Customer and invoice details with an auto-generated invoice number.
- Editable gold rate and GST percentage for each bill.
- Ornament line items with purity, weight, wastage, making charge, and stone/diamond charge fields.
- Live totals for metal value, making and stone charges, taxable amount, GST, grand total, advance paid, and balance due.
- Local browser ledger of recent invoices.
- Print-friendly bill summary.

## Getting started

Open `index.html` in a modern web browser, or serve the folder with any static file server.

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

```text
index.html      # Application shell and billing form
styles.css      # Responsive jewellery-themed user interface
src/app.js      # Billing calculations, rendering, local storage, and print actions
```
