const game = document.body.dataset.game;
const board = $('.board'), feedback = $('.feedback');
const randomInt = (min,max) => min+Math.floor(Math.random()*(max-min+1));
function shuffle(items) {
  const result = [...items];
  for(let i=result.length-1;i>0;i--) {
    const j=randomInt(0,i);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
const pick = items => items[randomInt(0,items.length-1)];
const range = length => Array.from({length},(_,i)=>i);
let current, score, total, missed, order, timeout, timer, started, moves;
const isFast = game==='hizli-islem';
const isMemory = game==='hafiza-kartlari';
const isLab = game==='bilim-laboratuvari';
const lastBest = 'rekor-'+game;

function statusBar(completed) {
  $('.round').textContent = isMemory ? moves+' hamle' : 'Tur '+Math.min(current+1,total)+' / '+total;
  $('#score').textContent = score+' / '+total;
  $('.track div').style.width = completed*100/total+'%';
}
function begin() {
  clearInterval(timer); clearTimeout(timeout);
  current=score=moves=started=0;
  total = isFast ? 10 : 8;
  order = shuffle(range(total));
  nextRound();
}
function nextRound(){
  if(current===total){ finish(); return; }
  feedback.innerHTML='';
  feedback.className='feedback';
  missed=false;
  statusBar(current);
  board.innerHTML='';
  const run = {
    'sekil-oruntuleri':patterns,
    'gezegen-avi':planets,
    'hizli-islem':math,
    'hafiza-kartlari':memory,
    'farkli-olani-bul':odd,
    'bilim-laboratuvari':lab,
    'kup-sayma':cubes,
    'sayi-dizileri':sequences
  };
  // Yeni etkinlikler kendi HTML sayfalarında playRound işlevini yükler.
  (run[game] ?? playRound)();
}
function finish() {
  clearInterval(timer);
  feedback.innerHTML='';
  tone([523,659,784,1046]);
  const seconds = elapsed();
  const old = read(lastBest,null);
  const best = isMemory ? Math.min(moves,old??Infinity) : Math.max(score,old??0);
  save(lastBest,best);
  const summary = game==='parca-birlestirme' ?
    total+' resmi tamamladın. '+score+' tanesini hatasız birleştirdin.<br>En iyi sonucun '+best+' yıldız.' :
    game==='terazi' ?
    total+' turda dengeyi sağladın. '+score+' turda hedefi hiç aşmadın.<br>En iyi sonucun '+best+' yıldız.' :
    isMemory ?
    moves+' hamlede tüm çiftleri buldun!<br>En iyi sonucun '+best+' hamle.' :
    (isFast ? seconds+' saniyede bitirdin.<br>' : '')+total+' sorudan '+score+' tanesini ilk denemede bildin.<br>En iyi sonucun '+best+' yıldız.';
  board.innerHTML=`<div class="result"><div class="cup">🏆</div><h2>Tebrikler, Enes!</h2><p>${summary}</p>
    <div class="actions"><button class="primary">${icon('again')}Tekrar Oyna</button><a href="../gezegen.html">Diğer Oyunlar</a></div></div>`;
  $('.result button').onclick=begin;
}
function advance() {
  current++;
  nextRound();
}
function correct(message,selected) {
  if(!missed) score++;
  statusBar(current+1);
  if(selected) selected.classList.add('right');
  board.querySelectorAll('button').forEach(btn=>btn.disabled=true);
  tone([523,784]);
  feedback.className='feedback good';
  feedback.innerHTML='<p>'+message+'</p>';
  if(isFast){
    if(current+1===total) clearInterval(timer);
    timeout=setTimeout(advance,400);
  }else{
    const btn=document.createElement('button');
    btn.className='primary';
    btn.innerHTML=(current===total-1?'Sonucu Gör':'Sonraki Tur')+icon('back');
    btn.onclick=advance;
    feedback.append(btn);
  }
}
function wrong(message,button) {
  missed=true;
  button.classList.add('wrong');
  button.disabled=true;
  tone([300,220]);
  feedback.className='feedback hint';
  feedback.textContent=message;
}
function question(text,content='',caption=''){
  board.innerHTML=`<h2>${text}</h2>${caption?'<p class="caption">'+caption+'</p>':''}${content}`;
}
function options(values,answer,explanation,hint,render=String,style='') {
  const group=document.createElement('div');
  group.className='choices '+style;
  values.forEach(value=>{
    const b=document.createElement('button');
    b.innerHTML=render(value);
    b.onclick=()=>{
      if(isFast && !started) {
        started=Date.now();
        timer=setInterval(()=>{if($('.clock')) $('.clock').textContent=elapsed()+' sn';},250);
      }
      if(value===answer) correct(explanation,b);
      else wrong(hint,b);
    };
    group.append(b);
  });
  board.append(group);
}
function numericOptions(answer,explanation,hint,step=2) {
  const values=new Set([answer]);
  for(const d of shuffle([step,-step,1,-1,2,-2,3,-3,4,5])) {
    if(answer+d>=0) values.add(answer+d);
    if(values.size===4) break;
  }
  options(shuffle(values),answer,explanation,hint);
}
function series(values,render=String){
  return '<div class="series">'+values.map(value=>'<div>'+render(value)+'</div>').join('')+'<div class="missing">?</div></div>';
}

// Şekil örüntüleri
const solids=[
  ['daire','#fa596d','M32 4a28 28 0 1 0 .1 0'],
  ['kare','#7050f0','M13 6H51Q58 6 58 13V51Q58 58 51 58H13Q6 58 6 51V13Q6 6 13 6'],
  ['üçgen','#11bf9f','M28 7Q32 0 36 7L62 52Q65 59 58 59H6Q-1 59 2 52Z'],
  ['yıldız','#ffb52d','M32 1L42 21 63 24 48 39 51 61 32 50 13 61 16 39 1 24 22 21Z'],
  ['altıgen','#269cf2','M32 1L59 17V47L32 63 5 47V17Z']
];
function shape(i) {
  const [label,color,path]=solids[i];
  return `<svg viewBox="0 0 64 68" role="img" aria-label="${label}"><path fill="${color}" d="${path}" transform="translate(0,4)" style="filter:brightness(.81)"/><path fill="${color}" d="${path}"/></svg>`;
}
function patterns() {
  const pattern=['01','012','001','011','0121','0012','0120','0112'][current];
  const keys=shuffle(range(5));
  const count=pattern.length===4?7:5;
  const values=range(count+1).map(i=>keys[pattern[i%pattern.length]]);
  const answer=values.pop();
  question('Sırada hangi şekil var?',series(values,shape));
  const choices=shuffle([answer,...shuffle(keys.filter(i=>i!==answer)).slice(0,3)]);
  options(choices,answer,'Doğru! Her '+pattern.length+' şekilden sonra aynı sıra tekrarlanıyor.',
    'İlk '+pattern.length+' şekle bak. Bu grup kendini tekrar ediyor.',shape);
}

// Gezegen Avı
const planetData=[
  ['Merkür','Güneş’e en yakın gezegen hangisi?','Güneş Sistemi’nin en küçük gezegeni de benim.','Merkür, Güneş çevresindeki turunu 88 Dünya gününde tamamlar.'],
  ['Venüs','Güneş Sistemi’nin en sıcak gezegeni hangisi?','Gökyüzünde sabah veya akşam çok parlak görünürüm.','Venüs’ün kalın atmosferi ısıyı hapseder.'],
  ['Dünya','Yüzeyinin büyük kısmı okyanuslarla kaplı olan gezegen hangisi?','Üzerinde yaşadığın gezegeni düşün.','Dünya’nın yüzeyinin yaklaşık yüzde 71’i suyla kaplıdır.'],
  ['Mars','Kızıl Gezegen olarak bilinen gezegen hangisi?','Yüzeyimdeki paslı demir tozu bana kırmızı renk verir.','Mars, demir oksit içeren tozlar yüzünden kırmızı görünür.'],
  ['Jüpiter','Güneş Sistemi’nin en büyük gezegeni hangisi?','Atmosferimde Büyük Kırmızı Leke adlı dev bir fırtına var.','Jüpiter’in içine hacim olarak 1.300’den fazla Dünya sığabilir.'],
  ['Satürn','Buz parçalarından oluşan geniş, parlak halkalarıyla ünlü gezegen hangisi?','Etrafımdaki büyük halkayı ara.','Satürn’ün halkalarında küçük buz taneleri ve büyük buz parçaları bulunur.'],
  ['Uranüs','Neredeyse yan yatmış gibi dönen gezegen hangisi?','Güneş’e uzaklıkta yedinci sıradayım. Açık mavi görünürüm.','Uranüs’ün dönme ekseni yaklaşık 98 derece eğiktir.'],
  ['Neptün','Güneş’e en uzak gezegen hangisi?','Uranüs’ten sonraki sekizinci gezegenim.','Neptün’de bir yıl yaklaşık 165 Dünya yılı sürer.']
];
function planets() {
  const answer=order[current];
  const [,title,hint,explanation]=planetData[answer];
  question(title);
  const values=shuffle([answer,...shuffle(range(8).filter(i=>i!==answer)).slice(0,3)]);
  options(values,answer,explanation,hint,i=>`<span class="planet p${i}"></span><span>${planetData[i][0]}</span>`,'sky');
}

// Hızlı İşlem ve Sayı Dizileri
function elapsed() {return started? Math.floor((Date.now()-started)/1000):0;}
function math() {
  const type=current<2?current:pick([0,1,2,3]);
  let a=randomInt(3,9),b=randomInt(2,9);
  if(current>3 && type<2){a+=randomInt(10,40); b+=randomInt(1,10);}
  if(type===1) a+=b;
  if(type===3) a*=b;
  const answer=[a+b,a-b,a*b,a/b][type];
  const expression=a+' '+['+','−','×','÷'][type]+' '+b;
  question('İşlemin sonucunu bul.',`<div class="equation">${expression} = <span>?</span></div>`,
    '<span class="clock">'+(started?elapsed()+' sn':'İlk cevabınla süre başlar.')+'</span>');
  numericOptions(answer,expression+' = '+answer,['İki sayıyı topla.','İlk sayıdan ikinciyi çıkar.','İlk sayıyı ikinci sayı kadar tekrarlayıp topla.','İkinci sayıyla hangi sayıyı çarparsan ilk sayıyı bulursun?'][type]);
}
function sequences() {
  const step=randomInt(2,5), start=randomInt(1,7);
  const sequence=[
    [i=>start+i*step,'Her adımda '+step+' ekle.'],
    [i=>start+(5-i)*step,'Her adımda '+step+' çıkar.'],
    [i=>start+i*(step+4),'Her adımda '+(step+4)+' ekle.'],
    [i=>start*2**i,'Her sayının iki katını al.'],
    [i=>start+i*(i+1)/2,'Önce 1, sonra 2, sonra 3 ekle. Artışı her seferinde 1 büyüt.'],
    [i=>start+Math.floor(i/2)*(step+1)+(i%2)*step,'Sırayla '+step+' ve 1 ekle.'],
    [i=>(i+start)**2,'Peş peşe gelen sayıların karelerini düşün.'],
    [i=>[1,1,2,3,5,8][i]*start,'Son iki sayıyı topla.']
  ][current];
  const values=range(6).map(sequence[0]);
  const answer=values.pop();
  question('Sıradaki sayı kaç olmalı?',series(values));
  numericOptions(answer,'Doğru! '+sequence[1],sequence[1],step);
}

// Hafıza Kartları
function memory(){
  const animals=shuffle(['🦊','🐼','🐸','🦁','🐨','🐶','🐱','🐵','🐷','🐯','🐰','🐮']).slice(0,8);
  question('Aynı hayvanları eşleştir.','<div class="memory"></div>');
  let first=null, busy=false;
  shuffle([...animals,...animals]).forEach((face,i)=>{
    const b=document.createElement('button');
    const label='Kart '+(i+1);
    b.setAttribute('aria-label',label);
    b.innerHTML='<span aria-hidden="true">?</span>';
    b.onclick=()=>{
      if(busy || b===first) return;
      b.classList.add('open');
      b.textContent=face;
      b.setAttribute('aria-label',label+' '+face);
      if(!first) {first=b; tone([520]); return;}
      moves++;
      if(first.textContent===face){
        tone([523,784]);
        for(const tile of [first,b]) {tile.disabled=true; tile.classList.add('match');}
        first=null;
        score++;
        if(score===total) timeout=setTimeout(finish,600);
      }else{
        busy=true; tone([380]);
        timeout=setTimeout(()=>{
          for(const tile of [first,b]){
            tile.classList.remove('open');
            tile.textContent='?';
            tile.setAttribute('aria-label',tile.getAttribute('aria-label').split(' ').slice(0,2).join(' '));
          }
          first=null;
          busy=false;
        },800);
      }
      statusBar(score);
    };
    $('.memory').append(b);
  });
}

// Farklı Olanı Bul
function odd(){
  const pairs=[['☀️','🌙'],['🐯','🦁'],['🍊','🍑'],['🎈','🍎'],['🌍','🌎'],['😄','😁'],['🕑','🕒'],['🌖','🌔']];
  const [normal,different]=shuffle(pairs[current]);
  const size=3+Math.floor(current/2);
  const target=randomInt(0,size*size-1);
  question('Hangisi diğerlerinden farklı?',`<div class="odd" style="--size:${size}"></div>`);
  range(size*size).forEach(i=>{
    const b=document.createElement('button');
    b.textContent=i===target?different:normal;
    b.onclick=()=>{
      if(i===target) correct('Harika, farkı yakaladın!',b);
      else wrong('Bir daha bak. Sadece bir tanesi farklı.',b);
    };
    $('.odd').append(b);
  });
}

// Bilim Laboratuvarı
const samples=[
  ['Elma','🍎',true,'Elmanın içindeki küçük hava boşlukları, ortalama yoğunluğunu sudan az yapar.'],
  ['Granit taşı','🪨',false,'Granit sudan daha yoğundur.'],
  ['Buz küpü','🧊',true,'Su donarken genleşir. Buz, sıvı sudan daha az yoğundur.'],
  ['Çelik anahtar','🔑',false,'Çelik, sudan daha yoğundur.'],
  ['Kuru çam kütüğü','🪵',true,'Kuru çam ağacının yapısında hava boşlukları bulunur. Ortalama yoğunluğu sudan azdır.'],
  ['Altın yüzük','💍',false,'Altın sudan çok daha yoğundur. Yüzüğün ortasındaki boşluğa su dolar.'],
  ['Şişirilmiş top','⚽',true,'İçindeki hava, topun ortalama yoğunluğunu sudan az yapar.'],
  ['Demir vida','🔩',false,'Demirin yoğunluğu suyun yoğunluğundan fazladır.']
];
function lab(){
  const [item,face,floats,explanation]=samples[order[current]];
  question(item+' suda yüzer mi, batar mı?',`
    <div class="tank"><span class="sample">${face}</span><div class="water"></div></div>
    <div class="choices predictions"><button>Yüzer</button><button>Batar</button></div>`,'Cismi suya bırakmadan önce tahmin et.');
  const buttons=board.querySelectorAll('.predictions button');
  const answer=floats?0:1;
  buttons.forEach((button,i)=>{
    button.onclick=()=>{
      missed=i!==answer;
      buttons.forEach(b=>b.disabled=true);
      button.classList.add('chosen');
      tone([490,340]);
      $('.sample').classList.add(floats?'floats':'sinks');
      timeout=setTimeout(()=>{
        if(missed) button.classList.add('wrong');
        correct(item+(floats?' yüzer. ':' batar. ')+explanation,buttons[answer]);
      },1050);
    };
  });
}

// Küp Sayma. Her sırada arkadaki sütunlar öndekilerden alçak olamaz.
function blocks(columns) {
  const palette=[['#ffbd41','#ff9027','#ffe289'],['#935cf8','#6b41d4','#c5a3ff'],
    ['#23bbeb','#158cde','#87e5ff'],['#1bce9f','#0aab8d','#75f8cd']];
  let paths='';
  const height=columns[0][0]*40,width=columns[0].length,depth=columns.length;
  for(let row=0;row<depth;row++){
    for(let col=0;col<width;col++){
      for(let z=0;z<columns[row][col];z++){
        const [left,right,top]=palette[z];
        const x=(depth+col-row-1)*36+3, y=(col+row)*18+height-z*40+3;
        paths+=`<g transform="translate(${x} ${y})" stroke="white" stroke-width="2" stroke-linejoin="round">
        <path d="M0 0l36 18v-40L0-40Z" fill="${left}"/>
        <path d="M36 18L72 0v-40L36-22Z" fill="${right}"/>
        <path d="M0-40L36-58L72-40L36-22Z" fill="${top}"/></g>`;
      }
    }
  }
  return `<svg class="cubes" viewBox="0 -19 ${(depth+width)*36+6} ${height+(depth+width)*18+8}" role="img" aria-label="Renkli birim küpler">${paths}</svg>`;
}
function cubes(){
  const stages=[
    [[1,1],[1,0]],
    [[2,1],[1,1]],
    [[2,2,1],[2,1,0]],
    [[3,2,1],[2,1,1]],
    [[3,3,2],[2,1,1],[1,0,0]],
    [[3,3,2],[3,2,1],[2,1,1]],
    [[4,3,2],[3,2,2],[2,2,1]],
    [[4,4,3,2],[4,3,2,1],[3,2,1,1]]
  ];
  let stack=stages[current];
  if(randomInt(0,1)) stack=stack[0].map((_,i)=>stack.map(row=>row[i]));
  const heights=stack.flat();
  const counts=range(heights[0]).map(z=>heights.filter(h=>h>z).length);
  const sum=heights.reduce((a,b)=>a+b,0);
  question('Burada toplam kaç küp var?',blocks(stack),'Görünmeyen küpleri de say. Küplerin altında boşluk yok.');
  numericOptions(sum,'Katları alttan üste sayalım. '+counts.join(' + ')+(counts.length>1?' = '+sum:' küp var.'),
    'Her renk bir kat. En alt katta '+counts[0]+' küp var.');
}
$('.restart').onclick=begin;
begin();
