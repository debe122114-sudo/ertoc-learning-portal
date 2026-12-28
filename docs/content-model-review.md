# Technical content-model review

**Status:** Review of the existing foundation against the agreed lean preview specification  
**Purpose:** Identify what is already represented, what is missing, and the decisions required before designing a follow-up migration.  
**This document is not a migration script or a claim that the database is ready for production.**

## 1. Review conclusion

The existing schema is a useful starting foundation. It already has the main publication, course-release, module, lesson, enrolment, progress and assessment relationships.

It does **not** yet represent the agreed learning experience completely. In particular, it is missing guided/open navigation policy, lesson prerequisites, a simple completion preset, lesson-level Library references, and a persisted distinction between Viewed, Completed and Passed. Its content-block type lists also cover only part of the six-category content model.

Keep the database lean. Most display blocks should remain typed content records using the existing content-block tables and validated JSON content. Do not create a separate SQL table for every visual block. Use relational tables where the relationship needs integrity, version pinning, permissions or reliable querying.

## 2. What the existing schema already represents

| Existing table or relationship | Current capability | Review |
| --- | --- | --- |
| study_publications | Publication identity, title, summary, category and status | Good foundation |
| publication_revisions | Numbered, reviewable and publishable revisions | Good foundation |
| publication_chapters | Ordered chapters within a revision | Good foundation |
| publication_content_blocks | Ordered publication content with JSON payload | Good foundation, block taxonomy needs alignment |
| courses | Course identity, description, level, estimated time and delivery mode | Needs a distinct navigation policy |
| course_releases | Versioned course releases | Good foundation |
| course_modules | Ordered modules within a release | Good foundation |
| course_lessons | Ordered lessons with summary and estimated time | Needs an explicit learning objective/prerequisite/completion model |
| lesson_content_blocks | Ordered lesson blocks with JSON payload | Good foundation, block taxonomy needs extending |
| course_publication_links | Pins a publication revision to a course release | Good course-level reference; not lesson/chapter-specific |
| assessments, assessment_items, assessment_attempts | Lesson assessments, question types, answer data and scores | Useful starting point for knowledge checks |
| lesson_progress | Per-enrolment lesson status, first-opened time and completion time | Partly supports Viewed and Completed |
| learning_groups, enrolments | Facilitator/group and learner enrolment relationships | Foundation for later facilitator work |
| app_users, app_roles, user_roles | User and scoped role concepts | Schema foundation only; authentication and enforcement are not implemented |

## 3. Gaps against the agreed learning model

### 3.1 Navigation and teaching modes

The current courses.delivery_mode values (self_paced, facilitated, blended) describe delivery arrangements. They do not express whether lesson navigation is Guided or Open.

The agreed model needs two separate concepts:

- **Navigation policy:** Guided or Open.
- **Delivery arrangement:** self-paced or facilitator-led/group-based, with optional scheduling later.

A facilitator-led group must continue to use the same course release and lesson structure. The follow-up model should add the smallest clear navigation setting without creating a second course architecture.

### 3.2 Prerequisites

There is no lesson prerequisite relationship in the current schema.

A prerequisite should refer to another lesson in the same published course release. The technical design must prevent circular prerequisite chains and should validate that referenced lessons belong to the same release. The preview needs only a simple example; the database design should preserve referential integrity.

### 3.3 Viewed, Completed and Passed

The current lesson_progress table has first_opened_at, completed_at and statuses not_started, in_progress, completed.

- first_opened_at can support Viewed.
- completed_at can support Completed after a valid learner confirmation.
- Passed is not currently represented as a clear lesson/assessment outcome.

The assessment tables store attempts and scores, but the schema does not define a standard pass threshold or pass outcome. The next design should determine how assessment settings define the threshold and how a successful attempt is represented. Do not conflate a quiz pass with lesson completion.

The preview's simple completion presets do not require a complex rule engine. The database design should preserve that simplicity.

### 3.4 Content-block taxonomy

The current publication_content_blocks.block_type supports:

paragraph, heading, quote, scripture_reference, source_reference, image, list, callout

The current lesson_content_blocks.block_type supports those types plus:

video

The agreed six-category model also includes:

- **Teaching:** table.
- **Media:** diagram, audio and downloadable document.
- **Reading:** a Library publication/chapter reference.
- **Interaction:** FAQ, reflection/activity and question.
- **Summary:** key points, further reading and lesson conclusion.

The taxonomy is therefore incomplete. The technical design should distinguish a block's type from its category and define validated payload shapes. The same conceptual block may be useful in both publication and lesson content, but a Library link should retain a real relationship to its publication revision and chapter rather than relying only on a free-form URL inside JSON.

A single ordered content-block table with a controlled type and validated JSON payload remains appropriate for display-oriented blocks. Keep relational references for content that needs version pinning or integrity.

### 3.5 Library links

course_publication_links already links a course release to a specific publication_revision_id. This is a useful version-pinning foundation.

It does not identify:
- The lesson where a reading is recommended.
- The optional chapter within the pinned revision.
- The reason/label for the link, such as recommended or required reading.

The next design should preserve course-level recommended reading and add the minimum relationship needed for lesson-level reading references. A link must point to a chapter belonging to the selected revision when a chapter is specified.

### 3.6 Assessments and completion presets

The existing assessment model has a useful separation between assessment, question items and learner attempts. It already lists multiple choice, multiple select, short answer and true/false item types.

It still needs a clear definition of:
- Which assessment is the lesson's knowledge check.
- Whether it is optional or required for the selected completion preset.
- The pass threshold and how a Passed outcome is calculated.
- Whether the learner may retry and which attempt determines the visible pass state.

For the first implementation, keep only two completion presets:

1. Reading + learner confirmation (default).
2. Reading + learner confirmation + pass the lesson check.

Do not add arbitrary nested rules or a generic workflow engine.

### 3.7 Privacy and learner responses

There are currently no dedicated records for reflection submissions, learner feedback or assistance requests.

When these are eventually introduced, keep them conceptually separate:
- A private reflection stays visible to the learner unless the learner explicitly submits it for review.
- Lesson feedback concerns clarity and learning support.
- An assistance request is a deliberate request for facilitator help.

Do not make reflection text visible to facilitators by default. The preview's browser-local notes and feedback do not prove the database model or access policy.

### 3.8 Media

The current lesson block type includes video, and publication/lesson block payloads can hold metadata. There is no media asset management model.

For the near term, the schema review should define only the metadata and stable asset reference the application will need. Actual files should live in managed object storage, not in PostgreSQL. Upload workflows, processing, captions and secured delivery can be implemented later.

### 3.9 Enrolment uniqueness edge case

The enrolments table has a unique constraint over (learner_id, course_release_id, learning_group_id). In PostgreSQL, ordinary unique constraints allow multiple rows when a constrained value is NULL; therefore, the constraint does not guarantee only one self-paced enrolment when learning_group_id is null.

Before implementation, choose a PostgreSQL-compatible uniqueness strategy for self-paced enrolments versus group enrolments. This is a technical integrity issue in the current schema, separate from the preview.

## 4. Recommended lean modelling principles

1. Keep one course-release hierarchy: Course → Module → Lesson → ordered content blocks.
2. Represent Guided/Open as a navigation policy, separate from facilitator delivery.
3. Keep Facilitator-led groups as later delivery records attached to the same course release.
4. Use stable IDs and positions for modules, lessons and blocks.
5. Use a small completion preset rather than a general rule engine.
6. Keep Viewed, Completed and Passed distinct.
7. Reuse typed content-block records with validated payloads for display-only blocks.
8. Use relational links for prerequisites and Library revision/chapter references.
9. Keep learner reflections, feedback and assistance requests separate, with explicit privacy/visibility rules.
10. Store media metadata and object-storage references only; never store large media binaries in PostgreSQL.

## 5. Decisions to settle before a migration is designed

The next technical design should settle these points with representative sample courses:

- Is navigation policy fixed on a course release so a published course keeps its behaviour, or can the course owner change it for all releases?
- Does a lesson allow one prerequisite or several? The schema should support the intended authoring behaviour without permitting cycles.
- Is the lesson objective a dedicated field or a block? The learner view needs a reliable objective separate from body content.
- Which block types are shared between Library chapters and lessons, and which are specific to lessons?
- What exact data identifies a Library publication revision and optional chapter link from a lesson?
- How does a quiz pass threshold produce a Passed outcome, and which attempt is authoritative?
- Does the default completion confirmation need only a learner action, or is any additional acknowledgement required?
- What privacy choice is recorded when a learner explicitly submits a reflection for facilitator review?

This is the content-model review stage. It deliberately stops before specifying SQL columns, indexes or a migration script.

## 6. Implementation order remains unchanged

1. Reconcile and improve the preview with demonstration data.
2. Review and finalise the content model (this document).
3. Design and review the database migration.
4. Implement APIs and connect real content.
5. Build authoring, publishing and authentication.
6. Add facilitator functionality when required.

The initial migration should not be applied as if it already satisfies the agreed learning experience. A reviewed follow-up migration will be required before real content and learner records rely on this model.
