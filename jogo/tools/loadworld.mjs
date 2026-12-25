import fs from 'node:fs'; import zlib from 'node:zlib'; import { decodeWorld } from '../js/worldbin.js'; import { World } from '../js/worlddef.js';
export const load = () => new World(decodeWorld(new Uint8Array(zlib.gunzipSync(fs.readFileSync(new URL('../assets/world.bin', import.meta.url))))));
