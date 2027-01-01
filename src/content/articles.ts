import type { StaticImageData } from 'next/image'
import grammar from '@/assets/site/grammar.webp'
import longer from '@/assets/site/longer.webp'
import meeting from '@/assets/site/meeting.webp'
import mic from '@/assets/site/mic.webp'
import notebook from '@/assets/site/notebook.webp'
import travel from '@/assets/site/travel.webp'

export const articleCategories = ['speaking', 'work', 'travel', 'pronunciation', 'exam', 'habit'] as const
export type ArticleCategory = (typeof articleCategories)[number]
export type ArticleLocale = 'ja' | 'en'

interface Section {
  heading: string
  body: string
  phrases?: { en: string; ja: string }[]
}

interface ArticleText {
  title: string
  summary: string
  intro: string
  sections: Section[]
  tryThis: string
}

export interface Article {
  slug: string
  category: ArticleCategory
  minutes: number
  cover: StaticImageData
  text: Record<ArticleLocale, ArticleText>
}

const stallPhrases = [
  { en: 'Let me think for a second.', ja: '少し考えさせてください。' },
  { en: "That's a good question.", ja: 'いい質問ですね。' },
  { en: 'How should I put it?', ja: 'なんて言えばいいかな。' },
]
const askBackPhrases = [
  { en: 'Do you mean the new schedule?', ja: '新しい予定のことですか？' },
  { en: 'What about you?', ja: 'あなたはどうですか？' },
]
const joinPhrases = [
  { en: 'Can I jump in for a second?', ja: 'ちょっといいですか？' },
  { en: "Sorry, I didn't catch the last part.", ja: 'すみません、最後のところが聞き取れませんでした。' },
  { en: 'Could you share your screen?', ja: '画面を共有してもらえますか？' },
]
const opinionPhrases = [
  { en: "I see your point, but I'm worried about the deadline.", ja: 'おっしゃることはわかりますが、締め切りが心配です。' },
  { en: 'Can we come back to this later?', ja: 'この件は、あとでもう一度話せますか？' },
  { en: 'Let me check and get back to you.', ja: '確認して、あらためてご連絡します。' },
]
const closePhrases = [
  { en: "So, I'll send the draft by Friday.", ja: 'では、金曜日までに下書きを送ります。' },
  { en: 'Did I miss anything?', ja: 'ほかに何かありますか？' },
]
const airportPhrases = [
  { en: "I'd like an aisle seat, please.", ja: '通路側の席をお願いします。' },
  { en: 'Can I take this on board?', ja: 'これは機内に持ちこめますか？' },
  { en: "My bag hasn't come out.", ja: '荷物が出てきません。' },
]
const hotelPhrases = [
  { en: 'I have a reservation under Sato.', ja: '佐藤で予約しています。' },
  { en: 'Could I leave my bags here until three?', ja: '3時まで荷物を預けられますか？' },
  { en: "The air conditioner isn't working.", ja: 'エアコンが動きません。' },
]

export const articles: Article[] = [
  {
    slug: 'when-you-freeze',
    category: 'speaking',
    minutes: 3,
    cover: longer,
    text: {
      ja: {
        title: '返事に詰まったときの、3つのつなぎ方',
        summary: '黙ってしまう前に出せる、短いひと言を用意しておきましょう。',
        intro: '話しかけられて、頭が真っ白になる。そんなときに必要なのは、むずかしい文法よりも、考える時間をつくるひと言です。',
        sections: [
          { heading: '1. 考えていることを、口に出す', body: '黙っていると、聞こえなかったのか、考えているのか、相手にはわかりません。短いひと言があるだけで、待ってもらいやすくなります。', phrases: stallPhrases },
          { heading: '2. 質問の一部をくり返す', body: '“How was your weekend?” と聞かれたら、“My weekend? It was…” と始めてみます。最初の語が決まると、続きが出やすくなります。' },
          { heading: '3. 聞き返して、相手に渡す', body: '全部を自分で話さなくてもかまいません。確かめたり、質問を返したりするのも会話の一部です。', phrases: askBackPhrases },
        ],
        tryThis: '上のひと言からひとつ選び、AIチャットの最初の返事で使ってみてください。',
      },
      en: {
        title: 'Three ways to keep going when you freeze',
        summary: 'Have a short line ready before the silence sets in.',
        intro: 'Someone speaks to you and your mind goes blank. What helps then is not harder grammar. It is one line that buys you time to think.',
        sections: [
          { heading: '1. Say that you are thinking', body: "When you go quiet, the other person can't tell whether you missed the question or are working on an answer. One short line makes it easy for them to wait.", phrases: stallPhrases },
          { heading: '2. Repeat part of the question', body: 'If you hear “How was your weekend?”, begin with “My weekend? It was…”. Once the first word is settled, the rest comes more easily.' },
          { heading: '3. Ask back and share the work', body: "You don't have to carry the whole conversation. Checking what someone means, or returning the question, is part of it too.", phrases: askBackPhrases },
        ],
        tryThis: 'Pick one line from above and use it in your first reply in AI chat.',
      },
    },
  },
  {
    slug: 'online-meeting-phrases',
    category: 'work',
    minutes: 4,
    cover: meeting,
    text: {
      ja: {
        title: 'オンライン会議でそのまま使える8つのフレーズ',
        summary: '入る、意見を言う、まとめる。流れに沿って覚えると、使う場所を迷いません。',
        intro: '会議の英語は、毎回ちがう話をしているようで、使う形はかなり決まっています。場面ごとに2、3個ずつ持っておけば十分です。',
        sections: [
          { heading: '話に入る・聞き直す', body: '音がずれるオンライン会議では、割りこむひと言と聞き直すひと言がいちばん役に立ちます。', phrases: joinPhrases },
          { heading: '意見を言う・時間をもらう', body: '反対するときは、相手の話を受け止めてから自分の心配を伝えます。すぐに答えられないときは、いつ返すかを添えると安心してもらえます。', phrases: opinionPhrases },
          { heading: 'まとめて終える', body: '最後に「だれが、何を、いつまでに」を自分の言葉で言うと、聞きちがいにその場で気づけます。', phrases: closePhrases },
        ],
        tryThis: '次の会議で使うフレーズをひとつ決めて、開始前に3回声に出してみましょう。',
      },
      en: {
        title: 'Eight phrases for your next online meeting',
        summary: 'Join in, give a view, wrap up. Learn them in order and you will know where each one goes.',
        intro: 'Every meeting feels different, but the lines people use are much the same. Two or three for each stage is enough.',
        sections: [
          { heading: 'Joining in and asking again', body: 'With delay on the line, the most useful sentences are the one that lets you in and the one that gets something repeated.', phrases: joinPhrases },
          { heading: 'Giving a view and asking for time', body: "To disagree, acknowledge the other view first, then say what worries you. If you can't answer yet, say that you will come back with one.", phrases: opinionPhrases },
          { heading: 'Wrapping up', body: 'Say who does what, and by when, in your own words. If you misheard something, this is where it shows.', phrases: closePhrases },
        ],
        tryThis: 'Choose one phrase for your next meeting and say it out loud three times before it starts.',
      },
    },
  },
  {
    slug: 'airport-and-hotel',
    category: 'travel',
    minutes: 3,
    cover: travel,
    text: {
      ja: {
        title: '空港とホテルで、本当に使う英語',
        summary: '長い文はいりません。お願いする形をひとつ覚えれば、ほとんどの場面に対応できます。',
        intro: '旅先のやりとりは短いものがほとんどです。「お願いする」「困ったことを伝える」のふたつに分けて準備しましょう。',
        sections: [
          { heading: '空港で', body: '“I’d like …, please.” と “Can I …?” のふたつで、席や手荷物のお願いはほぼ足ります。', phrases: airportPhrases },
          { heading: 'ホテルで', body: '予約は “under + 名字” で伝えます。困ったときは、「〜が動きません」と状態だけ言えば通じます。', phrases: hotelPhrases },
          { heading: '聞き取れなかったら', body: '全部を聞き直すより、わかったところまで言って確かめるほうが早く伝わります。“Gate 12?” のように、数字だけくり返すのも有効です。' },
        ],
        tryThis: 'AIチャットで「空港」の場面を選び、荷物が見つからない設定で話してみましょう。',
      },
      en: {
        title: 'The English you really use at airports and hotels',
        summary: "You don't need long sentences. One polite way of asking covers most of it.",
        intro: 'Most exchanges on a trip are short. Prepare two kinds: asking for something, and saying what has gone wrong.',
        sections: [
          { heading: 'At the airport', body: '“I’d like …, please” and “Can I …?” will handle nearly every question about seats and bags.', phrases: airportPhrases },
          { heading: 'At the hotel', body: 'Give your booking with “under” and your family name. If there is a problem, simply describe it: what isn’t working.', phrases: hotelPhrases },
          { heading: "If you didn't catch it", body: 'Rather than asking for everything again, say the part you understood and check it. Repeating just the number, as in “Gate 12?”, works well.' },
        ],
        tryThis: 'Choose the airport situation in AI chat and play it as if your bag were missing.',
      },
    },
  },
  {
    slug: 'r-and-l',
    category: 'pronunciation',
    minutes: 3,
    cover: mic,
    text: {
      ja: {
        title: 'RとLは、舌の先で決まる',
        summary: '耳で聞き分ける前に、口の形から覚えると違いがはっきりします。',
        intro: '日本語の「ラ行」は、英語のRともLとも少し違う音です。聞き分けにくいのは自然なこと。まずは舌の位置だけに集中しましょう。',
        sections: [
          { heading: 'L：舌先をつけたまま', body: '上の前歯のすぐ裏に舌先をつけ、離さずに声を出します。light、like、place で試してみてください。' },
          { heading: 'R：どこにもつけない', body: '舌先を少し後ろに引き、口の中のどこにも触れないようにします。唇を軽くすぼめると音が安定します。right、really、read が練習に向いています。' },
          { heading: 'ふたつを並べて練習する', body: 'light と right、lead と read のように、ひとつだけ違う語を交互に言います。速さはいりません。舌の動きを感じることが先です。' },
        ],
        tryThis: '“I really like this place.” をゆっくり3回。really と like で舌の位置が変わるのを確かめましょう。',
      },
      en: {
        title: 'R and L come down to the tip of your tongue',
        summary: 'Learn the mouth shape first, and the difference becomes much clearer.',
        intro: 'The Japanese “ra” sounds are not quite English R or L, so it is natural that they are hard to tell apart. Start with where your tongue goes and nothing else.',
        sections: [
          { heading: 'L: keep the tip in place', body: 'Rest the tip just behind your top front teeth and make the sound without letting go. Try light, like and place.' },
          { heading: 'R: touch nothing', body: 'Pull the tip back a little so it touches nothing in your mouth. Rounding your lips slightly keeps the sound steady. Good words to practise are right, really and read.' },
          { heading: 'Practise them side by side', body: 'Alternate pairs that differ in one sound, such as light and right, or lead and read. Go slowly. Feeling the movement matters more than speed.' },
        ],
        tryThis: 'Say “I really like this place” slowly, three times, and notice your tongue move between really and like.',
      },
    },
  },
  {
    slug: 'toeic-into-speaking',
    category: 'exam',
    minutes: 3,
    cover: grammar,
    text: {
      ja: {
        title: 'TOEICの勉強を、話す力につなげる',
        summary: '解き終わった問題は、会話の材料になります。',
        intro: '答え合わせで終わるのは、もったいないことです。問題文には、仕事でそのまま使える言い方がたくさん入っています。',
        sections: [
          { heading: '1日1文だけ選ぶ', body: '「自分も言いそうだ」と思える文をひとつ選びます。むずかしい文より、使う場面が浮かぶ文のほうが残ります。' },
          { heading: '主語を自分に変える', body: '“The manager postponed the meeting.” なら、“I postponed the meeting.” に。自分のことにすると、読む文が話す文に変わります。' },
          { heading: '理由を足して話す', body: '最後に because を続けます。“I postponed the meeting because the room wasn’t available.” ここまで言えれば、会話で使える形です。' },
        ],
        tryThis: '最近解いた問題から1文選び、主語を I に変えて、理由をつけて言ってみましょう。',
      },
      en: {
        title: 'Turn your TOEIC study into something you can say',
        summary: 'A question you have finished is material for a conversation.',
        intro: 'It is a waste to stop once you have checked your answers. The questions are full of lines you could use at work as they are.',
        sections: [
          { heading: 'Choose one sentence a day', body: 'Pick a sentence you can imagine yourself saying. One with a clear situation stays with you longer than a difficult one.' },
          { heading: 'Make yourself the subject', body: '“The manager postponed the meeting” becomes “I postponed the meeting”. Once it is about you, a sentence you read becomes one you say.' },
          { heading: 'Add a reason', body: 'Finish with because. “I postponed the meeting because the room wasn’t available.” At this point it is ready for a conversation.' },
        ],
        tryThis: 'Take one sentence from a question you did recently, change the subject to I, and add a reason.',
      },
    },
  },
  {
    slug: 'ten-minutes-a-day',
    category: 'habit',
    minutes: 2,
    cover: notebook,
    text: {
      ja: {
        title: '1日10分を、続けるための決め方',
        summary: 'やる気に頼らず、いつ・どこで・何をするかを先に決めておきます。',
        intro: '続かないのは、意志が弱いからとは限りません。始めるまでに決めることが多すぎるのかもしれません。',
        sections: [
          { heading: '時間ではなく、きっかけを決める', body: '「夜9時に」よりも「歯をみがいたら」のほうが忘れにくくなります。もう毎日していることの、すぐあとに置きましょう。' },
          { heading: '最初の1分を小さくする', body: '最初にすることは、昨日のフレーズをひとつ声に出すだけ。始まってしまえば、続きは楽になります。' },
          { heading: '休んだ日の次を決めておく', body: '1日空いても、やり直しではありません。「休んだ次の日は3分だけ」と決めておくと戻りやすくなります。' },
        ],
        tryThis: '「〜したら、英語をひと言話す」。空いているところを、今日の自分に合わせて埋めてみましょう。',
      },
      en: {
        title: 'How to make ten minutes a day last',
        summary: "Don't rely on motivation. Decide when, where and what before you begin.",
        intro: "Stopping doesn't have to mean you lack willpower. There may simply be too much to decide before you start.",
        sections: [
          { heading: 'Choose a cue, not a clock time', body: '“After I brush my teeth” is easier to remember than “at nine”. Put practice right after something you already do every day.' },
          { heading: 'Make the first minute tiny', body: "Begin by saying one of yesterday's phrases out loud. Once you have started, the rest is easier." },
          { heading: 'Plan the day after a day off', body: 'Missing a day does not send you back to the beginning. Decide in advance that the next day will be just three minutes, and it is easier to return.' },
        ],
        tryThis: '“After I ____, I say one line in English.” Fill the gap with something that fits your day.',
      },
    },
  },
]

export function articleBySlug(slug: string) {
  return articles.find((article) => article.slug === slug)
}

export function articleText(article: Article, locale: string) {
  return article.text[locale === 'en' ? 'en' : 'ja']
}
