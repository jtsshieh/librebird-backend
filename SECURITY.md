# Security Policy

Team Rubellite takes the security of its software, products, and services seriously. We believe that security is a core fundamental of building reliable, trustable, and promising software.

If you have discovered a security vulnerability within one of our software or applications, please follow our reporting and disclosure guidelines carefully.

# Disclosure

Please do not share or disclose unfixed security vulnerabilities you've discovered. Reports should only be accessed by authorized personnel from our team. Disclosing an unfixed security vulnerability may result in the abuse and exploitation of the vulnerability.

# Eligibility

While we truly and genuinely appreciate, recognize, and commend your effort for trying to secure our software, certain vulnerabilities are unfortunately out-of-scope for us. Please review your vulnerability's eligibility before reporting it to us.

| **Scope**                                       	| **Supported** 	|
|-------------------------------------------------	|---------------	|
| Software                                        	| ✔️             	|
| Websites                                        	| ✔️             	|
| Systems                                         	| ✔️             	|
| Improper or Insecure Isolation/Containerization 	| ✔️             	|
| Project Dependencies                            	| ❌             	|
| Phishing                                        	| ❌             	|
| Denial of Service Attacks                       	| ❌             	|
| Self-Exploitation                               	| ❌             	|

For project dependencies, we recommend reporting your vulnerability directly to the maintainers of the dependency instead. We cannot directly fix the vulnerabilities found in the dependencies within our project. If the vulnerability affects the security of our software, you can still report it for us to implement a workaround, but it would not count as a successfully reported security vulnerability.

# Report Guidelines

It's critical that you carefully follow the guidelines when reporting a vulnerability to us, to maximize efficiency, confidentiality, security, and privacy.

1. **Summarize your vulnerability into a title and description.** This gives us a general idea at first glance about the criticality and importance of your vulnerability.
2. **Categorize your vulnerability.** Assign a Common Weakness Enumeration (CWE) to your vulnerability. You can utilize the [CWE List](https://cwe.mitre.org/data/index.html) and the [Common Attack Pattern Enumeration and Classification (CAPEC)](http://capec.mitre.org/index.html) to help categorize your vulnerability more accurately and precisely.
3. **Score your vulnerability.** All vulnerabilities are important, we fully acknowledge that. However, certain vulnerabilities may impose a higher risk than others, often dealing with users' information. Please refer to the [CWE Scoring System (CWSS™) 3.0](https://www.first.org/cvss/v3.0/specification-document) to score your vulnerability. _Protip: use the interactive [scoring system calculator](https://nvd.nist.gov/vuln-metrics/cvss/v3-calculator) provided by the National Institute of Standards and Technology._
4. **Provide clear, detailed steps to reproducing it.** If your vulnerability is irreproducible, try explaining relevant factors about the vulnerability then. Anything extra information as well is helpful.
5. **Explain the impact.** What effect would this vulnerability hypothetically have on services, systems, information, or people if it were exploited?
6. **Submit your report.** Reports must be submitted as a [GitLab Confidential Issue](https://docs.gitlab.com/ee/user/project/issues/confidential_issues.html). Do not submit your report as a regular issue, or else it will be viewable and accessible by anyone. An authorized engineer will return a response regarding your report within 24 hours.

To make your reports easier to read, please format them in markdown. We've provided a sample format below to get you started:
```markdown
# Authentication Bypass

If a user doesn't provide any form of authentication (in this instance, JSON Web Tokens), the server authorizes them with superuser/administrator permissions.

# Reproduction Steps

1. Make a request to any gated endpoint that requires privileges.
2. Do not set an `Authorization` header.

# Impact

Unauthorized and unauthenticated users can successfully execute requests on protected/gated endpoints.

# Metadata

- **Category:** Privilege Escalation ([CAPEC-233](http://capec.mitre.org/data/definitions/233.html))
- **Priority:** Critical (CVSS 9.8)
- **Attack Vector:** Network (AV:N)
- **Attack Complexity:** Low (AC:L)
- **Privileges Required:** None (PR:N)
- **User Interaction:** None (UI:N)
- **Scope:** Unchanged (S:U)
- **Confidentiality Impact:** High (C:H)
- **Integrity Impact:** High (I:H)
- **Availability Impact:** High (A:H)
```

# Bounties

At this time, we do not proactively offer monetary exchanges for successfully reported security vulnerabilities. However, we still actively offer other incentives.

- **Bug Terminator** is an acquirable acknowledgement, generally offered to regular contributors to our software's development. However, it's also acquirable by successfully reporting a security vulnerability to us.
- **Honorable Mention** in the project's README. If you'd like, we can list you as a security contributor in the README of the vulnerability's project.
