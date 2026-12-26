(()=>{'use strict';
const KEY='hantkorea-luogu-training-v1';
const topics=['数组与字符串','排序与二分','搜索与递归','数据结构','树与图','动态规划','数学与数论','字符串算法','其他'];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
let items=[];
try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(v))items=v.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string');}catch(e){items=[];}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(items));$('data-message').textContent='已自动保存到当前浏览器。';}catch(e){$('data-message').textContent='浏览器存储不可用，请导出备份后重试。';}};
const statusName=s=>s==='done'?'已掌握':s==='review'?'需要复盘':'待练习';
const safeUrl=u=>{try{const x=new URL(u);return ['http:','https:'].includes(x.protocol)?x.href:'';}catch(e){return '';}};
function render(){
 const done=items.filter(x=>x.status==='done').length, count=items.filter(x=>x.date===today()).length;
 $('stat-total').textContent=items.length;$('stat-done').textContent=done;$('stat-today').textContent=count;
 const goal=Math.max(1,Math.min(100,Number($('daily-goal').value)||3));$('daily-goal').value=goal;
 $('goal-caption').textContent='今天已记录 '+count+' / '+goal+' 道题'+(count>=goal?'，目标完成！':'');
 $('goal-progress').style.width=Math.min(100,count/goal*100)+'%';
 const counts=topics.map(t=>items.filter(x=>x.topic===t&&x.status==='done').length),max=Math.max(1,...counts);
 $('topic-bars').innerHTML=topics.map((t,i)=>'<div class="bar-row"><span>'+esc(t)+'</span><div class="progress-track"><div class="progress-fill" style="width:'+(counts[i]/max*100)+'%"></div></div><b>'+counts[i]+'</b></div>').join('');
 document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String($('filter-topic').value===b.dataset.topic)));
 const ft=$('filter-topic').value,fs=$('filter-status').value,q=$('search-problems').value.trim().toLowerCase();
 const matches=items.filter(x=>(!ft||x.topic===ft)&&(!fs||x.status===fs)&&(!q||(x.title+' '+x.note).toLowerCase().includes(q)));
 const card=x=>{const url=safeUrl(x.url);return '<article class="problem"><div><h3>'+esc(x.title)+'</h3><p><span class="status">'+esc(statusName(x.status))+'</span>'+esc(x.topic)+' · '+esc(x.date||'')+'</p>'+(x.note?'<p style="margin-top:8px">'+esc(x.note)+'</p>':'')+(url?'<p style="margin-top:8px"><a class="card-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">打开题目 ↗</a></p>':'')+'</div><div class="problem-actions"><button class="quiet-action" data-edit="'+esc(x.id)+'" type="button">编辑</button>'+(x.status!=='done'?'<button class="quiet-action" data-done="'+esc(x.id)+'" type="button">标记掌握</button>':'<button class="quiet-action" data-review="'+esc(x.id)+'" type="button">重新复盘</button>')+'<button class="quiet-action danger" data-delete="'+esc(x.id)+'" type="button">删除</button></div></article>';};
 $('problem-list').innerHTML=matches.length?matches.map(card).join(''):'<div class="empty-state">没有符合条件的题目记录。</div>';
 const reviews=items.filter(x=>x.status==='review');$('review-list').innerHTML=reviews.length?reviews.map(card).join(''):'<div class="empty-state">目前没有待复盘题目。</div>';
}
function resetForm(){ $('problem-form').reset();$('problem-status').value='todo';$('problem-form').dataset.edit='';}
$('problem-form').addEventListener('submit',e=>{e.preventDefault();const title=$('problem-title').value.trim();if(!title)return;
 const edit=$('problem-form').dataset.edit;const data={title,url:safeUrl($('problem-url').value.trim()),topic:$('problem-topic').value,status:$('problem-status').value,note:$('problem-note').value.trim()};
 if(edit){const x=items.find(i=>i.id===edit);if(x)Object.assign(x,data);}else items.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),...data,date:today()});
 save();resetForm();render();});
$('problem-list').addEventListener('click',handleAction);$('review-list').addEventListener('click',handleAction);
function handleAction(e){const b=e.target.closest('button');if(!b)return;const id=b.dataset.edit||b.dataset.done||b.dataset.review||b.dataset.delete;if(!id)return;const x=items.find(i=>i.id===id);if(!x)return;
 if(b.dataset.edit){$('problem-title').value=x.title;$('problem-url').value=x.url||'';$('problem-topic').value=x.topic;$('problem-status').value=x.status;$('problem-note').value=x.note||'';$('problem-form').dataset.edit=id;$('problem-title').focus();window.scrollTo({top:$('problem-form').getBoundingClientRect().top+window.scrollY-100,behavior:'smooth'});return;}
 if(b.dataset.done)x.status='done';if(b.dataset.review)x.status='review';
 if(b.dataset.delete){if(!confirm('确定删除这道题的本地记录吗？'))return;items=items.filter(i=>i.id!==id);}
 save();render();}
['filter-topic','filter-status','search-problems'].forEach(id=>$(id).addEventListener(id==='search-problems'?'input':'change',render));
$('clear-filter').addEventListener('click',()=>{$('filter-topic').value='';$('filter-status').value='';$('search-problems').value='';render();});
$('topic-grid').addEventListener('click',e=>{const b=e.target.closest('[data-topic]');if(!b)return;$('filter-topic').value=$('filter-topic').value===b.dataset.topic?'':b.dataset.topic;render();$('problem-list').scrollIntoView({behavior:'smooth',block:'start'});});
$('daily-goal').addEventListener('change',render);
$('export-data').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),items,goal:Number($('daily-goal').value)||3},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hantkorea-luogu-backup.json';a.click();URL.revokeObjectURL(a.href);$('data-message').textContent='备份文件已生成。';});
$('import-data').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;try{const d=JSON.parse(await f.text()),arr=Array.isArray(d)?d:d.items;if(!Array.isArray(arr)||!arr.every(x=>x&&typeof x.title==='string'&&typeof x.id==='string'))throw Error('格式不正确');if(!confirm('导入将替换当前本地记录，共 '+arr.length+' 条。继续吗？'))return;items=arr.map(x=>({...x,url:safeUrl(x.url)}));if(d.goal)$('daily-goal').value=d.goal;save();render();$('data-message').textContent='导入成功，共 '+items.length+' 条记录。';}catch(err){$('data-message').textContent='导入失败：文件格式不正确。';}e.target.value='';});
$('reset-data').addEventListener('click',()=>{if(!confirm('确定清空全部刷题记录吗？此操作无法撤销，建议先导出备份。'))return;items=[];save();render();});
render();
})();