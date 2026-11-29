/* faces.js — شكل الولد (J) والشايب (K) الجديد للكوتشينة
   ضعه جنب index.html وضيف السطر ده في آخر الصفحة، بعد </script> الأساسي مباشرة:
   <script src="faces.js"></script>                                                   */
(function(){
const NS='http://www.w3.org/2000/svg';
const IMGS={
 kimg:{w:305,h:534,href:'face-k.png',pip:[57,65,100]},
 jimg:{w:266,h:429,href:'face-j.png',pip:[43.5,52.5,95]}
};
const defs=document.querySelector('svg defs');
Object.keys(IMGS).forEach(id=>{
  if(document.getElementById(id))return;
  const im=document.createElementNS(NS,'image');
  im.setAttribute('id',id);im.setAttribute('width',IMGS[id].w);im.setAttribute('height',IMGS[id].h);
  im.setAttribute('href',IMGS[id].href);defs.appendChild(im);
});
const oldCardEl=cardEl;
window.cardEl=cardEl=function(c,back){
  if(back||(c[0]!==11&&c[0]!==13))return oldCardEl(c,back);
  const e=oldCardEl(c,false);               // الإطار والأرقام والزوايا زي ما هي
  const su=c[1],id=c[0]===13?'kimg':'jimg',m=IMGS[id];
  const qc=(su===1||su===2)?'#cd0a0a':'#000';
  const [x,y,z]=m.pip;
  const pip='<use href="#s'+su+'" x="'+(x-z/2)+'" y="'+(y-z/2)+'" width="'+z+'" height="'+z+'"/>';
  const face='<svg x="17" y="12.7" width="66" height="116.6" viewBox="0 0 '+m.w+' '+m.h+'" preserveAspectRatio="none">'
    +'<use href="#'+id+'"/><g style="color:'+qc+'">'+pip
    +'<g transform="rotate(180 '+m.w/2+' '+m.h/2+')">'+pip+'</g></g></svg>'
    +'<rect x="17" y="12.7" width="66" height="116.6" fill="none" stroke="#000" stroke-width=".7"/>';
  // نشيل الرسم القديم للولد/الشايب ونحط الصورة مكانه (نحافظ على الأرقام في الزوايا)
  const svg=e.querySelector('svg');
  const keep=[...svg.children].filter(n=>n.tagName==='text'||(n.tagName==='use'&&n.getAttribute('width')==='12')||(n.tagName==='g'&&n.getAttribute('transform')==='rotate(180 50 71)'&&n.querySelector('text')));
  svg.innerHTML='';keep.forEach(n=>svg.appendChild(n));
  svg.insertAdjacentHTML('beforeend',face);
  return e;
};
if(typeof buildFan==='function')buildFan();
})();
