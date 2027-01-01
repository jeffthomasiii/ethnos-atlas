import {mapSvg} from './atlas.js';
import {peoples,genealogy,sources,tabs,ancestry,scriptureLink,searchPeople,references} from './data.js';
const app=document.querySelector('#app'), nav=document.querySelector('#navigation'), dialog=document.querySelector('#dialog');
const icons={peoples:'<circle cx="9" cy="7" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2 20v-2a7 7 0 0 1 14 0v2m1-7a5 5 0 0 1 5 5v2"/>',lineage:'<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5H5v5m7-5h7v5"/>',atlas:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17"/>',scripture:'<path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v16"/>',compare:'<rect x="2" y="4" width="13" height="13" rx="2"/><rect x="9" y="9" width="13" height="13" rx="2"/>'};
const icon=(id)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getP=id=>peoples.find(p=>p.id===id), getG=id=>genealogy.find(g=>g.id===id);
const prefs={theme:localStorage.getItem('ethnos-theme')||'light',saved:new Set(JSON.parse(localStorage.getItem('ethnos-saved')||'[]'))};
const state={query:'',filter:'All',scriptQuery:'',selectedNode:'noah',mapId:'cushites',mapZoom:2,scriptPage:0,book:'',directoryPage:0,compareA:'israelites',compareB:'edomites'};
const current=()=>{const [tab,id]=location.hash.slice(1).split('/');return {tab:tabs.some(([t])=>t===tab)?tab:'peoples',id}};
const go=(tab,id)=>{location.hash=tab+(id?'/'+id:'');};
function applyTheme(){document.documentElement.dataset.theme=prefs.theme;}
applyTheme();
function save(id){prefs.saved.has(id)?prefs.saved.delete(id):prefs.saved.add(id);localStorage.setItem('ethnos-saved',JSON.stringify([...prefs.saved]));render();}
function header(title,sub=''){return '<div class="page-heading"><h1>'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';}
function search(id,value,placeholder){return '<label class="search"><span aria-hidden="true">⌕</span><input id="'+id+'" type="search" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'" aria-label="'+esc(placeholder)+'"></label>';}
function btn(label,action,id='',extra=''){return '<button class="button '+extra+'" data-action="'+action+'" data-id="'+esc(id)+'">'+esc(label)+'</button>';}
function refsHtml(p){return p.refs.map(r=>'<a class="ref" href="'+scriptureLink(r)+'" target="_blank" rel="noopener">'+esc(r)+' <span aria-hidden="true">↗</span></a>').join('');}
function pathHtml(id){const path=ancestry(id);return path.length?'<div class="crumbs">'+path.map(n=>'<button data-action="node" data-id="'+n.id+'">'+esc(n.name)+'</button>').join('<span>›</span>')+'</div>':'<p class="muted">Recorded ancestry is not established in this edition.</p>';}
function familyLinks(p){
 const ids=p.clans?.length?p.clans:p.ancestor==='joseph'?['tribe-ephraim','tribe-manasseh']:p.tribe?[p.tribe]:[];
 return ids.length?'<section><h2>'+(p.tribe?'Parent tribe':p.clans?.length?'Families in Numbers 26':'Branches of Joseph')+'</h2><div class="chips">'+ids.map(id=>btn(getP(id).name,'profile',id,'secondary')).join('')+'</div></section>':'';
}
function profile(p){if(!p)return '<p>Choose a people group.</p>';return '<article class="profile"><div class="profile-cover"><span>'+esc(p.region)+'</span><div class="cover-lines"></div><small>Historical region</small></div><div class="profile-head"><div><div class="eyebrow">'+esc(p.category)+'</div><h1>'+esc(p.name)+'</h1><p class="muted">'+esc(p.aliases.join(' · '))+'</p></div>'+btn(prefs.saved.has(p.id)?'Saved ✓':'Save','save',p.id,'secondary')+'</div><div class="facts"><div><span>Ancient region</span><strong>'+esc(p.region)+'</strong></div><div><span>Modern geography</span><strong>'+esc(p.modern)+'</strong></div><div><span>Modern ethnic identity</span><strong>'+(p.id==='cushites'?'Likely Nubian / Northeast African in the African Cush interpretation':'No exclusive modern equivalent established')+'</strong></div></div><section><h2>Historical context</h2><p>'+esc(p.context)+'</p><span class="status">'+esc(p.confidence)+'</span>'+(p.historySources.length||p.clans||p.tribe?'':'<p class="notice">Regional comparison is provisional pending independent historical source review.</p>')+'</section>'+familyLinks(p)+'<section><h2>Biblical lineage</h2>'+pathHtml(p.ancestor)+(p.ancestor?btn('Explore lineage','node',p.ancestor,'secondary'):'')+'</section><section><h2>Scripture references</h2><div class="refs">'+refsHtml(p)+'</div></section><section><h2>Historical sources</h2>'+(p.historySources.length?p.historySources.map(k=>'<a class="source" href="'+sources[k].url+'" target="_blank" rel="noopener">'+esc(sources[k].title)+' ↗</a>').join(''):'<p class="muted">This entry draws on the biblical passages listed above.</p>')+'</section><div class="actions">'+(p.location?btn('View in atlas','map',p.id):'')+btn('Compare peoples','compare',p.id,'secondary')+'</div></article>';}
function pager(page,total,size,action){
 const count=Math.ceil(total/size);
 return count<2?'':'<div class="pager">'+(page?btn('‹ Previous',action,page-1,'secondary'):'<span></span>')+'<small>Page '+(page+1)+' of '+count+'</small>'+(page+1<count?btn('Next ›',action,page+1,'secondary'):'<span></span>')+'</div>';
}
function peopleList(){
 const list=searchPeople(state.query,state.filter==='Saved'?'All':state.filter).filter(p=>state.filter!=='Saved'||prefs.saved.has(p.id));
 const page=state.directoryPage=Math.min(state.directoryPage,Math.max(0,Math.ceil(list.length/12)-1));
 const label='<div class="count">'+list.length+' of '+peoples.length+' catalog entries</div>';
 return label+(list.length?list.slice(page*12,page*12+12).map(p=>'<button class="people-row" data-action="profile" data-id="'+p.id+'" aria-pressed="'+(current().id===p.id)+'"><div class="region-tile '+p.category.toLowerCase()+'"><span>'+esc(p.name.replace('Tribe of ','')[0])+'</span></div><div><strong>'+esc(p.name)+'</strong><small>'+p.category+' · '+esc(p.region)+'</small></div><span class="chevron">›</span></button>').join('')+pager(page,list.length,12,'directory-page'):'<p class="empty">No entries match. Clear the search or choose All.</p>');
}
function peoplePage(id){
 const p=getP(id),filters=['All','Nation','People','Tribe','Clan','Saved'];
 return '<div class="people-layout '+(p?'has-profile':'')+'"><div class="directory">'+header('Biblical peoples')+search('people-search',state.query,'Search a people, clan or verse')+'<div class="filters">'+filters.map(f=>'<button data-action="filter" data-id="'+f+'" aria-pressed="'+(state.filter===f)+'">'+f+'</button>').join('')+'</div><details class="guide"><summary>What’s included?</summary><p>All shows the current catalog. Scripture names additional groups still to be indexed.</p><p>Tribe includes Jacob’s twelve sons and the two branches of Joseph. Numbers 26 counts Ephraim and Manasseh separately in Joseph’s place, with Levi counted apart. Clan lists the families named in that chapter.</p></details><div id="people-list">'+peopleList()+'</div></div><div class="detail">'+(p?'<button class="back" data-action="back">‹ All peoples</button>'+profile(p):'<div class="start"><div class="eyebrow">Numbers 26</div><h2>Explore the families of Israel</h2><p>Follow a tribe to its clans or see where two family lines meet.</p><div class="chips">'+btn('Browse tribes','filter','Tribe')+btn('Compare Israel and Edom','example','israelites/edomites','secondary')+'</div></div>'+profile(getP('cushites')))+'</div></div>';
}
function lineagePage(){
 const n=getG(state.selectedNode),parent=getG(n.parent),children=genealogy.filter(g=>g.parent===n.id);
 const links=peoples.filter(p=>p.ancestor===n.id);
 const card=g=>'<button class="branch" data-action="node" data-id="'+g.id+'">'+esc(g.name)+'<small>'+esc(g.ref)+'</small></button>';
 return header('Lineage','Choose a branch to bring its family into view.')+
 '<div class="toolbar">'+btn('Adam & Eve','node','adam','secondary')+btn('Noah','node','noah','secondary')+btn('Israel','node','jacob','secondary')+
 '<label>Jump to<select id="lineage-select">'+[...genealogy].sort((a,b)=>a.name.localeCompare(b.name)).map(g=>'<option value="'+g.id+'" '+(g.id===n.id?'selected':'')+'>'+esc(g.name+' · '+(getG(g.parent)?.name||g.ref))+'</option>').join('')+'</select></label></div>'+
 '<div class="family-layout"><div class="family-tree">'+(parent?'<small>Parent branch</small>'+card(parent)+'<div class="connector"></div>':'')+
 '<div class="focus-node"><strong>'+esc(n.name)+'</strong><small>'+esc(n.ref)+'</small></div>'+
 (children.length?'<div class="connector"></div><h3>Branches below '+esc(n.name)+' ('+children.length+')</h3><div class="branch-grid">'+children.map(card).join('')+'</div>':'<p>No further branches indexed.</p>')+
 '</div><aside class="path-panel">'+links.map(p=>btn('Open '+p.name,'profile',p.id)).join('')+
 '<h2>Path to '+esc(n.name)+'</h2>'+pathHtml(n.id)+'<a href="'+scriptureLink(n.ref)+'" target="_blank" rel="noopener">Read '+esc(n.ref)+' ↗</a><p class="caption">Clan links show census membership. Each step follows the biblical register.</p></aside></div>';
}
function atlasPage(){
 const p=getP(state.mapId);
 return header('Atlas','Locate a biblical region within modern country outlines.')+
 '<div class="map-bar"><label>People group<select id="map-select">'+peoples.filter(q=>q.location).map(q=>'<option value="'+q.id+'" '+(p===q?'selected':'')+'>'+q.name+'</option>').join('')+'</select></label><button aria-label="Zoom out" data-action="zoom" data-id="out" '+(state.mapZoom===1?'disabled':'')+'>−</button><button aria-label="Zoom in" data-action="zoom" data-id="in" '+(state.mapZoom===16?'disabled':'')+'>+</button></div>'+
 '<div class="family-layout"><div><div class="map-scroll">'+mapSvg(p,state.mapZoom)+'</div><p class="caption">Natural Earth · Modern borders are generalized. Markers indicate approximate biblical regions. Ancient borders varied by period.</p></div><aside class="path-panel"><div class="eyebrow">Selected region</div><h2>'+esc(p.name)+'</h2><p>'+esc(p.region)+'</p><p>'+esc(p.modern)+'</p>'+btn('Open profile','profile',p.id)+'<h3>Map key</h3><p>🟤 Selected group · Other dots show nearby groups. Choose a name to center the map.</p><p class="caption">Only groups with a mapped region are listed.</p></aside></div>';
}
const bookOf=r=>r.split(' ')[0];
const books=['Genesis','Exodus','Numbers','Deuteronomy','Joshua','Ruth','Isaiah','Jeremiah','Amos'];
function scriptureList(){
 const q=state.scriptQuery.toLowerCase().trim(),page=state.scriptPage;
 const list=references.filter(r=>(!state.book||bookOf(r.ref)===state.book)&&[r.ref,...r.people.flatMap(p=>[p.name,...p.aliases])].join(' ').toLowerCase().includes(q))
 .sort((a,b)=>books.indexOf(bookOf(a.ref))-books.indexOf(bookOf(b.ref))||a.ref.localeCompare(b.ref,'en',{numeric:true}));
 return '<div class="count">'+list.length+' indexed passages</div>'+pager(page,list.length,6,'script-page')+list.slice(6*page,6*page+6).map(r=>{
 const links=r.people.map(p=>btn(p.name,'profile',p.id,'secondary')).join('');
 return '<div class="verse"><a href="'+scriptureLink(r.ref)+'" target="_blank" rel="noopener">'+esc(r.ref)+' ↗</a>'+(r.people.length===1?links:'<details><summary>'+r.people.length+' groups</summary><div class="chips">'+links+'</div></details>')+'</div>';
 }).join('')+(list.length?'':'<p>Try another book or search term.</p>');
}
function scripturePage(){
 return header('Scripture','Find a passage, then open a linked profile.')+'<div class="study-search">'+search('scripture-search',state.scriptQuery,'Search by name or verse')+'<select aria-label="Book" id="book"><option value="">All books</option>'+books.map(b=>'<option '+(state.book===b?'selected':'')+'>'+b+'</option>').join('')+'</select></div><div id="scripture-list">'+scriptureList()+'</div><p class="caption">Passages open online in the World English Bible.</p>';
}
function comparePage(){
 const a=getP(state.compareA),b=getP(state.compareB);
 const options=(p,q)=>peoples.filter(x=>x!==q).map(x=>'<option value="'+x.id+'" '+(p===x?'selected':'')+'>'+esc(x.name+(x.tribe?' · '+x.region:''))+'</option>').join('');
 const pa=ancestry(a.ancestor),pb=ancestry(b.ancestor),shared=pa.filter((g,i)=>g===pb[i]).at(-1);
 const row=(label,fn)=>'<div class="compare-label">'+label+'</div><div class="compare-row"><div>'+fn(a)+'</div><div>'+fn(b)+'</div></div>';
 return header('Compare peoples','Where do their biblical lines meet, and where did they live?')+
 '<div class="chips">'+btn('Israel & Edom','example','israelites/edomites','secondary')+btn('Moab & Ammon','example','moabites/ammonites','secondary')+'</div>'+
 '<div class="comparison-select"><label>First group<select id="compare-a">'+options(a,b)+'</select></label><button class="icon-button" data-action="swap" aria-label="Swap groups">⇄</button><label>Second group<select id="compare-b">'+options(b,a)+'</select></label></div>'+
 '<div class="start">'+(shared?'<div class="eyebrow">Closest shared branch</div><h2>'+esc(shared.name)+'</h2>'+[pa,pb].map((path,i)=>'<p><b>'+esc(i?b.name:a.name)+'</b> · '+path.slice(path.indexOf(shared)).map(g=>esc(g.name)).join(' → ')+'</p>').join('')+btn('Explore this branch','node',shared.id):'The indexed records do not establish a shared branch for these groups.')+'</div>'+
 '<div class="compare-table"><div class="compare-head"><strong>'+esc(a.name)+'</strong><strong>'+esc(b.name)+'</strong></div>'+row('Biblical setting',p=>esc(p.region))+row('Modern geography',p=>esc(p.modern))+row('Scripture',refsHtml)+row('Full study',p=>btn('Profile','profile',p.id,'secondary'))+'</div>';
}
function render(){const {tab,id}=current();nav.innerHTML=tabs.map(([t,label])=>'<a href="#'+t+'" '+(t===tab?'aria-current="page"':'')+'>'+icon(t)+'<span>'+label+'</span></a>').join('');app.innerHTML=({peoples:()=>peoplePage(id),lineage:lineagePage,atlas:atlasPage,scripture:scripturePage,compare:comparePage}[tab])();}
function selectNode(id){
 if(!getG(id))return;
 state.selectedNode=id;
 if(current().tab==='lineage'){render();window.scrollTo(0,0);}else go('lineage');
}
function panel(title,body){
 dialog.innerHTML='<div class="dialog-head"><h2>'+title+'</h2><button aria-label="Close" data-action="close" class="icon-button">×</button></div>'+body;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function showDialog(){
 panel('More','<label>Appearance<select id="theme-select">'+['system','light','dark'].map(x=>'<option value="'+x+'" '+(prefs.theme===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><div class="menu">'+
 btn('Show guided tour','tour','','secondary')+btn('About Ethnos Atlas','info','about','secondary')+btn('Terms of Service','info','terms','secondary')+'</div>');
}
function info(id){
 const about=id==='about';
 panel(about?'About Ethnos Atlas':'Terms of Service',
 (about?'<p>Explore the peoples, lineages, and nations of Scripture.</p><p>Version 0.2.0 · Jeff Thomas III</p><p>This growing index distinguishes biblical relationships from geographic associations. Ancient names do not establish modern ethnic identity.</p><p>Family lists follow <a href="https://ebible.org/engwebp/NUM26.htm" target="_blank" rel="noopener">Numbers 26</a>. Modern outlines come from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> via QGIS.</p>':
 '<p>Ethnos Atlas is provided for personal and educational study. Check the cited passages and historical sources before relying on an interpretation. Coverage is incomplete and may change.</p><h3>Use and attribution</h3><p>The software uses the <a href="https://polyformproject.org/licenses/noncommercial/1.0.0" target="_blank" rel="noopener">PolyForm Noncommercial license</a>. Original reference writing uses <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a>. External resources retain their own terms.</p><h3>Storage and links</h3><p>This app stores bookmarks, theme and tour preferences on this device. Clearing site data removes them. External links open third-party sites with their own policies.</p>')+btn('Back to More','menu','','secondary'));
}
const tours=[['Peoples','Search for a people group or verse, then open its reference profile.'],['Lineage','Trace recorded biblical relationships. Select a branch to see its parent and descendants.'],['Atlas','Select a regional marker or a people group to see approximate geography.'],['Scripture','Search the indexed passages and open a Bible reference.'],['Compare','Choose two peoples to compare context and recorded ancestry.']];
let step=0;
function tour(){if(dialog.open)dialog.close();document.querySelector('.tour')?.remove();const [name,desc]=tours[step];go(tabs[step][0]);const el=document.createElement('aside');el.className='tour';el.innerHTML='<h2>'+name+'</h2><p>'+desc+'</p><div class="actions">'+btn('Skip','tour-end','','secondary')+btn(step===4?'Finish':'Next','tour-next')+'</div>';document.body.append(el);nav.dataset.tour=tabs[step][0];}
function finishTour(){if(dialog.open)dialog.close();localStorage.setItem('ethnos-tour','done');document.querySelector('.tour')?.remove();delete nav.dataset.tour;go('peoples');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const {action,id}=b.dataset;switch(action){case'profile':go('peoples',id);break;case'back':go('peoples');break;case'filter':state.directoryPage=0;state.filter=id;if(id==='All')state.query='';render();break;case'save':save(id);break;case'node':selectNode(id);break;case'directory-page':state.directoryPage=Number(id);render();window.scrollTo(0,0);break;
case'script-page':state.scriptPage=Number(id);render();window.scrollTo(0,0);break;
case'example':[state.compareA,state.compareB]=id.split('/');if(current().tab==='compare')render();else go('compare');break;
case'info':info(id);break;
case'menu':showDialog();break;
case'map':state.mapId=id;if(current().tab==='atlas')render();else go('atlas');break;case'zoom':state.mapZoom=Math.max(1,Math.min(16,state.mapZoom*(id==='in'?2:0.5)));render();break;case'compare':if(state.compareB===id)state.compareB=state.compareA;state.compareA=id;go('compare');break;case'swap':[state.compareA,state.compareB]=[state.compareB,state.compareA];render();break;case'close':dialog.close();break;case'tour':step=0;tour();break;case'tour-next':if(++step===5)finishTour();else tour();break;case'tour-end':finishTour();break;}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.pin')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
document.addEventListener('input',e=>{if(e.target.id==='people-search'){state.directoryPage=0;state.query=e.target.value;document.querySelector('#people-list').innerHTML=peopleList();}if(e.target.id==='scripture-search'){state.scriptPage=0;state.scriptQuery=e.target.value;document.querySelector('#scripture-list').innerHTML=scriptureList();}});
document.addEventListener('change',e=>{const v=e.target.value;switch(e.target.id){case'book':state.book=v;state.scriptPage=0;render();break;case'lineage-select':selectNode(v);break;case'map-select':state.mapId=v;render();break;case'compare-a':state.compareA=v;render();break;case'compare-b':state.compareB=v;render();break;case'theme-select':prefs.theme=v;localStorage.setItem('ethnos-theme',v);applyTheme();break;}});
document.querySelector('#settings').addEventListener('click',showDialog);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
render();
if(!localStorage.getItem('ethnos-tour')){dialog.innerHTML='<div class="welcome"><img src="assets/mark.svg" alt=""><h1>Ethnos Atlas</h1><p class="tagline">Explore the peoples, lineages, and nations of Scripture.</p><p>Discover biblical ancestry, historical geography and the limits of modern ethnic identification.</p>'+btn('Take the guided tour','tour')+btn('Explore now','tour-end','','secondary')+'</div>';dialog.showModal();}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn));
