import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { programs, type ProgramKey } from '@/content/programs'
import { cn } from '@/lib/utils'
import { Parallax } from './motion'
import { PillLink } from './pill'
import { ProgramFacts } from './program-facts'

export function ProgramRow({ program, soon, className }: { program: ProgramKey; soon?: boolean; className?: string }) {
  const t = useTranslations('site')
  const { photo, position, slug } = programs[program]
  return (
    <article className={cn('grid overflow-hidden rounded-[20px] border-2 border-border bg-muted p-1.5 md:grid-cols-[26rem_1fr]', className)}>
      <div className="relative h-72 overflow-hidden rounded-[16px] md:h-auto md:min-h-132">
        <Parallax y={20} className="absolute inset-0">
          <Image src={photo} alt={t(`programs.items.${program}.photo`)} fill sizes="(min-width: 768px) 420px, 92vw" className={cn('object-cover', position)} />
        </Parallax>
        <p className="type-tag absolute right-4 bottom-4 rounded-full bg-white px-3.5 py-2 text-ink">{t(`programs.items.${program}.tag`)}</p>
      </div>
      <div className="flex flex-col justify-center gap-5 px-4 py-7 md:px-10">
        <div>
          <h2 className="type-h3 lg:text-[1.75rem]">{t(`programs.items.${program}.title`)}</h2>
          <p className="mt-2 text-muted-foreground">{t(`programs.items.${program}.summary`)}</p>
        </div>
        <ProgramFacts program={program} />
        <p className="type-card">{t(`programs.items.${program}.price`)}</p>
        {soon && <p className="w-fit rounded-full border border-[#e2c33a] bg-[#fff3a8] px-3 py-1 text-sm text-[#5d4a00]">{t('coursesPage.soon')}</p>}
        <div className="flex flex-wrap gap-3">
          <PillLink href={`/courses/${slug}`} tone="dark">{t('programs.view')}</PillLink>
          <PillLink href="/signup" tone="outlineDark">{t('common.start')}</PillLink>
        </div>
      </div>
    </article>
  )
}
