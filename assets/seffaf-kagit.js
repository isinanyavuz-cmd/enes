function playRound(){
  const n=current<3?2:3;
  const spots=shuffle(range(n*n));
  const count=[2,3,4,3,4,4,5,6][current];
  const shapes=shuffle(range(tokens.length)).slice(0,count);
  const layer=side=>range(n*n).map(i=>{
    const k=spots.indexOf(i);
    return k<count && k%2===side ? shapes[k] : null;
  });
  const front=layer(0),back=layer(1);
  const result=front.map((v,i)=>v??back[i]);
  const sheet=(cells,side='')=>`<span class="sheet ${side}" style="--n:${n}">${cells.map(v=>`<span>${v===null?'':gem(v)}</span>`).join('')}</span>`;
  const swaps=[];
  // İki farklı kare yer değiştirir. İki boş kareyi değiştirmek yeni bir yanıt üretmez.
  for(let i=0;i<n*n;i++){
    for(let j=i+1;j<n*n;j++){
      if(result[i]===result[j])continue;
      const changed=result.slice();
      [changed[i],changed[j]]=[result[j],result[i]];
      swaps.push(changed);
    }
  }
  const alternatives=[result,...shuffle(swaps).slice(0,3)];
  question('Kâğıtlar birleşince ne görürsün?',`
    <div class="light-table">
      ${sheet(front,'front')}<b>+</b>${sheet(back,'back')}
    </div>`,'Köşeleri hizala. Kâğıtları çevirmeden üst üste koy.');
  options(shuffle(range(4)),0,'Her şekil kendi karesinde kaldı. İki kâğıdı da görebiliyorsun.',
    'Önce soldaki, sonra sağdaki şekillerin yerlerini kontrol et.',i=>sheet(alternatives[i]),'sheet-answers');
}
