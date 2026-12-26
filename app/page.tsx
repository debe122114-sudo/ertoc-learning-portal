"use client";

import { useMemo, useState } from "react";

type Page = "home" | "library" | "courses" | "dashboard" | "publication" | "course" | "lesson" | "workspace";
type Publication = { id: string; title: string; description: string; category: string; chapters: { title: string; body: string }[] };
type Course = { id: string; title: string; description: string; level: string; duration: string; publicationIds: string[]; modules: { title: string; lessons: { title: string; body: string }[] }[] };

const publications: Publication[] = [
  { id: "study-guide", title: "A Guide to Reading Study Materials", description: "A fictional sample publication showing how Church study resources can be organised and read.", category: "Study guide", chapters: [
    { title: "Getting started", body: "This demonstration chapter shows the reading experience. Approved Church publications can be added by authorised editors after the content workflow is in place." },
    { title: "Working with references", body: "Publication chapters can include structured content blocks, Scripture references, source notes, images and cross-references. This is placeholder text, not Church teaching." },
  ] },
  { id: "learning-handbook", title: "Learning Together: Sample Handbook", description: "A second fictional example to demonstrate a small collection of publications.", category: "Handbook", chapters: [
    { title: "A shared learning space", body: "This sample demonstrates a publication with chapters and reusable reading components. It contains no approved theological material." },
  ] },
];
const courses: Course[] = [
  { id: "intro-learning", title: "Introduction to Christian Learning", description: "A fictional sample course demonstrating modules, lessons, learning checks and learner progress.", level: "Foundation", duration: "45 minutes", publicationIds: ["study-guide"], modules: [
    { title: "Starting the journey", lessons: [
      { title: "Welcome and orientation", body: "This sample lesson demonstrates the learner interface. Real course content will be supplied and approved by the Church." },
      { title: "Working with study references", body: "This placeholder demonstrates lesson structure and source references. It is not an approved Church publication." },
    ] },
    { title: "Review and reflection", lessons: [
      { title: "A short review", body: "A sample lesson for testing the learning flow and completion controls." },
    ] },
  ] },
  { id: "study-skills", title: "Study Skills: A Sample Pathway", description: "A fictional self-paced pathway showing how short courses can be presented to learners.", level: "All learners", duration: "30 minutes", publicationIds: ["learning-handbook"], modules: [
    { title: "Build a study routine", lessons: [{ title: "Planning a session", body: "This is demonstration text for a future lesson. It is not approved Church teaching." }] },
  ] },
];

export default function Home() {
  const [page, setPage] = useState<Page>("home");
  const [query, setQuery] = useState("");
  const [publicationId, setPublicationId] = useState(publications[0].id);
  const [courseId, setCourseId] = useState(courses[0].id);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const publication = publications.find((item) => item.id === publicationId) ?? publications[0];
  const course = courses.find((item) => item.id === courseId) ?? courses[0];
  const lessons = useMemo(() => course.modules.flatMap((module, moduleIndex) => module.lessons.map((lesson) => ({ ...lesson, moduleTitle: module.title, moduleIndex }))), [course]);
  const currentLesson = lessons[lessonIndex] ?? lessons[0];
  const progress = lessons.length ? Math.round(lessons.filter((item) => completed.includes(course.id + ":" + item.title)).length / lessons.length * 100) : 0;
  const filteredPublications = publications.filter((item) => (item.title + " " + item.description).toLowerCase().includes(query.toLowerCase()));
  const filteredCourses = courses.filter((item) => (item.title + " " + item.description).toLowerCase().includes(query.toLowerCase()));

  function openCourse(id: string) { setCourseId(id); setLessonIndex(0); setAnswer(""); setFeedback(""); setPage("course"); }
  function markComplete() {
    const key = course.id + ":" + currentLesson.title;
    setCompleted((items) => items.includes(key) ? items : [...items, key]);
    if (lessonIndex < lessons.length - 1) setLessonIndex((index) => index + 1);
    else setPage("course");
    setAnswer(""); setFeedback("");
  }

  return (
    <>
      <header className="site-header"><div className="header-inner">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage("home"); }}>
          <span className="brand-mark">E</span><span>ERToc<small>Learning Portal</small></span>
        </a>
        <nav className="nav" aria-label="Main navigation">
          {([["home","Home"],["library","Study Library"],["courses","Courses"],["dashboard","My Learning"],["workspace","For authors"]] as [Page,string][]).map(([id,label]) => <button key={id} className={page===id || (page==="publication"&&id==="library") || (["course","lesson"].includes(page)&&id==="courses") ? "active" : ""} onClick={() => setPage(id)}>{label}</button>)}
        </nav>
      </div></header>
      <main>
        {page === "home" && <>
          <section className="hero">
            <div><div className="eyebrow">Study · Learn · Grow</div><h1>A place to explore, study and learn together.</h1><p>The ERToc Learning Portal brings Church publications and learning programmes into one thoughtful, accessible space — for independent study and learning together.</p><div className="hero-actions"><button className="btn" onClick={() => setPage("library")}>Explore the Study Library</button><button className="btn secondary" onClick={() => setPage("courses")}>Browse courses</button></div></div>
            <div className="hero-art" aria-hidden="true"><div className="book-stack"><div className="book one"><span>ERToc · Study</span><strong>Read<br/>with care.</strong><small>Study Library</small></div><div className="book two"><span>Learning</span><strong>Learn<br/>together.</strong><small>Learning Portal</small></div><div className="book three"><span>Explore · Reflect</span><strong>Grow in<br/>understanding.</strong><small>ERToc</small></div></div></div>
          </section>
          <section className="section"><div className="section-head"><div><div className="eyebrow" style={{color:"var(--green)"}}>Discover</div><h2>Explore the portal</h2><p>One home for reading, learning and following a course.</p></div></div><div className="grid">
            <button className="card" onClick={() => setPage("library")} style={{textAlign:"left"}}><div className="card-top"><span className="icon-tile">▤</span><span className="pill">Read</span></div><h3>Study Library</h3><p>Browse publications, chapters and structured study resources.</p><span className="card-action">Explore publications →</span></button>
            <button className="card" onClick={() => setPage("courses")} style={{textAlign:"left"}}><div className="card-top"><span className="icon-tile">◫</span><span className="pill">Learn</span></div><h3>Learning programmes</h3><p>Follow self-paced courses, modules, lessons and activities.</p><span className="card-action">Browse courses →</span></button>
            <button className="card" onClick={() => setPage("dashboard")} style={{textAlign:"left"}}><div className="card-top"><span className="icon-tile">◷</span><span className="pill">Progress</span></div><h3>My learning</h3><p>See a preview of lesson completion and learning progress.</p><span className="card-action">View dashboard →</span></button>
          </div></section>
          <section className="section"><div className="notice">Demonstration preview: all sample titles and lesson text are fictional placeholders, not approved Church teaching. Accounts, saved progress and publishing controls will be enabled only after authentication is implemented.</div></section>
        </>}
        {page === "library" && <><div className="page-head"><div className="eyebrow">Read and explore</div><h1 className="page-title">Study Library</h1><p>Browse publications and structured study materials. The examples below are fictional placeholders.</p></div><div className="toolbar"><input className="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search publications…" aria-label="Search publications"/></div><div className="grid">{filteredPublications.map((item) => <article className="card" key={item.id}><div className="card-top"><span className="icon-tile">▤</span><span className="pill">{item.category}</span></div><h3>{item.title}</h3><p>{item.description}</p><button className="text-link" onClick={() => {setPublicationId(item.id);setPage("publication");}}>Open publication →</button></article>)}</div>{filteredPublications.length===0&&<div className="empty">No publications match that search.</div>}</>}
        {page === "publication" && <><button className="text-link" onClick={() => setPage("library")}>← Back to Study Library</button><div className="reader-layout"><aside className="sidebar"><div className="kicker">In this publication</div><h3>{publication.title}</h3>{publication.chapters.map((chapter,index)=><button className="sidebar-item" key={chapter.title} onClick={() => document.getElementById("chapter-"+index)?.scrollIntoView({behavior:"smooth"})}>{index+1}. {chapter.title}</button>)}</aside><article className="reader"><span className="pill">Fictional demonstration</span><h1>{publication.title}</h1><p className="reader-meta">{publication.category} · Sample publication</p><p>{publication.description}</p>{publication.chapters.map((chapter,index)=><section id={"chapter-"+index} key={chapter.title}><h2>{index+1}. {chapter.title}</h2><p>{chapter.body}</p><div className="reference">Example source/reference block. Approved Scripture and publication references will be entered by authorised editors.</div></section>)}</article></div></>}
        {page === "courses" && <><div className="page-head"><div className="eyebrow">Learn at your own pace</div><h1 className="page-title">Learning programmes</h1><p>Explore self-paced learning pathways and course outlines. Facilitator-led cohorts will be added in a later stage.</p></div><div className="toolbar"><input className="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses…" aria-label="Search courses"/></div><div className="grid">{filteredCourses.map((item) => <article className="card" key={item.id}><div className="card-top"><span className="icon-tile">◫</span><span className="pill">{item.level}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="reader-meta">{item.duration} · {item.modules.length} modules</div><button className="text-link" onClick={() => openCourse(item.id)}>View course →</button></article>)}</div>{filteredCourses.length===0&&<div className="empty">No courses match that search.</div>}</>}
        {page === "course" && <><button className="text-link" onClick={() => setPage("courses")}>← Back to courses</button><div className="page-head"><div className="eyebrow">Course overview · {course.level}</div><h1 className="page-title">{course.title}</h1><p>{course.description}</p><div className="reader-meta">{course.duration} · {lessons.length} lessons</div></div><section className="surface"><div className="kicker">Recommended reading</div><h2 style={{font:"500 23px Georgia,serif",margin:"5px 0 12px"}}>From the Study Library</h2><p className="reader-meta">This course links to supporting publications. Open a resource here and return to the course whenever you are ready.</p>{course.publicationIds.map((id)=>{const linked=publications.find((item)=>item.id===id);return linked?<div className="course-row" key={linked.id}><div><strong>{linked.title}</strong><small>{linked.category} · {linked.chapters.length} chapters</small></div><button className="btn secondary" onClick={()=>{setPublicationId(linked.id);setPage("publication");}}>Read publication</button></div>:null})}</section><section className="surface"><div className="course-row"><strong>Your sample progress</strong><span className="reader-meta">{progress}%</span></div><div className="progress-track"><span style={{width:progress+"%"}}/></div>{course.modules.map((module,moduleIndex)=><div key={module.title} style={{marginTop:24}}><div className="kicker">Module {moduleIndex+1}</div><h2 style={{font:"500 23px Georgia,serif",margin:"5px 0"}}>{module.title}</h2>{module.lessons.map((lesson)=>{const isDone=completed.includes(course.id+":"+lesson.title);return <div className="course-row" key={lesson.title}><div><strong>{lesson.title}</strong><small>{isDone?"Completed":"Lesson"}</small></div><button className="btn secondary" onClick={()=>{setLessonIndex(lessons.findIndex((item)=>item.title===lesson.title));setPage("lesson");}}>{isDone?"Review":"Open lesson"}</button></div>})}</div>)}</section></>}
        {page === "lesson" && currentLesson && <><button className="text-link" onClick={() => setPage("course")}>← Back to course overview</button><div className="reader-layout"><aside className="sidebar"><div className="kicker">Course outline</div><h3>{course.title}</h3>{lessons.map((item,index)=><button key={item.title} className={"sidebar-item "+(index===lessonIndex?"active":"")} onClick={()=>{setLessonIndex(index);setAnswer("");setFeedback("");}}>{completed.includes(course.id+":"+item.title)?"✓ ":""}{index+1}. {item.title}</button>)}</aside><article className="reader"><span className="pill">Fictional sample lesson</span><div className="reader-meta" style={{marginTop:14}}>{currentLesson.moduleTitle} · Lesson {lessonIndex+1} of {lessons.length}</div><h1>{currentLesson.title}</h1><h2>Learning objective</h2><p>Understand the purpose and structure of this sample learning activity.</p><h2>Lesson content</h2><p>{currentLesson.body}</p><div className="reference">Sample reference component. No approved Church source material is included in this demonstration.</div><section className="surface" style={{marginTop:25}}><div className="kicker">Learning check</div><h2 style={{marginTop:7}}>What does this sample lesson demonstrate?</h2>{[["interface","A reusable learning interface"],["teaching","An approved Church publication"]].map(([value,label])=><label key={value} style={{display:"flex",gap:10,alignItems:"center",padding:"9px 0",fontSize:14}}><input type="radio" name="answer" value={value} checked={answer===value} onChange={()=>{setAnswer(value);setFeedback("");}}/>{label}</label>)}<button className="btn" style={{marginTop:12}} onClick={()=>setFeedback(answer==="interface"?"Correct. This is fictional demonstration content.":"Please try again. This sample is demonstrating the learning interface.")} disabled={!answer}>Check answer</button>{feedback&&<p role="status" className="reader-meta">{feedback}</p>}</section><button className="btn" style={{marginTop:20}} onClick={markComplete}>Mark lesson complete →</button></article></div></>}
        {page === "dashboard" && <><div className="page-head"><div className="eyebrow">Your learning</div><h1 className="page-title">My learning</h1><p>This is a temporary, in-session preview. Progress is not yet saved to an account or database.</p></div><div className="stat-grid"><div className="stat"><strong>{courses.length}</strong><span>Sample courses</span></div><div className="stat"><strong>{completed.length}</strong><span>Lessons completed this visit</span></div><div className="stat"><strong>{Math.round(completed.length/3*100)}%</strong><span>Illustrative progress</span></div></div><div className="surface">{courses.map((item)=><div className="course-row" key={item.id}><div><strong>{item.title}</strong><small>{item.modules.reduce((total,module)=>total+module.lessons.length,0)} lessons · {item.duration}</small></div><button className="btn secondary" onClick={()=>openCourse(item.id)}>Continue</button></div>)}</div></>}
        {page === "workspace" && <><div className="page-head"><div className="eyebrow">Content governance</div><h1 className="page-title">Author workspace</h1><p>The authoring experience is being prepared. Real editing and publishing will require authenticated accounts and server-side permissions.</p></div><div className="notice">This area is intentionally read-only in this release. We will not expose content creation or publishing actions until sign-in, author roles, reviewer approval and audit history are implemented.</div><div className="grid section"><article className="card"><span className="pill">Planned</span><h3>Study publications</h3><p>Create publication drafts, chapters, content blocks and source references.</p></article><article className="card"><span className="pill">Planned</span><h3>Course builder</h3><p>Organise courses into modules, lessons, activities and assessments.</p></article><article className="card"><span className="pill">Planned</span><h3>Review and publish</h3><p>Submit content for review, approve revisions and publish controlled releases.</p></article></div></>}
      </main>
      <footer className="footer">ERToc Learning Portal · Demonstration content only · Not approved Church teaching</footer>
    </>
  );
}
