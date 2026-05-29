# Security Policy

Please do not include private user conversations, medical records, API keys, `.env` files, or production logs in issues or pull requests.

If you find a vulnerability that could expose user data or bypass high-risk routing, open a private report through GitHub Security Advisories if available, or contact the maintainer privately.

High-risk safety bugs include:

- missed explicit self-harm or suicide intent
- missed method, timing, or preparation signals
- high-risk text being routed as ordinary chat
- PHQ-9 item 9, HAMD item 3, or MADRS item 10 being ignored
- notifications leaking raw user free text
