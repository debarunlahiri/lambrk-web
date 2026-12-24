# Chat on the website

- The website cannot read or send end-to-end encrypted messages. That needs the Android app. The design is described in the Android project, `docs/ENCRYPTION.md`.
- Chats are encrypted by default once every member's app has a key, so most chats will not be readable on the web.
- The public policy pages are in `src/app/lambrk/`: privacy policy, security and encryption, terms, community guidelines and child safety. The Android app shows these same pages, so they must be deployed for app users to see changes.
