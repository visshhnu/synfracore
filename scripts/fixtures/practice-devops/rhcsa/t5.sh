flatpak remote-add --help | grep -E "if-not-exists"; tuned-adm --help 2>&1 | grep -E "profile|recommend|active" | head -4
f=$(ls /usr/share/man/man7/dracut.cmdline.7* 2>/dev/null); echo "dracut man: $f"; rpm -q dracut
zcat /usr/share/man/man5/nm-settings-keyfile.5.gz | grep -c system-connections
