# Lean learning experience specification

**Status:** Agreed baseline for the preview and the next technical review  
**Scope:** Course navigation, lesson display, basic learning status and the boundary between preview and production implementation.

This specification deliberately keeps the first learning portal small. It defines an extensible study experience, not a requirement to build a full LMS before the basic experience is proven.

## 1. Product principles

1. One application and one shared Course → Module → Lesson structure.
2. The Study Library is a straightforward reading and reference area.
3. Courses guide learners through study material and link to relevant Library resources.
4. Guided and open navigation are simple course settings, not separate course architectures.
5. Facilitator-led is a delivery arrangement attached to a course offering or group, not a third course schema.
6. Use demonstration data to validate the preview. Do not build production services just to demonstrate UI behaviour.
7. Keep reflection content private by default.
8. Review the technical content model separately before designing or applying a database migration.

## 2. Course structure

All courses use the same hierarchy:

**Course → Module → Lesson → ordered content blocks**

A course has a title, description, audience, level, estimated duration, learning mode and modules. A module contains ordered lessons. A lesson has a title, objective, estimated time, optional prerequisites and an ordered list of content blocks.

A course may link to approved Study Library publications or chapters. A published course release should eventually pin the particular publication revision it uses. The learner opens the linked reading and returns to the same lesson. Do not duplicate an entire book inside a course.

## 3. Three learning experiences

### 3.1 Guided — default

- Present lessons in a recommended order.
- Provide previous/next navigation and show progress.
- Learners may select lessons freely unless an author has configured a prerequisite.
- Learners may revisit completed lessons.
- If a prerequisite is unmet, explain what is required and provide a clear route to it. Do not silently hide the lesson.

### 3.2 Open

- Let learners select any available lesson.
- Do not enforce the recommended order.
- Record viewed and completed status in the preview.
- Continue to display module and lesson structure so learners can understand the material.

### 3.3 Facilitator-led

- Uses the same course and module/lesson structure.
- A facilitator and optional schedule or target dates are attached to a group/course offering.
- A facilitator-led offering may use guided or open navigation.
- Learners may study ahead and revisit earlier material.

Guided/open is a navigation setting. Facilitator-led is a delivery arrangement. No separate course architecture is required. Facilitator groups, schedules and facilitator dashboards are out of scope for the preview milestone.

## 4. Learning status and completion

Keep three signals distinct:

| Status | Meaning |
| --- | --- |
| Viewed | The learner has opened the lesson. |
| Completed | The learner has confirmed the lesson after reading, subject to the simple completion setting. |
| Passed | The learner has passed a knowledge check or assessment, where one exists and has a pass condition. |

For the preview, record Viewed when a lesson opens. The default completion action is learner confirmation after reading. Knowledge checks show immediate correct/incorrect feedback and a Passed state where configured. A Passed result does not automatically mean the lesson is Completed unless the selected simple completion setting requires it.

### 4.1 Keep completion configuration small

The preview may demonstrate a small set of presets, not a general-purpose rule engine:

- **Reading + learner confirmation** — default.
- **Reading + learner confirmation + pass the lesson check** — optional preset for a lesson with a knowledge check.

Reflections and other activities remain optional in the preview. Do not implement arbitrary nested conditions, scoring workflows or a complex completion rules engine at this stage.

When a lesson has no assessment, Passed is not applicable. Do not represent it as failed.

## 5. Preview content block inventory

The preview should demonstrate all six categories using replaceable fictional data. Authors should eventually be able to add, remove and reorder blocks, but a production authoring interface is not part of this milestone.

| Category | Blocks to support in the content model |
| --- | --- |
| Teaching | Heading, paragraph, list, table, callout |
| Scripture and sources | Scripture reference, quotation, bibliography/source reference |
| Media | Image, diagram, video, audio, downloadable document |
| Reading | Study Library publication or chapter link |
| Interaction | Reflection, question, FAQ, knowledge check |
| Summary | Key points, further reading, lesson conclusion |

The preview should render representative examples of every category. Media blocks may use clearly labelled placeholders when no sample asset exists; no upload or media-management service is required.

Each block should have a stable ID, type, position and type-appropriate content. This is a front-end demonstration contract only. It is not yet proof that the SQL schema is correct.

## 6. Privacy and provider review boundaries

For the preview, keep reflections and feedback in browser-local demonstration storage, clearly labelled as such.

The future product should keep personal reflections private to the learner unless the learner explicitly submits a reflection for review. Learner feedback and requests for assistance should be separate from private reflections.

Facilitator monitoring should focus on enrolment, lesson progress, assessment results where relevant, learner-submitted questions/feedback and explicit requests for help. Discussion forums and broad activity surveillance are not part of the initial scope.

## 7. Preview scope: must demonstrate

- A Guided course and an Open course using the same data structure.
- Free lesson navigation except where an explicit prerequisite applies.
- Clear prerequisite explanations and a route to the prerequisite lesson.
- Viewed and Completed states, shown separately.
- Passed / not passed feedback for a knowledge check where one exists.
- The two simple completion presets described above.
- Representative demonstration content from all six block categories.
- A linked Study Library reading view that returns to the same lesson.
- Responsive display and clear module/lesson progress.

All sample content remains fictional and is not approved Church teaching.

## 8. Preview authoring boundary

A demo-only Content Studio is included to validate the author-to-learner workflow. It edits a private in-memory copy of the fictional sample data, supports block insertion/editing/reordering and uses the learner block renderer for its live preview. Local media files are represented using temporary browser object URLs only. These changes are not persisted and are discarded on refresh or reset.

The following production capabilities remain out of scope for this preview milestone:

- Real learner accounts or authentication.
- Shared/server-side learner progress or submission storage.
- Facilitator groups, enrolments or schedules.
- Production authoring, approval and publishing services, including persistent drafts and role-enforced review.
- Server-side media uploads, processing, storage and asset management.
- New production APIs or database-backed lesson delivery.
- Discussion forums, messaging or automated FAQ generation.

The existing read-only catalogue API routes and PostgreSQL connection foundation remain separate technical groundwork; the preview does not need to depend on them.

## 9. Separate technical content-model review

A preview can validate the navigation and user experience. It cannot prove that the proposed database relationships are correct.

Before designing a follow-up migration, perform a technical review of:

- Course navigation mode and where it belongs.
- Module/lesson ordering and prerequisite representation.
- Stable content block types, payloads, ordering and validation.
- Library publication revision and chapter references.
- Assessment definition, attempts and pass outcome.
- Minimal completion preset representation.
- Privacy boundaries for reflection, feedback and assistance request records.
- Media metadata references, without storing media binaries in PostgreSQL.

Check the proposed model against real example courses and every required block category. Only then design and review the migration. Do not apply the initial schema as if it already implements this specification.

## 10. Agreed implementation sequence

1. Reconcile the existing preview against this specification and the simple content template.
2. Improve the preview using replaceable demonstration data only.
3. Review and finalise the content model independently of the preview.
4. Design and review the database migration against the approved content model.
5. Implement APIs and connect real content.
6. Build authoring, review, publishing and authentication.
7. Add facilitator functionality when it is required.

This order keeps the demonstration useful while avoiding premature database and LMS complexity.
