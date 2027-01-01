import Image from 'next/image'
import { useTranslations } from 'next-intl'
import book from '@/assets/site/step1.webp'
import hand from '@/assets/site/step2.webp'
import learn from '@/assets/site/step3.webp'
import talk from '@/assets/site/step4.webp'
import fix from '@/assets/site/step5.webp'
import review from '@/assets/site/step6.webp'
import { cn } from '@/lib/utils'
import { Pop } from './motion'
import { SectionHead } from './section'
import { Tape } from './tape'

// The path runs left to right, then back right to left, like the reference.
const steps = [
  { key: 'book', photo: book, place: 'lg:col-start-1 lg:row-start-1', frame: 'aspect-[6/7]', tape: 'both' },
  { key: 'hand', photo: hand, place: 'lg:col-start-2 lg:row-start-1 lg:pt-30', frame: 'aspect-square' },
  { key: 'learn', photo: learn, place: 'lg:col-start-3 lg:row-start-1 lg:pt-50', frame: 'aspect-[3/2]' },
  { key: 'talk', photo: talk, place: 'lg:col-start-3 lg:row-start-2 lg:pt-10', frame: 'aspect-[4/5]', tape: 'both' },
  { key: 'fix', photo: fix, place: 'lg:col-start-2 lg:row-start-2 lg:pt-30', frame: 'aspect-square' },
  { key: 'review', photo: review, place: 'lg:col-start-1 lg:row-start-2 lg:pt-55', frame: 'aspect-[3/2]' },
] as const

export function LessonSteps() {
  const t = useTranslations('site.steps')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-12">
        <SectionHead layout="center" eyebrow={t('eyebrow')} title={t('title')} body={t('body')} />
        <ol className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-6 lg:px-8">
          {steps.map((step, index) => (
            <li key={step.key} className={step.place}>
              <div className="flex items-start gap-5">
                <span aria-hidden="true" className="w-15 shrink-0 text-[3.25rem] leading-none font-extrabold tracking-[-0.04em] text-accent tabular-nums">
                  0{index + 1}
                </span>
                <h3 className="type-h3 pt-0.5">{t(`items.${step.key}.title`)}</h3>
              </div>
              <p className="mt-4 text-sm">{t(`items.${step.key}.body`)}</p>
              <Pop inView amount={0.3} from={{ opacity: 0, y: 40, rotate: 2 }} rotate={-4} className="relative mx-auto mt-10 w-[74%] max-w-62">
                {'tape' in step && <Tape className={cn('-top-4 z-10', index === 0 ? '-left-6' : '-right-6')} />}
                {'tape' in step && <Tape shape="wedge" className="-right-5 -bottom-5 -z-10 w-32 rotate-6" />}
                <Image
                  src={step.photo}
                  alt={t(`items.${step.key}.photo`)}
                  sizes="250px"
                  className={cn('w-full rounded-[20px] border-[5px] border-white object-cover shadow-[0_2px_16px_rgb(20_40_100/0.14)]', step.frame)}
                />
              </Pop>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
