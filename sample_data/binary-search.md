# Demonstration material · Binary Search

Binary search assumes an ordered sequence and a comparison consistent with that order. For ascending keys, if the target is smaller than the midpoint key, discard the midpoint and everything to its right. Searching left is safe because the discarded keys are too large.

With inclusive bounds, move high to mid minus one or low to mid plus one on a miss. This shrinks the interval. When low exceeds high, the search ends without finding the target.

In [2, 5, 9, 14, 21], target 14 exceeds midpoint 9. Discard the left half including the midpoint.
