# 要件定義書 — オンライン講座プラットフォーム MVP

## 1. プロジェクト概要

YouTube に公開済みの動画を使った、Udemy ライクなオンライン講座プラットフォームを構築する。
まず課金なしの MVP を完成させ、その後課金機能を追加する。

---

## 2. 技術スタック

| 項目 | 採用技術 |
|---|---|
| フロントエンド / BFF | Next.js（App Router） |
| データベース | Supabase（PostgreSQL） |
| 認証 | Supabase Auth（Email / Password） |
| 動画ホスティング | YouTube（公開済み動画を embed） |
| 進捗管理（MVP） | localStorage |
| デプロイ | Vercel（無料枠） |

---

## 3. 機能スコープ（MVP）

### 3-1. ユーザー向け機能

| 機能 | 詳細 |
|---|---|
| コース一覧ページ | サムネイル・タイトル・説明文を表示（認証不要） |
| コース詳細ページ | セクション一覧・動画リストを表示（認証不要） |
| 動画視聴ページ | YouTube embed + 動画ごとの説明文 |
| 受講進捗表示 | 視聴済み動画をチェック（localStorage で管理） |
| 認証 | Supabase Auth（Email / Password）。2本目以降の動画視聴にはログインを要求 |
| ログイン / 会員登録 | `/login`・`/signup` ページを提供 |

#### アクセス制御ルール

| コンテンツ | 未ログイン | ログイン済み |
|---|---|---|
| コース一覧・詳細ページ | 閲覧可 | 閲覧可 |
| 各コースの **1本目の動画** | 視聴可（プレビュー） | 視聴可 |
| 各コースの **2本目以降の動画** | ログイン画面へリダイレクト | 視聴可 |
| 管理画面 | アクセス不可 | アクセス可（MVP では全ログインユーザーに開放） |

### 3-2. 管理者向け機能（管理画面 `/admin`）

| 機能 | 詳細 |
|---|---|
| コース CRUD | 作成・編集・削除 |
| セクション CRUD | コースに紐づくセクションの管理 |
| 動画 CRUD | セクションに紐づく動画（YouTube URL）の管理 |

### 3-3. MVP スコープ外（将来対応）

- 課金・決済機能（Stripe など）
- 進捗の DB 保存
- コメント・Q&A 機能

---

## 4. コンテンツ構造

```
コース（courses）
└── セクション（sections）
    └── 動画（videos）
```

- コース数：MVP では 1〜3 本を想定
- 動画は YouTube の公開済み動画を `videoId` で管理

---

## 5. データベース設計（Supabase / PostgreSQL）

### ユーザーテーブルについて

ユーザー情報は Supabase Auth が内部管理する `auth.users` テーブルに自動保存されるため、**自前の `users` テーブルは不要**。

| テーブル | 管理主体 | 用途 |
|---|---|---|
| `auth.users` | Supabase Auth（自動） | メール・パスワード・UID などの認証情報 |
| `profiles`（任意） | 自前で作成 | 表示名・アバターなど追加のプロフィール情報 |

MVP では `profiles` テーブルは作成しない。将来「ユーザー名を表示したい」「アバターを設定したい」などのニーズが出た際に以下のパターンで追加する：

```sql
-- 将来必要になった場合のみ作成
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url   text,
  updated_at   timestamptz default now()
);

-- 新規ユーザー登録時に自動でレコードを作るトリガー
create function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
```

---

### courses テーブル

```sql
create table courses (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  thumbnail_url text,
  position    int  not null default 0,
  created_at  timestamptz default now()
);
```

### sections テーブル

```sql
create table sections (
  id         uuid primary key default gen_random_uuid(),
  course_id  uuid references courses(id) on delete cascade,
  title      text not null,
  position   int  not null default 0,
  created_at timestamptz default now()
);
```

### videos テーブル

```sql
create table videos (
  id           uuid primary key default gen_random_uuid(),
  section_id   uuid references sections(id) on delete cascade,
  title        text not null,
  description  text,
  youtube_id   text not null,  -- YouTubeのvideoId（例: dQw4w9WgXcQ）
  duration_sec int,            -- 動画尺（秒）任意
  position     int  not null default 0,
  created_at   timestamptz default now()
);
```

---

## 6. ページ構成・ルーティング

```
/                              → コース一覧（トップページ）
/courses/[courseId]            → コース詳細（セクション・動画リスト）
/courses/[courseId]/[videoId]  → 動画視聴ページ
/login                         → ログインページ
/signup                        → 会員登録ページ
/admin                         → 管理画面トップ（コース一覧）
/admin/courses/new             → コース作成
/admin/courses/[id]/edit       → コース編集
/admin/courses/[id]/sections   → セクション・動画管理
```

---

## 7. 各ページの仕様

### 7-1. コース一覧（`/`）

- コースをカード形式で一覧表示
- 各カードに：サムネイル・タイトル・説明文（抜粋）・動画本数
- カードクリックでコース詳細へ遷移

### 7-2. コース詳細（`/courses/[courseId]`）

- コースのタイトル・説明文・サムネイルを表示
- セクションごとに動画リストをアコーディオン or 展開表示
- 視聴済み動画にチェックマーク（localStorage から取得）
- 動画クリックで視聴ページへ遷移

### 7-3. 動画視聴（`/courses/[courseId]/[videoId]`）

- **アクセス制御**：`position = 0`（コース内で最初）の動画は未ログインでも視聴可。それ以外は未ログインの場合 `/login?redirect=<現在のURL>` へリダイレクト
- YouTube embed プレイヤー（16:9）
- 動画タイトル・説明文
- 「視聴済みにする」ボタン（localStorage に保存）
- 前の動画 / 次の動画 ナビゲーション
- 左サイドバー or 下部にコース内の動画リスト（未ログインユーザーには2本目以降に鍵アイコンを表示）

### 7-4. ログイン・会員登録（`/login`・`/signup`）

- Supabase Auth の Email / Password 認証を使用
- ログイン成功後は `redirect` クエリパラメータの URL へ戻る（なければ `/` へ）
- ヘッダーにログイン状態を表示（ログイン中はアカウントメニュー、未ログインは「ログイン」ボタン）

### 7-5. 管理画面（`/admin`）

- コースの一覧・作成・編集・削除
- セクションの追加・順序変更・削除
- 動画の追加（YouTube URL 入力）・編集・削除
- 未ログインの場合は `/login` へリダイレクト（MVP では全ログインユーザーがアクセス可能）

---

## 8. 進捗管理の仕様

localStorage のキー設計：

```
key:   "progress"
value: { [videoId: string]: boolean }

例: { "uuid-video-1": true, "uuid-video-2": true }
```

将来の課金機能追加時に `user_progress` テーブルへ移行する。

---

## 9. 非機能要件

| 項目 | 方針 |
|---|---|
| 対応デバイス | PC ブラウザ中心（スマホは考慮しない） |
| 認証 | Supabase Auth（Email / Password）。1本目の動画のみ未ログインで視聴可 |
| SEO | 静的生成（SSG）でコース一覧・詳細を対応 |
| スタイリング | Tailwind CSS を推奨 |
| 型安全 | TypeScript 必須 |

---

## 10. 将来の拡張ポイント（課金機能追加時）

1. `purchases` テーブルで購入履歴を管理
2. Stripe で決済フロー実装
3. 購入済みコースのみ視聴可能にするアクセス制御へ切り替え
4. `user_progress` テーブルを作成し localStorage から移行

```sql
-- 将来追加するテーブル（参考）
create table purchases (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id),
  course_id  uuid references courses(id),
  created_at timestamptz default now()
);

create table user_progress (
  user_id  uuid references auth.users(id),
  video_id uuid references videos(id),
  primary key (user_id, video_id)
);
```