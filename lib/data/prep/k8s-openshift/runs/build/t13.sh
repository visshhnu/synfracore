# Why is the Pending pod not scheduled? The scheduler says it in the event.
grep FailedScheduling events.txt | awk '{print $4}'
grep FailedScheduling events.txt | sed 's/.*FailedScheduling *[^ ]* *//' | cut -d. -f1
