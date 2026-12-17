// Paper cutouts for the garden, field journal and study desk.
const svg = (body, box = "0 0 300 160") =>
  `<svg viewBox="${box}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const face = `<g fill="#443e32"><ellipse cx="113" cy="98" rx="2.4" ry="3.3"/><ellipse cx="138" cy="98" rx="2.4" ry="3.3"/></g><path d="M123 103q3 5 7-1" fill="none" stroke="#443e32" stroke-width="2" stroke-linecap="round"/><g fill="#efa793"><ellipse cx="104" cy="104" rx="6" ry="3"/><ellipse cx="145" cy="104" rx="6" ry="3"/></g>`;
const petals = (x, y, r = 1) =>
  `<g transform="translate(${x} ${y}) scale(${r})"><path d="M0 6v28m0-7q-15 0-13-10 11-1 13 10m0-4q3-12 13-11 2 9-13 11" fill="#589264" stroke="#589264" stroke-width="2"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cy="-9" rx="7" ry="10" fill="#fff8d8" transform="rotate(${a})"/>`).join("")}<circle r="6" fill="#e8a63a"/></g>`;
const bunny = `<g stroke="#72765b" stroke-width="2.6" stroke-linejoin="round"><ellipse cx="132" cy="128" rx="32" ry="27" fill="#fff9dc"/><path d="M102 84q-25-50-11-55 15-5 34 40 3-48 18-45 15 4 1 49 26 13 22 34-4 23-39 23-39 0-44-21-3-15 19-25Z" fill="#fffbdf"/><path d="M98 40l14 30m27-34-6 29" fill="none" stroke="#edb7a3" stroke-linecap="round" stroke-width="5"/><path d="M102 121l19 10 28-12-1 28-39-1Z" fill="#eca562"/></g>${face}`;
const cloud = (x, y, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 15q-2-9 9-9 4-13 16-5 6-3 11 5 12-1 12 9Z" fill="#fffdf0"/>`;
export const pictures = {
  garden: svg(
    `<rect width="300" height="160" fill="#dcebd1"/>${cloud(21, 26, 0.9)}${cloud(213, 20)}<circle cx="194" cy="35" r="15" fill="#f6ce6b"/><path d="M0 122Q51 100 95 120t99-7q54-17 106 7v40H0" fill="#a2cc8b"/><path d="M0 148q57-24 109-10t87-3q48-14 104-5v30H0" fill="#83b67a"/>${petals(46, 110, 0.8)}${petals(240, 93, 1.05)}${bunny}<g transform="rotate(-9 180 117)" stroke="#617b6c" stroke-width="2.5" stroke-linejoin="round"><path d="M166 108l-26-13-5 5 30 26" fill="#98c4bc"/><path d="M191 109q19-15 19 0t-17 13" fill="none" stroke-width="6"/><path d="M158 104h38l2 31q-23 9-42 0Z" fill="#86b5a9"/></g>${petals(272, 140, 0.45)}`,
  ),
  primary: svg(
    `<rect width="300" height="160" fill="#f9e6b6"/>${cloud(22, 25)}${cloud(206, 13, 0.85)}<circle cx="201" cy="42" r="18" fill="#efad59"/><path d="M0 126l60-65 54 60 51-42 65 44 34-34 36 38v33H0" fill="#dac58e"/><path d="M0 142q52-36 119-19t181 4v33H0" fill="#c1c68c"/><g transform="rotate(-9 140 92)" stroke="#715b40" stroke-width="3" stroke-linejoin="round"><path d="M117 61v-8q10-21 25 0v8" fill="none" stroke-width="7"/><rect x="91" y="60" width="86" height="77" rx="17" fill="#dc8b4d"/><rect x="98" y="57" width="68" height="78" rx="16" fill="#f0af5f"/><path d="M97 71q35 18 70 0l-3 19q-34 14-66-2Z" fill="#a8b780"/><rect x="111" y="98" width="44" height="26" rx="8" fill="#f6cd83"/><path d="M125 79h12v13h-12Z" fill="#ffe6ac"/></g><g transform="translate(181 113) rotate(14)"><circle r="24" fill="#fff7d9" stroke="#7e775a" stroke-width="3"/><path d="M8-15l-2 18-14 12 3-18Z" fill="#ce745a"/><path d="M-8 15l3-18 11 6Z" fill="#709c93"/></g>${petals(41, 135, 0.4)}`,
  ),
  junior: svg(
    `<rect width="300" height="160" fill="#cee4ed"/>${cloud(27, 31, 0.9)}${cloud(218, 59, 0.7)}<g fill="#edb951"><path d="M207 20l3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm-156 55 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g><path d="M171 58l32-10 26 9 22-23" stroke="#7396a4" fill="none" stroke-dasharray="4 4"/><g fill="#7296a5">${[
      [171, 58],
      [203, 48],
      [229, 57],
      [251, 34],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`)
      .join(
        "",
      )}</g><path d="M0 139q42-23 98-11t99-3q41-15 103 3v32H0Z" fill="#a9c6c5"/><g stroke="#526774" stroke-width="5" stroke-linecap="round"><path d="M148 89l-26 51m26-51 26 51m-26-51 1 48"/><g transform="rotate(-24 145 80)"><rect x="98" y="72" width="74" height="18" rx="4" fill="#e0bc78"/><rect x="129" y="66" width="59" height="29" rx="4" fill="#83a8b7"/><rect x="176" y="62" width="12" height="36" rx="3" fill="#f4ce7a"/><rect x="94" y="71" width="8" height="21" rx="2" fill="#7fa4ae"/></g><circle cx="148" cy="89" r="7" fill="#f9d889"/></g>`,
  ),
  senior: svg(
    `<rect width="300" height="160" fill="#e2dff2"/>${cloud(26, 24, 0.85)}${cloud(214, 28, 0.8)}<path d="M0 138q55-22 118-8t94-6q45-14 88 6v30H0Z" fill="#b7b4d4"/><g transform="translate(150 82)" fill="none" stroke="#535680" stroke-width="2.5"><ellipse rx="56" ry="20" transform="rotate(-24)" stroke="#6f74a8"/><ellipse rx="56" ry="20" transform="rotate(24)" stroke="#8b7ab8"/><ellipse rx="56" ry="20" transform="rotate(86)" stroke="#5b8e9c"/><circle r="11" fill="#f2bc66" stroke="#535680"/><circle cx="44" cy="-21" r="5" fill="#e47f6b" stroke="none"/><circle cx="-46" cy="-14" r="4.5" fill="#63a89a" stroke="none"/><circle cx="8" cy="52" r="4.5" fill="#6c7cc0" stroke="none"/></g><path d="M36 122q22-42 44 0t44 0" fill="none" stroke="#e48b5e" stroke-width="3" stroke-linecap="round"/><g fill="#f0c15a"><path d="M242 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><circle cx="52" cy="54" r="3.5"/></g>`,
  ),
};
export const flower = svg(
  `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="25" cy="13" rx="9" ry="12" fill="#f6bf50" transform="rotate(${a} 25 25)"/>`).join("")}<circle cx="25" cy="25" r="10" fill="#80562f"/><path d="M21 26q4 5 8-1" fill="none" stroke="#ffedb9" stroke-width="1.7"/>`,
  "0 0 50 50",
);
export function straw(color = 0) {
  return svg(
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 10h10l6 33" stroke="#625d4b" stroke-width="7"/><path d="M14 10h10l6 33" stroke="${["#f3a092", "#9bc5b3", "#f0c26e", "#8cbacc"][color % 4]}" stroke-width="4"/><path d="M24 14l2-1m-1 8 2-1m-1 8 2-1m-1 8 2-1" stroke="#fff6df" stroke-width="2.5"/></g>`,
    "0 0 50 50",
  );
}
export function vessel(count, alt = false) {
  const things = Array.from(
    { length: count },
    (_, i) =>
      `<g transform="translate(${[-2, 9, -10, 15][i]} 0) rotate(${[-9, 6, -18, 12][i]} 28 38)">${alt ? '<ellipse cx="27" cy="9" rx="4" ry="6" fill="#8faaa0"/><path d="M27 15v23" stroke="#748d85" stroke-width="4"/>' : '<path d="M16 6h8l5 33" stroke="#bd776a" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>'}</g>`,
  ).join("");
  return svg(
    `${things}<path d="${alt ? "M4 29h48q-2 17-24 17T4 29Z" : "M11 19h33l-4 25q-1 4-12 4t-13-4Z"}" fill="#b3d4bf" stroke="#587969" stroke-width="2.8"/><path d="M18 26l2 12" stroke="#eaf6e7" stroke-linecap="round" stroke-width="3"/>`,
    "0 0 56 54",
  );
}
