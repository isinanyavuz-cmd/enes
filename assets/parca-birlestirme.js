// Komşu parçalar aynı kenar eğrisini ters yönden paylaşır.
function piecePath(i,n){
  const x=i%n, y=Math.floor(i/n);
  let path='M'+x*100+' '+y*100;
  function edge(dx,dy,sign){
    const point=(a,b)=>[dx*a-dy*b*sign,dy*a+dx*b*sign].join(' ');
    if(!sign){path+='l'+point(100,0);return;}
    path+='l'+point(40,0)+'c'+point(6,0)+' '+point(-10,21)+' '+point(10,21)
      +'c'+point(20,0)+' '+point(4,-21)+' '+point(10,-21)+'l'+point(40,0);
  }
  const s=(x+y)%2?1:-1;
  edge(1,0,y?s:0);
  edge(0,1,x<n-1?-s:0);
  edge(-1,0,y<n-1?s:0);
  edge(0,-1,x?-s:0);
  return path+'Z';
}

function playRound(){
  const n=(current<2?2:current<6?3:4)+level;
  const queue=shuffle(range(n*n));
  const scene=order[current];
  const names=['Tilki','Uçak','Deniz kaplumbağası','Panda','Denizaltı','Aslan','Penguen','Uzay kedisi'];
  const url='../assets/yapboz/'+scene+'.webp';
  const size=100*n;
  const paths=range(n*n).map(i=>piecePath(i,n));
  const slots=paths.map((path,i)=>`<path d="${path}" data-slot="${i}" tabindex="0" role="button"
    aria-label="${Math.floor(i/n)+1}. satır, ${i%n+1}. sütun"/>`).join('');
  question('Resmi tamamla.',
    `<div class="puzzle">
      <svg class="scene" viewBox="0 0 ${size} ${size}" aria-label="${names[scene]} yapbozu">
        <image width="${size}" height="${size}" href="${url}"/>${slots}
      </svg>
      <div class="rack"><div class="piece-tray"></div><span class="placed" aria-live="polite"></span></div>
    </div>`,
    'Parçayı seçip yerine dokun ya da sürükleyip bırak.');
  const frame=$('.scene'), tray=$('.piece-tray');
  let selected, count=0;
  const tries=range(n*n).map(()=>0);

  function select(btn){
    selected=btn;
    for(const b of tray.children) b.setAttribute('aria-pressed',b===btn);
    frame.querySelector('.guide')?.classList.remove('guide');
    const id=Number(btn.dataset.piece);
    if(tries[id]>=2) frame.querySelector('[data-slot="'+id+'"]').classList.add('guide');
  }
  function place(slot){
    if(!selected || slot.classList.contains('locked'))return;
    const id=Number(selected.dataset.piece);
    if(id!==Number(slot.dataset.slot)){
      missed=true;
      tries[id]++;
      tone([330,245]);
      slot.animate([{fill:'#ffc0cc'},{fill:'#ffffffb8'}],350);
      feedback.className='feedback hint';
      feedback.textContent=tries[id]<2?'Parçanın kenarlarını ve renklerini karşılaştır.':'Seçtiğin parçayı sarı çerçeveli yere koy.';
      select(selected);
      return;
    }
    feedback.textContent='';
    feedback.className='feedback';
    slot.setAttribute('tabindex','-1');
    slot.setAttribute('aria-disabled','true');
    slot.classList.remove('guide');
    slot.classList.add('locked');
    const btn=selected;
    selected=null;
    count++;
    $('.placed').textContent=count+' / '+n*n+' parça';
    if(queue.length) fill(btn); else btn.remove();
    if(count===n*n){
      $('.puzzle').classList.add('solved');
      correct('Harika! '+n*n+' parçayı birleştirdin.');
      return;
    }
    tone([494,659]);
    select(tray.firstElementChild);
    if(!btn.isConnected && document.activeElement===document.body) selected.focus({preventScroll:true});
  }
  function fill(btn){
    const i=queue.shift();
    const x=i%n*100-24, y=Math.floor(i/n)*100-24;
    btn.dataset.piece=i;
    btn.setAttribute('aria-label',names[scene]+' parçası '+(n*n-queue.length));
    btn.innerHTML=`<svg viewBox="${x} ${y} 148 148" aria-hidden="true">
      <clipPath id="cut-${i}"><path d="${paths[i]}"/></clipPath>
      <image href="${url}" width="${size}" height="${size}" clip-path="url(#cut-${i})"/>
      <path d="${paths[i]}" stroke="#fff" stroke-width="2" fill="none"/>
    </svg>`;
  }
  // Kısa dokunuş seçim yapar. Sürüklemede parmak altındaki hedefi vurgula.
  function drag(e){
    if(e.button!==0 || !e.isPrimary) return;
    const btn=e.currentTarget;
    btn.setPointerCapture(e.pointerId);
    select(btn);
    let moving=false, target;
    btn.onpointermove=move=>{
      const dx=move.clientX-e.clientX,dy=move.clientY-e.clientY;
      if(!moving && Math.hypot(dx,dy)<5)return;
      moving=true;
      btn.classList.add('dragging');
      btn.firstElementChild.style.transform='translate('+dx+'px,'+dy+'px)';
      target?.classList.remove('over');
      target=document.elementFromPoint(move.clientX,move.clientY)?.closest('.scene path:not(.locked)');
      target?.classList.add('over');
    };
    btn.onlostpointercapture=()=>{
      btn.onpointermove=null;
      btn.classList.remove('dragging');
      btn.firstElementChild.style.transform='';
      target?.classList.remove('over');
    };
    btn.onpointerup=up=>{
      btn.onlostpointercapture();
      if(moving && target) place(target);
    };
  }

  for(let i=0;i<4;i++){
    const btn=document.createElement('button');
    fill(btn);
    btn.onpointerdown=drag;
    btn.onclick=e=>{if(e.detail===0)select(btn);};
    tray.append(btn);
  }
  $('.placed').textContent='0 / '+n*n+' parça';
  frame.querySelectorAll('path').forEach(slot=>{
    slot.onclick=()=>place(slot);
    slot.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); place(slot); }
    };
  });
  select(tray.firstElementChild);
}
