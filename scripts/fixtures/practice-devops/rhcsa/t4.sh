cd /tmp; rm -rf ch; mkdir ch; cd ch; dnf -q download chrony 2>&1|tail -1; rpm2cpio chrony-*.rpm | cpio -idm --quiet 2>/dev/null; grep -v "^#" etc/chrony.conf | grep -v "^$" | head -3; zcat usr/share/man/man5/chrony.conf.5.gz | grep -n -m3 "iburst"
grep -E "^hosts:" /etc/nsswitch.conf; ls /usr/share/man/man5 | grep -i keyfile; zcat /usr/share/man/man5/nm-settings-keyfile.5.gz 2>/dev/null | grep -n -m3 "system-connections"
zcat /usr/share/man/man1/flatpak-remote-add.1.gz | grep -n -m2 "if-not-exists"
zcat /usr/share/man/man8/tuned-adm.8.gz | grep -n -A2 "^.B profile$" | head -4
zcat /usr/share/man/man7/dracut.cmdline.7.gz | grep -n -A3 "rd.break" | head -6
