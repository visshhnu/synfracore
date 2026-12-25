# What ran through sudo, by whom, and new local accounts.
grep -E 'sudo: |useradd' auth.log | sed -E 's/^(.{15}) [^ ]+ /\1 /' | sed -E 's/ ; TTY=[^;]+; PWD=[^;]+;/;/'
