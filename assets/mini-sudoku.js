function playRound(){
  const digits=shuffle([1,2,3,4]);
  // İkili satır ve sütun gruplarını birlikte taşıyarak 2×2 kutuları koru.
  const axis=()=>shuffle([0,2]).flatMap(start=>shuffle([start,start+1]));
  const rows=axis(),cols=axis();
  const all=range(16);
  const row=i=>Math.floor(i/4), col=i=>i%4;
  const box=i=>Math.floor(row(i)/2)*2+Math.floor(col(i)/2);
  const related=(i,j)=>row(i)===row(j)||col(i)===col(j)||box(i)===box(j);
  const answer=all.map(i=>digits[([0,2,1,3][rows[row(i)]]+cols[col(i)])%4]);
  const candidates=(grid,i)=>digits.filter(v=>!all.some(j=>related(i,j)&&grid[j]===v));
  function nextSingle(grid){
    return all.find(i=>!grid[i] && candidates(grid,i).length===1);
  }
  function solvable(grid){
    const copy=grid.slice();
    let i;
    while((i=nextSingle(copy))!==undefined)copy[i]=answer[i];
    return copy.every(Boolean);
  }
  // Sadece tek adaylı hücrelerle sonuna kadar çözülebilen tablolar kullan.
  const values=answer.slice();
  let holes=0;
  for(const i of shuffle(all)){
    values[i]=0;
    if(solvable(values))holes++;
    else values[i]=answer[i];
    if(holes>=3+current)break;
  }
  question('Mini Sudoku’yu tamamla.',`
    <div class="sudoku">
      ${all.map(i=>`<button data-pos="${i}"></button>`).join('')}
    </div>
    <div class="keypad">${[1,2,3,4].map(v=>`<button data-value="${v}">${v}</button>`).join('')}</div>`,
    'Sarı kare için sayı seç. Her satır, sütun ve kutuda 1, 2, 3 ve 4 birer kez olmalı.');
  const cells=Array.from(board.querySelectorAll('.sudoku button'));
  const keys=Array.from(board.querySelectorAll('.keypad button'));
  let selected=nextSingle(values);
  function paint(){
    cells.forEach((cell,i)=>{
      const v=values[i];
      cell.textContent=v||'';
      cell.dataset.value=v;
      cell.disabled=Boolean(v);
      cell.setAttribute('aria-label',coordinates(i,4)+', '+(v||'boş'));
      cell.classList.toggle('active',selected===i);
      cell.classList.remove('conflict');
    });
  }
  cells.forEach((cell,i)=>cell.onclick=()=>{
    selected=i;
    tone();
    paint();
  });
  keys.forEach((key,k)=>key.onclick=()=>{
    const v=k+1;
    if(v!==answer[selected]){
      const conflicts=all.filter(i=>values[i]===v&&related(i,selected));
      paint();
      conflicts.forEach(i=>cells[i].classList.add('conflict'));
      if(conflicts.length)retry('Bu sayı zaten var. İşaretli karelere bak.');
      else {
        const clue=nextSingle(values);
        if(clue!==undefined)cells[clue].classList.add('conflict');
        retry('Önce işaretli boş kareyi çöz. Oraya tek bir sayı gelebilir.');
      }
      return;
    }
    values[selected]=v;
    cells[selected].classList.add('entered');
    selected=nextSingle(values);
    paint();
    if(values.every(Boolean))correct('Her satır, sütun ve kutuda dört farklı sayı var!');
    else progressTone();
  });
  paint();
}
