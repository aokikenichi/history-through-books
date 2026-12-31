'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const html=(xs,f)=>xs.map(f).join(''), uniq=a=>[...new Set(a)], esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const norm=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[ヶヵ]/g,'ケ').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\p{Z}\p{P}\p{S}\s]/gu,'');
const match=(s,q)=>q.trim().split(/\s+/).every(k=>s.includes(norm(k)));
const index=(xs,k)=>Object.fromEntries(xs.map(x=>[x[k],x]));
const paths={
 book:'M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4Q17 2 12 6v14',
 save:'M5 3h14v19l-7-5-7 5Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 down:'m6 9 6 6 6-6',go:'M3 12h17m-6-6 6 6-6 6',
 menu:'M2 6h20M2 12h20M2 18h20',
 map:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20M4 6q8 4 16 0M4 18q8-4 16 0',
 time:'M5 2h14M5 22h14M7 2c0 9 4 7 4 10s-4 1-4 10M17 2c0 9-4 7-4 10s4 1 4 10M8 7h8m-8 12 4-3 4 3',
 event:'M2 9h20L12 2 2 9Zm2 10h16M2 22h20M5 9v10M10 9v10M14 9v10M19 9v10',
 books:'M2 3h5v18H2ZM7 5h5v16H7Zm6 0 4-1 5 16-4 1ZM2 8h5m-5 9h5m1-2h4m3-6 3-1',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.5 7.5l-3 6-6 3 3-6Zm-6 3 3 3',
 net:'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM6 15l5-7m2 0 5 7M8 18h8',
 shuffle:'M3 6h3c5 0 6 12 11 12h4m-3-3 3 3-3 3M3 18h3q2 0 4-4m4-5q1-3 4-3h3m-3-3 3 3-3 3'
};
const icon=(k,w=19)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const logo=`<a class="logo" href="#home"><svg width="46" height="42" viewBox="0 0 50 44" aria-hidden="true"><circle fill="#b0432c" cx="25" cy="14" r="10"/><g fill="none" stroke="currentColor" stroke-width="2"><path fill="#fbf8f0" d="M25 23Q18 15 7 14v18q10 0 18 6 8-6 18-6V14Q32 15 25 23v15"/><path d="M3 18v18q12 0 22 5 10-5 22-5V18M11 20q5 1 10 5m-10 0q5 1 10 5m18-10q-5 1-10 5m10 0q-5 1-10 5"/></g></svg><span>HISTORY <i>THROUGH</i> BOOKS</span></a>`;
const sections={home:'ホーム',timeline:'年表',map:'地図',events:'出来事',books:'書籍',authors:'著者・訳者など',pairs:'読み比べ',journeys:'読書コース',discovery:'偶然の一冊',network:'つながり',about:'このサイトについて',saved:'読みたい本',search:'検索'};
const H={JP:'日本史',WH:'世界史'},R={Author:'著',Coauthor:'共著',Editor:'編',Translator:'訳・監訳',Supervisor:'監修',Annotator:'注・解説',Speaker:'発言者'},T={Featured:'まず読む一冊',Recommended:'次に読む',Extended:'背景を知る'},Rel={Direct:'直接',Strong:'強い関連',Contextual:'背景'};
const genres=['研究書','考古学','伝記','古典文学','日記','経済史','通史','歴史小説','歴史ノンフィクション','歴史紀行','文芸小説','回想録','その他','一次資料','演説'];
let db,E,B,C,D,S,L,P,J,F,cat,stat,keys,areas,chron,bc,sortedPeople,now,id,q,view,storage=true,saved=[],toastTimer;
const key='htb.reading.v1';
const a=(href,t,cls='')=>`<a href="#${esc(href)}" class="${cls}">${t}</a>`;
const outside=(url,t)=>`<a class="out" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`;
const ev=i=>a('event/'+i,esc(E[i].event_name_jp),'textlink'),bk=j=>a('book/'+j,esc(B[j].title_jp),'textlink');
const link=(to,t)=>a(to,t+' '+icon('go',17),'more');
const params=(o={},base=now,prior=q)=>{let z=new URLSearchParams({...prior,...o});for(const [k,v] of [...z])if(!v||v==='undefined')z.delete(k);return base+(z.size?'?'+z:'')};
const tag=(v,c='')=>`<span class="tag ${c}">${esc(v)}</span>`;
const mini=(v)=>`<div class="eyebrow">${esc(v)}</div>`;
const page=(en,jp,intro='',extra='')=>`<div class="pagehead">${mini(en)}<h1>${esc(jp)}</h1>${intro?'<p>'+esc(intro)+'</p>':''}${extra}</div>`;
const heading=(t,en='',more='')=>`<div class="heading"><div>${en?mini(en):''}<h2>${esc(t)}</h2></div>${more}</div>`;
const grid=(x,c='')=>`<div class="grid ${c}">${x}</div>`;
const empty=(s='条件に合う項目がありません。',to=now)=>`<div class="empty">${esc(s)}　${link(to,to===now?'条件をクリア':'一覧へ')}</div>`;
const searchForm=(value='')=>`<form class="search" role="search">${icon('search',22)}<input aria-label="サイト内検索" name="query" type="search" value="${esc(value)}" placeholder="出来事・書名・著者名で検索" required><button>検索</button></form>`;
const saveBtn=j=>`<button data-save="${j}" aria-pressed="${saved.includes(j)}" aria-label="${esc(B[j].title_jp)}を${saved.includes(j)?'候補から削除':'読みたい本に追加'}" title="${saved.includes(j)?'候補から削除':'読みたい本に追加'}">${icon('save',21)}</button>`;
const groupKey=i=>E[i]?['event',E[i].event_name_jp]:B[i]?['book',B[i].title_jp]:C[i]?['author',C[i].name_jp]:['journey',J[i]?.title];
const title=i=>groupKey(i)[1];
function chrome(){
 const nav=k=>a(k,sections[k],now===k?'active':'');
 const drop=(label,arr)=>`<details><summary>${label}${icon('down',14)}</summary><div>${arr.map(k=>k in H?a('events?group='+k,H[k]):nav(k)).join('')}</div></details>`;
 $('header').innerHTML=`<div class="wrap bar">${logo}<nav id="nav">${nav('home')}${drop('歴史を探す',['events','timeline','map','JP','WH','network'])}${drop('本を探す',['books','authors','discovery'])}${nav('pairs')}${nav('journeys')}${nav('discovery')}</nav><div class="tools"><a href="#search" aria-label="検索">${icon('search',22)}</a><a href="#saved" aria-label="読みたい本 ${saved.length}件">${icon('save',21)}<span class="counter">${saved.length}</span></a><button aria-label="メニュー" aria-expanded="false" aria-controls="nav" id="menu">${icon('menu',24)}</button></div></div>`;
 $('footer').innerHTML=`<div class="wrap"><div>${logo}<p>歴史を、本を通じて旅する。</p></div><div class="footlinks">${Object.keys(sections).slice(1).map(nav).join('')}</div><div class="credit">KENICHI AOKI　<span>学問を遊び直す。 — Fun is All You Need.</span> ${outside('https://aokikenichi.github.io/','個人ポータル')}</div></div>`;
}
function init(data){
 db=data;E=index(db.events,'event_id');B=index(db.books,'book_id');C=index(db.contributors,'contributor_id');D=index(db.editions,'edition_id');S=index(db.sources,'source_id');P=index(db.reading_pairs,'event_id');J=index(db.reading_journeys,'journey_id');F=db.featured_content;cat=db.taxonomies.category;stat=db.statistics;
 bc={};for(let c of db.book_contributors)(bc[c.book_id]??=[]).push(c);
 L={};for(let x of db.event_book_links)(L[x.event_id]??={})[x.book_id]=x;
 areas=Object.fromEntries(db.regions.flatMap(r=>r.labels.map(l=>[l,r.name])));
 chron=db.events.slice().sort((a,b)=>a.sort_year-b.sort_year);
 sortedPeople=db.contributors.slice().sort((a,b)=>b.book_ids.length-a.book_ids.length||a.name_sort.localeCompare(b.name_sort,'ja'));
 keys=Object.fromEntries(db.search_index.map(x=>[x.id,norm(x.key)]));
 for(let e of chron)keys[e.event_id]+=norm([areas[e.primary_region],H[e.history_group],e.historical_significance,e.related_themes,e.related_regions,...(P[e.event_id]?.views||[]).map(v=>v.viewpoint)]);
 for(let b of db.books)keys[b.book_id]+=norm([b.credit_line,b.reading_appeal,cat[b.category],...b.event_ids.map(i=>keys[i])]);
 for(let j of Object.values(J))keys[j.journey_id]=norm([j.title,j.subtitle,j.concept,j.keywords,...j.related_event_ids.map(title),...j.book_ids.map(title)]);
 try{saved=uniq(JSON.parse(localStorage.getItem(key)||'[]').filter(x=>B[x]))}catch{storage=false}
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 render();window.addEventListener('hashchange',render)
}
function plate(k){return `<div role="img" aria-label="創作挿絵" class="plate pl${k}"></div>`}
function home(){
 const doors=[['time','timeline','時代から探す','Timeline'],['map','map','地域から探す','Map'],['event','events','出来事から探す','Events'],['books','books','書籍から探す','Books']];
 return `<section class="hero"><div><div class="enline">Explore History through Literature.</div><h1>歴史を、<br>本を通じて旅する<span>。</span></h1><p>歴史上の${stat.events}の出来事と、${stat.books}作品を結ぶ読書案内。<br>一冊の本から、次の時代へ。</p>${searchForm()}</div><img width="1536" height="1024" src="assets/folio.webp" alt="開いた本から帆船と城が立ち上がる創作挿絵"></section>
 <div class="doors">${html(doors,([ic,k,t,en])=>a(k,icon(ic,34)+`<span>${t}<small>${en}</small></span>`+icon('go',18)))}</div>
 ${heading('歴史のひとこま','Featured Events',link('events','すべての出来事'))}
 ${grid(html(F.events,({event_id:i,book_id:j,plate:k})=>`<article class="feature">${a('event/'+i,plate(k)+`<div class="stamp">${H[E[i].history_group]} <b>／</b> ${esc(E[i].date_label)}</div><h3>${esc(title(i))}</h3>`)}${a('book/'+j,icon('book',16)+' '+esc(title(j)),'under')}</article>`),'four')}
 <div class="halves">${html(Object.keys(H),g=>a('events?group='+g,`<span>${H[g]}をたどる</span><small>${stat.history_group[g]}の出来事</small>${icon('go')}`))}</div>
 ${heading('いま、手に取りたい本','Featured Books',link('books','本棚を見る'))}${grid(html(F.books,j=>card(j)))}
 ${heading('ひとつの歴史、異なる視点','Reading Pairs',link('pairs','読み比べ一覧'))}${grid(html(F.pairs,i=>pairCard(P[i])))}
 ${heading('テーマで巡る読書の旅','Reading Journeys',link('journeys','全コース'))}${grid(html(F.journeys,k=>journeyCard(J[k])))}
 <section class="discover"><div>${mini('Discovery')}<h2>今日の一冊</h2><p>${bk(today())}　${esc(B[today()].credit_line)}</p></div>${link('discovery','偶然の一冊に出会う')}</section>
 <div class="info">KENICHI AOKI　｜　${db.manifest.updated} 基準<p>歴史小説から当事者の記録、研究書まで。出来事と本を行き来しながら、次に読みたい一冊を見つけるためのガイドです。</p>${link('about','選書と出典について')}</div>`
}
function card(j,i='',note='',label=''){
 const b=B[j],v=D[b.preferred_edition_id],k=i||(now==='books'&&b.event_ids.find(id=>placeOK(E[id])&&(!q.tier||L[id][j].recommendation_tier===q.tier)))||b.event_ids[0],x=i&&L[i][j],t=label||x&&T[x.recommendation_tier];
 return `<article class="book ${b.category}" data-b="${j}"><div class="booktop">${tag(cat[b.category],b.category)}${t?'<small>'+esc(t)+'</small>':''}${saveBtn(j)}</div>
 <h3>${a('book/'+j,esc(b.title_jp))}</h3><div class="by">${esc(b.credit_line)}</div>
 ${note?'<p class="note">'+esc(note)+'</p>':''}<p>${esc(b.summary)}</p>
 ${x&&!b.summary.includes(x.recommendation_reason)&&!note?'<p class="note">'+esc(x.recommendation_reason)+'</p>':''}
 <div class="meta">${ev(k)}${!i&&b.event_ids.length>1?' ほか'+(b.event_ids.length-1)+'件':''}<br>${outside(v.bibliographic_url,v.publisher+'・書誌')}</div></article>`
}
function pairCard(p){
 return a('pair/'+p.event_id,`<div class="stamp">${esc(title(p.event_id))}</div><h3>${esc(p.title)}</h3><div class="pairlines">${html(p.views,w=>`<div class="${B[w.book_id].category}">${esc(title(w.book_id))}</div>`)}</div><span class="more">読み比べる ${icon('go',16)}</span>`,'panel')
}
function journeyCard(j){
 return a('journey/'+j.journey_id,`<div class="stamp">COURSE ${j.journey_id.slice(1)}　／　${j.group}・${j.reading_steps.length}冊</div><h3>${esc(j.title)}</h3><p>${esc(j.subtitle)}</p><div class="steps">${j.book_ids.map(b=>'<b class="'+B[b].category+'"></b>').join('<i></i>')}${icon('go')}</div>`,'panel')
}

function field(k,label,values){
 let arr=Array.isArray(values)?values.map(v=>[v,v]):Object.entries(values);
 return `<label><span>${label}</span><select name="${k}"><option value="">すべての${label}</option>${html(arr,([v,n])=>`<option value="${esc(v)}" ${q[k]===v?'selected':''}>${esc(n)}</option>`)}</select></label>`
}
const input=(hint='キーワード')=>`<label class="find"><span>検索</span><input name="term" type="search" aria-label="${hint}" value="${esc(q.term)}" placeholder="${hint}"></label>`;
const switcher=(k,dict,def='')=>`<div class="switch">${html(Object.entries(dict),([v,label])=>a(params({[k]:v,p:'',region:k==='group'?'':q.region,zone:k==='group'?'':q.zone,era:k==='group'?'':q.era}),esc(label),(q[k]||def)===v?'on':''))}</div>`;
const groups=()=>switcher('group',{'':'すべて',...H});
const txt=(x)=>esc(x).replace(/\n/g,'<br>');
const filters=body=>`<form class="filters">${body}<button type="submit" class="btn">絞り込む</button>${a(now,'クリア','reset')}</form>`;
const era=()=>field('era','時代',uniq(chron.filter(e=>!q.group||e.history_group===q.group).map(e=>e.era)));
const region=()=>field('region','地域',uniq(chron.filter(e=>!q.group||e.history_group===q.group).map(e=>e.primary_region)).sort((a,b)=>a.localeCompare(b,'ja')));
const category=()=>field('cat','ジャンル',cat);
const theme=()=>field('theme','テーマ',uniq(chron.flatMap(x=>[x.primary_theme,...x.related_themes])).sort((a,b)=>a.localeCompare(b,'ja')));
const groupOK=e=>(!q.group||e.history_group===q.group)&&(!q.era||e.era===q.era);
const placeOK=e=>groupOK(e)&&(!q.region||e.primary_region===q.region)&&(!q.theme||[e.primary_theme,...e.related_themes].includes(q.theme));
const termOK=i=>!q.term||match(keys[i],q.term);
const results=(n,unit,more='')=>`<div class="results" role="status"><span><b>${n}</b> ${unit}</span>${more}</div>`;
function paginate(xs,f,wrap=s=>s,n=18){
 if(!xs.length)return empty();
 let last=Math.ceil(xs.length/n),page=Math.min(last,Math.max(1,parseInt(q.p)||1)),start=(page-1)*n;
 return wrap(html(xs.slice(start,start+n),f))+(last>1?`<div class="pager">${page>1?a(params({p:page-1}),'← 前へ'):''}${html(uniq([1,page-1,page,page+1,last]).filter(i=>i>0&&i<=last),(i,k)=>a(params({p:i}),i,i===page?'on':''))}${page<last?a(params({p:page+1}),'次へ →'):''}</div>`:'')
}
function eventRow(e){
 let i=e.event_id,j=e.book_ids.find(k=>!q.cat||B[k].category===q.cat)||e.book_ids[0];
 return `<article class="eventrow" data-e="${i}"><div class="when">${esc(e.date_label)}<small>${{point:'時点',range:'期間',multiple:'複数時点',open:'開始以降'}[e.period]||''}</small></div><div><div class="sub">${[H[e.history_group],e.era,e.region_label].map(esc).join('　／　')}</div><h3>${ev(i)}</h3><p>${esc(e.summary)}</p></div><div class="first"><small>${e.book_ids.length}冊　${uniq(e.book_ids.map(b=>cat[B[b].category])).join('・')}</small>${icon('book',17)} ${bk(j)}</div></article>`
}
const spans={'先史〜紀元前':[-Infinity,-1],'1〜999年':[1,999],'1000〜1499年':[1000,1499],'1500〜1799年':[1500,1799],'1800〜1899年':[1800,1899],'1900〜1945年':[1900,1945],'1946年以降':[1946,Infinity]};
const period=e=>e.date_precision==='unknown'?'年代幅が不明':Object.keys(spans).find(k=>e.sort_year>=spans[k][0]&&e.sort_year<=spans[k][1])||'年代幅が不明';
function events(timeline=false){
 let list=chron.filter(e=>placeOK(e)&&termOK(e.event_id)&&(!q.cat||e.book_ids.some(j=>B[j].category===q.cat))&&(!q.multi||e.book_ids.length>1)&&(!q.span||period(e)===q.span));
 if(timeline)list.sort((a,b)=>Number(a.date_precision==='unknown')-Number(b.date_precision==='unknown'));
 if(q.sort==='count')list.sort((a,b)=>b.book_ids.length-a.book_ids.length);
 const options=timeline?field('span','年代帯',[...Object.keys(spans),'年代幅が不明']):field('sort','並び順',{count:'書籍数の多い順'}).replace('すべての並び順','年代順');
 return (timeline?page('Historical Timeline','歴史年表','年代帯はおおよその開始時期で区分しています。期間や複数の時点を含む出来事は、表記した年代をご覧ください。'):page(q.group==='JP'?'Japan':q.group==='WH'?'World':'Event Explorer',H[q.group]||'歴史上の出来事','気になる出来事から、その時代を描いた本へ。'))+
 groups()+filters(input('出来事・別称・キーワード')+era()+region()+theme()+category()+options+field('multi','冊数',{yes:'2冊以上'}))+
 results(list.length,'件',link(timeline?'events':'timeline',timeline?'出来事一覧':'年表を開く'))+
 paginate(list,(e,k)=>((timeline&&(!k||period(list[(Math.min(Math.ceil(list.length/18),Math.max(1,parseInt(q.p)||1))-1)*18+k-1])!==period(e)))?`<h2 class="era">${period(e)}</h2>`:'')+eventRow(e),s=>`<div class="${timeline?'timeline':'rows'}">${s}</div>`)
}
function bookRow(b){return `<article class="bookrow" data-b="${b.book_id}">${tag(cat[b.category],b.category)}<div>${bk(b.book_id)}<small>${esc(b.credit_line)}</small></div><div>${b.event_ids.map(ev).join('、')}</div>${saveBtn(b.book_id)}</article>`}
function books(){
 let list=db.books.filter(b=>(!q.cat||q.cat===b.category)&&(!q.level||q.level===b.reading_level)&&(!q.sub||q.sub===b.subgenre)&&termOK(b.book_id)&&(!q.author||b.contributor_ids.includes(q.author))&&b.event_ids.some(i=>placeOK(E[i])&&(!q.tier||L[i][b.book_id].recommendation_tier===q.tier)));
 const order=uniq([...F.books,...F.events.map(x=>x.book_id),...db.reading_pairs.flatMap(p=>p.views.map(w=>w.book_id))]);
 const priority=b=>order.includes(b.book_id)?order.indexOf(b.book_id):order.length;
 list.sort((a,b)=>priority(a)-priority(b));
 let flat=q.view==='list';
 return page('Book Explorer','本を探す','小説の登場人物、手記の書き手、史料を読み解く研究者。それぞれの目を通して歴史に出会う。',link('authors','著者や訳者から探す'))+groups()+
 filters(input('書名・著者・出来事')+category()+field('sub','詳細ジャンル',Object.fromEntries(db.taxonomies.subgenre.map((k,i)=>[k,genres[i]||k])))+era()+region()+field('tier','推薦区分',T)+field('level','難度',db.taxonomies.reading_level)+field('author','著者等',Object.fromEntries(sortedPeople.map(c=>[c.contributor_id,c.name_jp]))))+
 results(list.length,'作品',switcher('view',{'':'カード',list:'リスト'}))+paginate(list,b=>flat?bookRow(b):card(b.book_id),s=>flat?s:grid(s),flat?30:18)
}
function contributors(){
 let people=sortedPeople.filter(c=>termOK(c.contributor_id)&&(!q.role||c.book_ids.some(j=>bc[j].some(v=>v.contributor_id===c.contributor_id&&v.role===q.role))));
 return page('Contributors','著者・編者・訳者を探す','人物や団体が関わった本を、収録作品数の多い順に紹介します。')+filters(input('人名・団体名')+field('role','役割',R))+results(people.length,'人・団体')+
 paginate(people,c=>{
 let i=c.contributor_id,es=uniq(c.book_ids.flatMap(j=>B[j].event_ids)).map(i=>E[i]),roles=uniq(c.book_ids.flatMap(j=>bc[j].filter(x=>x.contributor_id===i).map(x=>R[x.role])));
 return `<article class="panel"><div class="stamp">${roles.join('・')}　／　${c.book_ids.length}作品</div><h3>${a('author/'+i,esc(c.name_jp))}</h3><small>${uniq(c.book_ids.map(j=>cat[B[j].category])).join('・')}<br>${esc(uniq(es.map(e=>e.era+'・'+e.primary_region)).slice(0,2).join('、'))}</small><p>${bk(c.book_ids[0])}</p></article>`
 },grid)
}
const netLink=i=>link('network/'+i,'つながりを見る');
function author(c){
 let roles=j=>uniq(bc[j].filter(x=>x.contributor_id===c.contributor_id).map(x=>R[x.role])).join('・');
 return page('Contributor',c.name_jp,c.book_ids.length+'作品に参加',netLink(c.contributor_id))+grid(html(c.book_ids,j=>card(j,'','',roles(j))))+heading('関わった作品からたどる歴史')+html(uniq(c.book_ids.flatMap(j=>B[j].event_ids)).map(i=>E[i]),eventRow)
}
function sources(i){
 let rows=(E[i]?db.event_sources:db.book_sources).filter(x=>(x.event_id||x.book_id)===i);
 return `<details open class="sources"><summary>出典と参考資料</summary>${html(uniq(rows.map(x=>x.source_id)),k=>{
 let s=S[k],use=uniq(rows.filter(x=>x.source_id===k).map(x=>({bibliography:'書誌',content:'内容',relationship:'関連性'}[x.purpose]||x.purpose)));
 return `<p><small>${esc(use.join('・'))}　／　${esc(s.organization)}　${esc(s.checked_date)}</small>${outside(s.url,s.title||s.url)}</p>`
 })}<small>確認日は元資料の記録です。総覧や書誌は個々の歴史記述すべてを裏付けるものではありません。</small></details>`
}
const relatedCourses=i=>{
 const js=Object.values(J).filter(j=>j.related_event_ids.includes(i)||j.book_ids.includes(i));
 return js.length?heading('この先の読書コース')+grid(html(js,journeyCard)):''
};
function eventDetail(e){
 const i=e.event_id,j=e.book_ids[0],ft=F.events.find(x=>x.event_id===i);
 let adjacent=db.event_relations.filter(r=>[r.from_event_id,r.to_event_id].includes(i));
 let exact=adjacent.map(r=>r.from_event_id===i?r.to_event_id:r.from_event_id);
 let nearby=chron.filter(o=>o!==e&&!exact.includes(o.event_id)&&o.history_group===e.history_group&&(o.era===e.era||o.primary_region===e.primary_region)).sort((a,b)=>Math.abs(a.sort_year-e.sort_year)-Math.abs(b.sort_year-e.sort_year)).slice(0,3);
 return `<div class="lead ${ft?'illustrated':''}"><div>${link('events?group='+e.history_group,H[e.history_group])}
 ${page(e.date_label,e.event_name_jp,e.era+'　／　'+e.region_label+'　／　'+e.event_type)}
 <p class="serif">${esc(e.summary)} ${esc(e.historical_significance)}</p><div class="actions">${netLink(i)}${link('map?zone='+encodeURIComponent(areas[e.primary_region]),'地域を開く')}</div></div>${ft?plate(ft.plate):''}</div>
 ${heading('この出来事を読む','Books',P[i]?link('pair/'+i,'読み比べる'):'')}
 <div class="shelf">${card(j,i)}${html(Object.keys(cat).flatMap(k=>e.book_ids.slice(1).filter(b=>B[b].category===k)),b=>card(b,i))}</div>
 ${P[i]?heading('読み比べのヒント')+pairCard(P[i]):''}
 ${exact.length?heading('関連する出来事')+grid(html(exact,(k,n)=>`<article class="panel"><h3>${ev(k)}</h3><p>${esc(adjacent[n].description)}</p></article>`)):''}
 ${nearby.length?heading('同じ時代・地域から')+html(nearby,eventRow):''}
 ${relatedCourses(i)}${sources(i)}`
}
function edition(v,b){
 const urls=uniq([v.official_url,v.library_url,v.bibliographic_url].filter(Boolean));
 return `<article class="edition">${tag(b.preferred_edition_id===v.edition_id?'代表版・掲載巻':'別版・別巻')}<h3>${esc(v.edition_title)}</h3><p>${[v.publisher,v.publication_year?v.publication_year+'年':'刊行年未確認',v.format,v.series,v.volume_information].filter(Boolean).map(esc).join('　／　')}</p><div>ISBN　${esc(v.isbn_13||v.isbn_10||'記載なし')}</div>${v.translator_ids.length?'<div>訳・監訳　'+v.translator_ids.map(k=>a('author/'+k,esc(title(k)),'textlink')).join('、')+'</div>':''}<p>${urls.map(u=>outside(u,u===v.official_url?'出版社で確認':u===v.library_url?'図書館で確認':'書誌を確認')).join('　')}</p></article>`
}
function bookDetail(b){
 const j=b.book_id,more=uniq([...b.event_ids.flatMap(i=>E[i].book_ids),...b.contributor_ids.flatMap(c=>C[c].book_ids)]).filter(k=>k!==j);
 const related=more.length?more:db.books.filter(v=>v!==b&&v.event_ids.some(i=>b.event_ids.some(k=>E[i].era===E[k].era&&E[i].history_group===E[k].history_group))).map(v=>v.book_id);
 let credits=uniq(bc[j].filter(x=>!x.edition_id||x.edition_id===b.preferred_edition_id).map(x=>a('author/'+x.contributor_id,esc(title(x.contributor_id)),'textlink')+'〈'+R[x.role]+'〉'));
 return `<div class="detail ${b.category}"><div><div class="booktop">${tag(cat[b.category],b.category)} <small>${esc(b.reading_level)}　／　${esc(b.subgenre)}</small>${saveBtn(j)}</div><h1>${esc(b.title_jp)}</h1>${b.subtitle?'<h3>'+esc(b.subtitle)+'</h3>':''}<div class="people">${credits.join('　')}</div><p class="serif">${esc(b.summary)}</p>${!b.summary.includes(b.reading_appeal)?'<p>'+esc(b.reading_appeal)+'</p>':''}<small>${esc(b.historical_notes)}</small><div class="actions">${netLink(j)}${link('saved','読みたい本へ')}</div></div>
 <aside><h2>刊行版・収録巻</h2>${html(uniq([b.preferred_edition_id,...b.edition_ids]),k=>edition(D[k],b))}<small>年とISBNは掲載版のものです。長編は一部の巻のみを紹介する場合があります。</small></aside></div>
 ${heading('この本からたどる歴史','Historical Context')}
 ${html(b.event_ids,i=>{let x=L[i][j];return `<article class="context"><div class="stamp">${esc(E[i].date_label)}　／　${T[x.recommendation_tier]}・${Rel[x.relevance]}</div><h3>${ev(i)}</h3><p>${esc(E[i].summary)}</p><p class="note">${esc(x.connection)} ${esc(x.recommendation_reason)}</p>${x.relevant_volume?'<small>関連箇所　'+esc(x.relevant_volume)+'</small>':''}${P[i]?link('pair/'+i,'同じ出来事を読み比べる'):''}</article>`})}
 ${related.length?heading(more.length?'同じ出来事・著者等から選ぶ次の一冊':'同じ時代を読む')+grid(html(related.slice(0,3),k=>card(k))):''}${relatedCourses(j)}${sources(j)}`
}


function mapView(){
 const items=db.regions.map(r=>{
  const events=chron.filter(e=>groupOK(e)&&areas[e.primary_region]===r.name&&(!q.cat||e.book_ids.some(j=>B[j].category===q.cat)));
  const books=uniq(events.flatMap(e=>e.book_ids)).filter(j=>!q.cat||B[j].category===q.cat);
  return {...r,events,books}
 }).filter(r=>r.events.length);
 let active=items.find(r=>r.name===q.zone);
 let choose=(r,pin)=>`<a href="#${params({zone:r.name,p:''})}" class="${r===active?'on':''}" ${pin?`style="left:${r.xy[0]/10.8}%;top:${r.xy[1]/4.35}%"`:''}>${esc(r.name)} <b>${r.events.length}</b>${pin?'':'件 ・ '+r.books.length+'冊'}</a>`;
 return page('Historical Map','地図から探す','主な地域ごとに出来事と作品を集計しました。地図は地域を選ぶための目安で、当時の国境や出来事の地点を示すものではありません。')+groups()+filters(era()+category())+
 `<div class="world"><img src="assets/earth.svg" alt="地域選択用の世界地図。下の地域一覧からも選べます。">${html(items.filter(r=>r.xy.length),r=>choose(r,true))}</div>
 <small>海岸線　Natural Earth　／　複数の大陸にまたがる出来事などは「世界・広域」もご覧ください。</small>
 <div class="regions">${html(items,r=>choose(r,false))}</div>
 <div id="area">${active?heading(active.name+'の歴史','Regional Shelf',link('map','地域を選び直す'))+
 results(active.events.length,'件 ・ '+active.books.length+'冊')+
 paginate(active.events,e=>`<div class="maprow"><div><small>${esc(e.date_label)} ・ ${esc(e.region_label)}</small><h3>${ev(e.event_id)}</h3><p>${esc(e.summary)}</p></div><div>${html(e.book_ids.filter(j=>active.books.includes(j)),j=>`<div>${tag(cat[B[j].category],B[j].category)} ${bk(j)}</div>`)}</div></div>`,s=>s,10):items.length&&!q.zone?'<p class="empty">地図または一覧で地域を選ぶと、出来事と関連書籍がここに並びます。</p>':empty()}</div>`
}
function pairs(){
 const list=Object.values(P).filter(p=>(!q.group||E[p.event_id].history_group===q.group)&&(!q.term||match(norm([p.title,p.comparison,keys[p.event_id],p.views.map(w=>title(w.book_id))]),q.term)));
 return page('Reading Pairs','読み比べ','ひとつの出来事に、二つ、三つの語り方。違いを見つけるための問いを添えました。')+groups()+filters(input('出来事・書名・問い'))+results(list.length,'組')+(list.length?grid(html(list,pairCard)):empty())
}
function pair(p){
 let i=p.event_id;
 return page('Reading Pairs　／　'+title(i),p.title,p.comparison,link('event/'+i,title(i)+'を開く'))+
 grid(html(p.views,(v,n)=>`<div><h2 class="lens"><i>0${n+1}</i>${esc(v.viewpoint)}</h2>${card(v.book_id,i,'','視点 '+(n+1))}</div>`),p.views.length===2?'two':'')+relatedCourses(i)+heading('ほかの読み比べ','',link('pairs','一覧'))+grid(html(Object.values(P).filter(x=>x!==p).slice(0,3),pairCard))
}
function journeys(){
 const list=Object.values(J).filter(j=>!q.group||q.group===j.group);
 return page('Reading Journeys','読書コース','ひとつの問いを持って、いくつもの出来事を訪ねる。気になる本から途中参加もできます。')+switcher('group',{'':'すべて','日本史':'日本史','世界史':'世界史','横断':'テーマ横断'})+results(list.length,'コース')+grid(html(list,journeyCard))
}
function journey(j){
 return page('Reading Journey　／　'+j.group+' ・ '+j.reading_steps.length+'冊 ・ '+j.reading_level,j.title,j.concept,link('journeys','コース一覧'))+
 `<div class="stops">${html(j.reading_steps,(x,n)=>`<section class="stop"><div><div class="stamp">STEP 0${n+1}　／　${esc(E[x.event_id].date_label)}</div><h2>${ev(x.event_id)}</h2><p class="serif">${esc(x.step_explanation)}</p>${P[x.event_id]?link('pair/'+x.event_id,'この出来事の読み比べ'):''}</div>${card(x.book_id,x.event_id)}</section>`)}</div>`+heading('次の旅へ')+grid(html(Object.values(J).filter(x=>x.group===j.group&&j!==x),journeyCard))
}
function today(){
 const d=new Date(),n=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 return db.books[n%db.books.length].book_id
}
const pick=items=>items[Math.floor(Math.random()*items.length)];
function discovery(){
 let j=B[id]?id:today(),i=B[j].event_ids.includes(q.event)?q.event:B[j].event_ids[0];
 let alt=E[i].book_ids.filter(b=>b!==j).sort((a,b)=>Number(B[a].category===B[j].category)-Number(B[b].category===B[j].category))[0];
 return page('Discovery','偶然の一冊','いつもの本棚から少し遠くへ。今日の一冊は端末の日付で替わります。')+
 `<div class="actions"><button class="btn" data-draw="book">${icon('shuffle')} 一冊を引く</button><button class="btn light" data-draw="event">出来事を引く</button><button class="btn light" data-draw="era">別の時代へ</button>${a('discovery','今日の一冊','more')}</div>
 <div class="stop draw"><div>${mini(id?'A New Encounter':'Book of the Day')}<h2>${ev(i)}</h2><small>${esc(E[i].date_label+'　／　'+E[i].region_label)}</small><p class="serif">${esc(E[i].summary)}</p>${alt?link('book/'+alt,'別の視点から読む『'+esc(title(alt))+'』'):link('events?era='+encodeURIComponent(E[i].era),'同じ時代を旅する')}</div>${card(j,i)}</div>`+
 heading('寄り道のすすめ','Editors’ Picks')+grid(html([J.J06,J.J10,J.J11],journeyCard))
}
function search(){
 let term=q.query||'';
 let out=page('Search','サイト内検索','出来事や別名、書名、人名、地域、時代、テーマを組み合わせて探せます。')+searchForm(term);
 let all={event:[],book:[],author:[],journey:[]};
 if(!term.trim()||!norm(term))return out+'<div class="actions">'+['本能寺の変','司馬遼太郎','西アフリカ','DNA','革命'].map(t=>link('search?query='+encodeURIComponent(t),t)).join('')+'</div>';
 for(let i in keys)if(match(keys[i],term))all[groupKey(i)[0]].push(i);
 const rank=i=>norm(title(i))===norm(term)?0:norm(title(i)).includes(norm(term))?1:2;
 let count=0;
 for(let [k,t] of Object.entries({event:'出来事',book:'書籍',author:'著者・編者・訳者',journey:'読書コース'})){
  let ids=all[k].sort((a,b)=>rank(a)-rank(b));count+=ids.length;
  if(!ids.length)continue;
  out+=heading(t+'　'+ids.length,'',ids.length>6?link(params({more:q.more===k?'':k}),q.more===k?'折りたたむ':'すべて表示'):'')+
  grid(html(ids.slice(0,q.more===k?ids.length:6),i=>a(k+'/'+i,`<strong>${esc(title(i))}</strong><small>${esc(E[i]?.date_label||B[i]?.credit_line||(C[i]?C[i].book_ids.length+'作品':J[i]?.subtitle))}</small>`,'hit')))
 }
 return out+(count?'':empty('見つかりません。短い語や別の表記でお試しください。','search'))
}
function readingList(){
 return page('My Reading List','読みたい本',storage?'しおりで追加した本はこの端末のブラウザに保存されます。閲覧データの削除で消えるので、必要ならCSVを保存してください。':'ブラウザの保存領域を使えません。現在のページを閉じるまで一時的に保持します。')+results(saved.length,'冊',saved.length?'<button class="btn" id="csv">CSVで保存</button>':'')+(saved.length?grid(html(saved,j=>card(j))):empty('書籍カードのしおりを押すと、ここに本が並びます。','books'))
}
function about(){
 return page('About','歴史を、本を通じて旅する。','A Museum of History, A Bookshop of Stories.')+
 `<article class="prose"><p>歴史の出来事を入口に本を開き、そこから別の時代へ。歴史小説、証言、研究のあいだを行き来するための読書案内です。</p>
 <h2>収録の範囲</h2><p>${db.manifest.updated} 基準（紹介・出典の更新 ${db.manifest.revised}）。日本史${stat.history_group.JP}件と世界史${stat.history_group.WH}件の出来事に、${stat.books}作品、${stat.editions}件の刊行版・巻を収録しました。政治や戦争に加え、暮らし、交易、科学、環境の転機も選びました。地域・時代の偏りがあり、すべての関連書を網羅するものではありません。</p>
 <h2>選書と推薦の読み方</h2><p>日本語で読める作品から、出来事との具体的な接点と書誌を確認できた本を選んでいます。小説（${stat.category.A}）は創作、ノンフィクション（${stat.category.B}）は手記・伝記・取材など、その他・歴史書（${stat.category.C}）には通史、研究、古典、史料などが入ります。分類と難度は編集上の目安です。掲載のないジャンルにも作品がある可能性があります。</p>
 <p>「まず読む一冊」は入口、「次に読む」は視点を広げる本、「背景を知る」は周辺の文脈を補う本。推薦は出来事ごとに決めています。冊数は出来事の重要性や作品の優劣を表しません。関連度は、主題そのものを扱う「直接」、主要場面や人物に関わる「強い関連」、時代や社会から迫る「背景」の三段階です。</p>
 <h2>資料と限界</h2><p>出版社、国立国会図書館サーチ、CiNii Books、紀伊國屋書店などの書誌・内容紹介・目次等を参照しました。作品をすべて通読した評価ではありません。小説の会話や心理には創作が入り、回想には書き手の立場が表れます。史実の確認には研究書や史料もご参照ください。</p>
 <p>詳細画面から各出典へ進めます。全リンクの現在の状態や在庫、長編の全巻、異題や同姓同名の識別、個々の歴史記述には再確認の余地があります。掲載版の年は作品の初刊年とは限りません。</p>
 <details class="sources"><summary>歴史資料・選定時の参考資料</summary><p>個別の出来事との対応を記録していない総覧・背景資料を含みます。</p>${html(db.sources.filter(s=>s.source_type==='歴史資料'),s=>'<p>'+outside(s.url,s.title)+'</p>')}</details>
 <h2>図版について</h2><p>書名と色帯で本を表し、出版社の書影は使用していません。本や歴史場面の挿絵は生成AIで制作した創作で、史料や当時の景観の復元ではありません。地図は ${outside('https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth')}（パブリックドメイン）の陸地を簡略化しています。地図は地域を探すための目安で、各時代の正確な国境は示しません。</p>
 <h2>KENICHI AOKI</h2><p>学問を遊び直す。 — Fun is All You Need.</p>${outside('https://aokikenichi.github.io/','個人ポータルへ戻る')}</article>`
}



function network(){
 let i=E[id]||B[id]||C[id]?id:'JP-0147',nodes=new Map();
 const add=(k,label)=>{if(k!==i)nodes.set(k,label)};
 for(let [e,links] of Object.entries(L))for(let [b,l] of Object.entries(links)){
  if(q.rel&&q.rel!==l.relevance)continue;
  if(i===e||i===b)add(i===e?b:e,Rel[l.relevance]);
 }
 for(let x of db.event_relations){
  if([x.from_event_id,x.to_event_id].includes(i))add(i===x.from_event_id?x.to_event_id:x.from_event_id,({'Parent–Child':'親子','Predecessor':'前後','Related':'関連','Cross-regional':'地域横断'})[x.relation_type])
 }
 for(let x of db.book_contributors)if(x.book_id===i||x.contributor_id===i)add(x.book_id===i?x.contributor_id:x.book_id,R[x.role]);
 const kind=k=>E[k]?'出来事':B[k]?cat[B[k].category]:'人物・団体';
 const list=[...nodes],slice=list.slice(0,10),ht=Math.max(300,Math.ceil(slice.length/2)*92+32);
 const loc=n=>[n%2?733:127,ht/2+(Math.floor(n/2)-(Math.ceil((slice.length-n%2)/2)-1)/2)*92];
 const vertex=(k,x,y,center=false)=>{
  let name=title(k),chars=Array.from(name);
  return `<a href="#${center?groupKey(k)[0]+'/'+k:'network/'+k+(q.rel?'?rel='+q.rel:'')}" aria-label="${esc(name)}"><title>${esc(name)}</title><g class="vertex ${center?'core':B[k]?.category||''}" transform="translate(${x} ${y})"><rect x="-114" y="-35" rx="4" width="228" height="70"/><text y="-10">${esc(kind(k))} ・ ${center?'詳細へ':nodes.get(k)}</text><text y="15">${esc(chars.slice(0,12).join('')+(chars.length>12?'…':''))}</text></g></a>`
 };
 let options=[...chron.map(e=>e.event_id),...db.books.map(b=>b.book_id)];
 if(C[i])options.unshift(i);
 return page('History–Book Network','歴史と本のつながり','周囲の項目を選ぶと中心が移ります。線は収録した関係を表し、歴史的重要性や評価、因果関係は示しません。')+
 `<div class="filters"><label class="find"><span>中心を変更</span><select id="start">${html(options,k=>`<option value="${k}" ${k===i?'selected':''}>${esc(title(k))}　${esc(B[k]?.credit_line||kind(k))}</option>`)}</select></label>${field('rel','本との関連度',Rel)}</div>
 <div class="netbar"><span>${link(groupKey(i)[0]+'/'+i,esc(title(i))+' の詳細')}</span><div><button data-zoom="out" aria-label="縮小">−</button><button data-zoom="in" aria-label="拡大">＋</button><button data-zoom="reset">リセット</button></div></div>
 <svg id="graph" viewBox="0 0 860 ${ht}" aria-label="関係図。ドラッグで移動。全項目は下の一覧にもあります。"><g>${html(slice,([k],n)=>`<path d="M430 ${ht/2} L${loc(n).join(' ')}" />`)}${vertex(i,430,ht/2,true)}${html(slice,([k],n)=>vertex(k,...loc(n)))}</g></svg>
 <small>ドラッグで移動。関連度は出来事と本の間にのみ適用します。図は最大10件、一覧には全件を表示します。</small>
 ${heading('隣り合う項目　'+list.length)}${list.length?grid(html(list,([k,l])=>`<div class="panel"><div>${tag(kind(k),B[k]?.category)}　${esc(l)}</div><h3>${a(groupKey(k)[0]+'/'+k,esc(title(k)))}</h3>${link('network/'+k+(q.rel?'?rel='+q.rel:''),'中心にする')}</div>`)):empty('この条件ではつながりがありません。','network/'+i)}`
}
function graphInit(){
 const svg=$('#graph'),g=svg.firstElementChild,h=svg.viewBox.baseVal.height;
 let z=1,x=0,y=0,drag,slid;
 const paint=()=>g.setAttribute('transform',`translate(${x+430} ${y+h/2}) scale(${z}) translate(-430 ${-h/2})`);
 $$('[data-zoom]').forEach(b=>b.onclick=()=>{if(b.dataset.zoom==='reset'){x=y=0;z=1}else z=Math.min(4,Math.max(.5,z*(b.dataset.zoom==='in'?1.3:1/1.3)));paint()});
 svg.onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];slid=false};
 svg.onpointermove=e=>{
  if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];
  if(Math.abs(dx)+Math.abs(dy)<5&&!slid)return;
  slid=true;svg.setPointerCapture(e.pointerId);x=drag[2]+dx*860/svg.clientWidth;y=drag[3]+dy*860/svg.clientWidth;paint()
 };
 svg.onpointerup=svg.onpointercancel=()=>drag=null;
 svg.addEventListener('click',e=>{if(slid&&e.detail)e.preventDefault()},true)
}
function render(){
 let [path,str]=location.hash.slice(1).split('?');[now,id]=(path||'home').split('/');q=Object.fromEntries(new URLSearchParams(str));chrome();
 const routes={home,timeline:()=>events(true),events:()=>events(),map:mapView,books,authors:contributors,event:()=>E[id]&&eventDetail(E[id]),book:()=>B[id]&&bookDetail(B[id]),author:()=>C[id]&&author(C[id]),pairs,pair:()=>P[id]&&pair(P[id]),journeys,journey:()=>J[id]&&journey(J[id]),network,discovery,search,saved:readingList,about};
 const main=$('main'),ok=Object.hasOwn(routes,now)&&(!id||/^[\w-]+$/.test(id));
 const body=ok&&routes[now]();
 main.innerHTML='<div class="wrap">'+(body||empty('このページは見つかりませんでした。','home'))+'</div>';
 document.title=(now==='home'?'歴史を、本を通じて旅する。':$('h1')?.textContent||'読書案内')+'｜History through Books';
 main.focus({preventScroll:true});window.scrollTo(0,0);
 if(now==='network'&&body)graphInit();
 if(history.state?.htbY)window.scrollTo(0,history.state.htbY);
 else if(now==='map'&&q.zone)$('#area')?.scrollIntoView();
 if(now==='search'&&!q.query&&!history.state?.htbY)$('main input')?.focus({preventScroll:true});
}
function toast(s){
 $('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2300)
}
function updateForm(form){
 const data=Object.fromEntries(new FormData(form));location.hash=params({...data,p:'',zone:''})
}
document.addEventListener('submit',e=>{
 e.preventDefault();if(e.target.classList.contains('search'))location.hash='search?query='+encodeURIComponent(e.target.querySelector('input').value.trim());else updateForm(e.target)
});
document.addEventListener('change',e=>{
 let t=e.target;if(t.id==='start')location.hash='network/'+t.value;
 else if(t.name==='rel')location.hash=params({rel:t.value},'network/'+(id||'JP-0147'));
 else if(t.matches('select')&&t.form)updateForm(t.form)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$$('header details[open]').forEach(d=>d.open=false);$('#nav')?.classList.remove('show');$('#menu')?.setAttribute('aria-expanded','false');$('#menu')?.focus()}
});
document.addEventListener('click',e=>{
 let el=e.target;
 if(el.closest('a[href^="#"]')&&location.protocol!=='about:'){
  try{history.replaceState({htbY:scrollY},'')}catch{}
 }
 if(el.closest('.skip')){e.preventDefault();$('main').focus();return}
 $$('header details[open]').forEach(d=>{if(!d.contains(el)||el.closest('a'))d.open=false});
 if(el.closest('#menu')){$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('show'));return}
 if(!el.closest('nav')||el.closest('a')){$('#nav')?.classList.remove('show');$('#menu')?.setAttribute('aria-expanded','false')}
 if(el.closest('a')?.getAttribute('href')===location.hash){window.scrollTo(0,0)}
 let b=el.closest('button');if(!b)return;
 let j=b.dataset.save;
 if(j){
  let add=!saved.includes(j);if(add)saved.unshift(j);else saved=saved.filter(v=>v!==j);
  try{localStorage.setItem(key,JSON.stringify(saved))}catch{storage=false}
  if(now==='saved')render();else{
   $('.counter').textContent=saved.length;$('.counter').parentNode.setAttribute('aria-label','読みたい本 '+saved.length+'件');
   $$('[data-save="'+j+'"]').forEach(node=>{const focused=node===document.activeElement;node.outerHTML=saveBtn(j);if(focused)$('[data-save="'+j+'"]')?.focus({preventScroll:true})})
  }
  toast((add?'読みたい本に追加しました':'候補から削除しました')+(storage?'':'（一時保存）'))
 }
 if(b.dataset.draw){
  let prev=B[id]?id:today(),from=B[prev].event_ids.includes(q.event)?q.event:B[prev].event_ids[0];
  if(b.dataset.draw==='book')location.hash='discovery/'+pick(db.books.filter(x=>x.book_id!==prev)).book_id;
  else{
   const e=pick(chron.filter(x=>x.event_id!==from&&x.book_ids[0]!==prev&&(b.dataset.draw!=='era'||x.era!==E[from].era)));
   location.hash='discovery/'+e.book_ids[0]+'?event='+e.event_id
  }
 }
 if(b.id==='csv'){
  const csv=[['作品ID','書名','著者等','出来事','代表版の書誌'],...saved.map(j=>[j,title(j),B[j].credit_line,B[j].event_ids.map(title).join('／'),D[B[j].preferred_edition_id].bibliographic_url])].map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
  let l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}));l.download='HTB_Reading_List.csv';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),3000)
 }
});
async function start(){
 try{
  if($('#payload'))return init(JSON.parse($('#payload').textContent));
  async function get(path){const r=await fetch('data/'+path);if(!r.ok)throw Error(path);return r.json()}
  const m=await get('manifest.json');
  const d={manifest:m};await Promise.all(Object.entries(m.files).map(async([k,v])=>{d[k]=await get(v.path)}));init(d)
 }catch(err){
  if(!$('#payload')&&window.DecompressionStream){
   try{
    const r=await fetch('data/backup.bin');
    const stream=r.body.pipeThrough(new DecompressionStream('gzip'));
    init(await new Response(stream).json());return
   }catch{}
  }
  console.error(err);$('main').innerHTML='<div class="wrap loading"><h1>History through Books</h1><p>データを開けませんでした。通信を確認後、再読み込みしてください。ローカルでは単体プレビューを開くか、HTTPサーバーをご利用ください。</p><button class="btn" id="retry">再読み込み</button></div>';$('#retry').onclick=()=>location.reload()
 }
}
start()

