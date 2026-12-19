const paths = {
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z',
  pin: 'M8 3h8M10 3l-1 7-4 4h14l-4-4-1-7M12 14v7',
  down: 'm6 9 6 6 6-6',
  left: 'm15 6-6 6 6 6',
  right: 'm9 6 6 6-6 6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M6 18 18 6',
  tutor: 'M8 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4M12 15v6m-5 0 5-6 5 6M6 7h6M6 10h3',

  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  end: 'M2 12Q12 4 22 12v4q0 2-2 1.5l-4-1q-1-.3-1-1.5v-2q-3-1-6 0v2q0 1-1 1.5l-4 1Q2 18 2 16Z',
  pages: 'M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  grid: 'M4 4h16v16H4ZM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16',
  full: 'M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4',
  exit: 'M4 8h4V4m8 0v4h4M8 20v-4H4m16 0h-4v4',
  undo: 'm9 5-6 6 6 6M4 11h10q7 0 7 8',
  redo: 'm15 5 6 6-6 6M20 11H10q-7 0-7 8',
  select: 'm4 3 16 8-7 2-2 7Z',
  pan: 'M7 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-12 5l-5-7q-1-4 2-3l3 4Z',
  pen: 'm4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1Zm10-9 4 4',
  marker: 'm10 17 2 2 10-10-7-7L5 12l2 2-4 4 3 3ZM2 22h11M7 10l7 7',
  erase: 'M9 21 3 15q-1-1 0-2L14 2q1-1 2 0l6 6q1 1 0 2L11 21Zm-2-12 8 8m-4 4h10',
  text: 'M5 7V4h14v3M12 4v16m-4 0h8',
  shape: 'M11 3h10v10H11zM15 16a6.5 6.5 0 1 1-7-7',
  line: 'M4 20 20 4',
  rect: 'M3 5h18v14H3Z',
  circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  tri: 'M12 4 21.5 20h-19Z',
  rtri: 'M4 3.5v17h16.5ZM4 15h5.5v5.5',
  laser: 'm3 18 10-10 3 3L6 21Zm14-11 3-3m-8 1V2m7 10h3M8 13l3 3',
  chat: 'M21 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4ZM7 9h10M7 13h6',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1Zm0 0v14',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7Z',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.3 15.3 20 20',
  send: 'M21 3 3 10l8 3 3 8ZM11 13 21 3',
  check: 'm4 12 5 5L20 6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.1',
  settings: 'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4v4M7 10v4m8 2v4',
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
  users: 'M15 21v-2q0-5-6-5t-6 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 3 0 7m1 4q4 1 3 6',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
  wave: 'M3 11v2m4-6v10m5-13v16m5-13v10m4-6v2',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  blank: 'M5 3h14v18H5z',
  dots: 'M5 5h.2M12 5h.2M19 5h.2M5 12h.2M12 12h.2M19 12h.2M5 19h.2M12 19h.2M19 19h.2'
}
const icon = (name, size = 20) =>
  name === 'fx'
    ? '<span class="fx">ƒx</span>'
    : name
      ? '<svg aria-hidden="true" width="' +
        size +
        '" height="' +
        size +
        '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
        (name === 'more' ? 3.6 : name === 'dots' ? 2.8 : 1.85) +
        '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
        paths[name] +
        '"/></svg>'
      : ''
