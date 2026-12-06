# Test report

Run: `node tests/run.js` (Node 20+, needs lib/xlsx.full.min.js from SheetJS 0.20.3). Date: 2026-12-06. The tests load the real app modules with a fake localStorage.

```
PASS 01 IBAN check (mod-97, KW length 30)
PASS 02 Amount in words (tafqeet)
PASS 03 Payroll calc (absence, insurance manual %, net)
PASS 04 Encryption round trip + wrong passphrase rejected
PASS 05 Locked on reload, unlock restores data
PASS 06 Legacy rawatib_v2 migration
PASS 07 Encrypted backup contains invoices and restores
PASS 08 Bank validation: bad IBAN, civil ID, duplicates, net<=0
PASS 09 NBK rules from the bank notice (56 chars, no special chars)
PASS 10 Only KIB has an official file; the other 9 are generic only
PASS 11 KIB export keeps the official template layout
PASS 12 Invoice register: notes need a real reference; sales report excludes quotes/cancelled/drafts and nets credit notes

12/12 passed
```

Also checked by hand in a real browser on https://rawatib-fawateer.vercel.app and https://mrahmed22296-gif.github.io/rawatib-fawateer/ with synthetic data: first-use encryption prompt, lock/unlock, migration, encrypted backup/restore, bank steps and exports, WPS check, no network requests carrying data (only fonts and SheetJS CDN loads).

Not tested: upload into any real bank portal (no access). KIB file layout matches the published template; acceptance by the bank is unverified.
