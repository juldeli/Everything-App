var e=`{
 "design": "cards",
 "name": "Water Next",
 "short": "Whichever is thirsty first",
 "title": "Next to water",
 "one": "plant",
 "many": "plants",
 "icon": "potted-plant",
 "colour": "green",
 "hint": "Monstera, for one",
 "place": {
  "label": "Room",
  "many": "Rooms",
  "of": [
   "Living room",
   "Kitchen",
   "Bathroom",
   "Bedroom",
   "Hall"
  ]
 },
 "jobs": [
  {
   "do": "Water",
   "done": "Watered",
   "every": 7,
   "icon": "drop"
  },
  {
   "do": "Feed",
   "done": "Fed",
   "every": 30,
   "icon": "leaf"
  }
 ],
 "more": {
  "light": "Light: pick? Bright | Some shade | Low",
  "note": "Notes: note? 'Where it came from, what it likes'"
 }
}`;export{e as default};