// The board and its pieces share the same isometric projection. Pieces stay upright.
;(() => {
  const board = $('.chessboard')
  const button = $('.play-fork')
  const project = (file,row) => [288+39*file-31*row,105+15*file+22*row]
  function center(square) {
    return project(square.charCodeAt(0)-97+.5,8.5-Number(square[1]))
  }
  function gradient(id,colors) {
    const stops = colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`)
    return `<linearGradient id="${id}">${stops.join('')}</linearGradient>`
  }
  const palette = {
    ivory:['#c1dcea','#fff','#fffaf0','#b2d0da','#7199ab','#b7d9e8'],
    navy:['#06192a','#446278','#21394e','#071b30','#041326','#2c5166'],
    citron:['#a3cf42','#fcffbe','#eaff58','#ccea32','#7eaa0d','#ceec50']
  }
  const shapes = {
    pawn:'<path d="M-14-16Q-7-23-7-35H7Q7-23 14-16Z"/><ellipse cy="-35" rx="12" ry="4"/><circle cy="-47" r="12"/>',
    rook:'<path d="M-16-15Q-11-29-12-48L-19-53V-69H-11V-63H-4V-69H4V-63H11V-69H19V-53L12-48Q11-29 16-15Z"/><ellipse cy="-48" rx="16" ry="4"/>',
    king:'<path d="M-17-16Q-5-33-9-55L-19-73Q0-80 19-73L9-55Q5-33 17-16Z"/><ellipse cy="-56" rx="15" ry="5"/><ellipse cy="-74" rx="19" ry="5"/><path d="M-4-74V-85H-11V-92H-4V-100H4V-92H11V-85H4V-74Z"/>',
    knight:`<path d="M-21-17C-25-46-24-73 2-82L9-92 15-79 21-77 19-70 31-47 25-39 17-40 10-49 1-51C0-37 15-37 17-17Z"/>
      <path d="M-21-25Q-30-70 1-81Q-18-65-16-33Z" fill="#6c900d"/>
      <path d="M-15-54Q-10-71 3-76M2-50Q-11-50-6-36" fill="none" stroke="#fffdbd" stroke-width="3" stroke-linecap="round"/>
      <circle cx="13" cy="-67" r="2.6" fill="#213243"/><circle cx="25" cy="-47" r="1.6" fill="#40551a"/>`
  }
  function piece(square,type,color) {
    const [x,y] = center(square)
    const knight = type==='knight'
    const scale = type==='pawn'?.85:1
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <g class="${knight?'jumping-knight':'chessman'}" fill="url(#piece-${color})" stroke="#0c2a4333" stroke-width="1.2" stroke-linejoin="round">
        <ellipse cx="8" cy="2" rx="27" ry="10" fill="#07183066" stroke="none"/>
        <path d="M-23-4Q-24-10-17-13L-14-19H14L17-13Q24-10 23-4C23 9-23 9-23-4Z"/>
        <ellipse cy="-16" rx="18" ry="6"/>${shapes[type]}
        <path d="M-20-9Q0-2 20-9" stroke="#ffffff66" stroke-width="2" fill="none"/>
      </g></g>`
  }
  const position = [
    ['a6','pawn','navy'],['c7','rook','navy'],['f8','king','navy'],
    ['g6','pawn','navy'],['b2','pawn','ivory'],['d4','knight','citron'],
    ['f3','pawn','ivory'],['h2','pawn','ivory'],['g1','king','ivory']
  ]
  const tiles = Array.from({length:64},(_,i)=>{
    const col=i%8, row=Math.floor(i/8)
    const square=String.fromCharCode(97+col)+(8-row)
    const mark = ['f8','c7'].includes(square)?'target':square==='e6'?'landing':square==='d4'?'start':''
    return `<rect class="${mark}" x="${col}" y="${row}" width="1.008" height="1.008" fill="${(col+row)%2?'#25506a':'#f8fbef'}"/>`
  })
  const [x,y]=center('d4'), [endX,endY]=center('e6')
  board.style.setProperty('--jump-x',(endX-x)+'px')
  board.style.setProperty('--jump-y',(endY-y)+'px')
  board.innerHTML = `<defs>
      ${Object.entries(palette).map(([id,colors])=>gradient('piece-'+id,colors)).join('')}
      ${gradient('board-frame',['#a0c5cd','#f7ffff','#fff9e7','#b5d8d7'])}
      ${gradient('board-side',['#20445d','#0f263b','#395870','#123754'])}
      <linearGradient id="board-light" x2=".9" y2=".6"><stop stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#003452" stop-opacity=".1"/></linearGradient>
    </defs>
    <path d="M18 280V304L352 432 622 242V224L280 160Z" fill="url(#board-side)" stroke="#102e44" stroke-width="5" stroke-linejoin="round"/>
    <path d="M19 295 352 422 621 234" fill="none" stroke="#96c7c5" stroke-width="2"/>
    <path d="M18 282 287 91 622 220 352 411Z" fill="url(#board-frame)" stroke="#e1fcff" stroke-width="5" stroke-linejoin="round"/>
    <g transform="matrix(39 15 -31 22 288 105)">
      <rect width="8" height="8" fill="#21455b" stroke="#213747" stroke-width=".11"/>
      ${tiles.join('')}
      <rect width="8" height="8" fill="url(#board-light)"/>
    </g>
    <g class="fork-lines" fill="none" stroke="#a3d015" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 8">
      <path d="M${center('c7')} L${center('e6')} L${center('f8')}"/>
    </g>
    ${position.map(args=>piece(...args)).join('')}`
  button.onclick = () => {
    const played = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed',String(played))
    button.setAttribute('aria-label',played?'Reset the knight fork':'Play the knight fork')
    $('.move-label').innerHTML = played?'Check &amp; fork <span aria-hidden="true">↻</span>':'Play the fork <span aria-hidden="true">↗</span>'
    $('#move-status').textContent = played
      ? 'Knight from d4 to e6. Check! The knight attacks the king on f8 and the rook on c7.'
      : 'The knight is back on d4.'
  }
})()
