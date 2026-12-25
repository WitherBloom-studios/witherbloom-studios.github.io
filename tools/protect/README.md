# Protected game builds

The game folders on this site are built files. Do not edit them by hand. Edit the private source repo, then rebuild:

    git clone the source repos side by side in one folder
    npm install esbuild typescript
    node tools/protect/build.js <that folder> [game ...]

`games.json` lists each game, its source repo, and the web addresses the games may run on.
