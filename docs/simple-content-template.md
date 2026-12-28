# Simple content template: Study Library + Learning Platform

This is a practical guide for preparing sample or future approved learning content. The template is intentionally simple; it does not require authors to understand the underlying technology.

## 1. Keep the two areas distinct

- **Study Library:** straightforward reading of approved books, publications, chapters and references.
- **Courses:** guided or open study through modules and lessons.
- A lesson links to the relevant Library publication or chapter instead of copying a whole book.
- A facilitator-led group uses the same course structure, with an optional facilitator and schedule.

## 2. Course structure

**Course → Module → Lesson → ordered content blocks**

| Level | Suggested fields |
| --- | --- |
| Course | Title, description, audience, level, estimated duration, learning mode |
| Module | Title, short description, position |
| Lesson | Title, objective, estimated time, optional prerequisite, completion preset |
| Content block | Stable ID, type, position, block-specific content |

## 3. Learning modes

| Mode | Learner experience |
| --- | --- |
| Guided (default) | Recommended order, previous/next navigation and progress. Learners may move freely unless a prerequisite applies. |
| Open | Learners select any available lesson. The recommended structure remains visible. |
| Facilitator-led | Same course structure, with an assigned facilitator and optional schedule. The offering uses either Guided or Open navigation. |

## 4. Completion presets

Keep the initial options small:

- **Reading + learner confirmation** (default).
- **Reading + learner confirmation + pass the lesson check** (optional, for lessons with a knowledge check).

Show these states separately:

- **Viewed:** lesson opened.
- **Completed:** completion requirements satisfied and learner confirmed.
- **Passed:** knowledge check or assessment passed, when one exists.

A quiz or reflection is optional unless the author chooses the second completion preset or otherwise marks a supported requirement for the preview. Do not infer completion from simply opening a lesson.

## 5. Six content categories

Authors can arrange blocks in the order that makes sense for the lesson.

| Category | Available block types |
| --- | --- |
| Teaching | Heading, paragraph, list, table, callout |
| Scripture and sources | Scripture reference, quotation, bibliography/source reference |
| Media | Image, diagram, video, audio, downloadable document |
| Reading | Study Library publication or chapter link |
| Interaction | Reflection, question, FAQ, knowledge check |
| Summary | Key points, further reading, lesson conclusion |

Not every lesson needs every block. Use only what supports its objective. The Content Studio can preview locally selected sample files and includes an alternative-text field for images and diagrams; production media uploads, storage and asset management come later.

## 6. Library reading links

1. An approved publication is available in the Study Library.
2. A lesson links to the relevant publication and optional chapter.
3. The learner opens the reading view from the lesson.
4. The learner returns to the same lesson and position.

When backend publishing is implemented, a published course release should pin a specific approved publication revision so later editions do not silently change existing course material.

## 7. Privacy and feedback

In the future authenticated platform, learner reflections are private by default. A learner must explicitly submit one for facilitator review. Feedback about lesson clarity and requests for assistance are separate records, not a substitute for private reflection.

## 8. Content Studio demonstration

The preview now includes a **Content Studio** screen for testing the authoring experience with fictional sample data.

An editor can:

- Select a sample course and edit its title and description.
- Add modules and lessons, and edit lesson objectives, estimated time and the simple completion preset.
- Add, edit, remove and reorder the supported content blocks across all six categories.
- Add image, diagram, video, audio and document blocks; enter an asset URL or select a local file for an in-tab preview.
- Link a lesson block to one of the sample Study Library publications and chapters.
- Work through three focused views—Structure, Edit lesson and Preview—rather than showing all three workspaces side by side.
- See a live learner preview that uses the same block renderer as the student-facing lesson page.

**Demo limits:** edits are kept only in React memory for the current browser session. Refreshing or resetting the demo restores the original sample data. Selecting a local file creates a temporary browser preview URL; it does not upload the file, persist it, or create an Azure asset. There is no login, role enforcement, review workflow, save-to-database, approval or publish action.

The Content Studio is a usability prototype for the author-to-learner workflow, not a production authoring or publishing system.

## 9. Current preview limitations

The preview uses fictional sample data and browser-local state. The Content Studio is a temporary authoring demonstration, not a production authoring system or LMS. It does not provide real learner accounts, shared progress, facilitator groups, production submission storage, media uploads or database-backed lesson delivery.

The preview validates display and navigation only. The database content model must be technically reviewed separately before a new migration is designed.
