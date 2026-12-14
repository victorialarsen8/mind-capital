# App Privacy nutrition label

These answers match what the app stores. Nothing here is used for tracking. Nothing is sold. There are no ads.

| Data type | Collected | Linked to the user | Used for tracking | Purpose |
| --- | --- | --- | --- | --- |
| Email address | Yes | Yes | No | App functionality (the account) |
| Name | Yes | Yes | No | App functionality |
| User ID | Yes | Yes | No | App functionality |
| Other user content | Yes | Yes | No | Journal, voice notes, saved items, exercises, mentor messages the member chooses to keep |
| Product interaction | No | | | |
| Advertising data | No | | | |
| Location | No | | | |
| Contacts | No | | | |
| Photos or videos | No | | | |
| Audio data | Yes, only if the member records a voice note | Yes | No | App functionality |
| Health | No | | | |
| Financial info | No | | | |
| Browsing or search history | No | | | Journal search looks through that member’s own notes. It is not stored as a marketing history. |
| Device ID | No | | | |
| Push token | Yes, only if reminders are turned on | Yes | No | App functionality (delivering the daily thought) |

Third parties that process data only to run the app, not to track:

- Vercel hosts the site.
- Turso stores the database.
- Expo’s push service delivers phone reminders when a token is registered.
- A language-model provider receives a prompt only when the member sends a mentor message and a provider is configured. A journal excerpt is included only if the member allows it for that message.
- Resend or an SMTP server sends email only when email is configured and the member has allowed it.

Password: stored as a scrypt hash, not as the password itself. Do not declare the password as collected content.
