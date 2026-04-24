# Firebase Security Specification - AuraJournal

## Data Invariants
1. A user can only access their own profile.
2. A user can only read and write their own journal entries.
3. A user can only submit and view their own help queries.
4. Timestamps (`createdAt`) must be server-generated.
5. `ownerId` (implicit in path `/users/{userId}`) must match the authenticated user.

## The "Dirty Dozen" Payloads (Denial Expected)
1. **Identity Spoofing**: Attempt to write to `/users/someone_else_uid`.
2. **Path Poisoning**: Document ID with 2KB of random characters.
3. **Cross-User Leak**: Authenticated User A tries to `get` `/users/UserB/entries/entry1`.
4. **Schema Bypass**: Journal entry without `category`.
5. **Type Poisoning**: `sentiment` as a boolean instead of string.
6. **Immutable Violation**: Attempt to update `joinedAt` on UserProfile.
7. **Future Dating**: `createdAt` set to a future date instead of `request.time`.
8. **Shadow Field**: `is_admin: true` injected into UserProfile.
9. **Unverified Email**: authenticated user without verified email attempting to `create` an entry.
10. **Query Scraping**: `list` on `/users/{any}/entries` without a user filter.
11. **Orphaned Write**: Creating an entry where the parent `/users/{userId}` doesn't exist.
12. **Massive Payload**: Posting an entry with 2MB of text.

## Test Runner (Logic)
- Use standard Firebase Emulator tests (simulated).
- All payloads above MUST return `PERMISSION_DENIED`.
