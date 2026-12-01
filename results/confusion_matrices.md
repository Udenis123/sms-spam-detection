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

## TF-IDF + Multinomial Naive Bayes - train (3567 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 3149 | FP = 0 |
| **Actually spam** | FN = 66 | TP = 352 |

## TF-IDF + Multinomial Naive Bayes - val (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 675 | FP = 0 |
| **Actually spam** | FN = 25 | TP = 65 |

## TF-IDF + Multinomial Naive Bayes - test (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 676 | FP = 0 |
| **Actually spam** | FN = 26 | TP = 63 |

## TF-IDF + Complement Naive Bayes - train (3567 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 3132 | FP = 17 |
| **Actually spam** | FN = 19 | TP = 399 |

## TF-IDF + Complement Naive Bayes - val (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 667 | FP = 8 |
| **Actually spam** | FN = 10 | TP = 80 |

## TF-IDF + Complement Naive Bayes - test (765 messages)

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal** | TN = 669 | FP = 7 |
| **Actually spam** | FN = 8 | TP = 81 |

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
