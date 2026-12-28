/* Fruit avatars – the same artwork as Fruitful Deeds (art.js) */
window.FRUITART = (() => {
  const F = [
    ["apple", "Red apple", "#e5262f", "#ff8a80", "#8e0b14", "apple"],
    ["gapple", "Green apple", "#7cc63a", "#d4f59a", "#3b7a12", "apple"],
    ["yapple", "Golden apple", "#f5c518", "#fff3a0", "#b5860b", "apple"],
    ["pear", "Pear", "#b5d334", "#eef9a8", "#6f8a12", "pear"],
    ["quince", "Quince", "#f0d43a", "#fff6b8", "#a8901a", "pear"],
    ["orange", "Orange", "#ff8c1a", "#ffd08a", "#c25400", "citrus"],
    ["clem", "Clementine", "#ff7a00", "#ffc078", "#b84a00", "citrus"],
    ["blood", "Blood orange", "#e0452a", "#ff9a7a", "#8c1d0e", "citrus"],
    ["grapefruit", "Grapefruit", "#ffa64d", "#ffe0b0", "#d26a2a", "citrus"],
    ["lemon", "Lemon", "#ffe234", "#fffbb0", "#c9a800", "lemon"],
    ["lime", "Lime", "#5cc23a", "#c6f59a", "#2c7a12", "lemon"],
    ["kumquat", "Kumquat", "#ff9f1c", "#ffd590", "#c46a00", "kumquat"],
    ["banana", "Banana", "#ffd93b", "#fff6a6", "#c9a10a", "banana"],
    ["cherry", "Cherries", "#d10f2f", "#ff7088", "#6d0012", "cherry"],
    ["peach", "Peach", "#ffa07a", "#ffe0cc", "#e0604a", "peach"],
    ["apricot", "Apricot", "#ffb347", "#ffe2b0", "#d27a1a", "peach"],
    ["nectarine", "Nectarine", "#e8473b", "#ffb08a", "#9e1f16", "peach"],
    ["plum", "Plum", "#7b2d8e", "#c890d8", "#3d0a4a", "plum"],
    ["strawberry", "Strawberry", "#ef2335", "#ff8a8a", "#9a0a18", "strawberry"],
    ["raspberry", "Raspberry", "#e0245e", "#ff8ab0", "#8a0a32", "drupe"],
    ["blackberry", "Blackberry", "#3a1f5c", "#8a6ab8", "#160a26", "drupe"],
    ["mulberry", "Mulberry", "#6a1a4a", "#b86a98", "#2e0620", "drupe"],
    ["blueberry", "Blueberries", "#3f5bd8", "#9fb2ff", "#1a2a7a", "blueberry"],
    ["cranberry", "Cranberries", "#c3102e", "#ff6a7e", "#6a0014", "smallberry"],
    ["gooseberry", "Gooseberries", "#a8d84a", "#e6ffb0", "#5c8a1a", "smallberry"],
    ["grape", "Purple grapes", "#6b3fa0", "#b48ae0", "#331860", "grapes"],
    ["ggrape", "Green grapes", "#9ad448", "#e0ffa8", "#4e8a1a", "grapes"],
    ["pineapple", "Pineapple", "#f2b82a", "#ffe58a", "#a8700a", "pineapple"],
    ["mango", "Mango", "#ffb31a", "#ffe066", "#e0442a", "mango"],
    ["coconut", "Coconut", "#7a4a26", "#b07a4a", "#3e220c", "coconut"],
    ["kiwi", "Kiwi", "#7bbf2a", "#d6f28a", "#4e3a1e", "kiwi"],
    ["watermelon", "Watermelon", "#ff4058", "#ff9aa6", "#2e8b2e", "watermelon"],
    ["cantaloupe", "Cantaloupe", "#e8b86a", "#ffe2a8", "#a8783a", "melon"],
    ["honeydew", "Honeydew", "#c8e89a", "#f2ffd8", "#7aa84a", "melon"],
    ["pomegranate", "Pomegranate", "#c8172f", "#ff7a7a", "#6a0815", "pomegranate"],
    ["fig", "Fig", "#6a2e6a", "#b07ab0", "#2e0a2e", "fig"],
    ["papaya", "Papaya", "#ff9a3a", "#ffd58a", "#6aa82a", "papaya"],
    ["passion", "Passion fruit", "#5a2a6a", "#a07ab8", "#24082e", "passion"],
    ["dragon", "Dragon fruit", "#ff3fa4", "#ffa6d6", "#a8105e", "dragon"],
    ["lychee", "Lychee", "#e8475a", "#ffb0b8", "#9a1a2a", "lychee"],
    ["starfruit", "Starfruit", "#ffd400", "#fff59a", "#b89a00", "star"],
    ["persimmon", "Persimmon", "#ff7a1a", "#ffc08a", "#c24a00", "persimmon"],
    ["mangosteen", "Mangosteen", "#5e1a4a", "#a86a90", "#2a0620", "mangosteen"],
    ["date", "Date", "#8a4a1e", "#c88a5a", "#4a220a", "date"],
    ["guava", "Guava", "#9ccc4a", "#e2f8a8", "#5a8a1e", "guava"],
    ["durian", "Durian", "#a8b838", "#e6f08e", "#5e6a14", "durian"],
    ["rambutan", "Rambutan", "#e0283a", "#ff8f8f", "#8a0a18", "rambutan"],
    ["jackfruit", "Jackfruit", "#a3b53a", "#e2ee96", "#56661a", "jackfruit"],
    ["kiwano", "Horned melon", "#ff9a1a", "#ffd47e", "#c25a00", "kiwano"],
    ["redcurrant", "Redcurrants", "#e0122e", "#ff7c8c", "#7a0012", "currant"],
    ["custard", "Custard apple", "#8ccf4a", "#dcf6a6", "#3e7a1a", "custard"],
    ["pomelo", "Pomelo", "#d6e668", "#f8fcc8", "#8aa21c", "citrus"]
  ];
  const FRUITS = F.map(f => ({ k: f[0], n: f[1], c: f[2], l: f[3], d: f[4], t: f[5] }));
  const BY = Object.fromEntries(FRUITS.map(f => [f.k, f]));
  let uid = 0;
  const leaf = (x, y, r = 0, s = 1, col = "#3aa335") =>
    `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 C6 -10 20 -12 26 -6 C20 2 8 4 0 0Z" fill="${col}"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M2 -1 L22 -6" stroke="#22781f" stroke-width="1" fill="none"/>`;
  const stem = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + 3} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="#6b4423" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const shine = (cx, cy, rx = 8, ry = 5, r = -30) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})" fill="#fff" opacity=".55"/>`;

  function body(f, g) {
    const G = `url(#${g})`;
    switch (f.t) {
      case "apple": return `<path d="M50 30 C35 18 12 26 14 52 C16 78 34 94 50 88 C66 94 84 78 86 52 C88 26 65 18 50 30Z" fill="${G}"/>${stem(50, 32, 54, 14)}${leaf(54, 20, -20, 1)}${shine(32, 42)}`;
      case "pear": return `<path d="M50 20 C42 20 40 32 40 40 C40 48 22 56 22 72 C22 88 36 95 50 95 C64 95 78 88 78 72 C78 56 60 48 60 40 C60 32 58 20 50 20Z" fill="${G}"/>${stem(50, 22, 52, 8)}${leaf(52, 14, -30, .8)}${shine(36, 66, 6, 9, 20)}${f.k === "quince" ? `<circle cx="60" cy="80" r="2" fill="${f.d}" opacity=".4"/><circle cx="40" cy="74" r="1.6" fill="${f.d}" opacity=".4"/>` : ""}`;
      case "citrus": {
        let dots = ""; for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 10 + (i * 7) % 24; dots += `<circle cx="${50 + Math.cos(a) * r}" cy="${56 + Math.sin(a) * r}" r="1.1" fill="${f.d}" opacity=".35"/>`; }
        const R = f.k === "grapefruit" || f.k === "pomelo" ? 40 : f.k === "clem" ? 33 : 37;
        return `<circle cx="50" cy="56" r="${R}" fill="${G}"/>${dots}<circle cx="50" cy="${56 - R + 3}" r="2.5" fill="#6b8a1e"/>${leaf(51, 56 - R + 2, -25, f.k === "clem" ? 1 : .8)}${shine(36, 42, 9, 6)}`;
      }
      case "lemon": return `<path d="M10 56 C10 52 14 50 18 48 C24 32 38 24 50 24 C62 24 76 32 82 48 C86 50 90 52 90 56 C90 60 86 62 82 64 C76 80 62 88 50 88 C38 88 24 80 18 64 C14 62 10 60 10 56Z" fill="${G}"/>${leaf(52, 26, -40, .8)}${shine(36, 42, 10, 5, -20)}`;
      case "kumquat": return `<ellipse cx="50" cy="58" rx="26" ry="34" fill="${G}"/>${leaf(50, 26, -30, .9)}${leaf(50, 26, 200, .8)}${shine(40, 44, 5, 8, 10)}`;
      case "banana": return `<path d="M18 30 C14 60 34 88 66 88 C80 88 90 82 92 76 C80 80 64 78 52 68 C38 56 30 40 30 24 C26 22 20 24 18 30Z" fill="${G}"/><path d="M30 24 L28 14 L34 14 L34 24Z" fill="#6b4423"/><path d="M92 76 l4 2 -2 4 -5 -3Z" fill="#4a3018"/><path d="M26 40 C30 62 46 78 70 84" stroke="${f.d}" stroke-width="1.5" fill="none" opacity=".5"/>`;
      case "cherry": return `<path d="M36 64 C40 40 48 24 56 12 M64 60 C62 40 60 26 56 12" stroke="#4e7a1e" stroke-width="3" fill="none" stroke-linecap="round"/>${leaf(56, 13, -10, 1)}<circle cx="34" cy="72" r="18" fill="${G}"/><circle cx="66" cy="68" r="18" fill="${G}"/>${shine(27, 65, 5, 3)}${shine(59, 61, 5, 3)}`;
      case "peach": return `<circle cx="50" cy="56" r="37" fill="${G}"/><path d="M50 22 C38 40 40 70 50 92" stroke="${f.d}" stroke-width="2.5" fill="none" opacity=".45"/>${stem(50, 22, 52, 12)}${leaf(52, 16, -30, 1)}${shine(34, 44, 8, 6)}`;
      case "plum": return `<ellipse cx="50" cy="56" rx="34" ry="38" fill="${G}"/><path d="M50 20 C42 40 44 72 50 92" stroke="${f.d}" stroke-width="2" fill="none" opacity=".5"/>${stem(50, 20, 50, 10)}${shine(36, 42, 7, 10, 10)}`;
      case "strawberry": {
        let s = ""; for (let y = 38; y < 84; y += 9) for (let x = 26 + ((y / 9) % 2) * 5; x < 76; x += 10) { const w = 30 - Math.abs(50 - x) * .9 - (y - 38) * .3; if (w > 6) s += `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2.3" fill="#ffe680"/>`; }
        return `<path d="M50 94 C28 82 12 58 16 40 C20 26 38 26 50 30 C62 26 80 26 84 40 C88 58 72 82 50 94Z" fill="${G}"/>${s}<path d="M50 34 L36 22 L46 28 L42 14 L50 26 L58 14 L54 28 L64 22Z M30 30 L50 34 L70 30 L56 36 L44 36Z" fill="#2f9e3a"/>${shine(30, 46, 5, 8, 20)}`;
      }
      case "drupe": {
        let s = ""; const rows = [[50, 30, 2], [50, 40, 4], [50, 50, 5], [50, 60, 5], [50, 70, 4], [50, 80, 3], [50, 89, 2]];
        rows.forEach(([cx, y, n]) => { for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 11; s += `<circle cx="${x}" cy="${y}" r="7" fill="${G}"/><circle cx="${x - 2}" cy="${y - 2.5}" r="1.8" fill="#fff" opacity=".5"/>`; } });
        return s + (f.k === "raspberry" ? `<path d="M50 26 L38 16 L46 20 L50 10 L54 20 L62 16Z" fill="#3a9a3a"/>` : `<path d="M50 24 L50 10" stroke="#4e7a1e" stroke-width="3"/>${leaf(50, 14, -20, .8)}`);
      }
      case "blueberry": {
        const b = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/><path d="M${x - 4} ${y - r + 5} l4 -3 l4 3 l-2 3 h-4z" fill="${f.d}"/>${shine(x - r / 2.5, y - r / 3, r / 5, r / 8)}`;
        return b(34, 66, 20) + b(66, 64, 20) + b(50, 38, 19);
      }
      case "smallberry": {
        const b = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${G}"/>${f.k === "gooseberry" ? `<path d="M${x} ${y - r} C${x - 8} ${y} ${x - 8} ${y} ${x} ${y + r} M${x} ${y - r} C${x + 8} ${y} ${x + 8} ${y} ${x} ${y + r}" stroke="${f.d}" stroke-width="1" fill="none" opacity=".5"/>` : ""}${shine(x - r / 2.5, y - r / 3, r / 4, r / 7)}`;
        return b(32, 64, 19) + b(68, 62, 19) + b(50, 36, 18) + leaf(50, 18, -20, .9);
      }
      case "grapes": {
        let s = stem(50, 20, 52, 6) + leaf(52, 10, -20, 1.1); const rows = [4, 3, 3, 2, 1];
        rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const x = 50 + (i - (n - 1) / 2) * 17, y = 30 + r * 15; s += `<circle cx="${x}" cy="${y}" r="10" fill="${G}"/>${shine(x - 3, y - 3, 3, 2)}`; } });
        return s;
      }
      case "pineapple": {
        let h = ""; for (let i = -3; i <= 3; i++) h += `<path d="M${50 + i * 10 - 20} 36 L${50 + i * 10 + 20} 96" stroke="${f.d}" stroke-width="1.5" opacity=".6"/><path d="M${50 + i * 10 + 20} 36 L${50 + i * 10 - 20} 96" stroke="${f.d}" stroke-width="1.5" opacity=".6"/>`;
        return `<defs><clipPath id="${g}c"><ellipse cx="50" cy="66" rx="26" ry="30"/></clipPath></defs><path d="M50 40 L34 6 L46 30 L50 2 L54 30 L66 6Z M50 40 L24 16 L44 34Z M50 40 L76 16 L56 34Z" fill="#2f9e3a"/><ellipse cx="50" cy="66" rx="26" ry="30" fill="${G}"/><g clip-path="url(#${g}c)">${h}</g>`;
      }
      case "mango": return `<path d="M30 30 C50 10 88 26 86 56 C84 84 54 96 34 84 C14 72 14 44 30 30Z" fill="${G}"/>${stem(34, 30, 30, 18)}${leaf(31, 22, 190, 1)}${shine(60, 40, 8, 5, 30)}`;
      case "coconut": return `<circle cx="50" cy="56" r="38" fill="${G}"/><circle cx="50" cy="56" r="28" fill="#fbf6ea"/><circle cx="50" cy="56" r="22" fill="#fffdf6"/>${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return `<path d="M${50 + Math.cos(a) * 33} ${56 + Math.sin(a) * 33} l${Math.cos(a + .6) * 5} ${Math.sin(a + .6) * 5}" stroke="#3e220c" stroke-width="1.5"/>`; }).join("")}`;
      case "kiwi": {
        let seeds = ""; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; seeds += `<ellipse cx="${58 + Math.cos(a) * 15}" cy="${58 + Math.sin(a) * 15}" rx="1.4" ry="2.6" transform="rotate(${i * 180 / 7 + 90} ${58 + Math.cos(a) * 15} ${58 + Math.sin(a) * 15})" fill="#1a1a10"/>`; }
        return `<ellipse cx="40" cy="50" rx="32" ry="30" fill="#8a6a3a"/><ellipse cx="40" cy="50" rx="32" ry="30" fill="none" stroke="#5a4020" stroke-dasharray="2 3"/><circle cx="58" cy="58" r="32" fill="#8a6a3a"/><circle cx="58" cy="58" r="28" fill="${G}"/><circle cx="58" cy="58" r="9" fill="#f6ffd0"/>${seeds}`;
      }
      case "watermelon": {
        let s = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (.12 + i * .095), r = 20 + (i % 2) * 9; s += `<ellipse cx="${50 + Math.cos(a) * r}" cy="${34 + Math.sin(a) * r}" rx="1.8" ry="3" fill="#1a1a1a" transform="rotate(${a * 57} ${50 + Math.cos(a) * r} ${34 + Math.sin(a) * r})"/>`; }
        return `<path d="M6 34 A44 44 0 0 0 94 34Z" fill="#2e8b2e"/><path d="M11 34 A39 39 0 0 0 89 34Z" fill="#cff0a0"/><path d="M15 34 A35 35 0 0 0 85 34Z" fill="${G}"/>${s}`;
      }
      case "melon": {
        let n = ""; if (f.k === "cantaloupe") for (let i = 0; i < 8; i++) n += `<path d="M${18 + i * 9} 30 Q${30 + i * 6} 56 ${16 + i * 10} 86" stroke="#f4e2c0" stroke-width="1.2" fill="none" opacity=".8"/>`;
        return `<ellipse cx="50" cy="58" rx="40" ry="34" fill="${G}"/>${n}${stem(50, 25, 52, 16)}${shine(32, 44, 9, 6)}`;
      }
      case "pomegranate": return `<path d="M42 22 L40 12 L46 18 L50 8 L54 18 L60 12 L58 22Z" fill="${f.d}"/><circle cx="50" cy="58" r="36" fill="${G}"/>${shine(34, 46, 8, 6)}`;
      case "fig": return `<path d="M50 14 C56 14 56 26 60 32 C80 44 86 62 80 76 C74 92 26 92 20 76 C14 62 20 44 40 32 C44 26 44 14 50 14Z" fill="${G}"/>${stem(50, 16, 50, 6)}${shine(36, 56, 5, 9, 15)}`;
      case "papaya": return `<ellipse cx="50" cy="56" rx="26" ry="40" transform="rotate(20 50 56)" fill="${G}"/><path d="M60 18 l4 -8" stroke="#6b4423" stroke-width="4"/>${shine(42, 40, 5, 10, 20)}`;
      case "passion": {
        let s = ""; for (let i = 0; i < 14; i++) s += `<circle cx="${30 + (i * 37) % 42}" cy="${32 + (i * 23) % 46}" r="1.3" fill="#fff" opacity=".4"/>`;
        return `<circle cx="50" cy="56" r="36" fill="${G}"/>${s}${stem(50, 21, 54, 10)}${shine(36, 44, 8, 5)}`;
      }
      case "dragon": {
        let sc = ""; [[28, 50, -40], [72, 46, 40], [36, 78, -60], [66, 80, 60], [50, 30, 0], [24, 70, -80], [78, 66, 80]].forEach(([x, y, r]) => sc += `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 C-4 -6 -2 -14 0 -18 C2 -14 4 -6 0 0Z" fill="#7ad04a"/>`);
        return `<ellipse cx="50" cy="58" rx="32" ry="38" fill="${G}"/>${sc}${shine(38, 44, 6, 9, 10)}`;
      }
      case "lychee": {
        let b = ""; for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = 4 + Math.sqrt(i) * 5.8; b += `<circle cx="${50 + Math.cos(a) * r}" cy="${58 + Math.sin(a) * r}" r="2.4" fill="${f.d}" opacity=".35"/>`; }
        return `<circle cx="50" cy="58" r="35" fill="${G}"/>${b}${stem(50, 24, 50, 12)}${shine(36, 46, 6, 4)}`;
      }
      case "star": {
        let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 42; p += `${i ? "L" : "M"}${50 + Math.cos(a) * r} ${56 + Math.sin(a) * r}`; }
        let l = ""; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; l += `<path d="M50 56 L${50 + Math.cos(a) * 36} ${56 + Math.sin(a) * 36}" stroke="${f.d}" stroke-width="1.5" opacity=".4"/>`; }
        return `<path d="${p}Z" fill="${G}" stroke="${f.d}" stroke-width="1.5" stroke-linejoin="round"/>${l}`;
      }
      case "persimmon": return `<ellipse cx="50" cy="60" rx="38" ry="32" fill="${G}"/><path d="M50 30 L32 24 L42 34 L30 40 L46 38 L50 44 L54 38 L70 40 L58 34 L68 24Z" fill="#4a8a2a"/>${stem(50, 30, 50, 20)}${shine(34, 50, 8, 5)}`;
      case "mangosteen": return `<circle cx="50" cy="60" r="34" fill="${G}"/><path d="M50 30 C40 22 30 26 30 32 C38 34 44 32 50 34 C56 32 62 34 70 32 C70 26 60 22 50 30Z" fill="#5a8a2a"/>${stem(50, 28, 50, 14)}${shine(36, 48, 7, 5)}`;
      case "date": return `<ellipse cx="50" cy="56" rx="22" ry="38" fill="${G}"/><path d="M42 24 C38 44 40 70 46 88" stroke="${f.d}" stroke-width="1.5" fill="none" opacity=".5"/><path d="M50 18 l0 -6" stroke="#c8a060" stroke-width="5"/>${shine(42, 40, 4, 10, 5)}`;
      case "guava": return `<path d="M50 20 C70 20 88 40 86 62 C84 82 66 94 50 94 C34 94 16 82 14 62 C12 40 30 20 50 20Z" fill="${G}"/><circle cx="50" cy="93" r="3" fill="${f.d}"/>${stem(50, 22, 50, 12)}${leaf(50, 16, -30, .9)}${shine(32, 44, 8, 5)}`;
      case "durian": {
        let sp = ""; for (let i = 0; i < 22; i++) { const a = i * Math.PI * 2 / 22, x = 50 + Math.cos(a) * 34, y = 58 + Math.sin(a) * 31, x2 = 50 + Math.cos(a) * 43, y2 = 58 + Math.sin(a) * 39, n = .13; sp += `<path d="M${(50 + Math.cos(a - n) * 33).toFixed(1)} ${(58 + Math.sin(a - n) * 30).toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${(50 + Math.cos(a + n) * 33).toFixed(1)} ${(58 + Math.sin(a + n) * 30).toFixed(1)}Z" fill="#6b5a1a"/>`; }
        let tri = ""; for (let i = 0; i < 16; i++) { const x = 30 + (i * 37) % 42, y = 40 + (i * 23) % 36; tri += `<path d="M${x} ${y} l3 -5 l3 5z" fill="${f.d}" opacity=".55"/>`; }
        return `${sp}<ellipse cx="50" cy="58" rx="35" ry="32" fill="${G}"/>${tri}<path d="M50 27 l0 -10" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>${shine(34, 46, 8, 5)}`;
      }
      case "rambutan": {
        let h = ""; for (let i = 0; i < 40; i++) { const a = i * Math.PI * 2 / 40, x1 = 50 + Math.cos(a) * 31, y1 = 58 + Math.sin(a) * 31, x2 = 50 + Math.cos(a + .18) * 41, y2 = 58 + Math.sin(a + .18) * 41; h += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(50 + Math.cos(a + .05) * 38).toFixed(1)} ${(58 + Math.sin(a + .05) * 38).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${i % 2 ? "#e0283a" : "#c81a2c"}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.5" fill="#7cc63a"/>`; }
        let d = ""; for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 4 + Math.sqrt(i) * 5; d += `<path d="M${(50 + Math.cos(a) * r).toFixed(1)} ${(58 + Math.sin(a) * r).toFixed(1)} l2 -3" stroke="${f.d}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`; }
        return `${h}<circle cx="50" cy="58" r="32" fill="${G}"/>${d}${shine(38, 46, 7, 4)}`;
      }
      case "jackfruit": {
        let b = ""; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 3 + Math.sqrt(i) * 5.2, x = 50 + Math.cos(a) * r * 1.15, y = 58 + Math.sin(a) * r * .9; if (Math.abs(x - 50) / 38 + Math.abs(y - 58) / 31 > 1.25) continue; b += `<path d="M${(x - 2.6).toFixed(1)} ${(y + 1.6).toFixed(1)} l2.6 -4.4 l2.6 4.4z" fill="${f.d}" opacity=".8"/>`; }
        return `<ellipse cx="50" cy="58" rx="40" ry="33" fill="${G}"/>${b}<path d="M50 26 l0 -12" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>${shine(32, 44, 9, 5)}`;
      }
      case "kiwano": {
        let sp = ""; for (let i = 0; i < 26; i++) { const a = i * Math.PI * 2 / 26, n = .1; sp += `<path d="M${(50 + Math.cos(a - n) * 33).toFixed(1)} ${(58 + Math.sin(a - n) * 29).toFixed(1)} L${(50 + Math.cos(a) * 43).toFixed(1)} ${(58 + Math.sin(a) * 38).toFixed(1)} L${(50 + Math.cos(a + n) * 33).toFixed(1)} ${(58 + Math.sin(a + n) * 29).toFixed(1)}Z" fill="${f.c}"/>`; }
        let bump = ""; for (let i = 0; i < 18; i++) { const x = 28 + (i * 37) % 44, y = 42 + (i * 23) % 32; bump += `<path d="M${x} ${y} l3 -6 l3 6z" fill="#6aa82a" opacity=".85"/>`; }
        return `${sp}<ellipse cx="50" cy="58" rx="36" ry="31" fill="${G}"/>${bump}${shine(34, 46, 8, 5)}`;
      }
      case "currant": {
        let s = `<path d="M50 10 C46 24 40 34 32 44 M50 10 C52 26 58 36 68 46 M50 22 C50 36 50 46 50 56" stroke="#5a7a1e" stroke-width="2.4" fill="none" stroke-linecap="round"/>` + leaf(50, 12, -20, 1);
        [[30, 52], [44, 50], [62, 52], [74, 60], [24, 66], [38, 66], [54, 66], [68, 74], [32, 80], [48, 82], [62, 88], [40, 94]].forEach(([x, y]) => s += `<circle cx="${x}" cy="${y - 4}" r="9.5" fill="${G}"/>${shine(x - 3, y - 7, 3, 2)}`);
        return s;
      }
      case "custard": {
        let sc = ""; for (let r = 0; r < 6; r++) { const n = [4, 6, 7, 7, 6, 4][r], w = 11; for (let i = 0; i < n; i++) { const x = 50 + (i - (n - 1) / 2) * w, y = 34 + r * 10.5; sc += `<path d="M${x - 5.5} ${y + 5} Q${x - 5.5} ${y - 5} ${x} ${y - 6} Q${x + 5.5} ${y - 5} ${x + 5.5} ${y + 5}" stroke="${f.d}" stroke-width="1.6" fill="none" opacity=".75"/>`; } }
        return `<path d="M50 26 C68 24 86 38 86 58 C86 80 66 94 50 94 C34 94 14 80 14 58 C14 38 32 24 50 26Z" fill="${G}"/>${sc}<path d="M50 28 l0 -12" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>${shine(32, 46, 7, 5)}`;
      }
      default: return `<circle cx="50" cy="56" r="36" fill="${G}"/>`;
    }
  }

  const glove = (x, y) => `<g class="glove"><circle cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="#3a2a4a" stroke-width="1.6"/><ellipse cx="${x - 5}" cy="${y - 3}" rx="2.6" ry="3.4" fill="#fff" stroke="#3a2a4a" stroke-width="1.4"/><path d="M${x - 2} ${y + 2} h4 M${x - 2} ${y - 1} h4" stroke="#bbb" stroke-width="1"/></g>`;
  const shoe = (x, y, flip) => `<path d="M${x - (flip ? 9 : 3)} ${y} q0 -6 7 -6 h${flip ? -1 : 1} q7 0 8 6 z" transform="${flip ? `translate(${2 * x} 0) scale(-1 1)` : ""}" fill="#fff" stroke="#3a2a4a" stroke-width="1.6"/><rect x="${x - (flip ? 9 : 3)}" y="${y - 1}" width="15" height="2.6" rx="1.2" fill="#e94d8c"/>`;
  const limbs = f => {
    const c = f.d;
    return `<g class="limbs" fill="none" stroke-linecap="round">
      <g class="legL"><path d="M40 88 L37 114" stroke="${c}" stroke-width="5.5"/>${shoe(36, 120, true)}</g>
      <g class="legR"><path d="M60 88 L63 114" stroke="${c}" stroke-width="5.5"/>${shoe(64, 120, false)}</g>
      <g class="armL"><path d="M22 58 Q8 64 6 78" stroke="${c}" stroke-width="5.5"/>${glove(6, 82)}</g>
      <g class="armR"><path d="M78 58 Q92 64 94 78" stroke="${c}" stroke-width="5.5"/>${glove(94, 82)}</g></g>`;
  };

  // flying pose for the game: one arm reaching forward, one tucked back; the legs are drawn on their own so they can kick behind
  const flyArms = f => { const c = f.d; return `<g class="limbs" fill="none" stroke-linecap="round">
      <g><path d="M24 60 Q10 70 2 78" stroke="${c}" stroke-width="5.5"/>${glove(0, 80)}</g>
      <g><path d="M78 56 Q96 46 104 30" stroke="${c}" stroke-width="5.5"/>${glove(105, 27)}</g></g>`; };
  const flyLegs = f => { const c = f.d, sh = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${shoe(0, 0, true)}</g>`;
    return `<g fill="none" stroke-linecap="round"><path d="M42 84 Q26 100 8 104" stroke="${c}" stroke-width="5.5"/>${sh(6, 104, 75)}<path d="M56 88 Q42 108 22 116" stroke="${c}" stroke-width="5.5"/>${sh(20, 117, 70)}</g>`; };
  function fruit(key, opts = {}) {
    const f = BY[key] || FRUITS[0]; const g = "fg" + (++uid);
    const vb = opts.limbs ? "-10 -6 120 134" : "0 0 100 100";
    const grad = f.t === "mango"
      ? `<linearGradient id="${g}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#e0442a"/><stop offset=".45" stop-color="#ffb31a"/><stop offset="1" stop-color="#8ccf3a"/></linearGradient>`
      : `<radialGradient id="${g}" cx=".36" cy=".32" r=".78"><stop offset="0" stop-color="${f.l}"/><stop offset=".55" stop-color="${f.c}"/><stop offset="1" stop-color="${f.d}"/></radialGradient>`;
    // realistic lighting: rounded form shading, a glossy highlight from the top left, fine skin texture and a soft rim light
    const rough = { durian: 1.2, jackfruit: 1.2, kiwano: 1.1, citrus: 1.9, lemon: 1.9, kumquat: 1.9, lychee: 1.2, passion: 1.4, melon: 1.1, coconut: 1.1, kiwi: 1.3, date: 1.3, pineapple: 1 }[f.t] || .9;
    const tex = { citrus: .32, lemon: .32, kumquat: .3, lychee: .32, passion: .28, melon: .26, coconut: .3, kiwi: .3, peach: .2, date: .2, papaya: .14, guava: .18, persimmon: .12, pear: .16 }[f.t] ?? .06;
    const gloss = { currant: 34, rambutan: 22, apple: 26, cherry: 34, plum: 28, grapes: 30, blueberry: 24, smallberry: 30, drupe: 26, strawberry: 24, pepper: 30, mangosteen: 22, pomegranate: 24 }[f.t] || 16;
    const shade = `<filter id="${g}r" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b"/>
      <feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.15" lighting-color="#ffffff" result="d"><feDistantLight azimuth="235" elevation="38"/></feDiffuseLighting>
      <feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/>
      <feComposite in="SourceGraphic" in2="d2" operator="arithmetic" k1=".5" k2=".58" k3="0" k4="0" result="lit"/>
      <feSpecularLighting in="b" surfaceScale="6" specularConstant="1.1" specularExponent="${gloss}" lighting-color="#fffaf0" result="s"><fePointLight x="28" y="8" z="70"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feTurbulence type="fractalNoise" baseFrequency="${rough}" numOctaves="2" seed="${uid % 9}" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${tex} -${(tex * .42).toFixed(2)}" result="n2"/>
      <feComposite in="n2" in2="SourceAlpha" operator="in" result="n3"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="1.6" result="e"/>
      <feComposite in="SourceAlpha" in2="e" operator="out" result="rim0"/>
      <feGaussianBlur in="rim0" stdDeviation="1.4" result="rim1"/>
      <feFlood flood-color="#ffe9f6" flood-opacity=".5"/><feComposite in2="rim1" operator="in" result="rim"/>
      <feMerge><feMergeNode in="lit"/><feMergeNode in="n3"/><feMergeNode in="rim"/><feMergeNode in="s2"/></feMerge></filter>`;
    if (opts.legsOnly) return `<svg class="fruit" viewBox="-10 -6 120 134" xmlns="http://www.w3.org/2000/svg">${flyLegs(f)}</svg>`;
    return `<svg class="fruit" viewBox="${opts.fly ? "-10 -6 120 134" : vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${f.n}"><defs>${grad}${shade}</defs>${opts.fly ? flyArms(f) : opts.limbs ? limbs(f) : ""}<g class="fbody" filter="url(#${g}r)">${body(f, g)}</g></svg>`;
  }


  /* the gold crown from the Fruitful Deeds finale */
  let cuid = 0;
  const crownSvg = col => {
    const id = "cr" + (++cuid), c = String(col).toLowerCase();
    const M = c === "#cd7f32" ? ["#4a2408", "#ffd9b3", "#b86a2c", "#ffe8cf", "#7a3e10", "#e8a467", "#5a2d0b"]
      : (c === "#d7dde3" || c === "#e3e8ee" || c === "#c0c0c0") ? ["#4a525c", "#ffffff", "#a9b4bf", "#f7fafc", "#6f7a87", "#dbe3ea", "#3a414a"]
      : ["#6b4200", "#fff4c2", "#d9a514", "#fffbe0", "#9a6a00", "#f6cf55", "#4d2f00"];
    const metal = (gid, x1, y1, x2, y2) => `<linearGradient id="${gid}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${M[0]}"/><stop offset=".18" stop-color="${M[1]}"/><stop offset=".34" stop-color="${M[2]}"/><stop offset=".5" stop-color="${M[3]}"/><stop offset=".66" stop-color="${M[4]}"/><stop offset=".82" stop-color="${M[5]}"/><stop offset="1" stop-color="${M[6]}"/></linearGradient>`;
    const gem = (cx, cy, rx, ry, c1, c2, k) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 1.3}" ry="${ry + 1.3}" fill="url(#${id}b)" stroke="${M[6]}" stroke-width=".5"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g${k})"/>
      <path d="M${cx - rx * .55} ${cy} L${cx} ${cy - ry * .6} L${cx + rx * .55} ${cy} L${cx} ${cy + ry * .6}Z" fill="rgba(255,255,255,.18)"/>
      <ellipse cx="${cx - rx * .35}" cy="${cy - ry * .4}" rx="${rx * .32}" ry="${ry * .22}" fill="#fff" opacity=".85" transform="rotate(-30 ${cx - rx * .35} ${cy - ry * .4})"/>
      <defs><radialGradient id="${id}g${k}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>`;
    const pearl = (cx, cy, r) => `<circle cx="${cx}" cy="${cy + .8}" r="${r}" fill="rgba(0,0,0,.25)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}p)"/><circle cx="${cx - r * .35}" cy="${cy - r * .35}" r="${r * .3}" fill="#fff"/>`;
    const tips = [[13, 22], [30, 13], [50, 6], [70, 13], [87, 22]];
    return `<svg viewBox="0 0 100 84" xmlns="http://www.w3.org/2000/svg" class="crown3d"><defs>
      ${metal(id + "m", "0", "0", "1", ".25")}${metal(id + "b", "0", "0", "0", "1")}${metal(id + "v", "0", "0", "1", "0")}
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
      <radialGradient id="${id}r" cx=".45" cy=".3" r=".75"><stop offset="0" stop-color="#ff5a6e"/><stop offset=".5" stop-color="#b3001e"/><stop offset="1" stop-color="#4a000c"/></radialGradient>
      <radialGradient id="${id}p" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1ece4"/><stop offset="1" stop-color="#b9b0a4"/></radialGradient>
      <radialGradient id="${id}sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="50" cy="76" rx="44" ry="7" fill="url(#${id}sh)"/>
      <ellipse cx="50" cy="58" rx="40" ry="9" fill="${M[6]}"/>
      <path d="M16 56 C18 30 34 18 50 18 C66 18 82 30 84 56 Z" fill="url(#${id}r)"/>
      <path d="M22 50 C26 34 38 26 50 26" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none"/>
      <path d="M8 60 L13 22 L24 44 L30 13 L41 40 L50 6 L59 40 L70 13 L76 44 L87 22 L92 60 Z" fill="url(#${id}m)" stroke="${M[6]}" stroke-width=".8" stroke-linejoin="round"/>
      <path d="M8 60 L13 22 L24 44 L30 13 L41 40 L50 6 L59 40 L70 13 L76 44 L87 22 L92 60 Z" fill="url(#${id}s)"/>
      <path d="M13 24 L16 50 M30 15 L33 46 M50 9 L50 44 M70 15 L67 46 M87 24 L84 50" stroke="rgba(255,255,255,.55)" stroke-width="1.1" fill="none"/>
      ${tips.map(([x, y]) => pearl(x, y, 4.6)).join("")}
      <path d="M7 58 C24 68 76 68 93 58 L93 70 C76 80 24 80 7 70 Z" fill="url(#${id}b)" stroke="${M[6]}" stroke-width=".8"/>
      <path d="M7 58 C24 68 76 68 93 58 L93 70 C76 80 24 80 7 70 Z" fill="url(#${id}s)"/>
      <path d="M8 59 C25 69 75 69 92 59" stroke="rgba(255,255,255,.85)" stroke-width="1" fill="none"/>
      <path d="M8 71 C25 81 75 81 92 71" stroke="${M[6]}" stroke-width="1" fill="none" opacity=".7"/>
      ${[14, 22, 31, 41, 59, 69, 78, 86].map((x, k) => { const y = 64 + 5 * Math.sin(Math.PI * (x - 7) / 86); return `<circle cx="${x}" cy="${y.toFixed(1)}" r="1" fill="${M[1]}" opacity=".9"/>`; }).join("")}
      ${gem(50, 70, 6, 4.6, "#ff4d6d", "#7a0018", 1)}${gem(31, 68.4, 4.2, 3.4, "#4fc3f7", "#0a3d91", 2)}${gem(69, 68.4, 4.2, 3.4, "#69f0ae", "#0b6b3a", 3)}${gem(16, 64.5, 2.8, 2.6, "#ce93d8", "#4a148c", 4)}${gem(84, 64.5, 2.8, 2.6, "#ce93d8", "#4a148c", 5)}
      ${gem(50, 32, 3.2, 3.6, "#4fc3f7", "#0a3d91", 6)}
      <g class="glint" fill="#fff"><path d="M57 6 l1.2 3.3 3.3 1.2 -3.3 1.2 -1.2 3.3 -1.2 -3.3 -3.3 -1.2 3.3 -1.2z"/><path d="M22 60 l.8 2.2 2.2 .8 -2.2 .8 -.8 2.2 -.8 -2.2 -2.2 -.8 2.2 -.8z" opacity=".9"/></g></svg>`;
  };
  return { FRUITS, BY, fruit, crown: crownSvg };
})();
