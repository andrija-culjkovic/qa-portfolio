'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ok=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'../FirstWebExam');
const file=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=file('index.html'),css=file('css/style.css'),src=file('js/script.js');
const matches=(r)=>[...html.matchAll(r)].map(m=>m[1]);
let count=0;
function check(id,title,fn){try{fn();console.log('PASS',id,title);count++}catch(e){console.error('FAIL',id,title,e.message);process.exitCode=1}}
const ids=matches(/\sid="([^"]+)"/g);
check('S01','Language, encoding and viewport',()=>{ok.match(html,/lang="sr"/);ok.match(html,/charset="UTF-8"/i);ok.match(html,/name="viewport"/)});
check('S02','Unique anchors and five main navigation destinations',()=>{
  ok.equal(ids.length,new Set(ids).size);const links=matches(/href="#([^"]+)" class="nav-link"/g);
  ok.equal(new Set(links).size,5);links.forEach(href=>ok(ids.includes(href)));
});
check('S03','Labels reference all five fields',()=>{
  const labels=matches(/<label for="([^"]+)"/g).sort();
  ok.deepEqual(labels,['email','message','name','phone','service']);
  ok.deepEqual(labels,matches(/<(?:input|textarea|select)[^>]*id="([^"]+)"/g).sort());
});
check('S04','Email type, required fields and live status',()=>{
  ok.match(html,/<input type="email"[^>]+required/);
  ok.match(html,/id="formStatus"[^>]+role="status"/);
  for(const id of ['name','email','message'])ok(new RegExp('id="'+id+'"[^>]*required').test(html));
});
check('S05','Four gallery image tags, each with alt text',()=>{
  const tags=html.match(/<img[^>]*class="gallery-image"[^>]*>/g);ok.equal(tags.length,4);
  tags.forEach(tag=>ok.match(tag,/alt="[^"]+"/));
});
check('S06','Responsive threshold and reduced motion rule present',()=>{
  ok.match(css,/max-width:\s*768px/);ok.match(css,/prefers-reduced-motion:\s*reduce/);
});
function stub(){
 const listeners={},attrs={'aria-expanded':'false'};
 return {textContent:'',addEventListener:(name,fn)=>{listeners[name]=fn},
  emit:(name,e={})=>listeners[name]?.(e),getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v,
  focus(){this.focused=true},classList:{toggle(k,v){this[k]=v}}};
}
const document=stub(),media=stub(),button=stub(),link=stub(),menu=stub(),form=stub(),status=stub();
const fields={mainNavigation:menu,contactForm:form,formStatus:status};
document.getElementById=id=>fields[id];
document.querySelector=sel=>sel==='.hamburger'?button:undefined;
menu.querySelectorAll=sel=>sel==='a'?[link]:[];
vm.runInNewContext(src,{document,window:{matchMedia:()=>media}});
function state(open){ok.equal(button.getAttribute('aria-expanded'),String(open));
  ok.equal(menu.classList.active,open);ok.equal(button.getAttribute('aria-label'),open?'Zatvori meni':'Otvori meni')}
check('J01','Open changes label, expansion and menu class',()=>{button.emit('click');state(true)});
check('J02','Selecting a destination closes the menu',()=>{link.emit('click');state(false)});
check('J03','Escape restores keyboard focus',()=>{button.emit('click');document.emit('keydown',{key:'Escape'});state(false);ok(button.focused)});
check('J04','Crossing to desktop clears mobile state',()=>{button.emit('click');media.emit('change',{matches:true});state(false)});
check('J05','Submit prevents navigation and explains demo mode',()=>{
 let stopped=false;form.emit('submit',{preventDefault:()=>{stopped=true}});ok(stopped);ok.match(status.textContent,/nije poslata/);
});
console.log(count+'/11 passed');
console.log('Observation Q01 | single-column mobile CSS:',/\.gallery-grid,[^{]*\{[^}]*flex-direction:column/.test(css));
const old=status.textContent;
form.emit('input');form.emit('change');form.emit('invalid');
console.log('Observation Q02 | success status remains after simulated input, change and invalid:', old.length>0&&old===status.textContent);
