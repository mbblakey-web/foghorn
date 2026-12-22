// Hands the voice builder every line, split exactly the way the app splits it.
const {S,HOODS,splitText,hashText}=require('../stories.js');
const out=S.map(s=>({id:s.id,h:hashText(s.t),parts:splitText(s.t)}));
console.log(JSON.stringify(out));
