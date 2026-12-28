"use client";

import { useEffect, useMemo, useState } from "react";

type Page = "home" | "library" | "courses" | "dashboard" | "publication" | "course" | "lesson" | "studio" | "workspace";
type Publication = {
  id: string;
  title: string;
  description: string;
  category: string;
  chapters: { title: string; body: string }[];
};
type LessonBlock =
  | { id: string; type: "text"; heading?: string; body: string }
  | { id: string; type: "list"; heading: string; items: string[] }
  | { id: string; type: "table"; heading: string; headers: string[]; rows: string[][] }
  | { id: string; type: "callout"; label: string; body: string }
  | { id: string; type: "quote"; body: string; source: string }
  | { id: string; type: "scripture"; reference: string; text: string }
  | { id: string; type: "source"; heading: string; entries: string[] }
  | { id: string; type: "media"; mediaType: "image" | "diagram" | "audio" | "document"; title: string; description: string; assetUrl?: string; altText?: string }
  | { id: string; type: "reading"; publicationId: string; chapterIndex?: number; note: string }
  | { id: string; type: "video"; title: string; description: string; assetUrl?: string }
  | { id: string; type: "faq"; items: { question: string; answer: string }[] }
  | { id: string; type: "activity"; title: string; prompt: string; instructions: string }
  | { id: string; type: "question"; question: string }
  | { id: string; type: "quiz"; question: string; options: { id: string; label: string }[]; correctOptionId: string; explanation: string }
  | { id: string; type: "summary"; title: string; keyPoints: string[]; furtherReading?: string };
type Lesson = { id: string; title: string; objective: string; estimatedMinutes: number; prerequisiteIds?: string[]; completionMode?: "confirm" | "confirm-and-pass"; blocks: LessonBlock[] };
type Course = {
  id: string;
  title: string;
  description: string;
  level: string;
  duration: string;
  publicationIds: string[];
  navigationMode: "guided" | "open";
  modules: { title: string; lessons: Lesson[] }[];
};
type FeedbackRecord = {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  rating: "helpful" | "not-yet";
  comment: string;
  createdAt: string;
};
type SavedProgress = {
  viewed: string[];
  completed: string[];
  passed: string[];
  reflections: Record<string, string>;
  feedback: FeedbackRecord[];
};

const STORAGE_KEY = "ertoc-learning-preview-v3";
const STUDIO_DRAFTS_KEY = "ertoc-content-studio-drafts-v1";
const emptyProgress: SavedProgress = { viewed: [], completed: [], passed: [], reflections: {}, feedback: [] };

const publications: Publication[] = [
  {
    id: "study-guide",
    title: "A Guide to Reading Study Materials",
    description: "A fictional sample publication showing how Church study resources can be organised and read.",
    category: "Study guide",
    chapters: [
      { title: "Getting started", body: "This demonstration chapter shows the reading experience. Approved Church publications can be added by authorised editors after the content workflow is in place." },
      { title: "Working with references", body: "Publication chapters can include structured content blocks, Scripture references, source notes, images and cross-references. This is placeholder text, not Church teaching." },
    ],
  },
  {
    id: "learning-handbook",
    title: "Learning Together: Sample Handbook",
    description: "A second fictional example to demonstrate a small collection of publications.",
    category: "Handbook",
    chapters: [
      { title: "A shared learning space", body: "This sample demonstrates a publication with chapters and reusable reading components. It contains no approved theological material." },
    ],
  },
];

const courses: Course[] = [
  {
    id: "intro-learning",
    title: "Introduction to Christian Learning",
    description: "A fictional sample course demonstrating a guided sequence of short lessons, references, video slots, questions and activities.",
    level: "Foundation",
    duration: "45 minutes",
    publicationIds: ["study-guide"],
    navigationMode: "guided",
    modules: [
      {
        title: "Starting the journey",
        lessons: [
          {
            id: "welcome-orientation",
            title: "Welcome and orientation",
            objective: "Understand how a course is organised and how to move through its learning materials.",
            estimatedMinutes: 8,
            blocks: [
              { id: "welcome-text", type: "text", heading: "Welcome to this study", body: "A good study experience should guide you one step at a time. Read the lesson, explore any supporting resource, consider the questions and complete the short activity before moving on." },
              { id: "welcome-callout", type: "callout", label: "How to use this lesson", body: "Work through the sections in order. You can open a linked Library reading without losing your place, and you can return to this lesson whenever you are ready." },
              { id: "welcome-video", type: "video", title: "Course introduction video", description: "A course provider can attach an approved MP4 or WebM video here. The player will appear in this space when a video file is supplied." },
              { id: "welcome-faq", type: "faq", items: [
                { question: "Do I need to finish a lesson in one sitting?", answer: "No. In the full platform, your progress and saved activity responses will be associated with your learner account. This preview saves progress in this browser only." },
                { question: "Can I read a book and come back to the lesson?", answer: "Yes. Use the reading link in a lesson. The book opens in a reading panel, and closing it returns you to the same point in the lesson." },
              ] },
              { id: "welcome-quiz", type: "quiz", question: "What is the intended learning flow?", options: [
                { id: "sequence", label: "Read, explore resources, reflect and continue" },
                { id: "jump", label: "Open unrelated pages and start again each time" },
              ], correctOptionId: "sequence", explanation: "Correct. The course is designed as one connected learning journey, with supporting material available in context." },
            ],
          },
          {
            id: "study-references",
            title: "Working with study references",
            objective: "Use a linked publication to explore the background and wider context of a lesson.",
            estimatedMinutes: 12,
            blocks: [
              { id: "references-text", type: "text", heading: "Read in context", body: "A lesson should provide the guidance needed for the current topic. A linked book or publication provides the fuller context, additional explanation and source material without copying the whole publication into the course." },
              { id: "references-list", type: "list", heading: "A useful reading sequence", items: ["Start with the lesson explanation.", "Open the linked publication for its wider context.", "Return to the lesson and consider the key question."] },
              { id: "references-table", type: "table", heading: "Choosing a supporting resource", headers: ["Resource", "Use"], rows: [["Book chapter", "Explore the full context"], ["Video", "See or hear an explanation"], ["Study note", "Record a question for later"]] },
              { id: "references-scripture", type: "scripture", reference: "Sample reference · Chapter 1", text: "Placeholder for an approved Scripture quotation or passage excerpt. This sample is not an authoritative source." },
              { id: "references-sources", type: "source", heading: "Example source notes", entries: ["Fictional publication reference, sample edition.", "Course provider note: replace this with a verified source before publication."] },
              { id: "references-image", type: "media", mediaType: "image", title: "Illustrative image", description: "A replaceable image placeholder for a relevant illustration, photograph or visual source." },
              { id: "references-diagram", type: "media", mediaType: "diagram", title: "Study diagram", description: "A replaceable diagram placeholder for a process, timeline or relationship." },
              { id: "references-audio", type: "media", mediaType: "audio", title: "Audio explanation", description: "Audio playback can be connected when an approved audio asset is supplied." },
              { id: "references-document", type: "media", mediaType: "document", title: "Downloadable study notes", description: "A placeholder for a PDF or other approved supporting document." },
              { id: "references-question", type: "question", question: "What additional context would help you understand this topic more fully?" },
              { id: "references-summary", type: "summary", title: "Key points from this lesson", keyPoints: ["The lesson provides the guided explanation.", "The Library supplies the fuller reading context.", "A learner can return to the same lesson after reading."], furtherReading: "Continue with the linked chapter in the Study Library." },
              { id: "references-reading", type: "reading", publicationId: "study-guide", chapterIndex: 1, note: "Open the sample chapter to see how a supporting book can sit alongside the lesson. Close the reading panel to return here." },
              { id: "references-quote", type: "quote", body: "A useful reference helps the learner explore a subject in greater depth without interrupting the main lesson.", source: "Fictional learning-design example" },
              { id: "references-activity", type: "activity", title: "Make a study note", prompt: "What additional context would you look for in a supporting book or reference?", instructions: "Write a short note in your own words. Your response is saved in this browser preview and is not sent to a facilitator." },
              { id: "references-faq", type: "faq", items: [
                { question: "Why link to the Library instead of copying the book into the course?", answer: "The Library remains the single reading source. The course points learners to the relevant publication and chapter, so the same resource can support more than one course." },
                { question: "Will a book link change when a new edition is published?", answer: "A published course release should point to a specific approved publication revision. A later edition should only be added to a course through a reviewed course update." },
              ] },
            ],
          },
        ],
      },
      {
        title: "Review and reflection",
        lessons: [
          {
            id: "short-review",
            title: "A short review",
            objective: "Check your understanding and identify one useful next step.",
            estimatedMinutes: 10,
            prerequisiteIds: ["study-references"],
            completionMode: "confirm-and-pass",
            blocks: [
              { id: "review-text", type: "text", heading: "Bring the ideas together", body: "Review the main points from the earlier lessons. Consider which ideas were clear, which need more explanation and where a supporting publication could help." },
              { id: "review-activity", type: "activity", title: "Personal reflection", prompt: "What is one question you would like to explore further?", instructions: "Record a brief reflection. In a future release, an authorised facilitator may be able to review submitted responses when the course is configured for that purpose." },
              { id: "review-quiz", type: "quiz", question: "Where should a learner find the full context for a linked reading?", options: [
                { id: "library", label: "In the linked Study Library publication" },
                { id: "duplicated", label: "In a separate copied version hidden in the lesson" },
              ], correctOptionId: "library", explanation: "The Study Library is the reading source. Lessons link to the relevant publication rather than duplicating it." },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "study-skills",
    title: "Study Skills: A Sample Pathway",
    description: "A fictional self-paced pathway showing a practical lesson layout with activity and optional video content.",
    level: "All learners",
    duration: "30 minutes",
    publicationIds: ["learning-handbook"],
    navigationMode: "open",
    modules: [
      {
        title: "Build a study routine",
        lessons: [
          {
            id: "planning-session",
            title: "Planning a session",
            objective: "Create a simple plan for a focused study session.",
            estimatedMinutes: 15,
            blocks: [
              { id: "planning-text", type: "text", heading: "Keep the plan manageable", body: "Choose one clear topic, set aside a realistic amount of time and identify the material you need. A short, focused study session is easier to review than a long list of unrelated tasks." },
              { id: "planning-reading", type: "reading", publicationId: "learning-handbook", chapterIndex: 0, note: "Use this handbook as an example of a supporting resource." },
              { id: "planning-video", type: "video", title: "Planning a study session", description: "Optional video slot for a short demonstration or facilitator explanation." },
              { id: "planning-activity", type: "activity", title: "Plan your next session", prompt: "Write down the topic, the resource you will use and one question you want to answer.", instructions: "Keep your plan short and specific. Your response remains in this browser preview." },
              { id: "planning-faq", type: "faq", items: [
                { question: "Can a lesson contain more than one resource?", answer: "Yes. A lesson can include several reading links, video resources, activities and frequently asked questions, arranged in the order that supports the learning objective." },
              ] },
            ],
          },
          {
            id: "choose-resource",
            title: "Choose a supporting resource",
            objective: "Select a resource that helps answer the question you are studying.",
            estimatedMinutes: 8,
            blocks: [
              { id: "resource-choice-text", type: "text", heading: "Match the resource to the question", body: "Different resources serve different purposes. A book chapter may give a detailed explanation, a video may demonstrate an idea, and a short note may help you remember what to explore next." },
              { id: "resource-choice-reading", type: "reading", publicationId: "learning-handbook", chapterIndex: 0, note: "Open the sample handbook, then return here and choose another lesson whenever you are ready." },
              { id: "resource-choice-question", type: "question", question: "Which supporting resource would you choose first, and what are you hoping it will explain?" },
              { id: "resource-choice-summary", type: "summary", title: "Remember", keyPoints: ["Choose a resource that fits your question.", "Use the Library for the wider reading context.", "You can move to another available lesson at any time."] },
            ],
          },
          {
            id: "review-study-plan",
            title: "Review your study plan",
            objective: "Review your plan and check that your next step is practical.",
            estimatedMinutes: 7,
            blocks: [
              { id: "review-plan-text", type: "text", heading: "Make your next step clear", body: "A useful plan identifies what you will study, which resource you will use and one question you want to explore. Keep it achievable and adjust it when necessary." },
              { id: "review-plan-faq", type: "faq", items: [
                { question: "Must I complete the lessons in order?", answer: "No. This sample course uses Open study. You can select any available lesson and the preview records which ones you have viewed and completed." },
              ] },
              { id: "review-plan-quiz", type: "quiz", question: "What does Open study allow?", options: [
                { id: "open-any", label: "Choose any available lesson without a required sequence" },
                { id: "open-locked", label: "Follow a mandatory lesson order" },
              ], correctOptionId: "open-any", explanation: "Correct. Open study makes lessons selectable while still recording your viewed and completed progress." },
              { id: "review-plan-summary", type: "summary", title: "Your next step", keyPoints: ["Choose one topic.", "Select a useful supporting resource.", "Review your notes and continue when ready."] },
            ],
          },
        ],
      },
    ],
  },,
  {"id":"creation-test-course","title":"TEST COURSE — ፍጥረትን ርክብ ወዲ ሰብ ምስ ኣምላኽን","description":"Test course using the uploaded Tigrinya Chapter 1 material. Use this course to review the module structure, Content Studio editing experience and student-facing lesson presentation. Demo only; not published Church teaching.","level":"Test · Tigrinya","duration":"45 minutes","publicationIds":[],"navigationMode":"guided","modules":[{"title":"ክፍሊ ቀዳማይ — ፍጥረት፡ ወዲ ሰብን ሕገ ልቦናን","lessons":[{"id":"chapter-1-creation","title":"ምዕራፍ 1 — ፍጥረትን ርክብ ወዲ ሰብ ምስ ኣምላኽን","objective":"ፈጣሪ፡ ዝተፈጥረ ዓለምን ቦታ ወዲ ሰብ ኣብ ውሽጢ ፍጥረት ኣምላኽን","estimatedMinutes":45,"blocks":[{"id":"creation-section-1-1","type":"text","heading":"1.1. መበገሲ ናይቲ መጽሓፍ ቅዱሳዊ ታሪኽ","body":"ቅዱሳት መጻሕፍቲ ንኹሉ እቲ ዝስዕብ መሰረት ዝኸውን ኣዋጅ ብምቕራብ ይጅምራ፦«ቀዳማይ እግዚኣብሄር ሰማይን ምድርን ፈጠረ።» (ዘፍጥረት 1:1)መጽሓፍ ቅዱሳዊ ታሪኽ ንኣዳም፡ ሄዋን፡ ኣብርሃም፡ ሙሴ፡ እስራኤል ወይ ነብያት ቅድሚ ምቕራቡ፡ ንኣምላኽ ከም ፈጣሪ የቕርቦ። ናይ ቅዱሳት መጻሕፍቲ ቀዳማይ ዛዕባ ዓወታት ወዲ ሰብ፡ ምቛም ሃገር ወይ ምምስራት ሃይማኖታዊ ትካል ኣይኮነን። ኣምላኽን ፍጥረቱን እዩ።\n\nእዚ ንዕላማ ናይዚ ሕጂ ቅጽ ንምርዳእ ኣገዳሲ እዩ። ርክብ ወዲ ሰብ ምስ ኣምላኽ፡ ቅድሚ ኹሉ ኣብ መንጎ ፈጣሪን ዝተፈጥረ ዓለምን ዘሎ ርክብ ከይተመርመረ ብግቡእ ክርዳእ ኣይከኣልን እዩ።\n\nናይ መጀመርታ ምዕራፋት ዘፍጥረት ገለ መሰረታዊ ሓቅታት ይምስርታ፦ኣምላኽ ፈጣሪ እዩ፤ ዩኒቨርስ ፍጥረቱ እዩ።ዝተፈጥረ ዓለም ንህላወኡ ኣብ ኣምላኽ ይምርኰስ።ፍጥረት ስርዓትን ዕላማን ኣለዎ።ዝተፈጥረ ዓለም ጽቡቕ እዩ።ወዲ ሰብ ኣብ ውሽጢ ፍጥረት ፍሉይ ቦታን ሓላፍነትን ኣለዎ።ደቂ ሰብ ብመልክዕን ብምስልን ኣምላኽ እዮም ተፈጢሮም።ወዲ ሰብ ምስ ኣምላኽ ብርክብ ክነብርን ንዝተፈጥረ ክከናኸንን ጽውዓ ኣለዎ።\n\nእዞም ሓቅታት እዚኦም ንደሓር ዝግበር መጽናዕቲ ሕልና፡ ኣምልኾ፡ ክህነት፡ ሓጢኣት፡ ንስሓን ኪዳንን መሰረት ይዀኑ።\n\nመጽሓፍ ቅዱሳዊ ታሪኽ ወዲ ሰብ ብኸመይ ሃይማኖታዊ ሓሳባቱ ከም ዘማዕበለ ወይ መልክዕ ኣምልኾ ከም ዝፈጠረ ብምግላጽ ኣይጅምርን። ብተግባር ኣምላኽ እዩ ዝጅምር። በዚ ምርዳእ፡ ርክብ ኣምላኽ ምስ ወዲ ሰብ ካብ ባዕሉ ኣምላኽ እዩ ዝምንጩ።\n\nፈጣሪን ፍጥረትንዘፍጥረት ንፈጣሪ ካብ ኩሉ እቲ ዝተፈጥረ ይፈሊ።\n\nሰማያት፡ ምድሪ፡ ማያት፡ ጸሓይ፡ ወርሒ፡ ከዋኽብቲ፡ ኣትክልቲ፡ እንስሳታትን ደቂ ሰብን ከም ናይ ገዛእ ርእሶም ኣማልኽቲ ኣይቀርቡን። ስራሕ ናይቲ ሓደ ፈጣሪ እዮም።\n\nእዚ ፍልልይ እዚ መሰረታዊ እዩ። ተፈጥሮኣዊ ዓለም ጥበብ፡ ሓይልን ጽቡቕነትን ኣምላኽ ክገልጽ ይኽእል እዩ፤ ባዕሉ ግና ኣምላኽ ኣይኮነን። ጸሓይ ብርሃን ትህብ፡ ማያት ህይወት የዕቍቡ፡ ምድሪ ፍረ ተፍሪ፡ ወቅትታት ድማ ሕልፈት ግዜ የመልክቱ። ኰይኑ ግና ካብዞም ዝተፈጥሩ ሓቅታት ሓደ እኳ ምንጪ ናይ ገዛእ ርእሱ ህላወ ኣይኮነን።\n\nምስጋና ቤተ-ክርስትያን ብዛዕባ ፍጥረት ስለዚ በዚ ዓውዲ እዚ ክርዳእ ኣለዎ። ንባሕሪ፡ ንጸሓይ፡ ንዝናብ ወይ ንኣኽራን ኣይተምልኽን እያ። ነቲ ዝፈጠሮምን ቀጻሊ ዝሕልዎምን ኣምላኽ እያ ተኽብር።\n\nእቲ ሰፊሕ ትውፊት ስርዓተ-ኣምልኾ ተዋህዶ ነዚ ምርዳእ እዚ ንኣምላኽ ከም ፈጣርን መሓልውን ሰማይን ምድርን ብዘመስግኑ ጸሎታት ይገልጾ። ቅዳሴታቱ ንዝተፈጥረ ዓለም ኣብ ስራሕን ሓልዮትን ስሉስ ቅዱስ ኣምላኽ ከም ዝምርኰስ ይገልጹ። እዚ ናይ ልዕልና ኣምላኽ ኣብ ልዕሊ ፍጥረት ምእማን እዩ እምበር ኣምልኾ ዝተፈጥረ ተፈጥሮ ኣይኮነን።\n\nታሪኽ ፍጥረት ስለዚ ንዚ መጽናዕቲ እዚ ቀዳማይ ፍልልይ ይምስርት፦ኣምላኽ ፈጣሪ እዩ፤ ወዲ ሰብን ተፈጥሮኣዊ ዓለምን ፍጥረቱ እዮም።"},{"id":"creation-section-1-2","type":"text","heading":"1.2. ፍጥረት ብቓልን ብጥበብን ኣምላኽ","body":"ዘፍጥረት 1 ኣምላኽ ክዛረብን ፍጥረት ናብ ህላወ ክመጽእን ብተደጋጋሚ ይገልጽ።\n\n«ብርሃን ይኹን» (ዘፍጥረት 1:3) ብምህላው ብርሃን ይስዕብ። ኣምላኽ ንብርሃን ካብ ጸልማት ይፈሊ፡ ሰማያት ይምስርት፡ ማያት ይእክብ፡ ንቑጽ ምድሪ የርኢ፡ ንምድሪ ድማ ፍረ ክተፍሪ ይእዝዝ።\n\nእቲ ስርዓት ኣብ ምሉእ እቲ ምዕራፍ ይድገም፦ ኣምላኽ ይዛረብ፡ ፍጥረት ይምልስ፡ እቲ ዝተፈጥረ ስርዓት ድማ ቅርጺ ይሕዝ።\n\nእቲ ጽሑፍ ንፍጥረት ከም ውጽኢት ናይ ኣብ ጎድኒ ኣምላኽ ዝሰርሕ ናጻ ሓይሊ ኣይስእሎን እዩ። እቲ ፈጣሪ ትእዛዝ ናይ ኣምላኽ እዩ።\n\nእቲ «ኣምላኽ በለ» ዝብል ደጋጊሙ ዝመጽእ ኣገላልጻ ስለዚ ኣገዳሲ እዩ። ፍጥረት ብፍቓዱን ስልጣኑን እዩ ዝነብር።\n\nሓድሽ ኪዳን ድሒሩ ብዛዕባ ፍጥረት ምስ ቃል ኣምላኽ ኣዛሚዱ ብምዝራብ ነዚ ምርዳእ ዝያዳ ግልጺ ይገብሮ።\n\nዮሃንስ ንወንጌሉ ብኸምዚ ዝስዕብ ብምእዋጅ ይጅምር፦«ብመጀመርታ ቓል ነበረ፡ እቲ ቓል ከኣ ምስ ኣምላኽ ነበረ፡ እቲ ቓልውን ኣምላኽ ነበረ» (ዮሃንስ 1:1)።\n\nድሕሪኡ ኩሉ ብቓል ከም ዝዀነ ይገልጽ (ዮሃንስ 1:3)።\n\nሃዋርያዊ ጽሑፋት እውን ፍጥረት ብክርስቶስን ንክርስቶስን ከም ዝዀነ ይገልጹ (ቈሎሴ 1:15–17፤ እብራውያን 1:2–3)።\n\nንክርስትያን ኣንባቢ፡ እዚ ማለት ዘፍጥረት ካብቲ ብኢየሱስ ክርስቶስ እተገልጸ እምነት ተፈልዩ ኣይጽናዕን እዩ። ቤተ-ክርስትያን ንታሪኽ ፍጥረት ኣብ ውሽጢ እቲ ሰፊሕ መግለጺ ኣብ፡ ወልድን መንፈስ ቅዱስን እያ እተንብቦ።\n\nስራሕ ቅድስት ስላሴዘፍጥረት 1:2 መንፈስ ኣምላኽ ኣብ ልዕሊ ገጽ ማያት ክንቀሳቐስ ይገልጽ። ዘፍጥረት 1:26 ድማ ንኣዋጅ ኣምላኽ ይምዝግብ፦«ንሰብ ብመልክዕና ከም ምስልና ንፍጠር።»\n\nክርስትያናዊ ስነ-መለኮታዊ ትውፊት ነዞም ጥቕስታት እዚኦም ብብርሃን ምሉእ መግለጺ ቅድስት ስላሴ የንብቦም።\n\nይኹን እምበር፡ ንስነ-መለኮታዊ ንባብ ካብ ሰዋስዋዊ ምዕዛብ ምፍላይ ኣገዳሲ እዩ። እቲ «ንፍጠር» ዝብል ብዙሕ ቁጽሪ ኣገላልጻ ከም በይኑ ሰዋስዋዊ መርትዖ ስላሴ ክውሰድ የብሉን። ስላሴኣዊ ምርዳእ ቤተ-ክርስትያን ካብ ምሉእ ምስክርነት ቅዱሳት መጻሕፍትን ካብ ምእማን ኣብ፡ ወልድን መንፈስ ቅዱስን እዩ ዝመጽእ።\n\nትውፊት ስርዓተ-ኣምልኾ ተዋህዶ ንፈጣሪ ስራሕ ስላሴ ብግልጺ ይእመን። መብራቱ ኪሮስ ገብሩ ኣብ መጽናዕቱ ብዛዕባ ስነ-ፍጥረት ስርዓተ-ኣምልኾ ኢትዮጵያ፡ ቅዳሴታት ንፍጥረት ከም ስራሕ ስሉስ ቅዱስ ኣምላኽ ከመይ ከም ዝዛረቡ ይምዝግብ። ከምኡ’ውን ስርዓተ-ኣምልኾ ንመንፈስ ቅዱስ ምስ ፍጥረትን ምሕላው ዓለምን ብኸመይ ከም ዘቕርቦ ይምርምር።\n\nእዚ ምርዳእ እዚ ንፍጥረት ኣብ ውሽጢ ህይወትን ስራሕን ናይቲ ሓደ ኣምላኽ የቐምጦ።\n\nፈጣሪ ንፍጥረቱ ናብ ህላወ ድሕሪ ምምጻእ ዝሓድግ ርሑቕ ሓይሊ ኣይኮነን። ቤተ-ክርስትያን ኣምላኽ ንዝፈጠሮ ቀጻሊ ከም ዝሕልዎን ከም ዘመሓድሮን ትእመን።\n\nፍጥረት ካብ ዘይምህላው (Cre ex nihilo)እቲ ብሓፈሻ creatio ex nihilo (ፍጥረት ካብ ዘይምህላው / ካብ ኣልቦ) ተባሂሉ ዝግለጽ ስነ-መለኮታዊ ትምህርቲ፡ ዩኒቨርስ ካብ ኣምላኽ ወጻኢ ናጻ ህላወ ከም ዘይብሉን ካብ ኣብ ጎድኑ ዝነበረ ዘለኣለማዊ ንጥረ-ነገር ከም ዘይተሰርሐን ይገልጽ።\n\nዘፍጥረት 1 ንኣምላኽ ከም መበገስን ልዑል ፈጣሪን ዩኒቨርስ ይምስርት። እቲ ዝማዕበለ ስነ-መለኮታዊ ኣቀራርባ ፍጥረት ካብ ዘይምህላው፡ እቲ ቴክኒካዊ ኣገላልጻ ኣብ ዘፍጥረት 1:1 ባዕሉ ከም ዘሎ ካብ ምባል፡ ብሰፊሕ ቅዱስ መጽሓፋውን ስነ-መለኮታውን ምስክርነት ክርዳእ ኣለዎ።\n\nትውፊት ስርዓተ-ኣምልኾ ኢትዮጵያ፡ ከምቲ ገብሩ ዝመርመሮ፡ ንትምህርቲ ፍጥረት ካብ ዘይምህላው ኣብ ስነ-መለኮታዊ ትርጓሜ ቅዳሴታት ብግልጺ የጠቓልል።\n\nእዚ ፍልልይ እዚ ኣገዳሲ እዩ፤ ምኽንያቱ ስነ-መለኮታዊ ትምህርቲ ብብዙሕ ግዜ ብዝተወሃሃደ ምስክርነት ቅዱሳት መጻሕፍቲ፡ ትምህርቲ ቤተ-ክርስትያንን ጸሎት ስርዓተ-ኣምልኾን እዩ ዝግለጽ።"},{"id":"creation-section-1-3","type":"text","heading":"1.3. ስርዓትን ጽቡቕነትን ፍጥረት","body":"ኣብ ዘፍጥረት 1 ካብቶም ብዙሕ ግዜ ዝድገሙ ኣዋጃት፡ ኣምላኽ ንዝፈጠሮ ምርኣዩን ጽቡቕ ምዃኑን እዩ።\n\nእቲ ኣገላልጻ ድሕሪ ገለ ደረጃታት ፍጥረት ይርአ፡ እቲ ምዕራፍ ድማ ብዝሰፍሐ ኣዋጅ ይዛዘም፦«ኣምላኽ ድማ ዝገበሮ ዂሉ ረአየ፡ እንሆ ኸኣ፡ ብጣዕሚ ጽቡቕ ነበረ።» (ዘፍጥረት 1:31)።\n\nጽቡቕነት ፍጥረት ንእሽቶ ዝርዝር ኣይኮነን። ኣብ መንጎ ኣምላኽን ዝፈጠሮ ዓለምን ዝነበረ ቀዳማይ ርክብ ይምስርት።\n\nዝተፈጥረ ዓለም ብባህርዩ ክፉእ ኣይኮነን። ስጋዊ ንጥረ-ነገር ብባህርዩ ምስ መንፈሳዊ ህይወት ዝጻረር ኣይኮነን። ምድሪ፡ ማያት፡ ኣትክልቲ፡ እንስሳታትን ሰብኣዊ ኣካልን ናይ ኣምላኽ ጽቡቕ ፍጥረት እዮም።\n\nእዚ ንደሓር ዝመጽእ ምዕራፋት ናይዚ ቅጽ፡ ብፍላይ ነቶም ብዛዕባ ሰብኣዊ ኣካል፡ ምፍጣር ህይወት፡ ጥንስን ምስጋና ቤተ-ክርስትያን ብዛዕባ ተፈጥሮኣዊ ዓለምን ዝምልከቱ፡ ኣገዳሲ መሰረት እዩ።\n\nምንቅስቓስ ካብ ስርዓት ናብ ምልኣትሽዱሽተ መዓልታት ፍጥረት ስሩዕ ምንቅስቓስ ይገልጻ።\n\nብርሃን ካብ ጸልማት ይፍለይ። ማያት ይፈላለዩ። ንቑጽ ምድሪ ይርአ። ኣትክልቲ ይበቍሉ። ሰማያዊ ብርሃናት ግዜን ወቅትታትን የመልክቱ። ማያትን ሰማያትን ብህያዋን ፍጡራት ይመልኡ። ምድሪ እንስሳታት ተፍሪ፡ ወዲ ሰብ ድማ ይፍጠር።\n\nእቲ ታሪኽ ካብ መጀመርታ ዘይተቐርጸን ዘይመልአን ኩነታት ናብ ስሩዕን ዝተዓመረን ዓለም ይሰጋገር።\n\nእዚ ምድላው እዚ ዕacዊ ኣይኮነን። ንዝተፈጥረ ዓለም ከም ንህይወት ዝተዳለወ ቦታ የርኢ።\n\nዊልያም ፒ. ብራውን (William P. Brown) ኣብ መጽናዕቱ ብዛዕባ ፍጥረት ኣብ ብሉይ ኪዳን፡ ንስነ-ጽሑፋዊ ምድላው ዘፍጥረት 1ን ካብ ምቕራጽ ኮስሚካዊ ዓውድታት ናብ ብህይወት ምምላእ ዘለዎ ምዕባለን ይምርምር። ከምኡ’ውን እቲ ደጋጊሙ ዝመጽእ ኣዋጅ ጽቡቕነት ብኸመይ ንህይወት ከዕቍብ ዝኽእል ስሩዕን ዝነብረሉን ዓለም ከም ዝገልጽ የብርህ።\n\nእዚ ምዕዛብ እዚ ነቲ ምዕራፍ ብጥንቃቐ ከነንብብ ይሕግዘና። ዘፍጥረት ዘለዉ ነገራት ጥራይ ኣይትዝርዝርን እያ። ምምስራት ስሩዕ ዓለም እያ እትገልጽ።\n\nጽቡቕነት ተፈጥሮኣዊ ዓለምጽቡቕነት ፍጥረት፡ ወዲ ሰብ ምስ ተፈጥሮ ዘለዎ ርክብ ብኸመይ ክርዳእ ከም ዝግብኦ ሳዕቤናት ኣለዎ።\n\nምድሪ ፍረ ተፍሪ። ማያት ንህይወት ማይ የዕቍቡ። ሰማያት መዓልታትን ወቅትታትን ዝምልከቱ ብርሃናት ይህቡ። እንስሳታት ኣብ ምድሪ፡ ባሕርን ሰማይን ይነብሩ።\n\nዓለም ከም ስርዓት ርክባት ይቐርብ፤ ኣብኡ ዝተፈጥሩ ነገራት ናቶም ዝተመደበ ቦታ ኣለዎም።\n\nወዲ ሰብ ንስጋዊ ህይወቱ ኣብዚ ዓለም እዚ ይምርኰስ። ደቂ ሰብ ምግቢ ካብ ምድሪ፡ ማይ ካብ ዝተፈጥረ ስርዓትን ንህይወት ዘድልዩ ኩነታትን ይቕበሉ።\n\nተፈጥሮኣዊ ዓለም ስለዚ ዝድርበ ወይ ትርጉም ዘይብሉ ኣይኮነን። ጽቡቕነቱ ካብ ፈጣሪኡ እዩ ዝመጽእ፡ ወዲ ሰብ ድማ ኣምላኽ ንዝፈጠሮ ዕላማ ብዝሰማምዕ መገዲ ክሕዞ ሓላፍነት ኣለዎ።\n\nጽቡቕነት ማለት ፍጥረት ኣምላኽ እዩ ማለት ኣይኮነንካልእ ኣገዳሲ ፍልልይ ኣሎ።\n\nፍጥረት ጽቡቕ ምዃኑ መለኮታዊ ኣይገብሮን። ጸሓይ፡ ወርሒ፡ ከዋኽብቲ፡ ኣፍላግ፡ ኣእዋምን እንስሳታትን ነገራት ኣምልኾ ኣይኮኑን።\n\nዘፍጥረት ገለ ጥንታውያን ባህልታት ንሰማያዊ ኣካላትን ተፈጥሮኣዊ ሓይልታትን ዝሃብዎ መለኮታዊ ደረጃ የወግድ። ኣብ መጽሓፍ ቅዱሳዊ ታሪኽ፡ እቶም ዓበይቲ ብርሃናት ሰማይ እኳ ብኣምላኽ ተፈጢሮም ስርሓቶም ተዋሂብዎም እዩ (ዘፍጥረት 1:14–18)።\n\nተፈጥሮኣዊ ዓለም መስተንክር ክፈጥር ይኽእል እዩ፤ እቲ መስተንክር ግና ናብ ፈጣሪ ክመርሕ ኣለዎ።\n\nእዚ ንልምዲ ቤተ-ክርስትያን ብምስትንታን ተፈጥሮ ንኣምላኽ ምምስጋን ስነ-መለኮታዊ መሰረት ይህብ።"},{"id":"creation-section-1-4","type":"text","heading":"1.4. ወዲ ሰብ፦ ብመልክዕን ብምስልን ኣምላኽ ዝተፈጥረ","body":"ፍጥረት ወዲ ሰብ ኣብ ዘፍጥረት 1 ፍሉይ ትኵረት ይረክብ።\n\nኣምላኽ ይእውጅ፦«ንሰብ ብመልክዕና ከም ምስልና ንፍጠር።» (ዘፍጥረት 1:26)።\n\nዘፍጥረት 1:27 ድማ ወዲ ሰብ ብመልክዕ ኣምላኽ፡ ተባዕታይን ኣንስተይትን ገይሩ ከም ዝተፈጥረ ይምዝግብ።\n\nእዚ መግለጺ እዚ ንክብሪ ደቂ ሰብ ምስ ዝተረፈ ፍጥረት ብምንጽጻር ይምስርት።\n\nወዲ ሰብ ኣብ መንጎ ካልኦት ፍጡራት ሓደ ተራ እንስሳ ጥራይ ኣይኮነን። ደቂ ሰብ ኣብ ቅድሚ ኣምላኽ ፍሉይ ጽውዓን ሓላፍነትን ኣለዎም።\n\nመልክዕ ኣምላኽ ኣብ ክርስትያናዊ ምርዳእ ባህርይ ወዲ ሰብ ካብቶም ኣዝዮም ኣገደስቲ ስነ-መለኮታዊ ዛዕባታት ሓደ እዩ።\n\nብመልክዕ ኣምላኽ ምፍጣር እንታይ ማለት እዩ?መጽሓፍ ቅዱሳዊ ጽሑፍ ንመልክዕን ምስልን ኣምላኽ ይጠቅስ እምበር ኣብ ዘፍጥረት 1 ምሉእ ፍልስፍናዊ ፍቺ ኣይህብን።\n\nትርጓሜ ቤተ-ክርስትያን ስለዚ ምስቲ ሰፊሕ ቅዱስ መጽሓፋውን ትውፊታውን ምስክርነት ክሕሰብ ኣለዎ።\n\nኣብ ትምህርቲ ስነ-መለኮት ኦርቶዶክስ ኢትዮጵያ፡ መልክዕ ኣምላኽ ምስ ነፍሲ፡ ምስትውዓል፡ ምኽንያታዊነትን ብጸጋ ኣምላኽ ግዝኣት ናይ ምፍጻም ክእለት ወዲ ሰብን ተዛሚዱ ተዘርዚሩ እዩ።\n\nመጽናዕቲ መብራቱ ኪሮስ ገብሩ ብዛዕባ ትርጓሜ መጽሓፍ ቅዱስ ኢትዮጵያ፡ ንመልክዕ ኣምላኽ ብፍላይ ምስ ሰብኣዊ ነፍሲ፡ ምስትውዓልን ምኽንያታዊነትን ዘዛምዱ ትውፊታዊ መብርሂታት ይገልጽ። ከምኡ’ውን ኣዝዩ ስጋዊ ወይ ኣንትሮፖሞርፊካዊ ትርጓሜ መልክዕ ኣምላኽ ምውጋድ ኣገዳሲ ምዃኑ የስተውዕል።\n\nብመምርሒ ትምህርቲ ሰንበት ቤተ-ክርስትያን ኦርቶዶክስ ተዋህዶ ኢትዮጵያ ዝተሓትመ ትምህርቲ እውን ንፍጥረት ኣዳም ምስ ቅድስት ስላሴን ኣምላኽ ዝሃቦ ሓላፍነት ኣብ ልዕሊ ፍጥረትን ብተመሳሳሊ ይገልጽ።\n\nእዚኦም ንትርጓሜ ስነ-መለኮት ተዋህዶ ኢትዮጵያ ኣገደስቲ መሰኻኽር እዮም። ኣብዚ ቅጽ እዚ፡ ከም ወግዓዊ መግለጺ ፍሉይ ስነ-መለኮት ኤርትራ ቅድሚ ምቕራቦም ምስ ትምህርቲ ኦርቶዶክስ ኤርትራን ብቑዓት ናይ ውሽጢ ሃገር ምንጭታትን ክነጻጸሩ እዮም።\n\nመልክዕ ኣምላኽ ናብ ሓደ ስጋዊ ባህርይ ወይ ክእለት ክሕጸር የብሉን።\n\nእዞም ዝስዕቡ መዳያት ምምርማር ይግብኦም፦ምኽንያታዊነትን ምስትውዓልን፦ ደቂ ሰብ ክርድኡ፡ ክመሃሩ፡ ከስተንትኑን ክፈልዩን ይኽእሉ እዮም።\n\nናጽነትን ሓላፍነትን፦ ወዲ ሰብ ንኣምላኽ ክምልስ ይኽእል እዩ፡ ንምርጫታቱ ድማ ተሓታቲ እዩ።\n\nርክብ፦ ደቂ ሰብ ንሕብረት እዮም ተፈጢሮም፡ ብብሕቲ ክነብሩ ኣይተዓደሙን።\n\nስነ-ምግባራዊ ሓላፍነት፦ ወዲ ሰብ ንተኣዛዝነት ካብ ዘይምእዛዝ ናይ ምፍላይ ክእለትን ሓላፍነትን ኣለዎ።\n\nብጸጋ ዝተዋህበ ግዝኣት፦ ደቂ ሰብ ኣብ ልዕሊ ካልኦት ፍጡራት ስልጣን ይቕበሉ፡ እዚ ስልጣን እዚ ግና ብኣምላኽ እዩ ዝውከል።\n\nእዞም መዳያት እዚኦም ወዲ ሰብ ኣብ ውሽጢ ፍጥረት ስለምንታይ ፍሉይ ቦታ ከም ዘለዎ ክገልጹ ይሕግዙ።\n\nእቲ ምስሊ ስጋዊ ምምስሳል ምስ ኣምላኽ ኣይኮነንትምህርቲ መልክዕ ኣምላኽ፡ ኣምላኽ ከም ዝተፈጥሩ ፍጡራት ሰብኣዊ ኣካል ከም ዘለዎ ጌሩ ክትርጐም የብሉን።\n\nዘፍጥረት ንደቂ ሰብ ብመልክዕ ኣምላኽ ከም ዝተፈጥሩ ይገልጽ፡ እዚ ግና ኣምላኽ ብኣካል ከም ሰብ ቅርጺ ከም ዘለዎ ኣይምስርትን።\n\nቅዳሴ ማርያም ኢትዮጵያ፡ ከምቲ ኣብ ስነ-ፍልጠት ስነ-ፍጥረት ስርዓተ-ኣምልኾ ዝተመርመረ፡ ንመለኮት ብኣካላዊ መለክዕታት ምድራት ዝነጽግ ቋንቋ ኣለዎ።\n\nእዚ መጽናዕቲ እዚ ስለዚ ኣብ መንጎ ስነ-መለኮታዊ ትርጉም መልክዕ ኣምላኽን ቃላዊ ስጋዊ ምምስሳልን ፍልልይ ክገብር እዩ።\n\nተባዕታይን ኣንስተይትንዘፍጥረት 1:27 ንክልቲኦም ተባዕታይን ኣንስተይትን ኣብ ውሽጢ ፍጥረት ወዲ ሰብ ብመልክዕ ኣምላኽ ብግልጺ የጠቓልል።\n\nክብሪ ወዲ ሰብ ንሓደ ጾታ ጥራይ ኣይውሃብን። ክልቲኦም ሰብኣይን ሰበይትን ናይቲ ብመልክዕ ኣምላኽ ዝተፈጥረ ፍጥረት ወዲ ሰብ ኣካል እዮም።\n\nእዚ ንሰፊሕ መጽናዕቲ ኣገዳሲ እዩ፤ ምኽንያቱ ርክብ ኣዳምን ሄዋንን ድሒሩ ብዘፍጥረት 2–3፡ ብትውፊታዊ ጽሑፋት ብዛዕባ ህይወቶምን ብተዘክሮ ስርዓተ-ኣምልኾ ቤተ-ክርስትያንን ክምርመር እዩ።\n\nንዚ ምዕራፍ እዚ፡ ቀንዲ ነጥቢ ክብሪ ወዲ ሰብ ናይቶም ብኣምላኽ ዝተፈጥሩ ደቂ ሰብ ምዃኑ እዩ።"},{"id":"creation-section-1-5","type":"text","heading":"1.5. ቦታ ወዲ ሰብ ኣብ ውሽጢ ፍጥረት፦ ግዝኣትን ሓላፍነትን","body":"ኣምላኽ ንፍጥረት ወዲ ሰብ ብመልክዑ ድሕሪ ምእዋጅ፡ ኣብ ልዕሊ ዓሳታት ባሕሪ፡ ኣዕዋፍ ሰማይ፡ እንስሳታትን ምድርን ስልጣን ይህቦም (ዘፍጥረት 1:26–28)።\n\nእቲ ጥቕሲ ሓደ ሓደ ግዜ ንወዲ ሰብ ንተፈጥሮኣዊ ዓለም ብዘይ ገደብ ክብዝብዝ ፍቓድ ከም ዝሃቦ ጌሩ ይንበብ።\n\nእቲ ትርጓሜ ጎደሎ እዩ።\n\nሰብኣዊ ስልጣን ካብ ኣምላኽ እዩ ዝውሃብ። ወዲ ሰብ ንዓለም ኣይፈጥራን፡ ካብ ኣምላኽ ወጻኢ ኣይውንናን፡ ስልጣን ፈጣሪ ድማ ክጠልብ ኣይክእልን።\n\nእቲ ትእዛዝ ግዝኣት ምስ ዘፍጥረት 2:15 ጎኒ-ንጎኒ ክንበብ ኣለዎ፤ ኣብኡ ወዲ ሰብ ንገነት ክዓይያን ክሕልዋን ይቕመጥ።\n\nእቶም ክልተ ታሪኻት ብሓባር ብዛዕባ ሓላፍነት ወዲ ሰብ ዝያዳ ምሉእ ስእሊ ይህቡ።\n\nግዝኣት ዝተወከለ ስልጣን እዩኣምላኽ ልዑል ፈጣሪ ዀይኑ ይቕጽል። ወዲ ሰብ ብጸጋ ስልጣን ይቕበል።\n\nእዚ ማለት ግዝኣት ናጻ ሓይሊ ኣይኮነን። ዝተወከለ ሓላፍነት እዩ።\n\nእቲ ገብሩ ዝዘተየሉ ትምህርቲ ኦርቶዶክስ ኢትዮጵያ፡ ንግዝኣት ወዲ ሰብ ኣብ ልዕሊ ፍጥረት ከም ብጸጋ ምክፋል ኣብቲ ብባህርይ ናይ ኣምላኽ ዝዀነ ልዕልና ብምግላጽ ነዚ ፍልልይ ይገብር።\n\nእቲ ፍልልይ ኣገዳሲ እዩ። ኣምላኽ ፈጣሪ ስለ ዝዀነ ይገዝእ፤ ወዲ ሰብ ድማ ኣምላኽ እቲ ሓላፍነት ስለ ዘረከቦ ስልጣን ይፍጽም።\n\nወዲ ሰብ ስለዚ ምስ ጽቡቕነትን ዕላማን ፍጥረት ኣምላኽ ብዝሰማምዕ መገዲ ግዝኣት ክፍጽም ኣለዎ።\n\nገነት ክትሕረስን ክትሕሎን ኣለዋዘፍጥረት 2:15 ብዛዕባ ሓላፍነት ወዲ ሰብ ዝያዳ ግብራዊ መግለጺ ይህብ፦«እግዚኣብሄር ኣምላኽ ድማ ነቲ ሰብ ወሲዱ፡ ኪዓይያን ኪሕልዋን ኣብ ገነት ኤደን ኣቐመጦ።»\n\nእተን ብትውፊት ምሕራስን ምሕላውን ገነት ተባሂለን ዝትርጐማ ቃላት፡ ብዙሕ ግዜ ከም ምግልጋል ወይ ምዕያይን ምሕላው ወይ ምዕቋብን ይርድኣ።\n\nእዚ ኣገዳሲ እዩ፤ ምኽንያቱ ጽውዓ ወዲ ሰብ ረብሓታት ፍጥረት ምቕባል ጥራይ ኣይኮነን። ወዲ ሰብ ብምክንኻኑ እውን ይእመን።\n\nምድሪ ውህበት እያ፡ ወዲ ሰብ ግና ብዘይ ሓላፍነት ከጥፍኣ ዝኽእል ውህበት ኣይኮነትን።\n\nዝተፈጥረ ዓለም ንሕርሻ፡ ምክንኻንን ሓላፍነታዊ ኣጠቓቕማን ንወዲ ሰብ ይውሃብ።\n\nምድርን ሰብኣዊ ኣካልንዘፍጥረት 2:7 ካልእ መዳይ ርክብ ወዲ ሰብ ምስ ፍጥረት የቕርብ፦«እግዚኣብሄር ኣምላኽ ድማ ነቲ ሰብ ካብ ሓመድ ምድሪ ገበሮ፡ ኣብ ኣፍንጫኡ ድማ እስትንፋስ ህይወት ኣተንፈሰ፡ እቲ ሰብ ከኣ ህያው ነፍሲ ዀነ።»\n\nእቲ እብራይስጢ ታሪኽ ኣብ መንጎ እተን ንወዲ ሰብን ነቲ ዝተፈጥረሉ መሬትን ዝገልጻ ቃላት ቀረባ ርክብ ይጥቀም።\n\nፍጡር ወዲ ሰብ ምስ ምድሪ ዝተኣሳሰረ እዩ።\n\nእዚ ማለት ወዲ ሰብ ሓመድ ጥራይ እዩ ወይ መንፈሳዊ ህይወት ኣገዳሲ ኣይኮነን ማለት ኣይኮነን። ወዲ ሰብ ኣካላውን ኣብ ዝተፈጥረ ዓለም ዝምርኰስን ምዃኑ የርኢ።\n\nሰብኣዊ ኣካል መንፈሳዊ ሰብ ካብኡ ዘምልጥ ሓደጋዊ ቤት-ማእሰርቲ ኣይኮነን። ዘፍጥረት ብምፍጣር ወዲ ሰብ ካብ መሬትን ብውህበት ህይወት ካብ ኣምላኽን እዩ ዝጅምር።\n\nእዚ ኣብ ምዕራፍ 3፡ ሰብኣዊ ኣካል፡ ምፍጣር ህይወትን ጥንስን ብቅዳሴ ቅዱስ ኣትናቴዎስ ኣቢሎም ክጽንዑ ከለዉ ብፍላይ ኣገዳሲ ክኸውን እዩ።\n\nእስትንፋስ ህይወትዘፍጥረት 2:7 ኣምላኽ ኣብ ወዲ ሰብ እስትንፋስ ህይወት ከም ዘተንፈሰ ይገልጽ።\n\nእቲ ቋንቋ ምርኰስነት ወዲ ሰብ ኣብ ኣምላኽ ንህይወት ይገልጽ።\n\nሰብኣዊት ነፍሲ ክፋል ናይቲ ዘይተፈጥረ ባህርይ ኣምላኽ ከም ዝዀነት ጌሩ ክትርጐም የብሉን። ኣምላኽ ፈጣሪ እዩ፤ ወዲ ሰብ ፍጡር እዩ።\n\nኣብዚ ደረጃ እዚ፡ ቀንዲ ስነ-መለኮታዊ ነጥቢ ህይወት ወዲ ሰብ ካብ ኣምላኽ ከም ዝመጽእ እዩ። ደቂ ሰብ ካብ ፈጣሪ ተፈልዮም ናጻ ህላወ የብሎምን።\n\nድሕሪኡ ቤተ-ክርስትያን እትገብሮ ዘተ ርክብ ኣካልን ነፍስን ኣብ ምዕራፍ 3 ብዝሰፍሐ ክሕሰብ እዩ።"},{"id":"creation-section-1-6","type":"text","heading":"1.6. ወዲ ሰብ ንርክብ እዩ ተፈጢሩ","body":"ዘፍጥረት ንወዲ ሰብ ብርክብ ምስ ኣምላኽ ከም ዝተፈጥረ የቕርብ።\n\nእቶም ንወዲ ሰብ ዝተዋህቡ ትእዛዛትን በረኸታትን ኣብ መንጎ ፈጣሪን ፍጡርን ስሩዕ ርክብ ይምስርቱ።\n\nወዲ ሰብ ህይወት፡ ኣብ ውሽጢ ፍጥረት ቦታ፡ ሓላፍነትን ንመምርሒ ኣምላኽ ናይ ምምላስ ክእለትን ይቕበል።\n\nዘፍጥረት 2 ነዚ ርክብ እዚ ዝያዳ ውልቃውን ቀጥታውን ባይታ ይህቦ።\n\nኣምላኽ ንወዲ ሰብ ይፈጥሮ፡ ኣብ ገነት የቐምጦ፡ ሓላፍነት ይህቦ፡ ትእዛዝ ድማ ይምስርት።\n\nእቲ ታሪኽ ስለዚ ንወዲ ሰብ፡ ሃይማኖታዊ ስርዓት ድሕሪ ምምዕባል ጥራይ ንኣምላኽ ዝረክብ ናጻ ፍጡር ገይሩ ኣይስእሎን እዩ።\n\nእቲ ርክብ ብተበግሶ ኣምላኽ እዩ ዝጅምር።\n\nውህበት ህይወትን ሓላፍነት ተኣዛዝነትንዘፍጥረት 2:16–17 ብዛዕባ ኦም ፍልጠት ጽቡቕን ክፉእን ዝዀነ ትእዛዝ ኣምላኽ ይምዝግብ።\n\nወዲ ሰብ ኣብ ውሽጢ ገነት ሰፊሕ ናጽነት ይውሃቦ፡ እዚ ናጽነት እዚ ግና ካብ ኣምላኽ ዘይድረት ናጽነት ኣይኮነን።\n\nእቲ ትእዛዝ ፍጡር ወዲ ሰብ ኣብ ቅድሚ ፈጣሪ ተሓታቲ ዀይኑ ከም ዝቕጽል ይምስርት።\n\nእዚ ኣብቶም ብዛዕባ ሕገ ልቦናን ውድቀት ኣዳምን ሄዋንን ዝምልከቱ ምዕራፋት ብዝዓምቈ ክጽናዕ እዩ።\n\nንዚ ሕጂ ምዕራፍ፡ ኣገዳስነቱ ፍጥረት ህላወ ጥራይ ዘይኮነስ ርክብ፡ ሓላፍነትን ዕድል ተኣዛዝነትን ከም ዘጠቓልል እዩ።\n\nሰብኣዊ ናጽነት ትርጉም ኣለዎ፤ ምኽንያቱ ወዲ ሰብ ንትእዛዝ ኣምላኽ ክምልስ ይኽእል እዩ።\n\nወዲ ሰብ ንብሕትነት ኣይተፈጥረንዘፍጥረት 2:18 ሰብኣይ በይኑ ምዃኑ ጽቡቕ ከም ዘይኮነ ኣዋጅ ኣምላኽ ይምዝግብ።\n\nፍጥረት ሰበይቲ ሰብኣዊ ሕብረትን ርክብን ይምስርት።\n\nዘፍጥረት 2:23–24 ሕብረት ሰብኣይን ሰበይትን ምምስራት ርክብ ስድራቤትን ይገልጽ።\n\nእዚ ጥቕሲ እዚ ኣብቲ ድሒሩ ዝግበር መጽናዕቲ ኣዳምን ሄዋንን ዝያዳ ምሉእ ኣተሓሕዛ ክረክብ እዩ። ኣብዚ፡ ሰብኣዊ ሰብ ምስ ካልኦት ርክብ ዘይብሉ ብሕታዊ ውልቀ-ሰብ ገይሩ ከም ዘይቀርብ ይምስርት።\n\nርክብ ወዲ ሰብ ምስ ኣምላኽን ርክቡ ምስ ካልኦት ደቂ ሰብን ብሓባር ይኸዱ።\n\nእዚ ንደሓር ዝመጽእ ምዕራፋት ብዛዕባ ስድራቤት፡ ወለዶታት፡ ኣምልኾን ምትሕልላፍ እምነትን መገዲ ይኸፍት።"},{"id":"creation-section-1-7","type":"text","heading":"1.7. ሻብዓይ መዓልቲ፦ ፍጥረትን ቅዱስ ዕረፍትን","body":"ዘፍጥረት 2:1–3 ንታሪኽ ፍጥረት ብሻብዓይ መዓልቲ ይዛዝም።\n\nኣምላኽ ስራሑ ይፍጽም፡ ኣብ ሻብዓይ መዓልቲ ይዓርፍ፡ ይባርኻን ይቕድሳን።\n\nእዚ ዕረፍቲ እዚ ኣምላኽ ደኺሙ ወይ ስጋዊ ምሕዳስ ከም ዘድልዮ ማለት ኣይኮነን። ፍጻመ ፈጣሪ ስራሑን ምምስራት ቅዱስ ስርዓትን የመልክት።\n\nሻብዓይ መዓልቲ ባዕላ ኣካል ታሪኽ ፍጥረት እያ።\n\nዓለም ከም ቦታ መወዳእታ ዘይብሉ ምፍራይ ኣይቀርብን። ስሩዕ ምትእስሳር ኣለዎ፡ ዕረፍቲ ድማ ናይቲ ስርዓት እዩ።\n\nድሒሩ፡ እቲ ብዛዕባ ሰንበት ዝዀነ ትእዛዝ ብቀጥታ ናብ ዕረፍቲ ኣምላኽ ድሕሪ ፍጥረት ይመልከት (ዘጸኣት 20:8–11)።\n\nሻብዓይ መዓልቲ ስለዚ ንሰብኣዊ ህይወትን ኣምልኾን ስርዓት ትኸውን።\n\nፍጥረት ከም ቅዱስ ስርዓትዊልያም ፒ. ብራውን ኣብ መንጎ ስነ-ጽሑፋዊ ምድላው ዘፍጥረት 1ን ሻብዓይ መዓልትን ዘሎ ርክብ ይምርምር፤ ታሪኽ ፍጥረት ኣብ ምቕዳስ ሰንበት ፍጻመኡ ከም ዝበጽሕ የስተውዕል።\n\nመጽናዕቱ ንፍጥረት ከም ኮስሚካዊ ቤት-መቕደስ ዝገልጽ ትርጓሜ ይድህስስ፤ ኣብኡ ዝተፈጥረ ስርዓት ኣብ ትሕቲ ልዕልና ኣምላኽ ከም ቅዱስ መሕደሪ ይቀርብ።\n\nእዚ ናይ ስነ-ጽሑፋውን ስነ-መለኮታውን መዋቕር ሊቃውንታዊ ትርጓሜ እዩ። ዘፍጥረት «ኮስሚካዊ ቤት-መቕደስ» ዝብል ኣገላልጻ ብግልጺ ከም እትጥቀም ጌሩ ክቐርብ የብሉን።\n\nይኹን እምበር፡ ጠቓሚ ኣረኣእያ ይህብ፦ ፍጥረት ኣኼባ ስጋዊ ነገራት ጥራይ ኣይኮነን። ኣብ ትሕቲ ልዕልና ኣምላኽ ዝዀነ ስሩዕ ዓለም እዩ፡ ሻብዓይ መዓልቲ ድማ ነቲ ታሪኽ ቅዱስ መደምደምታ ትህቦ።\n\nድሕሪኡ ዝህሉ ርክብ ቅዱስ ግዜ፡ ሰንበት፡ ኣምልኾ ሰንበትን ዓመታዊ ስርዓተ-ኣምልኾ ቤተ-ክርስትያንን ኣብ ዝምልከቱ ቅጻትን ምዕራፋትን ክምርመር እዩ።"},{"id":"creation-section-1-8","type":"text","heading":"1.8. ፍጥረት ኣብ ጸሎትን ተዘክሮ ስርዓተ-ኣምልኾን ቤተ-ክርስትያን","body":"ቤተ-ክርስትያን ንፍጥረት ብምንባብ ዘፍጥረት ጥራይ ኣይትዝክሮን እያ።\n\nንኣምላኽ ከም ፈጣሪ ብመዝሙራት፡ መጽሓፍ ቅዱሳዊ ማህሌታት፡ ቅዳሴታት፡ ጸሎታትን መዝሙራትን ተመስግኖ።\n\nእዚ ንዕላማ እቲ ዝተቐበልናዮ እምነት ብፍላይ ኣገዳሲ እዩ። መጽናዕቲ ፍጥረት ዘፍጥረት እንታይ ከም ዝመዝገበት ብምብራህ ጥራይ ደው ክብል የብሉን። ቤተ-ክርስትያን ክተምልኽ ከላ ንፍጥረት ብኸመይ ከም እትዝክሮ እውን ክሓትት ኣለዎ።\n\nጽሑፋት ስርዓተ-ኣምልኾ ፍጥረት ኣብ ርሑቕ ሕሉፍ ዝዀነ ፍጻመ ጥራይ ከም ዘይኮነ የርእዩ። ቀጻሊ ዛዕባ ምስጋና፡ ውዳሰን ጸሎትን ኰይኑ ይቕጽል።\n\nመዝሙር 104፦ ፈጣሪ ንዓለም ይሕልዋመዝሙር 104 ካብቶም ኣዝዮም ዓበይቲ መጽሓፍ ቅዱሳዊ መዝሙራት ውዳሰ ብዛዕባ ፍጥረት ሓደ እዩ።\n\nዝገልጾም፦ሰማያትን መሰረታቶምን።ማያትን ዶባቶምን።ኣኽራንን ጐላጉልን።ዓይኒ ማያትን ኣፍላግን።እንስሳታትን ኣዕዋፍን።ኣትክልትን ምግብን።ጸሓይን ወርሒን።ዝቀያየሩ ግዜታትን ወቅትታትን።ባሕርን ህያዋን ፍጡራቱን።\n\nእቲ መዝሙር ንተፈጥሮኣዊ ዓለም ኣብ ኣምላኽ ዝምርኰስ ገይሩ ብተደጋጋሚ የቕርብ።\n\nኣምላኽ ንእንስሳታት ማይ፡ ንህያዋን ፍጡራት ምግብን ንህይወት ዘድልዩ ኩነታትን ይህብ።\n\nእቲ መዝሙር ንኣምላኽ ኣብ መጀመርታ ዓለም ስለ ዝፈጠረ ጥራይ ኣይወድሶን እዩ። ንዓለም ቀጻሊ ስለ ዝሕልዋ ይወድሶ።\n\nእዚ ምስ ዘፍጥረት 1–2 ኣገዳሲ ምትእስሳር እዩ። ፍጥረት ስራሕ ኣምላኽ እዩ፡ እቲ ዝተፈጥረ ስርዓት ድማ ኣብ ሓልዮቱ ይምርኰስ።\n\nመዝሙር 104 ንምስትንታን ተፈጥሮ ቤተ-ክርስትያን ኣብነት ይህብ። እቲ ዘማሪ ንዝተፈጥረ ዓለም ይዕዘብ፡ ንፈጣሪ ብምኽባር ድማ ይምልስ።\n\nመዝሙር 148፦ ኩሉ ፍጥረት ንኣምላኽ ከመስግን ይጽዋዕመዝሙር 148 ኣብ መንጎ ፍጥረትን ኣምልኾን ዝያዳ ግልጺ ምትእስሳር ይህብ።\n\nንሰማያት፡ መላእኽቲ፡ ጸሓይ፡ ወርሒ፡ ከዋኽብቲ፡ ማያት፡ ፍጡራት ባሕሪ፡ ኣኽራን፡ ኣእዋም፡ እንስሳታትን ደቂ ሰብን ንእግዚኣብሄር ከመስግኑ ይጽውዕ።\n\nወሰን ውዳሰኡ ዓለም-ለኻዊ እዩ።\n\nእቲ መዝሙር እዞም ዝተፈጥሩ ነገራት መለኮታውያን እዮም ኣይብልን። ነቲ ዝፈጠሮም ከመስግኑ ይጽውዖም።\n\nእዚ ፍልልይ እዚ ንስነ-መለኮት ተፈጥሮ ቤተ-ክርስትያን መሰረታዊ እዩ።\n\nሰማያትን ምድርን ናቱ ስለ ዝዀኑ ንኣምላኽ የኽብርዎ።\n\nመዝሙር ሰለስተ ደቂቅመዝሙር ሰለስተ ደቂቅ፡ ኣብ ግሪኻዊ ተወሰኽቲ ዳንኤል ተዓቂቡን ኣብ ውሽጢ ሰፊሕ ትውፊት መጽሓፍ ቅዱስ ተዋህዶ ተቐቢሉን፡ ንዝተፈጥረ ዓለም ንእግዚኣብሄር ክባርኽን ከመስግንን ይጽውዕ።\n\nቅደም ተኸተሉ ነዞም ዝስዕቡ የጠቓልል፦ሰማያት።መላእኽቲ።ኣብ ልዕሊ ሰማያት ዘለዉ ማያት።ጸሓይን ወርሒን።ከዋኽብቲ።ዝናብን ጠልን።ንፋሳት።ሓዊን ሙቐትን።ክረምትን ሓጋይን።ኣኽራንን ኵድዓትን።ኣትክልትን ኣእዋምን።እንስሳታትን ኣዕዋፍን።ደቂ ሰብ።\n\nእቲ ደጋጊሙ ዝመጽእ ጽውዓ ፍጥረት ንኣምላኽ ክባርኽን ከኽብርን ምዃኑ እዩ።\n\nእዚ ማህሌት እዚ ንውዳሰ ፍጥረት ኣብ ውሽጢ ቅዱስ መጽሓፋውን ስርዓተ-ኣምልኾኣውን ተዘክሮ ቤተ-ክርስትያን ስለ ዘቐምጦ ብፍላይ ኣገዳሲ እዩ።\n\nጸሎት ንግሆ (Matins)ን ውዳሰ ፍጥረትንመጽናዕቲ ዶክትሬት መብራቱ ኪሮስ ገብሩ ብዛዕባ ስነ-ፍጥረት ስርዓተ-ኣምልኾ ኢትዮጵያ፡ ንመዝሙር 148 ከም ኣካል ጸሎት ንግሆ ኢትዮጵያ፡ ማለት ስብሓተ ንግህ (Səbḥatä Nägəh) ይለልዮ። ከምኡ’ውን ንመዝሙር ሰለስተ ደቂቅ ኣብ መንጎ ኣብ ጸሎት ንግሆ ዝዝመሩ ማህሌታት ይጠቅስ።\n\nእቲ መጽናዕቲ፡ ሰዓታት (Säʿatat) ኢትዮጵያ ብዛዕባ ልዕልና ኣምላኽ ኣብ ልዕሊ ዩኒቨርስን ብኹሎም ፍጡራት ዝቐርብ ውዳሰን ዝገልጹ ጸሎታት ከም ዘጠቓልል የብርህ።\n\nእዚ ፍጥረት ኣብ መዓልታዊ ኣምልኾ ትውፊት ኦርቶዶክስ ተዋህዶ ኢትዮጵያ ብኸመይ ከም ዝኣቱ ኣገዳሲ ምስክር እዩ።\n\nንዚ ቅጽ እዚ፡ ኣብ ልምዲ ኣብያተ-ክርስትያናት ኤርትራ ብዛዕባ ትኽክለኛ ኣቀማምጣ ወይ ኣጠቓቕማ ነፍሲ ወከፍ ጸሎት ወግዓዊ መግለጺ ቅድሚ ምሃብና፡ እዞም ተመሳሳሊ ጥቕስታት ምስ ሕታማት ኦርቶዶክስ ኤርትራን ናይ ኣገልግሎት መጻሕፍትን ክረጋገጹ ኣለዎም።\n\nቅዱስ ቅዱስ ቅዱስ (Sanctus)፦ ሰማይን ምድርን ብሓባር የመስግኑቅዳሴ ካልእ ኣገዳሲ ምስክር ይህብ።\n\nቅዱስ ቅዱስ ቅዱስ — «ቅዱስ፡ ቅዱስ፡ ቅዱስ» — ኣብቲ ኣብ ኢሳይያስ 6:2–3 ዝተገልጸን ኣብ ራእይ 4:8 ዝተደገመን ሰማያዊ ውዳሰ ዝተመስረተ እዩ።\n\nኣብ ትውፊት ስርዓተ-ኣምልኾ ኢትዮጵያ፡ ህዝቢ ምስ ሰማያዊ ሰራዊት ኣብዚ ውዳሰ እዚ ይጽንበር። ገብሩ ንቅዳሴ 318 ሊቃውንት ኒቅያን ቅዳሴ ያዕቆብ ዘስሩግን ከም ኣብነታት ይጠቅስ፤ ኣብኣቶም ውዳሰ ኣምላኽ ንሰማይ፡ ምድሪ፡ ባሕሪ፡ ኣፍላግን ኣብ ውሽጦም ዘሎ ኹሉን የጠቓልል።\n\nስርዓተ-ኣምልኾ ስለዚ ከም ውዳሰ ደቂ ሰብ ጥራይ ኣይቀርብን።\n\nንውዳሰ ሰማያውን ምድራውን ፍጥረት ብሓባር ይእክብ።\n\nሰብኣዊ ጉባኤ ምስ መላእኽታዊ ውዳሰ ይጽንበር፡ ኩሉ ናይ ኣምላኽ ምዃኑ ድማ ይእመን።\n\nእዚ ንደሓር ዝግበር መጽናዕቲ ቅዳሴታት ቤተ-ክርስትያን ካብቶም ኣገደስቲ ስነ-መለኮታዊ መሰረታት ሓደ እዩ።\n\nዝተፈጥረ ንዋት ኣብ ኣምልኾ ቤተ-ክርስትያንርክብ ኣብ መንጎ ፍጥረትን ኣምልኾን ኣብቲ ኣብ ምስጢራዊ ህይወት ቤተ-ክርስትያን ዝጥቀሙ ንዋታት እውን ይርአ።\n\nእንጌራን ወይንን ፍረ ምድርን ሰብኣዊ ጻዕርን እዮም። ማይ ኣብ ጥምቀት ይጥቀም። ዘይቲ፡ ዕጣንን ካልኦት ዝተፈጥሩ ንዋታትን እውን ስርዓተ-ኣምልኾኣውን ምስጢራውን ግደታት ኣለዎም።\n\nእዞም ንዋታት እዚኦም ከም ናጻ ምንጭታት መለኮታዊ ሓይሊ ኣይውሰዱን። ኣገዳስነቶም ካብ ተግባርን በረኸትን ኣምላኽ ኣብ ውሽጢ ምስጢራዊ ህይወት ቤተ-ክርስትያን እዩ ዝመጽእ።\n\nመጽናዕቲ ገብሩ ንኣጠቓቕማ ዝተፈጥረ ንዋት ኣብ ስርዓተ-ኣምልኾ ኢትዮጵያ ይገልጽ፡ ቅዳሴ ንፍጥረትን ንምድሓንን ብሓባር ከም ዝዝክር ድማ ይምጕት።\n\nእዚ መንፈሳዊ ህይወት ካብ ስጋዊ ዓለም ስለምንታይ ከም ዘይፈሊ ንምርዳእ ኣገዳሲ መበገሲ ይህብ።\n\nዝተፈጥረ ዓለም ኣብ ምስጋናን ውዳሰን ይሳተፍ።"},{"id":"creation-section-1-9","type":"text","heading":"1.9. ርክብ ኣብ መንጎ ፍጥረት፡ ወዲ ሰብን ኣምልኾን","body":"እቶም ዝሓለፉ ክፍልታት ዝተኣሳሰረ ስነ-መለኮታዊ ምርዳእ ይምስርቱ።\n\nቀዳማይ፡ ኣምላኽ ፈጣሪ ኹሉ እዩ።\n\nካልኣይ፡ ዝተፈጥረ ዓለም ጽቡቕ እዩ፡ ኣብ ትሕቲ ልዕልናኡ ድማ ስሩዕ ርክብ ኣለዎ።\n\nሳልሳይ፡ ወዲ ሰብ ብመልክዕን ብምስልን ኣምላኽ ስለ ዝተፈጥረ ፍሉይ ክብሪ ኣለዎ።\n\nራብዓይ፡ ወዲ ሰብ ንዝተፈጥረ ዓለም ሓላፍነት ይቕበል።\n\nሓምሻይ፡ ህይወት ወዲ ሰብ ኣብ ኣምላኽ ይምርኰስ፡ ምስኡ ብርክብ ክነብር ድማ ይዓደም።\n\nኣብ መወዳእታ፡ ቤተ-ክርስትያን ነዞም ሓቅታት እዚኦም ብኣምልኾ ትዝክሮምን ትገልጾምን።\n\nሓላፍነት ወዲ ሰብ ንምምስጋንሰብኣዊ ሰብ ህይወት ካብ ኣምላኽ ይቕበል፡ ንዝተፈጥረ ዓለም ድማ ከም ውህበት ይቕበል።\n\nወዲ ሰብ ስለዚ ንፍጥረት ምብላዕ ጥራይ ዘይኮነስ ከመስግነሉ ይጽዋዕ።\n\nጸሎታት ቤተ-ክርስትያን ንዝናብ፡ ኣፍላግ፡ ፍረ ምድሪ፡ ተጓዓዝቲ፡ እንስሳታትን ንኹሉ ዓለምን ነዚ ምርኰስነት እዚ ይገልጹ።\n\nቤተ-ክርስትያን ንመንፈሳዊ ጉዳያት ውልቀ-ሰብ ጥራይ ኣይትጽልን እያ። ንህይወት ወዲ ሰብን ንህይወት ካልኦት ፍጡራትን ዘዕቍቡ ተፈጥሮኣዊ ኩነታት እውን ትዝክር።\n\nእዞም ጸሎታት እዚኦም ምርዳእ ቤተ-ክርስትያን ብዛዕባ ወዲ ሰብ ካብቲ ወዲ ሰብ ዝነብረሉ ዓለም ከም ዘይፍለይ የርእዩ።\n\nወዲ ሰብን ዝተፈጥረ ስርዓትንሰብኣዊ ሰብ ናይ ፍጥረት እዩ፡ ኣብ ውሽጡ ግና ፍሉይ ጽውዓ ይቕበል።\n\nእዚ ካብ ምሉእ ባዕላውነት ንላዕሊ ርክብ ሓላፍነት ይፈጥር።\n\nሰብኣዊ ሰብ ናጻ ገዛኢ ዓለም ኢና ክብል ኣይክእልን። ስልጣን ወዲ ሰብ ብኣምላኽ እዩ ዝውከል።\n\nእዚ መትከል እዚ እቲ ቅጽ ንሳዕቤናት ሓጢኣት ክምርምር ከሎ ብፍላይ ኣገዳሲ ክኸውን እዩ። ውድቀት ንርክብ ወዲ ሰብ ምስ ኣምላኽ ጥራይ ዘይኮነስ ንሰብኣዊ ርክባት፡ ንኣካል፡ ንዕዮን ንተፈጥሮኣዊ ዓለምን እውን ክጸሉ እዩ።\n\nፍጥረትን ቀጻልነት እምነትንፍጥረት ንደሓር ዝግበር መጽናዕቲ ናይቶም ቅድሚ ሙሴ ዝነበሩ ወለዶታት እውን መሰረት ይህብ።\n\nኣዳም፡ ሄዋን፡ ቃየል፡ ኣቤል፡ ሄኖክ፡ ኖህን ኣበውን ናብ ዘይኣምላኽ ዓለም ኣይኣትዉን።\n\nኣብ ውሽጢ ዝተፈጥረ ስርዓት ይነብሩ፡ ኣብ ቅድሚ ፈጣሪ ድማ ተሓተትቲ እዮም።\n\nደሓር ዝግበር መጽናዕቲ ሕልናን ሕገ ልቦናን ስለዚ ካብቲ ኣብ መንጎ ኣምላኽን ወዲ ሰብን ዝተመስረተ ቀዳማይ ርክብ ክጅምር ኣለዎ።\n\nቅድሚ እቲ ዝተጻሕፈ ሕጊ፡ ፍጥረት፡ ህይወት፡ መለኮታዊ መምርሒ፡ ሰብኣዊ ሓላፍነትን ዕድል ተኣዛዝነትን ኣለዉ።\n\nእዚ እቲ ቀጺሉ ዘሎ ምዕራፍ ንሕገ ልቦና (Həgga Ləbbunā) ዝምርምረሉ መሰረት እዩ።"},{"id":"creation-section-1-10","type":"text","heading":"1.10. መደምደምታ ምዕራፍ","body":"መጽሓፍ ቅዱሳዊ ታሪኽ ብኣምላኽ ከም ፈጣሪ ሰማይን ምድርን ይጅምር።\n\nዘፍጥረት 1–2 ንዝተፈጥረ ዓለም ከም ስራሕ ፍቓዱን ጥበቡን የቕርብ። ሰማያት፡ ምድሪ፡ ማያት፡ ኣትክልቲ፡ እንስሳታትን ደቂ ሰብን ቦታኦም ዘለዎ ስሩዕ ዓለም ይገልጽ።\n\nወዲ ሰብ ብመልክዕን ብምስልን ኣምላኽ ስለ ዝተፈጥረ ፍሉይ ክብሪ ይቕበል። እዚ ክብሪ እዚ ምስ ሓላፍነት ይኸይድ። ደቂ ሰብ ብምክንኻን ፍጥረት ይእመኑ፡ ብተኣዛዝነትን ብርክብን ምስ ፈጣሪኦም ክነብሩ ድማ ይጽውዑ።\n\nትውፊት ስርዓተ-ኣምልኾ ተዋህዶ ነዚ ምርዳእ እዚ ብጸሎታቱ፡ መዝሙራቱ፡ ማህሌታቱን ቅዳሴታቱን ቀጻሊ መግለጺ ይህቦ። ዝተፈጥረ ዓለም ኣምላኽ ኣብ ሕሉፍ ዝፈጠሮ ነገር ጥራይ ዘይኮነስ፡ ኣብ ሓልዮቱ ዝቕጽልን ንዕኡ ከኽብር ዝጽዋዕን ዓለም ኰይኑ ይዝከር።\n\nውዳሰ ፍጥረት ስለዚ ካብ ህይወት እምነት ፍሉይ ኣይኮነን። ቤተ-ክርስትያን ንኣምላኽ ከም ፈጣሪ እትእመነሉን ናይ ገዛእ ርእሳ ምርኰስነት ኣብኡ እተመስክረሉን ሓደ ካብቲ መገድታት እዩ።\n\nእዚ ምዕራፍ እዚ ንዝስዕብ ሕቶ መሰረት ይምስርት፦ወዲ ሰብ ብኣምላኽ ተፈጢሩ፡ ህይወት ካብኡ ተቐቢሉ፡ ኣብ ቅድሚኡ ሓላፍነት እንተ ተረኪቡ፡ ቅድሚ እቲ ዝተጻሕፈ ሕጊ ሙሴ ጽቡቕን ክፉእን ብኸመይ ክፈልጥን ክርዳእን ይኽእል?እቲ ሕቶ እቲ ናብ ምዕራፍ 2 ይመርሕ፦ ኣብ ልቢ ዝተጻሕፈ ሕጊ — ሕገ ልቦና (Həgga Ləbbunā)።"},{"id":"creation-study-questions","type":"list","heading":"ሕቶታት መጽናዕቲ","items":["ቅዱሳት መጻሕፍቲ ስለምንታይ ብታሪኽ እስራኤል ዘይኮነስ ብፍጥረት ሰማይን ምድርን ይጅምራ?","ኣብ መንጎ ፈጣሪን ፍጥረቱን ዘሎ ፍልልይ እንታይ እዩ?","ዘፍጥረት ስለምንታይ ንፍጥረት ብተደጋጋሚ ከም ጽቡቕ ትገልጾ?","ወዲ ሰብ ብመልክዕን ብምስልን ኣምላኽ ምፍጣሩ እንታይ ኣገዳስነት ኣለዎ?","ብመልክዕ ኣምላኽ ምፍጣር ንሰብኣዊት ነፍሲ ጥራይ ድዩ ዝመልከት፡ ወይስ ምኽንያታዊነት፡ ናጽነት፡ ርክብን ሓላፍነትን እውን የጠቓልል?","ግዝኣት ወዲ ሰብ ኣብ ልዕሊ ፍጥረት ስለምንታይ ከም ዝተወከለ ሓላፍነት ክርዳእ ኣለዎ?","ዘፍጥረት 2:15 ብዛዕባ ሓላፍነት ወዲ ሰብ ኣብ ልዕሊ ምድሪ እንታይ ይምህር?","ሻብዓይ መዓልቲ ኣብ ውሽጢ ታሪኽ ፍጥረት ስለምንታይ ኣገዳሲት እያ?","መዝሙር 104ን መዝሙር 148ን ንርክብ ፍጥረትን ኣምልኾን ብኸመይ ይገልጽዎ?","ኣጠቓቕማ ቅዱስ ቅዱስ ቅዱስ ቤተ-ክርስትያን ብዛዕባ ርክብ ሰማያውን ምድራውን ኣምልኾ እንታይ ይምህር?","ቤተ-ክርስትያን ኣብ ምስጢራዊ ህይወታ ከም እንጌራ፡ ወይን፡ ማይን ዘይትን ዝኣመሰሉ ዝተፈጥሩ ንዋታት ስለምንታይ ትጥቀም?","ውዳሰ ፍጥረት ቤተ-ክርስትያን ንርክብ ወዲ ሰብ ምስ ኣምላኽ ክንርዳእ ብኸመይ ይሕግዘና?"]},{"id":"creation-reflection","type":"activity","title":"ውልቃውን ቤተ-ክርስትያናውን ኣስተንትኖ","prompt":"ኣተሓሕዛና ንተፈጥሮኣዊ ዓለም ነቲ ኣብ ዘፍጥረት ንወዲ ሰብ ዝተዋህበ ሓላፍነት የንጸባርቕ ድዩ?\n\nንፍጥረት ከም ውህበት ኣምላኽ ድዩ ንፈልጦ፡ ወይስ ከም ምሉእ ንብረትና ጌርና ንሕዞ?\n\nመዓልታዊ ውዳሰ ፈጣሪ ቤተ-ክርስትያን ንምርዳእና ብዛዕባ ተፈጥሮኣዊ ዓለም ብኸመይ ይጸልዎ?\n\nንዝናብ፡ ፍረ ምድሪ፡ ኣፍላግ፡ እንስሳታትን ንኹሉ ዓለምን ክንጽሊ ከለና፡ እዚ ብዛዕባ ምርዳእ ቤተ-ክርስትያን ንህይወት እንታይ ይገልጽ?","instructions":"ኣብዚ ቅድመ-ርኢቶ እዚ ዝጽሓፍ ምላሽ ኣብዚ መሳርሒ ምስ ዝተጠቕምካሉ ብራውዘር ጥራይ ይቕመጥ። ምስ ኣመሓዳሪ ወይ ኣስተምሃሪ ኣይካፈልን።"},{"id":"creation-sources","type":"source","heading":"ምንጭታትን መዝገብ ምርምርን","entries":["ቀዳሞት መጽሓፍ ቅዱሳዊ ምንጭታት፦ ዘፍጥረት 1:1–2:25፤ መዝሙር 8፤ መዝሙር 19:1–6፤ መዝሙር 65፤ መዝሙር 104፤ መዝሙር 148፤ ኢሳይያስ 6:1–3፤ ዮሃንስ 1:1–3፤ ቈሎሴ 1:15–17፤ እብራውያን 1:1–3፤ ራእይ 4:6–11።","መዝሙር ሰለስተ ደቂቅ ብመሰረት ቍጽርን ሕታምን ናይቲ ዝጥቀም ጽሑፍ መጽሓፍ ቅዱስ ተዋህዶ ክጥቀስ ኣለዎ።","መዝሙር ሰለስተ ደቂቅ ብመሰረት ቍጽርን ሕታምን ናይቲ ዝጥቀም ጽሑፍ መጽሓፍ ቅዱስ ተዋህዶ ክጥቀስ ኣለዎ።","ስነ-መለኮታውን ስርዓተ-ኣምልኾኣውን ምንጭታት ተዋህዶመብራቱ ኪሮስ ገብሩ (Mebratu Kiros Gebru)፣ Liturgical Cosmology: The Theological and Sacramental Dimensions of Creation in the Ethiopian Liturgy (ናይ ዶክትሬት መጽናዕቲ፡ University of St. Michael's College፡ 2012)። ብፍላይ ዝምልከቱ ክፍልታት ንፍጥረት ከም ስራሕ ስሉስ ቅዱስ ኣምላኽ፡ ፍጥረት ኣብ ቅዳሴታት፡ ጸሎት ንግሆ፡ ሰዓታት፡ ቅዱስ ቅዱስ ቅዱስን ስርዓተ-ኣምልኾኣዊ ኣጠቓቕማ ዝተፈጥረ ንዋትን ዘጠቓልል ዘተ እዩ።ክፍሊ ትምህርቲ ሰንበት ቤተ-ክርስትያን ኦርቶዶክስ ተዋህዶ ኢትዮጵያ፣ «The Creation of Man»። ዘመናዊ ትምህርታዊ ኣቀራርባ ርክብ ኣካል፡ ነፍስን መለኮታዊ ምስልን። ስነ-መለኮታዊ ቋንቋኡ ምስ ካልኦት ምንጭታት ቤተ-ክርስትያን ክነጻጸር ኣለዎ።ክፍሊ ትምህርቲ ሰንበት ቤተ-ክርስትያን ኦርቶዶክስ ተዋህዶ ኢትዮጵያ፣ «God saw everything that He had made, and indeed it was very good» (ዘፍጥረት 1:31)፡ 22 መጋቢት 2021። ንክብሪ ወዲ ሰብን ሓላፍነቱ ኣብ ልዕሊ ፍጥረትን ዝገልጽ ትውፊታዊ ትርጓሜ የጠቓልል።ዊልያም ፒ. ብራውን (William P. Brown)፣ «Creation in the Old Testament»፣ St Andrews Encyclopaedia of Theology፡ 2022። ንስነ-ጽሑፋውን ታሪኻውን ትንተና ዘፍጥረት 1–2፡ ጽቡቕነት ፍጥረት፡ ጽውዓ ወዲ ሰብን ስነ-መለኮታዊ ኣገዳስነት ሻብዓይ መዓልትን ተጠቒሙ።ቅዱስ ያሬድ፣ መጽሓፈ ምዕራፍ (Məʿəraf)፡ ብትንሳኤ ዘጉባኤ ማተሚያ ቤት ዝተሓትመ፡ 1995፡ ገጽ 47–48፡ ከምቲ ኣብ መጽናዕቲ ገብሩ ንመዝሙር 148 ኣብ ጸሎት ንግሆ ኢትዮጵያ ተጠቒሱ ዘሎ።መጽሓፈ ቅዳሴ ኢትዮጵያ (The Ethiopian Missal)፣ ንቅዳሴ 318 ሊቃውንት ኒቅያን ቅዳሴ ያዕቆብ ዘስሩግን ሓዊሱ፡ ከምቲ ኣብ መጽናዕቲ ገብሩ ተመርሚሩ ዘሎ።"]}]}]}]}
];

function getCourseLessons(course: Course) {
  return course.modules.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson) => ({ ...lesson, moduleTitle: module.title, moduleIndex })),
  );
}

function getMissingPrerequisiteTitles(course: Course, lesson: Lesson, completed: string[]) {
  const allLessons = getCourseLessons(course);
  return (lesson.prerequisiteIds ?? []).flatMap((id) => {
    const prerequisite = allLessons.find((item) => item.id === id);
    return prerequisite && !completed.includes(course.id + ":" + id) ? [prerequisite.title] : [];
  });
}

export default function Home() {
  const [page, setPage] = useState<Page>("home");
  // Demo drafts are saved locally in this browser only; they are not sent to a server or database.
  const [studioCourses, setStudioCourses] = useState<Course[]>(() => JSON.parse(JSON.stringify(courses)) as Course[]);
  const [savedStudioCourses, setSavedStudioCourses] = useState<Course[]>(() => JSON.parse(JSON.stringify(courses)) as Course[]);
  const [studioSaveMessage, setStudioSaveMessage] = useState("");
  const [studioCourseId, setStudioCourseId] = useState("creation-test-course");
  const [studioLessonId, setStudioLessonId] = useState("chapter-1-creation");
  const [studioSelectedBlockId, setStudioSelectedBlockId] = useState("creation-section-1-1");
  const [studioAddBlockType, setStudioAddBlockType] = useState("");
  const [studioStep, setStudioStep] = useState<"structure" | "lesson" | "preview">("structure");
  const [query, setQuery] = useState("");
  const [publicationId, setPublicationId] = useState(publications[0].id);
  const [courseId, setCourseId] = useState(courses[0].id);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizFeedback, setQuizFeedback] = useState<Record<string, string>>({});
  const [readingPanel, setReadingPanel] = useState<{ publicationId: string; chapterIndex: number } | null>(null);
  const [progressData, setProgressData] = useState<SavedProgress>(emptyProgress);
  const [storageReady, setStorageReady] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState<"" | "helpful" | "not-yet">("");
  const [feedbackComment, setFeedbackComment] = useState("");
  const [accessMessage, setAccessMessage] = useState("");
  const [completionMessage, setCompletionMessage] = useState("");

  useEffect(() => {
    try {
      const savedDrafts = window.localStorage.getItem(STUDIO_DRAFTS_KEY);
      if (savedDrafts) {
        const parsedDrafts = JSON.parse(savedDrafts) as unknown;
        if (Array.isArray(parsedDrafts) && parsedDrafts.every((item) => item && typeof item.id === "string" && Array.isArray(item.modules))) {
          const restored = parsedDrafts as Course[];
          const restoredIds = new Set(restored.map((item) => item.id));
          const merged = [...restored, ...courses.filter((item) => !restoredIds.has(item.id))];
          setStudioCourses(merged);
          setSavedStudioCourses(merged);
          setStudioSaveMessage("Saved drafts restored from this browser.");
        }
      }
    } catch {
      setStudioSaveMessage("Could not restore saved drafts. You can reset the demo and try again.");
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SavedProgress>;
        setProgressData({
          viewed: Array.isArray(parsed.viewed) ? parsed.viewed : [],
          completed: Array.isArray(parsed.completed) ? parsed.completed : [],
          passed: Array.isArray(parsed.passed) ? parsed.passed : [],
          reflections: parsed.reflections && typeof parsed.reflections === "object" ? parsed.reflections : {},
          feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
        });
      }
    } catch {
      setProgressData(emptyProgress);
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progressData));
    } catch {
      // Browser storage may be unavailable; the lesson can still be used in this session.
    }
  }, [progressData, storageReady]);

  const publication = publications.find((item) => item.id === publicationId) ?? publications[0];
  const course = studioCourses.find((item) => item.id === courseId) ?? studioCourses[0];
  const studioCourse = studioCourses.find((item) => item.id === studioCourseId) ?? studioCourses[0];
  const studioLessons = useMemo(() => getCourseLessons(studioCourse), [studioCourse]);
  const studioLesson = studioLessons.find((item) => item.id === studioLessonId) ?? studioLessons[0];
  const savedStudioCourse = savedStudioCourses.find((item) => item.id === studioCourseId) ?? savedStudioCourses[0];
  const savedStudioLesson = savedStudioCourse ? getCourseLessons(savedStudioCourse).find((item) => item.id === studioLessonId) ?? getCourseLessons(savedStudioCourse)[0] : undefined;
  const studioHasUnsavedChanges = JSON.stringify(studioCourses) !== JSON.stringify(savedStudioCourses);
  const studioSelectedBlock = studioLesson?.blocks.find((item) => item.id === studioSelectedBlockId) ?? studioLesson?.blocks[0];
  const lessons = useMemo(() => getCourseLessons(course), [course]);
  const currentLesson = lessons[lessonIndex] ?? lessons[0];
  const activeLessonId = currentLesson?.id ?? "no-lesson";
  const currentLessonKey = course.id + ":" + activeLessonId;
  const currentViewed = progressData.viewed.includes(currentLessonKey);
  const currentCompleted = progressData.completed.includes(currentLessonKey);
  const currentPassed = progressData.passed.includes(currentLessonKey);
  const currentHasAssessment = currentLesson?.blocks.some((block) => block.type === "quiz") ?? false;
  const currentNeedsPass = currentLesson?.completionMode === "confirm-and-pass";
  const completedCount = lessons.filter((item) => progressData.completed.includes(course.id + ":" + item.id)).length;
  const viewedCount = lessons.filter((item) => progressData.viewed.includes(course.id + ":" + item.id)).length;
  const progress = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;
  const allLessons = studioCourses.flatMap((item) => getCourseLessons(item).map((lesson) => ({ courseId: item.id, lessonId: lesson.id })));
  const overallCompleted = allLessons.filter((item) => progressData.completed.includes(item.courseId + ":" + item.lessonId)).length;
  const overallProgress = allLessons.length ? Math.round((overallCompleted / allLessons.length) * 100) : 0;
  const filteredPublications = publications.filter((item) => (item.title + " " + item.description).toLowerCase().includes(query.toLowerCase()));
  const filteredCourses = studioCourses.filter((item) => (item.title + " " + item.description).toLowerCase().includes(query.toLowerCase()));
  const readingPublication = readingPanel ? publications.find((item) => item.id === readingPanel.publicationId) : null;
  const readingChapter = readingPublication?.chapters[readingPanel?.chapterIndex ?? 0];

  function updateStudioCourse(patch: Partial<Course>) {
    setStudioCourses((items) => items.map((item) => item.id === studioCourseId ? { ...item, ...patch } : item));
  }

  function updateStudioModule(title: string) {
    if (!studioLesson) return;
    const moduleIndex = studioLesson.moduleIndex ?? 0;
    setStudioCourses((items) => items.map((item) => item.id !== studioCourseId ? item : ({
      ...item,
      modules: item.modules.map((module, index) => index === moduleIndex ? { ...module, title } : module),
    })));
  }

  function updateStudioLesson(patch: Partial<Lesson>) {
    if (!studioLesson) return;
    setStudioCourses((items) => items.map((item) => item.id !== studioCourseId ? item : ({
      ...item,
      modules: item.modules.map((module) => ({
        ...module,
        lessons: module.lessons.map((lesson) => lesson.id === studioLesson.id ? { ...lesson, ...patch } : lesson),
      })),
    })));
  }

  function updateStudioBlock(blockId: string, update: (block: LessonBlock) => LessonBlock) {
    if (!studioLesson) return;
    setStudioCourses((items) => items.map((item) => item.id !== studioCourseId ? item : ({
      ...item,
      modules: item.modules.map((module) => ({
        ...module,
        lessons: module.lessons.map((lesson) => lesson.id === studioLesson.id ? {
          ...lesson, blocks: lesson.blocks.map((block) => block.id === blockId ? update(block) : block),
        } : lesson),
      })),
    })));
  }

  function patchSelectedStudioBlock(patch: Record<string, unknown>) {
    if (studioSelectedBlock) updateStudioBlock(studioSelectedBlock.id, (block) => ({ ...block, ...patch }) as LessonBlock);
  }

  function addStudioBlock(type: string) {
    if (!studioLesson) return;
    const id = "demo-" + type + "-" + Date.now();
    let block: LessonBlock;
    switch (type) {
      case "text": block = { id, type: "text", heading: "New section", body: "Add the teaching text for this section." }; break;
      case "list": block = { id, type: "list", heading: "Key points", items: ["First point", "Second point"] }; break;
      case "table": block = { id, type: "table", heading: "Comparison", headers: ["Item", "Description"], rows: [["Example", "Add details here"]] }; break;
      case "callout": block = { id, type: "callout", label: "Remember", body: "Add an important note for learners." }; break;
      case "quote": block = { id, type: "quote", body: "Add a quotation.", source: "Source or attribution" }; break;
      case "scripture": block = { id, type: "scripture", reference: "Reference to be verified", text: "Add an approved excerpt or reference note." }; break;
      case "source": block = { id, type: "source", heading: "Sources and bibliography", entries: ["Add a verified source"] }; break;
      case "image": case "diagram": case "audio": case "document":
        block = { id, type: "media", mediaType: type, title: type === "image" ? "Supporting image" : type === "diagram" ? "Study diagram" : type === "audio" ? "Audio explanation" : "Downloadable document", description: "Describe this supporting resource." };
        break;
      case "video": block = { id, type: "video", title: "Supporting video", description: "Describe what the video teaches or demonstrates." }; break;
      case "reading": block = { id, type: "reading", publicationId: publications[0].id, chapterIndex: 0, note: "Explain why this Library reading is relevant." }; break;
      case "faq": block = { id, type: "faq", items: [{ question: "What should learners know?", answer: "Add a clear answer." }] }; break;
      case "activity": block = { id, type: "activity", title: "Personal reflection", prompt: "What stood out to you?", instructions: "Write a short private note." }; break;
      case "question": block = { id, type: "question", question: "Add a question for learners to consider." }; break;
      case "quiz": block = { id, type: "quiz", question: "Add a knowledge-check question.", options: [{ id: "option-1", label: "First answer" }, { id: "option-2", label: "Second answer" }], correctOptionId: "option-1", explanation: "Explain why the correct answer is right." }; break;
      case "summary": block = { id, type: "summary", title: "Lesson summary", keyPoints: ["First key point", "Second key point"], furtherReading: "Add further reading." }; break;
      default: return;
    }
    updateStudioLesson({ blocks: [...studioLesson.blocks, block] });
    setStudioSelectedBlockId(id);
    setStudioAddBlockType("");
  }

  function moveStudioBlock(index: number, offset: number) {
    if (!studioLesson) return;
    const next = index + offset;
    if (next < 0 || next >= studioLesson.blocks.length) return;
    const blocks = [...studioLesson.blocks];
    [blocks[index], blocks[next]] = [blocks[next], blocks[index]];
    updateStudioLesson({ blocks });
  }

  function removeStudioBlock(blockId: string) {
    if (!studioLesson) return;
    const remaining = studioLesson.blocks.filter((block) => block.id !== blockId);
    updateStudioLesson({ blocks: remaining });
    setStudioSelectedBlockId(remaining[0]?.id ?? "");
  }

  function addStudioLesson() {
    const id = "demo-lesson-" + Date.now();
    const lesson: Lesson = { id, title: "New sample lesson", objective: "Describe what learners should understand by the end of this lesson.", estimatedMinutes: 10, blocks: [{ id: id + "-intro", type: "text", heading: "Introduction", body: "Start writing your lesson content here." }] };
    const moduleIndex = studioLesson?.moduleIndex ?? 0;
    setStudioCourses((items) => items.map((item) => item.id !== studioCourseId ? item : ({ ...item, modules: item.modules.map((module, index) => index === moduleIndex ? { ...module, lessons: [...module.lessons, lesson] } : module) })));
    setStudioLessonId(id); setStudioSelectedBlockId(id + "-intro"); setLessonIndex(studioLessons.length); setCourseId(studioCourseId);
  }

  function addStudioModule() {
    const id = "demo-lesson-" + Date.now();
    const lesson: Lesson = { id, title: "First lesson", objective: "Describe the learning objective for this module.", estimatedMinutes: 10, blocks: [{ id: id + "-intro", type: "text", heading: "Introduction", body: "Add the first teaching section." }] };
    setStudioCourses((items) => items.map((item) => item.id !== studioCourseId ? item : ({ ...item, modules: [...item.modules, { title: "New sample module", lessons: [lesson] }] })));
    setStudioLessonId(id); setStudioSelectedBlockId(id + "-intro"); setLessonIndex(studioLessons.length); setCourseId(studioCourseId);
  }

  function saveStudioDraft(andPreview = false) {
    const snapshot = JSON.parse(JSON.stringify(studioCourses)) as Course[];
    try {
      window.localStorage.setItem(STUDIO_DRAFTS_KEY, JSON.stringify(snapshot));
      setSavedStudioCourses(snapshot);
      setStudioSaveMessage("Saved successfully in this browser. Your draft will remain available after refresh on this device; it is not published.");
      if (andPreview) setStudioStep("preview");
    } catch {
      setStudioSaveMessage("Save failed. Browser storage may be unavailable or full. Your current edits are still on screen; try again or reduce large embedded media.");
    }
  }

  function resetStudioDemo() {
    setStudioCourses(JSON.parse(JSON.stringify(courses)) as Course[]);
    const resetSnapshot = JSON.parse(JSON.stringify(courses)) as Course[];
    setSavedStudioCourses(resetSnapshot);
    try {
      window.localStorage.setItem(STUDIO_DRAFTS_KEY, JSON.stringify(resetSnapshot));
      setStudioSaveMessage("Demo content reset and saved locally.");
    } catch {
      setStudioSaveMessage("Demo content reset on screen, but browser storage could not be updated.");
    }
    setStudioCourseId("creation-test-course"); setStudioLessonId("chapter-1-creation");
    setStudioSelectedBlockId("creation-section-1-1"); setStudioAddBlockType("");
    setCourseId("creation-test-course"); setLessonIndex(0);
  }

  function studioField(label: string, value: string, onChange: (nextValue: string) => void, multiline = false, placeholder = "") {
    return <label className="studio-field"><span>{label}</span>{multiline
      ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} placeholder={placeholder} />
      : <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />}</label>;
  }

  function openCourse(id: string) {
    setCourseId(id);
    setLessonIndex(0);
    setAnswer("");
    setAccessMessage("");
    setCompletionMessage("");
    setPage("course");
  }

  function openLesson(id: string, lessonId: string) {
    const selectedCourse = studioCourses.find((item) => item.id === id) ?? studioCourses[0];
    const selectedLessons = getCourseLessons(selectedCourse);
    const selectedIndex = selectedLessons.findIndex((item) => item.id === lessonId);
    const selectedLesson = selectedLessons[selectedIndex];
    if (!selectedLesson) return;
    const missing = getMissingPrerequisiteTitles(selectedCourse, selectedLesson, progressData.completed);
    if (missing.length) {
      setAccessMessage("This lesson is available after you complete: " + missing.join(", ") + ".");
      setPage("course");
      return;
    }
    setAccessMessage("");
    setCompletionMessage("");
    setCourseId(id);
    setLessonIndex(Math.max(0, selectedIndex));
    setFeedbackRating("");
    setFeedbackComment("");
    const key = selectedCourse.id + ":" + selectedLesson.id;
    setProgressData((previous) => ({
      ...previous,
      viewed: previous.viewed.includes(key) ? previous.viewed : [...previous.viewed, key],
    }));
    setPage("lesson");
  }

  function continueCourse(id: string) {
    const selectedCourse = studioCourses.find((item) => item.id === id) ?? studioCourses[0];
    const courseLessons = getCourseLessons(selectedCourse);
    const next = courseLessons.find((item) =>
      !progressData.completed.includes(selectedCourse.id + ":" + item.id) &&
      getMissingPrerequisiteTitles(selectedCourse, item, progressData.completed).length === 0,
    ) ?? courseLessons[0];
    if (next) openLesson(id, next.id);
  }

  function markComplete() {
    if (!currentLesson) return;
    const key = course.id + ":" + currentLesson.id;
    if (currentNeedsPass && !currentPassed) {
      setCompletionMessage("Complete the knowledge check successfully before marking this lesson complete.");
      return;
    }
    setCompletionMessage("");
    setProgressData((previous) => ({
      ...previous,
      viewed: previous.viewed.includes(key) ? previous.viewed : [...previous.viewed, key],
      completed: previous.completed.includes(key) ? previous.completed : [...previous.completed, key],
    }));
    if (course.navigationMode === "guided") {
      const nextIndex = lessons.findIndex((item, index) =>
        index > lessonIndex &&
        !progressData.completed.includes(course.id + ":" + item.id) &&
        getMissingPrerequisiteTitles(course, item, [...progressData.completed, key]).length === 0,
      );
      if (nextIndex >= 0) {
        const nextKey = course.id + ":" + lessons[nextIndex].id;
        setLessonIndex(nextIndex);
        setFeedbackRating("");
        setFeedbackComment("");
        setProgressData((previous) => ({
          ...previous,
          viewed: previous.viewed.includes(nextKey) ? previous.viewed : [...previous.viewed, nextKey],
        }));
        return;
      }
    }
    setPage("course");
  }

  function saveFeedback() {
    if (!currentLesson || !feedbackRating) return;
    const record: FeedbackRecord = {
      id: currentLesson.id + "-" + Date.now(),
      courseId: course.id,
      courseTitle: course.title,
      lessonId: currentLesson.id,
      lessonTitle: currentLesson.title,
      rating: feedbackRating,
      comment: feedbackComment.trim(),
      createdAt: new Date().toISOString(),
    };
    setProgressData((previous) => ({ ...previous, feedback: [record, ...previous.feedback] }));
    setFeedbackRating("");
    setFeedbackComment("");
  }

  function saveReflection(key: string, value: string) {
    setProgressData((previous) => ({
      ...previous,
      reflections: { ...previous.reflections, [key]: value },
    }));
  }

  function openReading(id: string, chapterIndex = 0) {
    setReadingPanel({ publicationId: id, chapterIndex });
  }

  function renderBlock(block: LessonBlock) {
    switch (block.type) {
      case "text": {
        const paragraphs = block.body.split(/\\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
        return <section className="lesson-block" key={block.id}>{block.heading && <h2>{block.heading}</h2>}{paragraphs.map((paragraph, index) => <p key={block.id + "-p-" + index}>{paragraph}</p>)}</section>;
      }
      case "list":
        return <section className="lesson-block" key={block.id}><h2>{block.heading}</h2><ul className="lesson-list">{block.items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
      case "table":
        return <section className="lesson-block" key={block.id}><h2>{block.heading}</h2><div className="lesson-table-wrap"><table className="lesson-table"><thead><tr>{block.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{block.rows.map((row, index) => <tr key={block.id + "-" + index}>{row.map((cell, cellIndex) => <td key={block.id + "-" + index + "-" + cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div></section>;
      case "callout":
        return <aside className="lesson-callout" key={block.id}><strong>{block.label}</strong><p>{block.body}</p></aside>;
      case "quote":
        return <blockquote className="lesson-quote" key={block.id}><p>“{block.body}”</p><cite>{block.source}</cite></blockquote>;
      case "scripture":
        return <section className="lesson-source-card" key={block.id}><div className="kicker">Scripture reference · sample placeholder</div><h3>{block.reference}</h3><p>{block.text}</p></section>;
      case "source":
        return <section className="lesson-source-card" key={block.id}><div className="kicker">Sources and bibliography</div><h3>{block.heading}</h3><ul>{block.entries.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>;
      case "media":
        return <section className="video-resource" key={block.id}>
          <div className="video-heading"><span className="video-play">{block.mediaType === "audio" ? "♫" : block.mediaType === "document" ? "↓" : "▧"}</span><div><div className="kicker">{block.mediaType} resource</div><h3>{block.title}</h3></div></div>
          <p>{block.description}</p>
          {block.assetUrl ? (
            block.mediaType === "image" || block.mediaType === "diagram"
              ? <img className="lesson-media-image" src={block.assetUrl} alt={block.altText || block.title} />
              : block.mediaType === "audio"
                ? <audio className="lesson-audio" controls preload="metadata" src={block.assetUrl}>Your browser does not support audio playback.</audio>
                : <a className="btn secondary lesson-document-link" href={block.assetUrl} target="_blank" rel="noreferrer">Open supporting document ↗</a>
          ) : <div className="video-empty">{block.mediaType === "image" ? "Image placeholder · An approved image will appear here." : block.mediaType === "diagram" ? "Diagram placeholder · An approved diagram will appear here." : block.mediaType === "audio" ? "Audio placeholder · Audio playback will be available when an approved file is supplied." : "Document placeholder · A learner will be able to open or download the approved document."}</div>}
        </section>;
      case "summary":
        return <section className="lesson-summary" key={block.id}><div className="kicker">Lesson summary</div><h2>{block.title}</h2><ul>{block.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>{block.furtherReading && <p><strong>Further reading:</strong> {block.furtherReading}</p>}</section>;
      case "question":
        return <section className="lesson-question" key={block.id}><div className="kicker">Consider this question</div><p>{block.question}</p></section>;
      case "reading": {
        const linked = publications.find((item) => item.id === block.publicationId);
        if (!linked) return null;
        const chapter = linked.chapters[block.chapterIndex ?? 0];
        return <section className="lesson-resource" key={block.id}><div className="resource-icon">▤</div><div className="resource-copy"><div className="kicker">Study Library reading</div><strong>{linked.title}</strong><p>{block.note}</p>{chapter && <small>Suggested chapter: {chapter.title}</small>}</div><button className="btn secondary" onClick={() => openReading(linked.id, block.chapterIndex ?? 0)}>Read in context</button></section>;
      }
      case "video":
        return <section className="video-resource" key={block.id}><div className="video-heading"><span className="video-play">▶</span><div><div className="kicker">Video resource</div><h3>{block.title}</h3></div></div><p>{block.description}</p>{block.assetUrl ? <video className="lesson-video" controls preload="metadata"><source src={block.assetUrl} />Your browser does not support the video element.</video> : <div className="video-empty">Video slot ready · An authorised course editor can attach an approved video file here.</div>}</section>;
      case "faq":
        return <section className="lesson-faq" key={block.id}><div className="kicker">Frequently asked questions</div><h2>Questions about this lesson</h2>{block.items.map((item, index) => <details className="faq-item" key={block.id + "-" + index}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>;
      case "activity": {
        const reflectionKey = activeLessonId + ":" + block.id;
        return <section className="lesson-activity" key={block.id}><div className="kicker">Study activity</div><h2>{block.title}</h2><p><strong>{block.prompt}</strong></p><p>{block.instructions}</p><textarea value={progressData.reflections[reflectionKey] ?? ""} onChange={(event) => saveReflection(reflectionKey, event.target.value)} placeholder="Write your notes here…" rows={4} aria-label={block.title + " response"} /><div className="reader-meta">Saved in this browser preview</div></section>;
      }
      case "quiz": {
        const selected = quizAnswers[block.id] ?? "";
        const feedbackText = quizFeedback[block.id] ?? "";
        return <section className="lesson-quiz" key={block.id}><div className="kicker">Knowledge check</div><h2>{block.question}</h2><div className="quiz-options">{block.options.map((option) => <label className={"quiz-option " + (selected === option.id ? "selected" : "")} key={option.id}><input type="radio" name={"quiz-" + block.id} value={option.id} checked={selected === option.id} onChange={() => { setQuizAnswers((previous) => ({ ...previous, [block.id]: option.id })); setQuizFeedback((previous) => ({ ...previous, [block.id]: "" })); }} /><span>{option.label}</span></label>)}</div><button className="btn secondary" disabled={!selected} onClick={() => {
          const correct = selected === block.correctOptionId;
          setQuizFeedback((previous) => ({ ...previous, [block.id]: correct ? "Passed. " + block.explanation : "Not passed yet. Review the lesson and try again." }));
          if (correct) {
            const key = course.id + ":" + activeLessonId;
            setProgressData((previous) => ({ ...previous, passed: previous.passed.includes(key) ? previous.passed : [...previous.passed, key] }));
          }
        }}>Check answer</button>{feedbackText && <p className="quiz-feedback" role="status">{feedbackText}</p>}</section>;
      }
      default:
        return null;
    }
  }

  return (
    <>
      <header className="site-header"><div className="header-inner">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage("home"); }}>
          <span className="brand-mark">E</span><span>ERToc<small>Learning Portal</small></span>
        </a>
        <nav className="nav" aria-label="Main navigation">
          {([["home", "Home"], ["library", "Study Library"], ["courses", "Courses"], ["dashboard", "My Learning"], ["studio", "Content Studio"], ["workspace", "Learning review"]] as [Page, string][]).map(([id, label]) => <button key={id} className={page === id || (page === "publication" && id === "library") || (["course", "lesson"].includes(page) && id === "courses") ? "active" : ""} onClick={() => { setPage(id); if (id === "studio") { setCourseId(studioCourseId); setLessonIndex(Math.max(0, studioLessons.findIndex((item) => item.id === studioLessonId))); } }}>{label}</button>)}
        </nav>
      </div></header>
      <main>
        {page === "home" && <>
          <section className="hero">
            <div><div className="eyebrow">Study · Learn · Grow</div><h1>A place to explore, study and learn together.</h1><p>The ERToc Learning Portal brings Church publications and guided learning programmes into one thoughtful, accessible space — with supporting reading available alongside each study.</p><div className="hero-actions"><button className="btn" onClick={() => setPage("library")}>Explore the Study Library</button><button className="btn secondary" onClick={() => setPage("courses")}>Browse courses</button></div></div>
            <div className="hero-art" aria-hidden="true"><div className="book-stack"><div className="book one"><span>ERToc · Study</span><strong>Read<br />with care.</strong><small>Study Library</small></div><div className="book two"><span>Learning</span><strong>Learn<br />together.</strong><small>Learning Portal</small></div><div className="book three"><span>Explore · Reflect</span><strong>Grow in<br />understanding.</strong><small>ERToc</small></div></div></div>
          </section>
          <section className="section"><div className="section-head"><div><div className="eyebrow" style={{ color: "var(--green)" }}>Discover</div><h2>Explore the portal</h2><p>Read publications, follow a guided study and return to your learning progress.</p></div></div><div className="grid">
            <button className="card" onClick={() => setPage("library")} style={{ textAlign: "left" }}><div className="card-top"><span className="icon-tile">▤</span><span className="pill">Read</span></div><h3>Study Library</h3><p>A simple reading area for publications, chapters and reference materials.</p><span className="card-action">Explore publications →</span></button>
            <button className="card" onClick={() => setPage("courses")} style={{ textAlign: "left" }}><div className="card-top"><span className="icon-tile">◫</span><span className="pill">Study</span></div><h3>Learning programmes</h3><p>Follow lessons in order, with linked reading, videos, questions and activities.</p><span className="card-action">Browse courses →</span></button>
            <button className="card" onClick={() => setPage("dashboard")} style={{ textAlign: "left" }}><div className="card-top"><span className="icon-tile">◷</span><span className="pill">Progress</span></div><h3>My learning</h3><p>Return to a course and see which lessons you have completed.</p><span className="card-action">View dashboard →</span></button>
          </div></section>
          <section className="section"><div className="notice">Demonstration preview: all sample titles and lesson text are fictional placeholders, not approved Church teaching. Progress, notes and feedback are saved only in this browser; account-based storage and provider reporting require the backend and authentication stages.</div></section>
        </>}
        {page === "library" && <><div className="page-head"><div className="eyebrow">Read and explore</div><h1 className="page-title">Study Library</h1><p>A straightforward reading area for publications and reference materials. Courses link to the relevant book or chapter when learners need more context.</p></div><div className="toolbar"><input className="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search publications…" aria-label="Search publications" /></div><div className="grid">{filteredPublications.map((item) => <article className="card" key={item.id}><div className="card-top"><span className="icon-tile">▤</span><span className="pill">{item.category}</span></div><h3>{item.title}</h3><p>{item.description}</p><button className="text-link" onClick={() => { setPublicationId(item.id); setPage("publication"); }}>Open publication →</button></article>)}</div>{filteredPublications.length === 0 && <div className="empty">No publications match that search.</div>}</>}
        {page === "publication" && <><button className="text-link" onClick={() => setPage("library")}>← Back to Study Library</button><div className="reader-layout"><aside className="sidebar"><div className="kicker">In this publication</div><h3>{publication.title}</h3>{publication.chapters.map((chapter, index) => <button className="sidebar-item" key={chapter.title} onClick={() => document.getElementById("chapter-" + index)?.scrollIntoView({ behavior: "smooth" })}>{index + 1}. {chapter.title}</button>)}</aside><article className="reader"><span className="pill">Fictional demonstration</span><h1>{publication.title}</h1><p className="reader-meta">{publication.category} · Sample publication</p><p>{publication.description}</p>{publication.chapters.map((chapter, index) => <section id={"chapter-" + index} key={chapter.title}><h2>{index + 1}. {chapter.title}</h2><p>{chapter.body}</p><div className="reference">Example source/reference block. Approved Scripture and publication references will be entered by authorised editors.</div></section>)}</article></div></>}
        {page === "courses" && <><div className="page-head"><div className="eyebrow">Learn at your own pace</div><h1 className="page-title">Learning programmes</h1><p>Each course is arranged into short modules and lessons. Supporting books, videos, FAQs and activities appear where they are relevant to the study.</p></div><div className="toolbar"><input className="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses…" aria-label="Search courses" /></div><div className="grid">{filteredCourses.map((item) => <article className="card" key={item.id}><div className="card-top"><span className="icon-tile">◫</span><span className="pill">{item.level}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="reader-meta">{item.duration} · {item.modules.length} modules · {getCourseLessons(item).length} lessons · {item.navigationMode === "guided" ? "Guided" : "Open study"}</div><button className="text-link" onClick={() => openCourse(item.id)}>View course →</button></article>)}</div>{filteredCourses.length === 0 && <div className="empty">No courses match that search.</div>}</>}
        {page === "course" && <>
          <button className="text-link" onClick={() => setPage("courses")}>← Back to courses</button>
          <div className="page-head">
            <div className="eyebrow">Course overview · {course.level}</div>
            <h1 className="page-title">{course.title}</h1>
            <p>{course.description}</p>
            <div className="course-mode-row"><span className="pill">{course.navigationMode === "guided" ? "Guided learning" : "Open study"}</span><span className="reader-meta">{course.duration} · {lessons.length} lessons</span></div>
          </div>
          {accessMessage && <div className="notice" role="status">{accessMessage}</div>}
          <section className="surface course-progress">
            <div className="course-row"><strong>Your learning progress</strong><span className="reader-meta">{completedCount} completed · {viewedCount} viewed · {progress}%</span></div>
            <div className="progress-track"><span style={{ width: progress + "%" }} /></div>
            <button className="btn" style={{ marginTop: 16 }} onClick={() => continueCourse(course.id)}>{completedCount === lessons.length && lessons.length > 0 ? "Review course" : "Continue learning"} →</button>
          </section>
          <section className="surface">
            <div className="kicker">Recommended reading</div><h2 className="surface-title">From the Study Library</h2>
            <p className="reader-meta">Supporting publications are available for reading. Open a resource and return to your course when you are ready.</p>
            {course.publicationIds.map((id) => { const linked = publications.find((item) => item.id === id); return linked ? <div className="course-row" key={linked.id}><div><strong>{linked.title}</strong><small>{linked.category} · {linked.chapters.length} chapters</small></div><button className="btn secondary" onClick={() => openReading(linked.id, 0)}>Read in context</button></div> : null; })}
          </section>
          <section className="surface">
            <div className="kicker">Course outline</div><h2 className="surface-title">Modules and lessons</h2>
            {course.modules.map((module, moduleIndex) => {
              const moduleCompleted = module.lessons.filter((lesson) => progressData.completed.includes(course.id + ":" + lesson.id)).length;
              const moduleProgress = module.lessons.length ? Math.round(moduleCompleted / module.lessons.length * 100) : 0;
              return <div key={module.title} className="course-module">
                <div className="course-module-heading"><div><div className="kicker">Module {moduleIndex + 1}</div><h3 className="module-title">{module.title}</h3></div><span className="reader-meta">{moduleCompleted}/{module.lessons.length} completed · {moduleProgress}%</span></div>
                <div className="progress-track"><span style={{ width: moduleProgress + "%" }} /></div>
                {module.lessons.map((lesson) => {
                  const key = course.id + ":" + lesson.id;
                  const isViewed = progressData.viewed.includes(key);
                  const isDone = progressData.completed.includes(key);
                  const isPassed = progressData.passed.includes(key);
                  const missing = getMissingPrerequisiteTitles(course, lesson, progressData.completed);
                  const hasQuiz = lesson.blocks.some((block) => block.type === "quiz");
                  return <div className="course-row course-lesson-row" key={lesson.id}>
                    <div className="course-lesson-copy">
                      <strong>{lesson.title}</strong>
                      <small>{lesson.estimatedMinutes} minutes</small>
                      <div className="status-list">
                        <span className={"status-chip " + (isViewed ? "status-viewed" : "")}>{isViewed ? "Viewed" : "Not viewed"}</span>
                        <span className={"status-chip " + (isDone ? "status-completed" : "")}>{isDone ? "Completed" : "Not completed"}</span>
                        {hasQuiz && <span className={"status-chip " + (isPassed ? "status-passed" : "")}>{isPassed ? "Passed" : "Not passed"}</span>}
                      </div>
                      {missing.length > 0 && <small className="prerequisite-note">Available after: {missing.join(", ")}</small>}
                    </div>
                    <button className="btn secondary" disabled={missing.length > 0} onClick={() => openLesson(course.id, lesson.id)}>{missing.length ? "Prerequisite required" : isDone ? "Review lesson" : "Open lesson"}</button>
                  </div>;
                })}
              </div>;
            })}
          </section>
        </>}
        {page === "lesson" && currentLesson && <>
          <button className="text-link" onClick={() => setPage("course")}>← Back to course overview</button>
          <div className="lesson-shell">
            <aside className="sidebar lesson-sidebar">
              <div className="kicker">Your study path</div><h3>{course.title}</h3>
              <div className="lesson-mini-progress"><div className="course-row"><small>Course progress</small><strong>{progress}%</strong></div><div className="progress-track"><span style={{ width: progress + "%" }} /></div></div>
              {lessons.map((item, index) => {
                const key = course.id + ":" + item.id;
                const isDone = progressData.completed.includes(key);
                const missing = getMissingPrerequisiteTitles(course, item, progressData.completed);
                return <button key={item.id} className={"sidebar-item " + (index === lessonIndex ? "active" : "")} disabled={missing.length > 0} title={missing.length ? "Available after: " + missing.join(", ") : item.title} onClick={() => openLesson(course.id, item.id)}>
                  {index + 1}. {item.title}{isDone ? " · Completed" : missing.length ? " · Prerequisite" : progressData.viewed.includes(key) ? " · Viewed" : ""}
                </button>;
              })}
            </aside>
            <article className="reader lesson-reader">
              <div className="lesson-status-heading">
                <span className="pill">Lesson {lessonIndex + 1} of {lessons.length}</span>
                <div className="status-list">
                  <span className={"status-chip " + (currentViewed ? "status-viewed" : "")}>{currentViewed ? "Viewed" : "Not viewed"}</span>
                  <span className={"status-chip " + (currentCompleted ? "status-completed" : "")}>{currentCompleted ? "Completed" : "Not completed"}</span>
                  {currentHasAssessment && <span className={"status-chip " + (currentPassed ? "status-passed" : "")}>{currentPassed ? "Passed" : "Not passed"}</span>}
                </div>
              </div>
              <div className="reader-meta" style={{ marginTop: 14 }}>{currentLesson.moduleTitle} · About {currentLesson.estimatedMinutes} minutes</div>
              <h1>{currentLesson.title}</h1>
              <div className="objective-box"><div className="kicker">By the end of this lesson</div><p>{currentLesson.objective}</p></div>
              {currentNeedsPass && <div className="notice completion-rule-note">Completion setting: reading, learner confirmation and passing the knowledge check.</div>}
              {completionMessage && <div className="notice" role="status">{completionMessage}</div>}
              <div className="lesson-content">{currentLesson.blocks.map((block) => renderBlock(block))}</div>
              <section className="lesson-feedback">
                <div className="kicker">Help us improve this study</div><h2>Was this lesson helpful?</h2>
                <p>Your response helps the course provider understand where learners may need clearer explanations or additional support.</p>
                <div className="feedback-actions"><button className={"feedback-choice " + (feedbackRating === "helpful" ? "selected" : "")} onClick={() => setFeedbackRating("helpful")}>Yes, it was helpful</button><button className={"feedback-choice " + (feedbackRating === "not-yet" ? "selected" : "")} onClick={() => setFeedbackRating("not-yet")}>I need more explanation</button></div>
                <textarea value={feedbackComment} onChange={(event) => setFeedbackComment(event.target.value)} rows={3} placeholder="Optional: tell the provider what was clear or what could be improved…" aria-label="Optional lesson feedback" />
                <button className="btn secondary" disabled={!feedbackRating} onClick={saveFeedback}>Submit feedback</button>
                <div className="reader-meta">Preview only: feedback is stored in this browser and is not yet sent to the course provider.</div>
              </section>
              <div className="lesson-footer">
                <button className="btn secondary" disabled={lessonIndex === 0} onClick={() => openLesson(course.id, lessons[lessonIndex - 1].id)}>← Previous lesson</button>
                <button className="btn" onClick={markComplete}>{currentCompleted ? "Continue" : "Confirm reading & complete"} →</button>
                <button className="btn secondary" disabled={lessonIndex >= lessons.length - 1 || getMissingPrerequisiteTitles(course, lessons[lessonIndex + 1], progressData.completed).length > 0} onClick={() => openLesson(course.id, lessons[lessonIndex + 1].id)}>Next lesson →</button>
              </div>
            </article>
          </div>
        </>}
        {page === "dashboard" && <><div className="page-head"><div className="eyebrow">Your learning</div><h1 className="page-title">My learning</h1><p>Continue a study and see your saved lesson completion. This preview saves progress and notes in this browser only.</p></div><div className="stat-grid"><div className="stat"><strong>{studioCourses.length}</strong><span>Sample courses</span></div><div className="stat"><strong>{progressData.viewed.length}</strong><span>Lessons viewed</span></div><div className="stat"><strong>{overallCompleted}</strong><span>Lessons completed</span></div><div className="stat"><strong>{progressData.passed.length}</strong><span>Checks passed</span></div></div><div className="reader-meta">{overallProgress}% of all sample lessons completed. Viewed, completed and passed are tracked separately.</div><div className="surface">{studioCourses.map((item) => { const itemLessons = getCourseLessons(item); const itemCompleted = itemLessons.filter((lesson) => progressData.completed.includes(item.id + ":" + lesson.id)).length; const itemProgress = itemLessons.length ? Math.round(itemCompleted / itemLessons.length * 100) : 0; return <div className="dashboard-course" key={item.id}><div className="course-row"><div><strong>{item.title}</strong><small>{itemCompleted} of {itemLessons.length} lessons · {item.duration}</small></div><button className="btn secondary" onClick={() => continueCourse(item.id)}>Continue</button></div><div className="progress-track"><span style={{ width: itemProgress + "%" }} /></div></div>; })}</div></>}
        {page === "studio" && studioLesson && <>
          <div className="page-head studio-page-head">
            <div className="eyebrow">Author workspace · demonstration</div>
            <h1 className="page-title">Content Studio</h1>
            <p>Work through one focused step at a time. Your sample changes stay in this browser tab.</p>
          </div>
          <div className="studio-notice"><strong>Demo workspace only.</strong> No database or publishing connection. Locally selected media files are temporary previews and are not uploaded.</div>
          <div className="studio-toolbar studio-toolbar-simple">
            <label className="studio-field studio-course-picker"><span>Working course</span><select value={studioCourseId} onChange={(event) => {
              const nextId = event.target.value;
              const nextCourse = studioCourses.find((item) => item.id === nextId) ?? studioCourses[0];
              const first = getCourseLessons(nextCourse)[0];
              setStudioCourseId(nextId); setStudioLessonId(first?.id ?? ""); setStudioSelectedBlockId(first?.blocks[0]?.id ?? "");
              setCourseId(nextId); setLessonIndex(0); setStudioStep("structure");
            }}>{studioCourses.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
            <div className="studio-toolbar-actions"><span className="pill">Sample draft · Not published</span><button className="btn secondary" onClick={resetStudioDemo}>Reset demo</button></div>
          </div>

          <nav className="studio-step-tabs" aria-label="Content Studio steps">
            <button className={studioStep === "structure" ? "active" : ""} aria-current={studioStep === "structure" ? "step" : undefined} onClick={() => setStudioStep("structure")}>
              <span className="studio-step-number">1</span><span><strong>Structure</strong><small>Course, modules and lessons</small></span>
            </button>
            <button className={studioStep === "lesson" ? "active" : ""} aria-current={studioStep === "lesson" ? "step" : undefined} onClick={() => setStudioStep("lesson")}>
              <span className="studio-step-number">2</span><span><strong>Edit lesson</strong><small>Details and content blocks</small></span>
            </button>
            <button className={studioStep === "preview" ? "active" : ""} aria-current={studioStep === "preview" ? "step" : undefined} onClick={() => setStudioStep("preview")}>
              <span className="studio-step-number">3</span><span><strong>Preview</strong><small>Student presentation</small></span>
            </button>
          </nav>

          {studioStep === "structure" && <section className="studio-step-panel">
            <div className="studio-panel-heading"><div><div className="kicker">Step 1 · Course structure</div><h2>Organise your course</h2><p>Set the course information, then choose a lesson to work on.</p></div><div><span className="pill">Saved locally · demo draft</span><div className="reader-meta">{studioCourse.modules.length} modules · {studioLessons.length} lessons</div></div></div>
            <div className="studio-structure-grid">
              <section className="surface studio-structure-details">
                <div className="studio-card-heading"><span className="icon-tile">◫</span><div><strong>Course details</strong><small>Basic information learners will see</small></div></div>
                {studioField("Course title", studioCourse.title, (value) => updateStudioCourse({ title: value }))}
                {studioField("Course description", studioCourse.description, (value) => updateStudioCourse({ description: value }), true)}
              </section>
              <section className="surface studio-structure-outline">
                <div className="studio-card-heading"><span className="icon-tile">☷</span><div><strong>Modules and lessons</strong><small>Select a lesson to edit its content</small></div></div>
                {studioCourse.modules.map((module, moduleIndex) => <div className="studio-outline-group" key={moduleIndex}>
                  <div className="studio-module-title"><span>MODULE {moduleIndex + 1}</span><strong>{module.title}</strong></div>
                  {moduleIndex === (studioLesson.moduleIndex ?? 0) && studioField("Module title", module.title, updateStudioModule)}
                  {module.lessons.map((item, lessonIndexInModule) => <div className={"studio-outline-item " + (item.id === studioLesson.id ? "active" : "")} key={item.id}>
                    <div className="studio-outline-item-copy"><span className="studio-outline-item-index">{lessonIndexInModule + 1}</span><span><strong>{item.title}</strong><small>{item.blocks.length} content blocks · {item.estimatedMinutes} min</small></span></div>
                    <button className="btn secondary" onClick={() => {
                      setStudioLessonId(item.id); setStudioSelectedBlockId(item.blocks[0]?.id ?? "");
                      setCourseId(studioCourseId); setLessonIndex(studioLessons.findIndex((lesson) => lesson.id === item.id));
                      setStudioStep("lesson");
                    }}>Edit lesson</button>
                  </div>)}
                  {moduleIndex === (studioLesson.moduleIndex ?? 0) && <button className="studio-add-lesson" onClick={addStudioLesson}>+ Add lesson to this module</button>}
                </div>)}
                <button className="btn secondary studio-add-module" onClick={addStudioModule}>+ Add module</button>
              </section>
            </div>
            <div className="studio-step-actions"><span className="reader-meta">Next: add or edit the content inside a lesson.</span><button className="btn" onClick={() => setStudioStep("lesson")}>Continue to lesson editor →</button></div>
          </section>}

          {studioStep === "lesson" && <section className="studio-step-panel">
            <div className="studio-panel-heading"><div><div className="kicker">Step 2 · Lesson editor</div><h2>Edit lesson content</h2><p>{studioCourse.title} <span aria-hidden="true">·</span> {studioLesson.moduleTitle}</p></div><div className="studio-preview-actions"><button className="btn" onClick={() => saveStudioDraft(false)}>Save draft</button><button className="btn secondary" onClick={() => setStudioStep("structure")}>← Course structure</button></div></div>
            {studioSaveMessage && <p className="studio-help" role="status">{studioSaveMessage}</p>}
            <div className="surface studio-editor-focused">
              <div className="studio-lesson-fields">
                {studioField("Lesson title",studioLesson.title,value=>updateStudioLesson({title:value}))}
                {studioField("Learning objective",studioLesson.objective,value=>updateStudioLesson({objective:value}),true)}
                <div className="studio-small-fields">
                  <label className="studio-field"><span>Estimated minutes</span><input type="number" min="1" max="600" value={studioLesson.estimatedMinutes} onChange={event=>updateStudioLesson({estimatedMinutes:Math.max(1,Number(event.target.value)||1)})}/></label>
                  <label className="studio-field"><span>Completion preset</span><select value={studioLesson.completionMode??"confirm"} onChange={event=>updateStudioLesson({completionMode:event.target.value as "confirm"|"confirm-and-pass"})}><option value="confirm">Reading + confirmation</option><option value="confirm-and-pass">Confirmation + pass lesson check</option></select></label>
                </div>
              </div>
              <div className="studio-block-manager">
                <div className="studio-panel-heading studio-block-heading"><div><div className="kicker">Lesson content</div><h2>Build the lesson with blocks</h2><p>Choose a block, edit its content and arrange the order in which students will see it.</p></div></div>
                <div className="studio-block-add"><select aria-label="Choose a content block to add" value={studioAddBlockType} onChange={event=>{const value=event.target.value;if(value)addStudioBlock(value);}}>
                  <option value="">+ Add a content block…</option>
                  <optgroup label="Teaching"><option value="text">Heading and paragraphs</option><option value="list">List</option><option value="table">Table</option><option value="callout">Callout</option></optgroup>
                  <optgroup label="Scripture and sources"><option value="scripture">Scripture reference</option><option value="quote">Quotation</option><option value="source">Bibliography / source list</option></optgroup>
                  <optgroup label="Media"><option value="image">Image</option><option value="diagram">Diagram</option><option value="video">Video</option><option value="audio">Audio</option><option value="document">Downloadable document</option></optgroup>
                  <optgroup label="Reading"><option value="reading">Study Library reading</option></optgroup>
                  <optgroup label="Interaction"><option value="activity">Private reflection activity</option><option value="question">Question</option><option value="faq">FAQ</option><option value="quiz">Knowledge check</option></optgroup>
                  <optgroup label="Summary"><option value="summary">Key points and further reading</option></optgroup>
                </select></div>
                <div className="studio-block-builder">
                  <div className="studio-block-list">
                    {studioLesson.blocks.map((block,index)=><div className={"studio-block-row "+(block.id===(studioSelectedBlock?.id??"")?"active":"")} key={block.id}>
                      <button className="studio-block-select" onClick={()=>setStudioSelectedBlockId(block.id)}><span className="studio-block-number">{index+1}</span><span><strong>{block.type==="media"?block.mediaType:block.type}</strong><small>{block.type==="text"?block.heading||"Text section":block.type==="media"||block.type==="video"?block.title:block.type==="reading"?"Study Library link":block.type==="callout"?block.label:block.type==="quiz"||block.type==="question"?block.question:block.type==="summary"||block.type==="activity"?block.title:block.type==="quote"?block.source:block.type==="scripture"?block.reference:block.type==="list"||block.type==="table"||block.type==="source"?block.heading:"Frequently asked questions"}</small></span></button>
                      <div className="studio-block-order"><button title="Move block up" aria-label="Move block up" disabled={index===0} onClick={()=>moveStudioBlock(index,-1)}>↑</button><button title="Move block down" aria-label="Move block down" disabled={index===studioLesson.blocks.length-1} onClick={()=>moveStudioBlock(index,1)}>↓</button></div>
                    </div>)}
                    {studioLesson.blocks.length===0&&<div className="empty">No blocks yet. Add one above.</div>}
                  </div>
                  <div className="studio-block-edit">
                    {studioSelectedBlock ? <>
                      <div className="studio-section-heading"><div><div className="kicker">Selected content block</div><h3>{studioSelectedBlock.type==="media"?studioSelectedBlock.mediaType:studioSelectedBlock.type}</h3></div><button className="studio-delete" onClick={()=>removeStudioBlock(studioSelectedBlock.id)}>Remove block</button></div>
                      {studioSelectedBlock.type==="text"&&<>{studioField("Heading",studioSelectedBlock.heading??"",value=>patchSelectedStudioBlock({heading:value}))}{studioField("Paragraph text",studioSelectedBlock.body,value=>patchSelectedStudioBlock({body:value}),true)}</>}
                      {studioSelectedBlock.type==="list"&&<>{studioField("Heading",studioSelectedBlock.heading,value=>patchSelectedStudioBlock({heading:value}))}{studioField("List items · one per line",studioSelectedBlock.items.join("\n"),value=>patchSelectedStudioBlock({items:value.split("\n").filter(x=>x.trim())}),true)}</>}
                      {studioSelectedBlock.type==="table"&&<>{studioField("Heading",studioSelectedBlock.heading,value=>patchSelectedStudioBlock({heading:value}))}{studioField("Column headings · comma separated",studioSelectedBlock.headers.join(", "),value=>patchSelectedStudioBlock({headers:value.split(",").map(x=>x.trim())}))}{studioField("Rows · one per line, cells separated by |",studioSelectedBlock.rows.map(row=>row.join(" | ")).join("\n"),value=>patchSelectedStudioBlock({rows:value.split("\n").filter(x=>x.trim()).map(row=>row.split("|").map(x=>x.trim()))}),true)}</>}
                      {studioSelectedBlock.type==="callout"&&<>{studioField("Callout label",studioSelectedBlock.label,value=>patchSelectedStudioBlock({label:value}))}{studioField("Message",studioSelectedBlock.body,value=>patchSelectedStudioBlock({body:value}),true)}</>}
                      {studioSelectedBlock.type==="quote"&&<>{studioField("Quotation",studioSelectedBlock.body,value=>patchSelectedStudioBlock({body:value}),true)}{studioField("Source / attribution",studioSelectedBlock.source,value=>patchSelectedStudioBlock({source:value}))}</>}
                      {studioSelectedBlock.type==="scripture"&&<>{studioField("Reference",studioSelectedBlock.reference,value=>patchSelectedStudioBlock({reference:value}))}{studioField("Text or reference note",studioSelectedBlock.text,value=>patchSelectedStudioBlock({text:value}),true)}</>}
                      {studioSelectedBlock.type==="source"&&<>{studioField("Heading",studioSelectedBlock.heading,value=>patchSelectedStudioBlock({heading:value}))}{studioField("Source entries · one per line",studioSelectedBlock.entries.join("\n"),value=>patchSelectedStudioBlock({entries:value.split("\n").filter(x=>x.trim())}),true)}</>}
                      {studioSelectedBlock.type==="media"&&<>
                        <label className="studio-field"><span>Media type</span><select value={studioSelectedBlock.mediaType} onChange={event=>patchSelectedStudioBlock({mediaType:event.target.value})}><option value="image">Image</option><option value="diagram">Diagram</option><option value="audio">Audio</option><option value="document">Document</option></select></label>
                        {studioField("Title",studioSelectedBlock.title,value=>patchSelectedStudioBlock({title:value}))}{studioField("Description / caption",studioSelectedBlock.description,value=>patchSelectedStudioBlock({description:value}),true)}
                        {(studioSelectedBlock.mediaType==="image"||studioSelectedBlock.mediaType==="diagram")&&studioField("Alternative text for accessibility",studioSelectedBlock.altText??"",value=>patchSelectedStudioBlock({altText:value}))}
                        {studioField("Asset URL (optional)",studioSelectedBlock.assetUrl??"",value=>patchSelectedStudioBlock({assetUrl:value}),false,"https://…")}
                        <label className="studio-field"><span>Choose a local file for this preview</span><input type="file" accept={studioSelectedBlock.mediaType==="image"||studioSelectedBlock.mediaType==="diagram"?"image/*":studioSelectedBlock.mediaType==="audio"?"audio/*":".pdf,.doc,.docx,.ppt,.pptx"} onChange={event=>{const file=event.target.files?.[0];if(file)patchSelectedStudioBlock({assetUrl:URL.createObjectURL(file)});}}/></label>
                        {studioSelectedBlock.assetUrl&&<button className="btn secondary" onClick={()=>patchSelectedStudioBlock({assetUrl:undefined})}>Remove attached preview file</button>}
                        <p className="studio-help">Files are previewed locally in this tab. They are not uploaded or saved.</p>
                      </>}
                      {studioSelectedBlock.type==="video"&&<>
                        {studioField("Video title",studioSelectedBlock.title,value=>patchSelectedStudioBlock({title:value}))}{studioField("Description",studioSelectedBlock.description,value=>patchSelectedStudioBlock({description:value}),true)}
                        {studioField("Video URL (optional)",studioSelectedBlock.assetUrl??"",value=>patchSelectedStudioBlock({assetUrl:value}),false,"https://…")}
                        <label className="studio-field"><span>Choose a local video for this preview</span><input type="file" accept="video/*" onChange={event=>{const file=event.target.files?.[0];if(file)patchSelectedStudioBlock({assetUrl:URL.createObjectURL(file)});}}/></label>
                        {studioSelectedBlock.assetUrl&&<button className="btn secondary" onClick={()=>patchSelectedStudioBlock({assetUrl:undefined})}>Remove attached preview file</button>}
                        <p className="studio-help">Local video is not uploaded or retained after refresh.</p>
                      </>}
                      {studioSelectedBlock.type==="reading"&&<>
                        <label className="studio-field"><span>Study Library publication</span><select value={studioSelectedBlock.publicationId} onChange={event=>patchSelectedStudioBlock({publicationId:event.target.value,chapterIndex:0})}>{publications.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
                        {studioField("Chapter number (starting at 1)",String((studioSelectedBlock.chapterIndex??0)+1),value=>patchSelectedStudioBlock({chapterIndex:Math.max(0,Number(value||1)-1)}))}
                        {studioField("Why this reading is relevant",studioSelectedBlock.note,value=>patchSelectedStudioBlock({note:value}),true)}
                      </>}
                      {studioSelectedBlock.type==="faq"&&studioField("Questions and answers · one per line, separated by |",studioSelectedBlock.items.map(item=>item.question+" | "+item.answer).join("\n"),value=>patchSelectedStudioBlock({items:value.split("\n").filter(x=>x.trim()).map(line=>{const [question,...answer]=line.split("|");return {question:question.trim(),answer:answer.join("|").trim()};})}),true)}
                      {studioSelectedBlock.type==="activity"&&<>{studioField("Activity title",studioSelectedBlock.title,value=>patchSelectedStudioBlock({title:value}))}{studioField("Reflection prompt",studioSelectedBlock.prompt,value=>patchSelectedStudioBlock({prompt:value}),true)}{studioField("Instructions",studioSelectedBlock.instructions,value=>patchSelectedStudioBlock({instructions:value}),true)}</>}
                      {studioSelectedBlock.type==="question"&&studioField("Question",studioSelectedBlock.question,value=>patchSelectedStudioBlock({question:value}),true)}
                      {studioSelectedBlock.type==="quiz"&&<>{studioField("Question",studioSelectedBlock.question,value=>patchSelectedStudioBlock({question:value}),true)}{studioField("Answer options · one per line as ID | answer",studioSelectedBlock.options.map(item=>item.id+" | "+item.label).join("\n"),value=>patchSelectedStudioBlock({options:value.split("\n").filter(x=>x.trim()).map((line,index)=>{const [id,...label]=line.split("|");return {id:id.trim()||"option-"+(index+1),label:label.join("|").trim()};})}),true)}{studioField("Correct option ID",studioSelectedBlock.correctOptionId,value=>patchSelectedStudioBlock({correctOptionId:value}))}{studioField("Answer explanation",studioSelectedBlock.explanation,value=>patchSelectedStudioBlock({explanation:value}),true)}</>}
                      {studioSelectedBlock.type==="summary"&&<>{studioField("Summary heading",studioSelectedBlock.title,value=>patchSelectedStudioBlock({title:value}))}{studioField("Key points · one per line",studioSelectedBlock.keyPoints.join("\n"),value=>patchSelectedStudioBlock({keyPoints:value.split("\n").filter(x=>x.trim())}),true)}{studioField("Further reading (optional)",studioSelectedBlock.furtherReading??"",value=>patchSelectedStudioBlock({furtherReading:value}))}</>}
                    </> : <div className="empty">Select a block or add a new one to begin.</div>}
                  </div>
                </div>
              </div>
            </div>
            <div className="studio-step-actions"><button className="btn secondary" onClick={()=>setStudioStep("structure")}>← Structure</button><span className="reader-meta">{studioHasUnsavedChanges ? "Unsaved changes" : "All changes saved in this session"}</span><button className="btn secondary" onClick={()=>saveStudioDraft(false)}>Save draft</button><button className="btn" onClick={()=>saveStudioDraft(true)}>Save draft &amp; preview →</button></div>
          </section>}

          {studioStep === "preview" && <section className="studio-step-panel studio-preview-step">
            <div className="studio-panel-heading"><div><div className="kicker">Step 3 · Student view</div><h2>Saved lesson preview</h2><p>This shows the last saved draft, not unsaved editor changes.</p></div><button className="btn secondary" onClick={()=>setStudioStep("lesson")}>← Back to editor</button></div>
            <article className="reader lesson-reader studio-reader-preview studio-reader-preview-full">
              <span className="pill">Saved learner preview · draft, not published</span>
              {savedStudioLesson ? <><div className="reader-meta" style={{marginTop:14}}>{savedStudioCourse.title} · {savedStudioLesson.moduleTitle} · About {savedStudioLesson.estimatedMinutes} minutes</div><h1>{savedStudioLesson.title}</h1><div className="objective-box"><div className="kicker">By the end of this lesson</div><p>{savedStudioLesson.objective}</p></div><div className="lesson-content">{savedStudioLesson.blocks.map(block=>renderBlock(block))}</div></> : <p>Save a lesson draft to see it here.</p>}
            </article>
          </section>}
        </>}
        {page === "workspace" && <><div className="page-head"><div className="eyebrow">Course provider view</div><h1 className="page-title">Learning review</h1><p>A preview of the feedback a course provider could review to identify unclear lessons and common learner questions.</p></div><div className="notice">Preview data only: feedback shown here comes from this browser. A secure provider dashboard, shared reporting, learner identity controls and exports will be connected after backend and role-based access are implemented.</div><div className="stat-grid"><div className="stat"><strong>{progressData.feedback.length}</strong><span>Feedback responses on this browser</span></div><div className="stat"><strong>{progressData.feedback.filter((item) => item.rating === "helpful").length}</strong><span>Marked helpful</span></div><div className="stat"><strong>{progressData.feedback.filter((item) => item.rating === "not-yet").length}</strong><span>Needs more explanation</span></div></div><section className="surface"><div className="kicker">Learner feedback</div><h2 className="surface-title">Responses to review</h2>{progressData.feedback.length === 0 ? <div className="empty">No lesson feedback has been submitted in this browser yet. Learner responses will appear here in this preview.</div> : progressData.feedback.map((item) => <article className="feedback-record" key={item.id}><div className="course-row"><div><strong>{item.lessonTitle}</strong><small>{item.courseTitle} · {new Date(item.createdAt).toLocaleDateString()}</small></div><span className="pill">{item.rating === "helpful" ? "Helpful" : "Needs explanation"}</span></div>{item.comment ? <p>{item.comment}</p> : <p className="reader-meta">No additional comment supplied.</p>}</article>)}</section><section className="surface"><div className="kicker">Content template</div><h2 className="surface-title">What a lesson can contain</h2><div className="template-grid"><span>Lesson text and headings</span><span>Study Library links</span><span>Uploaded video slot</span><span>Frequently asked questions</span><span>Reflection activities</span><span>Knowledge checks</span><span>Learner feedback prompt</span><span>Completion tracking</span></div></section></>}
      </main>
      {readingPanel && readingPublication && readingChapter && <div className="reading-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setReadingPanel(null); }}><section className="reading-panel" role="dialog" aria-modal="true" aria-labelledby="reading-panel-title"><div className="reading-panel-head"><div><div className="kicker">Study Library · Reading view</div><h2 id="reading-panel-title">{readingPublication.title}</h2><p className="reader-meta">{readingPublication.category} · Chapter {readingPanel.chapterIndex + 1} of {readingPublication.chapters.length}</p></div><button className="btn secondary" onClick={() => setReadingPanel(null)}>Return to lesson ✕</button></div><div className="reading-panel-body"><h3>{readingChapter.title}</h3><p>{readingChapter.body}</p><div className="reference">This is a fictional sample publication. Approved content will be displayed here in its published form.</div></div><div className="reading-panel-footer"><button className="btn secondary" disabled={readingPanel.chapterIndex === 0} onClick={() => setReadingPanel((previous) => previous ? { ...previous, chapterIndex: previous.chapterIndex - 1 } : previous)}>← Previous chapter</button><button className="btn secondary" disabled={readingPanel.chapterIndex >= readingPublication.chapters.length - 1} onClick={() => setReadingPanel((previous) => previous ? { ...previous, chapterIndex: previous.chapterIndex + 1 } : previous)}>Next chapter →</button></div></section></div>}
      <footer className="footer">ERToc Learning Portal · Demonstration content only · Not approved Church teaching</footer>
    </>
  );
}
