# Confusion matrices (positive class = spam)


## Dummy (always normal) - train (3567 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 3149 | FP = 0 |
| **Actually spam** | FN = 418 | TP = 0 |

## Dummy (always normal) - val (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 675 | FP = 0 |
| **Actually spam** | FN = 90 | TP = 0 |

## Dummy (always normal) - test (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 676 | FP = 0 |
| **Actually spam** | FN = 89 | TP = 0 |

## TF-IDF + Logistic Regression - train (3567 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 3133 | FP = 16 |
| **Actually spam** | FN = 2 | TP = 416 |

## TF-IDF + Logistic Regression - val (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 666 | FP = 9 |
| **Actually spam** | FN = 9 | TP = 81 |

## TF-IDF + Logistic Regression - test (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 671 | FP = 5 |
| **Actually spam** | FN = 6 | TP = 83 |
