# Demonstration material · Binary Search Trees

In a binary search tree with distinct keys, all keys in the left subtree are smaller than the node key, and all keys in the right subtree are larger.

When deleting a node with two children, one valid replacement is its inorder successor. Enter the right subtree and walk left to find its minimum. Copy the successor key into the target, then remove the original successor. It has no left child. Reconnect its possible right child at the successor's former position.

Example: root 40, left child 20, right child 55, with 47 as the left child of 55. The successor of 40 is 47. Using 55 would leave a smaller key on the right side of the replacement.

Another valid algorithm uses the maximum key of the left subtree (the predecessor).
