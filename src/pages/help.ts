// Help and contact, read inside the app (1 January 2027: it opened the browser, while every other page on You opens here; Julian's recording). The same advice stands on
// public/support.html, which Apple's store page links to.
import type { PageWords } from '../screens/Page';
import { EMAIL } from '../lib/contact';

export const HELP: PageWords = {
  title: 'Help and contact',
  parts: [
    { h: 'Write to us' },
    { p: `Email ${EMAIL}. We answer as soon as we can. If it is about one app, reporting it from inside that app is quicker, because we then see which one you mean.` },
    { h: 'What Everything does' },
    { p: 'Say what you want, like “flashcards for my French” or “a log for my sourdough starter”, and a few minutes later you have your own small app. It opens and runs inside Everything.' },
    { h: 'Something wrong with an app?' },
    {
      ul: [
        'Change it: open the app, tap Customise and say what should be different. If you do not like the change, tap the gear, then Undo.',
        'Report it: open the app, tap the gear, then Report. We look at every report within 24 hours.',
        'Remove it: open the app, tap the gear, then Remove this app. What you saved in it goes with it.',
      ],
    },
    { h: 'It says it cannot make an app' },
    {
      ul: [
        'No signal, or Claude is busy: your words are kept, so try again in a minute.',
        'The day’s limit: only so many apps can be made in a day, because each one costs us money. It starts again at midnight UTC.',
        'It turned your wish down: some things it does not make. If you think that was wrong, write to us.',
        'Age: making an app with AI is for people aged 18 and over.',
        'AI permission is off: open You and turn it on. Until then nothing is sent to Claude.',
      ],
    },
    { h: 'Apps that look things up' },
    { p: 'Some apps look things up, like the weather or a food, or ask Claude, like reading a photo of your meal. That needs a signal, and there is a limit for each day. The rest of the app works without.' },
    { h: 'Using the AI safely' },
    {
      ul: [
        'Claude is an AI made by Anthropic, not a person. It can get things wrong, so check anything that matters.',
        'Leave out passwords and other people’s private details.',
        'If something it makes upsets you, report it.',
        'If things are hard at the moment, talking to someone can help. In the UK you can call Samaritans free on 116 123, any time, day or night. If you are under 19, Childline is free on 0800 1111. In the United States and Canada, call or text 988, free, any time, or call 911 if someone is in danger right now.',
      ],
    },
    { h: 'What you saved' },
    { p: 'Your apps, and what you save in them, live on your phone. We have no copy. They move to a new phone only if you restore it from a backup.' },
    { p: 'You, then Delete my data, deletes what our server has under your phone’s random name, and every app on the phone.' },
  ],
};
