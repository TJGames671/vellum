# Security Specification — Vellum AI Studio

## 1. Data Invariants
1. All user preferences, personality profiles, chat threads, and messages are strictly private to the authenticated owner (`request.auth.uid == userId` and `email_verified == true`).
2. `ownerUid`, `threadId`, and `createdAt` are immutable after document creation.
3. All `createdAt` and `updatedAt` timestamps must match Firestore server `request.time`.
4. Every subcollection message requires its parent thread to exist and belong to the same owner (`get(...)`).
5. Every string and array field enforces strict `.size()` bounds to prevent resource exhaustion.
6. Shared web-learned knowledge in `/shared_knowledge/{knowledgeId}` contains zero PII, requires `visibility == 'shared'`, enforces strict schema validation and immutable `contributorUid`/`createdAt`/`query` on updates, and forbids client deletion.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated read**: Anonymous client reads `/users/u1/threads/t1` -> `PERMISSION_DENIED`.
2. **Cross-user profile read**: Authenticated `u2` reads `/users/u1/profile/preferences` -> `PERMISSION_DENIED`.
3. **Unverified email write**: Authenticated user with `email_verified: false` creates a thread -> `PERMISSION_DENIED`.
4. **UID spoofing on create**: Authenticated `u2` creates `/users/u2/threads/t1` with `ownerUid: "u1"` -> `PERMISSION_DENIED`.
5. **Shadow field injection**: Authenticated `u1` creates profile with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **Immutable ownerUid mutation**: Authenticated `u1` updates thread changing `ownerUid` to `"u2"` -> `PERMISSION_DENIED`.
7. **Immutable createdAt mutation**: Authenticated `u1` updates thread changing `createdAt` -> `PERMISSION_DENIED`.
8. **Client-forged timestamp**: Authenticated `u1` creates message with hardcoded past `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Oversized corpus / prompt poisoning**: Authenticated `u1` writes a 100KB `customCorpus` string -> `PERMISSION_DENIED`.
10. **Invalid path ID poisoning**: Authenticated `u1` creates thread at ID `"../../evil"` -> `PERMISSION_DENIED`.
11. **Unbounded array injection**: Authenticated `u1` writes 50 items into `interests` -> `PERMISSION_DENIED`.
12. **Orphan message write**: Authenticated `u1` creates message under non-existent `threads/missing` -> `PERMISSION_DENIED`.
13. **Shared knowledge query/contributor tampering**: Authenticated `u2` updates `/shared_knowledge/k_1` trying to alter `query`, `contributorUid`, `createdAt`, or inject extra fields -> `PERMISSION_DENIED`.
14. **Shared knowledge delete attempt**: Authenticated user tries to delete `/shared_knowledge/k_1` -> `PERMISSION_DENIED`.
