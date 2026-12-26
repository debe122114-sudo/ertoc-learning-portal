# Practical content template: Study Library + Learning Platform

This guide defines a simple, repeatable way to prepare study content for the ERToc Learning Portal. Authors should focus on the material and its learning purpose, not on technical layout.

## 1. Two connected areas

- **Study Library** is the reading collection: approved books, publications, chapters and reference materials.
- **Courses** provide the guided or open study journey through modules, lessons, activities and assessments.
- A course links to the relevant Library publication revision and, where useful, a particular chapter. It does not copy the whole book into the lesson.
- A facilitator-led group uses the same course structure, with a facilitator and schedule.

The Library remains a straightforward reading experience. The course is where the teaching sequence and learner interaction happen.

## 2. Course structure

**Course → Module → Lesson → ordered content blocks and activities**

A course should include a title, summary, audience, level, learning outcomes, teaching/navigation policy and estimated duration. Each module has a short title and position. Each lesson has one focused objective, estimated time, ordered content blocks and completion requirements.

## 3. Teaching methods

| Learner experience | How it works |
| --- | --- |
| Guided learning (default) | Recommended lesson order, progress display, previous/next navigation, prerequisites where required and permission to revisit completed lessons. |
| Open study | All published lessons are selectable; no sequence is enforced, but viewed and completed progress is recorded. |
| Facilitator-led | A group has a facilitator and recommended schedule or target dates. Learners can study ahead and revisit earlier lessons. It uses the same course and module structure. |

Guided/open controls navigation. Facilitator-led controls the group delivery arrangement. A facilitator-led course can use either guided or open navigation.

## 4. Lesson content blocks

Authors can add, remove and reorder blocks in the lesson.

| Category | Block types |
| --- | --- |
| Teaching | Heading, paragraph, list, table, callout |
| Scripture and sources | Scripture reference, quotation, bibliography/source reference |
| Media | Image, diagram, video, audio, downloadable document |
| Reading | Study Library publication or chapter link |
| Interaction | Reflection, question, FAQ, knowledge check |
| Summary | Key points, further reading, lesson conclusion |

Each lesson block should have a stable ID, type, position and type-specific content. A lesson does not need every block. Use only the blocks that support its objective.

Video, audio, image and document files should be stored in managed asset storage. The database stores media metadata and a secure asset reference, not the binary file.

## 5. Completion requirements

Keep these concepts separate:

- **Viewed:** the learner has opened the lesson.
- **Completed:** the learner has met its configured completion requirements.
- **Passed:** the learner has passed an assessment with a pass requirement.

Authors can choose reading confirmation, reflection submission, activity completion, knowledge check, assessment pass or a combination. Default to reading and learner confirmation. Quizzes and reflections remain optional unless explicitly made requirements.

## 6. Reflection, FAQ and feedback

- Provider-authored FAQs appear in the relevant lesson.
- Learner reflection responses are private by default.
- A learner must explicitly submit a reflection for facilitator review before it becomes visible to the facilitator.
- Learner feedback should ask about lesson clarity and learning support.
- A learner can request assistance from the assigned facilitator.
- Repeated questions may be suggested as new FAQs, but a provider must review and approve each answer before publication.

Do not ask learners to put sensitive pastoral or personal information into ordinary lesson feedback.

## 7. Library links

1. An authorised editor creates and reviews a publication.
2. A publisher releases an approved revision.
3. The course author links that revision and optionally a chapter to a lesson.
4. The learner opens the reading view from the lesson.
5. The learner returns to the same lesson and position.

A published course release should pin a specific publication revision. A later edition must not silently change the reading material used by an existing course release.

## 8. Authoring and approval

Keep the workflow straightforward:

**Draft → Submit for review → Approved → Published**

Authors prepare content, reviewers check it, and publishers release approved revisions. The editor should support reordering modules, lessons and content blocks, and previewing the learner experience before submission.

## 9. Demonstration content and current limitations

Current sample publications, courses and lesson blocks are fictional interface examples only. They are not approved Church teaching.

The current preview stores completion, reflections and feedback in this browser only. It does not yet provide shared learner accounts, server-side completion rules, prerequisites, private reflection submissions, facilitator reporting, content editing, media uploads or authenticated publishing. The existing database migration is a starting foundation and requires a follow-up design to support this specification.
