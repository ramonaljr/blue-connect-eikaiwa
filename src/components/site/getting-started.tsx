import Image from 'next/image'
import { useTranslations } from 'next-intl'
import one from '@/assets/art/step-1.webp'
import two from '@/assets/art/step-2.webp'
import three from '@/assets/art/step-3.webp'
import four from '@/assets/art/step-4.webp'
import { Pop } from './motion'
import { Eyebrow } from './tape'

const steps = [
  { n: '1', art: four },
  { n: '2', art: two },
  { n: '3', art: three },
  { n: '4', art: one },
] as const

export function GettingStarted() {
  const t = useTranslations('site.start')
  return (
    <section className="site-section">
      <div className="site-wrap flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <h2 className="type-h2">{t('title')}</h2>
        </div>
        <ol className="grid grid-cols-1 gap-x-4 gap-y-10 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ n, art }, index) => (
            <li key={n}>
              <Pop inView amount={0.3} from={{ opacity: 0, x: -50, y: 50, scale: 0.6 }} duration={1} delay={index * 0.2} className="flex h-full flex-col justify-between">
                <div className="pr-6">
                  <Eyebrow>{t('step', { n })}</Eyebrow>
                  <h3 className="type-h3 mt-4">{t(`items.${n}`)}</h3>
                </div>
                <Image src={art} alt="" sizes="260px" className="-mt-2 h-56 w-full object-contain" />
              </Pop>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
