# Source data review

## Inventory

- Company: Tarangini Packaging Private Limited.
- Source: 19 fictional records in `filings.json`.
- One duplicated Accounts record leaves 18 unique records after normalization.
- Eight financial years have accounts, spanning FY 2016–17 to FY 2024–25.
- FY 2020–21 has no accounts record.
- The records include incorporation, accounts, annual returns, a share allotment, director changes, and loan activity.

## Issues and handling

| Issue | Evidence | Handling in the story |
| --- | --- | --- |
| Mixed account units | Accounts use rupees, lakhs, and crores. | Convert every revenue and profit value to rupees before charting or comparing. Keep source units in the source record. |
| Duplicate filing | S1081 appears twice with `29/10/2019` and `2019-10-29`; values match. | Parse both date formats and count the same ID, form, date, year, and figures once. |
| Revised accounts | FY 2021–22 appears as S1166 and later as S1171 marked `Revised`. | Choose S1171 for headline figures and the chart. Explain that the first version was superseded. |
| Missing year | There are no accounts for FY 2020–21. | Include FY 2020–21 in the timeline with a visible gap; never interpolate chart values. Non-financial director events in that period still appear. |
| Revenue volatility | Revenue moves from ₹6.38 crore (FY 2022–23) to ₹8.91 lakh (FY 2023–24), then to ₹11.246 crore (FY 2024–25). | Retain the supplied values after unit conversion and flag the fall and rebound for source-document review. Do not silently treat the figure as a typo. |
| Loan chronology | A ₹1.2 crore repayment is dated 30 June 2019, before a matching loan registration dated 20 January 2020. | Keep both events and their dates; flag the order for verification. Avoid inferring the company’s actual liability from this pair. |

## Derived headline figures

- Latest revenue: ₹11.246 crore in FY 2024–25.
- Latest profit: ₹1.023 crore in FY 2024–25.
- First reported accounts: revenue ₹18.4 lakh and loss ₹3.1 lakh in FY 2016–17.
- FY 2019–20 reports a loss of ₹22.6 lakh.
- FY 2021–22 uses the revised values: revenue ₹4.129 crore and profit ₹29.8 lakh.

These are arithmetic summaries of the supplied mock records, not verified company facts, an audit, or a credit opinion.
