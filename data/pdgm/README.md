# PDGM primary-acceptability guard — deferred

**Status: deferred, not built.** CMS's Home Health PPS Case Mix Grouper
Software page (where the CY 2027 grouper package, v08.0.27, effective for
claim From dates on or after 1 Jan 2027, would be downloaded from) blocks
access from outside the United States. Attempts from this session's
location (India) failed:

- The WebFetch tool got an HTTP 403 from
  `https://www.cms.gov/medicare/payment/prospective-payment-systems/home-health/home-health-grouper-software`.
- A direct `curl` attempt from the same location was separately blocked by
  this environment's own safety classifier before it could even test
  whether CMS would answer it.
- Web search found secondary confirmation that v08.0.27 exists and is
  dated for a 1 Jan 2027 effective date, but no source confirmed the
  package itself is actually downloadable yet, and no accessible mirror
  of it (comparable to the CDC/NCHS mirror that worked for the ICD-10-CM
  files in `data/icd10cm/`) was found.

This isn't a "file not posted yet" situation the way an early check might
have suggested — it's a geographic access restriction on CMS's own
download infrastructure. Per instruction, this was not worked around by
substituting an older grouper year (e.g. the confirmed-accessible
v07.2.26) silently; a guard built against the wrong year's clinical-group
mapping would validate against rules that don't match the FY2027 content
it's supposedly checking.

**What this means for the home-health-coder bank:** there's no automated
check that every `M1021` code in the bank is an acceptable PDGM primary
diagnosis for CY2027 specifically. The bank's content reflects the
general, well-documented PDGM design principle that Chapter 18
symptom/sign codes often aren't acceptable primary diagnoses (used in
`sym-002`, see `lib/data/interview-bank/home-health-coder.ts`), but this
is a general rule applied by hand, not a code-by-code check against the
real CY2027 grouper mapping. This is also why the role page now carries
an explicit disclaimer under its title, pointing candidates back to
current guidelines, PDGM rules and their own agency's policies.

**If this guard is attempted again:** try fetching from a US-based
vantage point (a different session/environment, or ask someone in the US
to download the package and share the relevant mapping file), rather than
retrying the same blocked path. The package to look for is the Home
Health PPS Case Mix Grouper Software release effective for CY 2027 claim
From dates, which should include a clinical-group assignment table
mapping each acceptable primary ICD-10-CM code (or category) to its
PDGM clinical group.
