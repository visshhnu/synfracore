#!/bin/bash
cd /tmp
echo "--U1 useradd/usermod"; groupadd -g 3000 devs; groupadd ops; useradd -u 2001 -G devs ana; id ana; usermod -G ops ana; id ana; usermod -aG devs ana; id ana
echo "--U2 chage"; chage -M 90 -W 7 -m 1 ana; chage -d 0 ana; chage -l ana | head -6; chage -E 2027-06-30 ana; chage -l ana | grep -i "account expires"
echo "--U3 gpasswd/userdel"; gpasswd -d ana ops; id ana; useradd -m tmpu; ls -d /home/tmpu; userdel -r tmpu; ls -d /home/tmpu 2>&1 | head -1
echo "--U4 home mode"; useradd -m bo; stat -c '%a %U' /home/bo; grep -E '^(ana|bo):' /etc/passwd
echo "--U5 nologin"; useradd -s /sbin/nologin svc1; getent passwd svc1 | cut -d: -f7
echo "--U6 sudoers drop-in"; echo 'ana ALL=(ALL) /usr/bin/systemctl' > /etc/sudoers.d/ana; chmod 440 /etc/sudoers.d/ana; visudo -cf /etc/sudoers.d/ana; echo 'ana ALL=(ALL) ALL ALL' > /tmp/bad; visudo -cf /tmp/bad 2>&1 | tail -1
echo "--S1 systemctl offline"; systemctl get-default 2>&1; systemctl set-default multi-user.target 2>&1; systemctl get-default 2>&1; readlink /etc/systemd/system/default.target
echo "--S2 enable"; systemctl enable sshd.service 2>&1 | head -2; systemctl is-enabled sshd 2>&1; systemctl disable sshd 2>&1 | head -1; systemctl is-enabled sshd 2>&1; systemctl mask firewalld 2>&1|head -1; systemctl is-enabled firewalld; systemctl unmask firewalld >/dev/null 2>&1
echo "--S3 calendar"; systemd-analyze calendar --iterations=2 --base-time='2026-12-31 10:00' 'Mon..Fri 02:30' 'daily' '*-*-* *:00/15:00' 2>&1 | grep -E "Original|Normalized|Next|Iter"
echo "--S4 crontab syntax"; printf '30 2 * * 1-5 /usr/local/bin/backup.sh\n*/15 * * * * /bin/true\n' > ok.cron; crontab -T ok.cron 2>&1; printf '61 2 * * * /bin/true\n' > bad.cron; crontab -T bad.cron 2>&1 | head -2
echo "--D1 parted on image"; truncate -s 200M disk.img; parted -s disk.img mklabel gpt mkpart data xfs 1MiB 100MiB mkpart swp linux-swap 100MiB 150MiB; parted -s disk.img print | tail -4
echo "--D2 mkfs"; truncate -s 300M x.img e.img; truncate -s 64M v.img s.img; mkfs.xfs -q -L XDATA x.img; mkfs.ext4 -q -L EDATA e.img; mkfs.vfat -n VDATA v.img >/dev/null; mkswap -L SWP s.img | tail -1; blkid x.img e.img v.img s.img
echo "--D3 xfs shrink"; xfs_growfs -h 2>&1 | head -2; man -w xfs_growfs 2>/dev/null; zcat /usr/share/man/man8/xfs_growfs.8.gz | grep -n -i "shrink\|reduc" | head -3
echo "--N1 nmcli offline"; nmcli --offline connection add type ethernet con-name lan ifname eth1 ipv4.method manual ipv4.addresses 192.0.2.10/24 ipv4.gateway 192.0.2.1 ipv4.dns 192.0.2.53 ipv6.method manual ipv6.addresses 2001:db8::10/64 connection.autoconnect yes 2>&1 | grep -v -E "^uuid|^timestamp"
echo "--F1 firewall-offline"; firewall-offline-cmd --get-default-zone 2>&1 | tail -1; firewall-offline-cmd --add-service=http 2>&1 | tail -1; firewall-offline-cmd --add-port=8080/tcp 2>&1|tail -1; firewall-offline-cmd --list-services 2>&1 | tail -1; firewall-offline-cmd --list-ports 2>&1 | tail -1
echo "--F2 firewall-cmd help"; firewall-cmd --help 2>&1 | grep -E "runtime-to-permanent|--permanent|--reload" | head -4
echo "--E1 semanage"; semanage port -a -t http_port_t -p tcp 8081 2>&1 | tail -1; semanage port -l 2>&1 | grep -E "^http_port_t +tcp"; semanage fcontext -a -t httpd_sys_content_t '/web(/.*)?' 2>&1 | tail -1; matchpathcon /web/index.html 2>&1; semanage boolean -l 2>&1 | grep -E "^httpd_can_network_connect |^httpd_enable_homedirs " 
echo "--E2 selinux config"; grep -E "^SELINUX=|^SELINUXTYPE=" /etc/selinux/config
echo "--K1 ssh-keygen"; ssh-keygen -q -t ed25519 -N '' -f /tmp/k1; ls /tmp/k1*; ssh-keygen -l -f /tmp/k1.pub | cut -d' ' -f1,4
echo "--R1 local repo"; mkdir -p /srv/repo; cd /srv/repo; dnf -q download tree 2>&1 | tail -1; createrepo_c -q /srv/repo; printf '[local]\nname=Local\nbaseurl=file:///srv/repo\nenabled=1\ngpgcheck=0\n' > /etc/yum.repos.d/local.repo; dnf -q --disablerepo='*' --enablerepo=local list --available 2>&1 | tail -2; dnf -q --disablerepo='*' --enablerepo=local -y install tree 2>&1 | tail -1; rpm -q tree; rpm -qf /usr/bin/tree; dnf -q -y remove tree >/dev/null 2>&1; rpm -q tree
echo "--R2 config-manager"; dnf config-manager --help 2>&1 | grep -E "add-repo|set-enabled|set-disabled" | head -3
echo "--R3 history"; dnf history list 2>&1 | head -3
echo "--P1 ps sort"; ps -eo pid,ni,comm --sort=-%cpu | head -2; nice -n 10 sleep 30 & sleep 0.3; ps -o ni= -p $!; renice -n 5 -p $! ; renice -n -5 -p $! 2>&1; kill $!
