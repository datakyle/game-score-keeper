<p align="center"><img src="logo.svg" alt="Keep Score logo" width="132" height="132"></p>

# Keep Score

**Best with:** 2 to 8 players · a deck of cards and one phone · one long game night

A score keeper for Phase 10 and Shanghai Rummy. Tap the cards left in your hand and it does the math.

### ▶ [Open the score keeper](https://datakyle.github.io/game-score-keeper/)

<img src="docs/screenshot.png" alt="The game picker next to a Shanghai Rummy game in round 7" width="600">

## Why this exists

Seven hands into Phase 10. The score sheet is handwritten, nobody has added it up since hand three, and two people are sure they're winning. One of them is on phase 2.

Now one phone keeps the peace.

## How to play

1. Pick a game. Tap **Players** to name everyone and drag them into seating order.
2. Deal. Play. Accuse someone of cheating.
3. When the hand ends, tap a player, then tap **+5**, **+10** or **+15** for each card they're stuck with.
4. Tap **Made it?** if they laid down what they needed. If they didn't, they get to enjoy it again next round.
5. **Save round.** The deal passes to the next person.

Got one wrong? Tap **Rounds** to edit or delete any round.

## House rules built in

| | Phase 10 | Shanghai Rummy |
|---|---|---|
| Goal | 10 phases | 7 contracts |
| 5 points | 1 to 9 | 2 to 10 |
| 10 points | 10 to 12 | J, Q, K |
| 15 points | Skip or Wild | Ace or Joker |
| Buys per round | None | 3 |
| Finishing | Make the last phase | Make the last contract **and** go out |

First to finish wins. If players finish in the same round, the lower total wins.

There's a one-page [Shanghai Rummy rules sheet](shanghai-rummy-rules.pdf) to print.

## Change the rules or add a game

Everything about a game (phases, card points, buys) is one block in [`games.js`](games.js). Edit a block to match your table, or copy one to add a new game.

## Good to know

- Scores are saved in the browser on one phone. Use the same phone all game.
- Each game keeps its own scores, so you can switch and come back.
- On a phone, use **Share, Add to Home Screen** to open it like an app.

## Run it locally

Open `index.html` in a browser. There's nothing to install.

## Host your own copy

1. Push these files to the `main` branch of a GitHub repo.
2. Go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Run the **Deploy** workflow from the **Actions** tab (later pushes deploy on their own).

---

[MIT](LICENSE). Inter is under the [SIL Open Font License](fonts/LICENSE.txt). Not affiliated with Mattel, which owns Phase 10.
