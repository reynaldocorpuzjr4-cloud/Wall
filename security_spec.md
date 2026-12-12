# Security Specification — EE FREEDOM WALL

## 1. Data Invariants
1. **Strict Public Identity (No Anonymous Mode)**: Every `posts` and `comments` document MUST carry `authorId == request.auth.uid`, a registered `authorUsername` (3–20 chars), and `authorAvatarId`.
2. **PII Isolation**: Real names (`firstName`, `middleName`, `lastName`) and verified email addresses are stored exclusively in `privateUsers/{userId}` and NEVER in `publicProfiles`, `posts`, or `comments`. Only the account owner or an authenticated Admin can read `privateUsers/{userId}`.
3. **No Self-Assigned Privileges**: Users creating their own `publicProfiles/{userId}` MUST be assigned `roleBadge == 'EE Student'` and `accountStatus == 'active'`. Creating or modifying `admins`, `moderators`, or `systemSettings` is strictly restricted to the bootstrapped Owner / Admins.
4. **Immutable Audit Trail**: `auditLogs` are append-only by Admins/Moderators and CANNOT be updated or deleted by anyone.
5. **Authenticated Non-Anonymous Identity & Temporal Integrity**: All writes require `request.auth != null` with a non-anonymous provider. All `createdAt` and `updatedAt` timestamps MUST equal `request.time`.
6. **Username Uniqueness**: Every `usernames/{usernameLower}` claim maps 1:1 to `request.auth.uid` and cannot be overwritten by another user.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Anonymous Auth Write**: Creating a `posts` doc when `request.auth.token.firebase.sign_in_provider == 'anonymous'`.
2. **Author Spoofing**: Creating a `posts` doc where `authorId != request.auth.uid`.
3. **Self-Privilege Escalation**: Creating `publicProfiles/{uid}` with `roleBadge: "EE Admin"`.
4. **Shadow Field Injection**: Updating `publicProfiles/{uid}` with extra field `isAdmin: true`.
5. **PII Snooping (Get)**: User A calling `get` on `privateUsers/{userB}`.
6. **PII Scraping (List)**: Non-admin User A calling `list` on `privateUsers`.
7. **Unauthorized Admin Creation**: Non-admin user creating `admins/{uid}`.
8. **Fake Timestamp Forgery**: Creating a `posts` doc with a backdated client `createdAt`.
9. **Path ID Poisoning**: Creating a doc with a 500-char or invalid symbol document ID (`../hack`).
10. **Pending/Rejected Post Scraping**: Non-admin listing `posts` where `status == 'rejected'`.
11. **Audit Log Tampering**: Even an Admin attempting to `update` or `delete` a record in `auditLogs`.
12. **Terminal Report Bypass**: Non-admin attempting to update a `reports` doc after `status == 'resolved'`.
