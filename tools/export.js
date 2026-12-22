// Hands the voice builder every line, split exactly the way the app splits it.
const {S,HOODS,hello,splitText,hashText}=require('../stories.js'),{moreOf}=require('../more.js');
const out=[...S,...S.map(moreOf).filter(Boolean),...Object.keys(HOODS).flatMap(n=>[hello(n),hello(n,true)])].map(s=>({id:s.id,h:hashText(s.t),parts:splitText(s.t)}));
console.log(JSON.stringify(out));
