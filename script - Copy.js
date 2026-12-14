const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>'₦'+Number(n).toLocaleString('en-NG');
const today=()=>new Date().toLocaleDateString('en-CA');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const TERMS=['First Term','Second Term','Third Term'], KEY='ysps-demo';

function seed(){
 const names=['Nursery 1','Nursery 2','Primary 1','Primary 2','JSS 1','JSS 2','SS 1','SS 2'];
 const teachers=['Mrs. Adaeze Okafor,Female','Mr. Tunde Bakare,Male','Mrs. Halima Sani,Female','Mr. Emeka Nwosu,Male'].map((x,i)=>{const [name,gender]=x.split(',');return{id:'t'+i,name,gender,phone:'0803000000'+i,email:`teacher${i+1}@ysps.example`,subjects:'English, Mathematics'}});
 const classes=names.map((name,i)=>({id:'c'+i,name,section:i<2?'Nursery':i<4?'Primary':'Secondary',fee:35000+i*5000,teacher:teachers[i]?.id||''}));
 const first=['Chioma','David','Aisha','Femi','Ngozi','Ibrahim','Temi','Chidi','Zainab','Seun','Amara','Musa','Funke','Kelechi','Hauwa','Daniel'];
 const last=['Eze','Adeyemi','Bello','Ogunleye','Obi','Yusuf','Afolabi','Okeke'];
 const students=first.map((f,i)=>({id:'s'+i,adm:'YSPS/'+String(i+1).padStart(3,'0'),first:f,last:last[i%8],gender:i%2?'Male':'Female',dob:(2022-Math.floor(i/2)*2)+'-03-15',cls:'c'+Math.floor(i/2),parent:'Mr. & Mrs. '+last[i%8],phone:'080200000'+String(i).padStart(2,'0'),address:(i+4)+' Unity Street, Lagos'}));
 const set={session:'2026/2027',term:TERMS[0],sessions:'2025/2026, 2026/2027',sections:'Nursery, Primary, Secondary',subjects:'English, Mathematics, Basic Science, Civic Education',grades:'A70, B60, C50, D45, E40, F0'};
 const attendance={}, scores={};
 classes.forEach((c,i)=>{attendance[today()+'|'+c.id]={['s'+i*2]:'Present',['s'+(i*2+1)]:i%3?'Present':'Absent'};
  scores[`${set.session}|${set.term}|${c.id}|English`]={['s'+i*2]:[30,45],['s'+(i*2+1)]:[25,38]}});
 const payments=students.filter((s,i)=>i%3).map((s,i)=>({id:'R'+(1001+i),sid:s.id,amt:20000+(i%3)*5000,date:today(),method:'Cash',session:set.session,term:set.term}));
 return{students,classes,teachers,attendance,scores,payments,set,log:['Demo data loaded']};
}
let D, page='Dashboard', q='', fc='', fs='', att={cls:'c0',date:today()}, res={cls:'c0',subject:'English'};
try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
D=D||seed();

function toast(m,bad){const t=$('#toast');t.textContent=m;t.className=bad?'bad':'';t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',2500)}
function save(msg){
 D.log=[msg,...D.log].slice(0,6);
 try{localStorage.setItem(KEY,JSON.stringify(D));toast(msg)}catch(e){toast('Could not save in this browser',true)}
}
const list=s=>s.split(',').map(x=>x.trim()).filter(Boolean);
const cls=id=>D.classes.find(c=>c.id===id)||{name:'None',section:'',fee:0};
const full=s=>s.first+' '+s.last;
const inClass=id=>D.students.filter(s=>s.cls===id);
const classOpts=()=>D.classes.map(c=>[c.id,c.name]);
const opt=(a,v)=>a.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(t)}</option>`}).join('');
const sel=(id,a,v,label)=>`<select id="${id}" aria-label="${label}">${opt(a,v)}</select>`;
const btn=(text,act,id='',c='')=>`<button type="button" class="${c}" data-act="${act}" data-id="${esc(id)}">${text}</button>`;
const table=(h,rows,empty='Nothing here yet.')=>rows.length?`<table class="list"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-h="${h[i]}">${c}</td>`).join('')}</tr>`).join('')}</table>`:`<p class="card">${empty}</p>`;
const paid=id=>D.payments.filter(p=>p.sid===id&&p.session===D.set.session&&p.term===D.set.term).reduce((a,p)=>a+p.amt,0);
const owes=s=>Math.max(0,cls(s.cls).fee-paid(s.id));
const grade=t=>list(D.set.grades).map(g=>[g[0],+g.slice(1)]).sort((a,b)=>b[1]-a[1]).find(g=>t>=g[1])?.[0]||'F';

const FORMS={
 students:()=>[['adm','Admission number'],['first','First name'],['last','Last name'],['gender','Gender',['Female','Male']],['dob','Date of birth','date'],['cls','Class (sets the section)',classOpts()],['parent','Parent/guardian name'],['phone','Parent phone (11 digits)','tel'],['address','Home address']],
 classes:()=>[['name','Class name'],['section','Section',list(D.set.sections)],['fee','Term fee (₦)','number'],['teacher','Class teacher',[['','None'],...D.teachers.map(t=>[t.id,t.name])]]],
 teachers:()=>[['name','Full name'],['gender','Gender',['Female','Male']],['phone','Phone (11 digits)','tel'],['email','Email','email'],['assigned','Assigned class',[['','None'],...classOpts()]],['subjects','Subjects (separate with commas)']]
};
function open_(html){const d=$('dialog');d.innerHTML=html+`<div class="bar">${btn('Close','close')}</div>`;if(!d.open)d.showModal()}
function form(type,id){
 const item={...D[type].find(x=>x.id===id)};
 if(type==='teachers')item.assigned=D.classes.find(c=>c.teacher===id)?.id||'';
 open_(`<h2>${id?'Edit':'Add'}</h2><form data-type="${type}" data-id="${id}">${FORMS[type]().map(([k,l,t='text'])=>`<label>${l}${Array.isArray(t)?`<select name="${k}">${opt(t,item[k])}</select>`:`<input name="${k}" type="${t}" value="${esc(item[k])}" required ${t==='tel'?'pattern="0[0-9]{10}"':''} ${t==='number'?'min="0"':''}>`}</label>`).join('')}<button class="main">Save</button></form>`);
}
const acts=(type,id)=>btn('View','view_'+type,id)+' '+btn('Edit','edit_'+type,id)+' '+btn('Delete','del_'+type,id,'del');

function studentRows(){
 const rows=D.students.filter(s=>(!fc||s.cls===fc)&&(!fs||cls(s.cls).section===fs)&&(full(s)+s.adm).toLowerCase().includes(q.toLowerCase()));
 return table(['Admission no.','Name','Class','Actions'],rows.map(s=>[esc(s.adm),esc(full(s)),esc(cls(s.cls).name),acts('students',s.id)]),'No students match. Change the search or add a student.');
}
const V={
Dashboard(){
 const marks=Object.entries(D.attendance).filter(([k])=>k.startsWith(today())).flatMap(([,v])=>Object.values(v));
 return`<div class="stats">${[['Students',D.students.length],['Teachers',D.teachers.length],['Classes',D.classes.length],['Present today (incl. late)',marks.filter(m=>m==='Present'||m==='Late').length],['Absent today',marks.filter(m=>m==='Absent').length]].map(([a,b])=>`<div class="card">${a}<b>${b}</b></div>`).join('')}</div>
 <div class="bar">${btn('Register student','add','students','main')}${btn('Take attendance','go','Attendance')}${btn('Record payment','go','Fees')}${btn('Enter results','go','Results')}</div>
 <div class="card"><h2>Recent activity</h2>${D.log.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`;
},
Students:()=>`<div class="bar">${btn('Register student','add','students','main')}<input id="q" placeholder="Search name or admission no." value="${esc(q)}">${sel('fs',[['','All sections'],...list(D.set.sections)],fs,'Section')}${sel('fc',[['','All classes'],...classOpts()],fc,'Class')}</div><div id="rows">${studentRows()}</div>`,
Classes:()=>`<div class="bar">${btn('Add class','add','classes','main')}</div>`+table(['Class','Section','Teacher','Students','Actions'],D.classes.map(c=>[esc(c.name),esc(c.section),esc(D.teachers.find(t=>t.id===c.teacher)?.name||'None'),inClass(c.id).length,acts('classes',c.id)])),
Teachers:()=>`<div class="bar">${btn('Register teacher','add','teachers','main')}</div>`+table(['Name','Phone','Class','Actions'],D.teachers.map(t=>[esc(t.name),esc(t.phone),esc(D.classes.filter(c=>c.teacher===t.id).map(c=>c.name).join(', ')||'None'),acts('teachers',t.id)])),
Attendance(){
 const rec=D.attendance[att.date+'|'+att.cls]||{};
 const count=r=>['Present','Absent','Late','Excused'].map(s=>s+' '+Object.values(r).filter(x=>x===s).length).join(', ');
 const hist=Object.entries(D.attendance).filter(([k])=>k.endsWith('|'+att.cls)).sort().reverse();
 return`<div class="bar">${sel('acls',classOpts(),att.cls,'Class')}<input type="date" id="adate" aria-label="Date" value="${att.date}" max="${today()}"></div>
 ${table(['Student','Status'],inClass(att.cls).map(s=>[esc(full(s)),`<select data-mark="${s.id}">${opt([['','Not marked'],'Present','Absent','Late','Excused'],rec[s.id]||'')}</select>`]),'No students in this class.')}
 <div class="bar">${btn('Save attendance','saveatt','','main')}</div><p>Saved summary: ${count(rec)}</p>
 <div class="card"><h2>Previous records</h2>${hist.map(([k,v])=>`<p>${btn(k.split('|')[0],'day',k.split('|')[0])} ${count(v)}</p>`).join('')||'None yet.'}</div>`;
},
Results(){
 const key=[D.set.session,D.set.term,res.cls,res.subject].join('|'), rec=D.scores[key]||{};
 return`<div class="bar">${sel('session',list(D.set.sessions),D.set.session,'Session')}${sel('term',TERMS,D.set.term,'Term')}${sel('rcls',classOpts(),res.cls,'Class')}${sel('subject',list(D.set.subjects),res.subject,'Subject')}</div>
 ${table(['Student','CAT /40','Exam /60','Total /100','Grade','Report'],inClass(res.cls).map(s=>{const [a,b]=rec[s.id]||['',''],t=rec[s.id]?a+b:'';return[esc(full(s)),`<input type="number" min="0" max="40" data-ca="${s.id}" value="${a}">`,`<input type="number" min="0" max="60" data-ex="${s.id}" value="${b}">`,`<span data-t="${s.id}">${t}</span>`,`<span data-g="${s.id}">${t===''?'':grade(t)}</span>`,btn('Preview','card',s.id)]}),'No students in this class.')}
 <div class="bar">${btn('Save scores','savescores','','main')}</div>`;
},
Fees(){
 const exp=D.students.reduce((a,s)=>a+cls(s.cls).fee,0), got=D.students.reduce((a,s)=>a+paid(s.id),0), due=D.students.reduce((a,s)=>a+owes(s),0);
 return`<p>${esc(D.set.session)}, ${D.set.term}</p><div class="stats">${[['Expected',exp],['Paid',got],['Outstanding',due]].map(([a,b])=>`<div class="card">${a}<b>${money(b)}</b></div>`).join('')}</div>
 ${table(['Student','Fee','Paid','Balance','Actions'],D.students.map(s=>[esc(full(s)),money(cls(s.cls).fee),money(paid(s.id)),owes(s)?money(owes(s)):'Cleared',btn('Pay','pay',s.id,'main')+' '+btn('History','history',s.id)]))}`;
},
Settings:()=>`<form id="settings" class="card">${[['session','Current session'],['sessions','All sessions'],['sections','School sections'],['subjects','Subjects'],['grades','Grading: letter then lowest score']].map(([k,l])=>`<label>${l}<input name="${k}" value="${esc(D.set[k])}" required></label>`).join('')}<label>Current term<select name="term">${opt(TERMS,D.set.term)}</select></label><button class="main">Save settings</button></form>
 <div class="bar">${btn('Manage classes','go','Classes')}${btn('Reset demo data','reset','','del')}</div><p class="card">This is a demonstration. Data stays only in this browser. There is no login, online payment, syncing between devices or cloud backup. The real system would need these built.</p>`
};
function render(){
 $('nav').innerHTML=Object.keys(V).map(p=>btn(p,'go',p,p===page?'on':'')).join('');
 $('main').innerHTML=`<h1>${page}</h1>`+V[page]();
}
function printable(title,body){
 const html=`<h2>YSPS</h2><h3>${title}</h3>${body}<p><small>Demonstration document with fictional data.</small></p>`;
 $('#print').innerHTML=html;open_(html+btn('Print or save as PDF','print','','main'));
}
function receipt(id){
 const p=D.payments.find(p=>p.id===id), s=D.students.find(s=>s.id===p.sid);
 printable('Payment receipt '+p.id,`<p>Student: ${esc(full(s))} (${esc(s.adm)})<br>Class: ${esc(cls(s.cls).name)}<br>${p.session}, ${p.term}<br>Date: ${p.date}<br>Method: ${p.method}</p><h2>${money(p.amt)}</h2><p>Balance now: ${money(Math.max(0,cls(s.cls).fee-D.payments.filter(x=>x.sid===s.id&&x.session===p.session&&x.term===p.term).reduce((a,x)=>a+x.amt,0)))}</p>`);
}
function confirmBox(text,yes){open_(`<p>${text}</p>${btn('Yes, continue','yes','','del')}`);confirmBox.yes=yes}
function remove(type,id){
 if(type==='classes'&&inClass(id).length)return toast('Move this class’s students first',true);
 confirmBox('Delete this record? This cannot be undone.',()=>{
  D[type]=D[type].filter(x=>x.id!==id);
  if(type==='students')D.payments=D.payments.filter(p=>p.sid!==id);
  if(type==='teachers')D.classes.forEach(c=>{if(c.teacher===id)c.teacher=''});
  save('Record deleted');render();
 });
}
function view(type,id){
 const x=D[type].find(x=>x.id===id);
 const rows=FORMS[type]().map(([k,l,t])=>{let v=k==='assigned'?D.classes.filter(c=>c.teacher===id).map(c=>c.name).join(', '):x[k];if(Array.isArray(t)&&k!=='assigned')v=t.find(o=>o[0]===v)?.[1]||v;return`<p><b>${l.split(' (')[0]}:</b> ${esc(v||'None')}</p>`}).join('');
 const extra=type==='students'?`<p><b>Section:</b> ${esc(cls(x.cls).section)}</p>`:type==='classes'?'<h3>Students</h3>'+(inClass(id).map(s=>`<p>${esc(full(s))}</p>`).join('')||'<p>None</p>'):'';
 open_('<h2>Details</h2>'+rows+extra);
}
document.addEventListener('click',e=>{
 if(e.target.id==='menu')return document.body.classList.toggle('open');
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,id}=b.dataset,[verb,type]=act.split('_');
 if(act==='go'){page=id;if(innerWidth<900)document.body.classList.remove('open');render()}
 else if(act==='close')$('dialog').close();
 else if(act==='add')form(id,'');
 else if(verb==='edit')form(type,id);
 else if(verb==='view')view(type,id);
 else if(verb==='del')remove(type,id);
 else if(act==='yes'){$('dialog').close();confirmBox.yes()}
 else if(act==='reset')confirmBox('Replace all your changes with the sample data?',()=>{D=seed();att.cls=res.cls='c0';res.subject='English';q=fc=fs='';save('Demo data reset');render()});
 else if(act==='day'){att.date=id;render()}
 else if(act==='saveatt'){
  const rec={};$$('[data-mark]').forEach(x=>{if(x.value)rec[x.dataset.mark]=x.value});
  if(!Object.keys(rec).length)return toast('Mark at least one student',true);
  D.attendance[att.date+'|'+att.cls]=rec;save(`Attendance saved for ${cls(att.cls).name}`);render();
 }
 else if(act==='savescores'){
  const rec={};
  for(const a of $$('[data-ca]')){const x=$(`[data-ex="${a.dataset.ca}"]`);
   if(!a.value&&!x.value)continue;
   if(!a.value||!x.value||+a.value<0||+a.value>40||+x.value<0||+x.value>60)return toast('Enter both scores: CAT 0–40, exam 0–60',true);
   rec[a.dataset.ca]=[+a.value,+x.value]}
  D.scores[[D.set.session,D.set.term,res.cls,res.subject].join('|')]=rec;save('Scores saved');render();
 }
 else if(act==='card'){
  const s=D.students.find(s=>s.id===id);
  const rows=list(D.set.subjects).map(n=>[n,D.scores[[D.set.session,D.set.term,s.cls,n].join('|')]?.[id]]).filter(r=>r[1]).map(([n,[a,c]])=>[esc(n),a,c,a+c,grade(a+c)]);
  printable('Report card',`<p>${esc(full(s))} (${esc(s.adm)})<br>${esc(cls(s.cls).name)}, ${D.set.session}, ${D.set.term}</p>${table(['Subject','CAT','Exam','Total','Grade'],rows,'No saved scores yet.')}${rows.length?`<p>Average: ${(rows.reduce((a,r)=>a+r[3],0)/rows.length).toFixed(1)}</p>`:''}`);
 }
 else if(act==='pay'){
  const s=D.students.find(s=>s.id===id);
  if(!owes(s))return toast('Fees already cleared');
  open_(`<h2>Payment for ${esc(full(s))}</h2><p>Balance: ${money(owes(s))}</p><form id="payment" data-id="${id}"><label>Amount (₦)<input name="amt" type="number" min="1" max="${owes(s)}" required></label><label>Method (record only)<select name="method">${opt(['Cash','Bank transfer','POS'])}</select></label><button class="main">Record payment</button></form>`);
 }
 else if(act==='history')open_('<h2>Payment history</h2>'+table(['Date','Term','Amount','Receipt'],D.payments.filter(p=>p.sid===id).map(p=>[p.date,p.session+' '+p.term,money(p.amt),btn('Receipt','receipt',p.id)]),'No payments yet.'));
 else if(act==='receipt')receipt(id);
 else if(act==='print')print();
});
document.addEventListener('input',e=>{
 const t=e.target,id=t.dataset.ca||t.dataset.ex;
 if(t.id==='q'){q=t.value;$('#rows').innerHTML=studentRows()}
 if(id){const a=$(`[data-ca="${id}"]`).value,b=$(`[data-ex="${id}"]`).value,ok=a&&b&&+a<=40&&+b<=60;
  $(`[data-t="${id}"]`).textContent=ok?+a+ +b:'';$(`[data-g="${id}"]`).textContent=ok?grade(+a+ +b):''}
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 const set={fs:()=>fs=value,fc:()=>fc=value,acls:()=>att.cls=value,adate:()=>att.date=value||today(),rcls:()=>res.cls=value,subject:()=>res.subject=value,session:()=>D.set.session=value,term:()=>D.set.term=value}[id];
 if(set){set();render()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 const f=e.target,v=Object.fromEntries(new FormData(f));
 for(const k in v){v[k]=v[k].trim();const el=f.elements[k];if(el.required&&!v[k])return toast('Please fill every field',true)}
 if(f.id==='settings'){Object.assign(D.set,v);if(!list(v.sessions).includes(v.session))D.set.sessions+=', '+v.session;res.subject=list(v.subjects)[0];save('Settings saved')}
 else if(f.id==='payment'){const p={id:'R'+uid().toUpperCase(),sid:f.dataset.id,amt:+v.amt,method:v.method,date:today(),session:D.set.session,term:D.set.term};D.payments.push(p);save('Payment recorded: '+money(p.amt));render();return receipt(p.id)}
 else{
  const type=f.dataset.type,id=f.dataset.id||uid();
  if(type==='students'&&D.students.some(s=>s.id!==id&&s.adm.toLowerCase()===v.adm.toLowerCase()))return toast('That admission number is taken',true);
  if(v.fee!==undefined)v.fee=+v.fee;
  if(type==='teachers'){D.classes.forEach(c=>{if(c.teacher===id)c.teacher=''});if(v.assigned)cls(v.assigned).teacher=id;delete v.assigned}
  const i=D[type].findIndex(x=>x.id===id);
  if(i<0)D[type].push({id,...v});else Object.assign(D[type][i],v);
  save('Saved '+(v.name||v.first+' '+v.last));$('dialog').close();
 }
 render();
});
render();
