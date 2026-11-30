# Data-Quality Log: SMS Spam Detection (English)

- Raw file (uci): `data/raw/SMSSpamCollection`, 5,574 rows, SHA-256 `7d039a24a6083ed9ef0f806ebad56bbb976e3aeb8de05669173bfdc4996c239d` (unchanged)
- Random seed 42; Python 3.13.14, pandas 3.1.1, scikit-learn 1.9.1
- **Rows before cleaning: 5,574 -> after cleaning: 5,097**

| # | Issue | Evidence | Decision |
|---|---|---|---|
| 1 | Labels outside ham/spam/smishing | 0 / 5,574 (0.0%) | None found |
| 2 | Missing message text | 0 / 5,574 (0.0%) | None found |
| 3 | Different writing formats (case, links, phone numbers, money, numbers, HTML codes like &lt;#&gt;) | links in 153, phone numbers in 440, money in 432 messages | Lowercased; replaced with urltoken / phonetoken / moneytoken / numtoken / emailtoken; original kept in `message` |
| 4 | Messages with no words left after cleaning | 2 / 5,574 (0.0%) e.g. [':)', ':-) :-)'] | Removed |
| 5 | Exact duplicate messages | 415 / 5,572 (7.4%) | Removed (kept first) |
| 6 | Same cleaned text labelled both spam and ham | 0 / 5,157 (0.0%) | None found |
| 7 | Near-duplicates (identical after cleaning, e.g. only a number differs) | 60 / 5,157 (1.2%) | Removed (kept first) so no copy can be in both train and test |
| 8 | Unusual message length (IQR rule) | fences [0, 238] characters; 63 / 5,097 (1.2%) flagged; longest 910 | Flagged in `length_outlier`, not deleted (real SMS) |
| 9 | Class imbalance | spam share 11.7% | Kept; use precision / recall / F1 and class weights, never resample the test set |
| 10 | Leakage check: same cleaned text in train and test | 0 | None (near-duplicates removed first) |

## Final split

```
label_name   ham  spam   All
split                       
test         676    89   765
train       3149   418  3567
val          675    90   765
All         4500   597  5097
```
