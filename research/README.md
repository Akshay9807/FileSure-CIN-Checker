# CIN and LLPIN validation: rules and research method

Research dated 30 December 2026.

## Final validation rules

Every non-empty line gets exactly one result. Any error makes it Invalid; otherwise any warning makes it Valid Format with Warnings.

| Result | Meaning |
| --- | --- |
| Valid Format | Matches the pattern, with no warnings |
| Valid Format with Warnings | Matches the pattern, but at least one part is unknown or unusual |
| Invalid | Breaks the pattern or has an impossible year |

None of the three results proves that an entity exists or is active.

### Cleaning before validation

1. Remove whitespace and invisible characters at both ends, and change a to z to uppercase.
2. Skip empty lines, but keep the original line numbers.

Nothing else is changed. If removing spaces or fixing hyphens would produce a matching number, the result stays Invalid and shows that number as a suggested correction. The app never applies it.

### Step 1: classify by length

Count the characters, ignoring spaces, invisible characters, dashes, slashes, underscores and full stops. This gives an inferred type, which only chooses which rules to run. The type is confirmed when the full character pattern matches in Step 2. Confirmed refers to the format, not to whether the entity exists.

| Cleaned line | Treated as |
| --- | --- |
| Two or more complete CINs or LLPINs | Several identifiers, not split |
| F and 5 digits | Foreign company number, not supported |
| 18–24 characters, with letters and digits | CIN |
| 6–8 characters, with letters and digits | LLPIN |
| Anything else | Not recognised as a CIN or LLPIN |

### Step 2: check the cleaned line exactly

- Check the cleaned line as it stands, including any inner spaces or hyphens.
- If the line has list numbering such as `1.` at the start, quotation marks at either end, or commas at the end, name each one, then check the rest with the same rules. The line stays Invalid. If nothing else is wrong, suggest the number without them.
- If only separators are wrong, show that problem and a formatting suggestion, labelled as not checked against company records. Separators are spaces, invisible characters, dashes, slashes, underscores and full stops.
- If the length without separators is wrong, show only the length error, because later positions have shifted.
- If the length is right, record every wrong position. With more than three, the app shows a one-line summary first, with the full list one click away.
- Show the expected pattern beside every error.

### CIN pattern

| Position | Part | Required characters |
| --- | --- | --- |
| 1 | Listing status | L or U |
| 2–6 | Industry code | 5 digits |
| 7–8 | State or registrar code | 2 letters |
| 9–12 | Incorporation year | 4 digits |
| 13–15 | Company type | 3 letters |
| 16–21 | Registration number | 6 digits |

### Errors: Invalid

- A CIN is not exactly 21 characters.
- Position 1 is not L or U.
- A letter stands where a digit belongs, or the reverse.
- A CIN contains a space, hyphen or other symbol.
- The year is 0000. The calendar has no year 0, and no record using it was found.
- The year is later than the current year in India, except 9999.
- An LLPIN is not exactly three letters, a hyphen and four digits. AAB2602 is Invalid, with the formatting suggestion AAB-2602.
- The line is not recognised as a CIN or LLPIN.
- The line has more than one complete identifier. This is checked before the length, because three LLPINs together have 21 characters, like a CIN.

### Warnings: Valid Format with Warnings

- The state code is not in the reference list.
- The company type code is not in the reference list.
- The year is 9999, a placeholder seen in a mirrored registry record. Show the year as “Unknown (placeholder)”.
- The year is 0001 to 0999. This is probably a typo or placeholder, but no source rules it out.
- The industry code is 00000 or 99999.
- The registration number is 000000.
- Position 1 is L, but the type is PTC, OPC, FTC, GAT, ULT or NPL.

**There is no minimum incorporation year.** The oldest CIN year found was 1863, but no source sets an official minimum. Years written without a leading zero therefore cause neither an error nor a warning, however old.

### Duplicate notice

A repeated line keeps its own result and gets a separate notice, such as “Duplicate of line 3”. Compare the full cleaned text, never the registration number alone. AAB2602 and AAB-2602 are therefore not duplicates.

### LLPIN output

An LLPIN shows entity type LLP. State, incorporation year and industry show “Not encoded in LLPIN”. Listing status and company type show “Not applicable”.

## Reference mappings

The reference lists hold 47 state or registrar codes and 12 company type codes. Every code was seen in at least one published company record.

### State and registrar codes

Counts are distinct CINs in the GLEIF sample. They show that a code is real, not how common it is nationally.

| Code | State or territory | CINs in sample |
| --- | --- | --- |
| AN | Andaman and Nicobar Islands | 27 |
| AP | Andhra Pradesh | 1,106 |
| AR | Arunachal Pradesh | 38 |
| AS | Assam | 820 |
| BR | Bihar | 1,113 |
| CH | Chandigarh | 761 |
| CT | Chhattisgarh | 1,125 |
| DC | Delhi (Delhi-II registrar, 2026) | 0, [seen here](https://olaw.in/company-incorporation/mr-wala-private-limited-u47594dc2026ptc472736) |
| DD | Daman and Diu | 70 |
| DL | Delhi | 1,381 |
| DN | Dadra and Nagar Haveli | 99 |
| GA | Goa | 438 |
| GJ | Gujarat | 1,184 |
| HP | Himachal Pradesh | 443 |
| HR | Haryana | 1,151 |
| JH | Jharkhand | 928 |
| JK | Jammu and Kashmir | 445 |
| KA | Karnataka | 1,176 |
| KL | Kerala | 1,144 |
| LD | Lakshadweep | 0, [seen here](https://www.zaubacorp.com/LAKSHADWEEP-TOURISM-DEVELOPMENT-CORPORATION-LIMITED-U92490LD2018GOI024313) |
| LH | Ladakh | 3 |
| ME | Maharashtra (Nagpur registrar, 2026) | 2 |
| MH | Maharashtra | 980 |
| ML | Meghalaya | 76 |
| MN | Manipur | 57 |
| MP | Madhya Pradesh | 1,155 |
| MR | Maharashtra (Mumbai-II registrar, 2026) | 6 |
| MZ | Mizoram | 5 |
| NL | Nagaland | 22 |
| OD | Odisha (newer code) | 85 |
| OR | Odisha (older code) | 1,084 |
| PB | Punjab | 1,181 |
| PN | Maharashtra (Pune registrar) | 373 |
| PY | Puducherry | 115 |
| RJ | Rajasthan | 1,180 |
| SK | Sikkim | 0, [seen here](https://www.tofler.in/trip-of-lifetime-traveltrek-private-limited/company/U63030SK2016PTC013231) |
| TG | Telangana (older code) | 1,176 |
| TN | Tamil Nadu | 802 |
| TR | Tripura | 33 |
| TS | Telangana (newer code) | 129 |
| TZ | Tamil Nadu (Coimbatore registrar) | 430 |
| UP | Uttar Pradesh | 1,186 |
| UR | Uttarakhand (older code) | 614 |
| UT | Uttarakhand (newer code) | 137 |
| UW | Uttar Pradesh (UP-II registrar, 2026) | 1 |
| WB | West Bengal | 1,391 |
| WR | West Bengal (Kolkata-II registrar, 2026) | 6 |

Registrar names and the older/newer labels come from a [secondary list](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html). Some websites also list CG and LA, but no CIN using CG, LA or UK was found, so they stay unmapped and cause a warning.

### Company type codes

| Code | Meaning | CINs in sample | Basis for meaning |
| --- | --- | --- | --- |
| PTC | Private company | 22,273 | Official manual |
| PLC | Public company | 2,609 | Official manual |
| FTC | Private foreign company incorporated in India | 220 | Official manual |
| NPL | Not-for-profit (Section 25, now Section 8) | 219 | Official manual |
| SGC | State government company | 201 | Official manual |
| GOI | Central government company | 82 | Official manual |
| OPC | One person company | 71 | Secondary sources |
| FLC | Public foreign company incorporated in India | 2 | Official manual; many websites say “financial lease company” |
| ULT | Private, unlimited liability | 1 | Official manual |
| ULL | Public, unlimited liability | 0, [examples](https://taxguru.in/company-law/types-company-registrations-india.html) | Official manual |
| GAP | Guarantee and association, public | 0, [examples](https://taxguru.in/company-law/types-company-registrations-india.html) | Official manual |
| GAT | Guarantee and association, private | 0, [examples](https://taxguru.in/company-law/types-company-registrations-india.html) | Official manual |

The official manual is the [statistics ministry’s survey instructions](https://www.mospi.gov.in/sites/default/files/publication_reports/instruction_for_filling_part-I-II_ASI_Schd16-17.pdf), pages 2–3.

## GLEIF sampling method

The sample was collected on 30 December 2026 from the public GLEIF API, using the data release published the same day. GLEIF runs the global register of Legal Entity Identifiers (LEIs). No login or key was needed.

### API endpoints

| Purpose | Request |
| --- | --- |
| Company records | `GET https://api.gleif.org/api/v1/lei-records` |
| Confirm the register | `GET https://api.gleif.org/api/v1/registration-authorities/RA000394` |

RA000394 is India’s Companies Register, run by the Ministry of Corporate Affairs. Each sampling request used these parameters:

| Parameter | Value |
| --- | --- |
| `filter[entity.registeredAt]` | `RA000394` |
| `filter[fulltext]` | `IN-` plus a two-letter region term, such as `IN-MZ` |
| `page[size]` | `200` |
| `page[number]` | `1` to `6` |

### Sampling steps

1. Search 42 region terms: AN, AP, AR, AS, BR, CH, CT, CG, DD, DN, DH, DL, GA, GJ, HP, HR, JH, JK, KA, KL, LA, LD, MH, ML, MN, MP, MZ, NL, OD, OR, PB, PY, RJ, SK, TG, TS, TN, TR, UK, UP, UT and WB.
2. Take up to six pages, or 1,200 records, per term.
3. Space requests at least 1.05 seconds apart. The run used 152 requests: 42 first pages and 110 more.
4. Save the registered number, name, address region, creation date, status and LEI.

Full-text search was used because the API rejected a direct filter on address region. It can match other text in a record, so the term is not proof of the registered state. No records were removed on that basis. In 1,927 of the 27,978 saved rows, the address region was missing or differed from the search term.

### Record counts

| Stage | Count |
| --- | --- |
| Indian records under RA000394 available that day | 199,866 |
| Rows downloaded | 27,978 |
| Repeated LEIs removed | 197 |
| Unique LEI records | 27,781 |
| Records with a CIN | 25,681 |
| Distinct CINs | 25,678 |
| Records with an LLPIN | 2,092 |
| Distinct LLPINs | 2,091 |
| Records with a foreign company number | 8 |

### Deduplication

1. **By LEI:** keep one row per LEI, because one record can match several region terms. No repeated LEI had conflicting registered numbers. One LLPIN, ABB-7903, also appeared under two LEIs, so 2,092 LLPIN records hold 2,091 distinct LLPINs.
2. **By CIN:** keep one row per full CIN. Three CINs appeared under two LEIs each: U85110KA1989PLC009687, U93000MN1998PTC005548 and U25199HR1984PTC079020.
3. **Never by registration number**, because different companies share them.

### Repeat the research

The scripts need only Python 3. The scripts, summary and this method go in the repository’s `research` folder. The bulk records stay outside the repository, and `gleif_fetch.py` can download a new set. The application does not read any of these files.

| File | Contents | In the repository |
| --- | --- | --- |
| `README.md` | Method, sources, counts and limitations | Yes |
| `gleif_fetch.py` | Downloads a new sample | Yes |
| `gleif_analyse.py` | Removes duplicates and counts codes | Yes |
| `classification_check.py` | Tests the classification on damaged numbers | Yes |
| `registry_check.mjs` | Runs the validators on saved records | Yes |
| `summary_2026-12-30.json` | All counts | Yes |
| `gleif_raw_2026-12-30.jsonl` | The 27,978 saved rows | No |
| `cins_2026-12-30.csv` | The 25,678 distinct CINs | No |
| `gleif_fresh_2026-12-30.jsonl` | 9,972 records not used to write the rules | No |

```
python3 gleif_fetch.py new_sample.jsonl
python3 gleif_analyse.py new_sample.jsonl summary.json cins.csv
```

To reproduce these exact counts, run the second command on the saved raw file. A new download will differ as GLEIF updates its records. A same-day repeat of the Mizoram search returned the same 35 records.

## Findings from the sample

Every registered number in the sample fitted the CIN pattern, the LLPIN pattern or the foreign company format. These findings use distinct CINs.

| Finding | Count | Effect on the rules |
| --- | --- | --- |
| State codes seen | 44 | Unknown codes warn, because three more were found elsewhere |
| Type codes seen | 9 | Unknown codes warn, because three more were found elsewhere |
| Industry code 00000 | 21 | Warning, not an error |
| Industry code 99999 | 52 | Warning, not an error |
| Other industry codes starting 00 | 108 | No check against an industry code list |
| Registration numbers shared by different CINs | 2,431 | Compare full CINs only |
| Of those, shared within one state code | 29 | Same |
| Registration number 000000 | 0 | Warning if it appears |
| Listed companies: PLC, GOI, SGC | 632, 25, 1 | No warning for these types |

CIN years in the sample run from 1889 to 2026. The older 1863 example came from a [separate company page](https://www.infyner.com/company/bbtcl/L99999MH1863PLC000002), not from GLEIF.

All LLPINs in the sample use three letters, a hyphen and four digits.

### Classification check

The length rule was tested by damaging real numbers from the sample at random, 20,000 per case. Each edit removes, adds or replaces one character.

| Input | Classified correctly | Not recognised | Wrong type |
| --- | --- | --- | --- |
| CIN, 1 to 3 edits | 100% | 0% | 0% |
| CIN, 5 edits | 95.0% | 5.0% | 0% |
| LLPIN, 1 edit | 100% | 0% | 0% |
| LLPIN, 2 edits | 78.0% | 22.0% | 0% |
| CIN cut to 6–17 characters | 0% | 74.9% | 25.1% |

The main weak case is a CIN cut to 6–8 characters, which is read as an LLPIN. A 20-character LEI is also read as a CIN of the wrong length. Both are still Invalid, and the expected pattern beside the error shows what was assumed.

## Limitations

### Of the sample

- **Not random:** it takes the first results per region term, so its percentages do not describe all Indian companies.
- **Only entities with an LEI:** companies without one are missing, and rare or defunct cases may be under-represented.
- **Not the MCA database:** GLEIF republishes registration details, which can be out of date or contain errors.
- **Not complete:** a code that does not appear may still be genuine.

### Of the validation

- A valid format does not prove that an entity exists, is active or has not been struck off.
- No check digit was found in any source, so some typos will pass.
- A CIN can change. [One 2026 filing](https://nsearchives.nseindia.com/corporate/DTL_12092026183141_SE_intimation_Change_in_CIN_12092026.pdf) shows U becoming L after listing, so an old CIN can still decode cleanly.
- The state code may not match the current address. U55101WB2018PTC228170 has a Sikkim address.

### What is inferred, not official

- **Letters or digits at each position:** MCA states the CIN’s positions and lengths, and L/U for position 1. It otherwise says only “alphanumeric”. The real CINs support the rest.
- **The LLPIN pattern:** the official source found gives seven letters and digits, not their order.
- **Warning rules:** these are design choices, not MCA rules. So is requiring the LLPIN hyphen, which one secondary source calls a display convention.

## Sources

All sources were checked on 30 December 2026. Some web pages were read from recently stored copies.

| Source | Type | Used for |
| --- | --- | --- |
| [MCA metadata PDF](https://mcacdm.nic.in/docs/metadata.pdf), page 1 | Official | CIN length, positions and meanings |
| [Annual Survey of Industries instructions](https://www.mospi.gov.in/sites/default/files/publication_reports/instruction_for_filling_part-I-II_ASI_Schd16-17.pdf), pages 2–3 | Official | CIN order, type codes, link to NIC-2004 |
| [ASISSE 2026 manual](<https://mospi.gov.in/uploads/documents/temp/ASISSE-2026/ASISSE%20Instruction%20Manual%20(Soft%20Copy).pdf>), page 17 | Official | LLPIN has 7 characters, letters and digits |
| [Government release on new registrars](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213&reg=3&lang=1) | Official | Registrar offices from 16 February 2026 |
| [Companies Act, section 7(3)](https://ca2013.com/incorporation-of-company/) | Law, unofficial copy | Registrar allots the CIN |
| [GLEIF API](https://api.gleif.org/api/v1/lei-records) | Global register | Real CINs and LLPINs |
| [Dhoot Transmission filing](https://nsearchives.nseindia.com/corporate/DTL_12092026183141_SE_intimation_Change_in_CIN_12092026.pdf) | Company filing | CIN changing from U to L |
| [Falcon Ebiz code list](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) | Secondary | Registrar names, older and newer codes |
| [TaxGuru company types](https://taxguru.in/company-law/types-company-registrations-india.html) | Secondary | Examples of rare type codes |
| [March 2026 registrations](https://www.taxcaller.com/new-companies/2026-03/) | Secondary | 2026 state codes and OPC |
| [LLPIN guide](https://www.fundraksha.com/glossary/llpin-number) | Secondary | LLPIN does not encode state or year |
| [Zauba Corp record](https://www.zaubacorp.com/NAME-NOT-AVAILABLE-U99999MH9999PLC009952) | Mirrored record | Placeholder year 9999 |

## Bulk file checksums

The bulk files are not in this repository. These SHA-256 values identify the exact versions used.

- `gleif_raw_2026-12-30.jsonl`: 498d2606c940546006b884c60800a208b05d7ce9565ffcce28c2313a215ae06a
- `cins_2026-12-30.csv`: 82e3137f397cecc1a5bb581d88dfc557cfc2e2f72d5448943cf8ac157bbad1e5
- `gleif_fresh_2026-12-30.jsonl`: 97372000fbc26458ab1cdd95387a32c31ce3157ff3e10ff6617901ac1d2b9d08

## Validator check on registry records

Run on 30 December 2026 with `node --experimental-strip-types research/registry_check.mjs RECORDS.jsonl`, which passes each set to `checkIdentifiers` as one list. There is no target pass rate.

| Set | Distinct CINs | Distinct LLPINs | Foreign company numbers | Total | CINs or LLPINs found Invalid | With warnings |
| --- | --- | --- | --- | --- | --- | --- |
| Saved sample (used to write the rules) | 25,678 | 2,091 | 8 | 27,777 | 0 | 73 |
| Fresh sample (not used to write the rules) | 9,065 | 907 | 0 | 9,972 | 0 | 19 |

Foreign company numbers are not supported, so the summary count of Invalid lines in the saved sample is 8.

The fresh sample is pages 7 to 9 of the same searches for the 17 largest region terms, without any LEI in the saved sample. It shares the GLEIF source, so it is not a check against MCA itself.

### Warnings

- All 73 in the saved sample and 18 in the fresh sample are industry codes 00000 or 99999.
- One in the fresh sample is a listed company with a private type: L21012MH1985PTC035575, Ganga Papers India Limited. The company files with BSE, so the combination can be genuine. This supports a warning rather than an error.

### Decoding compared with other GLEIF fields (fresh sample)

- State: 9,000 of 9,049 CINs with a usable address region match it. The 49 others are mostly neighbouring states, such as a Delhi code with a Haryana address.
- Year: 8,810 of 8,881 CINs with a creation date match it. Several of the 71 others have damaged dates, such as the year 0020. They were not all investigated.
