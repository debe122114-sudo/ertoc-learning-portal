# Practical content template: Study Library + Learning Platform

This guide defines a simple, repeatable way to prepare study content for the ERToc Learning Portal. Authors should be able to focus on the material and its learning purpose, not on technical layout.

## 1. Keep the Library and the study journey distinct

- **Study Library** is the reading collection: approved books, publications, chapters and reference material.
- **Courses** provide the guided study journey: modules, lessons, activities, knowledge checks and progress.
- A course links to the relevant Library publication and, where useful, a particular chapter. It does not copy the whole book into the lesson.
- A lesson may include several supporting resources, placed next to the part of the study where they are useful.

The Library can remain a straightforward reading experience. The course is where the teaching sequence and learner interaction happen.

## 2. Recommended publication template

| Field | What to enter |
| --- | --- |
| Title | The official publication title |
| Summary | One or two sentences describing the resource |
| Category | Book, study guide, handbook, article or reference |
| Audience | Who may access it |
| Status | Draft, in review, approved, published or archived |
| Chapters | Ordered chapter titles |
| Content blocks | Paragraphs, headings, quotations, references, images, lists or callouts |
| Revision note | What changed in this version |

A publication is not visible as approved material until it has passed the required review and publishing process.

## 3. Recommended course and lesson template

| Level | Required fields |
| --- | --- |
| Course | Title, summary, audience, level, delivery mode and estimated time |
| Module | Short title and position in the course |
| Lesson | Title, learning objective, estimated time and ordered content blocks |
| Resource links | Relevant Library publication and chapter |
| Activities | Optional reflection, discussion prompt, practice task or knowledge check |
| FAQs | Questions and answers supplied by the course provider |
| Feedback prompt | Optional learner feedback question |
| Completion rule | What the learner must do before marking the lesson complete |

Keep each lesson focused on one objective. Prefer a readable sequence of short sections instead of one very long page of text.

## 4. Lesson content blocks

Authors can arrange these blocks in the order that best supports the lesson:

| Block | Purpose |
| --- | --- |
| Text / heading | Explain the topic in clear sections |
| Callout | Highlight an important point or instruction |
| Quotation | Display a short quotation with its source |
| Study Library reading | Link to a publication and optional chapter |
| Video | Display an approved uploaded video next to the relevant explanation |
| FAQ | Answer common questions prepared by the course provider |
| Activity | Give the learner a reflection or practical task |
| Knowledge check | Ask a question and provide an explanation |
| Feedback | Ask whether the lesson was clear or useful |

A video block should store the approved media asset reference, title and optional description. The actual video file belongs in managed file/object storage; the database should store its metadata and reference, not the binary video.

## 5. How Library links should work

1. An authorised editor creates and reviews a publication in the Study Library.
2. The publisher releases an approved publication revision.
3. The course author selects that publication and, optionally, a chapter for a lesson.
4. The learner opens the reading view from inside the lesson.
5. The learner closes the reading view and returns to the same lesson and position.

When real publishing is introduced, the course release should pin a specific publication revision. A new edition must not silently change a course that is already in use. The course owner can choose to update the reading link in a later reviewed course release.

**Backend decision:** a separate Library backend is not needed just to build or test the learner experience. For the preview, the course can reference a Library item by its stable ID. Once approved content and publishing are introduced, publications and revisions should be stored in the application backend, while lessons store publication/revision/chapter references. The course should not duplicate the book text.

## 6. Learner progress and feedback

The preview demonstrates:
- Lesson completion and course progress.
- Reflection responses saved in the current browser.
- A helpful / needs-more-explanation response and an optional comment.
- A provider-facing preview of feedback records in the same browser.

This is intentionally not yet shared reporting. For real learner accounts, store enrolment, lesson completion, activity submissions and feedback on the server, linked to the learner and course release. Apply role and course access checks on every server request. Show providers only the feedback they are authorised to review.

Do not ask learners to enter sensitive pastoral or personal information in ordinary lesson feedback. Make feedback prompts specific to lesson clarity and learning support.

## 7. FAQs and review of common questions

Start with provider-authored FAQs inside each lesson. This gives learners reliable answers in the context where the question occurs.

A later release may help providers identify repeated questions by grouping learner feedback and unanswered questions. This should be a moderated workflow: a provider reviews a suggested question and answer before publishing it to the course. Do not publish learner comments automatically as official answers.

## 8. Authoring and approval

Keep the author workflow straightforward:

**Draft → Submit for review → Approved → Published**

Authors prepare content. Reviewers check the material and its sources. Publishers release approved revisions. Keep an audit trail of who changed, reviewed and published each revision. Server-side permissions must prevent users from bypassing this process through direct API requests.

## 9. Quality checklist

Before publishing, confirm:
- The course objective and lesson objective are clear.
- Lessons are in a logical order and are not unnecessarily long.
- Linked Library items point to the intended approved revision and chapter.
- Video and other media have permission for use and are accessible.
- FAQs are accurate and supplied or approved by the course provider.
- Activities and knowledge checks align with the lesson objective.
- Feedback asks only for useful learning feedback.
- The content is comfortable to read on a phone and desktop.
- The required review and approval steps are complete.

## 10. Demonstration content and current limitations

Current sample publications, lessons, questions and course titles are fictional interface examples only. They are not approved Church teaching.

The current preview stores completion, reflections and feedback in the learner's browser. It does not yet provide account-based progress, shared facilitator reporting, content editing, media uploads or authenticated publishing. Those require the backend, managed media storage, authentication and role permissions.
