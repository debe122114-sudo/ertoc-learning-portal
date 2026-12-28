-- ERToc Learning Portal initial schema.
-- Apply with a migration runner after creating the application database and role.
-- Do not put real learner data into the system until authentication and authorization ship.

create extension if not exists pgcrypto;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  auth_subject text unique,
  email text unique,
  display_name text,
  status text not null default 'active' check (status in ('active','suspended','invited')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists app_roles (
  id uuid primary key default gen_random_uuid(),
  role_key text not null unique,
  description text not null
);

create table if not exists user_roles (
  user_id uuid not null references app_users(id) on delete cascade,
  role_id uuid not null references app_roles(id) on delete cascade,
  scope_type text not null default 'global',
  scope_id uuid,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id, scope_type, scope_id)
);

insert into app_roles (role_key, description) values
  ('learner', 'Can access published learning resources and their own learning records.'),
  ('author', 'Can prepare content drafts within assigned scope.'),
  ('reviewer', 'Can review submitted content within assigned scope.'),
  ('publisher', 'Can publish approved content within assigned scope.'),
  ('facilitator', 'Can facilitate assigned learning groups.'),
  ('administrator', 'Can administer portal configuration and access.')
on conflict (role_key) do nothing;

create table if not exists study_publications (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  category text not null default 'publication',
  status text not null default 'draft' check (status in ('draft','in_review','approved','published','archived')),
  created_by uuid references app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists publication_revisions (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references study_publications(id) on delete cascade,
  revision_number integer not null check (revision_number > 0),
  change_summary text not null default '',
  status text not null default 'draft' check (status in ('draft','in_review','approved','published','superseded')),
  created_by uuid references app_users(id) on delete set null,
  reviewed_by uuid references app_users(id) on delete set null,
  approved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (publication_id, revision_number)
);

create table if not exists publication_chapters (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references publication_revisions(id) on delete cascade,
  parent_chapter_id uuid references publication_chapters(id) on delete set null,
  title text not null,
  position integer not null default 0,
  unique (revision_id, position)
);

create table if not exists publication_content_blocks (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references publication_chapters(id) on delete cascade,
  block_type text not null check (block_type in ('paragraph','heading','quote','scripture_reference','source_reference','image','list','callout')),
  position integer not null default 0,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (chapter_id, position)
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  level text not null default 'all',
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes > 0),
  delivery_mode text not null default 'self_paced' check (delivery_mode in ('self_paced','facilitated','blended')),
  status text not null default 'draft' check (status in ('draft','in_review','approved','published','archived')),
  created_by uuid references app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists course_releases (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft','published','retired')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (course_id, version_number)
);

create table if not exists course_publication_links (
  course_release_id uuid not null references course_releases(id) on delete cascade,
  publication_revision_id uuid not null references publication_revisions(id) on delete restrict,
  primary key (course_release_id, publication_revision_id)
);

create table if not exists course_modules (
  id uuid primary key default gen_random_uuid(),
  course_release_id uuid not null references course_releases(id) on delete cascade,
  title text not null,
  position integer not null default 0,
  unique (course_release_id, position)
);

create table if not exists course_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references course_modules(id) on delete cascade,
  title text not null,
  summary text not null default '',
  position integer not null default 0,
  estimated_minutes integer check (estimated_minutes is null or estimated_minutes > 0),
  unique (module_id, position)
);

create table if not exists lesson_content_blocks (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references course_lessons(id) on delete cascade,
  block_type text not null check (block_type in ('paragraph','heading','quote','scripture_reference','source_reference','image','list','callout','video')),
  position integer not null default 0,
  content jsonb not null default '{}'::jsonb,
  unique (lesson_id, position)
);

create table if not exists learning_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  course_release_id uuid not null references course_releases(id) on delete restrict,
  facilitator_id uuid references app_users(id) on delete set null,
  starts_at timestamptz,
  ends_at timestamptz,
  status text not null default 'planned' check (status in ('planned','active','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists enrolments (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references app_users(id) on delete cascade,
  course_release_id uuid not null references course_releases(id) on delete restrict,
  learning_group_id uuid references learning_groups(id) on delete set null,
  status text not null default 'active' check (status in ('active','completed','withdrawn')),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (learner_id, course_release_id, learning_group_id)
);

create table if not exists lesson_progress (
  id uuid primary key default gen_random_uuid(),
  enrolment_id uuid not null references enrolments(id) on delete cascade,
  lesson_id uuid not null references course_lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed')),
  first_opened_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (enrolment_id, lesson_id)
);

create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references course_lessons(id) on delete cascade,
  title text not null,
  instructions text not null default '',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists assessment_items (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments(id) on delete cascade,
  position integer not null default 0,
  item_type text not null check (item_type in ('multiple_choice','multiple_select','short_answer','true_false')),
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer_key jsonb,
  feedback jsonb not null default '{}'::jsonb,
  unique (assessment_id, position)
);

create table if not exists assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references assessments(id) on delete cascade,
  learner_id uuid not null references app_users(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score numeric(5,2),
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_publications_status_title on study_publications(status, title);
create index if not exists idx_courses_status_title on courses(status, title);
create index if not exists idx_publication_revisions_publication on publication_revisions(publication_id, revision_number desc);
create index if not exists idx_course_modules_release on course_modules(course_release_id, position);
create index if not exists idx_course_lessons_module on course_lessons(module_id, position);
create index if not exists idx_enrolments_learner on enrolments(learner_id, status);
create index if not exists idx_lesson_progress_enrolment on lesson_progress(enrolment_id, status);
create index if not exists idx_assessment_attempts_learner on assessment_attempts(learner_id, created_at desc);
