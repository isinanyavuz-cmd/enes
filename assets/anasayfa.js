const categories = {'Tümü':'grid','Görsel':'brain','Uzamsal / yön':'again','Dikkat':'focus','Sözel / şifre':'star','Sayısal':'math','Bilim':'flask'};
const games = [
  ["Şekil Örüntüsü", "Görsel", "sekil-oruntuleri", 0],
  ["Şekil Tablosu", "Görsel", "sekil-tablosu", "🎨"],
  ["Şekil Benzetmesi", "Görsel", "sekil-benzetmesi", "🧩"],
  ["Desen Tamamlama", "Görsel", "desen-tamamlama", "🌀"],
  ["Farklı Olan", "Görsel", "farkli-olani-bul", 4],
  ["Döndürme", "Uzamsal / yön", "dondurme", "🔄"],
  ["Ayna Görüntüsü", "Uzamsal / yön", "ayna-goruntusu", "🪞"],
  ["Simetri", "Uzamsal / yön", "simetri", "🦋"],
  ["Şeffaf Kâğıt", "Uzamsal / yön", "seffaf-kagit", "💎"],
  ["Parça Birleştirme", "Uzamsal / yön", "parca-birlestirme", "🧩"],
  ["Üst Üste Çizgiler", "Uzamsal / yön", "ust-uste-cizgiler", "✏️"],
  ["Küp Sayma", "Uzamsal / yön", "kup-sayma", 6],
  ["Küpün Yüzünü Bul", "Uzamsal / yön", "kupun-yuzunu-bul", "🎲"],
  ["Küp Görünümü", "Uzamsal / yön", "kup-gorunumu", "📦"],
  ["Küp Açılımı", "Uzamsal / yön", "kup-acilimi", "🧊"],
  ["Katlama", "Uzamsal / yön", "katlama", "📄"],
  ["Gölge Bulma", "Dikkat", "golge-bulma", "👻"],
  ["Şekil Sayma", "Dikkat", "sekil-sayma", "🔺"],
  ["Aynısını Bul", "Dikkat", "aynisini-bul", "🔍"],
  ["Farkı Bul", "Dikkat", "farki-bul", "👀"],
  ["Görsel Hafıza", "Dikkat", "gorsel-hafiza", "🧠"],
  ["Mini Sudoku", "Sözel / şifre", "mini-sudoku", "🔢"],
  ["Şekil Şifresi", "Sözel / şifre", "sekil-sifresi", "🔐"],
  ["Terazi", "Sözel / şifre", "terazi", "⚖️"],
  ["Ok Yolu", "Sözel / şifre", "ok-yolu", "🧭"],
  ["Eşitlik", "Sayısal", "esitlik", "🟰"],
  ["Meyveli İşlem", "Sayısal", "meyveli-islem", "🍓"],
  ["Şifre Çözme", "Sayısal", "sifre-cozme", "🔑"],
  ["Sayı Makinesi", "Sayısal", "sayi-makinesi", "⚙️"],
  ["Sayı Örüntüsü", "Sayısal", "sayi-dizileri", 7],
  ["Sayı Hafızası", "Sayısal", "sayi-hafizasi", "💭"],
  ["Gezegen Avı", "Bilim", "gezegen-avi", 1],
  ["Hızlı İşlem", "Sayısal", "hizli-islem", 2],
  ["Hafıza Kartları", "Dikkat", "hafiza-kartlari", 3],
  ["Bilim Laboratuvarı", "Bilim", "bilim-laboratuvari", 5]
].map(([name,category,id,cover],index)=>({name,category,id,cover,index}));
function picture(g){
  if(typeof g.cover==='number') return `<img src="assets/kapak-${g.cover}.webp" alt="" width="828" height="462">`;
  return `<div class="art" aria-hidden="true" style="--h:${(g.index*97+150)%360}"><i>✦</i><span>${g.cover}</span><i>✦</i></div>`;
}
const favorites = new Set(read('favoriler',[]));
let filter = 'Tümü', onlyFavorites = false;
const chips = $('.filters'), grid = $('.cards');
Object.entries(categories).forEach(([label,symbol]) => {
  const btn = document.createElement('button');
  btn.innerHTML = icon(symbol)+label;
  btn.onclick = () => {filter = label; tone(); render();};
  chips.append(btn);
});
function favLabel(game) {
  return game.name + (favorites.has(game.id)?' oyununu favorilerden çıkar':' oyununu favorilere ekle');
}
function render() {
  $('#favorites').setAttribute('aria-pressed',onlyFavorites);
  $('#list-title').firstChild.nodeValue = onlyFavorites?'Favorilerim':'Oyunlar';
  [...chips.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===filter));
  const shown = games.filter(g=>(!onlyFavorites || favorites.has(g.id)) && (filter==='Tümü'||g.category===filter));
  $('#total').textContent = shown.length;
  grid.innerHTML = shown.map(g=>`
    <article class="card">
      <a class="launch" href="oyunlar/${g.id}.html">
        <div class="cover">${picture(g)}</div>
        <div class="details">
          <div><h3>${g.name}</h3><span class="tag ${categories[g.category]}">${icon(categories[g.category])}${g.category}</span></div>
          <span class="play">${icon('play')}</span>
        </div>
      </a>
      <button class="like" aria-pressed="${favorites.has(g.id)}" aria-label="${favLabel(g)}">${icon('heart')}</button>
    </article>`).join('');
  if (!shown.length) {
    grid.innerHTML = `<div class="empty">${icon('heart')}<h3>${favorites.size?'Bu kategoride favorin yok.':'Henüz favorin yok.'}</h3><p>Sevdiğin bir oyunun kalbine dokun, burada görünsün.</p><button>Tüm oyunları göster</button></div>`;
    $('.empty button').onclick = () => $('#favorites').click();
  }
  grid.querySelectorAll('.like').forEach((btn,i)=>{
    const g = shown[i];
    btn.onclick = () => {
      if(favorites.has(g.id)) favorites.delete(g.id);
      else favorites.add(g.id);
      save('favoriler',[...favorites]);
      tone(favorites.has(g.id)?[660,880]:[440]);
      if (onlyFavorites) {render(); return;}
      btn.setAttribute('aria-pressed',favorites.has(g.id));
      btn.setAttribute('aria-label',favLabel(g));
    };
  });
}
$('#favorites').onclick = () => {
  onlyFavorites = !onlyFavorites; filter = 'Tümü'; tone(); render();
};
grid.addEventListener('click',event => {
  const a = event.target.closest('.launch');
  if(a && location.protocol==='file:') a.search = sound?'?sesli':'?sessiz';
});
$('#random').onclick = () => {
  const links = grid.querySelectorAll('a');
  if(links.length) links[Math.floor(Math.random()*links.length)].click();
  else location.href = 'oyunlar/'+games[Math.floor(Math.random()*games.length)].id+'.html'+(sound?'':'?sessiz');
};
render();
