import { createClient } from '@/lib/supabase/server'
import { createStaticClient } from '@/lib/supabase/static'

// generateStaticParams 専用（cookies() 不要）
export async function getCoursesStatic() {
  const supabase = createStaticClient()
  const { data, error } = await supabase
    .from('courses')
    .select('id')
    .order('position')
  if (error) throw error
  return data
}

export async function getCourses() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      sections (
        id,
        videos ( id )
      )
    `)
    .order('position')
  if (error) throw error
  return data
}

export async function getCourse(courseId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', courseId)
    .single()
  if (error) throw error
  return data
}

export async function getCourseWithSectionsAndVideos(courseId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      sections (
        *,
        videos ( * )
      )
    `)
    .eq('id', courseId)
    .order('position', { referencedTable: 'sections' })
    .order('position', { referencedTable: 'sections.videos' })
    .single()
  if (error) throw error
  return data
}

export async function getVideo(videoId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('videos')
    .select(`
      *,
      sections (
        *,
        courses ( * )
      )
    `)
    .eq('id', videoId)
    .single()
  if (error) throw error
  return data
}
