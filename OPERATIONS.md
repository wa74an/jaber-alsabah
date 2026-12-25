# Preview handover

Production baseline wa74an/jaber-alsabah main e5454bef00a868d7d8ff40e6334585ae24303101, Vercel jaber-alsabah dpl_4eaKr5W4saHXyxYQ1SdYUmDx5TJa. Keep the previous deployment for instant rollback. Reverting the public deployment does not erase stored revisions. No DNS changes. Do not promote or invite without separate owner approvals.

## Before activation

Use separate development and production credentials. First create a Clerk development application only if authorised. Restrict signups to invitations before connecting it. Require email code as the only first factor and mandatory TOTP with single-use backup codes. Disable passwords, public signups, enterprise/social login, impersonation, SMS and other recovery paths. Do not enable any email-only MFA reset. Configure a 60 minute session maximum, restricted origins, secure cookies and provider throttling. The site additionally denies pending, mismatched, impersonated, expired or non-MFA sessions. A provider account alone never grants access.

Use a dedicated PostgreSQL database with TLS verification. Apply database.sql once as owner and grant driver_web to a separate non-owner server login with no other privileges. Never expose this schema through a browser data API. Set DATABASE_URL for server use only, with verified TLS and a pooled endpoint. Back up the database, including images. Monitor storage for unpublished uploads. There is no automatic deletion of older image blobs.

Set CLERK_SECRET_KEY, NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY (public identifier only), EDITOR_EMAIL, EDITOR_ID and STUDIO_ORIGIN (exact HTTPS origin without trailing slash). Use branch-scoped Vercel preview variables and a stable preview alias. Use the provider-hosted invitation flow. During enrolment keep EDITOR_ID set to a nonmatching value until the invited, verified user and TOTP have been confirmed, then pin the immutable provider ID and redeploy. Never set a fallback identity. Public contact is independent.

Test with a development-only synthetic identity first. Verify restricted sign-up and actual email and TOTP challenges, invalid, reused and expired codes, revoked sessions, recovery code single use, logout, media isolation and cross-origin denial. Repeat with a different subject and an unverified email. A test account must never be enabled on the production instance. Complete a mobile draft, re-open, publish, archive and restore against the isolated database. Retain deployment protection. Do not log request bodies or authentication factors.

For loss of both factors, freeze access by removing the ID binding and revoke all sessions. Require live independent identity verification with Jaber via a previously established channel. Do not rely on email or an administrator override alone. Only after verification and explicit approval should the provider recovery procedure run. Require new TOTP, new backup codes and a fresh verified sign-in before restoring the binding.

## Evidence

[Season sheet](https://www.tsl-timing.com/file/?f=TOCA%2F2026%2F264103ptsbf4.pdf) printed 11 October 2026, checked against [standings](https://fiaformula4.com/standings/) on 25 December. The 30 scoring columns reconcile exactly to both totals. Blank scores in those completed columns contribute zero, independently of unknown positions. An unverified future points value must stay null.

Use the amended Donington National race 3 PDF (P7, rookie P2, six points) over the outdated aggregate P8. Use the official Silverstone National grid sheet for round 27, NC with zero laps. Rounds 13–15 reference Zandvoort final classifications and individual grid sheets. Class positions on unclassified entries remain blank. Final here means reviewed against the season-end records, subject to later official amendments. The linked original PDF caveats remain applicable.

[Official spotter guide, page 18](https://fiaformula4.com/api/media/file/2026-British-F4-Season-Guide-2.pdf#page=18) pairs #83 with @jab3ralsabah. The approved legacy photos, highlight link and public management address are retained. Reconfirm current contact consent and video availability before launch. No 2027 programme is assumed.
