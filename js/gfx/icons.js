/* ---------- Item and ability icons, drawn as small SVGs. ---------- */
const IC = {
  target:
    '<circle cx="24" cy="24" r="13" fill="none" stroke="#ffd0c0" stroke-width="3"/><circle cx="24" cy="24" r="3" fill="#ffd0c0"/><path d="M24 4V12M24 36V44M4 24H12M36 24H44" stroke="#ffd0c0" stroke-width="3" stroke-linecap="round"/>',
  sword:
    '<path d="M13 35L33 11L38 10L37 15Z" fill="#eef2f6"/><path d="M10 29L19 38M12 36L7 41" stroke="#e2b04a" stroke-width="4" stroke-linecap="round"/>',
  charge:
    '<path d="M14 24H35M27 15L36 24L27 33" stroke="#f6ead0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 16H13M4 32H12" stroke="#f6ead0" stroke-width="3" stroke-linecap="round" opacity=".7"/>',
  drop: '<path d="M24 7C30 17 36 23 36 30A12 12 0 0 1 12 30C12 23 18 17 24 7Z" fill="#ff7a6a"/><path d="M18 30A6 6 0 0 0 24 36" stroke="#ffd6cc" stroke-width="3" fill="none"/>',
  shield:
    '<path d="M24 6L38 11V23C38 33 31 38 24 42C17 38 10 33 10 23V11Z" fill="#d6e2f2"/><path d="M24 11V37M15 21H33" stroke="#3a5f9a" stroke-width="4"/>',
  heart:
    '<path d="M24 40C12 31 7 25 7 18A8.5 8.5 0 0 1 24 14A8.5 8.5 0 0 1 41 18C41 25 36 31 24 40Z" fill="#ff9a9a"/><path d="M24 19V31M18 25H30" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  whirl:
    '<path d="M24 8A16 16 0 1 1 8 24" stroke="#ffe0c0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 16A8 8 0 1 1 16 24" stroke="#ffe0c0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M5 20L8 26L13 21Z" fill="#ffe0c0"/>',
  bulwark:
    '<path d="M24 5L40 11V23C40 34 32 40 24 44C16 40 8 34 8 23V11Z" fill="#bfd6f0"/><path d="M24 10L35 14V23C35 31 30 35 24 38Z" fill="#7fa6d0"/>',
  flame:
    '<path d="M24 5C28 13 37 18 37 29A13 13 0 0 1 11 29C11 22 15 18 18 13C19 20 22 22 24 22C22 16 22 10 24 5Z" fill="#ffb347"/><path d="M24 24C27 28 30 30 30 34A6 6 0 0 1 18 34C18 30 21 28 24 24Z" fill="#fff2b0"/>',
  snow: '<g stroke="#e6f8ff" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M24 6V42M8.5 15L39.5 33M8.5 33L39.5 15"/><path d="M19 9L24 13L29 9M19 39L24 35L29 39"/></g>',
  burst:
    '<path d="M24 4L28 17L41 13L32 24L42 34L28 31L24 44L20 31L6 34L16 24L7 13L20 17Z" fill="#ffcf5a"/><circle cx="24" cy="24" r="6" fill="#fff4c4"/>',
  nova: '<circle cx="24" cy="24" r="15" fill="none" stroke="#dff6ff" stroke-width="3"/><circle cx="24" cy="24" r="6" fill="#dff6ff"/><path d="M24 3V11M24 37V45M3 24H11M37 24H45" stroke="#dff6ff" stroke-width="3" stroke-linecap="round"/>',
  blink:
    '<circle cx="12" cy="24" r="5" fill="#c9b8ff" opacity=".5"/><circle cx="36" cy="24" r="7" fill="#e8deff"/><path d="M17 24H27" stroke="#c9b8ff" stroke-width="3" stroke-dasharray="3 3"/>',
  meteor:
    '<path d="M8 8L26 26" stroke="#ffcf5a" stroke-width="6" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="30" r="10" fill="#ff7a3a"/><circle cx="27" cy="27" r="4" fill="#ffe0a0"/>',
  arrow:
    '<path d="M10 38L35 13" stroke="#f3e6c8" stroke-width="3.5" stroke-linecap="round"/><path d="M39 9L27 12L36 21Z" fill="#f3e6c8"/><path d="M10 38L8 31M10 38L17 40M14 34L12 27M14 34L21 36" stroke="#e0533d" stroke-width="3" stroke-linecap="round"/>',
  cripple:
    '<path d="M8 36L34 14" stroke="#f3e6c8" stroke-width="3.5" stroke-linecap="round"/><path d="M38 10L26 13L35 22Z" fill="#f3e6c8"/><path d="M28 30A10 10 0 1 0 40 38" stroke="#9fe8ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  serpent:
    '<path d="M12 37C3 28 18 24 24 24C30 24 43 20 34 11" stroke="#b6f07a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="11" r="4.5" fill="#b6f07a"/>',
  volley:
    '<g stroke="#f3e6c8" stroke-width="3" stroke-linecap="round"><path d="M12 6V32M24 4V36M36 6V32"/></g><g fill="#f3e6c8"><path d="M7 30H17L12 39Z"/><path d="M19 34H29L24 43Z"/><path d="M31 30H41L36 39Z"/></g>',
  leap: '<path d="M36 36C30 10 18 10 12 22" stroke="#f1e6cc" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M6 18L12 26L17 18Z" fill="#f1e6cc"/>',
  rapid:
    '<path d="M6 16H30M6 24H36M6 32H30" stroke="#ffe27a" stroke-width="3.5" stroke-linecap="round"/><path d="M34 12L42 16L34 20M38 20L46 24L38 28M34 28L42 32L34 36" fill="#ffe27a"/>',
  sun: '<circle cx="24" cy="24" r="9" fill="#ffe08a"/><g stroke="#fff1c0" stroke-width="3" stroke-linecap="round"><path d="M24 4V10M24 38V44M4 24H10M38 24H44M10 10L14 14M34 34L38 38M10 38L14 34M34 14L38 10"/></g>',
  brand:
    '<path d="M24 5L34 24L24 43L14 24Z" fill="#ffe08a"/><path d="M24 14L29 24L24 34L19 24Z" fill="#fff6d8"/>',
  judge:
    '<rect x="11" y="8" width="26" height="13" rx="3" fill="#ffe08a"/><path d="M24 21V43" stroke="#c9a26b" stroke-width="5" stroke-linecap="round"/><path d="M15 12H33" stroke="#b08a2a" stroke-width="2"/>',
  bubble:
    '<circle cx="24" cy="24" r="17" fill="rgba(255,230,150,.3)" stroke="#ffe9a0" stroke-width="3"/><path d="M16 18A10 10 0 0 1 26 12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  renew:
    '<path d="M24 43V22" stroke="#b6f07a" stroke-width="4" stroke-linecap="round"/><path d="M24 24C14 24 9 16 9 7C19 7 24 14 24 24Z" fill="#b6f07a"/><path d="M24 29C33 29 39 23 39 14C30 14 24 19 24 29Z" fill="#8fdc5a"/>',
  hnova:
    '<circle cx="24" cy="24" r="7" fill="#fff0b0"/><circle cx="24" cy="24" r="15" fill="none" stroke="#ffe08a" stroke-width="3"/><circle cx="24" cy="24" r="21" fill="none" stroke="#ffe08a" stroke-width="2" opacity=".6"/>',
  guard:
    '<path d="M24 42C14 34 8 27 8 19A8 8 0 0 1 24 15A8 8 0 0 1 40 19C40 27 34 34 24 42Z" fill="#fff0b0"/><path d="M24 4V12M16 8L19 13M32 8L29 13" stroke="#fff0b0" stroke-width="3" stroke-linecap="round"/>',
  dagger:
    '<path d="M14 34L32 10L36 12L18 38Z" fill="#e6e9ef"/><path d="M10 31L18 40M13 38L8 43" stroke="#a07ae0" stroke-width="4" stroke-linecap="round"/>',
  step: '<path d="M10 24A14 14 0 1 0 24 10" stroke="#c9a6ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 24A6 6 0 1 0 24 18" stroke="#c9a6ff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 4L28 10L20 11Z" fill="#c9a6ff"/>',
  evisc:
    '<path d="M10 13L30 38M18 9L38 33M7 23L21 42" stroke="#ff9a8a" stroke-width="4" stroke-linecap="round"/>',
  star: '<path d="M24 6L28.5 19H42L31 27L35 41L24 32L13 41L17 27L6 19H19.5Z" fill="#ffe27a"/>',
  evade:
    '<path d="M8 16H26M4 24H30M8 32H26" stroke="#f1e6cc" stroke-width="4" stroke-linecap="round"/><path d="M30 12L42 24L30 36" stroke="#f1e6cc" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  fan: '<g stroke="#e6e9ef" stroke-width="3.5" stroke-linecap="round"><path d="M24 24L24 6M24 24L40 14M24 24L40 34M24 24L24 42M24 24L8 34M24 24L8 14"/></g><circle cx="24" cy="24" r="4" fill="#a07ae0"/>',
  vanish:
    '<circle cx="24" cy="24" r="16" fill="#5a4a7a" opacity=".5"/><circle cx="20" cy="20" r="9" fill="#c9b8ff" opacity=".6"/><circle cx="30" cy="30" r="5" fill="#e8deff" opacity=".7"/>',
  bolt: '<path d="M29 3L12 26H23L18 45L37 20H26Z" fill="#cdeeff"/>',
  chain:
    '<path d="M18 3L7 20H14L11 32L24 15H17Z" fill="#cdeeff"/><path d="M34 15L23 32H30L27 45L40 28H33Z" fill="#8fd0ff"/>',
  totem:
    '<rect x="17" y="12" width="14" height="32" rx="3" fill="#c9a26b"/><path d="M17 21H31M17 31H31" stroke="#6b4a2a" stroke-width="3"/><circle cx="24" cy="9" r="6" fill="#ff9a4a"/>',
  clap: '<circle cx="24" cy="31" r="6" fill="#cdeeff"/><path d="M10 31A14 14 0 0 1 38 31M4 31A20 20 0 0 1 44 31" stroke="#cdeeff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  tide: '<rect x="18" y="20" width="12" height="25" rx="3" fill="#c9a26b"/><path d="M24 3C28 9 31 12 31 16A7 7 0 0 1 17 16C17 12 20 9 24 3Z" fill="#7fd0ff"/>',
  grasp: '<path d="M10 42V26L14 16L18 26V14L22 24V10L26 24V14L30 26V18L34 28V42Z" fill="#c9a26b"/>',
  tempest:
    '<path d="M8 14C14 6 30 6 38 12C44 16 40 20 34 18" stroke="#cdeeff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M20 20L13 32H19L15 43L28 28H22L27 20Z" fill="#cdeeff"/>',
  potion:
    '<path d="M20 6H28V16C36 19 38 25 38 30A14 12 0 0 1 10 30C10 25 12 19 20 16Z" fill="#f1e6cc" opacity=".3"/><path d="M11 30A13 11 0 0 0 37 30Z" fill="#ff5a48"/><rect x="19" y="3" width="10" height="5" rx="1" fill="#c9a26b"/>',
  tonic:
    '<path d="M20 6H28V16C36 19 38 25 38 30A14 12 0 0 1 10 30C10 25 12 19 20 16Z" fill="#f1e6cc" opacity=".3"/><path d="M11 30A13 11 0 0 0 37 30Z" fill="#5aa0ff"/><rect x="19" y="3" width="10" height="5" rx="1" fill="#c9a26b"/>',
  flask:
    '<path d="M20 6H28V16C36 19 38 25 38 30A14 12 0 0 1 10 30C10 25 12 19 20 16Z" fill="#f1e6cc" opacity=".3"/><path d="M11 30A13 11 0 0 0 37 30Z" fill="currentColor"/><rect x="19" y="3" width="10" height="5" rx="1" fill="#c9a26b"/>',
  whet: '<path d="M8 30L30 12L40 20L18 38Z" fill="currentColor"/><path d="M12 30L30 16" stroke="#fff" stroke-width="2" opacity=".5"/>',
  plate:
    '<rect x="9" y="10" width="30" height="28" rx="4" fill="currentColor"/><circle cx="14" cy="15" r="2" fill="#555"/><circle cx="34" cy="15" r="2" fill="#555"/><circle cx="14" cy="33" r="2" fill="#555"/><circle cx="34" cy="33" r="2" fill="#555"/>',
  food: '<path d="M6 24H42A18 14 0 0 1 6 24Z" fill="#c9a26b"/><ellipse cx="24" cy="24" rx="17" ry="5" fill="currentColor"/><path d="M18 14C16 10 20 8 18 4M26 14C24 10 28 8 26 4" stroke="#e8e8e8" stroke-width="2" fill="none" opacity=".6"/>',
  feather:
    '<path d="M36 6C22 8 12 22 12 38L16 40C18 28 26 16 36 6Z" fill="currentColor"/><path d="M12 42L28 18" stroke="#6a3a1a" stroke-width="2"/>',
  herb: '<path d="M24 44V22" stroke="#4f8a3a" stroke-width="3"/><path d="M24 30C14 30 10 24 10 18C18 18 24 22 24 30Z" fill="#4f8a3a"/><circle cx="24" cy="14" r="7" fill="currentColor"/><circle cx="24" cy="14" r="2.5" fill="#fff8d0"/>',
  ore: '<path d="M6 36L12 18L26 10L40 18L42 34L28 42Z" fill="#6d6a74"/><circle cx="18" cy="24" r="4" fill="currentColor"/><circle cx="30" cy="20" r="3" fill="currentColor"/><circle cx="28" cy="32" r="4.5" fill="currentColor"/>',
  fish: '<path d="M6 24C14 12 30 12 36 24C30 36 14 36 6 24Z" fill="currentColor"/><path d="M36 24L44 16V32Z" fill="currentColor"/><circle cx="14" cy="22" r="2" fill="#222"/>',
  quest:
    '<path d="M12 8H36V40H12Z" fill="#e8dcc0"/><path d="M17 16H31M17 23H31M17 30H26" stroke="#8a6a3a" stroke-width="2.5"/>',
  wpn: '<path d="M12 36L33 11L38 10L37 15Z" fill="currentColor"/><path d="M9 29L19 39M11 37L6 42" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".75"/>',
  head: '<path d="M9 31C9 16 16 9 24 9C32 9 39 16 39 31Z" fill="currentColor"/><rect x="9" y="31" width="30" height="6" rx="2" fill="currentColor" opacity=".65"/>',
  chest:
    '<path d="M16 8L9 12L5 23L12 25L14 41H34L36 25L43 23L39 12L32 8C29 13 19 13 16 8Z" fill="currentColor"/>',
  hands:
    '<path d="M14 42V20C14 18 18 18 18 20V12C18 10 22 10 22 12V10C22 8 26 8 26 10V12C26 10 30 10 30 12V22L34 18C36 16 38 18 37 20L30 34V42Z" fill="currentColor"/>',
  legs: '<path d="M13 8H35L37 41H27L24 20L21 41H11Z" fill="currentColor"/>',
  feet: '<path d="M14 8H26V28L40 32C42 33 42 40 40 40H10V30Z" fill="currentColor"/>',
  ring: '<circle cx="24" cy="28" r="12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M18 14L24 6L30 14L24 18Z" fill="currentColor"/>',
  trinket:
    '<path d="M24 8L37 19L24 41L11 19Z" fill="currentColor"/><path d="M11 19H37M18 19L24 41L30 19" stroke="#000" opacity=".3" stroke-width="2" fill="none"/>',
  junk: '<path d="M13 33L30 13L36 17L19 37Z" fill="currentColor"/><circle cx="14" cy="36" r="5" fill="currentColor"/><circle cx="34" cy="13" r="5" fill="currentColor"/>',
};
const svg = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${IC[k] || ''}</svg>`;
const itIc = it =>
  it.slot ? (it.slot === 'weapon' ? 'wpn' : it.slot) : ITEMS[it.n] ? ITEMS[it.n].ic : 'junk';
