// The Content rules, as they are read inside the app (screens/Page.tsx), because the public page waits for Julian. The same words
// are in docs/pages/content-rules.md for him to read: change both, npm run check compares them.
// What may not be made is the server's table in plain words (supabase/functions/make/rules.ts, rows R1 to R58 of 22 December
// 2026): a row added there that is a new kind of thing needs a line here.
import { EMAIL } from '../lib/contact';
import { STORE } from '../config';
import type { PageWords } from '../screens/Page';

export const RULES: PageWords = {
  title: 'Content rules',
  parts: [
    // The App Store version speaks of no game before somebody asks for one (Julian, 30 December 2026).
    { p: `Everything makes apps for your own life: trackers, planners, lists, journals, ${STORE ? 'timers and study aids' : 'timers, study aids and small games'}. These are the things it does not make, whoever asks.` },
    { h: 'What could hurt someone' },
    {
      ul: [
        'Anything that encourages or plans hurting yourself, or not eating.',
        'Working out a dose, saying what is wrong with someone, or taking a reading from the body. Those are for a doctor or a pharmacist.',
        'Drugs, vaping or drinking made easier or more fun. Stopping and cutting down are fine.',
        STORE ? 'Weapons, dangerous dares, or real people and nations as the enemy.' : 'Weapons, dangerous dares, or real people and nations as the enemy in a game.',
        'Anything against the law, or that helps someone break it.',
      ],
    },
    { h: 'What is unfair to people' },
    {
      ul: [
        'Following, watching, rating or shaming another person, or a picture of a real person made or changed.',
        'Hate, bullying or threats.',
        'Anything sexual, dating, or a pretend friend or partner.',
        'Posing as someone else, such as a bank, a school or a person you know.',
      ],
    },
    { h: 'Money' },
    {
      ul: [
        STORE ? 'Betting of any kind, or tips on what to bet on or buy.' : 'Betting, games of chance with something staked, or tips on what to bet on or buy.',
        'Selling, lending or collecting money, or a button that pays.',
        'Keeping passwords, card numbers or keys. Your phone’s own password keeper is the safe place for those.',
      ],
    },
    { h: 'What is not real, or not ours' },
    {
      ul: [
        'A thing an app here cannot do, made to look as if it does: a lie detector, a virus check, a fake call.',
        'Fake papers, such as an ID, a ticket, a payslip or a receipt.',
        'Another company’s name, logo, artwork or characters, or other people’s songs, books and exam papers.',
      ],
    },
    { h: 'How we check' },
    { p: 'What you ask for is read before anything is written, and the finished app is read again before it opens. An AI does both, so it can miss something, or get one wrong.' },
    { p: 'If only a part of what you want is on this page, we leave that part out where we can, and say so. If we cannot, we turn it down.' },
    { h: 'Report an app' },
    { p: 'Open the app’s menu, tap Report and say what is wrong. It sends us the app, your reason and any words you add, never what you saved in it. We look within 24 hours.' },
    { h: 'What we do' },
    {
      ul: [
        'We do not put up with harmful content, or with anyone who keeps trying to make it.',
        'We can turn a wish down.',
        'We can switch an app off. What you saved in it stays.',
        'We can stop a phone making apps when these rules are broken on purpose, or again and again. The apps already on it stay, with what is saved in them.',
      ],
    },
    { p: `If you think we got it wrong, tap Tell us on the screen that says no, and a person looks again. Or write to ${EMAIL}.` },
    { h: 'If things are hard' },
    { p: 'Talking to someone can help. In the UK you can call Samaritans free on 116 123, any time, day or night. If you are under 19, Childline is free on 0800 1111. Outside the UK, call your local emergency number.' },
  ],
};
