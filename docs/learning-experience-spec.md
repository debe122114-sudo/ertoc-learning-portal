# Learning experience specification

**Status:** Agreed product direction for the next design and implementation phase  
**Scope:** Learner navigation, lesson content, completion, privacy and facilitator review  
**Important:** This is a product specification. It does not claim that the current preview or database already implements every requirement.

## 1. Product principles

1. One application and one shared course structure.
2. Keep the Study Library a straightforward reading and reference area.
3. Keep the guided study journey inside Courses.
4. Let course providers select a teaching method without creating separate kinds of courses.
5. Make completion meaningful, configurable and transparent.
6. Keep personal reflections private unless the learner explicitly submits them for review.
7. Give facilitators information that helps them support learning, not an unnecessary surveillance view.
8. Keep the authoring process simple enough for non-technical course providers.

## 2. Shared course structure

All teaching methods use the same hierarchy:

**Course → Module → Lesson → ordered content blocks and activities**

A course contains its title, description, audience, level, outcomes, estimated duration and publication status. Modules group related lessons. A lesson has a focused objective, estimated time, ordered blocks, optional resources and configurable completion requirements.

A course release is a published, versioned snapshot. It pins the specific approved Library publication revisions used by that release. A later publication revision must not silently alter an already-published course release.

## 3. Teaching methods and delivery settings

The learner-facing product offers three experiences:

### 3.1 Guided learning — default

- Present modules and lessons in a recommended sequence.
- Show overall and module-level progress.
- Provide previous and next lesson navigation.
- Permit learners to revisit completed lessons.
- Support prerequisites configured by the author.
- Allow access to a lesson when its prerequisites are met.
- When a prerequisite is not met, explain what is required and provide a clear route to it. Do not silently hide the lesson.

This suits structured studies where concepts build progressively.

### 3.2 Open study

- Make all published modules and lessons available for selection, subject to course enrolment and access permissions.
- Do not require learners to follow the recommended order.
- Record viewed and completed progress for each lesson.
- Continue to show the suggested order as guidance, not a restriction.

This suits reference-led and independent study.

### 3.3 Facilitator-led learning

- Use the same course, module and lesson hierarchy.
- Offer a cohort or learning group with an assigned facilitator.
- Display the facilitator's recommended schedule, session dates and target dates.
- Allow learners to study ahead and revisit earlier material.
- Show facilitators the progress of learners assigned to their groups.
- Support a course using either guided or open navigation within its facilitator-led offering.

**Implementation modelling:** guided/open is a navigation policy; facilitator-led is a scheduled group delivery arrangement. The user interface may present these as three teaching choices, but the data model should keep the concepts separate. This avoids duplicating course structures and allows a facilitator-led group to use either guided or open navigation.

The current SQL courses.delivery_mode field (self_paced, facilitated, blended) only describes delivery arrangements. It does not yet represent guided versus open navigation. A future migration should add a clear navigation policy rather than overloading the existing field.

## 4. Navigation, prerequisites and progress

The course overview should show:

- Course title, description, outcomes and estimated duration.
- Teaching method and, where relevant, facilitator or group schedule.
- Overall progress.
- Modules, lesson titles and each lesson's status.
- Recommended reading and supporting resources.
- A clear Continue learning action.

Each lesson should show its position in the course, objective, estimated time, status, previous/next links and a route back to the course overview.

A learner can select any lesson that is available under the selected course policy. Prerequisites are explicit rules, not hidden navigation.

### 4.1 Three distinct learning signals

Do not treat opening a lesson as proof of completion or understanding.

| Signal | Meaning | How it is recorded |
| --- | --- | --- |
| Viewed | The learner has opened the lesson | First-viewed timestamp and, optionally, last-viewed activity |
| Completed | The learner has met the configured completion requirements | Completion timestamp and rule evaluation |
| Passed | The learner has passed an assessment that has a pass requirement | Assessment attempt result and pass threshold |

These signals are related but not interchangeable. A lesson with no graded assessment should show Passed as not applicable, not as a failure.

The existing lesson_progress table has first_opened_at, completed_at and a status of not_started, in_progress or completed. This gives part of the foundation, but a distinct assessment pass result and the configured completion rules still need to be connected to learner progress.

## 5. Configurable completion requirements

Authors choose the requirements for each lesson. Supported rule components should include:

- Reading and learner confirmation.
- Required reflection submission.
- Required activity completion.
- Required knowledge check.
- Required assessment pass.
- A selected combination of the above.

**Default:** reading and learner confirmation are sufficient. Reflection and quizzes are optional unless an author explicitly makes them requirements.

The learner should be told what is required before starting and what remains outstanding. The application should not show a lesson as completed merely because it was opened.

Completion requirements should be represented as structured data and evaluated on the server after authentication is implemented. The interface must not be the authority for marking work complete.

## 6. Content block system

A lesson is composed from ordered, reusable blocks. Authors can add, remove and reorder blocks. Each block has a stable ID, a type, its position and type-specific content.

The six content categories are:

| Category | Block types |
| --- | --- |
| Teaching | Heading, paragraph, list, table, callout |
| Scripture and sources | Scripture reference, quotation, bibliography/source reference |
| Media | Image, diagram, video, audio, downloadable document |
| Reading | Study Library publication or chapter link |
| Interaction | Reflection, question, FAQ, knowledge check |
| Summary | Key points, further reading, lesson conclusion |

The first implementation should support the most useful blocks consistently: headings and paragraphs, lists, callouts, quotations and sources, Library links, FAQs, reflection activities and knowledge checks. Images and diagrams should follow as a natural extension. Audio and downloadable documents belong in the content model, but full upload and media-management workflows can be deferred. Video playback can be supported before a complete author upload workflow is available.

### 6.1 Media handling

The database stores media metadata and a reference to a managed asset; it should not store uploaded video or audio binaries. A later media service should support permissions, file validation, size limits, processing, captions/transcripts and access-controlled delivery as appropriate.

Do not treat an arbitrary user-supplied URL as a trusted uploaded asset.

### 6.2 Library links

A lesson-level reading block should reference the publication revision and optional chapter it supports. The learner opens it in a reading view and returns to the exact lesson and position.

A course-level list of recommended resources may also be shown on the course overview. Lesson-level references add context at the point they are relevant. Do not copy full book content into each lesson.

## 7. Activities, assessments, FAQs and feedback

### Activities and reflections

Activities can be optional or required. Reflection responses are private to the learner by default. A learner must explicitly choose to submit a reflection for facilitator review. Store the privacy/visibility choice with the submission and enforce it on the server.

Do not make personal or pastoral reflection visible to facilitators by default.

### Knowledge checks and assessments

Knowledge checks may be ungraded and provide immediate explanatory feedback. Formal assessments may have attempts, scores, pass thresholds and review settings. A course author decides whether an assessment pass is required for lesson or course completion.

### FAQs and common questions

Course providers author and review FAQs. Learners see the answers in the context of the relevant lesson.

A future workflow may group repeated learner questions or feedback into suggestions for new FAQs. A provider must review and approve a suggested answer before it is published. Learner comments must never become official answers automatically.

### Learner feedback and assistance requests

Collect feedback about lesson clarity and learning support. A learner may submit a request for assistance to the assigned facilitator. Keep this separate from private reflection content.

## 8. Facilitator and provider review

Facilitator views should be scoped to the facilitator's assigned groups and learners. They should focus on:

- Enrolled learners and group membership.
- Lesson viewed/completed status and overall progress.
- Learners who may need follow-up based on a transparent, configurable inactivity or progress rule.
- Assessment outcomes where the course uses assessments.
- Learner-submitted questions, feedback and assistance requests.
- Reflections only where the learner explicitly submitted them for review.

Avoid intrusive activity tracking. Do not expose private reflections, unrelated account data or information outside the facilitator's assigned scope. Where possible, show learning trends and common difficulty areas in aggregate.

## 9. Authoring and publishing workflow

The authoring workspace should let an authorised provider:

1. Create or edit a course.
2. Choose the navigation policy and optional facilitator-led delivery arrangement.
3. Create, rename and reorder modules and lessons.
4. Set each lesson's objective and estimated time.
5. Add, remove and reorder content blocks.
6. Link approved Library publications and chapters.
7. Configure FAQs, activities, questions and completion requirements.
8. Preview the learner experience at desktop and mobile sizes.
9. Submit the course for review and respond to review comments.
10. Publish a versioned course release.

Keep the workflow:

**Draft → Submit for review → Approved → Published**

Authors prepare content, reviewers check it, and publishers release approved revisions. Apply these permissions server-side and keep an audit trail.

## 10. Current implementation versus target

The current front end is a demonstration using in-file sample course and publication data. It demonstrates course navigation, lesson content blocks, a reading panel, sample video slot, FAQs, text reflections, multiple-choice checks, browser-local progress and feedback review.

The current SQL migration provides an initial foundation for users and roles, Library publications and revisions, course releases, modules, lessons, content blocks, learning groups, enrolments, lesson progress and assessment attempts. The read-only course and publication API routes exist.

Important gaps between the demonstration and the database/API foundation:

- Learner pages do not yet load course and publication records from the API.
- The database lesson_content_blocks.block_type list does not yet match the full front-end block inventory.
- Lesson-level Library reading references need a persisted relationship to a publication revision and chapter.
- FAQ content, structured activity definitions and learner activity submissions need data structures.
- Learner feedback and assistance requests need dedicated records and access policies.
- Completion policies and prerequisite relationships need to be designed.
- Assessment pass thresholds and passed-state reporting need to be defined.
- The current schema does not yet provide media asset management.
- Authentication, role enforcement, authoring writes and shared learner progress are not enabled.
- The current browser-local demo data is not shared across devices or accounts.

Do not apply the existing initial migration to production learner data as though it implements this specification. Prepare and review a follow-up migration first.

## 11. Recommended implementation sequence

### Phase A — Finalise the experience model
- Approve the teaching mode and navigation policy model.
- Define viewed, completed and passed states.
- Define completion rule combinations and prerequisite behaviour.
- Confirm the content block inventory and privacy rules.

### Phase B — Upgrade the preview
- Make guided and open navigation selectable in sample courses.
- Show module and lesson status clearly.
- Add visible prerequisite explanations.
- Demonstrate configurable completion rules.
- Add lesson summary and the remaining essential content block layouts.
- Keep learner interaction and provider preview data clearly labelled as local demonstration data.

### Phase C — Align backend and database
- Design the next SQL migration for navigation policy, prerequisites, completion rules, lesson-level Library links, FAQs, activities, feedback, assistance requests and media metadata.
- Add APIs to load the complete published course release and its ordered lesson blocks.
- Add server-side progress and activity endpoints after authentication is ready.
- Preserve publication revision pinning.

### Phase D — Secure accounts and authoring
- Implement authentication and server-side role/scope checks.
- Build course authoring, review, approval and publishing.
- Add audit history.
- Store learner progress and submissions on the server.

### Phase E — Facilitator support and media
- Add cohorts, schedules, group-scoped facilitator reporting and assistance requests.
- Add managed video, image, audio and document workflows as required.
- Add aggregate question and feedback insights with provider moderation.

## 12. Deferred features

Discussion forums are deferred. They require moderation, privacy, safeguarding and escalation processes beyond the first learning experience.

Full audio and document upload management can also be deferred, while keeping the content model ready for those block types.
