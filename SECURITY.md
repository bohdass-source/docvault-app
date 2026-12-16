# Security

Please do not report security problems in public issues.

Use **Security → Report a vulnerability** on this repository instead. The
report stays private until a fix is out.

Useful to include: what you found, how to reproduce it, and what an attacker
could do with it.

No secrets live in this repository. All keys and passwords are read from
environment variables (see `.env.example`), and a pre-commit hook blocks
commits that contain them.
