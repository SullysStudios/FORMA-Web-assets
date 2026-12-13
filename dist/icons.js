const $=id=>document.getElementById(id)
const icons={
 book:'M12 6C9 4 6 4 2 5v15q5-2 10 0 5-2 10 0V5q-6-1-10 1v14',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4q0-1 1-1Z',
 code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
 pause:'M8 6v12m8-12v12',play:'M6 4v16l13-8Z',
 rewind:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 7v3',
 expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 shrink:'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5',
 tune:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M11 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0m7 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0m-7 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 plus:'M5 12h14M12 5v14',check:'m5 12 5 5L20 7',close:'M6 6l12 12M6 18 18 6',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7'
}
Object.assign(icons,{
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 monitor:'M3 4h18v13H3zM8 21h8M12 17v4',
 record:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 mix:'M5 3v9m0 5v4M3 12h4v5H3zM12 3v3m-2 0h4v5h-4zM12 11v10M19 3v10m-2 0h4v5h-4zM19 18v3',
 edit:'M4 20l4-1L20 7l-4-4L4 15zM14 5l4 4M13 20h8',
 shuffle:'M3 5h4c5 0 5 14 10 14h4M3 19h4c2 0 3-2 4-4m2-6c1-2 2-4 4-4h4M19 3l2 2-2 2m0 10 2 2-2 2',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0M15 15l6 6',
 cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 type:'M4 7V4h16v3M12 4v16M8 20h8',
 transitions:'M3 4h12v13H3zM9 8h12v13H9z',
 cursor:'M4 3l6 18 3-8 8-3z',
 product:'M4 7h16l1 14H3zM9 9V6a3 3 0 0 1 6 0v3',
 scroll:'M6 4h12M3 9h18v7H3zM6 21h12',
 waves:'M2 7q5-5 10 0t10 0M2 12q5-5 10 0t10 0M2 17q5-5 10 0t10 0',
 nav:'M3 6h18M3 12h14M3 18h10',
 mountains:'M2 19l7-14 5 9 3-5 5 10z',
 wand:'M4 17l10-10 3 3L7 20zM7 2v5M4.5 4.5H10M19 14v6m-3-3h6M19 2v4m-2-2h4',
 palette:'M12 3a9 9 0 1 0 0 18c4 0-2-5 3-6 9 0 8-12-3-12ZM7 10h1m3-3h1m3 2h1M7 14h1',
 gauge:'M3 18a10 10 0 1 1 18 0zM12 15l5-6',
 import:'M12 2v13M7 10l5 5 5-5M3 16v5h18v-5'
})
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3.5:1.7)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
Object.assign(icons,{
 undo:'M4 10h10a6 6 0 0 1 0 12M10 4l-6 6 6 6',redo:'M20 10H10a6 6 0 0 0 0 12M14 4l6 6-6 6',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',off:'M3 3l18 18M8 6q8-3 14 6l-3 4M4 8l-2 4q6 9 14 6',
 phone:'M6 2h12v20H6zM11 19h2',layers:'M12 3l10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 diamond:'M12 3l9 9-9 9-9-9Z',up:'m5 15 7-7 7 7',down:'m5 9 7 7 7-7',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',open:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0',
 sparkle:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM18 2v6m-3-3h6',
 flower:'M12 2C22 2 22 22 12 22S2 2 12 2ZM2 12C2 2 22 2 22 12S2 22 2 12Z',
 guides:'M3 8h18M3 16h18M8 3v18M16 3v18',start:'M5 5v14M19 5v14L8 12z',copy:'M8 8h13v13H8zM16 5V3H3v13h2'
})
