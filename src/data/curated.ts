import type { Family } from "../lib/types";
import ayu from "./themes/ayu";
import catppuccin from "./themes/catppuccin";
import {
  bluloco,
  cobalt2,
  helixDefault,
  horizon,
  modus,
  moonfly,
  moonlight,
  nightfly,
  oxocarbon,
  panda,
  poimandres,
  shadesOfPurple,
  sonokai,
  synthwave,
  tomorrow,
  vesper,
  zenburn,
} from "./themes/community";
import dracula from "./themes/dracula";
import draculaPro from "./themes/dracula-pro";
import { jetbrainsDefaults, mariana, vscodeDefaults, xcodeDefaults } from "./themes/editor-defaults";
import everforest from "./themes/everforest";
import github from "./themes/github";
import gruvbox from "./themes/gruvbox";
import kanagawa from "./themes/kanagawa";
import material from "./themes/material";
import monokaiPro from "./themes/monokai-pro";
import nightOwl from "./themes/night-owl";
import nightfox from "./themes/nightfox";
import nord from "./themes/nord";
import one from "./themes/one";
import rosePine from "./themes/rose-pine";
import solarized from "./themes/solarized";
import tokyoNight from "./themes/tokyo-night";

/** Hand-written families, with exact palettes and install details. */
export const curated: Family[] = [
  catppuccin, tokyoNight, rosePine, gruvbox, kanagawa, nightfox, github, ayu, dracula, draculaPro, nord, one, solarized,
  everforest, nightOwl, monokaiPro, material, jetbrainsDefaults, vscodeDefaults, xcodeDefaults, mariana, synthwave,
  shadesOfPurple, cobalt2, oxocarbon, poimandres, vesper, horizon, zenburn, tomorrow, sonokai, nightfly, moonfly,
  moonlight, bluloco, panda, helixDefault, modus,
];

