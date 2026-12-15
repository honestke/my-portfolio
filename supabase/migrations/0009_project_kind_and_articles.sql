-- Projects get a type: "interactive" (a live site, app or demo) or "physical"
-- (real-world / offline work), so the Work page can filter by it.
alter table public.projects
  add column if not exists kind text not null default 'interactive';

alter table public.projects
  drop constraint if exists projects_kind_check;

alter table public.projects
  add constraint projects_kind_check check (kind in ('interactive', 'physical'));

-- Blog posts can be attached to a project, so a project card can link to the
-- articles written about it.
alter table public.blog_posts
  add column if not exists project_id uuid references public.projects(id) on delete set null;

create index if not exists blog_posts_project_id_idx on public.blog_posts (project_id);
