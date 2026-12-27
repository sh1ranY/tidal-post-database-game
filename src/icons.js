const shapes={
 wheel:'<circle cx="12" cy="12" r="7.4"/><circle cx="12" cy="12" r="2.4"/><path d="M12 1v8.5m0 5V23M1 12h8.5m5 0H23M4.2 4.2l6 6m3.6 3.6 6 6M4.2 19.8l6-6m3.6-3.6 6-6"/>',
 mail:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7M3 18l6-6m12 6-6-6"/>',
 next:'<path d="M3 12h17M13 5l7 7-7 7"/>',
 chev:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 back:'<path d="M21 12H4m7-7-7 7 7 7"/>',
 cross:'<path d="m6 6 12 12M18 6 6 18"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 dash:'<path d="M4 12h16"/>',plus:'<path d="M4 12h16M12 4v16"/>',
 play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',
 pause:'<rect x="5" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="15" y="4" width="4" height="16" rx="1" fill="currentColor"/>',
 home:'<path d="m2 10 10-8 10 8M5 8v13h5v-7h4v7h5V8"/>',
 sound:'<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q6.5 7 0 14"/>',
 mute:'<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="m17 10 5 5m-5 0 5-5"/>',
 music:'<path d="M9 18V6l12-3v12M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.3" fill="currentColor"/><ellipse cx="18" cy="15" rx="3" ry="2.3" fill="currentColor"/>',
 options:'<path d="M3 6h9m5 0h4M3 12h3m5 0h10M3 18h10m5 0h3"/><circle cx="14" cy="6" r="2.2"/><circle cx="8" cy="12" r="2.2"/><circle cx="16" cy="18" r="2.2"/>',
 full:'<path d="M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6"/>',
 stamp:'<path d="M5 3q1 3 3 0 2 3 4 0 2 3 4 0 1 3 3 0h2v3q-3 2 0 4-3 2 0 4-3 2 0 4v3h-3q-2-3-4 0-2-3-4 0-2-3-4 0H3v-3q3-2 0-4 3-2 0-4 3-2 0-4V3z" stroke-width="1.55"/><path d="M8 9h8v6H8z"/>',
 book:'<path d="M12 7C10 5 6 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-4-1-8 0-10 2v13"/><path d="m5 9 4 1m-4 3 4 1"/>',
 map:'<path d="m2.5 6 6-3 7 3 6-3v15l-6 3-7-3-6 3zM8.5 3v15m7-12v15"/>',
 star:'<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.4 7L12 17.5l-6.2 3.6 1.4-7L2 9.3l7-.8z" fill="currentColor"/>',
 sparkle:'<path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11C8 11 11 8 12 1z" fill="currentColor"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 ship:'<path d="m2 13 10-3 10 3-3 6-4 1-3-1-4 1-3-1zM6 12V6h12v6M9 6V3h6v3m-3 4v9"/>',
 compass:'<circle cx="12" cy="12" r="9.4"/><path d="m16.8 7.2-3.2 6.4-6.4 3.2 3.2-6.4zM10.4 10.4l3.2 3.2"/>',
 life:'<circle cx="12" cy="12" r="9.4"/><circle cx="12" cy="12" r="4"/><path d="m5.4 5.4 3.8 3.8m5.6 5.6 3.8 3.8m0-13.2-3.8 3.8m-5.6 5.6-3.8 3.8"/>',
 replay:'<path d="M4 9a8.6 8.6 0 1 1 .8 8M4 3v6h6"/>',
 undo:'<path d="M8 4 2 10l6 6M3 10h11q7 0 7 7v2"/>',
 anchor:'<circle cx="12" cy="5" r="3"/><path d="M12 8v13M6 10h12M2 14q2 7 10 7t10-7M2 14l4 2m16-2-4 2"/>',
 bulb:'<path d="M8 17v-1c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7v1zm1 4h6m-3-4v-6m-2-2 2 2 2-2"/>',
 flag:'<path d="M5 22V4q3-3 7 0t8 0v10q-4 3-8 0t-7 0"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 cloud:'<path d="M7 18H6a4 4 0 1 1 0-8 6 6 0 0 1 12 0 4 4 0 1 1 0 8h-2"/><path d="M12 20V10m-3 3 3-3 3 3"/>',
 save:'<path d="M12 3v13m-4-4 4 4 4-4M3 15v6h18v-6"/>',
 out:'<path d="M13 4h7v7m0-7L10 14M9 5H4v15h15v-5"/>',
 heart:'<path d="M12 21 3.8 13C-2 5 8 .2 12 7c4-6.8 14-2 8.2 6z" fill="currentColor"/>',
 gear:'<path d="M11 2h2l1 3 2.6 1L20 5.5l1 2-2 2.5v4l2 2-1.2 2.4-3.3-.6L14 19l-1 3h-2l-1-3-2.5-1.1-3.2.6L3 16l2-2v-4L3 7.5l1.3-2 3.2.5L10 5z"/><circle cx="12" cy="12" r="3.4"/>',
 trophy:'<path d="M7 3h10v6q0 6-5 6T7 9zm0 2H2q0 7 6 7m9-7h5q0 7-6 7m-4 3v5m-5 1h10"/>'
}
export const icon=(name,size=20,extra='')=>`<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||''}</svg>`
export function mascot(mood='smile'){
 const eyes=mood==='yay'?'<path d="M34 52q5-10 10-1m15-1q4-9 9-1" stroke-width="3" fill="none"/>':`<g fill="#102f42" stroke="none"><ellipse cx="39" cy="50" rx="3.5" ry="5"/><ellipse cx="64" cy="48" rx="3.5" ry="5"/><g fill="#fff"><circle cx="40" cy="48" r="1.3"/><circle cx="65" cy="46" r="1.3"/></g></g>`
 return `<svg viewBox="0 0 100 100" class="gull ${mood}" aria-hidden="true"><g stroke="#18354a" stroke-width="2.9" stroke-linejoin="round" stroke-linecap="round">
 <path d="M62 65q18-2 19-19Q95 57 83 77L69 85" fill="#9ebac4"/>
 <path d="M30 60C12 70 16 95 48 95Q82 96 71 60" fill="#fef9e9"/>
 <path d="M32 66 11 75l11 5-1 9 22-16" fill="#df4935"/>
 <path d="M24 63q20 16 48-2l-2 12q-20 12-42 1z" fill="#f05b38"/>
 <path d="M27 74q-12-5-14 2T28 90Q40 87 27 74" fill="#8eaebb"/>
 <path d="M21 44Q23 12 52 19T80 48Q88 66 59 70Q15 75 21 44Z" fill="#fffbed"/>
 <path d="M20 49q1-26 22-30l-9 17q-7 13-3 24l-6-4" fill="#c0d5d5" stroke="none"/>
 <ellipse cx="32" cy="57" rx="6" ry="3.8" fill="#ffad8d" stroke="none"/><ellipse cx="72" cy="56" rx="5" ry="3" fill="#ffad8d" stroke="none"/>
 ${eyes}<path d="M45 56q8-10 17-1-9 11-17 1" fill="#ffb437" stroke-width="2.1"/>
 <path d="M22 33Q7 30 12 20q5-9 17-8Q36-1 55 6q19-4 22 6 3 9-7 14" fill="#fffbed"/>
 <path d="M21 27q27-9 50-5l1 10q-28-4-48 6Z" fill="#244966"/>
 <path d="M29 35q9 10 35 3 26-4 9-8-19-3-44 5Z" fill="#255878"/>
 <circle cx="47" cy="24" r="7" fill="#ffa728"/><path d="m44 25 3 2 3-3m-3-3v5" fill="none" stroke-width="1.7"/>
 <path d="M59 79 74 94M31 80l20 14" stroke="#b07437" stroke-width="5" /><circle cx="51" cy="86" r="2.7" fill="#ffbf48" stroke-width="1.5"/>
 </g></svg>`
}

