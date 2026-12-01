-- Contact submissions and private file metadata.
-- All access goes through the server route using the service-role key.
-- There are intentionally no public RLS policies.

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('consultation', 'resume', 'partnership', 'rfp')),
  name text not null,
  email text not null,
  phone text,
  company text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'done')),
  email_status text not null default 'pending' check (email_status in ('pending', 'sent', 'failed')),
  email_error text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create table public.submission_files (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  storage_path text not null,
  filename text not null,
  size_bytes bigint,
  created_at timestamptz default now()
);

create index submissions_ip_hash_created_at_idx
  on public.submissions (ip_hash, created_at desc);

create index submission_files_submission_id_idx
  on public.submission_files (submission_id);

alter table public.submissions enable row level security;
alter table public.submission_files enable row level security;

-- Fail closed for the public API roles. The service role bypasses RLS.
revoke all on table public.submissions from anon, authenticated;
revoke all on table public.submission_files from anon, authenticated;

comment on table public.submissions is
  'Contact form submissions. Contains personal data; service-role access only.';
comment on table public.submission_files is
  'Metadata for files stored in the private submission-files bucket.';

-- Private storage bucket. The route uploads with the service role and hands out
-- short-lived signed URLs in notification emails.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'submission-files',
  'submission-files',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
