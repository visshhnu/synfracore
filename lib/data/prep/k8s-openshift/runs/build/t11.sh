# The RESTARTS column can hold "4 (2m4s ago)": three words, not one.
echo "naive: AGE is column 6"
awk '$1 == "shop-prod" {print $2, "AGE=" $6}' pods.txt | head -3
echo "safe: count columns from the right for the fixed ones"
awk '$1 == "shop-prod" {print $2, "NODE=" $(NF-2)}' pods.txt | head -3
