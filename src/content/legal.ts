import type { ArticleLocale } from './articles'

interface LegalSection {
  heading: string
  body: string[]
  list?: string[]
}

// These describe what the code does today. Update them together with the feature
// they describe, and have them reviewed before the service takes payments.
export const privacy: Record<ArticleLocale, LegalSection[]> = {
  ja: [
    { heading: 'このポリシーについて', body: ['Blue Connect Eikaiwa（以下「本サービス」）が、どのような情報を扱い、何のために使うかを説明します。'] },
    { heading: '登録時にいただく情報', body: ['アカウントを作るために、次の情報を保存します。'], list: ['お名前', 'メールアドレス', '設定した場合は、プロフィール写真', '英語のレベル、学ぶ目的、目標'] },
    { heading: '学習の記録', body: ['続きから学べるように、次の記録を保存します。'], list: ['AIとの会話と、直された表現', '保存したフレーズ', '発音の点数と、問題への回答', 'コースの進み具合と、連続して学んだ日数', '講師レッスンの予約、準備メモ、レッスン中のチャットとノート'] },
    { heading: '音声とビデオ', body: ['AI音声では、話した声を文字にし、発音を採点するために、外部のサービスへ送ります。', '講師レッスンのビデオ通話には、録画できる機能があります。'] },
    { heading: '利用する外部のサービス', body: ['本サービスを動かすために、次の会社のサービスを使っています。必要な情報だけを、それぞれの役割のために送ります。'], list: ['Supabase：アカウントとデータの保存', 'Vercel：ウェブサイトの配信', 'Anthropic：AIの返事と、表現の直し', 'Deepgram、ElevenLabs、Microsoft Azure：音声の文字起こし、読み上げ、発音の採点', 'Daily.co：ビデオ通話', 'Stripe：お支払いと、講師への支払い', 'Resend：メールの送信', 'Upstash：1日の利用回数の管理', 'Google：Googleアカウントでのログインを選んだ場合'] },
    { heading: 'お支払いの情報', body: ['カード番号はStripeが直接受け取ります。本サービスは、カード番号を見ることも保存することもありません。'] },
    { heading: 'Cookieとブラウザの保存機能', body: ['ログイン状態と言語の設定を保つためにCookieを使います。画面の明るさの設定は、お使いのブラウザに保存されます。', '広告やアクセス解析のためのCookieは使っていません。'] },
    { heading: 'ほかの利用者に見える情報', body: ['ランキングやフレンドの画面では、表示名などのプロフィールの一部と学習の記録が、ログイン中のほかの利用者に見えることがあります。メールアドレスは公開しません。', '講師には、レッスンに必要な情報と、あなたが送った準備メモが見えます。'] },
    { heading: '保存する期間と削除', body: ['アカウントがあるあいだ、情報を保存します。', '設定画面からアカウントの削除を申し込めます。申し込みから30日後に、アカウントと学習の記録を削除します。その前なら取り消せます。予定されたレッスンや、まだ支払われていない講師報酬があるときは、それが終わるまで削除できません。'] },
    { heading: 'ご自身の情報について', body: ['保存されている情報の確認、訂正、削除を求めることができます。お問い合わせページから、ご用件に「個人情報」を選んで送ってください。'] },
    { heading: '変更について', body: ['機能や使うサービスが変わったときは、このページを更新します。'] },
  ],
  en: [
    { heading: 'About this policy', body: ['This page explains what information Blue Connect Eikaiwa (“the service”) handles, and what it is for.'] },
    { heading: 'Information you give when you sign up', body: ['To create your account, we store:'], list: ['Your name', 'Your email address', 'A profile photo, if you add one', 'Your English level, reasons for learning and goals'] },
    { heading: 'Your learning record', body: ['So that you can pick up where you left off, we store:'], list: ['Your conversations with AI and the corrections', 'Phrases you save', 'Pronunciation scores and answers to exercises', 'Course progress and learning streaks', 'Tutor bookings, preparation notes, and chat and notes from lessons'] },
    { heading: 'Voice and video', body: ['In AI voice, what you say is sent to outside services to turn it into text and score your pronunciation.', 'The video rooms used for tutor lessons are able to record.'] },
    { heading: 'Services we use', body: ['These companies help us run the service. Each receives only what it needs for its part.'], list: ['Supabase: accounts and data storage', 'Vercel: delivering the website', 'Anthropic: AI replies and corrections', 'Deepgram, ElevenLabs and Microsoft Azure: speech to text, reading aloud and pronunciation scores', 'Daily.co: video calls', 'Stripe: payments and tutor payouts', 'Resend: sending email', 'Upstash: counting daily use', 'Google: if you choose to sign in with Google'] },
    { heading: 'Payment details', body: ['Stripe receives your card number directly. We never see or store it.'] },
    { heading: 'Cookies and browser storage', body: ['We use cookies to keep you signed in and remember your language. Your light or dark setting is stored in your browser.', 'We do not use cookies for advertising or analytics.'] },
    { heading: 'What other people can see', body: ['On the leaderboard and friends screens, parts of your profile, such as your display name, and your learning record may be visible to other signed-in users. Your email address is not made public.', 'Tutors can see what they need for your lesson and any preparation notes you send.'] },
    { heading: 'How long we keep it, and deletion', body: ['We keep your information for as long as you have an account.', 'You can ask to delete your account in Settings. Your account and learning record are deleted 30 days later, and you can cancel before then. If you have an upcoming lesson, or a tutor payout that is still unpaid, deletion waits until that is settled.'] },
    { heading: 'Your information, your choice', body: ['You can ask to see, correct or delete the information we hold. Use the contact page and choose “Personal data”.'] },
    { heading: 'Changes', body: ['We update this page when our features or the services we use change.'] },
  ],
}

export const terms: Record<ArticleLocale, LegalSection[]> = {
  ja: [
    { heading: 'この規約について', body: ['Blue Connect Eikaiwa（以下「本サービス」）を使うときの決まりです。登録した時点で、この規約に同意したものとみなします。'] },
    { heading: 'アカウント', body: ['正しい情報で登録し、パスワードは他人に教えないでください。未成年の方は、保護者の同意を得てから使ってください。'] },
    { heading: 'プランと料金', body: ['料金は日本円で表示します。'], list: ['Free：¥0。AIチャットを1日3通まで', 'Pro：月額¥2,980。AIチャット無制限、AI音声を1日5回まで', 'Premium：月額¥6,980。AIチャットとAI音声が無制限、講師レッスン月4回', '認定講師レッスン：1回¥2,500', 'AI音声セッション：10回分¥980'] },
    { heading: '更新と解約', body: ['ProとPremiumは、解約するまで毎月自動で更新されます。解約すると次の更新が止まり、支払い済みの期間が終わるまでは使えます。'] },
    { heading: '講師レッスンの予約とキャンセル', body: ['開始の24時間前までにキャンセルすれば、レッスン1回分が戻ります。それより後のキャンセルでは戻りません。', 'Premiumに含まれるレッスンは、付与から33日間使えます。'] },
    { heading: 'AIの回答について', body: ['AIの返事や直しは、間違っていることがあります。大事な文書や手続きに使う前に、ほかの方法でも確かめてください。', 'TOEICなどの試験の点数や、英語力の向上を保証するものではありません。TOEICはETSの商標で、本サービスはETSの認定を受けたものではありません。'] },
    { heading: 'してはいけないこと', body: ['次のことは禁止します。'], list: ['ほかの利用者や講師への嫌がらせ、差別、脅し', '他人になりすますこと、アカウントの貸し借りや売買', '相手の同意なく、レッスンを録音・録画したり公開したりすること', '教材や講師のノートを、許可なく配ったり売ったりすること', '不正な方法でのアクセスや、サービスの妨げになること'] },
    { heading: 'コンテンツの権利', body: ['教材、文章、デザインの権利は、本サービスまたは権利を持つ人に属します。あなたが書いた文や話した内容の権利は、あなたに残ります。学習機能を動かすために必要な範囲で使わせていただきます。'] },
    { heading: '停止と退会', body: ['規約に反する使い方があったときは、アカウントを停止することがあります。', '設定画面から、いつでもアカウントの削除を申し込めます。'] },
    { heading: 'サービスの変更', body: ['機能や料金を変えることがあります。料金を変えるときは、事前にお知らせします。'] },
  ],
  en: [
    { heading: 'About these terms', body: ['These are the rules for using Blue Connect Eikaiwa (“the service”). By signing up, you agree to them.'] },
    { heading: 'Your account', body: ['Sign up with accurate information and keep your password to yourself. If you are under the age of majority, get a parent or guardian’s consent first.'] },
    { heading: 'Plans and prices', body: ['Prices are shown in Japanese yen.'], list: ['Free: ¥0. Three AI chat messages a day', 'Pro: ¥2,980 a month. Unlimited AI chat, five AI voice sessions a day', 'Premium: ¥6,980 a month. Unlimited AI chat and voice, four tutor lessons a month', 'Certified tutor lesson: ¥2,500 each', 'AI voice sessions: ¥980 for ten'] },
    { heading: 'Renewal and cancelling a plan', body: ['Pro and Premium renew every month until you cancel. Cancelling stops the next renewal, and you can keep using the plan until the period you have paid for ends.'] },
    { heading: 'Booking and cancelling tutor lessons', body: ['Cancel at least 24 hours before the start and you get the lesson back. Later than that, it is not returned.', 'Lessons included with Premium can be used for 33 days after they are added.'] },
    { heading: 'About AI answers', body: ['AI replies and corrections can be wrong. Check another way before you rely on them for important documents or procedures.', 'We do not guarantee any score in TOEIC or other tests, or any particular improvement. TOEIC is a trademark of ETS, and this service is not endorsed by ETS.'] },
    { heading: 'What you must not do', body: ['You must not:'], list: ['Harass, discriminate against or threaten other users or tutors', 'Pretend to be someone else, or lend, borrow or sell an account', 'Record or publish a lesson without the other person’s consent', 'Share or sell materials or tutors’ notes without permission', 'Access the service improperly or disrupt it'] },
    { heading: 'Rights to content', body: ['Materials, text and design belong to the service or to whoever holds the rights. What you write and say stays yours. We use it as far as needed to run the learning features.'] },
    { heading: 'Suspension and leaving', body: ['We may suspend an account that breaks these terms.', 'You can ask to delete your account in Settings at any time.'] },
    { heading: 'Changes to the service', body: ['Features and prices may change. We will tell you before a price changes.'] },
  ],
}

export function legalText(sections: Record<ArticleLocale, LegalSection[]>, locale: string) {
  return sections[locale === 'en' ? 'en' : 'ja']
}
