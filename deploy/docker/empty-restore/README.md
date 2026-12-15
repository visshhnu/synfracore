Placeholder mount for the `db` service's `/restore` folder when no backup
is being restored. The restore script points `RESTORE_DIR` at the decrypted
kit's `db/` folder instead. Never put a dump in here — `backups/`-style
output must not enter the repo.
