// Every game mode lives here. To add one, copy a block, change it, and drop
// a tile in icons/ (made with Mark Studio). app.js needs no changes.
//
//   id        used in the link (#phase10) and for saved scores, so don't rename it
//   steps     what a player has to lay down, in order
//   step      what one of those is called
//   cards     [label, points] for each quick-add button
//   buys      most buys per round, or 0 if the game has none
//   lastOut   true if the last step only counts when the player also goes out
//   rules     optional link to a rules sheet
//   tie       optional advice when players tie for the win
const GAMES = [
  {
    id: 'phase10',
    name: 'Phase 10',
    icon: 'icons/phase10.svg',
    about: 'Ten phases, one at a time.',
    step: 'phase',
    steps: ['2 sets of 3', 'Set of 3 + run of 4', 'Set of 4 + run of 4', 'Run of 7', 'Run of 8', 'Run of 9', '2 sets of 4', '7 of one color', 'Set of 5 + set of 2', 'Set of 5 + set of 3'],
    cards: [['1–9', 5], ['10–12', 10], ['Skip or Wild', 15]],
    buys: 0,
    lastOut: false,
    tie: 'Tiebreak: replay phase 10. First of them to go out wins.',
  },
  {
    id: 'shanghai',
    name: 'Shanghai Rummy',
    icon: 'icons/shanghai.svg',
    about: 'Seven contracts and three buys a round.',
    step: 'contract',
    steps: ['2 sets of 3', 'Set of 3 + run of 4', '2 runs of 4', '3 sets of 3', '2 sets of 3 + run of 4', 'Set of 3 + 2 runs of 4', '3 runs of 4, no final discard'],
    cards: [['2–10', 5], ['J, Q, K', 10], ['Ace or Joker', 15]],
    buys: 3,
    lastOut: true,
    rules: 'shanghai-rummy-rules.pdf',
  },
];
