# C949 Data Structures and Algorithms I: practice map

The C949 practice bank and coding drills are organized by the three competencies in WGU's B.S. Software Engineering program guide. Pick a competency (or a structure, like *Trees, heaps, graphs*) in the topic menu to drill one area, or *Practice exam* for 40 questions across all three competencies (C1 10, C2 18, C3 12) with a score per competency.

| Competency | What you practice | Topics (new questions) | Drills |
|---|---|---|---|
| **C1** The learner applies algorithms that address a desired outcome based on space and time complexity in big-O notation. | Read code and give its Big-O; compare growth rates; pick the structure or algorithm that meets a time or memory need. | Big-O (23), Algorithm choice (13), Space complexity (10) | 5 |
| **C2** The learner determines how data structure types impact operations within application, service, or data stores. | Arrays, linked lists, stacks, queues, deques, hash tables, trees, heaps, graphs, sets and other ADTs: what each operation costs and why. | Arrays (9), Linked lists (11), Stacks (10), Queues (10), Deques (8), Hash tables (16), Trees (17), Heaps (10), Graphs (11), Sets & ADTs (10) | 12 |
| **C3** The learner explains the use, logic, and structure of algorithms. | Trace sorting, searching and recursive algorithms step by step; know when each one is the right tool. | Sorting (19), Search (10), Recursion (12) | 8 |

## Coding drills

Each drill runs Python in the browser and checks exact output against a visible sample plus hidden inputs, the same runner D335 uses.

**C1 Choose algorithms by Big-O time and space**

- Linear vs binary: count the checks (Big-O)
- Two parts that add up (O(n) with a dict) (Algorithm choice)
- First repeated part number (Algorithm choice)
- Growth table (Big-O)
- Fibonacci with memoization (Space complexity)

**C2 How data structures change operation cost**

- Stack commands (Stacks)
- Balanced brackets (Stacks)
- Service desk queue (Queues)
- Build a linked list (Linked lists)
- Reverse a linked list in place (Linked lists)
- Hash table with chaining (Hash tables)
- Hash table with linear probing (Hash tables)
- BST insert and traversals (Trees)
- BST search path (Trees)
- Max-heap insert, step by step (Heaps)
- Lowest-stock parts with heapq (Heaps)
- Breadth-first search order (Graphs)

**C3 Use, logic and structure of algorithms**

- Bubble sort, pass by pass (Sorting)
- Selection sort trace (Sorting)
- Insertion sort trace (Sorting)
- Merge two sorted lists (Sorting)
- Binary search trace (Search)
- Quicksort partition (Lomuto) (Sorting)
- Recursive digit sum (Recursion)
- Recursive merge sort with depth (Recursion)

## Spaced review

A question you miss in any course goes into a five-box review rotation (Leitner). It comes back the same day, then after 1, 3, 7 and 16 days; each correct answer on a due card moves it up a box, a miss sends it back to box 1, and a correct answer from box 5 retires it. Answering again within 10 minutes doesn't count. Due cards are mixed into new sets (up to a third of the set), and **review due** runs a set of only due cards. Progress is saved in `localStorage` and, inside a Claude artifact, in the artifact database.

## Checks

`python3 tests/check_bank.py C949` runs every *What prints?* question and every drill solution against its tests, and makes sure each drill's starter code fails. `node tests/check_sr.mjs` tests the review schedule. CI runs both on each pull request.
