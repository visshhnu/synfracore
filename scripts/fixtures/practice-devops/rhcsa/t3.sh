semanage port -l | grep -w -E "8081|8090|8082" ; semanage port -a -t http_port_t -p tcp 8090 2>&1; semanage port -l | grep -E "^http_port_t +tcp"; semanage port -d -t http_port_t -p tcp 8090; semanage port -l | grep -E "^http_port_t +tcp"
semanage fcontext -l | grep -E "^/var/www\(/\.\*\)\?" | head -2
ls /usr/lib/tuned/profiles/ | wc -l; grep -n "include\|^\[" /usr/lib/tuned/profiles/virtual-guest/tuned.conf | head
