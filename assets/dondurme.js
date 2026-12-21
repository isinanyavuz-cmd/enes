// Düzlemde çeyrek tur dönüşün hücre eşlemesi.
function turnTile(cells,n){
  return range(n*n).map(i=>cells[(n-1-i%n)*n+Math.floor(i/n)]);
}
function playRound(){
  const n=current<4?3:4;
  const turns=[1,-1,2,1,-1,2,3,-3][current];
  const colors=shuffle(['berry','azure','mango','lime','grape']);
  const blocks=[
    [0,3,6,7],[1,3,4,5],[0,1,4,5,8],[0,1,3,4,7,8],
    [0,4,5,6,7,9],[2,4,5,6,10,11,15],
    [0,1,2,4,6,7,10,14],[1,2,4,5,6,9,13,14,15]
  ][current];
  const base=range(n*n).map(i=>blocks.includes(i)?colors[blocks.indexOf(i)%colors.length]:'');
  const variants=[base];
  for(let i=1;i<4;i++)variants.push(turnTile(variants[i-1],n));
  const start=randomInt(0,3), goal=(start+turns+4)%4;
  function tile(index){
    return `<span class="tile-grid" style="--n:${n}">${variants[index].map(color=>`<i class="${color}"></i>`).join('')}</span>`;
  }
  const direction=turns>0?'saat yönünde':'saat yönünün tersine';
  question('Dönünce nasıl görünür?',`
    <div class="turn-stage" style="--turn:${turns*90}deg">
      ${tile(start)}
      <div class="turn-sign ${turns>0?'clockwise':''}">${icon('again')}<b>${Math.abs(turns)*90}°</b></div>
    </div>`,'Şekli '+direction+' '+Math.abs(turns)+' çeyrek tur döndür.');
  options(shuffle(range(4)),goal,'Doğru! Şeklin tamamı aynı yönde döndü.',
    'Üst kenarı izle. Saat yönünde bir çeyrek turda sağa, ters yönde sola geçer.',tile,'tile-answers');
  board.querySelectorAll('.tile-answers button').forEach((button,i)=>button.setAttribute('aria-label',(i+1)+'. şekil'));
}
