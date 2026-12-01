---
name: save-client-message
description: Save a message that was just pasted into the chat about hub-kit. Use whenever the user says save this, save it, or save this message, right after pasting text, a file, or a link.
---

This repo has no end client of its own; "client message" here means any message from Fabian or
whoever is directing the kit's work, pasted into the chat.

Take the message just pasted into the chat, not anything from before it.

Write it to `.dev/conversation/YYYY-MM-DD-HHMM-client.md` using the current date and time.

If a file was attached (PDF, image, Word doc), save it next to that file as
`.dev/conversation/YYYY-MM-DD-HHMM-client-<name>.<ext>`.

If a link to a living doc was shared instead (Google Doc, Figma, Notion), do not copy its
content. Record only the link and the date in the conversation file, since the content can
change after it is shared.

If the message describes a new feature or kit-wide change, the plan for it goes in
`.dev/plans/features/<feature>.md`, written by Claude and referencing the message as the
source, not a raw copy of it.

Then check the message for any open design question. For each one found, add an entry to
`.dev/OPEN-ITEMS.md` using its existing entry shape, with status `open`. Do not add an entry
that already exists.

Report only the filename saved and the entries added, or that there were no questions. No extra
summary of the message.
