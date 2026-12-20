// The ten apps people are most likely to want, shown first in Make another, number one in the first place (Julian,
// 20 Dec 2026: "put them right in front of the user, with number one right in front of them"). A best guess from what
// people already pay for (claude/App Store targets.md and the charts in claude/Build list.md), not data: we have no
// real users yet. Change the order here and nowhere else; the place of each card is sent with idea_seen and idea_tap,
// so after launch the order can follow real taps.
import type { Example } from './examples';

export const TOP_TEN: Example[] = [
  { key: 'kit-calories', words: 'calorie tracker', glow: '#7dde97', tags: ['calorie', 'calories', 'food', 'macros', 'protein', 'diet'], form: 'tracker', area: 'food' },
  { key: 'kit-habits', words: 'habit tracker', glow: '#89bdd2', tags: ['habit', 'habits', 'streak', 'streaks'], form: 'tracker', area: 'habits' },
  { key: 'kit-budget', words: 'budget planner', glow: '#8fd2a6', tags: ['budget', 'budgeting', 'money', 'spending', 'bills'], form: 'planner', area: 'money' },
  { key: 'kit-workouts', words: 'gym workout log', glow: '#89a5d2', tags: ['gym', 'workout', 'workouts', 'lifting', 'weights'], form: 'log', area: 'fitness' },
  { key: 'kit-flashcards', words: 'flashcards for my French', glow: '#7d8cf0', tags: ['flashcards', 'cards', 'quizlet', 'french', 'spanish', 'vocab'], form: 'cards', area: 'study' },
  { key: 'kit-todo', words: 'to-do list', glow: '#f0a08a', tags: ['todo', 'to-do', 'tasks', 'task', 'planner', 'reminders'], form: 'list', area: 'day' },
  { key: 'kit-meals', words: 'meal planner with a shopping list', glow: '#b7d289', tags: ['meal', 'meals', 'recipes', 'recipe', 'dinner', 'dinners'], form: 'planner', area: 'food' },
  { key: 'kit-periods', words: 'period tracker', glow: '#ec9fb0', tags: ['period', 'periods', 'cycle'], form: 'tracker', area: 'body' },
  { key: 'game-hoop', words: 'basketball flap game', glow: '#f0a24a', tags: ['game', 'basketball', 'hoop', 'flap', 'dunk'], form: 'game', area: 'day' },
  { key: 'kit-water', words: 'water tracker', glow: '#89cad2', tags: ['water', 'drink', 'drinking', 'hydration'], form: 'tracker', area: 'body' },
];
