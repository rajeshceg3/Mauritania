#!/bin/sh
# fails if node_modules is tracked, any tracked file is >5MB, or .gitignore lacks node_modules
fail=0
n=$(git ls-files | grep -c '^node_modules/'); [ "$n" -gt 0 ] && { echo "FAIL tracked node_modules: $n"; fail=1; }
big=$(git ls-files -z | xargs -0 du -k 2>/dev/null | awk '$1>5120{print}'); [ -n "$big" ] && { echo "FAIL >5MB: $big"; fail=1; }
grep -qx 'node_modules' .gitignore || { echo "FAIL .gitignore missing node_modules"; fail=1; }
[ $fail -eq 0 ] && echo "PRE-PUSH PASS"; exit $fail
