# Read Together

A calm, parent-led early-reading, writing, maths, and story-time web app. It has **no build step**, no accounts, and no tracking.

https://onlyjigar2772.github.io/read-together/

## Privacy

Nothing leaves the device unless **Interactive reading** is turned on. That switch is off by default and sits in the Parent area. When it is on, the child's voice is sent to the browser maker's speech service (Google for Chrome, Apple for Safari) to turn it into text. The app itself stores no audio. It saves only counts (sentences and words read, and check-mode answers).

## How to use it

- **GitHub Pages (recommended for iPad):** Open the published HTTPS URL in Safari.
- **Local file:** Open [index.html](index.html) directly in a browser. Because all data files load as classic `<script>` tags (not ES modules or `fetch`), it works over `file://` as well as HTTPS.

## Back up your progress first

Progress is stored only in your browser's `localStorage` on each device.

> **Safari note:** Safari may delete stored site data after **7 days without a visit** (documented Safari Intelligent Tracking Prevention behaviour). Take a backup before major updates and periodically on every device you use.

To back up:
1. Tap the **⚙️ gear icon** in the top bar.
2. Solve the parent check sum (or press and hold the unlock button for 3 seconds).
3. Under **Backup & restore**, tap **Download dated backup file** (saves `read-together-backup-YYYY-MM-DD.json`).
4. To restore later, pick the file (or paste backup text), check the **preview**, and confirm **Restore this backup**. The last 3 snapshots (taken before a restore, reset, removal or format upgrade) are kept in this browser so you can undo.

If a saved record cannot be read, or was written by a newer version of the app, its original text is copied aside (up to 3 copies) and the Parent area offers it as a download. A newer save is opened read-only until the app is updated. Snapshots and copies live in the same browser storage, so they do not replace a downloaded backup file.

## Install on an iPad home screen (offline)

Offline caching via the service worker (`sw.js`) works over **HTTPS or `localhost`** (such as GitHub Pages), not when opened as a local `file://` file.

1. Open the GitHub Pages URL in **Safari** on the iPad.
2. Tap the **Share** button (square with an arrow pointing up).
3. Choose **Add to Home Screen**, then tap **Add**.
4. Open the app once while online so `sw.js` caches all files for offline use.

## Updates and releases

**To release:** change the files and bump `APP_VERSION` in [version.js](version.js). Nothing else holds a version number.

- Online, `sw.js` asks the server for each file first, so a forgotten bump no longer leaves devices stuck: the next open still gets the new files. Offline, or after about 3 seconds on a weak connection, the saved copy is used.
- The bump downloads a fresh saved copy and reloads an open app once. It checks on opening and when you return to it (at most every 5 minutes). If a child is tracing or listening, or a parent is in the Parent area or a dialog, a **New version ready, tap to update** button appears instead.
- **Parent area** (bottom of each tab) shows the version and last check, with **Check for update** and **Fix a stuck update**. The fix downloads the app again; progress and photos are not deleted.
- A device still running version 13 or earlier may need to be opened twice, while online, to move to this update method.

## Interactive reading

For Read sentences only. A parent allows it for each child in **Parent area → Voice & reading**, then switches **Listen to me** on or off on the story page. The child taps the microphone and reads one line. Words turn green as they are recognised. Missed words get a soft highlight and one more try; after the second try the app says the word and lets the child move on. **That was right** always overrides. **Check mode** records how often the app judged correctly.

It needs a browser with speech recognition (not Firefox), an https address (not a local file), and usually an internet connection. Recognition of young children's voices is often inaccurate, so treat the result as a hint.

## Coins and the shop

Stars reward single items. **Coins reward finishing something.** The rules live in [data/coins.js](data/coins.js).

| Finish | Coins |
| --- | --- |
| A Today step | 1 |
| All four Today steps in a day (bonus) | 3 |
| A Read sentences story and all its questions | 2 |
| A daytime or bedtime story (read to the end, or marked read) | 2 |
| A whole story read aloud with Interactive reading | 2 |
| A game round | 1 |
| A tracing item (every time) | 1 |
| A maths round | 1 |
| A letter sound: *Got it* or *I said it today* (every time) | 1 |
| A sight word: *I can read it* (every time) | 1 |
| A Tricky or Common word: *I know it* (every time) | 1 |
| A Words and meanings card: *I know it* (every time) | 1 |
| A greeting card: *We practiced it!* (every time) | 1 |
| A My world card: heard to the end, then *Next* (every time) | 1 |
| A right picture in My world *Find it* (every time) | 1 |

- **Tracing pays every time** a tracing item is finished, with no once-a-day limit. Undoing and redoing the last stroke, or tapping *Nice writing* twice, is not a new item; *Clear* or picking an item again is.
- **Letter sounds:** tapping a letter says "S is for snake" twice. *I said it today* pays and moves to the next sound (after *Got it* on the same card it only moves on, as that card has paid).
- **Single items pay every time** too: a letter sound, a blended word (the *Blend* button), a sight word, a Tricky word, a Common word, a word card or a greeting card. One coin for each attempt, and an attempt is one view of a card: a double tap pays once, and moving to another card and back (or to the next card) starts a new attempt. The daily limit still applies.
- Everything else pays once a day for the same item.
- Each child can earn up to 300 coins a day, so repeated tracing runs keep paying (A to Z, a to z and 1 to 20 is 72 coins a run). Change this in the Parent area (0 to 1000). A save still on an earlier default (20 or 100) moves to 300 once; any other limit is kept.
- When the limit is reached the child sees "You have earned all your coins for today. Great practice!", and the Parent area coins tab shows today's total and a note that the limit was reached. Nothing pays 0 in silence.
- **Numbers tracing:** after a number is traced the app says it and how it is made ("Twelve. Twelve is one ten and two ones."), shows the sentence with tens rods and ones cubes, and only then shows *Next number*. This happens in Relaxed and Strict mode. *Hear it again* replays it and waits again. The wait always ends: when the voice ends, errors or is cancelled, after a fallback timer (estimated length plus 2 seconds, at most 15 seconds), or at once when the device has no voice. The coin is paid as soon as the tracing is finished.
- Tap the coin counter in the header to open the **Coin shop**: stickers and new pictures cost 15 to 45 coins, and a few special stickers cost 60 to 90.
- Sticker themes (at least 15 stickers each): Heroes, Animals, Dinosaurs, Sea, Space, Vehicles, Fairy tale, Sports, Food and treats, Bugs, Music, Weather and nature, Farm, Jungle, Birds, Construction, Robots and gadgets, Faces and feelings, Flowers and plants, Holidays and celebrations, Home and toys, Shapes and colours, and Ocean adventure. The shop shows one theme at a time. They are emoji and original drawings. No branded characters are included.
- **My own stickers** (Parent area → Coins & rewards): pick a picture from the device, give it a name and a price (30 is suggested), and it appears in the shop. It is shrunk to at most 256 px and **stored only on this device** (IndexedDB). It is never uploaded or added to the app. It is included in a backup file only if you tick *Include my own pictures*. A parent can delete it. Up to 40 pictures.
- Parents can add **real rewards** (name, emoji, price). Redeeming one asks the parent check every time. Parents can also add or remove coins with a reason. The balance never goes below zero.
- Coins, purchases, rewards and history are part of the backup file.

## Sections

- **Today:** Guided 15-minute daily plan (review due items, one new sound, blend & read, game or maths).
- **Reading:** Letter sounds, Blend it (Group 1, 2 or 3; *Blend* says the word, shows its picture, pays a coin; tap *Next word* to go on), Word families, Tricky words (plus a Common words group that can be sounded out), Sight words, Read sentences, and Reading games.
- **Words & talk:** Words and meanings, Greetings. Each word lights up as it is said (by the voice's word events, or timed by word length when a voice sends none); word buttons and clap buttons light as a whole. These two pages are spoken at 0.8 of the voice speed setting (never faster than the setting, never below 0.5).
- **My world:** My school, My home, My food, My family, My friends, My toys, My activities and My calendar (see below).
- **Writing:** Guided tracing for uppercase, lowercase, Pre-K sight words, and numbers 0–20 (left- and right-hand layouts). Touching the pad always stops the voice and any demo. Tracing tips can be **short** (default), **full** or **off** per child (Parent area → Voice & reading); **Hear how** always gives the full tip.
- **Patience mode** (per child). It is the first thing in the **Parent area**, above the tabs, for the current child. On the tracing screen, the **Patience** badge does the same: tap it and pass the parent check to switch between Relaxed and Strict (in Strict the badge waits, like other buttons, while the voice is talking). If the saved progress is read-only, the setting cannot be changed.
  - **Relaxed** (default): a touch is taken at once and stops the voice.
  - **Strict:** the pad and answer buttons wait until the instruction, question or demo has finished, showing *Listen first* and then *Go!*. A touch while waiting draws nothing, resets nothing and does not stop the voice. Speaker buttons and moving to another page always work. The wait also ends if the voice fails or after at most 15 seconds, and there is none when auto-speak or tracing tips are off. Waiting and then tracing correctly earns one extra *Good listening* star for that item per day (no coins).
- **Maths:** Numbers & counting (0–20, count by 10s, compare, count game) and Add & subtract within 10.
- **Stories:** Two choices. **Daytime stories** are eight bright read-aloud stories with talk-about-it questions for the parent. **Bedtime stories** are slow and gentle, with night mode, optional lullabies, sleep timer, and dimmer. Old `#bedtime` links open Bedtime stories.
- **Parent area (⚙️):** Parent guide (read aloud sentence by sentence), Progress & "What to teach next", Coins & rewards, Child profiles, Voice settings and Interactive reading, Backup/restore, and Reset.

## File structure

| Path | Purpose |
| --- | --- |
| `index.html` | Slim app shell loading styles, data files, and `app.js` |
| `version.js` | `APP_VERSION`, the one release number |
| `styles.css` | All styling, WCAG AA-compliant palette, responsive layouts |
| `app.js` | App state, safe v2 saves, review tracking, routing, UI, speech, tracing canvas |
| `data/phonics.js` | Letter groups, sound guides, blending words, word families, tricky and common words |
| `data/vocab.js` | Vocabulary themes and greetings |
| `data/stories.js` | Decodable stories, quiz questions, bedtime stories, lullabies, parent guide |
| `data/daytime.js` | Daytime stories and their talk-about-it questions |
| `data/coins.js` | Coin earning rules, sticker themes and shop items |
| `data/math.js` | Number words, tens, comparison emojis, maths stories, level descriptions |
| `world.js`, `data/world.js` | The My world menu, pages, names and parent photos; the words and phrases for each page |
| `data/tracing.js` | Handwriting strokes (`A–Z`, `a–z`, `0–9`), sight words, ink options |
| `manifest.json` | Web App Manifest for home-screen install |
| `icon.svg` | App icon |
| `sw.js` | Network-first service worker: latest files when online, saved copies offline |

## Keyboard & screen-reader notes

- Press-through focus is preserved when tapping controls inside a page, and moves to the section heading when switching pages.
- A **Skip to content** link and live status region (`aria-live="polite"`) are included.
- Tab colors meet WCAG AA contrast (≥ 4.5:1) against white text.
- Dialogs open with Cancel focused, keep Tab inside, close with Escape and return focus.
- Parent area gate supports keyboard and VoiceOver via an addition sum; touch users can also press and hold for 3 seconds. It deters small children and is not a security lock.

## Sticker board

The **Sticker board** tab (also a button in the Coin shop) lets a child play with the stickers they own, including a parent's own stickers, on a background: park, beach, space, under the sea, farm, city, jungle, snowy night, desert, rainbow meadow, castle, playground, coral cave, rainy day or a plain colour. The background and board buttons show a small picture of each scene, and the 6 boards start on different ones (park, beach, space, under the sea, farm, jungle). The scenes are original drawings in [board.js](board.js).

- Drag a sticker from the tray onto the picture (or tap it), drag to move, pinch or use **Smaller** / **Bigger**, **Turn** and **Bin**. Up to 60 stickers fit on one board.
- **One purchase is one sticker** (shop and own pictures alike): a sticker on any board uses one copy, **Bin** gives it back to the tray, and it can be bought again for another copy (up to 99). Older saves keep every sticker already placed.
- Boards are never cleared: there is no clear-board button, and **Reset progress** keeps every board with the stickers on it.
- Keyboard: focus a placed sticker, then arrow keys move (Shift for bigger steps), `+` / `-` resize, `R` turns, Delete removes.
- Each child has 6 boards. They save as you play, positions are kept as fractions of the board so they fit any screen, and they are part of the backup file. Stickers that no longer exist are dropped.
- **Save picture** downloads the board as a PNG image.

## Sight words in Reading

**Reading → Sight words** (after Tricky words) has flash cards for the 40 Dolch Pre-K words that are also traced, in 5 sets of 8. The words and sentences come from `data/tracing.js`; the page is in [sight.js](sight.js).

- **All words** (next to Set 5, or `#reading/sight/all`) shows all 40 words in set order; tap one to hear it. It is for listening only: no marking, coins or progress changes.
- **Each card reads itself** when it is opened (a set, the next card, or a Today review word): the word is spelled by letter names with each letter lit ("Y, O, U"; each letter is sent to the voice as the capital with a full stop, and the word "I" on its own as "I.", because otherwise it can say "capital I"), the word is said twice, then the sentence appears with the word highlighted and is read once. **Hear it again** replays it all; the speaker by the sentence replays just the sentence.
- With auto-speak off (Parent area → Voice & reading) nothing plays by itself; **Hear it again** runs the same sequence. A device with no voice shows the sentence at once.
- In **Strict** patience mode *I can read it*, *Again* and the microphone wait for the card to be read (at most 15 seconds). In **Relaxed** mode they work at once, and a tap stops the voice.
- **I can read it** marks the word as known; **Again** marks it for practice. Both count towards the Today review step, and words come back in review on the same spacing as tricky words.
- Reading every word of a set on the same day pays like a game round (1 coin), once a day for each set.
- With **Interactive reading** on for the child, each card also has a microphone. The same privacy note applies: the voice goes to the browser maker's speech service.
- Progress shows **Sight words known: X of 40**, and the words are part of the backup file.

## My world

The **My world** tab opens a menu with eight pages: **My school, My home, My food, My family, My friends, My toys, My activities, My calendar** (`#world/school`, `#world/home`, `#world/food`, `#world/family`, `#world/friends`, `#world/toys`, `#world/activities`, `#world/calendar`). Old `#reading/pretend` links, from the removed Pretend play page, open My world. School, home, family, friends, toys and activities have a few very common (general) words, each with one picture and a sentence of 3 to 5 words, and most also have **Things I can say**; [My food](#my-food) has groups of foods; [My calendar](#my-calendar) has its own cards. Both are in [data/world.js](data/world.js). It is meant to be slow and simple: big pictures, one thing at a time, no timer and no wrong answers.

- **Sets:** each page is split into sets of 6 cards (the last may be smaller): [today's cards](#todays-cards) come first, then the items you added for this child, then **Things I can say**, then the built-in words. Each set button shows its first picture and a dot for each card, filled once seen. The set last chosen is remembered for each child and page. `#world/school/set/2` and `#world/school/set/2/card/3` open a set or one card; `#world/school` opens the remembered set.
- **Things I can say:** whole sentences of 4 to 7 words the child can use, such as "I need help, please." or "Can I play with you?", on My school, My home, My food, My family, My friends and My activities. Each card has a key word, a picture symbol and the sentence, is marked *Things I can say*, and works like any other card: the word twice, then the sentence. Cards seen and coins count the same way, and *Find it* can ask for them ("Find help."). **Parent area → My world photos → Names, times and birthday** can hide them for each child and page (shown by default).
- **General words:** once a page has items you added (for that child), its built-in words are left out. A built-in word with your own photo stays. **Parent area → My world photos → Names, times and birthday → Show general words** turns them on or off for each child and page. My food and My calendar always keep their cards. Built-in words that repeated a **Things I can say** phrase (love, hug, play, share, sorry, bye) were removed.
- **Names:** some sentences use the child's name, a teacher, a music teacher, "Mom" and "Dad". **Parent area → My world photos → Names, times and birthday** has a box for **Teacher**, **Music teacher**, **What they call Mom** and **What they call Dad**, for each child. A typed name wins. An empty box uses an item added in **My world** for this child (one made only for this child comes first): a school item with "my teacher" or "my class teacher" in its sentence, an activities item with "music teacher" or "piano teacher", a family item with "my mom" or "my dad". Otherwise the plain word is used ("teacher", "Mom", "Dad"). Names are filled in on the device when a sentence is shown or spoken. Typed names are saved with the child, are part of the backup file, and stay when progress is reset.
- **Pick one:** under the card is a small picture button for every card in the set. A tap opens just that card.
- **Look and listen:** one big card. It says the word, pauses, says it again, pauses, then shows the sentence and reads it once. Then **Back**, **Again** and **Next** appear. After the last card of the set, **Set done!** offers *Play this set again*, *Next set* and *Find it*. The voice is a little slower here (0.85 of the voice speed setting). With auto-speak off nothing plays by itself; **Hear it** plays the same sequence. In **Relaxed** mode a tap on the card stops the talking and shows the buttons; in **Strict** mode the child waits.
- **Find it:** asks about the chosen set. It opens once every card in that set has been seen, or, where general words are shown, for every set once all the built-in cards of the page have been. "Where is the bag?" with two big pictures, up to 5 questions a round. A wrong tap is never called wrong: the right picture glows, the app says "Here is the bag." and moves on.
- **All pictures:** every card, grouped by set. Tap a picture to hear the word and the sentence. No marking and no coins.
- **Coins:** 1 for a card heard to the end and then **Next** (stopping the voice early pays nothing; **Again** plays it through), and 1 for each right picture. The daily limit applies.
- **My world photos** (Parent area): edit the items you have added (see below), add your own photo for any word, or add up to 40 new items per page with a photo, a word or name, and an optional sentence (items can also come from a details file, see below). Start a name with a capital letter so the app does not say "the" before it. Photos are shrunk to at most 256 px and **stored only on this device**. They are shared by all children unless **only for this child** is ticked. A backup includes photos only if *Include my own pictures* is ticked; added items that have no photo are always included.
- Cards seen, sets done and *Find it* rounds per page are in **Parent area → Progress & next**.

### Today's cards

Worked out on the device each time they are shown; they are not asked about in *Find it*.

- **My activities:** "Today is Monday. I go to art at 3:00." or "Today is Sunday. No class today." Shown once any activity item has `days`.
- **My school:** "Today is a school day. The bus comes at 7:15." on weekdays (or the school start time if there is no bus time), "Today is not a school day." at weekends. It does not know holidays.
- **My home:** with a birthday saved, "I am 5 years old." and "My birthday is March 5." ("Today is my birthday!" on the day).

Days and time are set with **Edit** on an added item, or as `"days": ["Mon"], "time": "3:00"` on an item in a details file. Birthday, school start and bus time are in **Names, times and birthday**, or `"birthday": "2020-01-31"`, `"schoolStart": "8:00"`, `"busTime": "7:15"` under `"names"` in a version 2 file.

### My food

Vegetarian only. Your own items and the phrases ("We eat vegetarian food.", "I am very hungry.", "I am very thirsty.", "Can I have some water, please?") come first, then sets of six: fruits, vegetables (two sets, including root vegetables such as potato and carrot), grains and bread, dairy, Indian food, and snacks and drinks. The page id in a details file is `food`.

### My calendar

- **Cards:** the 7 days (Sunday to Saturday), the 12 months, the 4 seasons and 11 time words (today, tomorrow, yesterday, morning, afternoon, evening, night, week, month, year, birthday), each with a sentence of 4 to 7 words. Month sentences use US (Northern Hemisphere) seasons.
- **Sets:** each group starts a new set, so sets 1 and 2 are the days, 3 and 4 the months, 5 the seasons, and 6 and 7 the time words. Items you add (such as a birthday) come first, in sets of their own.
- **Today and this year:** set 1 begins with "Today is <weekday>, <month> <day>." and "This year is <year>.", worked out from the device date when shown. The date is never saved; only that the card was seen.
- **Find it:** day and month sets play *Days in order* and *Months in order*: "What comes after Monday?" with two choices, each with its name. Saturday is followed by Sunday, and December by January. Seasons, time words and your own items are asked like the other pages. The two date cards are not asked about.

### Editing added items

**Parent area → My world photos → Added by you** lists your added items page by page, in the order the sets use, each marked *imported* or *added* and with **For: <child>** or **For: both**. **Search** filters by word or sentence.

- **⚠️ child not here** marks an item made for a child who is not on this device; no child sees it. **⚠️ also for both** marks an item for one child whose word is also on that page for both children, so that child sees it twice. Under the list, **Check: who items are for** groups the items for a missing child (with the name that child had, when this device still knows it) with **Give these to** a child or both, and lists anything repaired automatically.

- **Edit** changes the word, sentence (**Hear it** previews it), emoji, page, who it is for, parent note and photo. The item stays the same one, so its photo and the cards already seen stay with it. **Cancel** changes nothing.
- **Move up** and **Move down** change the order within a page, and so the sets. They skip over items made only for the other child, and are off while searching.
- **Delete** asks first, then offers **Undo** for 8 seconds.
- **Edit all as text** shows every added item, and each child's names, in the version 2 details format below. Move an entry under another child, or under `"shared"`, to change who it is for. **Check** lists what would be added, changed, removed and left unchanged, and names that would change; **Save changes** applies exactly that, asking first if anything is removed. Keep each `"id"` line: it is how an item is recognised after a rename. The order of a child's entries (or of the shared ones) is their order on the page; items for different children keep their places among each other, and new items join the end of the page. Curly quotes from the iPad keyboard are accepted, and a mistake is reported with its line number.

### Which child an item is for

Each child has a fixed id, made when the child is added (or, for a child from before version 21, the first time version 21 opens). An item made only for one child stores that id, so renaming a child keeps their items. The ids are also kept, with each child's name, under their own key in this browser's storage, so that an older copy of the save that lacks them (a second open copy of the app, a backup or **Undo** from before) gets them back by name.

Before version 21 an id was made only when first needed and was kept only in the main save. If an older copy of the save was written over it, the items kept pointing at an id no child had: no child saw them, and both children then saw only the shared items, such as a teacher an earlier import had made for both. When version 21 opens, it gives items back to their child when the old id can still be found in a copy of the save on this device. Otherwise they are shown under **Check: who items are for**. To fix them, import your details file again (items are matched by page and word and given to the child the file names) or use **Give these to**.

### My world details file

**Personal details belong in this file, kept on your own device and off GitHub. Never put them in this repository**, which is public: no names of real people or places, no addresses or phone numbers. The same care applies to downloaded backup and export files.

In **Parent area → My world photos → My world details**, choose a `.json` file or paste its text. A preview lists, for both children and then for each child, what will be added to or updated on each page, and the names that will be set. Nothing changes until you tap **Add these**.

**Version 2** (written by **Export My world details** and by **Edit all as text**) puts each child first, with everything for that child under their name:

```json
{
  "type": "read-together-my-world",
  "version": 2,
  "shared": {
    "school": [ {"word": "Ms. Example", "sentence": "Ms. Example is my principal.", "emoji": "🧑‍🏫"} ],
    "home": [], "family": [], "friends": [], "toys": [], "activities": [], "calendar": []
  },
  "children": {
    "Ari": {
      "names": {"teacher": "Ms. Sample", "musicTeacher": "", "mom": "Mama", "dad": ""},
      "school": [ {"word": "Ms. Sample", "sentence": "Ms. Sample is my teacher.", "note": "For the parent only"} ],
      "home": [], "family": [], "friends": [], "toys": [], "activities": [], "calendar": []
    },
    "Bo": {
      "names": {"teacher": "Ms. Other"},
      "school": [ {"word": "Ms. Other", "sentence": "Ms. Other is my teacher."} ]
    }
  }
}
```

- Items under `"shared"` are for both children. Items under a child's name are only for that child. A page can be left out.
- A child's name matches the name in the app whatever the capitals and extra spaces. A name that matches no single child is asked about in the preview (a child, or all children), and **Add these** waits until each one is chosen. Two children with the same name are written as `"Name (1)"` and `"Name (2)"`.
- `"names"` fills that child's boxes in **Parent area → My world photos → Names, times and birthday**: `teacher`, `musicTeacher`, `mom`, `dad` (up to 30 characters each), `birthday` (YYYY-MM-DD), `schoolStart` and `busTime` (like 8:00). An empty name leaves the box as it is.
- Each item has the fields in the table below, without `page` and `for` (where it sits says both). Export writes each item's `id`; an imported id that is not on this device yet is kept, so exporting again gives the same file.
- A small **Export as version 1** link writes the older format, for older copies of this app.

**Version 1** (one list, each item with a `"for"`) is still read as before:

```json
{
  "type": "read-together-my-world",
  "version": 1,
  "items": [
    {"page": "school", "word": "Ms. Example", "sentence": "Ms. Example is my teacher.", "emoji": "🧑‍🏫", "for": "all"},
    {"page": "activities", "word": "Sunny School", "for": "Child A", "note": "For the parent only"}
  ]
}
```

| Field | Rule |
| --- | --- |
| `id` | Optional. Written by export. An id already on this device updates that item; any other is ignored |
| `page` | Required: `school`, `home`, `food`, `family`, `friends`, `toys`, `activities` or `calendar` |
| `word` | Required, 1 to 40 characters |
| `sentence` | Optional, up to 140 characters. A new item without one gets "This is <word>." |
| `emoji` | Optional, up to 8 characters. Shown until you add a photo |
| `days` | Optional list of days, such as `["Mon", "Thu"]`, for the Today card |
| `time` | Optional, such as `"3:00"` |
| `for` | Optional: `"all"` (default) or a child's name as typed in the app (capitals do not matter). For a name that matches no single child, the preview asks you to choose |
| `note` | Optional, for the parent. Never shown to the child; up to 500 characters are kept |

- An entry whose `id` is already on this device updates that item, including its word, page and child. Without one, an item with the same page, word and child as one already added is not added twice: its sentence (and emoji or note, if given) is updated. When that child has no such item, an item with the same page and word made for a child who is not on this device, or one an earlier import made for both children, is given to the child the file names. A shared copy without a photo that an earlier import left next to it is removed, when the file has that word only for children. The preview says which.
- Items over the limit of 40 added items per page are listed in the preview and not added. Entries that break a rule above are skipped and listed.
- **Export My world details** downloads your added items in version 2, without photos, so you can edit the file and import it again. An item made for a child who has since been removed is left out. Importing a file never deletes items; to remove some, use **Delete** or **Edit all as text**.
