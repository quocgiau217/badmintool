**English** · [Tiếng Việt](README.vi.md)

# Xếp Sân

A phone web app that decides who plays next. It makes fair, balanced matches for badminton and pickleball groups of 4 to 20 people.

**[Try the live demo](https://quocgiau217.github.io/badmintool/)** (the interface is in Vietnamese). To try it without joining a room, tap **Dùng trên máy này**, "Use on this device".

| Check in players | Play balanced matches | See the results |
|:---:|:---:|:---:|
| <img src="docs/players.jpg" width="240" alt="Player list with skill levels from 1 to 5 and a switch for who is present"> | <img src="docs/courts.jpg" width="240" alt="Round 6 on two courts, with the skill total of each team shown above the court"> | <img src="docs/stats.jpg" width="240" alt="Ranking table after five rounds, where every player shown has played four matches and rested once"> |

*Sample data. After five rounds with ten players on two courts, everyone has played four matches and rested once.*

## Why I built it

When a group shares a few rented courts, someone has to keep track of who has rested, who has already played together and whether the teams are even. Xếp Sân does that job, so nobody has to ask "who's next?"

## Features

- **Fair rotation:** people with the fewest matches play first, and late arrivals are not made to play catch-up
- **Balanced teams:** uses skill levels from 1 to 5, or ratings that update after each result
- **Edit upcoming rounds:** swap players in a planned round before it starts; the edit is kept when people arrive or leave, and later rounds are rebuilt to stay fair
- **Two ways to run a session:** all courts change together in rounds, or the next people in the queue go on as soon as a court is free
- **Flexible courts:** 1 to 10 courts, singles or doubles, and courts can be added or removed mid-session
- **Results:** scores, rankings and best partners, plus small round-robin or knockout tournaments
- **Shared rooms:** the group follows the schedule live on their own phones, and only organisers can edit it
- **Works offline:** the app opens without a connection and syncs changes when it returns

## How the matchmaking works

1. **Choose who plays.** Players are ordered by fewest matches, then by how many rounds in a row they have rested. Ties are broken at random.
2. **Score an arrangement.** Every arrangement the app tries gets a penalty for repeating partners, repeating opponents and uneven teams. Penalties are squared, so one very uneven match costs more than several slightly uneven ones.
3. **Search for a good one.** The app starts from up to 200 random arrangements and improves each by swapping pairs of players, then keeps the one with the lowest penalty.

This finds a good arrangement quickly on a phone, but does not guarantee the best possible one. The code is in [`js/algo.js`](js/algo.js).

## Built with

- HTML, CSS and plain JavaScript, with no framework and no build step
- A service worker for offline use
- Firebase Realtime Database and anonymous sign-in for shared rooms (optional)
- Node's built-in test runner

Editing rights in shared rooms are checked on the server by the [database rules](database.rules.json), not only in the browser. When two organisers edit at the same time, their changes go through a three-way merge ([`js/merge.js`](js/merge.js)).

## Run it yourself

```sh
git clone https://github.com/quocgiau217/badmintool.git
cd badmintool
npx serve
```

`config.js` points to the live demo's Firebase project. Before running your own copy, set `window.FIREBASE_CONFIG = null` to use it on one device only, or follow the [Firebase setup steps](README.vi.md#bật-phòng-online-miễn-phí-với-firebase) (in Vietnamese) to use your own project.

Run the tests with Node 18 or later. There is nothing to install:

```sh
npm test
```

## How it was made

I built this project with [Claude Code](https://claude.com/claude-code), which wrote much of the code.
