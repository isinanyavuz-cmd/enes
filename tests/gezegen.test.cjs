// node tests/gezegen.test.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const assets=path.resolve(__dirname,'../assets');
const source=name=>fs.readFileSync(path.join(assets,name+'.js'),'utf8');
function load(game,api){
  const context=vm.createContext({document:{body:{dataset:{game}},addEventListener(){}},$:()=>null,level:0});
  const helpers=source('oyun').split('function statusBar')[0];
  vm.runInContext(helpers+source('etkinlik')+source(game),context);
  return {context,...vm.runInContext('({'+api+'})',context)};
}

const {context,pictures,wordLists,pictureClues}=load('sifre-cozme','pictures,wordLists,pictureClues');
for(const [,src] of pictures)assert.ok(fs.existsSync(path.join(assets,src+'.webp')),src);
for(const [level,words] of wordLists.entries()){
  context.level=level;
  assert.ok(new Set(words).size>=8);
  for(const word of words){
    assert.equal(word.length,3+level);
    const clues=pictureClues(word);
    assert.equal(new Set(clues.map(c=>c.name)).size,word.length);
    assert.ok(clues.every(c=>c.name!==word));
    if(level===0)assert.ok(clues.every(c=>c.n===1));
    assert.equal(clues.map(c=>c.name[level===2?c.name.length-c.n:c.n-1]).join(''),word);
  }
}

const {rollFaces,rollRoute}=load('kupun-yuzunu-bul','rollFaces,rollRoute');
const start=[0,1,2,3,4,5];
for(const [move,top] of Object.entries({near:5,far:2,left:1,right:4})){
  assert.equal(rollFaces(start,move)[0],top);
  assert.deepEqual(Array.from(Array(4).fill(move).reduce(rollFaces,start)),start);
}
for(let length=1;length<=5;length++){
  for(let i=0;i<50;i++){
    const path=rollRoute(length);
    assert.equal(path.length,length);
    const visited=new Set([start.join()]);
    const faces=path.reduce((prev,move)=>{
      const next=rollFaces(prev,move);
      visited.add(next.join());
      return next;
    },start);
    assert.equal(visited.size,length+1);
    assert.notEqual(faces[0],start[0]);
  }
}

const {buildings,silhouette,otherViews}=load('kup-gorunumu','buildings,silhouette,otherViews');
const sample=[[3,2,0],[2,1,1]];
assert.equal(silhouette(sample,'front').join(),'3,2,1');
assert.equal(silhouette(sample,'right').join(),'2,3');
assert.equal(silhouette(sample,'top').join(),'3,2,0,2,1,1');
for(const [level,layouts] of buildings.entries()){
  assert.equal(layouts.length,8);
  for(const layout of layouts){
    const grid=layout.map(row=>Array.from(row,Number));
    for(const view of ['front','right','top'].slice(0,level+1)){
      const answer=silhouette(grid,view);
      const choices=otherViews(answer,view==='top',view==='top'?grid.length:Math.max(...answer));
      assert.equal(choices.length,4);
      assert.equal(new Set(choices.map(values=>values.join())).size,4);
      assert.ok(choices.includes(answer));
    }
  }
}
console.log(wordLists.flat().length+' kelime, 250 dönüş dizisi ve 24 küp yapısı doğrulandı.');
