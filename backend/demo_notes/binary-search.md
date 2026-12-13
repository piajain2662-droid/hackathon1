## Overview

**Binary Search** is an efficient divide-and-conquer algorithm used to find the position of a target element within a **sorted array** (or contiguous search space). Instead of scanning elements sequentially, binary search repeatedly compares the target value to the middle element of the array, eliminating half of the remaining search space at every step.

**Key idea:** Divide the sorted search space in half at each step by comparing the target with the middle element, reducing the problem size from $n$ to $\lfloor n/2 \rfloor$ iteratively or recursively.

---

## Definitions and Key Terms

*   **Sorted Array**: An array $A[0 \dots n-1]$ where elements strictly satisfy a monotonicity property: $A[i] \le A[i+1]$ for all $0 \le i < n-1$ (non-decreasing order).
*   **Search Space**: The contiguous subarray segment $A[\text{low} \dots \text{high}]$ currently under consideration that guaranteed to contain the target if it exists.
*   **Pointers / Indices**:
    *   $\text{low}$: The lower boundary index of the current search space (initially $0$).
    *   $\text{high}$: The upper boundary index of the current search space (initially $n-1$).
    *   $\text{mid}$: The midpoint index calculated as $\text{mid} = \text{low} + \lfloor \frac{\text{high} - \text{low}}{2} \rfloor$.
*   **Loop Invariant**: If the target value $K$ exists in the array $A$, then $K \in A[\text{low} \dots \text{high}]$.

---

## How It Works

### Mechanism

1.  **Initialization**: Set $\text{low} = 0$ and $\text{high} = n - 1$.
2.  **Termination Condition**: Repeat while $\text{low} \le \text{high}$. If $\text{low} > \text{high}$, the target is not present in the array.
3.  **Midpoint Calculation**: Compute $\text{mid} = \text{low} + \lfloor \frac{\text{high} - \text{low}}{2} \rfloor$. 
    *   *Note*: Using $\text{mid} = \lfloor \frac{\text{low} + \text{high}}{2} \rfloor$ directly can cause **integer overflow** in languages with fixed-width integers when $(\text{low} + \text{high}) > 2^{31} - 1$.
4.  **Comparison and Branching**:
    *   **Case 1 ($A[\text{mid}] == \text{target}$)**: Target found! Return index $\text{mid}$.
    *   **Case 2 ($A[\text{mid}] > \text{target}$)**: Target must lie in the left half. Update $\text{high} = \text{mid} - 1$.
    *   **Case 3 ($A[\text{mid}] < \text{target}$)**: Target must lie in the right half. Update $\text{low} = \text{mid} + 1$.

### Case Comparison Table

| Case Condition | Elimination | Action | Next Search Space |
| :--- | :--- | :--- | :--- |
| $A[\text{mid}] == \text{target}$ | Entire remaining array | Return $\text{mid}$ | None (Algorithm Terminates) |
| $A[\text{mid}] > \text{target}$ | Right half ($A[\text{mid} \dots \text{high}]$) | $\text{high} = \text{mid} - 1$ | $A[\text{low} \dots \text{mid}-1]$ |
| $A[\text{mid}] < \text{target}$ | Left half ($A[\text{low} \dots \text{mid}]$) | $\text{low} = \text{mid} + 1$ | $A[\text{mid}+1 \dots \text{high}]$ |

---

## Worked Example

### Example 1: Successful Search (Target Present)

Consider a sorted array $A$ of $10$ integers ($n = 10$):
$$\text{Array } A = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]$$
**Target Key ($K$)** = $23$

#### Initial State
Indices: $0$ through $9$.
$\text{low} = 0$, $\text{high} = 9$.

```text
Index:   0    1    2    3    4    5    6    7    8    9
Array: [ 2 |  5 |  8 | 12 | 16 | 23 | 38 | 56 | 72 | 91 ]
        L                        M                   H
```

#### Iteration 1
*   $\text{low} = 0, \text{high} = 9$
*   $\text{mid} = 0 + \lfloor \frac{9 - 0}{2} \rfloor = 4$
*   $A[\text{mid}] = A[4] = 16$
*   **Comparison**: $A[4] = 16 < 23$ ($A[\text{mid}] < K$). Target must be to the right of index $4$.
*   **Update**: $\text{low} = \text{mid} + 1 = 4 + 1 = 5$.

#### Iteration 2
*   $\text{low} = 5, \text{high} = 9$
*   $\text{mid} = 5 + \lfloor \frac{9 - 5}{2} \rfloor = 7$
*   $A[\text{mid}] = A[7] = 56$

```text
Index:   0    1    2    3    4    5    6    7    8    9
Array: [ 2 |  5 |  8 | 12 | 16 | 23 | 38 | 56 | 72 | 91 ]
                                 L         M         H
```

*   **Comparison**: $A[7] = 56 > 23$ ($A[\text{mid}] > K$). Target must be to the left of index $7$.
*   **Update**: $\text{high} = \text{mid} - 1 = 7 - 1 = 6$.

#### Iteration 3
*   $\text{low} = 5, \text{high} = 6$
*   $\text{mid} = 5 + \lfloor \frac{6 - 5}{2} \rfloor = 5$
*   $A[\text{mid}] = A[5] = 23$

```text
Index:   0    1    2    3    4    5    6    7    8    9
Array: [ 2 |  5 |  8 | 12 | 16 | 23 | 38 | 56 | 72 | 91 ]
                                L,M    H
```

*   **Comparison**: $A[5] = 23 == K$.
*   **Result**: Element found at **Index 5**. Algorithm returns $5$.

---

### Example 2: Unsuccessful Search (Target Absent)

Using the same array $A$, search for **Target Key ($K$)** = $50$.

#### Trace Table

| Iteration | $\text{low}$ | $\text{high}$ | $\text{mid}$ | $A[\text{mid}]$ | Comparison | Action |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **1** | $0$ | $9$ | $4$ | $16$ | $16 < 50$ | $\text{low} = 4 + 1 = 5$ |
| **2** | $5$ | $9$ | $7$ | $56$ | $56 > 50$ | $\text{high} = 7 - 1 = 6$ |
| **3** | $5$ | $6$ | $5$ | $23$ | $23 < 50$ | $\text{low} = 5 + 1 = 6$ |
| **4** | $6$ | $6$ | $6$ | $38$ | $38 < 50$ | $\text{low} = 6 + 1 = 7$ |

*   **Termination**: At Iteration 5, $\text{low} = 7$ and $\text{high} = 6$.
*   Condition $\text{low} \le \text{high}$ becomes **False** ($7 \le 6$ is false).
*   **Result**: Return $-1$ (Element not found).

---

## Algorithm and Pseudocode

### 1. Iterative Pseudocode

```text
ALGORITHM BinarySearchIterative(A, n, target)
    Input: A sorted array A of size n, and a search key target
    Output: Index of target if found, else -1

    low <- 0
    high <- n - 1

    while low <= high do
        mid <- low + (high - low) / 2
        
        if A[mid] == target then
            return mid
        else if A[mid] < target then
            low <- mid + 1
        else
            high <- mid - 1
        end if
    end while

    return -1
```

### 2. Recursive Pseudocode

```text
ALGORITHM BinarySearchRecursive(A, low, high, target)
    Input: Sorted array A, search bounds low and high, target key
    Output: Index of target if found, else -1

    if low > high then
        return -1
    end if

    mid <- low + (high - low) / 2

    if A[mid] == target then
        return mid
    else if A[mid] > target then
        return BinarySearchRecursive(A, low, mid - 1, target)
    else
        return BinarySearchRecursive(A, mid + 1, high, target)
    end if
```

---

## C++ Implementation

```cpp
#include <iostream>
#include <vector>

// Iterative Binary Search Implementation
int binarySearchIterative(const std::vector<int>& arr, int target) {
    int low = 0;
    int high = static_cast<int>(arr.size()) - 1;

    while (low <= high) {
        // Prevents integer overflow compared to (low + high) / 2
        int mid = low + (high - low) / 2;

        if (arr[mid] == target) {
            return mid; // Target found
        }
        if (arr[mid] < target) {
            low = mid + 1; // Search right half
        } else {
            high = mid - 1; // Search left half
        }
    }

    return -1; // Target not present
}

// Recursive Binary Search Implementation
int binarySearchRecursive(const std::vector<int>& arr, int low, int high, int target) {
    if (low > high) {
        return -1; // Base case: target not found
    }

    int mid = low + (high - low) / 2;

    if (arr[mid] == target) {
        return mid; // Target found
    }
    if (arr[mid] > target) {
        return binarySearchRecursive(arr, low, mid - 1, target); // Search left
    }
    
    return binarySearchRecursive(arr, mid + 1, high, target); // Search right
}

int main() {
    std::vector<int> data = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    int target = 23;

    // Test Iterative Binary Search
    int resultIterative = binarySearchIterative(data, target);
    if (resultIterative != -1) {
        std::cout << "Iterative: Element found at index " << resultIterative << "\n";
    } else {
        std::cout << "Iterative: Element not found\n";
    }

    // Test Recursive Binary Search
    int resultRecursive = binarySearchRecursive(data, 0, data.size() - 1, target);
    if (resultRecursive != -1) {
        std::cout << "Recursive: Element found at index " << resultRecursive << "\n";
    } else {
        std::cout << "Recursive: Element not found\n";
    }

    return 0;
}
```

---

## Complexity Analysis

### Recurrence Relation
For an array of size $n$, binary search performs $1$ comparison at the midpoint and then recurses/loops on a problem of size at most $n/2$.

$$T(n) = T\left(\frac{n}{2}\right) + \Theta(1)$$

Using **Master Theorem**:
*   $T(n) = a T(n/b) + f(n)$ where $a = 1, b = 2, f(n) = \Theta(1) = \Theta(n^0)$.
*   $\log_b a = \log_2 1 = 0$.
*   Since $f(n) = \Theta(n^{\log_b a}) = \Theta(n^0)$, Case 2 of Master Theorem applies:
$$T(n) = \Theta(n^{\log_b a} \log n) = \Theta(\log n)$$

Alternatively, via **Substitution / Mathematical Induction**:
At step $k$, the remaining search space size is $\frac{n}{2^k}$.
The algorithm stops when the search space size becomes $1$:
$$\frac{n}{2^k} = 1 \implies 2^k = n \implies k = \log_2 n$$

Thus, maximum comparisons required $= \lfloor \log_2 n \rfloor + 1$.

### Summary Table

| Complexity Metric | Best Case | Average Case | Worst Case | Justification |
| :--- | :--- | :--- | :--- | :--- |
| **Time Complexity** | $O(1)$ | $O(\log_2 n)$ | $O(\log_2 n)$ | Best: Middle element is target. Worst: Target is at outer edge or absent, requiring $\lfloor \log_2 n \rfloor + 1$ iterations. |
| **Space Complexity (Iterative)** | $O(1)$ | $O(1)$ | $O(1)$ | Uses a fixed number of pointers (`low`, `high`, `mid`). |
| **Space Complexity (Recursive)** | $O(\log_2 n)$ | $O(\log_2 n)$ | $O(\log_2 n)$ | Call stack depth corresponds to max recursion height ($\lfloor \log_2 n \rfloor + 1$). |

---

## Diagram

### Binary Search Decision Flowchart

```mermaid
graph TD
    A["Start: low = 0, high = n - 1"] --> B{"low <= high?"}
    B -- No --> C["Return -1 (Not Found)"]
    B -- Yes --> D["mid = low + (high - low)/2"]
    D --> E{"A[mid] == target?"}
    E -- Yes --> F["Return mid (Found)"]
    E -- No --> G{"A[mid] < target?"}
    G -- Yes --> H["low = mid + 1"]
    G -- No --> I["high = mid - 1"]
    H --> B
    I --> B
```
*Figure 1: Decision tree flowchart for iterative binary search.*

### Search Space Reduction Diagram

```text
Initial Array (n = 8):  [ .  .  .  .  .  .  .  . ]  Size: n
                        -------------------------
Step 1 (Eliminate Half):               [ .  .  .  . ]  Size: n/2
                                       -------------
Step 2 (Eliminate Half):               [ .  . ]        Size: n/4
                                       -------
Step 3 (Eliminate Half):               [ . ]           Size: 1  (Found / Not Found)
```
*Figure 2: Geometric reduction of search space at each iteration step.*

---

## Comparison with Other Search Algorithms

| Feature | Binary Search | Linear Search | Ternary Search | Interpolation Search |
| :--- | :--- | :--- | :--- | :--- |
| **Prerequisite** | Sorted Array | None (Unsorted/Sorted) | Sorted Array | Sorted & Uniformly Distributed |
| **Time Complexity (Worst)** | $O(\log_2 n)$ | $O(n)$ | $O(\log_3 n) \approx O(\log_2 n)$ | $O(n)$ |
| **Time Complexity (Average)** | $O(\log_2 n)$ | $O(n/2)$ | $O(\log_3 n)$ | $O(\log_2(\log_2 n))$ |
| **Time Complexity (Best)** | $O(1)$ | $O(1)$ | $O(1)$ | $O(1)$ |
| **Space Complexity** | $O(1)$ iterative | $O(1)$ | $O(1)$ iterative | $O(1)$ |
| **Access Pattern** | Random Access (Arrays) | Sequential Access | Random Access | Random Access |
| **Data Structure Requirement** | Array (Direct indexing) | Array / Linked List | Array | Array |

*Note on Ternary Search vs Binary Search:* Although Ternary Search divides search space into 3 parts ($T(n) = T(n/3) + 2$), it performs 2 comparisons per step. Total comparisons $= 2 \log_3 n = 2 \frac{\log_2 n}{\log_2 3} \approx 1.26 \log_2 n$. Hence, binary search requires **fewer total comparisons** than ternary search.

---

## Common Mistakes and Exam Tips

1.  **Integer Overflow Bug**:
    *   *Incorrect*: `mid = (low + high) / 2;`
    *   *Correct*: `mid = low + (high - low) / 2;` (or `mid = low + ((high - low) >> 1);` in C++).
    *   *Exam Tip*: Explicitly write down the safe formula to show the examiner that you understand boundary condition safe-guards.

2.  **Off-by-One Errors in Boundary Updates**:
    *   When updating boundaries after checking `A[mid]`, write `low = mid + 1` and `high = mid - 1`. 
    *   Writing `low = mid` or `high = mid` inside a `while (low <= high)` loop will lead to an **infinite loop** when `high - low == 1`.

3.  **Loop Termination Condition**:
    *   Use `while (low <= high)` when searching for an exact match.
    *   If you stop at `while (low < high)`, the loop terminates without evaluating the single remaining element when `low == high`.

4.  **Applying Binary Search on Linked Lists**:
    *   Binary search requires $O(1)$ random access to calculate $A[\text{mid}]$. Random access on a singly linked list takes $O(n)$ time, making binary search on linked lists run in $O(n)$ time overall—defeating its benefit.

---

## Exam Questions and Model Answers

### Question 1 (2 Marks)
**Why is Binary Search not suitable for singly linked lists even if they are sorted?**

**Model Answer:**
Binary Search requires random access ($O(1)$ time complexity) to fetch the middle element $A[\text{mid}]$ at each step. In a singly linked list, accessing the middle node requires traversing the list sequentially from the head, which takes $O(k)$ time for $k$ steps. The recurrence relation becomes $T(n) = T(n/2) + O(n)$, yielding a overall time complexity of $O(n)$, which provides no performance advantage over simple Linear Search ($O(n)$).

---

### Question 2 (4 Marks)
**Derive the worst-case time complexity of Binary Search using the Recurrence Relation method.**

**Model Answer:**
Let $T(n)$ be the time taken to search an element in a sorted array of size $n$.
In each step, the algorithm performs $1$ comparison and reduces the problem to an array of size $\lfloor n/2 \rfloor$.

**Recurrence Relation:**
$$T(n) = T\left(\frac{n}{2}\right) + c \quad \text{for } n > 1$$
$$T(1) = 1$$

Expanding by repeated substitution:
$$T(n) = T\left(\frac{n}{4}\right) + c + c = T\left(\frac{n}{2^2}\right) + 2c$$
$$T(n) = T\left(\frac{n}{2^3}\right) + 3c$$
$$\vdots$$
$$T(n) = T\left(\frac{n}{2^k}\right) + k \cdot c$$

Let $\frac{n}{2^k} = 1 \implies n = 2^k \implies k = \log_2 n$.

Substitute $k = \log_2 n$ back into the expanded relation:
$$T(n) = T(1) + c \log_2 n = 1 + c \log_2 n = \Theta(\log_2 n)$$

Hence, the worst-case time complexity is $\mathbf{\Theta(\log_2 n)}$.

---

### Question 3 (10 Marks)
**(a) Write an algorithm for iterative binary search.**  
**(b) Trace the iterative binary search algorithm on the given array to search for the element $k = 42$:**  
$$\text{Array } A = [5, 12, 17, 24, 33, 39, 42, 55, 68, 79, 90]$$

**Model Answer:**

**(a) Algorithm:** (Refer to the *Algorithm and Pseudocode* section above for the complete pseudocode).

**(b) Step-by-Step Trace:**
Given Array $A$ of size $n = 11$, target $K = 42$.
Indices run from $0$ to $10$.

```text
Array: [ 5 | 12 | 17 | 24 | 33 | 39 | 42 | 55 | 68 | 79 | 90 ]
Index:   0    1    2    3    4    5    6    7    8    9   10
```

*   **Iteration 1:**
    *   $\text{low} = 0, \text{high} = 10$
    *   $\text{mid} = 0 + \lfloor \frac{10 - 0}{2} \rfloor = 5$
    *   $A[5] = 39$
    *   Compare: $39 < 42$ ($A[\text{mid}] < K$). Target lies in right half.
    *   Update: $\text{low} = \text{mid} + 1 = 6$.

*   **Iteration 2:**
    *   $\text{low} = 6, \text{high} = 10$
    *   $\text{mid} = 6 + \lfloor \frac{10 - 6}{2} \rfloor = 8$
    *   $A[8] = 68$
    *   Compare: $68 > 42$ ($A[\text{mid}] > K$). Target lies in left half.
    *   Update: $\text{high} = \text{mid} - 1 = 7$.

*   **Iteration 3:**
    *   $\text{low} = 6, \text{high} = 7$
    *   $\text{mid} = 6 + \lfloor \frac{7 - 6}{2} \rfloor = 6$
    *   $A[6] = 42$
    *   Compare: $42 == 42$ ($A[\text{mid}] == K$). Match found!

**Result:** Algorithm terminates successfully and returns index **6**.

---

## Summary

*   **Binary Search** is an optimal $O(\log_2 n)$ search algorithm that relies on the **divide-and-conquer** paradigm.
*   **Prerequisite**: Data must be stored in a **sorted** structure supporting **$O(1)$ random access** (e.g., arrays).
*   **Key Formula**: $\text{mid} = \text{low} + \lfloor \frac{\text{high} - \text{low}}{2} \rfloor$ avoids arithmetic overflow.
*   **Complexity**:
    *   Time: Best $O(1)$, Average $O(\log n)$, Worst $O(\log n)$.
    *   Space: Iterative $O(1)$, Recursive $O(\log n)$ due to call stack.
*   **Elimination Strategy**: Half of the search domain is discarded during each comparison step.