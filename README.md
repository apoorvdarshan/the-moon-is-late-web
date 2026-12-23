<p align="center">
  <a href="https://the-moon-is-late.apoorvdarshan.com"><img src="art/share.jpg" alt="Title screen of The Moon Is Late: a girl on a teal scooter, roped to a sleeping moon in a rice field at sunset" width="100%"></a>
</p>

# The Moon Is Late

The moon fell asleep in a rice field, and the night sky is waiting. Tie it to your scooter and tow it home.

**[Play it in your browser](https://the-moon-is-late.apoorvdarshan.com)**, on a phone or a computer, or **[on Rive Realm](https://rive.app/realm/posts/the-moon-is-late-uplfz6)**. It's free, takes about three minutes and is best with sound on.

## One button

| Do this | What happens |
| --- | --- |
| **Hold** (finger, mouse, space bar, Enter, up or right arrow, controller) | You ride faster and the moon floats up |
| **Let go** | You slow down and the moon sinks |

Catch the sleepy stars, pick up four friends, and don't bump the moon on the rooftops, or it wakes up too early.

<p>
  <img src="art/field.webp" alt="Towing the moon through the rice fields past a heron" width="49%">
  <img src="art/village.webp" alt="The moon behind a washing line in the village" width="49%">
</p>

## What's in this repo

The page that hosts the game, and the finished game file. The game's source isn't public.

```sh
git clone https://github.com/apoorvdarshan/the-moon-is-late-web
cd the-moon-is-late-web
python3 -m http.server 8000   # then open http://localhost:8000
```

- `play/the-moon-is-late.riv` is the whole game: drawings, animation, sound and scripts in one [Rive](https://rive.app) file.
- `play/player.js` loads it, and pauses the ride and the music when you scroll away or switch tabs.
- `play/rive.js` and the `.wasm` files are Rive's web player, version 2.61.0.

## Credits

Directed by [Apoorv Darshan](https://apoorvdarshan.com). Built with Claude and the Rive CLI. Based on the [Compilm](https://compilm.com) short film [The Moon Is Late](https://compilm.com/films/moon/).

The page's code is MIT. The game and its art are all rights reserved. See [LICENSE](LICENSE).
