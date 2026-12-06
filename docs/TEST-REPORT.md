# Test report

Run: `node tests/run.js` (Node 20+, needs lib/xlsx.full.min.js from SheetJS 0.20.3). Updated 2026-12-06 after the storage gate fix. The tests load the real app modules with a fake localStorage.

```
PASS 01 IBAN check (mod-97, KW length 30)
PASS 02 Amount in words (tafqeet)
PASS 03 Payroll calc (absence, insurance manual %, net)
PASS 04 Encryption round trip + wrong passphrase rejected
PASS 05 Locked on reload, unlock restores data
PASS 06 Legacy v1 migration only with a key; plaintext keys removed after verified encrypted write; encrypted recovery copy kept
PASS 13 Skip branch persists nothing: employees, payroll, invoices, clients stay out of localStorage
PASS 14 With a key, invoice draft and clients are inside the ciphertext only
PASS 15 A failed verification keeps old plaintext untouched and drops the key
PASS 07 Encrypted backup contains invoices and restores
PASS 08 Bank validation: bad IBAN, civil ID, duplicates, net<=0
PASS 09 NBK rules from the bank notice (56 chars, no special chars)
PASS 10 Only KIB has an official file; the other 9 are generic only
PASS 11 KIB export keeps the official template layout
PASS 12 Invoice register: notes need a real reference; sales report excludes quotes/cancelled/drafts and nets credit notes

15/15 passed
```

Browser checks on https://rawatib-fawateer.vercel.app (synthetic data only, storage cleared after):
- Skip branch: nothing new is written to localStorage (no database key, no employees, payroll, invoice draft or clients). Old plaintext keys that already existed in the browser are not touched, because without a key the app cannot protect them.
- Passphrase branch: old v1 payroll, invoice draft and client keys were migrated into the encrypted store, ciphertext verified by reading it back, plaintext keys deleted, an encrypted recovery copy of the old payload kept and decrypted successfully. A search of every localStorage value found none of the test names, IBANs, civil ID or amounts.
- Reload shows the lock screen, a wrong passphrase is rejected, the right one restores all data, and the encrypted backup is opaque and restores.

Not tested: upload into any real bank portal. KIB layout matches the published template; bank acceptance is unverified.
