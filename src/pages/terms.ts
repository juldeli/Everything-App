// The Terms of Use, as they are read inside the app (screens/Page.tsx), because the public page waits for Julian. The same words
// are in docs/pages/terms.md for him and for a lawyer to read: change both, npm run check compares them. A change that people have
// to accept again also gets a new TERMS_VERSION (lib/terms.ts).
// The part about Apple is what Apple asks every app with terms of its own to say (its "Minimum Terms", read 22 December 2026).
import { EMAIL } from '../lib/contact';
import type { PageWords } from '../screens/Page';

export const TERMS: PageWords = {
  title: 'Terms of Use',
  parts: [
    { p: 'These are the terms between you and us, the people behind Everything, in the United Kingdom. By using Everything you accept them.' },
    { h: 'What Everything does' },
    { p: 'Everything makes small apps for you. They open and run only inside Everything. Some are ready made by us. The others are written for you by Claude, an AI made by Anthropic, from what you ask for.' },
    { h: 'Who it is for' },
    { p: 'Making an app is for people of 13 and over. Under 13, you can use the ready-made apps. If you are under 18, please read this with a parent or carer.' },
    { h: 'An AI gets things wrong' },
    { p: 'Check anything that matters before you rely on it. Nothing in Everything is advice from a doctor, a lawyer or a money adviser. Never rely on it in an emergency: call 999.' },
    { h: 'What is yours' },
    { p: 'What you type and what you save is yours. The apps made for you are yours to use inside Everything. Our name, our design and our ready-made apps stay ours.' },
    { p: 'We use what you send us only as the Privacy Policy says, so that Everything can work.' },
    { p: 'Your apps live on this phone. We hold no copy of what you save in them, so we cannot bring it back if you delete it or lose the phone.' },
    { h: 'What we ask of you' },
    { p: 'Follow the Content rules: they are part of these terms. Do not try to break Everything, get round its limits or its checks, or use it to harm someone or break the law.' },
    { h: 'What we may do' },
    { p: 'There is a limit on how many apps one phone can make in a day, because each one costs us money.' },
    { p: 'When these terms are broken we may turn a wish down, switch an app off, or stop a phone making apps. Your other apps, and what you saved in them, stay on your phone. If you think we got it wrong, write to us and a person looks again.' },
    { p: 'We may change Everything, or stop offering it. When we change these terms in a way that matters, we ask you to accept them again before you make your next app.' },
    { h: 'Paying' },
    { p: 'Where there is a plan to buy, you see its price, what it gives you and when it renews before you pay. You pay Apple, and you end the plan in your Apple subscriptions. Deleting Everything, or your data, does not end a plan.' },
    { h: 'If something goes wrong' },
    { p: 'We look after Everything with reasonable care, but we do not promise that it always works or is never wrong.' },
    { p: 'If we break these terms or are careless, we are responsible for the loss that you and we could both have expected. Nothing here limits what the law does not let us limit, such as death or injury caused by our carelessness, or fraud. You keep every right the law gives you as a consumer.' },
    { h: 'If you got Everything from Apple' },
    {
      ul: [
        'These terms are between you and us, not Apple. We, not Apple, are responsible for Everything and what is in it.',
        'You may use Everything on Apple devices that you own or control, in the ways Apple’s own terms for media services allow, Family Sharing included. You may not pass that right to anyone else.',
        'Looking after Everything, and answering questions about it, is our job. Apple has no duty to do either.',
        'If Everything does not meet a guarantee that applies to it, you can tell Apple, and Apple gives back what you paid for it, if you paid. As far as the law allows, Apple owes you nothing more for it.',
        'Claims about Everything, or about having or using it, are for us to answer and not Apple: that it is faulty, that it breaks a law, that it goes against your rights as a consumer or your privacy, or that it copies someone’s work.',
        'You confirm that you are not in a country under an embargo by the United States government, or one it has named as supporting terrorism, and that you are not on its lists of people it may not deal with.',
        'Keep to the terms of others that apply while you use Everything, such as your phone network’s.',
        'Apple and its companies may hold you to these terms, as if they had signed them with us.',
      ],
    },
    { h: 'The law' },
    { p: 'The law of England and Wales applies. If you live somewhere else, you keep the protection that the law there gives you, and you may use the courts there.' },
    { h: 'Write to us' },
    { p: `${EMAIL}. We answer as soon as we can.` },
  ],
};
