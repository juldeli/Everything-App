var e=`{
 "design": "rooms",
 "name": "Plants at Home",
 "short": "Every plant, room by room",
 "title": "Plants at home",
 "one": "plant",
 "many": "plants",
 "icon": "potted-plant",
 "colour": "orange",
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