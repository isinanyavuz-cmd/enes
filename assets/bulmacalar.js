// Kareli kâğıtta hücre numaraları soldan sağa, yukarıdan aşağıya artar.
function tiles(values,n,kind=''){
  return '<div class="tiles '+kind+'" style="--n:'+n+'">'+values.map(v=>'<span>'+v+'</span>').join('')+'</div>';
}
function paper(cells,n=4){
  return tiles(range(n*n).map(k=>cells.includes(k)?'<i></i>':''),n,'pixels');
}
function puzzle(id){
  const int=randomInt, mix=shuffle;
  const show=(title,content,note='')=>question(title,'<div class="demo">'+content+'</div>',note);
  function choose(answer,pool,hint,render=String,success='Harika, doğru seçimi yaptın!'){
    const choices=mix([...new Set(pool)].filter(x=>x!==answer)).slice(0,3);
    options(mix([answer,...choices]),answer,success,hint,render,'quiz');
  }
  function number(answer,hint,why){
    numericOptions(answer,why||'Doğru cevap '+answer+'.',hint);
  }
  const sample=(n,k)=>mix(range(n)).slice(0,k);
  const symbols=mix(['🔵','🔺','🟩','⭐','💜','🌸']);
  const a=int(2,8),b=int(1,6),c=int(1,5);
  const cells=sample(16,4+Math.floor(current/2));
  const flip=k=>k+3-2*(k%4);
  const turn=k=>4*(k%4)+3-Math.floor(k/4);
  const key=arr=>[...new Set(arr)].sort((x,y)=>x-y).join(',');
  function gridAnswer(arr,hint,n=4,extras=[]){
    const goal=key(arr);
    const wrong=arr.flatMap(x=>range(n*n).filter(y=>!arr.includes(y)).map(y=>key(arr.map(z=>z===x?y:z))));
    const choices=[...new Set([...extras.map(key),...mix(wrong)])].filter(x=>x!==goal).slice(0,3);
    choose(goal,choices,hint,x=>paper(x.split(',').map(Number),n));
  }
  switch(id){
    case 2:{
      const step=pick([1,2]);
      const matrix=range(9).map(i=>symbols[(i%3+step*Math.floor(i/3))%3]);
      const k=pick([4,5,7,8]), answer=matrix[k];
      matrix[k]='?';
      show('Tabloda hangi şekil eksik?',tiles(matrix,3));
      choose(answer,symbols,'Her satır ve sütunda üç farklı şekil olmalı.');
      break;
    }
    case 3:{
      const [x,y]=symbols;
      const count=int(1,2),plus=int(1,2);
      const change=current%2===0;
      const example=x.repeat(count+plus);
      const answer=y.repeat(count+plus);
      const start=change?y:symbols[2];
      const group=change?x.repeat(count):x.repeat(count)+' '+symbols[2].repeat(count);
      show('Aynı kuralı uygula.',group+' → '+(change?example:symbols[2].repeat(count)+' '+x.repeat(count))+'<br>'+ (change?start.repeat(count):y.repeat(count)+' '+symbols[3].repeat(count))+' → ?');
      if(change)choose(answer,range(4).map(i=>y.repeat(i+1)),'İlk satırda kaç şekil eklendi?');
      else {
        const pair=(u,v)=>u.repeat(count)+' '+v.repeat(count);
        choose(pair(symbols[3],y),[pair(y,symbols[3]),pair(y,y),pair(symbols[3],symbols[3])],'İki grup yer değiştiriyor.');
      }
      break;
    }
    case 4:{
      const start=pick(range(4)), step=pick([1,3]), arrows=['⬆','➡','⬇','⬅'];
      const seq=range(9).map(i=>arrows[(start+(i%3+Math.floor(i/3))*step)%4]);
      const answer=seq[8];seq[8]='?';
      show('Deseni hangi ok tamamlar?',tiles(seq,3));
      choose(answer,arrows,'Sağa veya aşağı giderken ok hep aynı yönde çeyrek tur dönüyor.');
      break;
    }
    case 6: case 7: case 8:{
      const times=pick([1,2,3]);
      const rotate=arr=>arr.map(turn);
      const parts=id===8?sample(8,4).map(x=>4*Math.floor(x/2)+x%2):cells;
      const variants=[parts,rotate(parts),rotate(rotate(parts)),rotate(rotate(rotate(parts)))];
      const mirrored=parts.map(flip);
      const answer=id===6?variants[times]:id===7?mirrored:[...parts,...mirrored];
      show(id===6?'Saat yönünde '+times*90+'° döndür.':id===7?'Sağdaki aynada nasıl görünür?':'Simetriyi tamamla.',paper(parts),id===8?'Ortadaki dikey çizgiyi simetri ekseni olarak kullan.':'');
      gridAnswer(answer,id===6?'Her 90° için üst kenarı sağa taşı.':'Soldaki ilk sütun sağdaki son sütuna karşılık gelir.',4,id===8?[]:mix([...variants,mirrored]));
      break;
    }
    case 9: case 10:{
      const first=cells.slice(0,3);
      const other=[cells[0],...cells.slice(3)];
      if(id===9){
        show('Şeffaf kâğıtları üst üste koy.',paper(first)+' + '+paper(other),'Kâğıtları çevirmeden köşelerini hizala.');
        gridAnswer(cells,'İki kâğıttaki bütün boyalı kareler görünür.');
      }else{
        const cut=sample(9,4);
        show('Hangi parça kareyi tamamlar?',paper(cut,3),'Parçaları döndürmeden boşlukları doldur.');
        gridAnswer(range(9).filter(i=>!cut.includes(i)),'Boyalı kareler çakışmamalı.',3);
      }
      break;
    }
    case 11:{
      const paths=['M8 8L72 72','M8 72L72 8','M8 8H72','M8 72H72','M8 8V72','M72 8V72','M40 8V72','M8 40H72'];
      const draw=s=>'<svg viewBox="0 0 80 80"><path d="'+s.split('').map(i=>paths[i]).join('')+'" fill="none" stroke="#6240ce" stroke-width="6" stroke-linecap="round"/></svg>';
      const all=sample(8,4);
      show('Çizgiler birleşince ne oluşur?',draw(all.slice(0,2).join(''))+' + '+draw(all.slice(2).join('')));
      choose(all.join(''),all.map(x=>all.map(y=>y===x?pick(range(8).filter(z=>!all.includes(z))):y).join('')),'İki çizimdeki dört çizgiyi de ara.',draw);
      break;
    }
    case 13: case 15:{
      const faces=mix([1,2,3,4,5,6]);
      const top=int(0,3),bottom=int(0,3);
      const net=range(12).map(i=>i===top?faces[4]:i===bottom+8?faces[5]:i>=4&&i<8?faces[i-4]:'');
      const k=id===13?int(0,5):int(0,3);
      const opposite=k<4?(k+2)%4:9-k;
      if(id===13){
        show(faces[k]+' sayısının karşısında hangi yüz var?',tiles(net,4,'net'),'Açılımı zihninde katla.');
        choose(faces[opposite],faces.filter(x=>x!==faces[k]),'Şeritte iki adım arayla duran yüzler karşılıklıdır. Üst ve alt kapak da bir çifttir.');
      }else{
        // Dört yan yüzün iki farklı kenarında birer kapak bulunmalı.
        const strip=[4,5,6,7];
        const rotate=arr=>arr.map(turn);
        const orient=arr=>range(current%4).reduce(rotate,arr);
        const valid=orient([...strip,top,bottom+8]);
        const bad=[];
        for(const offset of [0,8]){
          for(let u=0;u<4;u++)for(let v=u+1;v<4;v++){
            bad.push(key(orient([...strip,offset+u,offset+v])));
          }
        }
        question('Hangisi bir küp açılımıdır?', '', 'Kareleri katladığında altı yüz de kapanmalı. İki kare üst üste gelmemeli.');
        choose(key(valid),bad,'Dört karelik şeridin iki ayrı tarafında birer kapak ara.',s=>paper(s.split(',').map(Number)));
      }
      break;
    }
    case 14:{
      const heights=[int(2,3),int(1,2),int(1,2)];
      const stack=[heights,[1,1,1]];
      show('Önden bakınca ne görürsün?',blocks(stack),'Turuncu küplerin açık renkli sol yüzlerine tam karşıdan bak.');
      const profile=h=>range(9).filter(i=>3-Math.floor(i/3)<=h[i%3]);
      gridAnswer(profile(heights),'Önden bakınca derinlik kaybolur. Her sütunun en yüksek küpünü bul.',3,
        range(3).map(i=>profile(heights.map((h,j)=>i===j?h%3+1:h))));
      break;
    }
    case 16:{
      const holes=sample(8,current<4?1:2).map(i=>Math.floor(i/2)*4+i%2);
      show('Kâğıt açılınca delikler nerede olur?',paper(holes),'Sağ yarıyı sola katladık. Mor karelerden iki katı da deldik.');
      gridAnswer([...holes,...holes.map(flip)],'Her delik açıldığında sağ tarafta da aynalanır.');
      break;
    }
    default: morePuzzles(id,{show,choose,number,gridAnswer,symbols,cells,a,b,c});
  }
}

function morePuzzles(id,{show,choose,number,gridAnswer,symbols,cells,a,b,c}){
  const [x,y,z]=symbols;
  const two=arr=>arr.join(' ');
  switch(id){
    case 17:{
      const shapes=['M8 70V30L40 5L72 30V70H50V48H31V70Z','M8 70V30L40 5L72 30V70H50V48H31V70ZM55 20V6H65V26Z','M8 70V30L40 5L72 30V70Z','M8 70V30L40 5L72 30V70H30V48H16V70Z','M8 70V30L40 5L72 30V70H64V48H50V70Z'];
      const draw=(i,color)=>'<svg viewBox="0 0 80 80"><path fill="'+color+'" d="'+shapes[i]+'"/></svg>';
      const i=order[current]%5;
      show('Evin gölgesini bul.',draw(i,'#ff8747'));
      choose(i,range(5),'Kapının konumuna ve bacaya bak.',j=>draw(j,'#302953'));
      break;
    }
    case 18:{
      const count=randomInt(3,9);
      const group=shuffle([...Array(count).fill(x),...range(16-count).map(()=>pick([y,z]))]);
      show('Kaç tane '+x+' var?',tiles(group,4));
      number(count,'Her satırı ayrı sayıp sonuçları topla.');
      break;
    }
    case 19:
      show('Aynı dizilimi bul.',paper(cells));
      gridAnswer(cells,'Boyalı kareleri satır satır karşılaştır.');
      break;
    case 20:{
      const first=range(9).map(()=>pick(symbols)),second=[...first],i=randomInt(0,8);
      second[i]=pick(symbols.filter(v=>v!==first[i]));
      show('Sağdaki resimde değişen kareye dokun.',tiles(first,3,'small')+tiles(second,3,'small'));
      const right=board.querySelector('.tiles:last-child');
      [...right.children].forEach((cell,k)=>{
        const button=document.createElement('button');
        button.textContent=cell.textContent;
        button.onclick=()=>k===i?correct('İki resim arasındaki farkı buldun!',button):wrong('Aynı sıradaki kareleri karşılaştır.',button);
        cell.replaceWith(button);
      });
      break;
    }
    case 21: case 31:{
      const visual=id===21;
      const digits=shuffle(range(10)).slice(0,3+Math.floor(current/2));
      if(!digits[0]) digits.reverse();
      const code=digits.join('');
      const test=visual?paper(cells):code;
      show('Aklında tut!',test,'Hazır olduğunda gizle ve hatırladığını seç.');
      const hide=document.createElement('button');
      hide.className='primary';hide.textContent='Gizle';
      hide.onclick=()=>{
        question(visual?'Hangi deseni gördün?':'Hangi sayıyı gördün?');
        if(visual)gridAnswer(cells,'Boyalı karelerin konumunu düşün.');
        else choose(code,digits.map((_,i)=>{
          const d=[...digits],j=(i+1)%d.length;
          [d[i],d[j]]=[d[j],d[i]];
          return d.join('');
        }),'Rakamların sırasını hatırla.');
      };
      board.append(hide);
      break;
    }
    case 22:{
      const nums=shuffle([1,2,3,4]);
      const solution=range(16).map(i=>nums[(i%4+[0,2,1,3][Math.floor(i/4)])%4]);
      const blanks=shuffle(range(4)).map((v,i)=>4*i+v);
      function fill(){
        const pos=blanks[0];
        show('Mini Sudoku’yu tamamla.',tiles(solution.map((v,i)=>i===pos?'?':blanks.includes(i)?'':v),4,'sudoku'),'Her satır, sütun ve kalın çizgili kutuda 1’den 4’e kadar her sayı bir kez yer alır.');
        const group=document.createElement('div');group.className='choices';
        for(let n=1;n<=4;n++){
          const button=document.createElement('button');button.textContent=n;
          button.onclick=()=>{
            if(n!==solution[pos])return wrong('Soru işaretinin olduğu satırda hangi sayı eksik?',button);
            blanks.shift();
            if(blanks.length){tone();feedback.textContent='';fill();}
            else {board.querySelector('.sudoku').outerHTML=tiles(solution,4,'sudoku');correct('Dört boşluğu da doldurdun!',button);}
          };
          group.append(button);
        }
        board.append(group);
      }
      fill();break;
    }
    case 23: case 28:{
      const encrypt=id===23;
      const chars=encrypt?symbols.slice(0,4):shuffle(['A','L','M','E']);
      const digits=shuffle([1,2,3,4]);
      const keys=chars.map((v,i)=>v+'='+digits[i]).join('　');
      const word=encrypt?shuffle(chars).slice(0,3):pick(['ELMA','ALEM','LALE','MAMA','EMEL']);
      const encode=s=>[...s].map(v=>digits[chars.indexOf(v)]).join('');
      const goal=encrypt?encode(word):word;
      show(encrypt?'Şekillerin kodunu bul.':'Şifreli kelimeyi çöz.',encrypt?two(word):encode(word),keys);
      choose(goal,[...goal].map((v,i)=>goal.slice(0,i)+pick((encrypt?digits:chars).filter(n=>String(n)!==v))+goal.slice(i+1)),'Anahtarı kullanarak soldan sağa ilerle.');
      break;
    }
    case 24:{
      const weight=a*2+b;
      show('Terazi dengede. '+x+' kaç gram?',x+' '+x+' + '+b+' g　⚖️　'+weight+' g');
      number(a,'Önce '+b+' gramı çıkar, kalanı ikiye böl.',weight+' − '+b+' = '+2*a+'. İki eşit parçanın her biri '+a+' gram.');
      break;
    }
    case 25:{
      const start=randomInt(0,15),path=[];
      let pos=start,prev=-1;
      for(let i=0;i<3+Math.floor(current/2);i++){
        const [delta,arrow]=pick([[1,'→'],[-1,'←'],[4,'↓'],[-4,'↑']].filter(([d])=>pos+d!==prev&&pos+d>=0&&pos+d<16&&(Math.abs(d)===4||Math.floor(pos/4)===Math.floor((pos+d)/4))));
        prev=pos;pos+=delta;path.push(arrow);
      }
      show('Okları izleyince hangi kareye ulaşırsın?',tiles(range(16).map(i=>i===start?'★':i+1),4)+'<strong>'+two(path)+'</strong>','Yıldızdan başla. Her ok için bir kare ilerle.');
      choose(pos,range(16),'Her okta yalnızca bir adım at.',i=>i===start?'★':String(i+1));
      break;
    }
    case 26:{
      const extra=randomInt(1,a+b-1);
      show('Eşitliği hangi sayı sağlar?',a+' + '+b+' = ? + '+extra);
      number(a+b-extra,'Önce eşitliğin sol tarafını hesapla.','İki taraf da '+(a+b)+' eder.');
      break;
    }
    case 27:{
      const [f,g]=shuffle(['🍎','🍓','🍋','🍇','🍉']);
      show('Meyvelerin değerini bul.',f+' + '+f+' = '+2*a+'<br>'+f+' + '+g+' = '+(a+b)+'<br>'+g+' + '+g+' = ?');
      number(2*b,'İlk toplamın yarısı bir '+f+' eder.',f+' = '+a+' ve '+g+' = '+b);
      break;
    }
    case 29:{
      const m=1+Math.floor(current/3),machine=n=>n*m+c;
      show('Makineden ne çıkar?', '2 → ⚙️ → '+machine(2)+'<br>4 → ⚙️ → '+machine(4)+'<br>'+(a+3)+' → ⚙️ → ?');
      number(machine(a+3),'Girdi 2 artınca çıktı kaç artıyor?',m===1?'Makine '+c+' ekliyor.':'Makine '+m+' ile çarpıp '+c+' ekliyor.');
      break;
    }
  }
}
