# 02 DB スキーマ作成・RLS 設定

## 概要

Supabase（PostgreSQL）に courses / sections / videos テーブルを作成し、Row Level Security を設定する。

## Todo

### テーブル作成

- [x] `courses` テーブルを作成する
  ```sql
  create table courses (
    id            uuid primary key default gen_random_uuid(),
    title         text not null,
    description   text,
    thumbnail_url text,
    position      int  not null default 0,
    created_at    timestamptz default now()
  );
  ```
- [x] `sections` テーブルを作成する
  ```sql
  create table sections (
    id         uuid primary key default gen_random_uuid(),
    course_id  uuid references courses(id) on delete cascade,
    title      text not null,
    position   int  not null default 0,
    created_at timestamptz default now()
  );
  ```
- [x] `videos` テーブルを作成する
  ```sql
  create table videos (
    id           uuid primary key default gen_random_uuid(),
    section_id   uuid references sections(id) on delete cascade,
    title        text not null,
    description  text,
    youtube_id   text not null,
    duration_sec int,
    position     int  not null default 0,
    created_at   timestamptz default now()
  );
  ```

### RLS 設定

- [x] 各テーブルで RLS を有効化する
  ```sql
  alter table courses enable row level security;
  alter table sections enable row level security;
  alter table videos   enable row level security;
  ```
- [x] `courses` / `sections` / `videos` の SELECT を全ユーザー（anon 含む）に許可する
  ```sql
  create policy "public can read courses"  on courses  for select to anon, authenticated using (true);
  create policy "public can read sections" on sections for select to anon, authenticated using (true);
  create policy "public can read videos"   on videos   for select to anon, authenticated using (true);
  ```
- [x] `courses` / `sections` / `videos` の INSERT / UPDATE / DELETE を認証済みユーザーのみに許可する（MVP では全ログインユーザーが管理者）
  ```sql
  create policy "auth users can manage courses"  on courses  for all to authenticated using (true) with check (true);
  create policy "auth users can manage sections" on sections for all to authenticated using (true) with check (true);
  create policy "auth users can manage videos"   on videos   for all to authenticated using (true) with check (true);
  ```

### 型生成

- [x] スキーマ作成後に `supabase gen types` を再実行し `database.types.ts` を更新する

## 備考

- ユーザー情報は `auth.users`（Supabase Auth 自動管理）を使うため `users` テーブルは不要。
- コンテンツ階層：`courses → sections → videos`
