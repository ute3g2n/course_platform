import { getCourses } from '@/lib/courses'
import CourseCard from '@/components/CourseCard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CourseHub — コース一覧',
  description: 'YouTube 動画で学べるオンライン講座プラットフォーム',
}

export default async function HomePage() {
  const courses = await getCourses()

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1a1a2e] via-[#2d1b4e] to-[#1a1a2e] text-white">
        <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            新しいスキルを、
            <br />
            <span className="text-[#a435f0]">動画で学ぼう。</span>
          </h1>
          <p className="mt-4 text-gray-400 text-base sm:text-lg max-w-lg leading-relaxed">
            厳選されたオンライン講座で、自分のペースで学習を進められます。
          </p>
        </div>
      </section>

      {/* Course list */}
      <section className="bg-[#f8f9fb] max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-xl font-bold text-[#1a1a2e]">すべてのコース</h2>
          <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
            {courses.length} コース
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-gray-100">
            <div className="w-16 h-16 mx-auto rounded-full bg-gray-50 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <p className="text-gray-400">コースはまだ公開されていません</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {courses.map((course) => {
              const videoCount = course.sections?.reduce(
                (sum, section) => sum + (section.videos?.length ?? 0),
                0
              ) ?? 0

              return (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  title={course.title}
                  description={course.description}
                  thumbnail_url={course.thumbnail_url}
                  videoCount={videoCount}
                />
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
