# 10 管理画面：セクション CRUD

## 概要

管理画面でコースに紐づくセクションの作成・編集・削除・並び替えを行う。

## 対象ルート

- `/admin/courses/[id]/sections` → `app/admin/courses/[id]/sections/page.tsx`

## Todo

### セクション一覧表示

- [ ] `app/admin/courses/[id]/sections/page.tsx` を実装する
- [ ] 対象コースのタイトルをページ上部に表示する
- [ ] セクション一覧を `position` 順に表示する
- [ ] 各セクション行に：タイトル・動画本数・「編集」・「削除」ボタンを配置する
- [ ] 「セクション追加」ボタンを配置する（インライン追加フォームまたは別ページ）

### セクション作成

- [ ] `app/admin/courses/actions.ts`（または `app/admin/courses/[id]/sections/actions.ts`）に `createSection` Server Action を実装する
  ```ts
  'use server'
  import { createClient } from '@/lib/supabase/server'
  import { revalidatePath } from 'next/cache'

  export async function createSection(courseId: string, formData: FormData) {
    const supabase = await createClient()
    // 現在の最大 position を取得して +1 する
    const { data: last } = await supabase
      .from('sections')
      .select('position')
      .eq('course_id', courseId)
      .order('position', { ascending: false })
      .limit(1)
      .single()

    const nextPosition = (last?.position ?? -1) + 1

    const { error } = await supabase.from('sections').insert({
      course_id: courseId,
      title: formData.get('title') as string,
      position: nextPosition,
    })
    if (error) return { error: error.message }
    revalidatePath(`/admin/courses/${courseId}/sections`)
  }
  ```
- [ ] バリデーション：タイトルは必須

### セクション編集

- [ ] `updateSection` Server Action を実装する（タイトル変更）
- [ ] インライン編集フォームまたは編集ページを作成する

### セクション削除

- [ ] `deleteSection` Server Action を実装する
  ```ts
  export async function deleteSection(id: string, courseId: string) {
    const supabase = await createClient()
    await supabase.from('sections').delete().eq('id', id)
    revalidatePath(`/admin/courses/${courseId}/sections`)
  }
  ```
- [ ] 削除時は関連する videos も cascade で削除される（DB 設定済み）

### 並び替え（任意・MVP）

- [ ] `position` を更新する `updateSectionPosition` Server Action を実装する（↑↓ボタン方式）

## 備考

- セクションは `course_id` で紐づく。
- `position` は 0 始まりの整数で管理する。
