#!/usr/bin/env node
// Entry point for `npx storyboard-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/storyboard-md/scripts/storyboard-md.mjs';

main();
