export function bottle(size=23,full=true){
 const col=full?'#79d5c3':'#d4dbcb'
 return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="bottle" aria-hidden="true"><g transform="translate(24 22) rotate(22)" stroke="#173f51" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.25"><path d="M-4-20H4V-12H-4Z" fill="#e89b47"/><path d="M-5-14H5v8q7 2 7 11v12q0 5-6 5H-6q-6 0-6-5V5q0-9 7-11Z" fill="${col}"/><path d="M-6-14h12v3H-6Z" fill="#b9e7dc"/><path d="M-8-1q7-3 13 1l2 15-12 2Z" fill="${full?'#fff0c1':'#f4f0da'}"/><path d="M-4 4h6M-4 8h5" stroke="${full?'#d45737':'#999689'}"/><path d="M8 8v8M-1-9v3" stroke="#fffce7"/></g></svg>`
}

export function relicIcon(n,size=36){
 if(n===1)return bottle(size)
 const body=[
  '<circle cx="24" cy="24" r="15" fill="none" stroke-dasharray="3 5" opacity=".42"/><path d="M15 24h18" />',
  '',
  '<path d="M24 3l6.3 13.3 14.5 2-10.4 10.2 2.6 14.4L24 36 11 43l2.6-14.4L3.2 18.3l14.5-2Z" fill="#ffcd58"/><path d="M7 20l17 4v9l-11 7 3-13Zm34 0L24 24V8l5 10Z" fill="#ec963c" stroke="none"/><circle cx="24" cy="24" r="5" fill="#fef6d2"/><path d="m14 19 6-1 2-5" stroke="#fff9cf"/>',
  '<path d="M29 4A20 20 0 1 0 43 30C23 37 12 16 29 4Z" fill="#ffd16e"/><path d="M35 7q0 9 8 9-8 1-8 10-1-9-9-10 9 0 9-9Z" fill="#69ded3"/><path d="M9 25q0-8 7-13" fill="none" stroke="#fffcec"/><path d="M13 31q6 9 17 8" fill="none" stroke="#f19742"/>',
  '<path d="M4 13l11 9 9-16 9 16 11-9-5 26H9Z" fill="#ffd166"/><path d="M9 31h30l-1 9H10Z" fill="#e17c36"/><path d="M17 23l7-9 7 9-7 10Z" fill="#53d5c8"/><path d="M21 23l3-4" stroke="#e9fff5"/><circle cx="4" cy="12" r="3" fill="#f8887a"/><circle cx="44" cy="12" r="3" fill="#f8887a"/><circle cx="24" cy="6" r="3.8" fill="#6fe6e2"/><path d="M14 35h20" stroke="#ffe88d"/>'
 ]
 return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><g stroke="#183f51" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3">${body[n]}</g></svg>`
}
